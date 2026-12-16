import { spawn } from 'node:child_process';
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';

const port = Number(process.env.FOLIODEPTH_INSTALL_PORT ?? 4392);
const base = process.env.FOLIODEPTH_URL ?? `http://127.0.0.1:${port}/`;
const server = process.env.FOLIODEPTH_URL ? null : spawn(process.execPath, ['scripts/serve.mjs'], {
  stdio: 'ignore', env: { ...process.env, PORT: String(port) },
});
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
let browser;
try {
  for (let i = 0; i < 40; i++) {
    try { if ((await fetch(base)).ok) break; } catch (err) { if (i === 39) throw err; }
    await wait(75);
  }
  browser = await chromium.launch({ executablePath: process.env.FOLIODEPTH_CHROMIUM || undefined, args: ['--no-sandbox'] });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, permissions: ['clipboard-read', 'clipboard-write'] });
  const page = await context.newPage();
  await page.goto(base);
  const photos = await page.locator('.card figure img').evaluateAll(images => images.map(i => ({url:i.src,alt:i.alt})));
  assert.equal(photos.length, await page.locator('.card').count(), 'Each component needs its own gallery illustration');
  const hashes = await Promise.all(photos.map(async ({url,alt}) => {
    assert(alt.trim(), 'Each gallery image needs useful alternative text');
    const response = await fetch(url);
    assert(response.ok && response.headers.get('content-type')?.startsWith('image/'), `Broken image: ${url}`);
    return createHash('sha256').update(Buffer.from(await response.arrayBuffer())).digest('hex');
  }));
  assert.equal(new Set(hashes).size, photos.length, 'Gallery artwork cannot be reused between components');
  const commands = await page.locator('.card button[data-copy]').evaluateAll(buttons => buttons.map(b => b.dataset.copy));
  assert(commands.length >= 4, 'Every component should have an install command');
  for (const card of await page.locator('.card').all()) {
    assert.equal(await card.locator('button[data-copy], a[download]').count() > 0, true, 'Each card must offer an install command or direct source');
  }
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
  for (const id of commands) {
    const command = await page.locator('#' + id).textContent();
    assert(command?.trim());
    const button = page.locator('[data-copy="' + id + '"]');
    await button.click();
    await page.waitForFunction(id => document.querySelector('[data-copy="' + id + '"]').textContent === 'Copied',id);
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), command);
  }
  assert(await page.getByRole('link', { name: 'Download .tgz', exact: true }).count() >= 3);
  const browserSource = page.getByRole('link', { name: 'Download JS', exact: true }).first();
  if (await browserSource.count()) {
    const result = page.waitForEvent('download');
    await browserSource.click();
    assert((await result).suggestedFilename().endsWith('.js'));
  }
  await page.getByText('Set up npm or install from a download', { exact: true }).click();
  assert(await page.locator('.install-help p').first().isVisible());
  console.log('Copyable component commands, 390px layout, download controls and npm setup help passed.');
} finally {
  await browser?.close();
  server?.kill();
}
