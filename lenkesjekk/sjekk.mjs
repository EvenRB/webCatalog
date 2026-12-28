// Åpner hver lenke én gang i Chromium, lagrer status og et lite skjermbilde.
import { chromium } from 'playwright';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const lenker = JSON.parse(readFileSync('lenker.json', 'utf8'));
mkdirSync('ut/bilder', { recursive: true });
const browser = await chromium.launch();
const res = [], ko = [...lenker];
async function apne({ id, url }) {
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 750 }, locale: 'nb-NO', acceptDownloads: false });
  const page = await ctx.newPage(), r = { id, url };
  page.on('dialog', d => d.dismiss().catch(() => {}));
  try {
    const svar = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    r.http = svar?.status() ?? null;
    await page.waitForTimeout(6000);
    r.slutt = page.url();
    r.tittel = (await page.title()).slice(0, 120);
    r.tekst = (await page.evaluate(() => document.body?.innerText ?? '')).replace(/\s+/g, ' ').slice(0, 300);
    await page.screenshot({ path: `ut/bilder/${id}.jpg`, type: 'jpeg', quality: 55, timeout: 15000 });
  } catch (e) { r.feil = String(e.message).split('\n')[0].slice(0, 200); }
  await ctx.close().catch(() => {});
  return r;
}
const frist = (p, id) => Promise.race([p, new Promise(ok => setTimeout(() => ok({ id, feil: 'tidsavbrudd' }), 75000))]);
await Promise.all(Array.from({ length: 6 }, async () => {
  for (let l; (l = ko.shift());) {
    let r = await frist(apne(l), l.id);
    if (r.feil || r.http >= 400) r = { ...(await frist(apne(l), l.id)), forsok: 2 };
    res.push({ url: l.url, ...r }); console.log(r.http ?? '-', l.id, r.feil ?? '');
  }
}));
res.sort((a, b) => a.id.localeCompare(b.id));
writeFileSync('ut/resultat.json', JSON.stringify(res, null, 1));
await Promise.race([browser.close(), new Promise(r => setTimeout(r, 5000))]);
process.exit(0);
