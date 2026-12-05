// Render a shelf document to one self-contained HTML file.
// Output: sheets (A4 or US Letter) of cut-to-size cards with crop marks, N-up.
// An inline script shrinks the text of any card that does not fit, in small steps
// (data-fit and data-scale on <html> tell the print check what happened).

import { esc, langDir, tagLabel, tagClass, wordsFor } from './text.mjs';
import { PAPERS, DEFAULT_PAPER } from './papers.mjs';
import { LAYOUTS, LAYOUT_IDS, DEFAULT_LAYOUT, grid, fontMm, MARGIN, MARK_GAP, MARK_LEN } from './layouts.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from '../themes/index.mjs';
import { makeMoney, normCurrency, validLocale, toAmount, unitPrice, percentOff } from './money.mjs';
import { tagList } from './validate.mjs';

const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%}
body{background:#cdc8bf;padding:32px 16px;display:flex;flex-direction:column;align-items:center;gap:32px;font-family:system-ui,-apple-system,"Segoe UI",sans-serif}
.sheet{position:relative;flex:none;width:var(--pw);height:var(--ph);background:#fff;overflow:hidden;box-shadow:0 1px 2px rgba(0,0,0,.1),0 16px 40px rgba(0,0,0,.18)}
.marks{position:absolute;left:0;top:0;width:var(--pw);height:var(--ph)}
.marks path{fill:none;stroke:#000;stroke-width:.18;stroke-linecap:butt}
.slug{position:absolute;bottom:4mm;font:5.5pt/1.2 system-ui,-apple-system,"Segoe UI",sans-serif;color:#6b6b6b;letter-spacing:.02em;white-space:nowrap}
.card{position:absolute;left:var(--x);top:var(--y);width:var(--w);height:var(--h);overflow:hidden;font-size:calc(var(--fs) * var(--scale,1));line-height:1.2;overflow-wrap:anywhere;font-synthesis:none}
.c-in{position:absolute;inset:0;display:flex;flex-direction:column;padding:var(--pad,1.4em);overflow:hidden}
.c-in>*{flex:none;min-width:0}
.c-note{flex:0 1 auto;min-height:0;margin-block:auto}
.c-buy{margin-top:auto}
.card.l-strip .c-buy{margin-top:0}
.c-tags{list-style:none;display:flex;flex-wrap:wrap;gap:.35em}
.c-buy{display:flex;flex-wrap:wrap;align-items:baseline;gap:.1em .6em}
.c-buy .c-unit{flex:1 1 100%}
.c-price{white-space:nowrap}
.c-name{display:block;overflow-wrap:normal;word-break:normal}
.c-lbl{font-size:.7em}
.c-price .c-lbl{display:none}
.card{--kn:1;--kp:1;--kpad:1}
.card.l-tag-l{--kn:1;--kp:1.1;--kpad:.9}
.card.l-tag-m{--kn:1.05;--kp:1.25;--kpad:.8}
.card.l-tag-s{--kn:1;--kp:1.3;--kpad:.7}
.card.l-strip{--kn:1.05;--kp:1;--kpad:.9}
.card.l-tag-l .c-note,.card.l-tag-m .c-note,.card.l-tag-s .c-note,.card.l-strip .c-note,.card.l-strip .c-shop{display:none}
.card.l-tag-m .c-maker,.card.l-tag-m .c-origin,.card.l-tag-m .c-shop,.card.l-tag-m .c-save{display:none}
.card.l-tag-m .c-tag:nth-child(n+2){display:none}
.card.l-tag-s .c-top,.card.l-tag-s .c-maker,.card.l-tag-s .c-meta,.card.l-tag-s .c-shop,.card.l-tag-s .c-unit,.card.l-tag-s .c-save,.card.l-tag-s .c-lbl{display:none}
.card.l-strip .c-tag:nth-child(n+2),.card.l-strip .c-maker,.card.l-strip .c-meta{display:none}
.card.l-tag-s .c-was{font-size:1.25em}
.card.l-strip .c-in{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-rows:auto auto;align-content:center;align-items:center;column-gap:1em;row-gap:.3em}
.card.l-strip .c-top{grid-area:1/1}
.card.l-strip .c-head{grid-area:2/1;min-width:0}
.card.l-strip .c-buy{grid-area:1/2/3/3;justify-content:flex-end;text-align:end}
.card.l-strip .c-buy .c-unit{flex:1 1 100%}
.pv{display:flex;flex-direction:column;align-items:center;gap:1.1rem;padding:2.2rem 2rem 1.8rem;background:#d9d4ca}
.pv .set{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:center;gap:1.6rem}
.pv .card{position:relative;left:auto;top:auto;flex:none;box-shadow:0 1px 2px rgba(0,0,0,.12),0 14px 30px rgba(0,0,0,.2)}
.pv figcaption{font:500 14px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#26282c}
.pv figcaption span{color:#5f6368;font-weight:400}
body.previews{flex-direction:row;flex-wrap:wrap;align-items:flex-start;justify-content:center}
@media print{
  html,body{width:var(--pw)}
  body{display:block;background:none;padding:0}
  .sheet{box-shadow:none;break-after:page}
  .sheet:last-child{break-after:auto}
}`;

// Shrink the text of any card that overflows, in small steps. Runs again after web
// fonts load and before printing. data-fit is "ok" or "overflow"; data-scale is the
// smallest scale used (1 means no card needed shrinking).
const FIT_SCRIPT = `(function(){function wide(c,q){var e=c.querySelector(q);return !!e&&e.scrollWidth>e.clientWidth+1}
function over(c){var i=c.firstElementChild;return i.scrollHeight>i.clientHeight+1||i.scrollWidth>i.clientWidth+1||wide(c,'.c-name')||wide(c,'.c-price')}
function fit(){var bad=0,min=1;document.querySelectorAll('.card').forEach(function(c){var s=1;c.style.setProperty('--scale','1');c.style.removeProperty('--kn');var k0=parseFloat(getComputedStyle(c).getPropertyValue('--kn'))||1,k=k0;while(wide(c,'.c-name')&&k>k0*0.55){k=Math.round((k-0.04*k0)*1000)/1000;c.style.setProperty('--kn',String(k));}while(over(c)&&s>0.5){s=Math.round((s-0.03)*100)/100;c.style.setProperty('--scale',String(s));}if(over(c))bad++;if(s<min)min=s;});document.documentElement.setAttribute('data-scale',String(min));document.documentElement.setAttribute('data-fit',bad?'overflow':'ok');}
fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);addEventListener('load',fit);addEventListener('beforeprint',fit);})();`;

function pickTheme(id) {
  const theme = THEMES[id];
  if (!theme) throw new Error(`unknown theme "${id}"; use one of: ${THEME_IDS.join(', ')}`);
  return theme;
}
function pickPaper(id) {
  const paper = PAPERS[id];
  if (!paper) throw new Error(`unknown paper "${id}"; use one of: ${Object.keys(PAPERS).join(', ')}`);
  return paper;
}
function pickLayout(id) {
  const layout = LAYOUTS[id];
  if (!layout) throw new Error(`unknown layout "${id}"; use one of: ${LAYOUT_IDS.join(', ')}`);
  return layout;
}

const REGION_CURRENCY = { GB: 'GBP', US: 'USD', JP: 'JPY', CA: 'CAD', AU: 'AUD', CH: 'CHF', SE: 'SEK', NO: 'NOK', DK: 'DKK' };

/** The currency used when the document names none: from the page language and its likely region. */
export function defaultCurrency(locale) {
  try {
    const region = new Intl.Locale(locale).maximize().region;
    return REGION_CURRENCY[region] || 'EUR';
  } catch {
    return 'EUR';
  }
}

/** Everything the cards share: language, money, words, shop name. */
export function context(doc) {
  const lang = doc.lang || 'en';
  const wanted = doc.locale || lang;
  const locale = validLocale(wanted) ? wanted : 'en';
  const currency = normCurrency(doc.currency) || defaultCurrency(locale);
  return { lang, locale, money: makeMoney(currency, locale), words: wordsFor(lang, doc.words), per: doc.per || 'base', shop: doc.shop || '' };
}

/** One product as the numbers and strings a card prints. */
export function view(p, ctx) {
  const price = toAmount(p.price);
  const wasN = p.was === undefined || p.was === null ? null : toAmount(p.was);
  const off = wasN !== null ? percentOff(price, wasN) : 0;
  let unit = '';
  if (typeof p.unit_price === 'string' && p.unit_price.trim()) unit = p.unit_price.trim();
  else if (typeof p.size === 'string') {
    const u = unitPrice(price, p.size, ctx.per);
    if (u) unit = `${ctx.money.text(u.amount)} / ${u.basis === 'pc' ? ctx.words.pc : u.basis}`;
  }
  return { price, was: off > 0 ? wasN : null, off, unit };
}

/** The product with the most to show, for the preview. */
function richest(products) {
  const score = (p) => (p.note ? 2 : 0) + (p.was ? 2 : 0) + (tagList(p.tags).length ? 1 : 0) + (p.maker ? 1 : 0) + (p.size ? 1 : 0) + (p.origin ? 1 : 0);
  let best = 0;
  products.forEach((p, i) => {
    if (score(p) > score(products[best])) best = i;
  });
  return best;
}

/** One card. Every user string is escaped here. */
function card(p, ctx, theme, layout, pos) {
  const v = view(p, ctx);
  const tags = tagList(p.tags);
  const style = `--x:${pos.x.toFixed(2)}mm;--y:${pos.y.toFixed(2)}mm;--w:${layout.w}mm;--h:${layout.h}mm;--fs:${fontMm(layout).toFixed(4)}mm`;
  const lbl = (k) => `<span class="c-lbl" dir="auto">${esc(ctx.words[k])}</span>`;
  const parts = [];
  if (tags.length) {
    const items = tags.map((t) => `<li class="c-tag ${tagClass(t)}" dir="auto">${esc(tagLabel(t, ctx.lang))}</li>`).join('');
    parts.push(`<div class="c-top"><ul class="c-tags">${items}</ul></div>`);
  }
  const meta = [p.size && `<span class="c-size" dir="auto">${esc(p.size)}</span>`, p.origin && `<span class="c-origin" dir="auto">${esc(p.origin)}</span>`].filter(Boolean);
  parts.push(
    `<div class="c-head">${p.maker ? `<p class="c-maker" dir="auto">${esc(p.maker)}</p>` : ''}<h2 class="c-name" dir="auto">${esc(p.product)}</h2>${meta.length ? `<p class="c-meta">${meta.join('')}</p>` : ''}</div>`,
  );
  if (p.note) parts.push(`<blockquote class="c-note"><p class="c-text" dir="auto">${esc(p.note)}</p>${p.by ? `<footer class="c-by" dir="auto">${esc(p.by)}</footer>` : ''}</blockquote>`);
  parts.push(
    `<div class="c-buy">${v.was !== null ? `<p class="c-was">${lbl('was')} <s>${esc(ctx.money.text(v.was))}</s></p>` : ''}<p class="c-price">${v.was !== null ? `${lbl('now')} ` : ''}${ctx.money.html(v.price)}</p>${v.off ? `<p class="c-save" dir="auto">${esc(ctx.words.save.replace('{n}', v.off))}</p>` : ''}${v.unit ? `<p class="c-unit" dir="auto">${esc(v.unit)}</p>` : ''}</div>`,
  );
  if (ctx.shop) parts.push(`<p class="c-shop" dir="auto">${esc(ctx.shop)}</p>`);
  return `<article class="card theme-${theme.id} l-${layout.id}${v.was !== null ? ' is-sale' : ''}" style="${style}"><div class="c-in">${parts.join('')}</div></article>`;
}

/** Crop marks: a short tick outside every grid line, on all four sides. */
function marks(layout, g, paper) {
  const x1 = g.x0 + g.cols * layout.w;
  const y1 = g.y0 + g.rows * layout.h;
  const d = [];
  const seg = (a, b, c, e) => d.push(`M${a.toFixed(2)} ${b.toFixed(2)}L${c.toFixed(2)} ${e.toFixed(2)}`);
  for (let i = 0; i <= g.cols; i++) {
    const x = g.x0 + i * layout.w;
    seg(x, g.y0 - MARK_GAP - MARK_LEN, x, g.y0 - MARK_GAP);
    seg(x, y1 + MARK_GAP, x, y1 + MARK_GAP + MARK_LEN);
  }
  for (let j = 0; j <= g.rows; j++) {
    const y = g.y0 + j * layout.h;
    seg(g.x0 - MARK_GAP - MARK_LEN, y, g.x0 - MARK_GAP, y);
    seg(x1 + MARK_GAP, y, x1 + MARK_GAP + MARK_LEN, y);
  }
  return `<svg class="marks" viewBox="0 0 ${paper.w} ${paper.h}" aria-hidden="true"><path d="${d.join('')}"/></svg>`;
}

function fontLink(themes) {
  const families = [...new Set(themes.flatMap((t) => t.fonts || []))];
  if (!families.length) return '';
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&amp;')}&amp;display=swap">`;
}

function page({ doc, ctx, themes, paper, body, webfonts, title, bodyClass = '' }) {
  return `<!doctype html>
<html lang="${esc(ctx.lang)}" dir="${langDir(ctx.lang)}" data-fit="pending">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
${webfonts ? fontLink(themes) : ''}
<style>
@page{size:${paper.w}mm ${paper.h}mm;margin:0}
:root{--pw:${paper.w}mm;--ph:${paper.h}mm}
${BASE_CSS}
${themes.map((t) => t.css).join('\n')}
</style>
</head>
<body${bodyClass ? ` class="${bodyClass}"` : ''}>
${body}
<script>${FIT_SCRIPT}</script>
</body>
</html>
`;
}

/**
 * Render sheets of cards: every product (times its copies), laid out N-up with crop marks.
 * Options override the document. `info` receives { cards, sheets, per, cols, rows }.
 */
export function renderSheets(doc, { theme, layout, paper, marks: withMarks = true, webfonts = true, info = {} } = {}) {
  const t = pickTheme(theme || doc.theme || DEFAULT_THEME);
  const l = pickLayout(layout || doc.layout || DEFAULT_LAYOUT);
  const p = pickPaper(paper || doc.paper || DEFAULT_PAPER);
  const ctx = context(doc);
  const g = grid(l, p);
  const items = doc.products.flatMap((prod) => Array.from({ length: Number(prod.copies) || 1 }, () => prod));
  const sheets = Math.ceil(items.length / g.per);
  const out = [];
  for (let s = 0; s < sheets; s++) {
    const cards = items.slice(s * g.per, (s + 1) * g.per).map((prod, i) => card(prod, ctx, t, l, { x: g.x0 + (i % g.cols) * l.w, y: g.y0 + Math.floor(i / g.cols) * l.h }));
    const bottom = p.h - (g.y0 + g.rows * l.h);
    const slug = bottom >= 14 ? `<p class="slug" style="left:${(g.x0 + 4).toFixed(1)}mm" dir="auto">${esc(`${ctx.shop ? `${ctx.shop} · ` : ''}${l.name} · ${l.w} × ${l.h} mm · ${p.label} · sheet ${s + 1} of ${sheets} · cut on the marks`)}</p>` : '';
    out.push(`<section class="sheet" aria-label="Sheet ${s + 1} of ${sheets}">${withMarks ? marks(l, g, p) : ''}\n${cards.join('\n')}\n${slug}</section>`);
  }
  Object.assign(info, { cards: items.length, sheets, per: g.per, cols: g.cols, rows: g.rows });
  const title = `${ctx.shop || 'Shelf cards'} · ${l.name}`;
  return page({ doc, ctx, themes: [t], paper: p, body: out.join('\n'), webfonts, title });
}

/**
 * Render one product in several themes (and layouts) side by side, for the user to pick one.
 * `item` is the 0-based product; by default the one with the most to show.
 */
export function renderPreview(doc, { themes = THEME_IDS.slice(0, 3), layouts = [DEFAULT_LAYOUT], item, paper, webfonts = true } = {}) {
  const list = themes.map(pickTheme);
  const ls = layouts.map(pickLayout);
  const p = pickPaper(paper || doc.paper || DEFAULT_PAPER);
  const ctx = context(doc);
  const i = item === undefined ? richest(doc.products) : item;
  const prod = doc.products[i];
  if (!prod) throw new Error(`there is no product ${i + 1}; the file has ${doc.products.length}`);
  const body = list
    .map((t) => `<figure class="pv" id="pv-${t.id}"><div class="set">${ls.map((l) => card(prod, ctx, t, l, { x: 0, y: 0 })).join('\n')}</div><figcaption>${esc(t.id)} <span>· ${esc(t.label)}</span></figcaption></figure>`)
    .join('\n');
  return page({ doc, ctx, themes: list, paper: p, body, webfonts, title: `${ctx.shop || 'Shelf cards'} · theme previews`, bodyClass: 'previews' });
}
