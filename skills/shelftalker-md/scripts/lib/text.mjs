// Text helpers: HTML escaping, text direction, the words a card prints next to
// the data ("Save 25%", "was", "Staff pick"), and CSV.
// Every piece of user text goes through esc() before it reaches the page.

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escape a value for HTML text and attribute positions. */
export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ESC[c]);
}

const RTL_CHAR = /[\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Syriac}\p{Script=Thaana}\p{Script=Nko}\p{Script=Adlam}]/u;
const LETTER = /\p{L}/u;

/** Direction of the first strong letter: 'rtl', 'ltr', or 'auto' when there is none. */
export function textDir(text) {
  for (const ch of String(text ?? '')) {
    if (RTL_CHAR.test(ch)) return 'rtl';
    if (LETTER.test(ch)) return 'ltr';
  }
  return 'auto';
}

const RTL_LANGS = new Set(['ar', 'he', 'fa', 'ur', 'ps', 'sd', 'ug', 'yi', 'dv', 'ckb']);
const baseLang = (lang) => String(lang ?? '').toLowerCase().split('-')[0];

/** Page direction for a BCP 47 language tag. */
export function langDir(lang) {
  return RTL_LANGS.has(baseLang(lang)) ? 'rtl' : 'ltr';
}

/** Length in characters (code points), the way JSON Schema maxLength counts. */
export function charCount(text) {
  return [...String(text ?? '')].length;
}

// The words a card prints. Users can override any of them with the "words" field.
// "save" holds {n}, the percentage off.
export const WORDS = {
  en: { save: 'Save {n}%', was: 'was', now: 'now', pc: 'pc' },
  fr: { save: '-{n} %', was: 'avant', now: 'maintenant', pc: 'pièce' },
  de: { save: '{n} % sparen', was: 'statt', now: 'jetzt', pc: 'Stk.' },
  es: { save: 'Ahorra {n}%', was: 'antes', now: 'ahora', pc: 'ud.' },
  it: { save: 'Risparmia {n}%', was: 'prima', now: 'ora', pc: 'pz' },
  pt: { save: 'Poupe {n}%', was: 'antes', now: 'agora', pc: 'un.' },
  nl: { save: '{n}% korting', was: 'was', now: 'nu', pc: 'st.' },
  ja: { save: '{n}%OFF', was: '通常', now: '特価', pc: '個' },
};
export const WORD_KEYS = Object.keys(WORDS.en);

// Names for the common tags, keyed by the tag as the user may write it.
export const TAGS = {
  'staff-pick': { en: 'Staff pick', fr: 'Coup de cœur', de: 'Tipp des Teams', es: 'Elección del equipo', it: 'Scelta del team', pt: 'Escolha da casa', nl: 'Tip van het team', ja: 'スタッフおすすめ' },
  new: { en: 'New', fr: 'Nouveau', de: 'Neu', es: 'Novedad', it: 'Novità', pt: 'Novo', nl: 'Nieuw', ja: '新入荷' },
  local: { en: 'Local', fr: 'Local', de: 'Regional', es: 'Local', it: 'Locale', pt: 'Local', nl: 'Lokaal', ja: '地元産' },
  vegan: { en: 'Vegan', fr: 'Vegan', de: 'Vegan', es: 'Vegano', it: 'Vegano', pt: 'Vegano', nl: 'Vegan', ja: 'ヴィーガン' },
  organic: { en: 'Organic', fr: 'Bio', de: 'Bio', es: 'Ecológico', it: 'Biologico', pt: 'Biológico', nl: 'Biologisch', ja: 'オーガニック' },
  vegetarian: { en: 'Vegetarian', fr: 'Végétarien', de: 'Vegetarisch', es: 'Vegetariano', it: 'Vegetariano', pt: 'Vegetariano', nl: 'Vegetarisch', ja: 'ベジタリアン' },
  'gluten-free': { en: 'Gluten free', fr: 'Sans gluten', de: 'Glutenfrei', es: 'Sin gluten', it: 'Senza glutine', pt: 'Sem glúten', nl: 'Glutenvrij', ja: 'グルテンフリー' },
  limited: { en: 'Limited', fr: 'Édition limitée', de: 'Limitiert', es: 'Edición limitada', it: 'Edizione limitata', pt: 'Edição limitada', nl: 'Beperkt', ja: '限定' },
  sale: { en: 'Sale', fr: 'Soldes', de: 'Angebot', es: 'Oferta', it: 'Offerta', pt: 'Promoção', nl: 'Aanbieding', ja: 'セール' },
};

/** A tag as a key: "Staff Pick", "staff_pick" and "staff-pick" all give "staff-pick". */
export function tagKey(tag) {
  return String(tag ?? '')
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, '-');
}

/** The words for a language, with the user's overrides on top. */
export function wordsFor(lang, overrides = {}) {
  return { ...WORDS.en, ...(WORDS[baseLang(lang)] || {}), ...overrides };
}

/** The shown name of a tag: a known tag in the page language, or the user's own text. */
export function tagLabel(tag, lang) {
  const known = TAGS[tagKey(tag)];
  return known ? known[baseLang(lang)] || known.en : String(tag).trim();
}

/** A CSS-safe class for a known tag ("t-staff-pick"), or "" for a custom tag. */
export function tagClass(tag) {
  const key = tagKey(tag);
  return TAGS[key] ? `t-${key}` : '';
}

/**
 * Parse CSV text (RFC 4180: quotes, doubled quotes, newlines in quotes).
 * Returns an array of rows, each an array of strings. Blank lines are skipped.
 */
export function parseCsv(text) {
  const raw = String(text ?? '');
  const src = raw.charCodeAt(0) === 0xfeff ? raw.slice(1) : raw;
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (quoted) {
      if (c === '"' && src[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"' && cell === '') quoted = true;
    else if (c === ',') {
      row.push(cell);
      cell = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && src[i + 1] === '\n') i++;
      row.push(cell);
      cell = '';
      if (row.some((v) => v.trim() !== '')) rows.push(row);
      row = [];
    } else cell += c;
  }
  if (quoted) throw new Error('CSV: a quoted cell is never closed');
  row.push(cell);
  if (row.some((v) => v.trim() !== '')) rows.push(row);
  return rows;
}
