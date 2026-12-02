// Validate a zine document. Zero dependencies: this mirrors schema/zine-md.schema.json,
// and test/engine.test.mjs keeps the two in step.

import { THEME_IDS } from '../themes/index.mjs';
import { PAPER_IDS } from './papers.mjs';
import { LAYOUTS } from './impose.mjs';
import { SHAPE_IDS, SHAPE_SIZES, SHAPE_COLORS } from './shapes.mjs';
import { charCount } from './text.mjs';

export const LIMITS = { title: 80, author: 80, issue: 40 };
export const REQUIRED = ['title', 'pages'];
export const PAGE_COUNTS = [8, 16];
export const MAX_BLOCKS = 8;
export const ALIGNS = ['top', 'center', 'bottom'];
export const MAX_SRC = 400000;
export const MAX_TILT = 20;
const FIELDS = ['$schema', 'title', 'author', 'issue', 'lang', 'theme', 'paper', 'layout', 'pages'];
const PAGE_FIELDS = ['blocks', 'align', 'invert'];
const LANG = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;
// About this much text fills a mini page at full size; more and the text shrinks.
const BUSY_PAGE = 420;

/**
 * Block types: their fields, which are required, and text limits.
 * `text` fields hold user text; `enum` fields pick from a list.
 */
export const BLOCKS = {
  heading: { required: ['text'], text: { text: 90 }, enum: { level: [1, 2] } },
  text: { required: ['text'], text: { text: 700 } },
  list: { required: ['items'], items: { max: 10, length: 160 }, bool: ['ordered'] },
  quote: { required: ['text'], text: { text: 320, by: 80 } },
  image: { required: ['src'], text: { alt: 200, caption: 140 }, src: true, enum: { fit: ['contain', 'cover'] }, tilt: true },
  shape: { required: ['shape'], text: { text: 24 }, enum: { shape: SHAPE_IDS, size: SHAPE_SIZES, color: SHAPE_COLORS }, tilt: true },
};
export const BLOCK_TYPES = Object.keys(BLOCKS);

const SRC_URL = /^https?:\/\/[^\s]+$/i;
const SRC_DATA = /^data:image\/(png|jpeg|jpg|gif|webp|avif|svg\+xml)[;,]/i;

/** True when an image source is a web address or an image data URI. Nothing else reaches the page. */
export function isSafeSrc(src) {
  return typeof src === 'string' && charCount(src) <= MAX_SRC && (SRC_URL.test(src) || SRC_DATA.test(src));
}

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

function checkBlock(block, at, errors, warnings) {
  if (!isObj(block)) return void errors.push(`${at} must be an object such as {"type": "text", "text": "..."}`);
  const spec = BLOCKS[block.type];
  if (!spec) {
    errors.push(`${at}.type is ${JSON.stringify(block.type)}; use one of: ${BLOCK_TYPES.join(', ')}`);
    return;
  }
  const allowed = ['type', ...Object.keys(spec.text || {}), ...Object.keys(spec.enum || {}), ...(spec.bool || [])];
  if (spec.items) allowed.push('items');
  if (spec.src) allowed.push('src');
  if (spec.tilt) allowed.push('tilt');
  for (const key of Object.keys(block)) {
    if (!allowed.includes(key)) errors.push(`${at}: unknown field "${key}" for a ${block.type} block (allowed: ${allowed.slice(1).join(', ')})`);
  }
  for (const key of spec.required) {
    if (key === 'items') continue;
    if (block[key] === undefined || (typeof block[key] === 'string' && block[key].trim() === '')) {
      errors.push(`${at}.${key} is required for a ${block.type} block`);
    }
  }
  for (const [key, max] of Object.entries(spec.text || {})) {
    const v = block[key];
    if (v === undefined) continue;
    if (typeof v !== 'string') errors.push(`${at}.${key} must be text`);
    else if (charCount(v) > max) errors.push(`${at}.${key} has ${charCount(v)} characters; the limit is ${max}. Shorten it or split it over two pages.`);
  }
  for (const [key, list] of Object.entries(spec.enum || {})) {
    if (block[key] !== undefined && !list.includes(block[key])) {
      errors.push(`${at}.${key} is ${JSON.stringify(block[key])}; use one of: ${list.join(', ')}`);
    }
  }
  for (const key of spec.bool || []) {
    if (block[key] !== undefined && typeof block[key] !== 'boolean') errors.push(`${at}.${key} must be true or false`);
  }
  if (spec.tilt && block.tilt !== undefined && (typeof block.tilt !== 'number' || !Number.isFinite(block.tilt) || Math.abs(block.tilt) > MAX_TILT)) {
    errors.push(`${at}.tilt must be a number of degrees from -${MAX_TILT} to ${MAX_TILT}`);
  }
  if (spec.items) {
    const items = block.items;
    if (!Array.isArray(items) || !items.length) errors.push(`${at}.items must be a list of 1 to ${spec.items.max} lines of text`);
    else {
      if (items.length > spec.items.max) errors.push(`${at}.items has ${items.length} lines; the limit is ${spec.items.max}`);
      items.forEach((item, i) => {
        if (typeof item !== 'string' || !item.trim()) errors.push(`${at}.items[${i}] must be non-empty text`);
        else if (charCount(item) > spec.items.length) errors.push(`${at}.items[${i}] has ${charCount(item)} characters; the limit is ${spec.items.length}`);
      });
    }
  }
  if (spec.src && typeof block.src === 'string' && block.src.trim()) {
    if (charCount(block.src) > MAX_SRC) errors.push(`${at}.src is ${charCount(block.src)} characters; the limit is ${MAX_SRC}. Use a smaller image.`);
    else if (!isSafeSrc(block.src)) errors.push(`${at}.src must start with https:// or data:image/ (png, jpeg, gif, webp, avif or svg+xml)`);
    else if (/^http:/i.test(block.src)) warnings.push(`${at}.src uses http://; some browsers block it. Use https:// if you can.`);
    else if (/^https:/i.test(block.src)) warnings.push(`${at}.src is a web address; the image prints only while you are online. A data URI works offline.`);
  } else if (spec.src && block.src !== undefined && typeof block.src !== 'string') errors.push(`${at}.src must be text`);
  if (block.type === 'image' && !block.alt) warnings.push(`${at} has no "alt"; add a short description for the reading view.`);
}

