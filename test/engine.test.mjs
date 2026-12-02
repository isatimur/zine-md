// Engine tests: imposition order and rotation, validation, rendering, direction, schema agreement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate, LIMITS, REQUIRED, BLOCKS, BLOCK_TYPES } from '../skills/zine-md/scripts/lib/validate.mjs';
import { renderZine, renderPreview, pickView } from '../skills/zine-md/scripts/lib/render.mjs';
import { miniSlots, bookletSheets, readingSpreads, defaultLayout } from '../skills/zine-md/scripts/lib/impose.mjs';
import { textToHtml, textDir, langDir, esc } from '../skills/zine-md/scripts/lib/text.mjs';
import { PAPERS, PAPER_IDS } from '../skills/zine-md/scripts/lib/papers.mjs';
import { SHAPE_IDS } from '../skills/zine-md/scripts/lib/shapes.mjs';
import { THEMES, THEME_IDS } from '../skills/zine-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const examples = fs.readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json'));
const load = (f) => JSON.parse(fs.readFileSync(path.join(root, 'examples', f), 'utf8'));

/** A zine with n pages; page k says "Page k". */
const zine = (n = 8, extra = {}) => ({
  title: 'Seed swap',
  pages: Array.from({ length: n }, (_, i) => ({ blocks: [{ type: 'heading', text: `Page ${i + 1}` }] })),
  ...extra,
});

/** The slots of a rendered mini sheet in document order: page number and rotation. */
const renderedSlots = (html) =>
  [...html.matchAll(/<div class="slot( slot-r180)?" data-slot="(\d)-(\d)" data-page="(\d+)"/g)].map((m) => ({
    row: Number(m[2]),
    col: Number(m[3]),
    page: Number(m[4]),
    rotate: m[1] ? 180 : 0,
  }));

// ---------------------------------------------------------------- imposition

test('mini zine: the classic order, top row upside down', () => {
  const slots = miniSlots();
  assert.equal(slots.length, 8);
  const grid = [0, 1].map((r) => slots.filter((s) => s.row === r).sort((a, b) => a.col - b.col).map((s) => s.page));
  assert.deepEqual(grid, [
    [5, 4, 3, 2],
    [6, 7, 8, 1],
  ]);
  for (const s of slots) assert.equal(s.rotate, s.row === 0 ? 180 : 0, `page ${s.page}`);
  assert.deepEqual([...slots.map((s) => s.page)].sort((a, b) => a - b), [1, 2, 3, 4, 5, 6, 7, 8]);
});

test('mini zine: folding the sheet gives pages 1 to 8 in order', () => {
  // Simulate the fold. Fold long edge to long edge (print outside): the bottom row
  // faces you and each top-row panel sits behind the panel below it, now upright.
  // Cut the middle fold between columns 1 and 3 and push the ends together: the
  // book opens at the cover (bottom right), then reads along the top row from
  // right to left, then the bottom row from left to right, and closes on the back.
  const at = (row, col) => miniSlots().find((s) => s.row === row && s.col === col);
  const order = [at(1, 3), at(0, 3), at(0, 2), at(0, 1), at(0, 0), at(1, 0), at(1, 1), at(1, 2)];
  assert.deepEqual(order.map((s) => s.page), [1, 2, 3, 4, 5, 6, 7, 8]);
  // Every page that lands behind the bottom row after the fold was printed upside down.
  for (const s of order.slice(1, 5)) assert.equal(s.rotate, 180);
});

test('mini zine: right-to-left mirrors the sheet', () => {
  const grid = [0, 1].map((r) => miniSlots({ rtl: true }).filter((s) => s.row === r).map((s) => s.page));
  assert.deepEqual(grid, [
    [2, 3, 4, 5],
    [1, 8, 7, 6],
  ]);
});

test('booklet: 16 pages on 4 sheets, both sides', () => {
  assert.deepEqual(bookletSheets(16), [
    { sheet: 1, front: [16, 1], back: [2, 15] },
    { sheet: 2, front: [14, 3], back: [4, 13] },
    { sheet: 3, front: [12, 5], back: [6, 11] },
    { sheet: 4, front: [10, 7], back: [8, 9] },
  ]);
  // Each sheet's pages add up to count + 1 per side, the saddle-stitch rule.
  for (const s of bookletSheets(16)) for (const side of [s.front, s.back]) assert.equal(side[0] + side[1], 17);
  // Every page appears exactly once.
  const all = bookletSheets(16).flatMap((s) => [...s.front, ...s.back]).sort((a, b) => a - b);
  assert.deepEqual(all, Array.from({ length: 16 }, (_, i) => i + 1));
  assert.deepEqual(bookletSheets(8), [
    { sheet: 1, front: [8, 1], back: [2, 7] },
    { sheet: 2, front: [6, 3], back: [4, 5] },
  ]);
  assert.deepEqual(bookletSheets(16, { rtl: true })[0], { sheet: 1, front: [1, 16], back: [15, 2] });
  assert.throws(() => bookletSheets(10), /multiple of 4/);
});

