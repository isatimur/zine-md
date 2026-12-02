// Every piece of user text must reach the page escaped. Two layers:
//   1. known attack strings in every field, block, theme and layout;
//   2. a seeded property test with random hostile text (replay with the seed).
// The check: a page rendered from hostile text has exactly the same tags as the
// same page rendered from harmless text of the same shape. Nothing new gets in.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderZine, renderPreview } from '../skills/zine-md/scripts/lib/render.mjs';
import { THEME_IDS } from '../skills/zine-md/scripts/themes/index.mjs';
import { PAPER_IDS } from '../skills/zine-md/scripts/lib/papers.mjs';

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
const IMG = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2 2"/>';

/** A zine that puts the strings in every user field: doc fields and every block type. */
function hostile(s) {
  const pages = [
    { blocks: [{ type: 'heading', level: 1, text: s.title }, { type: 'text', text: s.text }] },
    { blocks: [{ type: 'heading', text: s.heading }, { type: 'list', items: [s.item, s.item], ordered: true }] },
    { blocks: [{ type: 'quote', text: s.quote, by: s.by }] },
    { blocks: [{ type: 'image', src: IMG, alt: s.alt, caption: s.caption }] },
    { blocks: [{ type: 'shape', shape: 'star', text: s.label }] },
    { blocks: [{ type: 'list', items: [s.item] }] },
    { blocks: [{ type: 'text', text: s.text }] },
    { blocks: [{ type: 'heading', text: s.heading }] },
  ];
  return { title: s.title, author: s.author, issue: s.issue, pages };
}
const KEYS = ['title', 'text', 'heading', 'item', 'quote', 'by', 'alt', 'caption', 'label', 'author', 'issue'];
const allOf = (value) => Object.fromEntries(KEYS.map((k) => [k, value]));
/** Same shape, harmless letters: whitespace stays, so words and lines split the same way. */
const tame = (s) => Object.fromEntries(Object.entries(s).map(([k, v]) => [k, v.replace(/\S/g, 'x')]));

/** The tags of a page with their attribute names, values dropped (they hold escaped text). */
const tags = (html) => [...html.matchAll(/<\/?[a-z][^>]*>/gi)].map((m) => m[0].replace(/"[^"]*"/g, '""'));

function assertSafe(strings, render, label) {
  const bad = render(hostile(strings));
  const good = render(hostile(tame(strings)));
  assert.deepEqual(tags(bad), tags(good), `${label}: the tags changed`);
  assert.equal((bad.match(/<script\b/gi) || []).length, 1, `${label}: one script only`);
  for (const [tag] of bad.matchAll(/<[a-z][^>]*>/gi)) {
    // Attribute values that start with javascript: are the danger; escaped text inside alt is not.
    for (const [, value] of tag.matchAll(/\s[a-z-]+="([^"]*)"/gi)) {
      assert.doesNotMatch(value, /^\s*javascript:/i, `${label}: javascript: URL in ${tag.slice(0, 80)}`);
    }
  }
}

test('attack strings in every field, theme, paper and layout are escaped', () => {
  for (const attack of ATTACKS) {
    for (const theme of THEME_IDS) {
      for (const paper of PAPER_IDS) {
        for (const layout of ['mini', 'booklet', 'reading']) {
          assertSafe(allOf(attack), (d) => renderZine(d, { theme, paper, layout }), `${theme}/${paper}/${layout}: ${attack}`);
        }
      }
    }
  }
});

test('one attack per field, so a field cannot hide behind another', () => {
  for (const key of KEYS) {
    const s = { ...allOf('ok'), [key]: ATTACKS[1] };
    assertSafe(s, (d) => renderZine(d), key);
  }
});

test('the lang attribute cannot break out of its quotes', () => {
  const doc = { ...hostile(allOf('x')), lang: 'en" onload="alert(1)' };
  const html = renderZine(doc);
  assert.match(html, /lang="en&quot; onload=&quot;alert\(1\)"/);
  assert.doesNotMatch(tags(html).join(''), /onload/);
});

test('an unsafe image source never reaches the page', () => {
  for (const src of ['javascript:alert(1)', 'data:text/html,<script>alert(1)</script>', '" onerror="alert(1)', 'vbscript:x']) {
    const doc = hostile(allOf('x'));
    doc.pages[3].blocks[0].src = src;
    const html = renderZine(doc);
    assert.doesNotMatch(html, /<img\b/, src);
    assert.match(html, /b-missing/, src);
  }
});

test('preview escapes too', () => {
  assertSafe(allOf(ATTACKS[0]), (d) => renderPreview(d, { themes: THEME_IDS }), 'preview');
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

const PIECES = ['<', '>', '"', "'", '&', '/', '=', 'script', 'onerror', ' ', '\n', '\n\n', '- ', 'مرحبا', 'שלום', '種', '🌱', 'é', 'x', String.fromCharCode(0x202e), String.fromCharCode(0)];

test('property: random hostile text never injects markup', () => {
  const SEED = 20261202;
  const CASES = 200;
  const r = rng(SEED);
  const text = (max) => 'a' + Array.from({ length: 1 + Math.floor(r() * max) }, () => PIECES[Math.floor(r() * PIECES.length)]).join('');
  for (let i = 0; i < CASES; i++) {
    const s = Object.fromEntries(KEYS.map((k) => [k, text(k === 'text' ? 40 : 10)]));
    const theme = THEME_IDS[i % THEME_IDS.length];
    const layout = ['mini', 'booklet', 'reading'][i % 3];
    try {
      assertSafe(s, (d) => renderZine(d, { theme, layout }), `case ${i}`);
    } catch (e) {
      e.message += `\n(seed ${SEED}, case ${i}, strings ${JSON.stringify(s)})`;
      throw e;
    }
  }
});
