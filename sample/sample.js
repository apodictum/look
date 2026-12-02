const root = document.documentElement;

const press = (group, value) => {
  for (const button of document.querySelectorAll(`[data-${group}]`))
    button.toggleAttribute('aria-current', button.dataset[group] === value);
};

const choose = {
  theme: value => {
    if (value === 'system') root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', value);
  },
  heading: value => root.setAttribute('data-heading', value)
};

const params = new URLSearchParams(location.search);
for (const [group, first] of [
  ['theme', 'system'],
  ['heading', 'serif']
]) {
  const value = params.get(group) ?? first;
  choose[group](value);
  press(group, value);
}

document.addEventListener('click', event => {
  const button = event.target.closest('button[data-theme], button[data-heading]');
  if (!button) return;
  const [[group, value]] = Object.entries(button.dataset);
  choose[group](value);
  press(group, value);
  params.set(group, value);
  history.replaceState(null, '', `?${params}`);
});

for (const item of document.querySelectorAll('.swatches li'))
  item.style.setProperty('--swatch', `var(${item.textContent})`);