test('reading order: cover alone, spreads, back alone', () => {
  assert.deepEqual(readingSpreads(8), [[1], [2, 3], [4, 5], [6, 7], [8]]);
  assert.equal(readingSpreads(16).length, 9);
  assert.equal(defaultLayout(8), 'mini');
  assert.equal(defaultLayout(16), 'booklet');
});

test('render mini: the sheet carries the same order and rotation as the imposition', () => {
  for (const paper of PAPER_IDS) {
    const html = renderZine(zine(), { paper });
    const slots = renderedSlots(html);
    assert.equal(slots.length, 8);
    for (const s of slots) {
      const want = miniSlots().find((m) => m.row === s.row && m.col === s.col);
      assert.equal(s.page, want.page);
      assert.equal(s.rotate, want.rotate);
    }
    const p = PAPERS[paper];
    assert.match(html, new RegExp(`@page\\{size:${p.w}mm ${p.h}mm;margin:0\\}`));
    assert.match(html, /class="guide-cut" x1="[\d.]+" y1="[\d.]+" x2="[\d.]+"/, 'cut guide');
    assert.match(html, /stroke-dasharray/, 'fold guides');
    // Each page's own content sits in its slot.
    for (let n = 1; n <= 8; n++) assert.match(html, new RegExp(`data-page="${n}"[^>]*><section[^>]*data-page="${n}"><div class="pg-body"><h2[^>]*><span class="w">Page</span> <span class="w">${n}</span>`));
  }
});

test('render booklet: 8 printed sides for 16 pages, in sheet order', () => {
  const html = renderZine(zine(16));
  const sides = [...html.matchAll(/data-sheet="(\d)" data-side="(front|back)"/g)].map((m) => `${m[1]}${m[2][0]}`);
  assert.deepEqual(sides, ['1f', '1b', '2f', '2b', '3f', '3b', '4f', '4b']);
  const pages = [...html.matchAll(/<div class="slot" data-slot="(\d)" data-page="(\d+)"/g)].map((m) => Number(m[2]));
  assert.deepEqual(pages, bookletSheets(16).flatMap((s) => [...s.front, ...s.back]));
  assert.match(html, /double-sided, flip on the short edge/);
  // An 8-page zine can print as a booklet too.
  assert.equal((renderZine(zine(8), { layout: 'booklet' }).match(/data-side=/g) || []).length, 4);
});

