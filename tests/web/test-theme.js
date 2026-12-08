import test from 'tape-six';

const KEY = 'look-test.theme';
const root = document.documentElement;

// Each load runs the early script again, as a page's head would.
const loadEarly = key =>
  new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = '/js/theme-early.js';
    if (key !== undefined) script.dataset.key = key;
    script.onload = resolve;
    script.onerror = reject;
    document.head.append(script);
  });

const reset = () => {
  localStorage.removeItem(KEY);
  localStorage.removeItem('theme');
  delete root.dataset.theme;
};

const SWITCH = `<button type="button" data-value="auto">A</button><button type="button" data-value="light">L</button><button type="button" data-value="dark">D</button>`;

const makeSwitch = () => {
  const element = document.createElement('look-theme-switch');
  element.innerHTML = SWITCH;
  document.body.append(element);
  return element;
};

const pressed = element =>
  [...element.querySelectorAll('button')]
    .filter(b => b.getAttribute('aria-pressed') === 'true')
    .map(b => b.dataset.value);

test('the early script puts the stored theme on the root, under the key its data-key names', async t => {
  reset();
  localStorage.setItem(KEY, 'dark');
  await loadEarly(KEY);
  t.equal(root.dataset.theme, 'dark', 'the root');
  t.equal(globalThis.__look.theme.mode, 'dark', 'the mode');
  t.equal(globalThis.__look.theme.key, KEY, 'the key');
  reset();
});

test('with no choice stored, or one it does not know, the page follows the system', async t => {
  reset();
  await loadEarly(KEY);
  t.notOk('theme' in root.dataset, 'nothing stored');
  t.equal(globalThis.__look.theme.mode, 'auto');
  localStorage.setItem(KEY, 'blue');
  await loadEarly(KEY);
  t.notOk('theme' in root.dataset, 'an unknown value');
  t.equal(globalThis.__look.theme.mode, 'auto');
  reset();
});

test('the key is `theme` when the script names none', async t => {
  reset();
  localStorage.setItem('theme', 'light');
  await loadEarly();
  t.equal(globalThis.__look.theme.key, 'theme');
  t.equal(root.dataset.theme, 'light');
  reset();
});

test('a mode set is stored and shown, auto removes both, and an unknown one is a RangeError', async t => {
  reset();
  await loadEarly(KEY);
  const theme = globalThis.__look.theme;
  theme.mode = 'light';
  t.equal(localStorage.getItem(KEY), 'light', 'stored');
  t.equal(root.dataset.theme, 'light', 'shown');
  theme.mode = 'auto';
  t.equal(localStorage.getItem(KEY), null, 'auto stores nothing');
  t.notOk('theme' in root.dataset, 'and shows the system');
  t.throws(() => (theme.mode = 'blue'), RangeError);
  t.equal(theme.mode, 'auto', 'unchanged');
  reset();
});

test('the switch presses the stored choice, and a click changes the theme and says so', async t => {
  reset();
  localStorage.setItem(KEY, 'dark');
  await loadEarly(KEY);
  await import('/js/theme-switch.js');
  const element = makeSwitch();
  t.equal(element.getAttribute('role'), 'group', 'a group');
  t.deepEqual(pressed(element), ['dark'], 'the stored choice');
  const changes = [];
  element.addEventListener('change', e => changes.push(e.detail.value));
  element.querySelector('[data-value="light"]').click();
  t.deepEqual(pressed(element), ['light'], 'pressed');
  t.equal(root.dataset.theme, 'light', 'shown');
  t.equal(localStorage.getItem(KEY), 'light', 'stored');
  element.querySelector('[data-value="light"]').click();
  t.deepEqual(changes, ['light'], 'one change, none for the same choice');
  element.remove();
  reset();
});

test('an arrow key moves the choice and the focus, around the ends', async t => {
  reset();
  await loadEarly(KEY);
  await import('/js/theme-switch.js');
  const element = makeSwitch();
  const [auto, , dark] = element.querySelectorAll('button');
  auto.focus();
  auto.dispatchEvent(new KeyboardEvent('keydown', {key: 'ArrowLeft', bubbles: true}));
  t.deepEqual(pressed(element), ['dark'], 'left from the first is the last');
  t.equal(document.activeElement, dark, 'focused');
  dark.dispatchEvent(new KeyboardEvent('keydown', {key: 'ArrowRight', bubbles: true}));
  t.deepEqual(pressed(element), ['auto'], 'right from the last is the first');
  t.notOk('theme' in root.dataset, 'the system');
  element.remove();
  reset();
});
