import test from 'tape-six';
import {readFileSync} from 'node:fs';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const trimmed = text =>
  text
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(line => line !== '');

test("the sample page shows the theme switch's template as it stands", t => {
  const template = trimmed(read('templates/theme-switch.html'));
  const sample = trimmed(read('sample/index.html'));
  const at = sample.indexOf(template[0]);
  t.ok(at >= 0, 'the switch is on the page');
  t.deepEqual(sample.slice(at, at + template.length), template);
});

test("the switch's template names each mode the early script takes, once", t => {
  const values = [...read('templates/theme-switch.html').matchAll(/data-value="([^"]+)"/g)].map(
    m => m[1]
  );
  t.deepEqual(values, ['auto', 'light', 'dark']);
  t.matchString(read('js/theme-early.js'), /\['auto', 'light', 'dark'\]/);
});
