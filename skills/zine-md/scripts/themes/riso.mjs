// Two-colour riso: fluorescent pink and blue ink on uncoated paper. A loud
// grotesque with a slipped pink plate behind it, mono body text, halftone
// dots, and pictures printed as pink duotones.

const BLUE = '#1f5bd8';
const PINK = '#ff4fa3';
const PAPER = '#fbfaf6';
const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.7' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .4 0'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E")`;
const DOT = (c) => `radial-gradient(circle, ${c} 0 32%, transparent 35%)`;

export default {
  id: 'riso',
  label: 'Two-colour riso',
  mood: 'Risograph in fluorescent pink and blue: slipped plates, halftone dots, mono text.',
  fonts: ['Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,400..800', 'DM+Mono:ital,wght@0,400;0,500;1,400'],
  css: `
.theme-riso .pg{--c-ink:${BLUE};--c-paper:${PAPER};--c-accent:${PINK};--c-second:${BLUE};--c-on-accent:${BLUE};
  background:${PAPER};color:${BLUE};font-family:"DM Mono","Courier New","Noto Sans Arabic","Noto Sans JP",monospace;font-size:calc(var(--u)*2.95*var(--scale,1));padding:calc(var(--u)*6) calc(var(--u)*6) calc(var(--u)*8.5)}
.theme-riso .pg::after{content:"";position:absolute;inset:0;z-index:3;pointer-events:none;background-image:${GRAIN};background-size:calc(var(--u)*36);opacity:.22;mix-blend-mode:multiply}
.theme-riso .pg-cover::before,.theme-riso .pg-back::before{content:"";position:absolute;right:calc(var(--u)*-16);bottom:calc(var(--u)*-12);width:calc(var(--u)*78);height:calc(var(--u)*78);border-radius:50%;background-image:${DOT(PINK)};background-size:calc(var(--u)*2.2) calc(var(--u)*2.2);-webkit-mask-image:radial-gradient(circle,#000 0 30%,rgba(0,0,0,.35) 62%,transparent 70%);mask-image:radial-gradient(circle,#000 0 30%,rgba(0,0,0,.35) 62%,transparent 70%)}
.theme-riso .pg-back::before{right:auto;left:calc(var(--u)*-20);top:calc(var(--u)*-18);bottom:auto}
.theme-riso .pg-invert{background:${BLUE};color:${PAPER};--c-ink:${PAPER};--c-paper:${BLUE};--c-second:${PAPER};--c-on-accent:${BLUE}}
.theme-riso .pg-invert::before{content:"";position:absolute;inset:0;background-image:${DOT('rgba(255,255,255,.16)')};background-size:calc(var(--u)*2.2) calc(var(--u)*2.2)}
.theme-riso .pg-mast{font-size:.82em;text-transform:uppercase;letter-spacing:.1em;border-bottom:calc(var(--u)*.5) solid currentColor;padding-bottom:.5em;color:${PINK};mix-blend-mode:multiply}
.theme-riso .pg-invert .pg-mast{mix-blend-mode:normal}
.theme-riso .b-heading{font-family:"Bricolage Grotesque","Arial Narrow",Arial,sans-serif;font-weight:800;font-stretch:85%;line-height:.95;letter-spacing:-.01em;padding-bottom:.06em;text-shadow:calc(var(--u)*.45) calc(var(--u)*.35) 0 ${PINK}}
.theme-riso .b-h1{font-size:3.2em;font-variation-settings:"opsz" 96;text-transform:uppercase;letter-spacing:-.025em;text-shadow:calc(var(--u)*.9) calc(var(--u)*.7) 0 ${PINK}}
.theme-riso .b-h2{font-size:1.7em;font-weight:700;font-variation-settings:"opsz" 36}
.theme-riso .b-text{line-height:1.5}
.theme-riso .b-list{line-height:1.45}
.theme-riso .b-list li+li{border-top:calc(var(--u)*.25) dotted currentColor;padding-top:.3em}
.theme-riso .b-list:not(.b-ordered) li::before{content:"";top:.42em;width:.62em;height:.62em;border-radius:50%;background:${PINK};mix-blend-mode:multiply}
.theme-riso .b-list li+li::before{top:.72em}
.theme-riso .b-ordered li::before{content:counter(n,decimal-leading-zero);color:${PINK};font-weight:500}
.theme-riso .b-ordered li{padding-inline-start:1.9em}
.theme-riso .b-quote{padding:.4em 0 .4em 1em;border-inline-start:calc(var(--u)*1.6) solid ${PINK}}
.theme-riso .b-quote blockquote{font-family:"Bricolage Grotesque",Arial,sans-serif;font-weight:700;font-size:1.5em;line-height:1.08;letter-spacing:-.01em}
.theme-riso .b-quote figcaption{margin-top:.5em;font-size:.86em;color:${PINK}}
.theme-riso .pg-invert .b-quote figcaption{color:${PINK}}
.theme-riso .b-frame{background:${PINK}}
.theme-riso .b-frame img{filter:grayscale(1) contrast(1.25) brightness(1.06);mix-blend-mode:multiply}
.theme-riso .b-image:nth-child(even) .b-frame{background:#8fb4ff}
.theme-riso .b-image figcaption{font-size:.8em;font-style:italic}
.theme-riso .b-shape svg{mix-blend-mode:multiply}
.theme-riso .pg-invert .b-shape svg{mix-blend-mode:normal}
.theme-riso .b-shape-text{font-family:"Bricolage Grotesque",Arial,sans-serif;font-weight:800;font-size:1.35em;text-transform:uppercase;letter-spacing:-.01em}
.theme-riso .pg-folio{font-family:"DM Mono",monospace;font-weight:500;color:${PINK};font-size:calc(var(--u)*2.6)}
.theme-riso .pg-folio::before{content:"p. "}
`,
};
