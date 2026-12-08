// The theme a reader chose, set on the root before the page paints. Load it in the head, before the
// stylesheets, as a classic script: a file, or the same text inline. Its `data-key` names the local
// storage key, `theme` by default. <look-theme-switch> reads and changes the choice through
// `globalThis.__look.theme`.
{
  const root = document.documentElement;
  const key = document.currentScript.dataset.key ?? 'theme';
  const MODES = ['auto', 'light', 'dark'];
  const show = mode => {
    if (mode === 'auto') delete root.dataset.theme;
    else root.dataset.theme = mode;
  };
  let stored = null;
  // A browser that blocks storage throws; the page then follows the system until a choice.
  try {
    stored = localStorage.getItem(key);
  } catch {}
  let current = stored === 'light' || stored === 'dark' ? stored : 'auto';
  show(current);
  (globalThis.__look ||= {}).theme = {
    key,
    get mode() {
      return current;
    },
    set mode(mode) {
      if (!MODES.includes(mode)) throw new RangeError(`no theme "${mode}": auto, light, or dark`);
      current = mode;
      try {
        if (mode === 'auto') localStorage.removeItem(key);
        else localStorage.setItem(key, mode);
      } catch {}
      show(mode);
    }
  };
}
