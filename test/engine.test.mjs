// Engine tests: validation, money, unit prices, layouts, rendering, direction, schema agreement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate, LIMITS, REQUIRED, csvToProducts, DOC_FIELDS, PRODUCT_FIELDS } from '../skills/shelftalker-md/scripts/lib/validate.mjs';
import { renderSheets, renderPreview } from '../skills/shelftalker-md/scripts/lib/render.mjs';
import { textDir, langDir, esc } from '../skills/shelftalker-md/scripts/lib/text.mjs';
import { makeMoney, normCurrency, parseSize, unitPrice, percentOff, toAmount } from '../skills/shelftalker-md/scripts/lib/money.mjs';
import { PAPERS, PAPER_IDS } from '../skills/shelftalker-md/scripts/lib/papers.mjs';
import { LAYOUTS, LAYOUT_IDS, grid, MARGIN } from '../skills/shelftalker-md/scripts/lib/layouts.mjs';
import { parseYaml } from '../skills/shelftalker-md/scripts/lib/yaml.mjs';
import { readDoc } from '../skills/shelftalker-md/scripts/shelftalker-md.mjs';
import { THEMES, THEME_IDS } from '../skills/shelftalker-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const examples = fs.readdirSync(path.join(root, 'examples')).filter((f) => /\.(json|ya?ml|csv)$/.test(f));
const base = { products: [{ product: 'Honey', price: 7.9 }] };

test('there are at least five examples, and every example is valid', () => {
  assert.ok(examples.length >= 5);
  for (const f of examples) assert.deepEqual(validate(readDoc(path.join(root, 'examples', f))).errors, [], f);
});

test('validate: required fields, unknown fields, limits, enums', () => {
  assert.deepEqual(validate(base), { errors: [], warnings: [] });
  assert.match(validate({}).errors.join(), /"products" is required/);
  assert.match(validate({ products: [] }).errors.join(), /"products" is required/);
  assert.match(validate({ ...base, colour: 'red' }).errors.join(), /unknown field "colour"/);
  assert.match(validate({ ...base, theme: 'neon' }).errors.join(), /"theme" is "neon"/);
  assert.match(validate({ ...base, layout: 'huge' }).errors.join(), /"layout" is "huge"/);
  assert.match(validate({ ...base, paper: 'a3' }).errors.join(), /"paper" is "a3"/);
  assert.match(validate({ ...base, currency: 'ZZZZ' }).errors.join(), /"currency"/);
  assert.match(validate({ ...base, lang: 'english!' }).errors.join(), /"lang"/);
  assert.match(validate({ ...base, words: { nope: 'x' } }).errors.join(), /unknown key "nope"/);
  assert.match(validate([]).errors.join(), /one object/);
  const p = (x) => validate({ products: [{ product: 'A', price: 5, ...x }] });
  assert.match(p({ product: 'x'.repeat(81) }).errors.join(), /81 characters; the limit is 80/);
  assert.match(p({ tags: ['a', 'b', 'c', 'd', 'e'] }).errors.join(), /5 tags/);
  assert.match(p({ copies: 0 }).errors.join(), /"copies"/);
  assert.match(p({ colour: 'x' }).errors.join(), /unknown field "colour"/);
});

test('validate: missing prices and sale prices above the original are errors', () => {
  const missing = validate({ products: [{ product: 'Honey' }] });
  assert.match(missing.errors.join(), /product 1 \("Honey"\): the price is missing/);
  assert.match(validate({ products: [{ product: 'Honey', price: '' }] }).errors.join(), /price is missing/);
  assert.match(validate({ products: [{ product: 'Honey', price: '£5' }] }).errors.join(), /plain number/);
  const high = validate({ products: [{ product: 'Wine', price: 20, was: 15 }] });
  assert.match(high.errors.join(), /sale price 20 is higher than the original price 15/);
  const same = validate({ products: [{ product: 'Wine', price: 15, was: 15 }] });
  assert.deepEqual(same.errors, []);
  assert.match(same.warnings.join(), /"was" equals "price"/);
  assert.deepEqual(validate({ products: [{ product: 'Wine', price: '12,50', was: '15.00' }] }).errors, []);
});

