// <look-theme-switch>: the three-way theme switch over its own <button data-value> children, `auto`,
// `light`, and `dark`, the current one pressed. A click or an arrow key moves the choice and
// dispatches a bubbling `change` {detail: {value}}. It changes the theme through theme-early.js,
// which runs first; templates/theme-switch.html is its markup.

const HANDLERS = {click: 'onClick', keydown: 'onKeydown'};
const STEP = {ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1};

export class LookThemeSwitch extends HTMLElement {
  connectedCallback() {
    if (!globalThis.__look?.theme)
      throw new TypeError('<look-theme-switch> needs theme-early.js in the head before it');
    if (!this.hasAttribute('role')) this.setAttribute('role', 'group');
    this.press();
    this.addEventListener('click', this);
    this.addEventListener('keydown', this);
  }

  disconnectedCallback() {
    this.removeEventListener('click', this);
    this.removeEventListener('keydown', this);
  }

  handleEvent(e) {
    this[HANDLERS[e.type]](e);
  }

  get buttons() {
    return [...this.querySelectorAll(':scope > button[data-value]')];
  }

  get value() {
    return globalThis.__look.theme.mode;
  }

  press() {
    const value = this.value;
    for (const b of this.buttons) b.setAttribute('aria-pressed', String(b.dataset.value === value));
  }

  select(value) {
    if (value === this.value) return;
    globalThis.__look.theme.mode = value;
    this.press();
    this.dispatchEvent(new CustomEvent('change', {detail: {value}, bubbles: true}));
  }

  onClick(e) {
    const b = e.target.closest('button[data-value]');
    if (b && b.parentElement === this) this.select(b.dataset.value);
  }

  onKeydown(e) {
    const step = STEP[e.key];
    if (!step) return;
    const buttons = this.buttons;
    const i = buttons.indexOf(e.target);
    if (i < 0) return;
    e.preventDefault();
    const next = buttons[(i + step + buttons.length) % buttons.length];
    next.focus();
    this.select(next.dataset.value);
  }
}

customElements.define('look-theme-switch', LookThemeSwitch);
