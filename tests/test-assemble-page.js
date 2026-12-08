import test from 'tape-six';
import {assemblePage} from '../js/assemble-page.js';

const fragments = {
  head: '<meta charset="utf-8" />\n<script type="module" src="/ui/build/{{page}}.js"></script>\n',
  header: '<header>\n  <h1>Clerk</h1>\n  <!-- slot -->\n  <div id="theme"></div>\n</header>\n'
};

test('a marker becomes its fragment, indented as the marker is, its values filled', t => {
  const page = ['<head>', '  <!-- chrome: head -->', '  <title>x</title>', '</head>'].join('\n');
  t.equal(
    assemblePage(page, fragments, {page: 'keys'}),
    [
      '<head>',
      '  <meta charset="utf-8" />',
      '  <script type="module" src="/ui/build/keys.js"></script>',
      '  <title>x</title>',
      '</head>'
    ].join('\n')
  );
});

test("a fragment's slot is dropped with no lines for it, and takes a pair's lines at its own indentation", t => {
  t.equal(
    assemblePage('<body>\n  <!-- chrome: header -->\n</body>\n', fragments),
    '<body>\n  <header>\n    <h1>Clerk</h1>\n    <div id="theme"></div>\n  </header>\n</body>\n'
  );
  const page = [
    '<body>',
    '  <!-- chrome: header -->',
    '  <button>',
    '',
    '    Run',
    '  </button>',
    '  <!-- /chrome: header -->',
    '  <main></main>',
    '</body>'
  ].join('\n');
  t.equal(
    assemblePage(page, fragments),
    [
      '<body>',
      '  <header>',
      '    <h1>Clerk</h1>',
      '    <button>',
      '',
      '      Run',
      '    </button>',
      '    <div id="theme"></div>',
      '  </header>',
      '  <main></main>',
      '</body>'
    ].join('\n')
  );
});

test('a page with no marker is as it was', t => {
  const page = '<!doctype html>\n<p>{{page}} <!-- chrome: head --></p>\n';
  t.equal(assemblePage(page, fragments), page, 'a marker inside a line is text');
});

test('a malformed page is a SyntaxError', t => {
  t.throws(() => assemblePage('<!-- chrome: nav -->', fragments), SyntaxError, 'no such fragment');
  t.throws(() => assemblePage('<!-- chrome: head -->', fragments), SyntaxError, 'a value unnamed');
  t.throws(
    () =>
      assemblePage('<!-- chrome: head -->\n<p></p>\n<!-- /chrome: head -->', fragments, {
        page: 'a'
      }),
    SyntaxError,
    'lines for a fragment with no slot'
  );
  t.throws(
    () => assemblePage('  <!-- chrome: header -->\n<p></p>\n  <!-- /chrome: header -->', fragments),
    SyntaxError,
    'a line less indented than its marker'
  );
});
