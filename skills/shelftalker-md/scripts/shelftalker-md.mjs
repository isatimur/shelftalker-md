#!/usr/bin/env node
// shelftalker-md engine. Zero runtime dependencies. Node 20 or newer.
// The engine lives inside the skill folder, so a skill installed on its own
// (skills.sh or the plugin) carries the whole CLI.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate, csvToProducts, LIMITS } from './lib/validate.mjs';
import { renderSheets, renderPreview } from './lib/render.mjs';
import { parseYaml, YamlError } from './lib/yaml.mjs';
import { PAPERS, PAPER_IDS, DEFAULT_PAPER } from './lib/papers.mjs';
import { LAYOUTS, LAYOUT_IDS, DEFAULT_LAYOUT, grid } from './lib/layouts.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from './themes/index.mjs';

export const VERSION = '0.1.0';

const HELP = `shelftalker-md ${VERSION}: a product list to shelf talkers and price tags

Usage:
  shelftalker-md validate <products.json|yaml|csv> [options]
  shelftalker-md render   <products.json|yaml|csv> [--theme <id>] [--layout <id>] [--paper a4|letter]
                          [--no-marks] [--out cards.html] [options]
  shelftalker-md preview  <products.json|yaml|csv> [--themes a,b,c|all] [--layouts talker,tag-m]
                          [--item N] [--out previews.html] [options]
  shelftalker-md pdf      <cards.html> [--out cards.pdf]     (needs Playwright)
  shelftalker-md themes | layouts [--json]
  shelftalker-md help | --version

Themes:  ${THEME_IDS.join(', ')} (default ${DEFAULT_THEME})
Layouts: ${LAYOUT_IDS.join(', ')} (default ${DEFAULT_LAYOUT})
Paper:   ${PAPER_IDS.join(', ')} (default ${DEFAULT_PAPER})

Options that set the file's own fields (needed for CSV, which holds only products):
  --shop <name>      the shop name printed on the cards
  --currency <code>  EUR, GBP, USD, JPY ... or a symbol: € £ $ ¥
  --locale <tag>     number format, such as en-GB or de-DE (default: the language)
  --lang <tag>       language of the cards, such as en, fr or ja (default en)
  --per base|100     unit price per kg and L (base), or per 100 g and 100 ml
  --no-webfonts      do not link Google Fonts; use local fonts only

Exit codes: 0 ok, 1 invalid input or failed command, 2 usage error.
`;

const FLAGS = new Set(['help', 'version', 'no-webfonts', 'json', 'no-marks']);

export function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-h') out.help = true;
    else if (a === '-v') out.version = true;
    else if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      const key = eq === -1 ? a.slice(2) : a.slice(2, eq);
      if (eq !== -1) out[key] = a.slice(eq + 1);
      else if (!FLAGS.has(key) && argv[i + 1] !== undefined && !/^--[a-z]/.test(argv[i + 1])) out[key] = argv[++i];
      else out[key] = true;
    } else out._.push(a);
  }
  return out;
}

class UsageError extends Error {}

