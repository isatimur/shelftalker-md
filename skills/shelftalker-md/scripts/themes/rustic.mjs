// Rustic: a farm shop. Whitewashed boards with nail heads, a barn-red slab
// name, green tags and a stamped red price. Bevan, Zilla Slab and Kalam.

const BARN = '#8d2a21';
const FIR = '#2f5233';
const WOOD = '#352a20';
const WASH = '#e8ebe6';
const SLAB = '"Bevan","Rockwell","Hiragino Mincho ProN","Noto Serif JP","Noto Naskh Arabic",serif';
const BODY = '"Zilla Slab","Rockwell",Georgia,"Hiragino Mincho ProN","Noto Serif JP","Noto Naskh Arabic",serif';
const HAND = '"Kalam","Segoe Print","Hiragino Maru Gothic ProN","Noto Sans JP","Noto Naskh Arabic",cursive';
const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='g' x='0' y='0' width='100%25' height='100%25'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.005 .4' numOctaves='3' seed='4' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .25 0 0 0 0 .2 0 0 0 0 .15 0 0 0 .3 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E\")";
const BOARDS = `${GRAIN},linear-gradient(180deg,#f2f4f0,${WASH} 45%,#dcdfd8)`;
const NAIL = `radial-gradient(circle,#4a3f35 0,#4a3f35 .2em,transparent .24em)`;

export default {
  id: 'rustic',
  label: 'Farm shop rustic',
  mood: 'Whitewashed boards, nail heads, a barn-red slab name and a stamped price.',
  fonts: ['Bevan', 'Zilla+Slab:ital,wght@0,400;0,500;0,700;1,400', 'Kalam:wght@400;700'],
  css: `
.theme-rustic{--pad:calc(1.85em * var(--kpad));background:${BOARDS};color:${WOOD};font-family:${BODY}}
.theme-rustic .c-in::before{content:"";position:absolute;inset:.6em;border:.2em solid ${BARN};border-radius:.3em;box-shadow:inset 0 0 0 .13em ${WASH},inset 0 0 0 .2em rgba(141,42,33,.4);pointer-events:none}
.theme-rustic .c-in::after{content:"";position:absolute;inset:1.15em;pointer-events:none;
  background-image:${NAIL},${NAIL},${NAIL},${NAIL};background-repeat:no-repeat;background-size:.6em .6em;background-position:left top,right top,left bottom,right bottom}
.theme-rustic .c-tags{gap:.45em}
.theme-rustic .c-tag{font:700 .7em/1 ${BODY};letter-spacing:.12em;text-transform:uppercase;background:${FIR};color:#f4f6ef;padding:.45em .75em .4em;border-radius:.3em;outline:.1em dashed rgba(244,246,239,.7);outline-offset:-.3em}
.theme-rustic .c-tag.t-new{background:${BARN}}
.theme-rustic .c-tag.t-staff-pick{background:${WOOD}}
.theme-rustic .c-head{margin-top:1em}
.theme-rustic .c-maker{font:italic 400 .9em/1.2 ${BODY};color:${FIR}}
.theme-rustic .c-name{margin-top:.2em;font:400 calc(2em * var(--kn))/1.08 ${SLAB};color:${BARN};letter-spacing:.005em}
.theme-rustic .c-meta{margin-top:.55em;font:500 .8em/1.2 ${BODY};letter-spacing:.06em;text-transform:uppercase}
.theme-rustic .c-meta span+span::before{content:"\\2022";margin-inline:.6em;color:${BARN}}
.theme-rustic .c-note{margin-inline:.1em;padding-inline-start:.9em;border-inline-start:.2em solid ${BARN}}
.theme-rustic .c-text{font:400 1.2em/1.28 ${HAND}}
.theme-rustic .c-by{margin-top:.4em;font:700 .95em/1 ${HAND};color:${FIR}}
.theme-rustic .c-by::before{content:"\\2014\\00a0"}
.theme-rustic .c-buy{align-items:center;justify-content:space-between;gap:.2em .7em}
.theme-rustic .c-price{font:400 calc(2.9em * var(--kp))/1 ${SLAB};color:${BARN};border:.09em solid ${BARN};border-radius:.25em;padding:.12em .3em .08em;transform:rotate(-1.6deg);outline:.05em solid rgba(141,42,33,.55);outline-offset:.1em}
.theme-rustic .c-price .cur{font-size:.55em;vertical-align:.5em;margin-inline-end:.08em}
.theme-rustic .c-price .dec{font-size:.55em;vertical-align:.5em;margin-inline-start:.04em}
.theme-rustic .c-was{order:-1;flex:1 1 100%;font:700 .85em/1 ${BODY};color:${FIR}}
.theme-rustic .c-was s{text-decoration-thickness:.12em;text-decoration-color:${BARN}}
.theme-rustic .c-save{font:700 .78em/1 ${BODY};letter-spacing:.06em;text-transform:uppercase;background:${FIR};color:#f4f6ef;padding:.5em .7em .45em;border-radius:2em}
.theme-rustic .c-unit{font:italic 400 .8em/1.2 ${BODY}}
.theme-rustic .c-shop{margin-top:.8em;text-align:center;font:700 .66em/1 ${BODY};letter-spacing:.24em;text-transform:uppercase;color:${FIR}}
.theme-rustic.l-tag-l .c-name{font-size:calc(1.9em * var(--kn))}
.theme-rustic.l-tag-m .c-in::before,.theme-rustic.l-tag-s .c-in::before{inset:.45em;border-width:.16em}
.theme-rustic.l-tag-m .c-in::after,.theme-rustic.l-tag-s .c-in::after{display:none}
.theme-rustic.l-tag-m .c-name{font-size:calc(1.9em * var(--kn))}
.theme-rustic.l-tag-m .c-buy,.theme-rustic.l-tag-s .c-buy{flex-direction:column;flex-wrap:nowrap;align-items:flex-start;justify-content:flex-start}
.theme-rustic.l-tag-s .c-name{font-size:calc(1.8em * var(--kn))}
.theme-rustic.l-tag-s .c-price{font-size:calc(2.5em * var(--kp))}
.theme-rustic.l-strip .c-in{padding:.9em 1.5em}
.theme-rustic.l-strip .c-in::before{inset:.4em;border-width:.14em}
.theme-rustic.l-strip .c-in::after{display:none}
.theme-rustic.l-strip .c-head{margin-top:0}
.theme-rustic.l-strip .c-name{font-size:calc(1.7em * var(--kn))}
.theme-rustic.l-strip .c-meta{margin-top:.3em}
.theme-rustic.l-strip .c-buy{justify-content:flex-end;gap:.1em .5em}
.theme-rustic.l-strip .c-price{font-size:2.6em}
.theme-rustic.l-strip .c-was{flex:0 1 auto;order:0}
.theme-rustic.l-strip .c-save{display:none}
`,
};