test('render reading: the pages in order, with no print size', () => {
  const html = renderZine(zine(), { layout: 'reading' });
  const order = [...html.matchAll(/<section class="pg[^"]*" data-page="(\d+)"/g)].map((m) => Number(m[1]));
  assert.deepEqual(order, [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.doesNotMatch(html, /@page/);
  assert.match(html, /<h1 dir="auto">Seed swap<\/h1>/);
});

test('pickView: option, then document, then page count; mini needs 8 pages', () => {
  assert.equal(pickView(zine()), 'mini');
  assert.equal(pickView(zine(16)), 'booklet');
  assert.equal(pickView(zine(8, { layout: 'booklet' })), 'booklet');
  assert.equal(pickView(zine(8, { layout: 'booklet' }), 'reading'), 'reading');
  assert.throws(() => pickView(zine(16), 'mini'), /exactly 8 pages/);
});

// ---------------------------------------------------------------- validation

test('every example is valid, and the five themes all have an example', () => {
  assert.ok(examples.length >= 5);
  for (const f of examples) assert.deepEqual(validate(load(f)).errors, [], f);
  const themes = new Set(examples.map((f) => load(f).theme));
  for (const id of THEME_IDS) assert.ok(themes.has(id), `an example uses ${id}`);
  assert.ok(examples.some((f) => load(f).pages.length === 16), 'a 16-page example');
  assert.ok(examples.some((f) => /^pt/.test(load(f).lang || '')), 'a Portuguese example');
});

test('validate: required fields, page counts, unknown fields, enums', () => {
  assert.deepEqual(validate(zine()), { errors: [], warnings: [] });
  assert.deepEqual(validate(zine(16)).errors, []);
  assert.match(validate({ pages: zine().pages }).errors.join(), /"title" is required/);
  assert.match(validate({ title: 'x' }).errors.join(), /"pages" is required/);
  assert.match(validate(zine(7)).errors.join(), /has 7 pages; a zine has exactly 8/);
  assert.match(validate(zine(16, { layout: 'mini' })).errors.join(), /folds exactly 8 pages/);
  assert.match(validate(zine(8, { colour: 'red' })).errors.join(), /unknown field "colour"/);
  assert.match(validate(zine(8, { title: 'x'.repeat(81) })).errors.join(), /81 characters; the limit is 80/);
  assert.match(validate(zine(8, { theme: 'neon' })).errors.join(), /"theme" is "neon"/);
  assert.match(validate(zine(8, { paper: 'a3' })).errors.join(), /"paper" is "a3"/);
  assert.match(validate(zine(8, { lang: 'english!' })).errors.join(), /"lang"/);
  assert.match(validate([]).errors.join(), /one JSON object/);
  assert.match(validate(null).errors.join(), /one JSON object/);
});

test('validate: blocks', () => {
  const withBlock = (b) => {
    const d = zine();
    d.pages[2] = { blocks: [b] };
    return validate(d);
  };
  assert.deepEqual(withBlock({ type: 'list', items: ['a', 'b'], ordered: true }).errors, []);
  assert.deepEqual(withBlock({ type: 'shape', shape: 'star', size: 'l', color: 'second', text: 'Hi', tilt: -12 }).errors, []);
  assert.deepEqual(withBlock({ type: 'image', src: 'data:image/png;base64,AAAA', alt: 'a dot' }).errors, []);
  assert.match(withBlock({ type: 'poster' }).errors.join(), /use one of: heading/);
  assert.match(withBlock({ type: 'heading' }).errors.join(), /text is required/);
  assert.match(withBlock({ type: 'heading', text: 'x', size: 3 }).errors.join(), /unknown field "size"/);
  assert.match(withBlock({ type: 'list', items: [] }).errors.join(), /list of 1 to 10/);
  assert.match(withBlock({ type: 'shape', shape: 'dragon' }).errors.join(), /shape is "dragon"/);
  assert.match(withBlock({ type: 'shape', shape: 'star', tilt: 45 }).errors.join(), /tilt must be/);
  assert.match(withBlock({ type: 'image', src: 'javascript:alert(1)' }).errors.join(), /must start with https:\/\/ or data:image/);
  assert.match(withBlock({ type: 'image', src: 'data:text/html,<b>' }).errors.join(), /must start with/);
  assert.match(withBlock({ type: 'image', src: 'https://example.org/a.png' }).warnings.join(), /only while you are online/);
  assert.match(withBlock({ type: 'text', text: 'x'.repeat(500) }).warnings.join(), /text shrinks to fit/);
  const empty = zine();
  empty.pages[3] = { blocks: [] };
  assert.match(validate(empty).errors.join(), /blocks must list 1 to 8 blocks/);
});

test('limits count characters, not UTF-16 units', () => {
  assert.deepEqual(validate(zine(8, { issue: '🌱'.repeat(40) })).errors, []);
  assert.equal(validate(zine(8, { issue: '🌱'.repeat(41) })).errors.length, 1);
});

test('the skill copy of the schema matches schema/, and both match the engine', () => {
  const a = fs.readFileSync(path.join(root, 'schema/zine-md.schema.json'), 'utf8');
  const b = fs.readFileSync(path.join(root, 'skills/zine-md/schema.json'), 'utf8');
  assert.equal(b, a, 'copy schema/zine-md.schema.json to skills/zine-md/schema.json');
  const schema = JSON.parse(a);
  assert.deepEqual(schema.properties.theme.enum, THEME_IDS);
  assert.deepEqual(schema.properties.paper.enum, PAPER_IDS);
  assert.deepEqual(schema.required, REQUIRED);
  for (const [k, max] of Object.entries(LIMITS)) assert.equal(schema.properties[k].maxLength, max, k);
  assert.deepEqual(schema.$defs.block.properties.type.enum, BLOCK_TYPES);
  for (const variant of schema.$defs.block.oneOf) {
    const type = variant.properties.type.const;
    const spec = BLOCKS[type];
    assert.ok(spec, type);
    for (const [k, max] of Object.entries(spec.text || {})) assert.equal(variant.properties[k].maxLength, max, `${type}.${k}`);
    if (type === 'shape') assert.deepEqual(variant.properties.shape.enum, SHAPE_IDS);
  }
});

// ---------------------------------------------------------------- rendering

test('text: paragraphs and line breaks, escaped', () => {
  assert.equal(textToHtml('First line\nsecond line\n\nLast.'), '<p dir="auto">First line<br>second line</p><p dir="auto">Last.</p>');
  assert.equal(textToHtml('a\r\n\r\nb'), '<p dir="auto">a</p><p dir="auto">b</p>');
  assert.equal(textToHtml('<b>'), '<p dir="auto">&lt;b&gt;</p>');
  assert.equal(textToHtml(''), '');
});

test('render: theme CSS, fit script, options override the document', () => {
  for (const theme of THEME_IDS) {
    const html = renderZine(zine(), { theme });
    assert.match(html, new RegExp(`class="zine theme-${theme}"`));
    assert.match(html, /data-fit="pending"/);
    assert.match(html, /<title>Seed swap<\/title>/);
  }
  assert.match(renderZine(zine(8, { theme: 'comic' })), /theme-comic/);
  assert.match(renderZine(zine(8, { theme: 'comic' }), { theme: 'field' }), /class="zine theme-field"/);
  assert.throws(() => renderZine(zine(), { theme: 'neon' }), /unknown theme/);
  assert.throws(() => renderZine(zine(), { paper: 'a3' }), /unknown paper/);
  assert.doesNotMatch(renderZine(zine(), { webfonts: false }), /fonts\.googleapis/);
  assert.match(renderZine(zine()), /fonts\.googleapis/);
});

test('preview: one figure per theme, with labels', () => {
  const html = renderPreview(zine(), { themes: THEME_IDS });
  assert.equal((html.match(/<figure class="preview /g) || []).length, THEME_IDS.length);
  for (const id of THEME_IDS) assert.match(html, new RegExp(`${id} <span>· ${esc(THEMES[id].label)}`));
  assert.equal((renderPreview(zine(), { themes: ['riso'] }).match(/<figure class="preview /g) || []).length, 1);
});

test('right-to-left and non-Latin text', () => {
  assert.equal(textDir('مرحبا'), 'rtl');
  assert.equal(textDir('שלום'), 'rtl');
  assert.equal(textDir('123 hello'), 'ltr');
  assert.equal(textDir('123'), 'auto');
  assert.equal(langDir('ar'), 'rtl');
  assert.equal(langDir('he-IL'), 'rtl');
  assert.equal(langDir('pt-PT'), 'ltr');
  const doc = zine(8, { title: 'دليل الحديقة', lang: 'ar' });
  doc.pages[0] = { blocks: [{ type: 'heading', level: 1, text: 'دليل الحديقة' }] };
  assert.deepEqual(validate(doc).errors, []);
  const html = renderZine(doc);
  assert.match(html, /<html lang="ar" dir="rtl"/);
  assert.match(html, /<h2 class="b b-heading b-h1" dir="auto"><span class="w">دليل<\/span> <span class="w">الحديقة<\/span><\/h2>/);
  // The RTL sheet is mirrored: the cover sits bottom left.
  assert.ok(renderedSlots(html).some((s) => s.row === 1 && s.col === 0 && s.page === 1));
  const cjk = renderZine(zine(8, { title: '種の交換会', author: 'Анна Ковальчук', issue: 'Número 1' }));
  assert.match(cjk, /<title>種の交換会<\/title>/);
  assert.match(cjk, /Анна Ковальчук/);
  assert.match(cjk, /Número 1/);
});

test('every theme has an id, label, mood, fonts and scoped CSS', () => {
  assert.equal(THEME_IDS.length, 5);
  for (const [id, t] of Object.entries(THEMES)) {
    assert.equal(t.id, id);
    for (const k of ['label', 'mood', 'css']) assert.equal(typeof t[k], 'string', `${id}.${k}`);
    assert.ok(Array.isArray(t.fonts) && t.fonts.length, `${id}.fonts`);
    const css = t.css.replace(/@media[^{]*\{/g, '');
    for (const rule of css.split('}').map((r) => r.trim()).filter(Boolean)) {
      assert.match(rule, new RegExp(`^\\.theme-${id}|^@`), `${id}: scope every rule to .theme-${id}: ${rule.slice(0, 60)}`);
    }
  }
  // Five distinct type pairings.
  assert.equal(new Set(THEME_IDS.map((id) => THEMES[id].fonts.join('|'))).size, 5);
});
