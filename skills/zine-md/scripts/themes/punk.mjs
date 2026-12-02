// Cut & paste: a photocopied punk collage. Ransom-note headings cut from
// different magazines, typewriter text on taped paper strips, xerox grain,
// one highlighter yellow. All lengths use var(--u), so the page fits any layout.

const INK = '#121212';
const PAPER = '#f2f1ec';
const YELLOW = '#ffe03a';
const PINK = '#ff3b81';
const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .55 0'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23n)'/%3E%3C/svg%3E")`;
const DOTS = `radial-gradient(circle at 50% 50%, ${INK} 0 28%, transparent 31%)`;

export default {
  id: 'punk',
  label: 'Cut & paste',
  mood: 'Photocopied punk collage: ransom-note headings, typewriter strips, tape, xerox grain.',
  fonts: ['Anton', 'Special+Elite', 'Bodoni+Moda:ital,opsz,wght@1,6..96,700..900'],
  css: `
.theme-punk .pg{--c-ink:${INK};--c-paper:${PAPER};--c-accent:${YELLOW};--c-second:${PINK};--c-on-accent:${INK};--tilt-default:-1.5deg;
  background:${PAPER};color:${INK};font-family:"Special Elite","Courier New","Noto Sans Arabic","Noto Sans JP",monospace;padding:calc(var(--u)*6.2) calc(var(--u)*5.6) calc(var(--u)*8)}
.theme-punk .pg::after{content:"";position:absolute;inset:0;z-index:3;pointer-events:none;background-image:${GRAIN};background-size:calc(var(--u)*32);opacity:.32;mix-blend-mode:multiply}
.theme-punk .pg-cover::before,.theme-punk .pg-back::before{content:"";position:absolute;inset:0;background-image:${DOTS};background-size:calc(var(--u)*2.6) calc(var(--u)*2.6);opacity:.13;-webkit-mask-image:linear-gradient(160deg,#000 0,transparent 75%);mask-image:linear-gradient(160deg,#000 0,transparent 75%)}
.theme-punk .pg-invert{background:${INK};color:${PAPER};--c-ink:${PAPER};--c-paper:${INK}}
.theme-punk .pg-invert::before{content:"";position:absolute;inset:0;background-image:${DOTS.replace(INK, '#3a3a3a')};background-size:calc(var(--u)*2.4) calc(var(--u)*2.4);opacity:.7}
.theme-punk .pg-mast{font-size:.78em;text-transform:uppercase;letter-spacing:.12em}
.theme-punk .pg-mast span{background:${INK};color:${PAPER};padding:.25em .5em .15em}
.theme-punk .pg-mast span+span{background:${YELLOW};color:${INK};transform:rotate(2deg)}
.theme-punk .b-heading{line-height:1.32;text-transform:uppercase;font-weight:400}
.theme-punk .b-h1{font-size:2.55em;line-height:1.22}
.theme-punk .b-h2{font-size:1.45em}
.theme-punk .b-heading .w{display:inline-block;padding:.08em .2em .02em;margin:.04em 0;box-decoration-break:clone;-webkit-box-decoration-break:clone}
.theme-punk .b-heading .w:nth-child(5n+1){font-family:Anton,Impact,"Arial Narrow",sans-serif;background:${INK};color:${PAPER};transform:rotate(-2deg)}
.theme-punk .b-heading .w:nth-child(5n+2){font-family:"Bodoni Moda",Didot,"Times New Roman",serif;font-style:italic;font-weight:800;text-transform:none;background:#fff;color:${INK};border:.08em solid ${INK};transform:rotate(1.8deg) translateY(.04em)}
.theme-punk .b-heading .w:nth-child(5n+3){font-family:Anton,Impact,sans-serif;background:${YELLOW};color:${INK};transform:rotate(-1deg) translateY(-.05em)}
.theme-punk .b-heading .w:nth-child(5n+4){font-family:"Special Elite","Courier New",monospace;background:${PAPER};color:${INK};outline:.06em dashed ${INK};outline-offset:-.12em;transform:rotate(2.6deg)}
.theme-punk .b-heading .w:nth-child(5n){font-family:"Bodoni Moda",Didot,serif;font-weight:900;font-style:italic;background:${PINK};color:#fff;transform:rotate(-2.4deg)}
.theme-punk .b-text,.theme-punk .b-list{background:#fff;color:${INK};padding:.7em .8em;font-size:.95em;line-height:1.42;box-shadow:calc(var(--u)*.6) calc(var(--u)*.7) 0 ${INK};transform:rotate(-.6deg)}
.theme-punk .b-text:nth-child(even),.theme-punk .b-list:nth-child(even){transform:rotate(.7deg)}
.theme-punk .b-text::before,.theme-punk .b-list::before{content:"";position:absolute;top:calc(var(--u)*-1.6);left:50%;width:calc(var(--u)*13);height:calc(var(--u)*3.4);margin-left:calc(var(--u)*-6.5);background:rgba(255,224,58,.78);transform:rotate(-5deg);box-shadow:0 0 0 calc(var(--u)*.15) rgba(0,0,0,.06)}
.theme-punk .b-list:not(.b-ordered) li::before{content:"✕";font-weight:700}
.theme-punk .b-ordered li::before{content:counter(n);font-family:Anton,Impact,sans-serif;background:${INK};color:#fff;padding:0 .3em;font-size:.9em;line-height:1.35}
.theme-punk .b-ordered li{padding-inline-start:1.7em}
.theme-punk .b-quote{background:${INK};color:${PAPER};padding:.8em .9em .7em;transform:rotate(1deg);box-shadow:calc(var(--u)*.8) calc(var(--u)*.8) 0 ${YELLOW}}
.theme-punk .pg-invert .b-quote{background:${PAPER};color:${INK}}
.theme-punk .b-quote blockquote{font-family:Anton,Impact,sans-serif;font-size:1.4em;line-height:1.14;text-transform:uppercase}
.theme-punk .b-quote blockquote::before{content:"“";display:block;font-family:"Bodoni Moda",Didot,serif;font-size:2.4em;line-height:.6;color:${YELLOW};margin-bottom:.05em}
.theme-punk .b-quote figcaption{margin-top:.6em;font-size:.82em}
.theme-punk .b-quote figcaption::before{content:"— "}
.theme-punk .b-frame{border:calc(var(--u)*.9) solid #fff;outline:calc(var(--u)*.25) solid ${INK};background:#fff}
.theme-punk .b-frame img{filter:grayscale(1) contrast(1.7) brightness(1.08)}
.theme-punk .b-image figcaption{align-self:flex-start;background:${INK};color:#fff;font-size:.78em;padding:.15em .45em;transform:rotate(-1deg)}
.theme-punk .b-shape-text{font-family:Anton,Impact,sans-serif;font-weight:400;font-size:1.25em;text-transform:uppercase}
.theme-punk .pg-folio{font-family:Anton,Impact,sans-serif;background:${INK};color:${PAPER};padding:.25em .4em .15em;bottom:calc(var(--u)*3.4)}
.theme-punk .pg-invert .pg-folio{background:${YELLOW};color:${INK}}
`,
};
