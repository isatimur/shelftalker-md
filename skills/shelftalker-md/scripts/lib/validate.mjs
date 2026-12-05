// Validate a shelf document. Zero dependencies: this mirrors schema/shelftalker-md.schema.json,
// and test/engine.test.mjs keeps the two in step.

import { THEME_IDS } from '../themes/index.mjs';
import { PAPER_IDS } from './papers.mjs';
import { LAYOUT_IDS } from './layouts.mjs';
import { charCount, parseCsv, WORD_KEYS } from './text.mjs';
import { normCurrency, validLocale, toAmount, parseSize } from './money.mjs';

export const LIMITS = { shop: 60, product: 80, maker: 60, origin: 60, note: 220, by: 40, size: 30, unit_price: 40, tag: 24 };
export const MAX_PRODUCTS = 500;
export const MAX_COPIES = 100;
export const MAX_TAGS = 4;
export const REQUIRED = ['products'];
export const DOC_FIELDS = ['$schema', 'shop', 'currency', 'locale', 'lang', 'theme', 'layout', 'paper', 'per', 'words', 'products'];
export const PRODUCT_FIELDS = ['product', 'price', 'was', 'size', 'unit_price', 'maker', 'origin', 'note', 'by', 'tags', 'copies'];
export const REQUIRED_PRODUCT = ['product', 'price'];
const LANG = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;
const NOTE_WARN = 140;

/** The tags of a product as a list: an array, or text split at ; | or a comma. */
export function tagList(tags) {
  if (Array.isArray(tags)) return tags;
  if (typeof tags === 'string') return tags.split(/[;|,]/).map((t) => t.trim()).filter(Boolean);
  return [];
}

/** Check a document. Returns { errors, warnings }; errors block rendering. */
export function validate(doc) {
  const errors = [];
  const warnings = [];
  if (!doc || typeof doc !== 'object' || Array.isArray(doc)) {
    return { errors: ['the file must hold one object with a "products" list'], warnings };
  }
  for (const key of Object.keys(doc)) {
    if (!DOC_FIELDS.includes(key)) errors.push(`unknown field "${key}" (allowed: ${DOC_FIELDS.slice(1).join(', ')})`);
  }
  for (const key of ['$schema', 'shop', 'currency', 'locale', 'lang', 'theme', 'layout', 'paper', 'per']) {
    if (doc[key] !== undefined && typeof doc[key] !== 'string') errors.push(`"${key}" must be text`);
  }
  if (typeof doc.shop === 'string' && charCount(doc.shop) > LIMITS.shop) errors.push(`"shop" has ${charCount(doc.shop)} characters; the limit is ${LIMITS.shop}`);
  if (typeof doc.currency === 'string' && !normCurrency(doc.currency)) {
    errors.push(`"currency" is "${doc.currency}"; use a code such as EUR, GBP, USD or JPY, or a symbol: € £ $ ¥`);
  }
  if (typeof doc.locale === 'string' && !validLocale(doc.locale)) errors.push(`"locale" is "${doc.locale}"; use a language tag such as "en-GB" or "de-DE"`);
  if (typeof doc.lang === 'string' && !LANG.test(doc.lang)) errors.push(`"lang" is "${doc.lang}"; use a language tag such as "en", "pt-BR" or "ja"`);
  for (const [key, ids] of [['theme', THEME_IDS], ['layout', LAYOUT_IDS], ['paper', PAPER_IDS], ['per', ['base', '100']]]) {
    if (typeof doc[key] === 'string' && !ids.includes(doc[key])) errors.push(`"${key}" is "${doc[key]}"; use one of: ${ids.join(', ')}`);
  }
  if (doc.words !== undefined) {
    if (!doc.words || typeof doc.words !== 'object' || Array.isArray(doc.words)) errors.push('"words" must be an object such as {"save": "Save {n}%"}');
    else {
      for (const [k, v] of Object.entries(doc.words)) {
        if (!WORD_KEYS.includes(k)) errors.push(`words: unknown key "${k}" (allowed: ${WORD_KEYS.join(', ')})`);
        else if (typeof v !== 'string' || charCount(v) > 40) errors.push(`words.${k} must be text of 40 characters or fewer`);
      }
    }
  }
  if (!Array.isArray(doc.products) || doc.products.length === 0) {
    errors.push('"products" is required: a list with at least one product');
    return { errors, warnings };
  }
  if (doc.products.length > MAX_PRODUCTS) errors.push(`"products" has ${doc.products.length} entries; the limit is ${MAX_PRODUCTS}`);

  const seen = new Map();
  let noteOnTags = false;
  doc.products.forEach((p, i) => {
    const at = (name) => `product ${i + 1}${name ? ` ("${String(name).slice(0, 40)}")` : ''}`;
    if (!p || typeof p !== 'object' || Array.isArray(p)) {
      errors.push(`product ${i + 1}: must be an object with "product" and "price"`);
      return;
    }
    const where = at(typeof p.product === 'string' ? p.product : '');
    for (const key of Object.keys(p)) {
      if (!PRODUCT_FIELDS.includes(key)) errors.push(`${where}: unknown field "${key}" (allowed: ${PRODUCT_FIELDS.join(', ')})`);
    }
    if (typeof p.product !== 'string' || p.product.trim() === '') errors.push(`${where}: "product" is required and must be non-empty text`);
    for (const key of ['size', 'unit_price', 'maker', 'origin', 'note', 'by']) {
      if (p[key] !== undefined && p[key] !== null && typeof p[key] !== 'string') errors.push(`${where}: "${key}" must be text`);
    }
    for (const key of ['product', 'size', 'unit_price', 'maker', 'origin', 'note', 'by']) {
      if (typeof p[key] === 'string' && charCount(p[key]) > LIMITS[key]) errors.push(`${where}: "${key}" has ${charCount(p[key])} characters; the limit is ${LIMITS[key]}`);
    }
    const price = toAmount(p.price);
    if (p.price === undefined || p.price === null || (typeof p.price === 'string' && p.price.trim() === '')) {
      errors.push(`${where}: the price is missing; add "price": 12.50 (the price a customer pays now)`);
    } else if (price === null) {
      errors.push(`${where}: "price" is "${p.price}"; use a plain number such as 12.50, with no currency symbol`);
    }
    let was = null;
    if (p.was !== undefined && p.was !== null && !(typeof p.was === 'string' && p.was.trim() === '')) {
      was = toAmount(p.was);
      if (was === null) errors.push(`${where}: "was" is "${p.was}"; use a plain number such as 15.00`);
      else if (price !== null && price > was) errors.push(`${where}: the sale price ${price} is higher than the original price ${was}; swap "price" and "was"`);
      else if (price !== null && price === was) warnings.push(`${where}: "was" equals "price", so no sale shows; remove "was"`);
    }
    if (p.copies !== undefined && p.copies !== null) {
      const c = Number(p.copies);
      if (!Number.isInteger(c) || c < 1 || c > MAX_COPIES) errors.push(`${where}: "copies" must be a whole number from 1 to ${MAX_COPIES}`);
    }
    if (p.tags !== undefined && p.tags !== null) {
      if (!Array.isArray(p.tags) && typeof p.tags !== 'string') errors.push(`${where}: "tags" must be a list, or text split with ; or |`);
      else {
        const tags = tagList(p.tags);
        if (tags.length > MAX_TAGS) errors.push(`${where}: ${tags.length} tags; the limit is ${MAX_TAGS}`);
        for (const t of tags) {
          if (typeof t !== 'string') errors.push(`${where}: every tag must be text`);
          else if (charCount(t) > LIMITS.tag) errors.push(`${where}: tag "${t.slice(0, 20)}…" has ${charCount(t)} characters; the limit is ${LIMITS.tag}`);
        }
      }
    }
    if (typeof p.size === 'string' && p.size.trim() && !p.unit_price && !parseSize(p.size)) {
      warnings.push(`${where}: size "${p.size}" is not a measure, so no unit price shows. Use a size such as 750 ml, 500 g or 6 x 33 cl, or set "unit_price".`);
    }
    if (typeof p.note === 'string' && charCount(p.note) > NOTE_WARN) warnings.push(`${where}: the note has ${charCount(p.note)} characters; on a talker the text shrinks above ${NOTE_WARN}. Shorten it.`);
    if (typeof p.note === 'string' && p.note.trim()) noteOnTags = true;
    if (typeof p.product === 'string') {
      const key = p.product.trim().toLowerCase();
      if (seen.has(key) && !seen.get(key)) warnings.push(`${where}: the name repeats an earlier product; use "copies" for more cards of one product`);
      seen.set(key, seen.has(key));
    }
  });
  const layout = typeof doc.layout === 'string' ? doc.layout : 'talker';
  if (noteOnTags && layout !== 'talker' && LAYOUT_IDS.includes(layout)) {
    warnings.push(`the staff notes print only on the "talker" layout; the "${layout}" layout leaves them out`);
  }
  return { errors, warnings };
}

