// Build the website assets from the real engine. Never hand-draw a sample.
//   site/examples/<example>-<theme>.html   every example in every theme, print layout
//   site/examples/<example>-reading.html   every example as a reading view, in its own theme
//   site/shots/<theme>.jpg                  one printed mini-zine sheet per theme
//   site/shots/cover-<example>.jpg          the cover of every example
//   site/shots/booklet.jpg                  the first printed side of the 16-page booklet
//   site/sitemap.xml                        the home page plus every example page
// Run: npm run site            (shots need Playwright; skip them with --no-shots)
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderZine, pickView } from '../skills/zine-md/scripts/lib/render.mjs';
import { validate } from '../skills/zine-md/scripts/lib/validate.mjs';
import { THEME_IDS } from '../skills/zine-md/scripts/themes/index.mjs';

const SITE_URL = 'https://isatimur.github.io/zine-md/';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'site');
const exDir = path.join(site, 'examples');
const shotDir = path.join(site, 'shots');
rmSync(exDir, { recursive: true, force: true });
rmSync(shotDir, { recursive: true, force: true });
for (const d of [exDir, shotDir]) mkdirSync(d, { recursive: true });

// The 8-page example each theme's sheet shot uses. A theme whose own example is
// a 16-page booklet borrows another zine, so every theme shows the folded sheet.
const SHEET_FOR = { punk: 'pond-detectives', riso: 'mapa-do-bairro', comic: 'moth-static', chapbook: 'small-hours', field: 'pond-detectives' };

const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
const docs = {};
const pages = [];
for (const file of examples) {
  const name = path.basename(file, '.json');
  const doc = JSON.parse(readFileSync(path.join(root, 'examples', file), 'utf8'));
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  docs[name] = doc;
  for (const theme of THEME_IDS) {
    const out = path.join(exDir, `${name}-${theme}.html`);
    writeFileSync(out, renderZine(doc, { theme }));
    pages.push({ out, name, theme, layout: pickView(doc) });
  }
  const reading = path.join(exDir, `${name}-reading.html`);
  writeFileSync(reading, renderZine(doc, { layout: 'reading' }));
  pages.push({ out: reading, name, theme: doc.theme, layout: 'reading' });
}
console.log(`rendered ${pages.length} pages into site/examples/`);

const today = new Date().toISOString().slice(0, 10);
const urls = [`  <url><loc>${SITE_URL}</loc><lastmod>${today}</lastmod></url>`]
  .concat(pages.map((p) => `  <url><loc>${SITE_URL}examples/${path.basename(p.out)}</loc></url>`));
writeFileSync(
  path.join(site, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
);
console.log(`wrote site/sitemap.xml: ${urls.length} URLs`);

if (!process.argv.includes('--no-shots')) {
  const { loadPlaywright, openZine } = await import('./load-playwright.mjs');
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1300, height: 1000 }, deviceScaleFactor: 1.6 });
  const shoot = async (file, selector, target) => {
    await openZine(page, file);
    // Print media: no screen shadow, the sheet exactly as the printer gets it.
    await page.emulateMedia({ media: selector === '.sheet' ? 'print' : 'screen' });
    await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
    const fit = await page.evaluate(() => document.documentElement.dataset.fit);
    if (fit !== 'ok') throw new Error(`${file}: the text does not fit the page`);
    await (await page.$(selector)).screenshot({ path: path.join(shotDir, target), type: 'jpeg', quality: 84 });
    await page.emulateMedia({ media: 'screen' });
    console.log(`shot site/shots/${target}`);
  };
  for (const theme of THEME_IDS) await shoot(path.join(exDir, `${SHEET_FOR[theme]}-${theme}.html`), '.sheet', `${theme}.jpg`);
  for (const name of Object.keys(docs)) await shoot(path.join(exDir, `${name}-reading.html`), '.rv-page', `cover-${name}.jpg`);
  const booklet = Object.keys(docs).find((n) => docs[n].pages.length === 16);
  if (booklet) await shoot(path.join(exDir, `${booklet}-${docs[booklet].theme}.html`), '.sheet[data-side="back"]', 'booklet.jpg');
  await browser.close();
}
