// Capture the fictional hishab Customers page: full 2x texture, empty backplate,
// per-card 2x cutouts and layout.json (page-space CSS px). Re-runnable.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('/opt/node22/lib/node_modules/playwright');
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const OUT = path.join(root, 'public/textures/live');
fs.mkdirSync(OUT, { recursive: true });
const URL = 'file://' + path.join(root, 'product/customers.html');

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 });
await page.goto(URL);
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(600);

await page.screenshot({ path: path.join(OUT, 'customers-full.png') });

const cards = await page.$$eval('.card', (els) =>
  els.map((e, i) => {
    const r = e.getBoundingClientRect();
    return { i, title: e.dataset.title, x: r.x, y: r.y, w: r.width, h: r.height, file: `card-${String(i).padStart(2, '0')}.png` };
  }),
);
const els = await page.$$('.card');
for (let i = 0; i < els.length; i++) {
  await els[i].screenshot({ path: path.join(OUT, cards[i].file), omitBackground: true });
}
const search = await page.$eval('.search', (e) => {
  const r = e.getBoundingClientRect();
  return { x: r.x, y: r.y, w: r.width, h: r.height };
});

await page.evaluate(() => document.body.classList.add('empty'));
await page.waitForTimeout(100);
await page.screenshot({ path: path.join(OUT, 'customers-empty.png') });

fs.writeFileSync(
  path.join(OUT, 'layout.json'),
  JSON.stringify({ customers: { pageH: 1080, search, cards } }, null, 2),
);
await browser.close();
console.log('captured', cards.length, 'cards', search);
