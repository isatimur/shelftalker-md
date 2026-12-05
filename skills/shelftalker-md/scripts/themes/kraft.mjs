// Kraft: an indie bookshop. Brown kraft card, a stitched border, rubber-stamp
// tags and a taped index-card note written in ballpoint. Caslon for the name,
// typewriter for the small print, Caveat for the staff note.

const INK = '#2b1b0f';
const RED = '#a3281a';
const BLUE = '#1c3d8f';
const GREEN = '#2c5f34';
const NOISE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .32 0 0 0 0 .2 0 0 0 0 .1 0 0 0 .3 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";
const SERIF = '"Libre Caslon Text","Iowan Old Style",Georgia,"Hiragino Mincho ProN","Noto Serif JP","Noto Naskh Arabic",serif';
const TYPE = '"Special Elite","Courier New","Hiragino Sans","Noto Sans JP",monospace';
const HAND = '"Caveat","Klee One","Hiragino Maru Gothic ProN","Noto Sans JP","Noto Naskh Arabic",cursive';

export default {
  id: 'kraft',
  label: 'Indie bookshop kraft',
  mood: 'Brown kraft card, stitched border, rubber-stamp tags and a taped note in ballpoint.',
  fonts: ['Libre+Caslon+Text:ital,wght@0,400;0,700;1,400', 'Special+Elite', 'Caveat:wght@500;700'],
  css: `
.theme-kraft{--pad:calc(1.75em * var(--kpad));color:${INK};font-family:${SERIF};
  background:${NOISE},radial-gradient(ellipse at 50% 35%,rgba(255,236,200,.34),rgba(96,58,20,.16) 85%),#c9a272}
.theme-kraft .c-in::before{content:"";position:absolute;inset:.7em;border:.09em dashed rgba(43,27,15,.5);border-radius:.55em;pointer-events:none}
.theme-kraft .c-tags{gap:.5em}
.theme-kraft .c-tag{font:400 .7em/1 ${TYPE};letter-spacing:.14em;text-transform:uppercase;color:${RED};border:.15em solid ${RED};padding:.4em .6em .32em;border-radius:.22em;transform:rotate(-2.2deg);background:rgba(255,244,222,.3)}
.theme-kraft .c-tag:nth-child(even){transform:rotate(1.6deg)}
.theme-kraft .c-tag.t-new{color:${BLUE};border-color:${BLUE}}
.theme-kraft .c-tag.t-local,.theme-kraft .c-tag.t-vegan,.theme-kraft .c-tag.t-organic{color:${GREEN};border-color:${GREEN}}
.theme-kraft .c-head{margin-top:.95em}
.theme-kraft .c-maker{font:400 .72em/1.25 ${TYPE};letter-spacing:.13em;text-transform:uppercase;opacity:.8}
.theme-kraft .c-name{margin-top:.28em;font-weight:700;font-size:calc(2.05em * var(--kn));line-height:1.05;letter-spacing:-.005em}
.theme-kraft .c-meta{margin-top:.55em;font-style:italic;font-size:.84em;line-height:1.25;opacity:.88}
.theme-kraft .c-meta span+span::before{content:" · "}
.theme-kraft .c-note{position:relative;margin-inline:.15em;padding:1em 1.05em .8em;background:#fbf8f0;color:${BLUE};font-family:${HAND};transform:rotate(-1.3deg);box-shadow:0 .1em .35em rgba(60,35,10,.38)}
.theme-kraft .c-note::before{content:"";position:absolute;top:-.85em;left:50%;width:4.4em;height:1.5em;margin-left:-2.2em;background:rgba(238,214,140,.78);transform:rotate(2.5deg);box-shadow:0 0 .2em rgba(60,35,10,.2)}
.theme-kraft .c-text{font-size:1.42em;font-weight:500;line-height:1.08}
.theme-kraft .c-by{margin-top:.35em;text-align:end;font-size:1.2em;font-weight:700;line-height:1}
.theme-kraft .c-by::before{content:"– "}
.theme-kraft .c-buy{align-items:flex-end;justify-content:space-between;border-top:.09em solid rgba(43,27,15,.55);padding-top:.75em}
.theme-kraft .c-price{font-weight:700;font-size:calc(3.1em * var(--kp));line-height:.95;letter-spacing:-.02em}
.theme-kraft .c-price .cur{font-size:.48em;vertical-align:top;position:relative;top:.2em;margin-inline-end:.08em}
.theme-kraft .c-price .dec{font-size:.46em;vertical-align:top;position:relative;top:.25em;margin-inline-start:.05em}
.theme-kraft .c-price .c-lbl{display:inline;font:400 .22em/1 ${TYPE};letter-spacing:.12em;text-transform:uppercase;margin-inline-end:.9em;vertical-align:.4em}
.theme-kraft .c-was{order:-1;flex:1 1 100%;font:400 .85em/1 ${TYPE};color:${RED}}
.theme-kraft .c-was .c-lbl{font-size:.85em;margin-inline-end:.3em}
.theme-kraft .c-was s{text-decoration-thickness:.1em}
.theme-kraft .c-save{font:400 .66em/1 ${TYPE};text-transform:uppercase;letter-spacing:.1em;color:${RED};border:.15em solid ${RED};border-radius:.25em;padding:.4em .55em .32em;transform:rotate(-4deg)}
.theme-kraft .c-unit{font:400 .72em/1.2 ${TYPE};opacity:.82}
.theme-kraft .c-shop{margin-top:.85em;text-align:center;font:400 .64em/1 ${TYPE};letter-spacing:.2em;text-transform:uppercase;opacity:.72}
.theme-kraft.l-tag-l .c-head{margin-top:.7em}
.theme-kraft.l-tag-l .c-meta{margin-bottom:.8em}
.theme-kraft.l-tag-m .c-name,.theme-kraft.l-tag-s .c-name{font-size:calc(1.85em * var(--kn))}
.theme-kraft.l-tag-m .c-in::before,.theme-kraft.l-tag-s .c-in::before{inset:.5em}
.theme-kraft.l-tag-m .c-head{margin-top:.6em}
.theme-kraft.l-tag-s .c-buy{border-top:0;padding-top:0;justify-content:flex-start;flex-direction:column;flex-wrap:nowrap;align-items:flex-start;gap:.15em}
.theme-kraft.l-tag-s .c-price{font-size:calc(2.9em * var(--kp))}
.theme-kraft.l-strip .c-head{margin-top:0}
.theme-kraft.l-strip .c-in::before{inset:.45em}
.theme-kraft.l-strip .c-name{font-size:calc(1.75em * var(--kn));margin-top:.1em}
.theme-kraft.l-strip .c-meta{margin-top:.25em}
.theme-kraft.l-strip .c-buy{border-top:0;padding-top:0;justify-content:flex-end;align-items:baseline}
.theme-kraft.l-strip .c-price{font-size:3em}
.theme-kraft.l-strip .c-was{flex:0 1 auto;order:0}
.theme-kraft.l-strip .c-save{display:none}
`,
};
