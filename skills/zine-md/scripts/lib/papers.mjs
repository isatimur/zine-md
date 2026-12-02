// Sheet sizes in millimetres, landscape: the zine prints across the long edge.
// A quarter of an A4 sheet has the same shape as half of it (A7 and A5 are both
// 1 : 1.414), and the same holds for US Letter, so one page design fits both layouts.

export const PAPERS = {
  a4: { w: 297, h: 210, label: 'A4' },
  letter: { w: 279.4, h: 215.9, label: 'US Letter' },
};
export const PAPER_IDS = Object.keys(PAPERS);
export const DEFAULT_PAPER = 'a4';
