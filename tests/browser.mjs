// Checks the built page in Chromium. Run `npm run build` first, then `npm run test:browser`.
import assert from 'node:assert/strict';
import { createReadStream, existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { extname } from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const file = new URL(`../dist${path === '/' ? '/index.html' : path}`, import.meta.url);
  if (!existsSync(file)) return res.writeHead(404).end();
  res.writeHead(200, { 'content-type': TYPES[extname(file.pathname)] ?? 'application/octet-stream' });
  createReadStream(file).pipe(res);
}).listen(0);
const home = `http://localhost:${server.address().port}/`;
const browser = await chromium.launch();
const failures = [];

async function check(name, options, run) {
  const { url = '', ...ctx } = options;
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: 'light', ...ctx });
  const page = await context.newPage();
  const problems = [];
  page.on('pageerror', (e) => problems.push(`error: ${e.message}`));
  page.on('request', (r) => {
    if (!r.url().startsWith(home) && !r.url().startsWith('data:')) problems.push(`outside request: ${r.url()}`);
  });
  page.on('response', (r) => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`));
  try {
    await page.goto(home + url);
    await run(page);
    assert.deepEqual(problems, []);
    console.log(`ok   ${name}`);
  } catch (e) {
    failures.push(name);
    console.log(`FAIL ${name}\n     ${String(e.message).split('\n').slice(0, 12).join('\n     ')}`);
  }
  await context.close();
}

const count = async (p) => Number.parseInt(await p.innerText('#count'), 10);
const phone = { viewport: { width: 390, height: 844 }, hasTouch: true };

/** Text contrast from computed colours. Text on pictures is skipped. */
const contrast = () => {
  const rgb = (s) => (s.match(/[\d.]+/g) ?? []).map(Number);
  const lum = ([r, g, b]) => [r, g, b].map((v) => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
  const bad = [];
  for (const el of document.querySelectorAll('body *')) {
    if (el.closest('svg,script,style,noscript,.skip,.slide:not(.on)') || !el.checkVisibility()) continue;
    if (![...el.childNodes].some((n) => n.nodeType === 3 && n.data.trim())) continue;
    let b = el;
    while (b && (rgb(getComputedStyle(b).backgroundColor)[3] ?? 1) === 0) b = b.parentElement;
    const cs = getComputedStyle(el);
    const [x, y] = [lum(rgb(cs.color)), lum(rgb(getComputedStyle(b ?? document.body).backgroundColor))];
    const ratio = (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
    if (ratio < 4.5 || Number.parseFloat(cs.fontSize) < 14) bad.push(`${el.className || el.tagName} "${el.textContent.trim().slice(0, 20)}" ${ratio.toFixed(2)} ${cs.fontSize}`);
  }
  return bad;
};

const checks = [
  ['front page shows every link and fits the screen', {}, async (p) => {
    assert.ok((await count(p)) > 200);
    assert.equal(await p.locator('.shelf').count(), 13);
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), 1280);
    assert.equal(await p.locator('h1').count(), 1);
  }],
  ['phone: fits the screen, and targets are large enough', phone, async (p) => {
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), 390);
    const small = await p.evaluate(() => [...document.querySelectorAll('a,button,label')].filter((e) => e.checkVisibility() && !e.closest('.dots,.skip')).map((e) => [e.textContent.trim().slice(0, 20), e.getBoundingClientRect()]).filter(([, r]) => r.height < 44 || r.width < 44).map(([t, r]) => `${t} ${r.width}x${r.height}`));
    assert.deepEqual(small, []);
    const row = await p.evaluate(() => [...document.querySelector('.steer').children].map((e) => e.getBoundingClientRect()).map((r) => [r.left, r.right]));
    row.forEach(([left], i) => i && assert.ok(left >= row[i - 1][1], 'the spotlight buttons overlap'));
    assert.ok(row.at(-1)[1] <= 390);
  }],
  ['spotlight: arrows, dots and drag', {}, async (p) => {
    const name = () => p.getAttribute('.slide.on', 'aria-label');
    const first = await name();
    await p.click('#next');
    await p.waitForTimeout(900);
    const second = await name();
    assert.notEqual(second, first);
    await p.click('#dots button >> nth=4');
    await p.waitForTimeout(1200);
    assert.equal(await p.getAttribute('#dots button >> nth=4', 'aria-current'), 'true');
    const b = await p.locator('.slide.on').boundingBox();
    await p.mouse.move(b.x + 700, b.y + 60);
    await p.mouse.down();
    await p.mouse.move(b.x + 400, b.y + 60, { steps: 8 });
    await p.mouse.up();
    await p.waitForTimeout(1200);
    assert.equal(await p.getAttribute('#dots button >> nth=5', 'aria-current'), 'true');
    const before = await p.innerHTML('#town');
    await p.click('#town');
    assert.notEqual(await p.innerHTML('#town'), before);
    await p.click('#calm');
    assert.equal((await p.innerText('#calm')).trim(), 'Start bevegelse');
  }],
  ['spotlight: does not move by itself', {}, async (p) => {
    const first = await p.getAttribute('.slide.on', 'aria-label');
    await p.waitForTimeout(7000);
    assert.equal(await p.getAttribute('.slide.on', 'aria-label'), first);
  }],
  ['the music squares work with the keyboard', {}, async (p) => {
    await p.click('#dots button >> nth=2');
    await p.waitForTimeout(1200);
    await p.focus('#pads rect');
    await p.keyboard.press('ArrowRight');
    const at = () => p.evaluate(() => [document.activeElement.getAttribute('aria-label'), document.activeElement.getAttribute('aria-pressed')]);
    const [label, on] = await at();
    assert.equal(label, '1, 2');
    await p.keyboard.press('Enter');
    assert.notEqual((await at())[1], on);
  }],
  ['a subject can be shared, and back returns', {}, async (p) => {
    await p.focus('#areas button >> nth=2');
    await p.keyboard.press('Enter');
    assert.match(p.url(), /\?fag=naturfag$/);
    assert.match(await p.evaluate(() => document.activeElement.textContent), /Naturfag/);
    await p.fill('#q', 'kart');
    assert.match(p.url(), /\?q=kart$/);
    await p.goBack();
    assert.equal(await p.innerText('#title'), 'Naturfag');
    assert.equal(await p.inputValue('#q'), '');
    await p.goBack();
    assert.equal(await p.innerText('#title'), 'Utforsk fagene');
  }],
  ['a shared address opens the right view', { url: '?fag=kart&fri=1' }, async (p) => {
    assert.equal(await p.innerText('#title'), 'Kart og geografi');
    assert.ok(await p.isChecked('#open'));
    assert.ok((await count(p)) > 20);
    await p.click('#more');
    assert.equal(await p.locator('#list .card').count(), await count(p));
  }],
  ['odd addresses are safe', { url: '?fag=finnes&q=%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E' }, async (p) => {
    assert.equal(await p.locator('#title img').count(), 0);
    assert.ok(await p.isVisible('#empty'));
    await p.click('#reset');
    assert.ok((await count(p)) > 200);
    assert.equal(await p.inputValue('#q'), '');
  }],
  ['search hides the spotlight and covers everything', {}, async (p) => {
    await p.fill('#q', 'kunstig intelligens');
    const ki = await count(p);
    assert.ok(ki > 5);
    assert.ok(!(await p.isVisible('#spotlight')));
    await p.fill('#q', 'ki');
    assert.equal(await count(p), ki);
  }],
  ['new only, and surprise me', {}, async (p) => {
    await p.click('#fresh');
    assert.ok((await p.locator('#list .card').count()) > 0);
    assert.equal(await p.locator('#list .fresh').count(), 0);
    await p.click('#surprise');
    assert.equal(await p.locator('#pick .card').count(), 1);
  }],
  ['English', {}, async (p) => {
    await p.click('#lang');
    assert.equal(await p.innerText('#title'), 'Explore the subjects');
    assert.equal((await p.innerText('#calm')).trim(), 'Stop motion');
    await p.reload();
    assert.equal(await p.innerText('#title'), 'Explore the subjects');
    assert.equal(await p.getAttribute('html', 'lang'), 'en');
  }],
  ['contrast and text size, light', {}, async (p) => assert.deepEqual(await p.evaluate(contrast), [])],
  ['contrast and text size, dark', { colorScheme: 'dark' }, async (p) => {
    assert.equal(await p.getAttribute('html', 'data-mode'), 'dark');
    assert.deepEqual(await p.evaluate(contrast), []);
    await p.click('#mode');
    assert.equal(await p.getAttribute('html', 'data-mode'), 'light');
  }],
  ['without JavaScript there is a list of links', { javaScriptEnabled: false }, async (p) => {
    assert.ok((await p.locator('.all-links a').count()) > 200);
  }],
];
await Promise.all(checks.map((c) => check(...c)));
await browser.close();
server.close();
console.log(failures.length ? `${failures.length} failed` : `${checks.length} passed`);
process.exitCode = failures.length ? 1 : 0;
