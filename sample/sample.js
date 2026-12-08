import '../js/theme-switch.js';

const root = document.documentElement;
const params = new URLSearchParams(location.search);

const keep = (name, value, first) => {
  if (value === first) params.delete(name);
  else params.set(name, value);
  history.replaceState(null, '', params.size > 0 ? `?${params}` : location.pathname);
};

const themeSwitch = document.querySelector('look-theme-switch');
const theme = params.get('theme');
if (theme) themeSwitch.select(theme);
themeSwitch.addEventListener('change', event => keep('theme', event.detail.value, 'auto'));

const showHeading = value => {
  root.setAttribute('data-heading', value);
  for (const button of document.querySelectorAll('[data-heading]'))
    button.toggleAttribute('aria-current', button.dataset.heading === value);
};
showHeading(params.get('heading') ?? 'serif');

document.addEventListener('click', event => {
  const heading = event.target.closest('button[data-heading]');
  if (heading) {
    showHeading(heading.dataset.heading);
    keep('heading', heading.dataset.heading, 'serif');
    return;
  }
  const io = event.target.closest('button[data-io-for]');
  if (!io) return;
  root.setAttribute('data-io', '');
  setTimeout(() => root.removeAttribute('data-io'), Number(io.dataset.ioFor));
});

for (const item of document.querySelectorAll('.swatches li'))
  item.style.setProperty('--swatch', `var(${item.textContent})`);
