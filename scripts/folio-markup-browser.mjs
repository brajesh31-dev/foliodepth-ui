import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';

const port = Number(process.env.FOLIODEPTH_MARKUP_PORT ?? 4401);
const base = process.env.FOLIODEPTH_URL ?? `http://127.0.0.1:${port}/`;
const host = process.env.FOLIODEPTH_URL ? null : spawn(process.execPath, ['scripts/serve.mjs'], {
  stdio: 'ignore', env: { ...process.env, PORT: String(port) },
});
const errors = [];
let browser;

async function open(options) {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(new URL('components/folio-markup-pins/demo.html', base).href);
  await page.waitForFunction(() => document.querySelector('fd-folio-markup-pins img')?.naturalWidth > 0);
  const widget = page.locator('fd-folio-markup-pins');
  await widget.evaluate(async element => {
    await customElements.whenDefined(element.localName);
    element.notes = [{ id: 'registration', x: 0.4, y: 0.4, label: 'Check registration' }];
    window.markupEvents = [];
    document.addEventListener('foliomarkupchange', event => window.markupEvents.push(event.detail));
  });
  return {
    context, page, widget,
    image: widget.locator('img'),
    notes: () => widget.evaluate(e => e.notes),
    events: () => page.evaluate(() => window.markupEvents),
  };
}

try {
  for (let attempt = 0; ; attempt++) {
    try { if ((await fetch(base)).ok) break; } catch (e) { if (attempt === 45) throw e; }
    if (attempt === 45) throw new Error('The demo server did not become ready');
    await new Promise(resolve => setTimeout(resolve, 75));
  }
  browser = await chromium.launch({
    executablePath: process.env.FOLIODEPTH_CHROMIUM || undefined,
    args: ['--no-sandbox'],
  });
  const desktop = await open({ viewport: { width: 1340, height: 1050 } });
  const { page, widget, image, notes, events } = desktop;
  const expectNear = (observed, expected, tolerance = 0.015) =>
    assert(Math.abs(observed - expected) <= tolerance, `Expected ${observed} near ${expected}`);

  // Consumer snapshots are read-only by value, even if the returned objects are edited.
  await widget.evaluate(e => { e.notes[0].label = 'Mutated snapshot'; });
  assert.equal((await notes())[0].label, 'Check registration');
  assert.equal((await events()).length, 0);

  await image.scrollIntoViewIfNeeded();
  const proof = await image.boundingBox();
  const marker = widget.getByRole('button', { name: /^Pin 01:/ });
  const pos = await marker.boundingBox();
  const start = { x: pos.x + pos.width / 2, y: pos.y + pos.height / 2 };
  const end = { x: start.x + proof.width * 0.16, y: start.y - proof.height * 0.08 };
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(end.x, end.y, { steps: 6 });
  assert.equal((await notes())[0].x, 0.4);
  assert.equal((await events()).length, 0);
  await page.keyboard.press('Escape');
  await page.mouse.up();
  assert.deepEqual((await notes())[0], { id: 'registration', x: 0.4, y: 0.4, label: 'Check registration' });
  assert.equal((await events()).length, 0);

  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(end.x, end.y, { steps: 6 });
  await page.mouse.up();
  expectNear((await notes())[0].x, 0.56);
  expectNear((await notes())[0].y, 0.32);
  assert.equal((await events()).length, 1);
  assert.deepEqual((await events()).map(({ action, id, source }) => ({ action, id, source })), [
    { action: 'move', id: 'registration', source: 'pointer' },
  ]);

  const oldX = (await notes())[0].x;
  await marker.press('ArrowRight');
  expectNear((await notes())[0].x, oldX + 0.01, 0.0011);
  assert.equal((await events()).at(-1).source, 'keyboard');

  // Form controls manipulate the same note collection without requiring a drag.
  const field = widget.getByRole('textbox', { name: 'Selected note label', exact: true });
  const literal = '<b>Check the margin</b>';
  await field.fill(literal);
  await widget.getByRole('button', { name: 'Rename', exact: true }).click();
  assert.equal((await notes())[0].label, literal);
  assert.equal((await events()).at(-1).action, 'rename');
  assert.equal(await widget.getByRole('list', { name: 'Proof notes' }).locator('b').allTextContents().then(values => values.join('')), '01');
  await widget.getByRole('textbox', { name: 'Note label', exact: true }).fill('Run caption review');
  await widget.getByRole('button', { name: 'Add at center' }).click();
  const newNote = (await notes()).find(n => n.label === 'Run caption review');
  assert(newNote && newNote.x === 0.5 && newNote.y === 0.5);
  await widget.getByRole('button', { name: 'Remove', exact: true }).click();
  assert.deepEqual((await notes()).map(n => n.id), ['registration']);
  assert.equal((await events()).at(-1).id, newNote.id);

  const beforeResize = (await notes())[0];
  await page.setViewportSize({ width: 1050, height: 850 });
  await image.scrollIntoViewIfNeeded();
  const resized = await image.boundingBox();
  const relocated = await marker.boundingBox();
  expectNear((relocated.x + relocated.width / 2 - resized.x) / resized.width, beforeResize.x);
  expectNear((relocated.y + relocated.height / 2 - resized.y) / resized.height, beforeResize.y);

  const phone = await open({
    viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce',
  });
  await phone.image.scrollIntoViewIfNeeded();
  const rect = await phone.image.boundingBox();
  await phone.page.touchscreen.tap(rect.x + rect.width * 0.72, rect.y + rect.height * 0.65);
  const added = (await phone.notes()).find(n => n.id !== 'registration');
  assert(added, 'Touch places a note');
  expectNear(added.x, 0.72, 0.025);
  expectNear(added.y, 0.65, 0.025);
  assert.equal((await phone.events()).at(-1).action, 'add');
  assert.equal(await phone.page.evaluate(() => document.documentElement.scrollWidth), 390);
  assert.deepEqual(errors, []);
  console.log('Proof notes: isolated demo, canceled drag, single pointer commit, keyboard, touch, 390px and reduced motion verified.');
} finally {
  await browser?.close();
  host?.kill();
}
