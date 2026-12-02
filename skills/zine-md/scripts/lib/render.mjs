// Render a zine document to one self-contained HTML file.
//   mini     one landscape sheet, 8 pages, top row upside down, fold and cut guides
//   booklet  2 or 4 sheets, both sides, for a stapled (saddle-stitched) booklet
//   reading  the pages in order on screen, as spreads, for the web
// A small inline script shrinks the text on each page until it fits
// (data-fit="ok" on <html> when every page fits).

import { esc, langDir, textToHtml, wordsToHtml } from './text.mjs';
import { PAPERS, DEFAULT_PAPER } from './papers.mjs';
import { miniSlots, bookletSheets, readingSpreads, defaultLayout } from './impose.mjs';
import { SHAPES } from './shapes.mjs';
import { isSafeSrc, MAX_TILT } from './validate.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from '../themes/index.mjs';

export const VIEWS = ['mini', 'booklet', 'reading'];

// Page width in design units (u). A mini page is 74.25 u wide: on A4, 1 u = 1 mm.
// A booklet page is wider in units, so it holds more text at a comfortable size.
const PW = { mini: 74.25, booklet: 78 };

const mm = (n) => `${Math.round(n * 1000) / 1000}mm`;

const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%}
body{background:#d6d6d2;min-height:100vh;display:flex;flex-direction:column;align-items:center;gap:28px;padding:28px 16px 48px;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;color:#1d1d1f}
.howto{max-width:980px;font-size:14px;line-height:1.5;color:#33343a;text-align:center}
.howto b{color:#111}
.howto a{color:inherit}
.zine{display:flex;flex-direction:column;align-items:center;gap:28px}
.sheet{position:relative;flex:none;width:var(--sw);height:var(--sh);background:#fff;overflow:hidden;box-shadow:0 1px 2px rgba(0,0,0,.1),0 18px 40px rgba(0,0,0,.18)}
.slot{position:absolute;overflow:hidden}
.slot-r180{transform:rotate(180deg)}
.guides{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}
.sheet-mark{position:absolute;top:1.6mm;left:50%;transform:translateX(-50%);font:600 5.5pt/1 system-ui,-apple-system,"Segoe UI",sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#8a8a8a;background:rgba(255,255,255,.85);padding:.6mm 1.4mm;border-radius:.6mm;white-space:nowrap}
.pg{position:relative;width:100%;height:100%;overflow:hidden;display:flex;flex-direction:column;
  font-size:calc(var(--u) * 3.15 * var(--scale, 1));line-height:1.36;overflow-wrap:anywhere;hyphens:auto}
.pg-body{position:relative;z-index:1;flex:1 1 auto;min-height:0;overflow:hidden;display:flex;flex-direction:column;gap:.8em}
.pg-cover.pg-align-top .pg-body{justify-content:space-between}
.pg-align-center .pg-body{justify-content:center}
.pg-align-bottom .pg-body{justify-content:flex-end}
.b{flex:none;min-width:0;position:relative}
.b-text p+p{margin-top:.6em}
.b-list{list-style:none}
.b-list li{position:relative;padding-inline-start:1.3em}
.b-list li+li{margin-top:.25em}
.b-list li::before{position:absolute;inset-inline-start:0}
.b-ordered{counter-reset:n}
.b-ordered li{counter-increment:n}
.b-ordered li::before{content:counter(n)}
.pg-mast{display:flex;justify-content:space-between;gap:1em;flex-wrap:wrap}
.b-color-accent{color:var(--c-accent)}.b-color-ink{color:var(--c-ink)}.b-color-second{color:var(--c-second)}
.b-color-accent .b-shape-text,.b-color-second .b-shape-text{color:var(--c-on-accent,var(--c-ink))}
.b-color-ink .b-shape-text{color:var(--c-paper)}
.b-shape svg{--shape-vein:var(--c-paper)}
.b-quote blockquote p+p{margin-top:.5em}
.b-image{flex:1 1 0;min-height:calc(var(--u) * 16);display:flex;flex-direction:column;gap:.4em;transform:rotate(var(--tilt,var(--tilt-default,0deg)))}
.b-frame{flex:1 1 0;min-height:0;position:relative;overflow:hidden}
.b-frame img{display:block;width:100%;height:100%;object-fit:cover}
.b-fit-contain{flex:0 1 auto;min-height:0}
.b-fit-contain .b-frame{flex:0 1 auto}
.b-fit-contain .b-frame img{height:auto;max-height:calc(var(--u) * 50);object-fit:contain}
.b-heading{hyphens:manual}
.b-missing{display:grid;place-items:center;border:1px dashed currentColor;font-size:.8em;opacity:.7;padding:.5em;text-align:center}
.b-shape{display:grid;place-items:center;align-self:center;transform:rotate(var(--tilt,var(--tilt-default,0deg)))}
.b-shape svg{grid-area:1/1;display:block;height:calc(var(--u) * var(--sz));width:auto;overflow:visible}
.b-size-s{--sz:11}.b-size-m{--sz:20}.b-size-l{--sz:32}
.b-shape-text{grid-area:1/1;position:relative;z-index:1;max-width:calc(var(--u) * var(--sz) * .8);text-align:center;line-height:1.05;font-weight:700}
.pg-folio{position:absolute;z-index:2;bottom:calc(var(--u) * 3);font-size:calc(var(--u) * 2.3);line-height:1}
.pg-even .pg-folio{inset-inline-start:calc(var(--u) * 4)}
.pg-odd .pg-folio{inset-inline-end:calc(var(--u) * 4)}
.rv-head{text-align:center;max-width:640px}
.rv-head h1{font-size:22px;line-height:1.2}
.rv-head p{font-size:14px;color:#55565c;margin-top:4px}
.rv{display:flex;flex-direction:column;align-items:center;gap:36px;--u:var(--u-screen)}
.spread{display:flex;flex-direction:column;align-items:center;gap:10px}
.spread-pages{display:flex;justify-content:center;box-shadow:0 1px 2px rgba(0,0,0,.1),0 18px 40px rgba(0,0,0,.18)}
.spread figcaption{font-size:12px;color:#5d5e64;letter-spacing:.08em}
.rv-page{flex:none;width:calc(var(--pw) * var(--u));height:calc(var(--ph) * var(--u));position:relative;overflow:hidden}
.preview-row{display:flex;flex-wrap:wrap;gap:36px;justify-content:center;align-items:flex-start}
.preview{display:flex;flex-direction:column;align-items:center;gap:14px}
.preview .spread-pages{box-shadow:0 1px 2px rgba(0,0,0,.1),0 12px 28px rgba(0,0,0,.16)}
.preview>figcaption{font:500 15px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#1d1d1f}
.preview>figcaption span{color:#5f6066;font-weight:400}
@media (max-width:719px){.spread-pages{flex-direction:column}}
@media print{
  html,body{width:var(--page-w);height:var(--page-h)}
  body{background:none;padding:0;display:block;min-height:0;gap:0}
  .howto{display:none}
  .zine{display:block}
  .sheet{box-shadow:none;break-after:page;page-break-after:always}
  .sheet:last-child{break-after:auto;page-break-after:auto}
}`;

// Shrink the text of each page in small steps until it fits. Runs again after
// web fonts and images load, on resize and before printing. Sets data-fit on <html>.
// It measures the layout boxes of the blocks, not scrollHeight, so a tilted
// shape or a tall italic glyph does not count as overflow.
const FIT_SCRIPT = `(function(){function over(b){var k=b.children,lo=1e9,hi=-1e9;for(var i=0;i<k.length;i++){lo=Math.min(lo,k[i].offsetTop);hi=Math.max(hi,k[i].offsetTop+k[i].offsetHeight);}return k.length>0&&hi-lo>b.clientHeight+1;}
function fit(){var bad=0;document.querySelectorAll('.pg').forEach(function(p){var b=p.querySelector('.pg-body');var s=1;p.style.setProperty('--scale','1');while(over(b)&&s>0.5){s=Math.round((s-0.03)*100)/100;p.style.setProperty('--scale',String(s));}p.setAttribute('data-scale',String(s));if(over(b))bad++;});document.documentElement.setAttribute('data-fit',bad?'overflow':'ok');}
var t;fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);addEventListener('load',fit);addEventListener('beforeprint',fit);addEventListener('resize',function(){clearTimeout(t);t=setTimeout(fit,120);});})();`;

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

function fontLink(themes) {
  const families = [...new Set(themes.flatMap((t) => t.fonts || []))];
  if (!families.length) return '';
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&amp;')}&amp;display=swap">`;
}

/** A tilt in degrees, clamped, as a CSS custom property. Numbers only reach the style attribute. */
function tiltStyle(tilt) {
  const n = Number(tilt);
  if (!Number.isFinite(n) || n === 0) return '';
  return ` style="--tilt:${Math.max(-MAX_TILT, Math.min(MAX_TILT, Math.round(n * 10) / 10))}deg"`;
}

const oneOf = (value, list, fallback) => (list.includes(value) ? value : fallback);

/** One block. Every user string is escaped here or in the text helpers. */
export function blockHtml(b) {
  switch (b.type) {
    case 'heading': {
      const level = b.level === 1 ? 1 : 2;
      return `<h2 class="b b-heading b-h${level}" dir="auto">${wordsToHtml(b.text)}</h2>`;
    }
    case 'text':
      return `<div class="b b-text">${textToHtml(b.text)}</div>`;
    case 'list': {
      const tag = b.ordered ? 'ol' : 'ul';
      const items = (Array.isArray(b.items) ? b.items : []).map((i) => `<li dir="auto">${esc(i)}</li>`).join('');
      return `<${tag} class="b b-list${b.ordered ? ' b-ordered' : ''}">${items}</${tag}>`;
    }
    case 'quote':
      return `<figure class="b b-quote"><blockquote dir="auto">${textToHtml(b.text)}</blockquote>${b.by ? `<figcaption dir="auto">${esc(b.by)}</figcaption>` : ''}</figure>`;
    case 'image': {
      const fit = oneOf(b.fit, ['contain', 'cover'], 'contain');
      const frame = isSafeSrc(b.src)
        ? `<div class="b-frame"><img src="${esc(b.src)}" alt="${esc(b.alt || '')}"></div>`
        : `<div class="b-frame b-missing" dir="auto">${esc(b.alt || 'image')}</div>`;
      return `<figure class="b b-image b-fit-${fit}"${tiltStyle(b.tilt)}>${frame}${b.caption ? `<figcaption dir="auto">${esc(b.caption)}</figcaption>` : ''}</figure>`;
    }
    case 'shape': {
      const shape = SHAPES[b.shape] ? b.shape : 'circle';
      const size = oneOf(b.size, ['s', 'm', 'l'], 'm');
      const color = oneOf(b.color, ['accent', 'ink', 'second'], 'accent');
      const label = b.text ? `<span class="b-shape-text" dir="auto">${esc(b.text)}</span>` : '';
      return `<div class="b b-shape b-shape-${shape} b-size-${size} b-color-${color}"${tiltStyle(b.tilt)}><svg viewBox="0 0 100 100" fill="currentColor" aria-hidden="true">${SHAPES[shape]}</svg>${label}</div>`;
    }
    default:
      return '';
  }
}

/** One page of the zine, numbered from 1. */
export function pageHtml(doc, n) {
  const count = doc.pages.length;
  const page = doc.pages[n - 1] || {};
  const role = n === 1 ? 'cover' : n === count ? 'back' : 'inside';
  const cls = ['pg', `pg-${role}`, `pg-n${n}`, n % 2 ? 'pg-odd' : 'pg-even', `pg-align-${oneOf(page.align, ['top', 'center', 'bottom'], 'top')}`];
  if (page.invert === true) cls.push('pg-invert');
  let mast = '';
  if (role === 'cover' && (doc.issue || doc.author)) {
    mast = `<p class="pg-mast">${doc.issue ? `<span dir="auto">${esc(doc.issue)}</span>` : ''}${doc.author ? `<span dir="auto">${esc(doc.author)}</span>` : ''}</p>`;
  }
  const blocks = (Array.isArray(page.blocks) ? page.blocks : []).map(blockHtml).join('');
  const folio = role === 'inside' ? `<span class="pg-folio" aria-hidden="true">${n}</span>` : '';
  return `<section class="${cls.join(' ')}" data-page="${n}"><div class="pg-body">${mast}${blocks}</div>${folio}</section>`;
}

function miniSheet(doc, paper, rtl) {
  const cw = paper.w / 4;
  const ch = paper.h / 2;
  const u = cw / PW.mini;
  const slots = miniSlots({ rtl })
    .map((s) => `<div class="slot${s.rotate ? ' slot-r180' : ''}" data-slot="${s.row}-${s.col}" data-page="${s.page}" style="left:${mm(s.col * cw)};top:${mm(s.row * ch)};width:${mm(cw)};height:${mm(ch)};--u:${mm(u)}">${pageHtml(doc, s.page)}</div>`)
    .join('');
  const { w, h } = paper;
  const fold = 'stroke="#808080" stroke-opacity=".55" stroke-width=".22" stroke-dasharray="1.4 1.2"';
  const cut = 'stroke="#555" stroke-opacity=".8" stroke-width=".3"';
  const guides = `<svg class="guides" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">
<g ${fold}><line x1="${cw}" y1="0" x2="${cw}" y2="${h}"/><line x1="${2 * cw}" y1="0" x2="${2 * cw}" y2="${ch - 0.01}"/><line x1="${2 * cw}" y1="${ch + 0.01}" x2="${2 * cw}" y2="${h}"/><line x1="${3 * cw}" y1="0" x2="${3 * cw}" y2="${h}"/><line x1="0" y1="${ch}" x2="${cw}" y2="${ch}"/><line x1="${3 * cw}" y1="${ch}" x2="${w}" y2="${ch}"/></g>
<line class="guide-cut" x1="${cw}" y1="${ch}" x2="${3 * cw}" y2="${ch}" ${cut}/>
<g transform="translate(${cw + 4} ${ch}) scale(.09)" fill="none" stroke="#555" stroke-width="5" stroke-opacity=".9"><circle cx="-22" cy="-15" r="10" fill="#fff"/><circle cx="-22" cy="15" r="10" fill="#fff"/><path d="M-13-9 36 12M-13 9 36-12" stroke-linecap="round"/></g>
</svg>`;
  return `<div class="sheet sheet-mini" style="--sw:${mm(w)};--sh:${mm(h)}">${slots}${guides}</div>`;
}

function bookletSides(doc, paper, rtl) {
  const cw = paper.w / 2;
  const u = cw / PW.booklet;
  const sheets = bookletSheets(doc.pages.length, { rtl });
  const fold = `<svg class="guides" viewBox="0 0 ${paper.w} ${paper.h}" preserveAspectRatio="none" aria-hidden="true"><line x1="${cw}" y1="0" x2="${cw}" y2="${paper.h}" stroke="#808080" stroke-opacity=".5" stroke-width=".22" stroke-dasharray="1.4 1.2"/></svg>`;
  const out = [];
  for (const s of sheets) {
    for (const side of ['front', 'back']) {
      const slots = s[side]
        .map((page, col) => `<div class="slot" data-slot="${col}" data-page="${page}" style="left:${mm(col * cw)};top:0;width:${mm(cw)};height:${mm(paper.h)};--u:${mm(u)}">${pageHtml(doc, page)}</div>`)
        .join('');
      out.push(`<div class="sheet sheet-booklet" data-sheet="${s.sheet}" data-side="${side}" style="--sw:${mm(paper.w)};--sh:${mm(paper.h)}">${slots}${fold}<span class="sheet-mark">Sheet ${s.sheet} of ${sheets.length} · ${side}</span></div>`);
    }
  }
  return out.join('\n');
}

/** Page size in design units for a document: mini proportions for 8 pages, booklet for 16. */
function pageUnits(doc, paper) {
  const kind = doc.pages.length === 8 ? 'mini' : 'booklet';
  const cell = kind === 'mini' ? { w: paper.w / 4, h: paper.h / 2 } : { w: paper.w / 2, h: paper.h };
  const pw = PW[kind];
  return { pw, ph: Math.round(((pw * cell.h) / cell.w) * 100) / 100 };
}

function spreadHtml(doc, pages, label) {
  const inner = pages.map((n) => `<div class="rv-page">${pageHtml(doc, n)}</div>`).join('');
  return `<figure class="spread"><div class="spread-pages">${inner}</div>${label ? `<figcaption>${label}</figcaption>` : ''}</figure>`;
}

function readingView(doc, paper) {
  const { pw, ph } = pageUnits(doc, paper);
  const count = doc.pages.length;
  const max = pw === PW.mini ? 5.4 : 4.1;
  const spreads = readingSpreads(count)
    .map((pages) => spreadHtml(doc, pages, pages.length === 1 ? `${pages[0]} / ${count}` : `${pages[0]}–${pages[1]} / ${count}`))
    .join('\n');
  const sub = [doc.issue, doc.author].filter(Boolean).map((s) => `<span dir="auto">${esc(s)}</span>`).join(' · ');
  return `<style>.rv{--pw:${pw};--ph:${ph};--u-screen:min(${max}px,calc((100vw - 40px) / ${pw}))}
@media (min-width:720px){.rv{--u-screen:min(${max}px,calc((100vw - 96px) / ${pw * 2}))}}</style>
<header class="rv-head"><h1 dir="auto">${esc(doc.title)}</h1>${sub ? `<p>${sub}</p>` : ''}</header>
<div class="rv">${spreads}</div>`;
}

function howto(view, paper, doc) {
  if (view === 'mini') {
    return `<p class="howto"><b>Print on one ${paper.label} sheet, landscape.</b> Margins: none. Background graphics: on. Scale: 100%. The top row prints upside down; that is right. Fold on the dashed lines and cut only the solid line in the middle. <a href="https://isatimur.github.io/zine-md/#fold">How to fold</a>.</p>`;
  }
  const sheets = doc.pages.length / 4;
  return `<p class="howto"><b>Print on ${sheets} ${paper.label} sheets, double-sided, flip on the short edge.</b> Margins: none. Background graphics: on. Scale: 100%. Stack the sheets in order with sheet 1 outside, fold them in half together, and staple twice on the fold.</p>`;
}

function htmlPage({ doc, themes, paper, size, body, webfonts }) {
  const lang = doc.lang || 'en';
  const pageRule = size ? `@page{size:${mm(size.w)} ${mm(size.h)};margin:0}\n:root{--page-w:${mm(size.w)};--page-h:${mm(size.h)}}` : '';
  return `<!doctype html>
<html lang="${esc(lang)}" dir="${langDir(lang)}" data-fit="pending">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(doc.title)}</title>
${webfonts ? fontLink(themes) : ''}
<style>
${pageRule}
${BASE_CSS}
${themes.map((t) => t.css).join('\n')}
</style>
</head>
<body>
${body}
<script>${FIT_SCRIPT}</script>
</body>
</html>
`;
}

/** Which view a render gets: the option, then the document's layout, then the default for its page count. */
export function pickView(doc, view) {
  const v = view || doc.layout || defaultLayout(doc.pages.length);
  if (!VIEWS.includes(v)) throw new Error(`unknown layout "${v}"; use one of: ${VIEWS.join(', ')}`);
  if (v === 'mini' && doc.pages.length !== 8) throw new Error(`the mini layout folds exactly 8 pages; this zine has ${doc.pages.length}. Use --layout booklet.`);
  return v;
}

/** Render a zine. Options override the document's theme, paper and layout. */
export function renderZine(doc, { theme, paper, layout, webfonts = true } = {}) {
  const t = pickTheme(theme || doc.theme || DEFAULT_THEME);
  const p = pickPaper(paper || doc.paper || DEFAULT_PAPER);
  const view = pickView(doc, layout);
  const rtl = langDir(doc.lang) === 'rtl';
  let body;
  if (view === 'mini') body = `${howto(view, p, doc)}<div class="zine theme-${t.id}">${miniSheet(doc, p, rtl)}</div>`;
  else if (view === 'booklet') body = `${howto(view, p, doc)}<div class="zine theme-${t.id}">${bookletSides(doc, p, rtl)}</div>`;
  else body = `<div class="zine theme-${t.id}">${readingView(doc, p)}</div>`;
  const size = view === 'reading' ? null : { w: p.w, h: p.h };
  return htmlPage({ doc, themes: [t], paper: p, size, body, webfonts });
}

/** The cover and first spread in several themes side by side, for the user to pick one. */
export function renderPreview(doc, { themes = THEME_IDS.slice(0, 3), paper, webfonts = true } = {}) {
  const list = themes.map(pickTheme);
  const p = pickPaper(paper || doc.paper || DEFAULT_PAPER);
  const { pw, ph } = pageUnits(doc, p);
  const figures = list
    .map((t) => `<figure class="preview zine theme-${t.id}" style="--pw:${pw};--ph:${ph};--u:${Math.round((200 / pw) * 1000) / 1000}px">${spreadHtml(doc, [1])}${spreadHtml(doc, [2, 3])}<figcaption>${esc(t.id)} <span>· ${esc(t.label)}</span></figcaption></figure>`)
    .join('\n');
  const body = `<p class="howto"><b dir="auto">${esc(doc.title)}</b>: the cover and pages 2–3 in ${list.length} theme${list.length === 1 ? '' : 's'}. Pick one.</p><div class="preview-row">${figures}</div>`;
  return htmlPage({ doc, themes: list, paper: p, size: null, body, webfonts });
}
