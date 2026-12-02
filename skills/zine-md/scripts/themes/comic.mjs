// Comic panels: every block sits in an inked panel with white gutters.
// Headings are caption boxes, quotes are speech balloons, the cover is a
// sunburst with a shouting title, and Ben-Day dots fill the gaps.

const INK = '#141414';
const PAPER = '#fffef9';
const RED = '#e8352a';
const YELLOW = '#ffd43b';
const BLUE = '#2f6fe0';
const DOTS = (c) => `radial-gradient(circle, ${c} 0 30%, transparent 33%)`;

export default {
  id: 'comic',
  label: 'Comic panels',
  mood: 'Comic book: inked panels, caption boxes, speech balloons, Ben-Day dots, a sunburst cover.',
  fonts: ['Bangers', 'Comic+Neue:ital,wght@0,400;0,700;1,700'],
  css: `
.theme-comic .pg{--c-ink:${INK};--c-paper:${PAPER};--c-accent:${RED};--c-second:${BLUE};--c-on-accent:#fff;--b:calc(var(--u)*.7);
  background:${PAPER};color:${INK};font-family:"Comic Neue","Comic Sans MS","Noto Sans Arabic","Noto Sans JP",sans-serif;font-weight:700;padding:calc(var(--u)*4.6) calc(var(--u)*4.6) calc(var(--u)*8)}
.theme-comic .pg::before{content:"";position:absolute;inset:0;background-image:${DOTS('rgba(47,111,224,.16)')};background-size:calc(var(--u)*1.8) calc(var(--u)*1.8)}
.theme-comic .pg-body{gap:calc(var(--u)*2.4)}
.theme-comic .pg-cover,.theme-comic .pg-back{background:repeating-conic-gradient(from 0deg at 50% 46%,${YELLOW} 0 7.5deg,#ffe57a 7.5deg 15deg)}
.theme-comic .pg-cover::before,.theme-comic .pg-back::before{background-image:${DOTS('rgba(232,53,42,.35)')};background-size:calc(var(--u)*2) calc(var(--u)*2);-webkit-mask-image:radial-gradient(circle at 50% 46%,transparent 0 30%,#000 75%);mask-image:radial-gradient(circle at 50% 46%,transparent 0 30%,#000 75%)}
.theme-comic .pg-invert{background:${INK};color:${PAPER};--c-paper:${INK};--c-ink:${PAPER}}
.theme-comic .pg-invert::before{background-image:${DOTS('rgba(255,212,59,.22)')}}
.theme-comic .pg-mast{font-family:Bangers,Impact,sans-serif;font-weight:400;font-size:1.05em;letter-spacing:.06em}
.theme-comic .pg-mast span{background:${INK};color:${YELLOW};padding:.2em .55em .1em;border:var(--b) solid ${INK};transform:skew(-6deg)}
.theme-comic .pg-mast span+span{background:#fff;color:${INK}}
.theme-comic .b-heading{font-family:Bangers,Impact,"Arial Narrow",sans-serif;font-weight:400;letter-spacing:.04em;line-height:1}
.theme-comic .b-h1{font-size:3.5em;color:#fff;-webkit-text-stroke:calc(var(--u)*.55) ${INK};paint-order:stroke fill;text-shadow:calc(var(--u)*1) calc(var(--u)*1.1) 0 ${RED},calc(var(--u)*1.5) calc(var(--u)*1.7) 0 ${INK};transform:rotate(-3deg);text-align:center;line-height:.98;padding:.1em 0}
.theme-comic .b-h2{align-self:flex-start;font-size:1.55em;background:${YELLOW};color:${INK};border:var(--b) solid ${INK};padding:.18em .5em .08em;box-shadow:calc(var(--u)*.9) calc(var(--u)*.9) 0 ${INK}}
.theme-comic .b-text,.theme-comic .b-list{background:#fff;color:${INK};border:var(--b) solid ${INK};padding:.65em .75em;line-height:1.3}
.theme-comic .b-text p:first-child::first-letter{font-family:Bangers,Impact,sans-serif;font-weight:400;font-size:1.9em;line-height:.8;color:${RED};float:inline-start;margin:.05em .12em 0 0}
.theme-comic .b-list:not(.b-ordered) li::before{content:"★";color:${RED}}
.theme-comic .b-ordered li::before{content:counter(n);font-family:Bangers,Impact,sans-serif;font-weight:400;background:${BLUE};color:#fff;border-radius:50%;width:1.25em;height:1.25em;line-height:1.3;text-align:center;font-size:.92em}
.theme-comic .b-ordered li{padding-inline-start:1.75em}
.theme-comic .b-quote{align-self:stretch;background:#fff;color:${INK};border:var(--b) solid ${INK};border-radius:50% / 42%;padding:1.5em 2.1em;margin-bottom:calc(var(--u)*3.4);text-align:center}
.theme-comic .b-quote::after{content:"";position:absolute;bottom:calc(var(--u)*-2.4);left:22%;width:calc(var(--u)*4.6);height:calc(var(--u)*4.6);background:#fff;border-right:var(--b) solid ${INK};border-bottom:var(--b) solid ${INK};transform:skewY(-28deg) rotate(45deg)}.theme-comic .b-quote blockquote{font-size:1.12em;line-height:1.2;text-transform:uppercase}
.theme-comic .b-quote figcaption{position:absolute;bottom:calc(var(--u)*-4.4);left:calc(24% + var(--u)*9);font-family:Bangers,Impact,sans-serif;font-weight:400;font-size:1em;letter-spacing:.05em;color:${RED};line-height:1}
.theme-comic .pg-invert .b-quote figcaption{color:${YELLOW}}
.theme-comic .b-image{gap:0;border:var(--b) solid ${INK};background:#fff}
.theme-comic .b-frame img{filter:saturate(1.3) contrast(1.1)}
.theme-comic .b-image figcaption{background:${YELLOW};color:${INK};border-top:var(--b) solid ${INK};padding:.3em .6em;font-size:.82em;text-transform:uppercase}
.theme-comic .b-shape svg{filter:drop-shadow(calc(var(--u)*.7) calc(var(--u)*.7) 0 ${INK})}
.theme-comic .b-shape-text{font-family:Bangers,Impact,sans-serif;font-weight:400;font-size:1.45em;letter-spacing:.04em;transform:rotate(-6deg)}
.theme-comic .b-color-accent .b-shape-text{color:#fff;-webkit-text-stroke:calc(var(--u)*.3) ${INK};paint-order:stroke fill}
.theme-comic .pg-folio{font-family:Bangers,Impact,sans-serif;font-weight:400;font-size:calc(var(--u)*3);background:#fff;color:${INK};border:calc(var(--u)*.5) solid ${INK};padding:.18em .45em .05em}
`,
};
