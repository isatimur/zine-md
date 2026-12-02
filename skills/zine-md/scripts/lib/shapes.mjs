// Ready-made SVG shapes for zine pages: no drawing, just pick a name.
// Every shape sits in a 100 x 100 box and takes its colours from the theme
// (fill: currentColor). No user text ever goes inside the SVG markup.

const r2 = (n) => Math.round(n * 100) / 100;

/** Points of a star or burst: `points` tips, alternating outer and inner radius. */
function star(points, outer, inner, turn = -90) {
  const pts = [];
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 ? inner : outer;
    const a = ((turn + (i * 180) / points) * Math.PI) / 180;
    pts.push(`${r2(50 + r * Math.cos(a))},${r2(50 + r * Math.sin(a))}`);
  }
  return `<polygon points="${pts.join(' ')}"/>`;
}

function spokes(n, r0, r1, width) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n;
    out.push(`<line x1="${r2(50 + r0 * Math.cos(a))}" y1="${r2(50 + r0 * Math.sin(a))}" x2="${r2(50 + r1 * Math.cos(a))}" y2="${r2(50 + r1 * Math.sin(a))}" stroke="currentColor" stroke-width="${width}" stroke-linecap="round"/>`);
  }
  return out.join('');
}

function petals(n, dist, r) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n - Math.PI / 2;
    out.push(`<circle cx="${r2(50 + dist * Math.cos(a))}" cy="${r2(50 + dist * Math.sin(a))}" r="${r}"/>`);
  }
  return out.join('');
}

export const SHAPES = {
  circle: '<circle cx="50" cy="50" r="47"/>',
  star: star(5, 48, 20),
  burst: star(18, 49, 37, -90),
  arrow: '<path d="M4 38h58V16l34 34-34 34V62H4z"/>',
  heart: '<path d="M50 90C22 68 4 52 4 31 4 16 15 6 28 6c10 0 17 6 22 14C55 12 62 6 72 6c13 0 24 10 24 25 0 21-18 37-46 59z"/>',
  sun: `<circle cx="50" cy="50" r="22"/>${spokes(12, 31, 46, 6)}`,
  moon: '<path d="M62 6a44 44 0 1 0 32 66A36 36 0 0 1 62 6z"/>',
  bolt: '<path d="M58 2 14 58h28l-8 40 46-58H52z"/>',
  drop: '<path d="M50 4C38 26 18 44 18 64a32 32 0 0 0 64 0C82 44 62 26 50 4z"/>',
  leaf: '<path d="M8 92C8 40 40 8 94 6c0 52-30 86-80 86z"/><path d="M16 84 66 34" fill="none" stroke="var(--shape-vein,#fff)" stroke-width="3" stroke-linecap="round"/>',
  flower: `${petals(6, 26, 20)}<circle cx="50" cy="50" r="16" fill="var(--shape-vein,#fff)"/>`,
  wave: '<path d="M2 50c12-20 24-20 32 0s20 20 32 0 20-20 32 0" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round"/><path d="M2 76c12-20 24-20 32 0s20 20 32 0 20-20 32 0" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round"/><path d="M2 24c12-20 24-20 32 0s20 20 32 0 20-20 32 0" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round"/>',
  wheel: `<circle cx="50" cy="50" r="43" fill="none" stroke="currentColor" stroke-width="8"/><circle cx="50" cy="50" r="7"/>${spokes(16, 7, 40, 1.6)}`,
  pin: '<path d="M50 96S16 60 16 36a34 34 0 0 1 68 0c0 24-34 60-34 60z"/><circle cx="50" cy="36" r="12" fill="var(--shape-vein,#fff)"/>',
  note: '<path d="M38 12 88 2v62a14 12 0 1 1-8-11V24L46 31v43a14 12 0 1 1-8-11z"/>',
  eye: '<path d="M2 50C22 20 78 20 98 50 78 80 22 80 2 50z"/><circle cx="50" cy="50" r="18" fill="var(--shape-vein,#fff)"/><circle cx="50" cy="50" r="9"/>',
  scissors: '<circle cx="22" cy="26" r="14" fill="none" stroke="currentColor" stroke-width="7"/><circle cx="22" cy="74" r="14" fill="none" stroke="currentColor" stroke-width="7"/><path d="M33 34 96 74M33 66 96 26" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>',
  spiral: '<path d="M50 50c0-4 6-4 6 0 0 8-12 8-12 0 0-12 18-12 18 0 0 16-24 16-24 0 0-20 30-20 30 0 0 24-36 24-36 0 0-28 42-28 42 0" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>',
};
export const SHAPE_IDS = Object.keys(SHAPES);
export const SHAPE_SIZES = ['s', 'm', 'l'];
export const SHAPE_COLORS = ['accent', 'ink', 'second'];
