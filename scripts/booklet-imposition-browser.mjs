import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';

const port = Number(process.env.FOLIODEPTH_BOOKLET_PORT ?? 4402);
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
  await page.goto(new URL('components/booklet-imposition/demo.html', base).href);
  await page.evaluate(() => customElements.whenDefined('fd-booklet-imposition'));
  const widget = page.locator('fd-booklet-imposition');
  await widget.evaluate(e => {
    window.impositionEvents = [];
    e.addEventListener('bookletimpositionchange', event => window.impositionEvents.push(event.detail));
  });
  return {
    page, widget,
    button: name => widget.getByRole('button', { name, exact: true }),
    value: () => widget.evaluate(e => e.value),
    events: () => page.evaluate(() => window.impositionEvents),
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
  const { page, widget, button, value, events } = await open({ viewport: { width: 1340, height: 1050 } });
  const initial = await value();
  assert.equal(initial.pageCount, 10);
  assert.equal(initial.paddedCount, 12);
  assert.equal(initial.sheetCount, 3);
  assert.deepEqual(initial.pages, [null, 1]);
  assert.equal((await events()).length, 0);
  assert(await widget.getByRole('group', { name: 'Left: Blank padding', exact: true }).isVisible());
  assert(await widget.getByRole('group', { name: 'Right: Page 1', exact: true }).isVisible());

  await button('Back').click();
  assert.equal((await value()).side, 'back');
  assert.deepEqual((await value()).pages, [2, null]);
  assert.equal((await events()).length, 1);
  assert.deepEqual((await events()).at(-1).pages, [2, null]);

  await button('Next sheet').click();
  assert.equal((await value()).sheet, 2);
  await button('Front').click();
  assert.deepEqual((await value()).pages, [10, 3]);
  await widget.getByRole('combobox', { name: 'Sheet', exact: true }).selectOption('3');
  assert.equal((await value()).sheet, 3);
  assert.deepEqual((await value()).pages, [8, 5]);
  assert.equal((await events()).at(-1).source, 'select');

  await button('Reader view').press('Enter');
  assert.equal((await value()).view, 'reader');
  const previous = (await events()).length;
  await widget.evaluate(e => { e.readerPage = 6; e.value.pages[0] = 999; });
  assert.deepEqual((await value()).pages, [6, 7]);
  assert.equal((await events()).length, previous, 'Programmatic reads/writes must not emit user activity');
  await button('Printer view').press('Enter');
  assert.equal((await value()).view, 'printer');
  assert.deepEqual((await value()).pages, [8, 5]);
  const surface = widget.getByRole('group', {name: 'Booklet sheet viewer', exact: true});
  await surface.press('Home');
  assert.deepEqual((await value()).pages, [null, 1]);
  await surface.press('ArrowRight');
  assert.equal((await value()).sheet, 2);
  assert.equal((await events()).at(-1).source, 'keyboard');
  await surface.press('Enter');
  assert.deepEqual((await value()).pages, [4, 9]);

  const drag = await surface.boundingBox();
  const x = drag.x + drag.width * 0.6, y = drag.y + drag.height * 0.45;
  const count = (await events()).length;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 45, y, {steps: 4});
  assert.equal(await surface.getAttribute('data-pulling'), '', 'Drag should visibly pull the proof');
  assert.match(await surface.locator('.document').evaluate(e => e.style.transform), /rotateY/);
  assert.equal((await value()).sheet, 2, 'Pointer preview must not commit');
  await surface.press('Escape');
  await page.mouse.up();
  assert.equal((await events()).length, count);
  assert.equal(await surface.getAttribute('data-pulling'), null);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 45, y, {steps: 4});
  await page.mouse.up();
  assert.equal((await value()).sheet, 3);
  assert.equal((await events()).at(-1).source, 'pointer');
  assert.equal(await page.locator('html').getAttribute('lang'), 'en');

  const phone = await open({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  const back = phone.button('Back');
  await back.scrollIntoViewIfNeeded();
  const box = await back.boundingBox();
  await phone.page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  assert.deepEqual((await phone.value()).pages, [2, null]);
  assert.equal(await phone.widget.locator('.document').evaluate(e => e.getAnimations().length), 0);
  assert.equal(await phone.page.evaluate(() => document.documentElement.scrollWidth), 390);
  assert.deepEqual(errors, []);
  console.log('Booklet Imposition: printer pairs, reader order, blank padding, sheet select, keyboard buttons and 390px touch verified.');
} finally {
  await browser?.close();
  host?.kill();
}
