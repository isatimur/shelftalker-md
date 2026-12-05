// CLI tests: run the real entry point as a user would and check exit codes and files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VERSION } from '../skills/shelftalker-md/scripts/shelftalker-md.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI = path.join(root, 'cli', 'shelftalker-md.mjs');
const ENGINE = path.join(root, 'skills', 'shelftalker-md', 'scripts', 'shelftalker-md.mjs');
const ex = (f) => path.join(root, 'examples', f);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'shelftalker-md-cli-'));
const run = (args, bin = CLI) => spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8', cwd: tmp });
const write = (name, value) => {
  const p = path.join(tmp, name);
  fs.writeFileSync(p, typeof value === 'string' ? value : JSON.stringify(value));
  return p;
};

test('help and version', () => {
  const r = run(['help']);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Usage:/);
  assert.equal(run([]).status, 0);
  assert.equal(run(['--version']).stdout.trim(), VERSION);
});

test('the wrapper and the engine inside the skill give the same result', () => {
  assert.equal(run(['themes'], ENGINE).stdout, run(['themes']).stdout);
  assert.equal(JSON.parse(run(['themes', '--json']).stdout).length, 5);
  const layouts = JSON.parse(run(['layouts', '--json']).stdout);
  assert.deepEqual(layouts.map((l) => l.id), ['talker', 'tag-l', 'tag-m', 'tag-s', 'strip']);
  assert.deepEqual(layouts[4].per, { a4: 22, letter: 20 });
});

test('validate: ok exits 0; a bad file exits 1 and lists every problem', () => {
  for (const f of ['bookshop-picks.json', 'wine-shop.yaml', 'cheese-counter.csv']) {
    const ok = run(['validate', ex(f)]);
    assert.equal(ok.status, 0, ok.stderr);
    assert.match(ok.stdout, /is valid \(\d+ products?\)/);
  }
  const bad = run(['validate', write('bad.json', { theme: 'neon', products: [{ product: 'A' }, { product: 'B', price: 20, was: 10 }] })]);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /3 problems/);
  assert.match(bad.stderr, /the price is missing/);
  assert.match(bad.stderr, /higher than the original/);
  assert.match(run(['validate', write('broken.json', '{ "products": ')]).stderr, /not valid JSON/);
  assert.match(run(['validate', write('broken.yaml', 'products:\n\t- x')]).stderr, /not valid YAML/);
  assert.match(run(['validate', 'missing.json']).stderr, /no such file/);
  assert.match(run(['validate', write('bad.csv', 'name,cost\nx,1')]).stderr, /unknown CSV column/);
  const bom = run(['validate', write('bom.json', String.fromCharCode(0xfeff) + '{"products":[{"product":"T","price":1}]}')]);
  assert.equal(bom.status, 0, bom.stderr);
});

test('render writes the HTML file; theme, layout, paper and field flags apply', () => {
  const out = path.join(tmp, 'out', 'cards.html');
  const r = run(['render', ex('bookshop-picks.json'), '--theme', 'minimal', '--layout', 'strip', '--paper', 'letter', '--currency', '$', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /7 cards \(shelf-edge strip\) on 1 US Letter sheet \(2 x 10 per sheet\), theme minimal/);
  const html = fs.readFileSync(out, 'utf8');
  assert.match(html, /class="card theme-minimal l-strip/);
  assert.match(html, /@page\{size:215.9mm 279.4mm/);
  assert.match(html, /<span class="cur">\$<\/span><span class="int">9<\/span><span class="dec">\.99<\/span>/);
  const csv = path.join(tmp, 'c.html');
  assert.equal(run(['render', ex('cheese-counter.csv'), '--no-marks', '--shop', 'Other', '--out', csv]).status, 0);
  const text = fs.readFileSync(csv, 'utf8');
  assert.doesNotMatch(text, /<svg class="marks"/);
  assert.match(text, /Other/);
});

test('render defaults the output next to the input file', () => {
  const input = write('shelf.json', { products: [{ product: 'T', price: 1 }] });
  assert.equal(run(['render', input]).status, 0);
  assert.ok(fs.existsSync(path.join(tmp, 'shelf.html')));
  const csv = write('list.csv', 'product,price\nTea,2\n');
  assert.equal(run(['render', csv]).status, 0);
  assert.ok(fs.existsSync(path.join(tmp, 'list.html')));
});

test('preview renders the chosen themes and layouts', () => {
  const out = path.join(tmp, 'prev.html');
  const r = run(['preview', ex('wine-shop.yaml'), '--themes', 'chalk,kraft', '--layouts', 'talker,tag-m', '--item', '2', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  const html = fs.readFileSync(out, 'utf8');
  assert.equal((html.match(/<figure/g) || []).length, 2);
  assert.equal((html.match(/<article/g) || []).length, 4);
  assert.match(html, /Pierre qui Roule/);
  assert.equal(run(['preview', ex('wine-shop.yaml'), '--themes', 'all', '--out', path.join(tmp, 'all.html')]).status, 0);
});

test('usage errors exit 2', () => {
  assert.equal(run(['bogus']).status, 2);
  assert.equal(run(['render']).status, 2);
  assert.equal(run(['render', ex('wine-shop.yaml'), '--theme', 'neon']).status, 2);
  assert.equal(run(['render', ex('wine-shop.yaml'), '--layout']).status, 2);
  assert.equal(run(['render', ex('wine-shop.yaml'), '--paper', 'a3']).status, 2);
  assert.equal(run(['preview', ex('wine-shop.yaml'), '--item', '0']).status, 2);
  assert.equal(run(['preview', ex('wine-shop.yaml'), '--themes', 'neon']).status, 2);
  assert.equal(run(['pdf']).status, 2);
});

test('pdf of a missing file exits 1 with a clear message', () => {
  const r = run(['pdf', 'nope.html']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /no such file/);
});
