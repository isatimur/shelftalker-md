// Chalk: a natural wine shop. A dark slate board, chalk lettering in Amatic,
// a hand-drawn frame, pastel chalk tags and a note scrawled in white chalk.

const BOARD = '#1b2421';
const CHALK = '#f2eee2';
const YELLOW = '#f2d36a';
const PINK = '#f3a6b6';
const SKY = '#8fd0e6';
const MINT = '#9be0b4';
const DUST =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.7' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 .96 0 0 0 .1 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";
const DISPLAY = '"Amatic SC","Hiragino Maru Gothic ProN","Noto Sans JP","Noto Naskh Arabic",cursive';
const HAND = '"Shadows Into Light Two","Klee One","Hiragino Maru Gothic ProN","Noto Sans JP","Noto Naskh Arabic",cursive';
const MONO = '"DM Mono","SF Mono",Menlo,"Hiragino Sans","Noto Sans JP",monospace';

export default {
  id: 'chalk',
  label: 'Natural wine chalkboard',
  mood: 'Slate board, hand-drawn frame, tall chalk lettering and pastel tags.',
  fonts: ['Amatic+SC:wght@400;700', 'Shadows+Into+Light+Two', 'DM+Mono:wght@400;500'],
  css: `
.theme-chalk{--pad:calc(1.9em * var(--kpad));color:${CHALK};text-align:center;font-family:${HAND};
  background:${DUST},radial-gradient(ellipse at 22% 18%,rgba(242,238,226,.1),transparent 45%),radial-gradient(ellipse at 80% 85%,rgba(242,238,226,.08),transparent 50%),${BOARD}}
.theme-chalk .c-in::before{content:"";position:absolute;inset:.7em;border:.13em solid rgba(242,238,226,.82);border-radius:.5em .35em .55em .3em;pointer-events:none}
.theme-chalk .c-in::after{content:"";position:absolute;inset:1.05em;border:.07em dotted rgba(242,238,226,.45);border-radius:.3em;pointer-events:none}
.theme-chalk .c-tags{justify-content:center;gap:.5em}
.theme-chalk .c-tag{font:700 1.02em/1 ${DISPLAY};letter-spacing:.08em;text-transform:uppercase;color:${YELLOW};border:.12em solid currentColor;border-radius:1em .7em 1em .8em;padding:.22em .8em .18em}
.theme-chalk .c-tag.t-new{color:${SKY}}
.theme-chalk .c-tag.t-local{color:${PINK}}
.theme-chalk .c-tag.t-vegan,.theme-chalk .c-tag.t-organic{color:${MINT}}
.theme-chalk .c-head{margin-top:.9em}
.theme-chalk .c-maker{font:500 .62em/1.3 ${MONO};letter-spacing:.22em;text-transform:uppercase;color:${PINK}}
.theme-chalk .c-name{margin-top:.2em;font:700 calc(3.15em * var(--kn))/.9 ${DISPLAY};letter-spacing:.015em;text-transform:uppercase}
.theme-chalk .c-meta{margin-top:.55em;font:400 .66em/1.4 ${MONO};letter-spacing:.08em;text-transform:uppercase;color:rgba(242,238,226,.78)}
.theme-chalk .c-meta span+span::before{content:" / "}
.theme-chalk .c-note{margin-inline:.4em;padding-top:.85em;border-top:.1em dotted rgba(242,238,226,.55)}
.theme-chalk .c-note::before{content:"\\201C";display:block;height:.55em;font:700 2.4em/.9 ${DISPLAY};color:${PINK}}
.theme-chalk .c-text{font-size:1.28em;line-height:1.12}
.theme-chalk .c-by{margin-top:.45em;font:500 .6em/1 ${MONO};letter-spacing:.2em;text-transform:uppercase;color:${SKY}}
.theme-chalk .c-buy{justify-content:center;align-items:center;gap:.2em .7em}
.theme-chalk .c-price{order:1;flex:1 1 100%;color:${YELLOW};font:700 calc(5em * var(--kp))/.85 ${DISPLAY};letter-spacing:.01em;text-decoration:underline wavy rgba(242,211,106,.6);text-decoration-thickness:.035em;text-underline-offset:.16em;padding-bottom:.12em;margin-bottom:.3em}
.theme-chalk .c-price .cur{font-size:.55em;vertical-align:top;position:relative;top:.12em;margin-inline-end:.06em}
.theme-chalk .c-price .dec{font-size:.5em;vertical-align:top;position:relative;top:.12em;margin-inline-start:.04em}
.theme-chalk .c-was{order:0;font:400 .85em/1 ${HAND};color:${PINK}}
.theme-chalk .c-was s{text-decoration-thickness:.12em}
.theme-chalk .c-save{order:2;font:700 1.15em/1 ${DISPLAY};color:${SKY};border:.1em solid currentColor;border-radius:50%;padding:.28em .7em .22em;transform:rotate(-4deg)}
.theme-chalk .c-unit{order:3;font:400 .6em/1.3 ${MONO};letter-spacing:.08em;color:rgba(242,238,226,.78)}
.theme-chalk .c-shop{margin-top:.8em;font:700 1em/1 ${DISPLAY};letter-spacing:.18em;text-transform:uppercase;color:rgba(242,238,226,.7)}
.theme-chalk.l-tag-l .c-name{font-size:calc(3em * var(--kn))}
.theme-chalk.l-tag-m .c-in::after,.theme-chalk.l-tag-s .c-in::after,.theme-chalk.l-strip .c-in::after{display:none}
.theme-chalk.l-tag-m .c-in::before,.theme-chalk.l-tag-s .c-in::before{inset:.5em}
.theme-chalk.l-tag-m .c-name{font-size:calc(3.3em * var(--kn))}
.theme-chalk.l-tag-m .c-tag{font-size:1.1em}
.theme-chalk.l-tag-s .c-name{font-size:calc(3.1em * var(--kn))}
.theme-chalk.l-tag-s .c-price{font-size:calc(4.6em * var(--kp))}
.theme-chalk.l-strip{text-align:start}
.theme-chalk.l-strip .c-in::before{inset:.4em}
.theme-chalk.l-strip .c-head{margin-top:0}
.theme-chalk.l-strip .c-name{font-size:calc(2.6em * var(--kn))}
.theme-chalk.l-strip .c-meta{margin-top:.35em}
.theme-chalk.l-strip .c-buy{justify-content:flex-end}
.theme-chalk.l-strip .c-price{flex:0 1 auto;order:1;font-size:4.4em;text-decoration:none;margin:0;padding:0}
.theme-chalk.l-strip .c-save{display:none}
.theme-chalk.l-strip .c-was{flex:0 1 auto}
`,
};
