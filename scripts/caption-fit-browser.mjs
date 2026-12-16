import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';

const port = Number(process.env.FOLIODEPTH_CAPTION_PORT ?? 4403);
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
  await page.goto(new URL('components/caption-fit-gauge/demo.html', base).href);
  await page.evaluate(() => customElements.whenDefined('fd-caption-fit-gauge'));
  const widget = page.locator('fd-caption-fit-gauge');
  await widget.evaluate(e => {
    window.fitEvents = [];
    document.addEventListener('captionfitchange', event => window.fitEvents.push(event.detail));
    e.text = 'A recovered photographic proof of the lunar highlands. Dusty shadows fall across the bright rim; note the edge before adjusting the crop for its archive caption.';
    e.width = 90;
    e.lineBudget = 3;
  });
  const value = () => widget.evaluate(e => e.value);
  await page.waitForFunction(() => document.querySelector('fd-caption-fit-gauge').value.lineCount > 0);
  return { page, widget, value, events: () => page.evaluate(() => window.fitEvents) };
}

try {
  for (let attempt = 0; ; attempt++) {
    try { if ((await fetch(base)).ok) break; } catch (e) { if (attempt === 45) throw e; }
    if (attempt === 45) throw new Error('The demo server did not become ready');
    await new Promise(resolve => setTimeout(resolve, 75));
  }
  browser = await chromium.launch({
    executablePath: process.env.FOLIODEPTH_CHROMIUM || undefined, args: ['--no-sandbox'],
  });
  const { page, widget, value, events } = await open({ viewport: { width: 1340, height: 1050 } });
  const wide = await value();
  assert.equal(wide.width, 90);
  assert.equal(wide.overflow, wide.lineCount > wide.lineBudget);
  assert.equal((await events()).length, 0);

  await widget.evaluate(e => { e.width = 35; });
  await page.waitForFunction(wide => document.querySelector('fd-caption-fit-gauge').value.lineCount > wide, wide.lineCount);
  const narrow = await value();
  assert(narrow.lineCount > wide.lineCount && narrow.measuredWidth < wide.measuredWidth);
  assert.equal(narrow.overflowLines, Math.max(0, narrow.lineCount - narrow.lineBudget));
  assert.equal((await events()).length, 0, 'Host property setters are quiet');

  const width = widget.getByRole('slider', { name: 'Column width', exact: true });
  await width.press('ArrowRight');
  assert((await value()).width > narrow.width);
  assert.equal((await events()).at(-1).action, 'width');
  const budget = widget.getByRole('spinbutton', { name: 'Line budget', exact: true });
  await budget.fill('1');
  await budget.press('Tab');
  assert.equal((await value()).lineBudget, 1);
  assert.equal((await value()).overflow, true);

  await widget.evaluate(e => { e.width = 80; });
  const textarea = widget.getByRole('textbox', { name: 'Caption text', exact: true });
  const sample = 'Left proof\nRight proof\n<em>Not markup</em>';
  await textarea.fill(sample);
  await textarea.press('Tab');
  await page.waitForFunction(() => document.querySelector('fd-caption-fit-gauge').value.lineCount === 3);
  assert.equal((await value()).text, sample);
  assert.equal((await value()).overflowLines, 2);
  assert.equal(await widget.locator('em').count(), 0, 'Untrusted-looking text stays text');
  assert.equal((await events()).at(-1).action, 'text');

  const grip = widget.getByRole('button', { name: 'Resize caption column', exact: true });
  await grip.scrollIntoViewIfNeeded();
  const rect = await grip.boundingBox();
  const x = rect.x + rect.width / 2, y = rect.y + rect.height / 2;
  const history = (await events()).length;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 55, y, { steps: 6 });
  assert.equal((await value()).width, 80);
  assert.equal((await events()).length, history);
  await widget.locator('[data-preview]').waitFor();
  await grip.press('Escape');
  await page.mouse.up();
  assert.equal((await value()).width, 80);
  assert.equal((await events()).length, history);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 55, y, { steps: 6 });
  await page.mouse.up();
  assert((await value()).width < 80);
  assert.deepEqual((await events()).slice(history).map(({action,source}) => ({action,source})), [{action:'width',source:'pointer'}]);

  const phone = await open({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  const phoneWidth = phone.widget.getByRole('slider', { name: 'Column width', exact: true });
  await phoneWidth.scrollIntoViewIfNeeded();
  const slider = await phoneWidth.boundingBox();
  await phone.page.touchscreen.tap(slider.x + slider.width * 0.3, slider.y + slider.height / 2);
  assert((await phone.value()).width < 90);
  assert.equal(await phone.page.evaluate(() => document.documentElement.scrollWidth), 390);
  assert.deepEqual(errors, []);
  console.log('Caption Fit Gauge: real wrapping and line budget, safe text, pointer preview/revert, keyboard and 390px touch verified.');
} finally {
  await browser?.close();
  host?.kill();
}
