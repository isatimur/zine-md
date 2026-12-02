// Quiet chapbook: a small book of poems. Old-style serif, wide margins,
// italic titles, small capitals, a single fleuron, and a lot of white paper.

const INK = '#24252b';
const PAPER = '#f8f8f5';
const BLUE = '#33476e';
const SAGE = '#7f907c';

export default {
  id: 'chapbook',
  label: 'Quiet chapbook',
  mood: 'Poetry chapbook: old-style serif, italic titles, small capitals, wide margins, one fleuron.',
  fonts: ['Cormorant+Garamond:ital,wght@0,400;0,500;1,400;1,500', 'EB+Garamond:ital,wght@0,400;0,500;1,400'],
  css: `
.theme-chapbook .pg{--c-ink:${INK};--c-paper:${PAPER};--c-accent:${BLUE};--c-second:${SAGE};--c-on-accent:${PAPER};
  background:${PAPER};color:${INK};font-family:"EB Garamond",Garamond,"Iowan Old Style",Georgia,"Noto Naskh Arabic","Noto Serif JP",serif;font-size:calc(var(--u)*3.4*var(--scale,1));line-height:1.42;
  font-variant-numeric:oldstyle-nums;padding:calc(var(--u)*11) calc(var(--u)*9.5) calc(var(--u)*11)}
.theme-chapbook .pg-body{gap:1em}
.theme-chapbook .pg-cover,.theme-chapbook .pg-back{text-align:center}
.theme-chapbook .pg-cover::before{content:"";position:absolute;inset:calc(var(--u)*4.5);border:calc(var(--u)*.18) solid ${BLUE};opacity:.55}
.theme-chapbook .pg-cover::after{content:"";position:absolute;inset:calc(var(--u)*5.6);border:calc(var(--u)*.1) solid ${BLUE};opacity:.4}
.theme-chapbook .pg-invert{background:${BLUE};color:${PAPER};--c-ink:${PAPER};--c-paper:${BLUE};--c-accent:${PAPER}}
.theme-chapbook .pg-invert::before{border-color:${PAPER}}
.theme-chapbook .pg-mast{order:99;margin-top:auto;justify-content:center;flex-direction:column;align-items:center;gap:.3em;font-variant:small-caps;letter-spacing:.14em;font-size:.88em;text-transform:lowercase}
.theme-chapbook .pg-mast span:first-child{font-style:italic;letter-spacing:.04em;text-transform:none;font-variant:normal}
.theme-chapbook .b-heading{font-family:"Cormorant Garamond",Garamond,Georgia,serif;font-weight:400;font-style:italic;line-height:1.08;color:${BLUE}}
.theme-chapbook .pg-invert .b-heading{color:${PAPER}}
.theme-chapbook .b-h1{font-size:2.7em;font-weight:400;letter-spacing:-.01em;text-align:center;padding-top:.6em}
.theme-chapbook .b-h1::after{content:"❦";display:block;font-style:normal;font-size:.36em;margin-top:.7em;color:${SAGE}}
.theme-chapbook .b-h2{font-size:1.42em}
.theme-chapbook .b-h2::after{content:"";display:block;width:2.2em;height:calc(var(--u)*.18);background:currentColor;margin-top:.45em;opacity:.6}
.theme-chapbook .pg-align-center .b-h2::after,.theme-chapbook .pg-cover .b-h2::after,.theme-chapbook .pg-back .b-h2::after{margin-inline:auto}
.theme-chapbook .pg-align-center .b-h2{text-align:center}
.theme-chapbook .b-text p+p{margin-top:.9em}
.theme-chapbook .b-text p:first-child::first-line{font-variant:small-caps;letter-spacing:.06em}
.theme-chapbook .pg-cover .b-text p:first-child::first-line,.theme-chapbook .pg-back .b-text p:first-child::first-line{font-variant:normal;letter-spacing:0}
.theme-chapbook .b-list li{padding-inline-start:1.1em}
.theme-chapbook .b-list:not(.b-ordered) li::before{content:"·";color:${SAGE};font-weight:500}
.theme-chapbook .b-ordered li::before{content:counter(n,lower-roman) ".";font-style:italic;color:${SAGE}}
.theme-chapbook .b-ordered li{padding-inline-start:1.8em}
.theme-chapbook .b-quote{padding-inline:1.1em;font-style:italic}
.theme-chapbook .b-quote blockquote{font-size:1.04em;line-height:1.45}
.theme-chapbook .b-quote figcaption{margin-top:.55em;font-style:normal;font-variant:small-caps;letter-spacing:.12em;font-size:.86em;text-transform:lowercase;text-align:end}
.theme-chapbook .b-quote figcaption::before{content:"— "}
.theme-chapbook .b-frame{padding:calc(var(--u)*1.2);background:#fff;box-shadow:0 0 0 calc(var(--u)*.15) rgba(36,37,43,.25)}
.theme-chapbook .b-frame img{filter:grayscale(.35) sepia(.08)}
.theme-chapbook .b-image figcaption{font-style:italic;font-size:.82em;text-align:center}
.theme-chapbook .b-shape{opacity:.9}
.theme-chapbook .b-shape-text{font-family:"Cormorant Garamond",Georgia,serif;font-style:italic;font-weight:500;font-size:1.3em}
.theme-chapbook .pg-folio{left:0;right:0;text-align:center;bottom:calc(var(--u)*5.5);font-size:calc(var(--u)*2.6);font-style:italic;color:${SAGE};font-variant-numeric:oldstyle-nums}
.theme-chapbook .pg-invert .pg-folio{color:${PAPER}}
`,
};
