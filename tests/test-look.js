import test from 'tape-six';
import {readFileSync} from 'node:fs';

const read = name => readFileSync(new URL(`../css/${name}`, import.meta.url), 'utf8');
const uncommented = css => css.replace(/\/\*[\s\S]*?\*\//g, '');
const tokensCss = uncommented(read('tokens.css'));
const lookCss = uncommented(read('look.css'));

const HEX = '#[0-9a-f]{6}';
const PAIR = new RegExp(`^light-dark\\((${HEX}), (${HEX})\\)$`);
const tokens = new Map([...tokensCss.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(m => [m[1], m[2]]));
const colors = new Map(
  [...tokens].flatMap(([name, value]) => {
    const pair = PAIR.exec(value);
    return pair ? [[name, {light: pair[1], dark: pair[2]}]] : [];
  })
);

// WCAG 2.2, relative luminance and contrast ratio.
const luminance = hex => {
  const [r, g, b] = [1, 3, 5]
    .map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
};

const FILLS = [
  '--bg',
  '--surface',
  '--surface-2',
  '--accent-soft',
  '--surface-raised',
  '--surface-raised-2'
];
const READS = [
  ...['--text', '--muted', '--accent', '--warn', '--ok'].map(ink => [ink, FILLS]),
  // The dark theme's red is as dark as --bg and --surface allow.
  ['--danger', ['--bg', '--surface']],
  ['--on-accent', ['--accent']]
];

test('text reads at 4.5:1 or more on each fill it is meant for, in both themes', t => {
  for (const [ink, fills] of READS)
    for (const fill of fills)
      for (const theme of ['light', 'dark']) {
        const ratio = contrast(colors.get(ink)[theme], colors.get(fill)[theme]);
        t.ok(ratio >= 4.5, `${theme}: ${ink} on ${fill}, ${ratio.toFixed(2)}`);
      }
});

test('a surface over the page stands apart from the fills under it, and its highlighted item from it', t => {
  // A shadow doesn't show on a dark page, so there a raised surface is lighter than what it covers.
  for (const fill of ['--bg', '--surface', '--surface-2']) {
    const [raised, under] = [colors.get('--surface-raised').dark, colors.get(fill).dark];
    t.ok(luminance(raised) > luminance(under), `dark: --surface-raised over ${fill}`);
  }
  for (const theme of ['light', 'dark']) {
    const ratio = contrast(
      colors.get('--surface-raised-2')[theme],
      colors.get('--surface-raised')[theme]
    );
    t.ok(ratio >= 1.1, `${theme}: --surface-raised-2 on --surface-raised, ${ratio.toFixed(2)}`);
  }
});

test('a red frame shows at 3:1 or more on every fill', t => {
  for (const fill of FILLS)
    for (const theme of ['light', 'dark']) {
      const ratio = contrast(colors.get('--danger')[theme], colors.get(fill)[theme]);
      t.ok(ratio >= 3, `${theme}: --danger on ${fill}, ${ratio.toFixed(2)}`);
    }
});

test('look.css names only tokens that tokens.css or itself defines', t => {
  const own = new Set([...lookCss.matchAll(/(--[\w-]+):/g)].map(m => m[1]));
  const used = new Set([...lookCss.matchAll(/var\((--[\w-]+)\)/g)].map(m => m[1]));
  t.ok(used.size > 0, 'it uses some');
  for (const name of used) t.ok(tokens.has(name) || own.has(name), name);
});

test('every rule of look.css is in a layer, so an unlayered rule of a project wins', t => {
  // Prettier starts a top-level rule at the line's start and indents the rest.
  const heads = lookCss.split(/\r?\n/).filter(line => /^[^\s}]/.test(line));
  t.deepEqual(heads, [
    '@layer look.base, look.components;',
    '@layer look.base {',
    '@layer look.components {'
  ]);
});

test('the classes are the ones the README lists', t => {
  const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
  // A class follows no word character, as a layer's name does in `look.base`.
  const classes = new Set([...lookCss.matchAll(/(?:^|\W)\.([a-z][\w-]*)/g)].map(m => m[1]));
  const listed = [...readme.matchAll(/^\| `([a-z][\w-]*)` +\|/gm)].map(m => m[1]);
  t.deepEqual([...classes].sort(), listed.sort());
});

test('the sheets load nothing: no import, no image, no font', t => {
  for (const css of [tokensCss, lookCss]) t.notOk(/@import|@font-face|url\(/.test(css));
});
