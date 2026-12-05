// A small YAML reader for the subset shelftalker-md needs: maps, lists, nested
// blocks, flow {a: 1} and [a, b], quoted strings, numbers, booleans, comments
// and | or > block text. Anything else is an error with a line number.

export class YamlError extends Error {}

const KEY_END = /:(\s|$)/;

/** Remove a trailing " # comment" that sits outside quotes. */
function stripComment(line) {
  let quote = null;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quote) {
      if (c === '\\' && quote === '"') i++;
      else if (c === quote) quote = null;
    } else if (c === '"' || c === "'") {
      if (i === 0 || /[\s:[{,-]/.test(line[i - 1])) quote = c;
    } else if (c === '#' && (i === 0 || /\s/.test(line[i - 1]))) {
      return line.slice(0, i);
    }
  }
  return line;
}

/** Index of the ":" that ends a key, outside quotes; -1 when the line is not a key line. */
function keyEnd(text) {
  if (/^[[{]/.test(text)) return -1;
  let quote = null;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quote) {
      if (c === '\\' && quote === '"') i++;
      else if (c === quote) quote = null;
    } else if ((c === '"' || c === "'") && i === 0) quote = c;
    else if (c === ':' && KEY_END.test(text.slice(i))) return i;
  }
  return -1;
}

function unquote(s) {
  if (s.length >= 2 && s[0] === '"' && s.at(-1) === '"') {
    return s.slice(1, -1).replace(/\\(["\\/nt])/g, (_, c) => ({ n: '\n', t: '\t' })[c] ?? c);
  }
  if (s.length >= 2 && s[0] === "'" && s.at(-1) === "'") return s.slice(1, -1).replace(/''/g, "'");
  return s;
}

function scalar(raw) {
  const s = raw.trim();
  if (s === '' || s === '~' || s === 'null') return null;
  if (s === 'true') return true;
  if (s === 'false') return false;
  if (/^-?\d+(\.\d+)?$/.test(s)) return Number(s);
  return unquote(s);
}

/** Parse a flow value ({...}, [...] or a scalar) from text. */
function flow(text, line) {
  let pos = 0;
  const fail = (msg) => {
    throw new YamlError(`line ${line}: ${msg}`);
  };
  const ws = () => {
    while (pos < text.length && /\s/.test(text[pos])) pos++;
  };
  const token = (stops) => {
    const start = pos;
    if (text[pos] === '"' || text[pos] === "'") {
      const q = text[pos++];
      while (pos < text.length && text[pos] !== q) pos += text[pos] === '\\' && q === '"' ? 2 : 1;
      if (pos >= text.length) fail('an unclosed quote');
      pos++;
      return text.slice(start, pos);
    }
    while (pos < text.length && !stops.includes(text[pos])) pos++;
    return text.slice(start, pos);
  };
  const value = () => {
    ws();
    if (text[pos] === '[') {
      pos++;
      const list = [];
      ws();
      while (text[pos] !== ']') {
        if (pos >= text.length) fail('an unclosed [');
        list.push(value());
        ws();
        if (text[pos] === ',') pos++;
        ws();
      }
      pos++;
      return list;
    }
    if (text[pos] === '{') {
      pos++;
      const map = {};
      ws();
      while (text[pos] !== '}') {
        if (pos >= text.length) fail('an unclosed {');
        const key = unquote(token(':,}').trim());
        ws();
        if (text[pos] !== ':') fail(`expected ":" after "${key}"`);
        pos++;
        map[key] = value();
        ws();
        if (text[pos] === ',') pos++;
        ws();
      }
      pos++;
      return map;
    }
    return scalar(token(',]}'));
  };
  const out = value();
  ws();
  if (pos < text.length) fail(`unexpected text "${text.slice(pos)}"`);
  return out;
}

function value(text, line) {
  return /^[[{]/.test(text.trim()) ? flow(text.trim(), line) : scalar(text);
}

/** Parse YAML text into plain objects, arrays and scalars. */
export function parseYaml(src) {
  const lines = String(src).replace(/\r\n?/g, '\n').split('\n');
  let i = 0;

  const peek = () => {
    while (i < lines.length) {
      const raw = lines[i];
      if (/^\s*\t/.test(raw)) throw new YamlError(`line ${i + 1}: use spaces, not tabs, to indent`);
      const text = stripComment(raw).trimEnd();
      if (text.trim()) return { indent: text.length - text.trimStart().length, text: text.trim(), n: i + 1 };
      i++;
    }
    return null;
  };

  const blockText = (indent, folded) => {
    const rows = [];
    let inner = -1;
    while (i < lines.length) {
      const raw = lines[i];
      if (raw.trim() && raw.length - raw.trimStart().length <= indent) break;
      if (inner < 0 && raw.trim()) inner = raw.length - raw.trimStart().length;
      rows.push(raw.trim() ? raw.slice(inner) : '');
      i++;
    }
    while (rows.length && rows.at(-1) === '') rows.pop();
    return folded ? rows.join(' ').replace(/ +/g, ' ') : rows.join('\n');
  };

  const node = (min) => {
    const l = peek();
    if (!l || l.indent < min) return null;
    if (l.text === '-' || l.text.startsWith('- ')) return list(l.indent);
    if (keyEnd(l.text) !== -1) return map(l.indent);
    i++;
    return value(l.text, l.n);
  };

  const list = (indent) => {
    const out = [];
    for (let l = peek(); l && l.indent === indent && (l.text === '-' || l.text.startsWith('- ')); l = peek()) {
      const rest = l.text.slice(1).trim();
      if (!rest) {
        i++;
        out.push(node(indent + 1));
      } else if (keyEnd(rest) !== -1) {
        // "- key: value" opens a map whose keys line up after the dash.
        lines[i] = ' '.repeat(indent + (l.text.length - rest.length)) + rest;
        out.push(map(indent + (l.text.length - rest.length)));
      } else {
        i++;
        out.push(value(rest, l.n));
      }
    }
    return out;
  };

  const map = (indent) => {
    const out = {};
    for (let l = peek(); l && l.indent === indent; l = peek()) {
      const end = keyEnd(l.text);
      if (end === -1) throw new YamlError(`line ${l.n}: expected "key: value", found "${l.text}"`);
      const key = unquote(l.text.slice(0, end).trim());
      const rest = l.text.slice(end + 1).trim();
      i++;
      if (rest === '|' || rest === '>') out[key] = blockText(indent, rest === '>');
      else if (rest) out[key] = value(rest, l.n);
      else {
        const next = peek();
        if (next && next.indent === indent && (next.text === '-' || next.text.startsWith('- '))) out[key] = list(indent);
        else out[key] = node(indent + 1);
      }
    }
    const stray = peek();
    if (stray && stray.indent > indent) throw new YamlError(`line ${stray.n}: unexpected indent`);
    return out;
  };

  const first = peek();
  if (!first) return null;
  const result = node(0);
  const extra = peek();
  if (extra) throw new YamlError(`line ${extra.n}: cannot read "${extra.text}"`);
  return result;
}
