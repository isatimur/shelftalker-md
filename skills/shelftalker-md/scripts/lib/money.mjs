// Money: currency codes, locale formatting, sizes and unit prices.
// Uses the built-in Intl, so €, £, $ and ¥ follow the page language with no data files.

import { esc } from './text.mjs';

const SYMBOLS = { '€': 'EUR', '£': 'GBP', $: 'USD', '¥': 'JPY', '￥': 'JPY' };

/** An ISO 4217 code from a code or a symbol ("£" gives "GBP"), or null when it is neither. */
export function normCurrency(value) {
  const v = String(value ?? '').trim();
  if (SYMBOLS[v]) return SYMBOLS[v];
  const code = v.toUpperCase();
  if (!/^[A-Z]{3}$/.test(code)) return null;
  try {
    new Intl.NumberFormat('en', { style: 'currency', currency: code });
    return code;
  } catch {
    return null;
  }
}

/** True when the locale tag is one Intl accepts. */
export function validLocale(tag) {
  try {
    return Intl.NumberFormat.supportedLocalesOf([tag]).length > 0;
  } catch {
    return false;
  }
}

/** A formatter for one currency and locale. */
export function makeMoney(currency, locale) {
  const nf = new Intl.NumberFormat(locale, { style: 'currency', currency, currencyDisplay: 'narrowSymbol' });
  const digits = nf.resolvedOptions().maximumFractionDigits;
  return {
    currency,
    locale,
    digits,
    text: (n) => nf.format(n).replace('￥', '¥'),
    /** HTML with the symbol, whole part and decimals in their own spans, for big price type. */
    html(n) {
      const out = [];
      let last = '';
      for (const { type, value: raw } of nf.formatToParts(n)) {
        const value = raw.replace('￥', '¥');
        const cls = type === 'currency' ? 'cur' : type === 'integer' || type === 'group' ? 'int' : type === 'decimal' || type === 'fraction' ? 'dec' : '';
        if (!cls) {
          out.push(esc(value));
          last = '';
        } else if (cls === last) {
          out[out.length - 1] = out[out.length - 1].replace(/<\/span>$/, `${esc(value)}</span>`);
        } else {
          out.push(`<span class="${cls}">${esc(value)}</span>`);
          last = cls;
        }
      }
      return out.join('');
    },
  };
}

/** A price from JSON, YAML or CSV: a number, or text such as "12.50" or "12,50". Null when it is not one. */
export function toAmount(value) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (typeof value !== 'string') return null;
  const t = value.trim().replace(/\s+/g, '');
  if (/^\d+([.,]\d+)?$/.test(t)) return Number(t.replace(',', '.'));
  return null;
}

// Units, as multiples of a base: grams, millilitres, metres or pieces.
const UNITS = {
  mg: ['mass', 0.001], g: ['mass', 1], kg: ['mass', 1000], oz: ['mass', 28.3495], lb: ['mass', 453.592], lbs: ['mass', 453.592],
  ml: ['volume', 1], cl: ['volume', 10], dl: ['volume', 100], l: ['volume', 1000], lt: ['volume', 1000], ltr: ['volume', 1000],
  litre: ['volume', 1000], litres: ['volume', 1000], liter: ['volume', 1000], liters: ['volume', 1000], floz: ['volume', 29.5735],
  mm: ['length', 0.001], cm: ['length', 0.01], m: ['length', 1],
  pc: ['count', 1], pcs: ['count', 1], piece: ['count', 1], pieces: ['count', 1], pack: ['count', 1], pk: ['count', 1],
  sheet: ['count', 1], sheets: ['count', 1], ct: ['count', 1], count: ['count', 1], '枚': ['count', 1], '本': ['count', 1], '個': ['count', 1], '入': ['count', 1], '冊': ['count', 1],
};

/**
 * Read a size such as "750 ml", "1.5 kg", "6 x 33 cl", "250g" or "10枚".
 * Returns { kind, amount } in grams, millilitres, metres or pieces, or null.
 */
export function parseSize(text) {
  const t = String(text ?? '')
    .toLowerCase()
    .replace(/×/g, 'x')
    .replace(/(\d),(\d)/g, '$1.$2')
    .replace(/\s+/g, '');
  const m = t.match(/^(?:(\d+)x)?(\d+(?:\.\d+)?)(\p{L}+)\.?$/u);
  if (!m) return null;
  const unit = UNITS[m[3]];
  if (!unit) return null;
  return { kind: unit[0], amount: (m[1] ? Number(m[1]) : 1) * Number(m[2]) * unit[1] };
}

/**
 * The unit price for a price and a size. per "base" gives per kg, per L, per m and per pc;
 * per "100" gives per 100 g and per 100 ml. Returns { amount, basis } or null.
 */
export function unitPrice(price, size, per = 'base') {
  const q = parseSize(size);
  if (!q || !(q.amount > 0)) return null;
  if (q.kind === 'count') return q.amount > 1 ? { amount: price / q.amount, basis: 'pc' } : null;
  if (q.kind === 'length') return { amount: price / q.amount, basis: 'm' };
  const hundred = per === '100';
  const step = hundred ? 100 : 1000;
  return { amount: (price / q.amount) * step, basis: q.kind === 'mass' ? (hundred ? '100 g' : 'kg') : hundred ? '100 ml' : 'L' };
}

/** The percentage off, rounded, or 0 when there is no sale. */
export function percentOff(price, was) {
  return typeof was === 'number' && was > price && price >= 0 ? Math.round((1 - price / was) * 100) : 0;
}