test('validate: warnings for odd sizes, long notes and repeated names', () => {
  const w = validate({ layout: 'tag-m', products: [{ product: 'A', price: 1, size: 'big', note: 'x'.repeat(150) }, { product: 'a', price: 1 }] }).warnings.join('\n');
  assert.match(w, /size "big" is not a measure/);
  assert.match(w, /note has 150 characters/);
  assert.match(w, /repeats an earlier product/);
  assert.match(w, /staff notes print only on the "talker" layout/);
});

test('limits count characters, not UTF-16 units', () => {
  assert.deepEqual(validate({ products: [{ product: '🌱'.repeat(80), price: 1 }] }).errors, []);
  assert.equal(validate({ products: [{ product: '🌱'.repeat(81), price: 1 }] }).errors.length, 1);
});

test('the skill copy of the schema matches schema/, and both match the engine', () => {
  const a = fs.readFileSync(path.join(root, 'schema/shelftalker-md.schema.json'), 'utf8');
  const b = fs.readFileSync(path.join(root, 'skills/shelftalker-md/schema.json'), 'utf8');
  assert.equal(b, a, 'copy schema/shelftalker-md.schema.json to skills/shelftalker-md/schema.json');
  const schema = JSON.parse(a);
  assert.deepEqual(schema.properties.theme.enum, THEME_IDS);
  assert.deepEqual(schema.properties.paper.enum, PAPER_IDS);
  assert.deepEqual(schema.properties.layout.enum, LAYOUT_IDS);
  assert.deepEqual(schema.required, REQUIRED);
  assert.deepEqual(Object.keys(schema.properties), DOC_FIELDS);
  const item = schema.properties.products.items;
  assert.deepEqual(Object.keys(item.properties), PRODUCT_FIELDS);
  for (const k of ['product', 'maker', 'origin', 'note', 'by', 'size', 'unit_price']) assert.equal(item.properties[k].maxLength, LIMITS[k], k);
  assert.equal(schema.properties.shop.maxLength, LIMITS.shop);
});

test('currency symbols and locale formatting: € £ $ ¥', () => {
  assert.equal(normCurrency('€'), 'EUR');
  assert.equal(normCurrency('£'), 'GBP');
  assert.equal(normCurrency('$'), 'USD');
  assert.equal(normCurrency('¥'), 'JPY');
  assert.equal(normCurrency('gbp'), 'GBP');
  assert.equal(normCurrency('nope'), null);
  assert.equal(makeMoney('GBP', 'en-GB').text(14), '£14.00');
  assert.equal(makeMoney('USD', 'en-US').text(4.5), '$4.50');
  assert.equal(makeMoney('JPY', 'ja-JP').text(1650), '¥1,650');
  assert.match(makeMoney('EUR', 'fr-FR').text(19.5), /^19,50\s€$/);
  assert.match(makeMoney('EUR', 'de-DE').text(3.2), /^3,20\s€$/);
  assert.equal(makeMoney('GBP', 'en-GB').html(12.5), '<span class="cur">£</span><span class="int">12</span><span class="dec">.50</span>');
  assert.match(makeMoney('EUR', 'fr-FR').html(1234.5), /<span class="int">1\s234<\/span><span class="dec">,50<\/span>.*<span class="cur">€<\/span>/);
});

test('sizes and unit prices', () => {
  assert.deepEqual(parseSize('750 ml'), { kind: 'volume', amount: 750 });
  assert.deepEqual(parseSize('75 cl'), { kind: 'volume', amount: 750 });
  assert.deepEqual(parseSize('1,5 kg'), { kind: 'mass', amount: 1500 });
  assert.deepEqual(parseSize('6 x 33 cl'), { kind: 'volume', amount: 1980 });
  assert.deepEqual(parseSize('40枚'), { kind: 'count', amount: 40 });
  assert.equal(parseSize('big'), null);
  assert.equal(parseSize(''), null);
  const wine = unitPrice(18.5, '750 ml');
  assert.equal(wine.basis, 'L');
  assert.equal(wine.amount.toFixed(2), '24.67');
  assert.equal(unitPrice(5.4, '200 g').amount.toFixed(2), '27.00');
  assert.deepEqual(unitPrice(1650, '50 ml', '100'), { amount: 3300, basis: '100 ml' });
  assert.equal(unitPrice(480, '40枚').basis, 'pc');
  assert.equal(unitPrice(5, '1 pc'), null);
  assert.equal(percentOff(12, 16), 25);
  assert.equal(percentOff(12, 12), 0);
  assert.equal(toAmount('12,50'), 12.5);
  assert.equal(toAmount('abc'), null);
});

