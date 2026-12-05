// Build the website assets from the real engine. Never hand-draw a sample.
//   site/examples/<example>.html   every example, in its own theme and layout
//   site/shots/hero-*.jpg          the first sheet of two examples
//   site/shots/<theme>.jpg         one product as a talker, a tag and a strip, per theme
//   site/shots/layouts.jpg         all five layouts in one theme
//   site/shots/ex-<example>.jpg    the first sheet of every example
//   site/sitemap.xml               the home page plus every example page
// Run: npm run site            (shots need Playwright; skip them with --no-shots)
import { readdirSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderSheets, renderPreview } from '../skills/shelftalker-md/scripts/lib/render.mjs';
import { validate } from '../skills/shelftalker-md/scripts/lib/validate.mjs';
import { readDoc } from '../skills/shelftalker-md/scripts/shelftalker-md.mjs';
import { THEME_IDS } from '../skills/shelftalker-md/scripts/themes/index.mjs';
import { LAYOUT_IDS } from '../skills/shelftalker-md/scripts/lib/layouts.mjs';

const SITE_URL = 'https://isatimur.github.io/shelftalker-md/';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'site');
const exDir = path.join(site, 'examples');
const shotDir = path.join(site, 'shots');
const cache = path.join(root, '.cache', 'site-build');
rmSync(exDir, { recursive: true, force: true });
rmSync(shotDir, { recursive: true, force: true });
for (const d of [exDir, shotDir, cache]) mkdirSync(d, { recursive: true });

// Which example and product shows each theme best.
const THEME_SHOTS = {
  kraft: ['bookshop-picks.json', 0],
  chalk: ['wine-shop.yaml', 1],
  market: ['cheese-counter.csv', 1],
  minimal: ['stationery-ja.json', 1],
  rustic: ['farm-shop.yaml', 1],
};
const SET = ['talker', 'tag-l', 'strip'];

const examples = readdirSync(path.join(root, 'examples')).filter((f) => /\.(json|ya?ml|csv)$/.test(f)).sort();
const docs = {};
const pages = [];
for (const file of examples) {
  const name = file.replace(/\.[a-z]+$/, '');
  const doc = readDoc(path.join(root, 'examples', file));
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  docs[file] = doc;
  const out = path.join(exDir, `${name}.html`);
  writeFileSync(out, renderSheets(doc));
  pages.push({ out, name });
}
console.log(`rendered ${pages.length} pages into site/examples/`);

const today = new Date().toISOString().slice(0, 10);
const urls = [`  <url><loc>${SITE_URL}</loc><lastmod>${today}</lastmod></url>`].concat(pages.map((p) => `  <url><loc>${SITE_URL}examples/${path.basename(p.out)}</loc></url>`));
writeFileSync(path.join(site, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
console.log(`wrote site/sitemap.xml: ${urls.length} URLs`);

if (!process.argv.includes('--no-shots')) {
  const { loadPlaywright, openCard } = await import('./load-playwright.mjs');
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1400, height: 1200 }, deviceScaleFactor: 1.5 });
  const shoot = async (html, selector, target, index = 0) => {
    const file = path.join(cache, `${path.basename(target, '.jpg')}.html`);
    writeFileSync(file, html);
    await openCard(page, file);
    if (selector === '.pv') await page.addStyleTag({ content: `.pv{padding:1.6rem}.pv figcaption{display:none}${target === 'layouts.jpg' ? '' : '.pv .set{max-width:640px}'}` });
    const fit = await page.evaluate(() => document.documentElement.dataset.fit);
    if (fit !== 'ok') throw new Error(`${target}: the text does not fit`);
    const el = (await page.$$(selector))[index];
    await el.screenshot({ path: path.join(shotDir, target), type: 'jpeg', quality: 84 });
    const box = await el.boundingBox();
    console.log(`shot site/shots/${target} ${Math.round(box.width)}x${Math.round(box.height)}`);
  };
  for (const [theme, [file, item]] of Object.entries(THEME_SHOTS)) {
    await shoot(renderPreview(docs[file], { themes: [theme], layouts: SET, item }), '.pv', `${theme}.jpg`);
  }
  await shoot(renderPreview(docs['bookshop-picks.json'], { themes: ['kraft'], layouts: LAYOUT_IDS, item: 0 }), '.pv', 'layouts.jpg');
  await shoot(renderSheets(docs['bookshop-picks.json'], { info: {} }), '.sheet', 'hero-books.jpg');
  await shoot(renderSheets(docs['wine-shop.yaml'], { info: {} }), '.sheet', 'hero-wine.jpg');
  for (const p of pages) {
    const file = examples.find((f) => f.startsWith(`${p.name}.`));
    await shoot(renderSheets(docs[file]), '.sheet', `ex-${p.name}.jpg`);
  }
  await browser.close();
}
