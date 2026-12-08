// A page from its source and the fragments every page shares, at build time. A line that is a
// `<!-- chrome: name -->` marker becomes the fragment `name`, indented as the marker is, with each
// `{{key}}` in it filled. A pair, `<!-- chrome: name -->` and `<!-- /chrome: name -->` at the same
// indentation, puts the lines between them in place of the fragment's `<!-- slot -->` line, which is
// dropped otherwise.

const MARKER = /^([ \t]*)<!-- chrome: ([\w-]+) -->$/;
const SLOT = /^([ \t]*)<!-- slot -->$/;
const VALUE = /\{\{(\w+)\}\}/g;

const lines = text => text.replace(/\r?\n$/, '').split(/\r?\n/);

const indented = (indent, line) => (line === '' ? '' : indent + line);

export const assemblePage = (source, fragments, values = {}) => {
  const given = source.split(/\r?\n/);
  const out = [];
  for (let i = 0; i < given.length; ++i) {
    const line = given[i];
    const marker = MARKER.exec(line);
    if (!marker) {
      out.push(line);
      continue;
    }
    const [, indent, name] = marker;
    const fragment = fragments[name];
    if (fragment === undefined)
      throw new SyntaxError(`line ${i + 1}: no chrome fragment "${name}"`);
    const end = given.indexOf(`${indent}<!-- /chrome: ${name} -->`, i + 1);
    const slot = end < 0 ? [] : given.slice(i + 1, end);
    for (const [at, text] of slot.entries()) {
      if (text !== '' && !text.startsWith(indent))
        throw new SyntaxError(`line ${i + 2 + at}: less indented than its chrome marker`);
    }
    const filled = fragment.replace(VALUE, (_, key) => {
      const value = values[key];
      if (value === undefined)
        throw new SyntaxError(`chrome fragment "${name}": no value for ${key}`);
      return value;
    });
    let placed = false;
    for (const part of lines(filled)) {
      const at = SLOT.exec(part);
      if (!at) {
        out.push(indented(indent, part));
        continue;
      }
      placed = true;
      for (const text of slot) out.push(indented(indent + at[1], text.slice(indent.length)));
    }
    if (slot.length > 0 && !placed)
      throw new SyntaxError(`line ${i + 1}: chrome fragment "${name}" has no slot`);
    if (end >= 0) i = end;
  }
  return out.join('\n');
};