test('layouts: N-up grids that fit every paper with room for crop marks', () => {
  const expected = { talker: [4, 4], 'tag-l': [9, 9], 'tag-m': [16, 16], 'tag-s': [36, 36], strip: [22, 20] };
  for (const id of LAYOUT_IDS) {
    PAPER_IDS.forEach((pid, i) => {
      const l = LAYOUTS[id];
      const p = PAPERS[pid];
      const g = grid(l, p);
      assert.equal(g.per, expected[id][i], `${id} on ${pid}`);
      assert.ok(g.x0 >= MARGIN - 1e-6 && g.y0 >= MARGIN - 1e-6, `${id} on ${pid}: margin`);
      assert.ok(g.x0 + g.cols * l.w <= p.w - MARGIN + 1e-6 && g.y0 + g.rows * l.h <= p.h - MARGIN + 1e-6);
    });
  }
});

test('render: sheets, crop marks, N-up, the right page size', () => {
  const doc = { currency: 'GBP', products: Array.from({ length: 9 }, (_, i) => ({ product: `Item ${i}`, price: 3 + i })) };
  for (const theme of THEME_IDS) {
    for (const paper of PAPER_IDS) {
      const info = {};
      const html = renderSheets(doc, { theme, layout: 'talker', paper, info });
      const p = PAPERS[paper];
      assert.match(html, new RegExp(`@page\\{size:${p.w}mm ${p.h}mm;margin:0\\}`));
      assert.equal(info.per, 4);
      assert.equal(info.sheets, 3);
      assert.equal((html.match(/<section class="sheet"/g) || []).length, 3);
      assert.equal((html.match(/<article class="card /g) || []).length, 9);
      assert.equal((html.match(/<svg class="marks"/g) || []).length, 3);
      assert.match(html, new RegExp(`theme-${theme} l-talker`));
      assert.match(html, /data-fit="pending"/);
    }
  }
  assert.doesNotMatch(renderSheets(doc, { marks: false }), /<svg class="marks"/);
});

test('render: copies, unit price, sale, locale', () => {
  const doc = {
    currency: 'EUR',
    lang: 'fr',
    locale: 'fr-FR',
    shop: 'Cave',
    products: [{ product: 'Sous la Lune', price: 16.9, was: 21, size: '75 cl', copies: 3, tags: ['staff pick', 'Biodynamique'], note: 'Frais.', by: 'Camille' }],
  };
  const info = {};
  const html = renderSheets(doc, { info });
  assert.equal(info.cards, 3);
  assert.match(html, /<html lang="fr" dir="ltr"/);
  assert.match(html, /22,53\s€ \/ L/);
  assert.match(html, /is-sale/);
  assert.match(html, /-20 %/);
  assert.match(html, />Coup de cœur</);
  assert.match(html, />Biodynamique</);
  assert.match(html, /<s>21,00\s€<\/s>/);
  assert.match(html, /<blockquote class="c-note"><p class="c-text" dir="auto">Frais\.<\/p><footer class="c-by" dir="auto">Camille<\/footer>/);
});

test('render: options override the document; unknown values throw', () => {
  assert.match(renderSheets({ ...base, theme: 'chalk' }), /theme-chalk/);
  assert.match(renderSheets({ ...base, theme: 'chalk' }, { theme: 'market' }), /class="card theme-market/);
  assert.match(renderSheets({ ...base, layout: 'strip' }), /l-strip/);
  assert.throws(() => renderSheets(base, { theme: 'neon' }), /unknown theme/);
  assert.throws(() => renderSheets(base, { paper: 'a3' }), /unknown paper/);
  assert.throws(() => renderSheets(base, { layout: 'huge' }), /unknown layout/);
  assert.doesNotMatch(renderSheets(base, { webfonts: false }), /fonts\.googleapis/);
  assert.match(renderSheets(base), /fonts\.googleapis/);
});

test('preview: one figure per theme, every layout asked for', () => {
  const html = renderPreview(base);
  assert.equal((html.match(/<figure class="pv"/g) || []).length, 3);
  const all = renderPreview(base, { themes: THEME_IDS, layouts: LAYOUT_IDS });
  assert.equal((all.match(/<article class="card /g) || []).length, 25);
  for (const id of THEME_IDS) assert.match(all, new RegExp(`${id} <span>· ${esc(THEMES[id].label)}`));
  assert.throws(() => renderPreview(base, { item: 5 }), /no product 6/);
});

test('right-to-left and non-Latin text', () => {
  assert.equal(textDir('مرحبا'), 'rtl');
  assert.equal(textDir('שלום'), 'rtl');
  assert.equal(textDir('123'), 'auto');
  assert.equal(langDir('ar'), 'rtl');
  assert.equal(langDir('pt-BR'), 'ltr');
  const ar = { lang: 'ar', currency: 'USD', products: [{ product: 'عسل الزهور البرية', price: 7.9, note: 'ناعم وخفيف.', by: 'ليلى' }] };
  assert.deepEqual(validate(ar).errors, []);
  const html = renderSheets(ar);
  assert.match(html, /<html lang="ar" dir="rtl"/);
  assert.match(html, /<h2 class="c-name" dir="auto">عسل الزهور البرية<\/h2>/);
  const jp = renderSheets(readDoc(path.join(root, 'examples/stationery-ja.json')));
  assert.match(jp, /万年筆インク 瑠璃色/);
  assert.match(jp, /<span class="cur">¥<\/span><span class="int">1,650<\/span>/);
  assert.match(jp, /¥3,300 \/ 100 ml/);
  assert.match(jp, /スタッフおすすめ/);
  const ru = renderSheets({ lang: 'ru', currency: 'EUR', products: [{ product: 'Мёд', price: 5 }] });
  assert.match(ru, /Мёд/);
});

test('CSV and YAML inputs', () => {
  const rows = csvToProducts('Product,Price,Was,Tags\n"Jam, plum",3.5,4,vegan;local\nTea,2,,\n');
  assert.deepEqual(rows[0], { product: 'Jam, plum', price: '3.5', was: '4', tags: 'vegan;local' });
  assert.deepEqual(rows[1], { product: 'Tea', price: '2' });
  assert.throws(() => csvToProducts('name,cost\nx,1'), /unknown CSV column/);
  assert.throws(() => csvToProducts('size\n1 kg'), /"product" column and a "price" column/);
  assert.throws(() => csvToProducts(''), /empty/);
  assert.deepEqual(parseYaml('products:\n  - product: A\n    price: 2.5\n    tags: [x, y z]\n'), { products: [{ product: 'A', price: 2.5, tags: ['x', 'y z'] }] });
  const csv = readDoc(path.join(root, 'examples/cheese-counter.csv'));
  assert.equal(csv.shop, 'Moss Lane Cheese Counter');
  assert.equal(csv.currency, 'GBP');
  assert.equal(csv.products.length, 10);
  assert.equal(csv.products[8].product, 'Crumbly Lancashire, mild');
});

test('every theme has an id, label, mood, fonts and scoped CSS', () => {
  assert.equal(THEME_IDS.length, 5);
  for (const [id, t] of Object.entries(THEMES)) {
    assert.equal(t.id, id);
    for (const k of ['label', 'mood', 'css']) assert.equal(typeof t[k], 'string', `${id}.${k}`);
    assert.ok(Array.isArray(t.fonts) && t.fonts.length >= 2);
    for (const rule of t.css.split('}').map((r) => r.trim()).filter(Boolean)) {
      for (const sel of rule.split('{')[0].split(',')) assert.match(sel.trim(), new RegExp(`^\\.theme-${id}\\b`), `${id}: scope every selector to .theme-${id}: ${sel.slice(0, 60)}`);
    }
  }
});