/** Read a product file: JSON or YAML (a whole document) or CSV (products only). */
export function readDoc(file) {
  if (!file) throw new UsageError('Missing the product file (.json, .yaml or .csv).');
  let text;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch (e) {
    throw new Error(`cannot read ${file}: ${e.code === 'ENOENT' ? 'no such file' : e.message}`);
  }
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  const ext = path.extname(file).toLowerCase();
  if (ext === '.csv') {
    try {
      // Lines at the top that start with "#" set the file's fields: "# shop: Moss Lane".
      const doc = {};
      const lines = text.split(/\r?\n/);
      let n = 0;
      for (; n < lines.length && (lines[n].trim() === '' || lines[n].startsWith('#')); n++) {
        const m = lines[n].match(/^#\s*([A-Za-z_$]+)\s*:\s*(.*)$/);
        if (m) doc[m[1].toLowerCase()] = m[2].trim();
      }
      doc.products = csvToProducts(lines.slice(n).join('\n'));
      return doc;
    } catch (e) {
      throw new Error(`${file}: ${e.message}`);
    }
  }
  if (ext === '.yaml' || ext === '.yml') {
    try {
      return parseYaml(text);
    } catch (e) {
      if (e instanceof YamlError) throw new Error(`${file} is not valid YAML: ${e.message}`);
      throw e;
    }
  }
  try {
    return JSON.parse(text);
  } catch (e) {
    throw new Error(`${file} is not valid JSON: ${e.message}`);
  }
}

/** Apply the command-line fields, then validate and print warnings. Throws with every error listed. */
function checked(file, args) {
  const doc = readDoc(file);
  if (doc && typeof doc === 'object' && !Array.isArray(doc)) {
    for (const key of ['shop', 'currency', 'locale', 'lang', 'per']) {
      if (args[key] === true) throw new UsageError(`--${key} needs a value.`);
      if (typeof args[key] === 'string') doc[key] = args[key];
    }
    if (typeof doc.shop === 'string' && [...doc.shop].length > LIMITS.shop) throw new Error(`--shop is too long; the limit is ${LIMITS.shop} characters`);
  }
  const { errors, warnings } = validate(doc);
  for (const w of warnings) process.stderr.write(`warning: ${w}\n`);
  if (errors.length) {
    throw new Error(`${file}: ${errors.length} problem${errors.length > 1 ? 's' : ''}\n${errors.map((e) => `  - ${e}`).join('\n')}`);
  }
  return doc;
}

function write(out, content) {
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  fs.writeFileSync(out, content);
}

/** The output path next to the input: shelf.csv -> shelf.html. */
const nextTo = (file, suffix) => path.join(path.dirname(file), path.basename(file).replace(/\.(json|ya?ml|csv)$/i, '') + suffix);

function option(value, allowed, name) {
  if (value === undefined) return undefined;
  if (value === true || !allowed.includes(value)) throw new UsageError(`--${name} needs one of: ${allowed.join(', ')}`);
  return value;
}

function list(value, allowed, name, fallback) {
  if (value === undefined) return fallback;
  if (value === true) throw new UsageError(`--${name} needs a list such as ${allowed.slice(0, 2).join(',')}, or "all"`);
  if (value === 'all') return allowed;
  const items = value.split(',').map((s) => s.trim()).filter(Boolean);
  for (const t of items) option(t, allowed, name);
  return items;
}

export async function run(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  const [cmd, file] = args._;
  if (args.version || cmd === 'version') return void process.stdout.write(`${VERSION}\n`);
  if (!cmd || args.help || cmd === 'help') return void process.stdout.write(HELP);
  const webfonts = !args['no-webfonts'];
  switch (cmd) {
    case 'validate': {
      const doc = checked(file, args);
      const n = doc.products.length;
      process.stdout.write(`ok: ${file} is valid (${n} product${n === 1 ? '' : 's'})\n`);
      return;
    }
    case 'render': {
      const doc = checked(file, args);
      const theme = option(args.theme, THEME_IDS, 'theme') || doc.theme || DEFAULT_THEME;
      const layout = option(args.layout, LAYOUT_IDS, 'layout') || doc.layout || DEFAULT_LAYOUT;
      const paper = option(args.paper, PAPER_IDS, 'paper') || doc.paper || DEFAULT_PAPER;
      const out = typeof args.out === 'string' ? args.out : nextTo(file, '.html');
      const info = {};
      write(out, renderSheets(doc, { theme, layout, paper, marks: !args['no-marks'], webfonts, info }));
      process.stdout.write(
        `wrote ${out}: ${info.cards} card${info.cards === 1 ? '' : 's'} (${LAYOUTS[layout].name.toLowerCase()}) on ${info.sheets} ${PAPERS[paper].label} sheet${info.sheets === 1 ? '' : 's'} (${info.cols} x ${info.rows} per sheet), theme ${theme}\n`,
      );
      return;
    }
    case 'preview': {
      const doc = checked(file, args);
      const themes = list(args.themes, THEME_IDS, 'themes', THEME_IDS.slice(0, 3));
      const layouts = list(args.layouts, LAYOUT_IDS, 'layouts', [DEFAULT_LAYOUT]);
      let item;
      if (args.item !== undefined) {
        if (!/^\d+$/.test(String(args.item)) || Number(args.item) < 1) throw new UsageError('--item needs a product number from 1 (the first product).');
        item = Number(args.item) - 1;
      }
      const out = typeof args.out === 'string' ? args.out : nextTo(file, '-previews.html');
      write(out, renderPreview(doc, { themes, layouts, item, webfonts }));
      process.stdout.write(`wrote ${out}: ${themes.length} theme preview${themes.length === 1 ? '' : 's'} (${themes.join(', ')})\n`);
      return;
    }
    case 'pdf': {
      if (!file) throw new UsageError('Missing the HTML file.');
      if (!fs.existsSync(file)) throw new Error(`cannot read ${file}: no such file`);
      const { htmlToPdf } = await import('./lib/pdf.mjs');
      const out = typeof args.out === 'string' ? args.out : file.replace(/\.html?$/i, '') + '.pdf';
      const { pages } = await htmlToPdf(file, out);
      process.stdout.write(`wrote ${out}: ${pages} page${pages === 1 ? '' : 's'}\n`);
      return;
    }
    case 'themes': {
      if (args.json) {
        const rows = THEME_IDS.map((id) => ({ id, label: THEMES[id].label, mood: THEMES[id].mood }));
        process.stdout.write(JSON.stringify(rows, null, 2) + '\n');
      } else {
        for (const id of THEME_IDS) process.stdout.write(`${id.padEnd(9)} ${THEMES[id].label}: ${THEMES[id].mood}\n`);
      }
      return;
    }
    case 'layouts': {
      const rows = LAYOUT_IDS.map((id) => {
        const l = LAYOUTS[id];
        const per = Object.fromEntries(PAPER_IDS.map((p) => [p, grid(l, PAPERS[p]).per]));
        return { id, name: l.name, w: l.w, h: l.h, per, note: l.note };
      });
      if (args.json) process.stdout.write(JSON.stringify(rows, null, 2) + '\n');
      else {
        for (const r of rows) {
          process.stdout.write(`${r.id.padEnd(7)} ${r.name}, ${r.w} x ${r.h} mm: ${r.per.a4} per A4 sheet, ${r.per.letter} per US Letter sheet. ${r.note}\n`);
        }
      }
      return;
    }
    default:
      throw new UsageError(`Unknown command "${cmd}".`);
  }
}

/** Run the CLI and turn errors into exit codes. */
export async function main(argv) {
  process.stdout.on('error', (e) => {
    if (e.code === 'EPIPE') process.exit(0);
    throw e;
  });
  try {
    await run(argv);
  } catch (e) {
    if (e instanceof UsageError) {
      process.stderr.write(`${e.message}\n\n${HELP}`);
      process.exitCode = 2;
    } else {
      process.stderr.write(`error: ${e.message}\n`);
      process.exitCode = 1;
    }
  }
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