/** Rough length of the text on a page, to warn before the text shrinks. */
function pageChars(page) {
  let n = 0;
  for (const b of Array.isArray(page.blocks) ? page.blocks : []) {
    if (!isObj(b)) continue;
    for (const v of [b.text, b.by, b.caption]) if (typeof v === 'string') n += charCount(v);
    if (Array.isArray(b.items)) for (const i of b.items) if (typeof i === 'string') n += charCount(i);
  }
  return n;
}

/** Check a document. Returns { errors, warnings }; errors block rendering. */
export function validate(doc) {
  const errors = [];
  const warnings = [];
  if (!isObj(doc)) return { errors: ['the file must hold one JSON object with "title" and "pages"'], warnings };
  for (const key of Object.keys(doc)) {
    if (!FIELDS.includes(key)) errors.push(`unknown field "${key}" (allowed: ${FIELDS.slice(1).join(', ')})`);
  }
  if (typeof doc.title !== 'string' || doc.title.trim() === '') errors.push('"title" is required and must be non-empty text');
  for (const key of ['$schema', 'author', 'issue', 'theme', 'paper', 'layout', 'lang']) {
    if (doc[key] !== undefined && typeof doc[key] !== 'string') errors.push(`"${key}" must be text`);
  }
  for (const [key, max] of Object.entries(LIMITS)) {
    if (typeof doc[key] === 'string' && charCount(doc[key]) > max) errors.push(`"${key}" has ${charCount(doc[key])} characters; the limit is ${max}`);
  }
  if (typeof doc.theme === 'string' && !THEME_IDS.includes(doc.theme)) errors.push(`"theme" is "${doc.theme}"; use one of: ${THEME_IDS.join(', ')}`);
  if (typeof doc.paper === 'string' && !PAPER_IDS.includes(doc.paper)) errors.push(`"paper" is "${doc.paper}"; use one of: ${PAPER_IDS.join(', ')}`);
  if (typeof doc.layout === 'string' && !LAYOUTS.includes(doc.layout)) errors.push(`"layout" is "${doc.layout}"; use one of: ${LAYOUTS.join(', ')}`);
  if (typeof doc.lang === 'string' && !LANG.test(doc.lang)) errors.push(`"lang" is "${doc.lang}"; use a language tag such as "en", "pt-PT" or "ar"`);

  const pages = doc.pages;
  if (!Array.isArray(pages)) {
    errors.push('"pages" is required: a list of 8 pages (cover, 6 inside pages, back) or 16 pages for a booklet');
    return { errors, warnings };
  }
  if (!PAGE_COUNTS.includes(pages.length)) {
    errors.push(`"pages" has ${plural(pages.length, 'page')}; a zine has exactly 8 (cover, 6 inside, back) or 16 (a stapled booklet)`);
  }
  if (doc.layout === 'mini' && pages.length !== 8) errors.push(`"layout" is "mini", which folds exactly 8 pages; this zine has ${pages.length}. Use "booklet".`);
  pages.forEach((page, p) => {
    const at = `pages[${p}]`;
    if (!isObj(page)) return void errors.push(`${at} must be an object such as {"blocks": [...]}`);
    for (const key of Object.keys(page)) if (!PAGE_FIELDS.includes(key)) errors.push(`${at}: unknown field "${key}" (allowed: ${PAGE_FIELDS.join(', ')})`);
    if (page.align !== undefined && !ALIGNS.includes(page.align)) errors.push(`${at}.align is ${JSON.stringify(page.align)}; use one of: ${ALIGNS.join(', ')}`);
    if (page.invert !== undefined && typeof page.invert !== 'boolean') errors.push(`${at}.invert must be true or false`);
    if (!Array.isArray(page.blocks) || !page.blocks.length) {
      errors.push(`${at}.blocks must list 1 to ${MAX_BLOCKS} blocks; a blank page still needs one, such as a shape`);
      return;
    }
    if (page.blocks.length > MAX_BLOCKS) errors.push(`${at}.blocks has ${page.blocks.length} blocks; the limit is ${MAX_BLOCKS}. Move some to another page.`);
    page.blocks.forEach((b, i) => checkBlock(b, `${at}.blocks[${i}]`, errors, warnings));
    const chars = pageChars(page);
    if (pages.length === 8 && chars > BUSY_PAGE) {
      warnings.push(`${at} (page ${p + 1}) holds ${chars} characters; on a mini zine page the text shrinks to fit. Cut it or move some to another page.`);
    }
  });
  return { errors, warnings };
}
