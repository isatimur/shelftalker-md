// Prove the print layout: render every example in every theme, layout and paper, print each
// to PDF in Chromium, and require one PDF page per sheet, text that fits, and a readable size.
// Run: npm run print-check [-- outDir]   (needs Playwright, see load-playwright.mjs)
import { readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPlaywright, openCard, countPdfPages } from './load-playwright.mjs';
import { renderSheets } from '../skills/shelftalker-md/scripts/lib/render.mjs';
import { validate } from '../skills/shelftalker-md/scripts/lib/validate.mjs';
import { readDoc } from '../skills/shelftalker-md/scripts/shelftalker-md.mjs';
import { PAPER_IDS } from '../skills/shelftalker-md/scripts/lib/papers.mjs';
import { LAYOUT_IDS } from '../skills/shelftalker-md/scripts/lib/layouts.mjs';
import { THEME_IDS } from '../skills/shelftalker-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = process.argv[2] || path.join(root, '.cache', 'print-check');
mkdirSync(outDir, { recursive: true });

// Below this the fit script has shrunk a card's text too far to read.
const MIN_SCALE = 0.6;

const examples = readdirSync(path.join(root, 'examples')).filter((f) => /\.(json|ya?ml|csv)$/.test(f)).sort();
if (!examples.length) throw new Error('no examples to check');

const { chromium } = loadPlaywright();
const browser = await chromium.launch();
const page = await browser.newPage();
let failures = 0;
let total = 0;
for (const file of examples) {
  const doc = readDoc(path.join(root, 'examples', file));
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  for (const theme of THEME_IDS) {
    for (const layout of LAYOUT_IDS) {
      for (const paper of PAPER_IDS) {
        const name = `${path.basename(file).replace(/\.[a-z]+$/, '')}-${theme}-${layout}-${paper}`;
        const html = path.join(outDir, `${name}.html`);
        const info = {};
        writeFileSync(html, renderSheets(doc, { theme, layout, paper, info }));
        await openCard(page, html);
        await page.emulateMedia({ media: 'print' });
        const fit = await page.evaluate(() => ({ fit: document.documentElement.dataset.fit, scale: Number(document.documentElement.dataset.scale) }));
        const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
        await page.emulateMedia({ media: 'screen' });
        const pages = countPdfPages(pdf);
        const ok = pages === info.sheets && fit.fit === 'ok' && fit.scale >= MIN_SCALE;
        total++;
        if (!ok) failures++;
        if (!ok || process.env.VERBOSE) console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${pages}/${info.sheets} pages, fit=${fit.fit}, min scale=${fit.scale}`);
      }
    }
  }
}
await browser.close();
console.log(failures ? `${failures} of ${total} layouts failed` : `all ${total} layouts print with one PDF page per sheet at a readable size (${examples.length} examples x ${THEME_IDS.length} themes x ${LAYOUT_IDS.length} layouts x ${PAPER_IDS.length} papers)`);
process.exit(failures ? 1 : 0);
