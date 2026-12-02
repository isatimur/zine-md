// Field notes: a naturalist's notebook. Graph paper, handwritten headings,
// a humanist serif for notes, specimen labels, checkboxes, taped photos,
// and a kraft-card cover with a paper label.

const INK = '#22301e';
const PAPER = '#f4f6ee';
const GRID = 'rgba(86,128,104,.2)';
const MOSS = '#4c7a3a';
const OCHRE = '#d29a26';
const KRAFT = '#c9ad83';

export default {
  id: 'field',
  label: 'Field notes',
  mood: 'Naturalist notebook: graph paper, handwritten headings, specimen labels, a kraft cover.',
  fonts: ['Caveat:wght@500..700', 'Alegreya:ital,wght@0,400;0,500;1,400', 'Alegreya+Sans+SC:wght@500;700'],
  css: `
.theme-field .pg{--c-ink:${INK};--c-paper:${PAPER};--c-accent:${MOSS};--c-second:${OCHRE};--c-on-accent:#fff;
  background-color:${PAPER};color:${INK};font-family:Alegreya,"Iowan Old Style",Georgia,"Noto Naskh Arabic","Noto Serif JP",serif;font-size:calc(var(--u)*3.3*var(--scale,1));line-height:1.38;
  background-image:linear-gradient(${GRID} calc(var(--u)*.16),transparent calc(var(--u)*.16)),linear-gradient(90deg,${GRID} calc(var(--u)*.16),transparent calc(var(--u)*.16));background-size:calc(var(--u)*4) calc(var(--u)*4);background-position:calc(var(--u)*-.1) calc(var(--u)*-.1);
  padding:calc(var(--u)*7) calc(var(--u)*6.4) calc(var(--u)*9)}
.theme-field .pg-inside::before{content:"";position:absolute;top:0;bottom:0;inset-inline-start:calc(var(--u)*3.6);width:calc(var(--u)*.3);background:rgba(210,154,38,.55)}
.theme-field .pg-cover,.theme-field .pg-back{background-color:${KRAFT};background-image:radial-gradient(rgba(90,60,20,.18) calc(var(--u)*.15),transparent calc(var(--u)*.3)),radial-gradient(rgba(255,255,255,.18) calc(var(--u)*.12),transparent calc(var(--u)*.25));background-size:calc(var(--u)*2.3) calc(var(--u)*2.9),calc(var(--u)*3.1) calc(var(--u)*2.1);background-position:0 0,calc(var(--u)*1.1) calc(var(--u)*.7)}
.theme-field .pg-cover::after,.theme-field .pg-back::after{content:"";position:absolute;left:0;right:0;bottom:calc(var(--u)*6);height:calc(var(--u)*1.6);background:${MOSS};opacity:.9}
.theme-field .pg-invert{background-color:${INK};color:${PAPER};--c-ink:${PAPER};--c-paper:${INK};background-image:linear-gradient(rgba(244,246,238,.08) calc(var(--u)*.16),transparent calc(var(--u)*.16)),linear-gradient(90deg,rgba(244,246,238,.08) calc(var(--u)*.16),transparent calc(var(--u)*.16))}
.theme-field .pg-mast{font-family:"Alegreya Sans SC",Arial,sans-serif;font-weight:700;font-size:.8em;letter-spacing:.12em;color:${INK}}
.theme-field .pg-mast span{border:calc(var(--u)*.3) solid ${INK};padding:.15em .5em;border-radius:calc(var(--u)*.6)}
.theme-field .b-heading{font-family:Caveat,"Bradley Hand","Segoe Print",cursive;font-weight:700;line-height:.98;color:${MOSS}}
.theme-field .b-h1{font-size:3.3em;color:${INK};background:${PAPER};padding:.28em .4em .32em;border-radius:calc(var(--u)*1);box-shadow:inset 0 0 0 calc(var(--u)*.35) ${INK},inset 0 0 0 calc(var(--u)*1.2) ${PAPER},inset 0 0 0 calc(var(--u)*1.45) ${MOSS},0 calc(var(--u)*.6) calc(var(--u)*1.2) rgba(40,30,10,.25);transform:rotate(-1.5deg);text-align:center}
.theme-field .b-h2{font-size:1.95em;text-decoration:underline wavy ${OCHRE};text-decoration-thickness:calc(var(--u)*.3);text-underline-offset:.16em}
.theme-field .pg-invert .b-heading{color:#b9d79e}
.theme-field .b-text p+p{margin-top:.55em}
.theme-field .b-list li{padding-inline-start:1.5em}
.theme-field .b-list:not(.b-ordered) li::before{content:"";top:.22em;width:.82em;height:.82em;border:calc(var(--u)*.3) solid currentColor;border-radius:calc(var(--u)*.3)}
.theme-field .b-ordered li::before{content:counter(n) ".";font-family:Caveat,cursive;font-weight:700;font-size:1.25em;line-height:1;color:${MOSS}}
.theme-field .b-quote{background:#fffdf5;color:${INK};border:calc(var(--u)*.3) solid ${INK};border-radius:calc(var(--u)*1.2);padding:.7em .8em .6em 2.2em;box-shadow:calc(var(--u)*.5) calc(var(--u)*.6) 0 rgba(34,48,30,.18)}
.theme-field .b-quote::before{content:"";position:absolute;inset-inline-start:.75em;top:50%;width:.7em;height:.7em;margin-top:-.35em;border-radius:50%;border:calc(var(--u)*.3) solid ${INK};background:${PAPER}}
.theme-field .b-quote blockquote{font-style:italic;line-height:1.32}
.theme-field .b-quote figcaption{margin-top:.4em;padding-top:.35em;border-top:calc(var(--u)*.2) dashed ${INK};font-family:"Alegreya Sans SC",Arial,sans-serif;font-weight:500;font-size:.8em;letter-spacing:.08em}
.theme-field .b-image{--tilt-default:1.2deg}
.theme-field .b-frame{background:#fff;padding:calc(var(--u)*1.2) calc(var(--u)*1.2) calc(var(--u)*1.2);box-shadow:0 calc(var(--u)*.5) calc(var(--u)*1.2) rgba(34,48,30,.28)}
.theme-field .b-frame::before,.theme-field .b-frame::after{content:"";position:absolute;z-index:1;width:calc(var(--u)*9);height:calc(var(--u)*3);background:rgba(232,220,170,.82);top:calc(var(--u)*-.6)}
.theme-field .b-frame::before{left:calc(var(--u)*-2.4);transform:rotate(-38deg)}
.theme-field .b-frame::after{right:calc(var(--u)*-2.4);transform:rotate(38deg)}
.theme-field .b-image figcaption{font-family:Caveat,cursive;font-weight:600;font-size:1.25em;line-height:1;text-align:center;color:${MOSS}}
.theme-field .b-shape-text{font-family:Caveat,cursive;font-weight:700;font-size:1.5em}
.theme-field .pg-folio{font-family:Caveat,cursive;font-weight:700;font-size:calc(var(--u)*3.6);color:${MOSS};bottom:calc(var(--u)*2.6)}
.theme-field .pg-invert .pg-folio{color:#b9d79e}
`,
};
