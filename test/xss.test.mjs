// Every piece of user text must reach the page escaped. Two layers:
//   1. known attack strings in every field, theme, layout and paper;
//   2. a seeded property test with random hostile text (replay with the seed).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderSheets, renderPreview } from '../skills/shelftalker-md/scripts/lib/render.mjs';
import { THEME_IDS } from '../skills/shelftalker-md/scripts/themes/index.mjs';
import { LAYOUT_IDS } from '../skills/shelftalker-md/scripts/lib/layouts.mjs';
import { PAPER_IDS } from '../skills/shelftalker-md/scripts/lib/papers.mjs';

const ATTACKS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '"><svg onload=alert(1)>',
  "'><iframe src=javascript:alert(1)>",
  '</title><script>alert(1)</script>',
  '</style><script>alert(1)</script>',
  '<b onmouseover=alert(1)>bold</b>',
  '&lt;script&gt; already escaped &amp; stays text',
];
const TEXT_FIELDS = ['product', 'maker', 'origin', 'note', 'by', 'size', 'unit_price'];

/** The only <script> in a page is the fit script; no tag carries an on* handler. */
function assertSafe(html, label) {
  assert.equal((html.match(/<script\b/gi) || []).length, 1, `${label}: one script only`);
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    assert.doesNotMatch(tag.replace(/"[^"]*"/g, '""'), /\son[a-z]+\s*=/i, `${label}: event handler attribute in ${tag.slice(0, 80)}`);
  }
  assert.doesNotMatch(html, /<(img|iframe|b)\b/i, `${label}: injected tag`);
  assert.equal((html.match(/<svg\b/gi) || []).length, (html.match(/<svg class="marks"/g) || []).length, `${label}: injected svg`);
  assert.doesNotMatch(html, /<[^>]*javascript:/i, `${label}: javascript: URL in a tag`);
}

test('attack strings in every field, theme, layout and paper are escaped', () => {
  for (const attack of ATTACKS) {
    for (const field of [...TEXT_FIELDS, 'tag', 'shop']) {
      const product = { product: 'P', price: 5, was: 6, size: '500 g', note: 'n', by: 'b', maker: 'm', origin: 'o', tags: ['new'] };
      if (field === 'tag') product.tags = [attack];
      else if (field !== 'shop') product[field] = attack;
      const doc = { shop: field === 'shop' ? attack : 'Shop', products: [product] };
      for (const theme of THEME_IDS) {
        for (const layout of LAYOUT_IDS) assertSafe(renderSheets(doc, { theme, layout, paper: PAPER_IDS[0] }), `${field}/${theme}/${layout}: ${attack}`);
      }
      assertSafe(renderSheets(doc, { paper: 'letter' }), `${field}/letter`);
    }
  }
});

test('the lang, currency and words fields cannot break out of the page', () => {
  const html = renderSheets({ lang: 'en" onload="alert(1)', currency: 'EUR', words: { save: '<img src=x onerror=alert(1)> {n}', was: '"><script>x</script>' }, products: [{ product: 'T', price: 5, was: 8 }] });
  assert.match(html, /lang="en&quot; onload=&quot;alert\(1\)"/);
  assertSafe(html, 'lang and words');
});

test('preview escapes too', () => {
  assertSafe(renderPreview({ shop: ATTACKS[0], products: [{ product: ATTACKS[1], price: 1, maker: ATTACKS[2], note: ATTACKS[3], by: ATTACKS[4], tags: [ATTACKS[5]] }] }, { themes: THEME_IDS, layouts: LAYOUT_IDS }), 'preview');
});

// mulberry32: small, fast, deterministic.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PIECES = ['<', '>', '"', "'", '&', '/', '=', 'script', 'onerror', ' ', '\n', '- ', 'مرحبا', 'שלום', '種', '🌱', 'é', 'x', String.fromCharCode(0x202e), String.fromCharCode(0)];

test('property: random hostile text never injects markup', () => {
  const SEED = 20261204;
  const CASES = 300;
  const r = rng(SEED);
  const text = (max) => Array.from({ length: 1 + Math.floor(r() * max) }, () => PIECES[Math.floor(r() * PIECES.length)]).join('');
  for (let i = 0; i < CASES; i++) {
    const doc = { shop: text(6), products: [{ product: text(12), maker: text(6), origin: text(6), note: text(30), by: text(4), size: text(4), tags: [text(3)], price: 4.5, was: 6 }] };
    try {
      assertSafe(renderSheets(doc, { theme: THEME_IDS[i % THEME_IDS.length], layout: LAYOUT_IDS[i % LAYOUT_IDS.length] }), `case ${i}`);
    } catch (e) {
      e.message += `\n(seed ${SEED}, case ${i}, doc ${JSON.stringify(doc)})`;
      throw e;
    }
  }
});
