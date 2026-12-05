// Minimal: a design store. Pale grey card, black hairline rules, mono labels,
// a large grotesk name and a serif italic note. One cobalt accent for price.

const INK = '#111111';
const PAPER = '#efeeeb';
const BLUE = '#1f35d8';
const GREY = '#6b6b68';
const SANS = '"Instrument Sans","Helvetica Neue",Helvetica,Arial,"Hiragino Sans","Noto Sans JP","Noto Sans Arabic",sans-serif';
const SERIF = '"Instrument Serif","Iowan Old Style",Georgia,"Hiragino Mincho ProN","Noto Serif JP","Noto Naskh Arabic",serif';
const MONO = '"IBM Plex Mono","SF Mono",Menlo,"Hiragino Sans","Noto Sans JP",monospace';

export default {
  id: 'minimal',
  label: 'Design store minimal',
  mood: 'Pale grey card, hairline rules, mono labels and one cobalt price.',
  fonts: ['Instrument+Sans:wght@400;500;600', 'Instrument+Serif:ital@0;1', 'IBM+Plex+Mono:wght@400;500'],
  css: `
.theme-minimal{--pad:calc(1.5em * var(--kpad));background:${PAPER};color:${INK};font-family:${SANS}}
.theme-minimal .c-in::before{content:"";position:absolute;inset:.55em;border:.06em solid ${INK};pointer-events:none}
.theme-minimal .c-in{padding:calc(1.9em * var(--kpad))}
.theme-minimal .c-top{order:0;padding-bottom:.7em;border-bottom:.06em solid ${INK}}
.theme-minimal .c-tags{gap:.3em .8em}
.theme-minimal .c-tag{font:500 .62em/1 ${MONO};letter-spacing:.12em;text-transform:uppercase}
.theme-minimal .c-tag::before{content:"";display:inline-block;width:.6em;height:.6em;margin-inline-end:.55em;background:${BLUE};vertical-align:-.02em}
.theme-minimal .c-head{margin-top:1em}
.theme-minimal .c-maker{font:500 .62em/1.3 ${MONO};letter-spacing:.14em;text-transform:uppercase;color:${GREY}}
.theme-minimal .c-name{margin-top:.35em;font-weight:600;font-size:calc(2.35em * var(--kn));line-height:1;letter-spacing:-.03em}
.theme-minimal .c-meta{margin-top:.7em;font:400 .62em/1.4 ${MONO};letter-spacing:.1em;text-transform:uppercase;color:${GREY}}
.theme-minimal .c-meta span+span::before{content:"  /  "}
.theme-minimal .c-note{margin-block:auto;padding-top:.75em;font-family:${SERIF}}
.theme-minimal .c-text{font-size:1.5em;font-style:italic;line-height:1.12}
.theme-minimal .c-by{margin-top:.6em;font:500 .6em/1 ${MONO};letter-spacing:.14em;text-transform:uppercase;color:${GREY}}
.theme-minimal .c-by::before{content:"— "}
.theme-minimal .c-buy{border-top:.06em solid ${INK};padding-top:.7em;align-items:flex-end;justify-content:space-between}
.theme-minimal .c-price{font-weight:500;font-size:calc(3.4em * var(--kp));line-height:.9;letter-spacing:-.045em;color:${BLUE};font-variant-numeric:tabular-nums}
.theme-minimal .c-price .cur{font-size:.42em;vertical-align:top;position:relative;top:.12em;margin-inline-end:.1em;letter-spacing:0}
.theme-minimal .c-price .dec{font-size:.42em;vertical-align:top;position:relative;top:.12em;letter-spacing:0}
.theme-minimal .c-was{order:2;font:400 .66em/1 ${MONO};color:${GREY};align-self:flex-end;margin-inline-start:auto}
.theme-minimal .c-was s{text-decoration-thickness:.07em}
.theme-minimal .c-save{order:3;font:500 .6em/1 ${MONO};letter-spacing:.1em;text-transform:uppercase;background:${INK};color:${PAPER};padding:.5em .7em .45em}
.theme-minimal .c-unit{font:400 .62em/1.3 ${MONO};letter-spacing:.06em;color:${GREY}}
.theme-minimal .c-shop{margin-top:.8em;font:500 .56em/1 ${MONO};letter-spacing:.2em;text-transform:uppercase;color:${GREY}}
.theme-minimal.l-tag-l .c-name{font-size:calc(2.2em * var(--kn))}
.theme-minimal.l-tag-m .c-in::before,.theme-minimal.l-tag-s .c-in::before{inset:.45em}
.theme-minimal.l-tag-m .c-in,.theme-minimal.l-tag-s .c-in{padding:calc(1.5em * var(--kpad))}
.theme-minimal.l-tag-m .c-top{padding-bottom:.5em}
.theme-minimal.l-tag-m .c-name{font-size:calc(2.2em * var(--kn))}
.theme-minimal.l-tag-s .c-name{font-size:calc(2.2em * var(--kn))}
.theme-minimal.l-tag-s .c-price{font-size:calc(3.1em * var(--kp))}
.theme-minimal.l-tag-s .c-buy,.theme-minimal.l-tag-m .c-buy{flex-direction:column;flex-wrap:nowrap;align-items:flex-start;gap:.2em}
.theme-minimal.l-tag-s .c-was{margin-inline-start:0}
.theme-minimal.l-strip .c-in{padding:.7em 1.4em}
.theme-minimal.l-strip .c-in::before{inset:.4em}
.theme-minimal.l-strip .c-top{border:0;padding:0}
.theme-minimal.l-strip .c-head{margin-top:0}
.theme-minimal.l-strip .c-name{font-size:calc(1.85em * var(--kn))}
.theme-minimal.l-strip .c-buy{border-top:0;padding-top:0;justify-content:flex-end;align-items:baseline}
.theme-minimal.l-strip .c-price{font-size:3.1em}
.theme-minimal.l-strip .c-was{margin-inline-start:0}
.theme-minimal.l-strip .c-save{display:none}
`,
};
