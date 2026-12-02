#!/usr/bin/env node
// zine-md engine. Zero runtime dependencies. Node 20 or newer.
// The engine lives inside the skill folder, so a skill installed on its own
// (skills.sh or the plugin) carries the whole CLI.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate } from './lib/validate.mjs';
import { renderZine, renderPreview, pickView, VIEWS } from './lib/render.mjs';
import { miniSlots, bookletSheets } from './lib/impose.mjs';
import { PAPERS, PAPER_IDS, DEFAULT_PAPER } from './lib/papers.mjs';
import { langDir } from './lib/text.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from './themes/index.mjs';

export const VERSION = '0.1.0';

const HELP = `zine-md ${VERSION}: eight pages of anything, printed on one sheet, folded into a zine

Usage:
  zine-md validate <zine.json>
  zine-md render   <zine.json> [--theme <id>] [--paper a4|letter] [--layout mini|booklet|reading] [--out zine.html]
  zine-md preview  <zine.json> [--themes a,b,c] [--paper a4|letter] [--out previews.html]
  zine-md order    <zine.json> [--layout mini|booklet]   print where each page sits on the sheet
  zine-md pdf      <zine.html> [--out zine.pdf]           (needs Playwright)
  zine-md themes [--json]
  zine-md help | --version

Layouts:
  mini      8 pages on one sheet: fold, make one cut, done (default for 8 pages)
  booklet   4 pages per sheet, both sides, stapled on the fold (default for 16 pages)
  reading   the pages in order, as spreads, for the screen
Themes: ${THEME_IDS.join(', ')} (default ${DEFAULT_THEME}; preview shows the first 3 unless --themes)
Paper:  ${PAPER_IDS.join(', ')} (default ${DEFAULT_PAPER})
Options:
  --no-webfonts   Do not link Google Fonts; use local fonts only.

Exit codes: 0 ok, 1 invalid input or failed command, 2 usage error.
`;

const FLAGS = new Set(['help', 'version', 'no-webfonts', 'json']);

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
      else if (!FLAGS.has(key) && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--')) out[key] = argv[++i];
      else out[key] = true;
    } else out._.push(a);
  }
  return out;
}

class UsageError extends Error {}

function readDoc(file) {
  if (!file) throw new UsageError('Missing the zine JSON file.');
  let text;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch (e) {
    throw new Error(`cannot read ${file}: ${e.code === 'ENOENT' ? 'no such file' : e.message}`);
  }
  try {
    return JSON.parse(text.charCodeAt(0) === 0xfeff ? text.slice(1) : text);
  } catch (e) {
    throw new Error(`${file} is not valid JSON: ${e.message}`);
  }
}

/** Validate and print warnings; throw with every error listed. */
function checked(file) {
  const doc = readDoc(file);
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

/** The output path next to the input: notes.json -> notes.html. */
const nextTo = (file, suffix) => path.join(path.dirname(file), path.basename(file).replace(/\.json$/i, '') + suffix);

function option(value, allowed, name) {
  if (value === undefined) return undefined;
  if (value === true || !allowed.includes(value)) throw new UsageError(`--${name} needs one of: ${allowed.join(', ')}`);
  return value;
}

/** A text map of the imposition, so the user can check the sheet before printing. */
export function orderText(doc, layout) {
  const rtl = langDir(doc.lang) === 'rtl';
  if (layout === 'mini') {
    const slots = miniSlots({ rtl });
    const cell = (s) => ` ${String(s.page).padStart(2)}${s.rotate ? '↻' : ' '} `;
    const row = (r) => `|${slots.filter((s) => s.row === r).map(cell).join('|')}|`;
    return [
      'Mini zine: one landscape sheet, 4 x 2 pages. ↻ = printed upside down.',
      '+-----+-----+-----+-----+',
      row(0),
      '+-----+=====+=====+-----+   ===== cut here, nowhere else',
      row(1),
      '+-----+-----+-----+-----+',
      `Page 1 is the front cover, page 8 the back.${rtl ? ' Right-to-left: the sheet is mirrored.' : ''}`,
      '',
    ].join('\n');
  }
  const sheets = bookletSheets(doc.pages.length, { rtl });
  return [
    `Booklet: ${sheets.length} sheets, printed on both sides (flip on the short edge), nested and stapled.`,
    ...sheets.map((s) => `sheet ${s.sheet}  front ${String(s.front[0]).padStart(2)} | ${String(s.front[1]).padEnd(2)}   back ${String(s.back[0]).padStart(2)} | ${s.back[1]}`),
    'Sheet 1 goes outside. No creep shift: the margins absorb the fold.',
    '',
  ].join('\n');
}

export async function run(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  const [cmd, file] = args._;
  if (args.version || cmd === 'version') return void process.stdout.write(`${VERSION}\n`);
  if (!cmd || args.help || cmd === 'help') return void process.stdout.write(HELP);
  const webfonts = !args['no-webfonts'];
  switch (cmd) {
    case 'validate': {
      checked(file);
      process.stdout.write(`ok: ${file} is valid\n`);
      return;
    }
    case 'render': {
      const doc = checked(file);
      const theme = option(args.theme, THEME_IDS, 'theme') || doc.theme || DEFAULT_THEME;
      const paper = option(args.paper, PAPER_IDS, 'paper') || doc.paper || DEFAULT_PAPER;
      const layout = pickView(doc, option(args.layout, VIEWS, 'layout'));
      const out = typeof args.out === 'string' ? args.out : nextTo(file, layout === 'reading' ? '-reading.html' : '.html');
      write(out, renderZine(doc, { theme, paper, layout, webfonts }));
      const sheets = layout === 'mini' ? '1 sheet' : layout === 'booklet' ? `${doc.pages.length / 4} sheets, double-sided` : 'screen';
      process.stdout.write(`wrote ${out}: ${layout} layout, theme ${theme}, paper ${PAPERS[paper].label} (${sheets})\n`);
      return;
    }
    case 'order': {
      const doc = checked(file);
      const layout = pickView(doc, option(args.layout, ['mini', 'booklet'], 'layout'));
      process.stdout.write(orderText(doc, layout === 'reading' ? 'booklet' : layout));
      return;
    }
    case 'preview': {
      const doc = checked(file);
      const themes = typeof args.themes === 'string' ? args.themes.split(',').map((s) => s.trim()).filter(Boolean) : THEME_IDS.slice(0, 3);
      for (const t of themes) option(t, THEME_IDS, 'themes');
      const paper = option(args.paper, PAPER_IDS, 'paper');
      const out = typeof args.out === 'string' ? args.out : nextTo(file, '-previews.html');
      write(out, renderPreview(doc, { themes, paper, webfonts }));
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
        const list = THEME_IDS.map((id) => ({ id, label: THEMES[id].label, mood: THEMES[id].mood }));
        process.stdout.write(JSON.stringify(list, null, 2) + '\n');
      } else {
        for (const id of THEME_IDS) process.stdout.write(`${id.padEnd(10)} ${THEMES[id].label}: ${THEMES[id].mood}\n`);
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