// CSV header names, and the field each one fills. Headers match in lower case.
const CSV_COLUMNS = {
  product: 'product', name: 'product', title: 'product',
  price: 'price', now: 'price',
  was: 'was', original: 'was', old_price: 'was',
  size: 'size', quantity: 'size', weight: 'size',
  unit_price: 'unit_price', unitprice: 'unit_price',
  maker: 'maker', author: 'maker', producer: 'maker', brand: 'maker',
  origin: 'origin', country: 'origin', region: 'origin',
  note: 'note', staff_note: 'note', blurb: 'note', review: 'note',
  by: 'by', staff: 'by', reviewer: 'by',
  tags: 'tags', tag: 'tags',
  copies: 'copies', count: 'copies', qty: 'copies',
};

/** Turn CSV text into a list of products. Throws with a clear message when the header is wrong. */
export function csvToProducts(text) {
  const rows = parseCsv(text);
  if (rows.length === 0) throw new Error('the CSV file is empty; the first row must name the columns, such as: product,price,size');
  const fields = rows[0].map((h) => {
    const key = h.trim().toLowerCase().replace(/[\s-]+/g, '_');
    return CSV_COLUMNS[key] || null;
  });
  const bad = rows[0].filter((_, i) => !fields[i] && rows[0][i].trim() !== '');
  if (bad.length) throw new Error(`unknown CSV column${bad.length > 1 ? 's' : ''}: ${bad.map((b) => `"${b.trim()}"`).join(', ')} (use: product, price, was, size, unit_price, maker, origin, note, by, tags, copies)`);
  if (!fields.includes('product') || !fields.includes('price')) throw new Error('the CSV header needs a "product" column and a "price" column');
  return rows.slice(1).map((row) => {
    const p = {};
    fields.forEach((f, i) => {
      const v = (row[i] ?? '').trim();
      if (f && v !== '') p[f] = f === 'copies' && /^\d+$/.test(v) ? Number(v) : v;
    });
    if (p.product === undefined) p.product = '';
    if (p.price === undefined) p.price = '';
    return p;
  });
}
