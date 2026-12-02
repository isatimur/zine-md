// Imposition: which page goes where on the printed sheet.
// Pure functions, no HTML, so the tests can check the order on its own.

export const LAYOUTS = ['mini', 'booklet'];

/**
 * The classic one-sheet mini zine: 8 pages, 4 columns by 2 rows, one landscape sheet.
 *
 *   +-----+-----+-----+-----+
 *   |  5  |  4  |  3  |  2  |   top row printed upside down
 *   +-----+=====+=====+-----+   ===== the cut, along the middle fold
 *   |  6  |  7  |  8  |  1  |   8 is the back cover, 1 the front cover
 *   +-----+-----+-----+-----+
 *
 * Fold the sheet long edge to long edge with the print outside; the top row
 * lands behind the bottom row the right way up. Push the ends together and the
 * cut opens into a book that reads 1 to 8.
 * A right-to-left zine binds on the right, so the whole sheet is mirrored.
 * Returns 8 slots in reading order of the sheet (top row, then bottom row, left to right).
 */
export function miniSlots({ rtl = false } = {}) {
  const rows = [
    { row: 0, rotate: 180, pages: [5, 4, 3, 2] },
    { row: 1, rotate: 0, pages: [6, 7, 8, 1] },
  ];
  const slots = [];
  for (const r of rows) {
    const pages = rtl ? [...r.pages].reverse() : r.pages;
    pages.forEach((page, col) => slots.push({ page, row: r.row, col, rotate: r.rotate }));
  }
  return slots;
}

/**
 * A saddle-stitched booklet: sheets folded once and nested, stapled on the fold.
 * Each sheet carries 4 pages, 2 on each side. For 16 pages:
 *
 *   sheet 1  front 16 | 1    back  2 | 15     (outermost)
 *   sheet 2  front 14 | 3    back  4 | 13
 *   sheet 3  front 12 | 5    back  6 | 11
 *   sheet 4  front 10 | 7    back  8 | 9      (centre spread)
 *
 * Print double-sided, flip on the short edge. No creep shift: pages keep the same
 * position on every sheet, and the margins absorb the paper thickness of 4 sheets.
 * A right-to-left zine mirrors each side.
 */
export function bookletSheets(count, { rtl = false } = {}) {
  if (!Number.isInteger(count) || count < 4 || count % 4) {
    throw new Error(`a booklet needs a page count that is a multiple of 4; got ${count}`);
  }
  const sheets = [];
  for (let s = 0; s < count / 4; s++) {
    const front = [count - 2 * s, 2 * s + 1];
    const back = [2 * s + 2, count - 2 * s - 1];
    sheets.push({ sheet: s + 1, front: rtl ? front.reverse() : front, back: rtl ? back.reverse() : back });
  }
  return sheets;
}

/** Reading order as spreads: the cover alone, then pairs, then the back alone. */
export function readingSpreads(count) {
  const spreads = [[1]];
  for (let p = 2; p < count; p += 2) spreads.push([p, p + 1]);
  spreads.push([count]);
  return spreads;
}

/** The layout a document gets when none is named: mini for 8 pages, booklet for 16. */
export function defaultLayout(count) {
  return count === 8 ? 'mini' : 'booklet';
}
