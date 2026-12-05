// Market: a deli and grocer. A striped awning, loud condensed type, a sunflower
// price band and a note in thick marker with a highlighter stroke.

const GREEN = '#0b6e46';
const INK = '#14231c';
const SUN = '#ffd23f';
const RED = '#d9301f';
const PAPER = '#fffef8';
const NAME = '"Barlow Condensed","Arial Narrow","Hiragino Sans","Noto Sans JP","Noto Sans Arabic",sans-serif';
const BODY = '"Barlow","Helvetica Neue",Arial,"Hiragino Sans","Noto Sans JP","Noto Sans Arabic",sans-serif';
const BIG = '"Anton","Impact","Barlow Condensed","Hiragino Sans","Noto Sans JP",sans-serif';
const MARKER = '"Permanent Marker","Marker Felt","Hiragino Maru Gothic ProN","Noto Sans JP",cursive';
const STAR = 'polygon(50% 0%,59% 12%,73% 6%,77% 21%,92% 22%,89% 37%,100% 50%,89% 63%,92% 78%,77% 79%,73% 94%,59% 88%,50% 100%,41% 88%,27% 94%,23% 79%,8% 78%,11% 63%,0% 50%,11% 37%,8% 22%,23% 21%,27% 6%,41% 12%)';

export default {
  id: 'market',
  label: 'Deli and grocer market',
  mood: 'Green awning, loud condensed type, a sunflower price band and marker notes.',
  fonts: ['Anton', 'Barlow+Condensed:wght@500;600;700;800', 'Barlow:wght@500;600;700', 'Permanent+Marker'],
  css: `
.theme-market{--pad:calc(1.5em * var(--kpad));background:${PAPER};color:${INK};font-family:${BODY}}
.theme-market .c-in{padding-top:calc(3.9em * var(--kpad))}
.theme-market .c-in::before{content:"";position:absolute;left:0;right:0;top:0;height:calc(3em * var(--kpad));background:repeating-linear-gradient(90deg,${GREEN} 0 1.3em,#ffffff 1.3em 2.6em);
  -webkit-mask:radial-gradient(circle at 50% 0,#000 .62em,transparent .66em) bottom/1.3em .65em repeat-x,linear-gradient(#000,#000) top/100% calc(100% - .64em) no-repeat;
  mask:radial-gradient(circle at 50% 0,#000 .62em,transparent .66em) bottom/1.3em .65em repeat-x,linear-gradient(#000,#000) top/100% calc(100% - .64em) no-repeat;filter:drop-shadow(0 .12em .12em rgba(20,35,28,.28))}
.theme-market .c-tags{gap:.4em}
.theme-market .c-tag{font:800 .78em/1 ${NAME};letter-spacing:.1em;text-transform:uppercase;background:${INK};color:#fff;padding:.4em .7em .32em;border-radius:.15em}
.theme-market .c-tag.t-new{background:${RED}}
.theme-market .c-tag.t-local,.theme-market .c-tag.t-vegan,.theme-market .c-tag.t-organic{background:${GREEN}}
.theme-market .c-tag.t-staff-pick{background:${SUN};color:${INK}}
.theme-market .c-head{margin-top:.8em}
.theme-market .c-maker{font:700 .66em/1.2 ${BODY};letter-spacing:.16em;text-transform:uppercase;color:${GREEN}}
.theme-market .c-name{margin-top:.15em;font:800 calc(2.65em * var(--kn))/.95 ${NAME};text-transform:uppercase;letter-spacing:.005em}
.theme-market .c-meta{margin-top:.5em;font:600 .82em/1.2 ${BODY};color:#3b4a43}
.theme-market .c-meta span+span::before{content:"|";margin-inline:.55em;color:${GREEN}}
.theme-market .c-text{font:400 1.2em/1.5 ${MARKER};color:${GREEN};background:linear-gradient(transparent 62%,rgba(255,210,63,.75) 62%);-webkit-box-decoration-break:clone;box-decoration-break:clone}
.theme-market .c-note{margin-inline:.1em}
.theme-market .c-by{margin-top:.5em;font:700 .75em/1 ${BODY};letter-spacing:.14em;text-transform:uppercase;color:${INK}}
.theme-market .c-by::before{content:"— "}
.theme-market .c-buy{min-height:7.2em;align-content:flex-end;overflow:hidden;background:${SUN};margin-inline:calc(-1 * var(--pad));margin-bottom:calc(-1 * var(--pad));padding:.55em var(--pad) .6em;align-items:flex-end;justify-content:space-between}
.theme-market .c-price{font:400 calc(4.5em * var(--kp))/.92 ${BIG};letter-spacing:.005em}
.theme-market .c-price .cur{font-size:.5em;vertical-align:top;position:relative;top:.12em;margin-inline-end:.06em}
.theme-market .c-price .dec{font-size:.5em;vertical-align:top;position:relative;top:.12em;margin-inline-start:.04em}
.theme-market.is-sale .c-price{color:${RED}}
.theme-market .c-was{order:-1;flex:1 1 100%;font:700 .9em/1 ${NAME};letter-spacing:.04em}
.theme-market .c-was s{text-decoration-thickness:.12em;text-decoration-color:${RED}}
.theme-market .c-unit{font:700 .72em/1.2 ${NAME};letter-spacing:.08em;text-transform:uppercase;color:#4a3a05}
.theme-market .c-save{position:absolute;right:.8em;top:4.2em;width:5.2em;height:5.2em;display:grid;place-items:center;text-align:center;padding:.9em;background:${RED};color:#fff;clip-path:${STAR};transform:rotate(9deg);font:800 .85em/1 ${NAME};text-transform:uppercase;letter-spacing:.03em}
.theme-market .c-shop{margin:.45em 0 0;position:absolute;left:var(--pad);right:var(--pad);bottom:.6em;display:none}
.theme-market.l-tag-l .c-save{display:none}
.theme-market.l-tag-l .c-name{font-size:calc(2.9em * var(--kn))}
.theme-market.l-tag-l .c-buy{min-height:8.4em}
.theme-market.l-tag-m .c-name{font-size:calc(2.6em * var(--kn))}
.theme-market.l-tag-m .c-in{padding-top:calc(3.6em * var(--kpad))}
.theme-market.l-tag-m .c-in::before,.theme-market.l-tag-s .c-in::before{height:calc(2.6em * var(--kpad))}
.theme-market.l-tag-m .c-buy{padding-block:.35em .4em;min-height:7em}
.theme-market.l-tag-s .c-in{padding-top:calc(3.5em * var(--kpad))}
.theme-market.l-tag-s .c-name{font-size:calc(2.5em * var(--kn))}
.theme-market.l-tag-s .c-price{font-size:calc(3.4em * var(--kp))}
.theme-market.l-tag-s .c-buy{padding-block:.3em .35em;min-height:6em}
.theme-market.l-strip .c-buy{min-height:0}
.theme-market.l-strip{--pad:.9em}
.theme-market.l-strip .c-in{padding:.5em .9em .5em 4.7em}
.theme-market.l-strip .c-in::before{right:auto;bottom:0;height:auto;width:3.4em;background:repeating-linear-gradient(180deg,${GREEN} 0 1.3em,#ffffff 1.3em 2.6em);-webkit-mask:none;mask:none}
.theme-market.l-strip .c-name{font-size:calc(2.2em * var(--kn))}
.theme-market.l-strip .c-meta{margin-top:.3em}
.theme-market.l-strip .c-buy{margin:-.5em -.9em -.5em 0;padding:.4em .9em;align-self:stretch;align-items:center;justify-content:center;flex-direction:column;flex-wrap:nowrap;gap:0;text-align:center}
.theme-market.l-strip .c-price{font-size:3em}
.theme-market.l-strip .c-was{order:-1;flex:none}
.theme-market.l-strip .c-save{display:none}
`,
};
