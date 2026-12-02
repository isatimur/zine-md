// CLI tests: run the real entry point as a user would and check exit codes and files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VERSION } from '../skills/zine-md/scripts/zine-md.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI = path.join(root, 'cli', 'zine-md.mjs');
const ENGINE = path.join(root, 'skills', 'zine-md', 'scripts', 'zine-md.mjs');
const mini = path.join(root, 'examples', 'small-hours.json');
const booklet = path.join(root, 'examples', 'loose-spoke.json');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'zine-md-cli-'));
const run = (args, bin = CLI) => spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8', cwd: tmp });
const write = (name, value) => {
  const p = path.join(tmp, name);
  fs.writeFileSync(p, typeof value === 'string' ? value : JSON.stringify(value));
  return p;
};
const pages = (n) => Array.from({ length: n }, (_, i) => ({ blocks: [{ type: 'text', text: `Page ${i + 1}` }] }));

test('help and version', () => {
  const r = run(['help']);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Usage:/);
  assert.equal(run([]).status, 0);
  assert.equal(run(['--version']).stdout.trim(), VERSION);
});

test('the wrapper and the engine inside the skill give the same result', () => {
  assert.equal(run(['themes'], ENGINE).stdout, run(['themes']).stdout);
  const list = JSON.parse(run(['themes', '--json']).stdout);
  assert.equal(list.length, 5);
  assert.ok(list.every((t) => t.id && t.label && t.mood));
});

test('validate: ok exits 0; a bad file exits 1 and lists every problem', () => {
  const ok = run(['validate', mini]);
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /is valid/);
  const bad = run(['validate', write('bad.json', { title: '', pages: pages(7), theme: 'neon' })]);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /3 problems/);
  assert.match(bad.stderr, /exactly 8/);
  const broken = run(['validate', write('broken.json', '{ "title": ')]);
  assert.equal(broken.status, 1);
  assert.match(broken.stderr, /not valid JSON/);
  assert.match(run(['validate', 'missing.json']).stderr, /no such file/);
  const bom = run(['validate', write('bom.json', String.fromCharCode(0xfeff) + JSON.stringify({ title: 'T', pages: pages(8) }))]);
  assert.equal(bom.status, 0, bom.stderr);
});

test('render writes the HTML file; theme, paper and layout flags apply', () => {
  const out = path.join(tmp, 'out', 'zine.html');
  const r = run(['render', mini, '--theme', 'comic', '--paper', 'letter', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /mini layout, theme comic, paper US Letter \(1 sheet\)/);
  const html = fs.readFileSync(out, 'utf8');
  assert.match(html, /class="zine theme-comic"/);
  assert.match(html, /@page\{size:279.4mm 215.9mm/);
  const b = run(['render', booklet, '--out', path.join(tmp, 'b.html')]);
  assert.match(b.stdout, /booklet layout.*4 sheets, double-sided/);
  const rv = run(['render', mini, '--layout', 'reading', '--out', path.join(tmp, 'r.html')]);
  assert.match(rv.stdout, /reading layout/);
});

test('render defaults the output next to the input file', () => {
  const input = write('mine.json', { title: 'T', pages: pages(8) });
  assert.equal(run(['render', input]).status, 0);
  assert.ok(fs.existsSync(path.join(tmp, 'mine.html')));
  assert.equal(run(['render', input, '--layout', 'reading']).status, 0);
  assert.ok(fs.existsSync(path.join(tmp, 'mine-reading.html')));
  assert.ok(fs.existsSync(input), 'keeps the input');
});

test('order prints the sheet map', () => {
  const m = run(['order', mini]);
  assert.equal(m.status, 0);
  assert.match(m.stdout, /\|\s+5↻ \|\s+4↻ \|\s+3↻ \|\s+2↻ \|/);
  assert.match(m.stdout, /\|\s+6  \|\s+7  \|\s+8  \|\s+1  \|/);
  const b = run(['order', booklet]);
  assert.match(b.stdout, /sheet 1 {2}front 16 \| 1 {4}back {2}2 \| 15/);
  assert.match(b.stdout, /sheet 4 {2}front 10 \| 7 {4}back {2}8 \| 9/);
});

test('preview renders the chosen themes', () => {
  const out = path.join(tmp, 'prev.html');
  const r = run(['preview', mini, '--themes', 'riso,field', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure class="preview /g) || []).length, 2);
  const d = run(['preview', mini, '--out', path.join(tmp, 'p3.html')]);
  assert.match(d.stdout, /3 theme previews/);
});

test('usage errors exit 2', () => {
  assert.equal(run(['bogus']).status, 2);
  assert.equal(run(['render']).status, 2);
  assert.equal(run(['render', mini, '--theme', 'neon']).status, 2);
  assert.equal(run(['render', mini, '--paper']).status, 2);
  assert.equal(run(['render', mini, '--layout', 'scroll']).status, 2);
  assert.equal(run(['pdf']).status, 2);
});

test('a 16-page zine cannot fold as a mini zine', () => {
  const r = run(['render', booklet, '--layout', 'mini']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /Use --layout booklet/);
});

test('pdf of a missing file exits 1 with a clear message', () => {
  const r = run(['pdf', 'nope.html']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /no such file/);
});
