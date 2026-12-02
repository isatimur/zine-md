// Prove the print layout: render every example in every theme on every paper,
// print each to PDF in Chromium, and require the right page count with text that fits.
//   mini     8 pages on one sheet: 1 PDF page
//   booklet  4 pages per sheet, both sides: pages / 2 PDF pages
// It also saves a screenshot of each printed sheet (print media) next to the PDFs,
// so you can check the imposition by eye: top row upside down, cover bottom right.
// Run: npm run print-check [-- outDir]   (needs Playwright, see load-playwright.mjs)
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPlaywright, openZine, countPdfPages } from './load-playwright.mjs';
import { renderZine, pickView } from '../skills/zine-md/scripts/lib/render.mjs';
import { validate } from '../skills/zine-md/scripts/lib/validate.mjs';
import { PAPERS, PAPER_IDS } from '../skills/zine-md/scripts/lib/papers.mjs';
import { THEME_IDS } from '../skills/zine-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = process.argv[2] || path.join(root, '.cache', 'print-check');
mkdirSync(outDir, { recursive: true });

// Below this the fit script has shrunk the text too far to read.
const MIN_SCALE = 0.7;
const expectedPages = (layout, count) => (layout === 'mini' ? 1 : count / 2);

const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
if (!examples.length) throw new Error('no examples/*.json to check');

const { chromium } = loadPlaywright();
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
let failures = 0;
let total = 0;
for (const file of examples) {
  const doc = JSON.parse(readFileSync(path.join(root, 'examples', file), 'utf8'));
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  const layout = pickView(doc);
  for (const theme of THEME_IDS) {
    for (const paper of PAPER_IDS) {
      const name = `${path.basename(file, '.json')}-${theme}-${paper}`;
      const html = path.join(outDir, `${name}.html`);
      writeFileSync(html, renderZine(doc, { theme, paper, layout }));
      await openZine(page, html);
      await page.emulateMedia({ media: 'print' });
      await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
      const fit = await page.evaluate(() => ({
        fit: document.documentElement.dataset.fit,
        scale: Math.min(...[...document.querySelectorAll('.pg')].map((p) => Number(p.dataset.scale || 0))),
        sheet: (() => {
          const r = document.querySelector('.sheet').getBoundingClientRect();
          return { w: r.width, h: r.height };
        })(),
      }));
      if (layout === 'mini') await (await page.$('.sheet')).screenshot({ path: path.join(outDir, `${name}.png`) });
      const pdf = await page.pdf({ path: path.join(outDir, `${name}.pdf`), preferCSSPageSize: true, printBackground: true });
      await page.emulateMedia({ media: 'screen' });
      const pages = countPdfPages(pdf);
      const want = expectedPages(layout, doc.pages.length);
      // The sheet is exactly the paper size: 1 mm = 96 / 25.4 CSS px.
      const p = PAPERS[paper];
      const sized = Math.abs(fit.sheet.w - (p.w * 96) / 25.4) < 1 && Math.abs(fit.sheet.h - (p.h * 96) / 25.4) < 1;
      const ok = pages === want && fit.fit === 'ok' && fit.scale >= MIN_SCALE && sized;
      total++;
      if (!ok) failures++;
      console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${layout}, ${pages}/${want} page${want === 1 ? '' : 's'}, fit=${fit.fit}, min scale=${fit.scale}${sized ? '' : ', sheet size wrong'}`);
    }
  }
}
await browser.close();
console.log(failures ? `${failures} of ${total} layouts failed` : `all ${total} layouts print to the expected page count at a readable size (PDFs and sheet shots in ${path.relative(root, outDir) || outDir})`);
process.exit(failures ? 1 : 0);
