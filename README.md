# Look

Look gives Apodictum's apps and Program Clerk one appearance and the parts their pages share: two
stylesheets, a theme switch, and a page assembler. It styles plain HTML elements, so a page needs a
class only for what its HTML can't say. Light and dark themes are built in. The files are served as
they are, with no build step.

## Files

The following files are the ones that a project serves:

- `css/tokens.css` holds the colors, fonts, corners, and spaces, as custom properties.
- `css/look.css` styles links, buttons, inputs, tables, menus, spinners, and the theme switch with
  those tokens.
- `js/theme-early.js` sets the reader's theme before the page paints.
- `js/theme-switch.js` defines `<look-theme-switch>`, the switch between the system's theme, light,
  and dark.
- `templates/theme-switch.html` is the switch's markup.

`js/assemble-page.js` runs at build time, not in a browser: it assembles a page from its source and
the fragments that every page shares.

To see everything on one page, open `sample/index.html` from a web server.

## Add Look to a project

Look is used as a git submodule, so each project holds it at an exact commit.

1. Add the submodule:

   ```bash
   git submodule add https://github.com/apodictum/look.git look
   ```

2. Serve both files from your own site, or bundle them, and load them before your own stylesheet:

   ```html
   <link rel="stylesheet" href="/css/tokens.css" />
   <link rel="stylesheet" href="/css/look.css" />
   <link rel="stylesheet" href="/css/app.css" />
   ```

A clone of your project starts with an empty `look` folder, and a pull leaves the folder's files
where they were. After either one, get the files:

```bash
git submodule update --init
```

To take a later version, move the submodule, and then commit the change in your project:

```bash
git submodule update --remote look
```

## Change what Look sets

Every rule in `css/look.css` is in a cascade layer. A rule that you write outside a layer wins over
it, even with a less specific selector.

To change a token, set it in your own stylesheet. For example, this rule gives headings the same
font as the text:

```css
:root {
  --font-heading: var(--font-sans);
}
```

A rule that you write for every `button` reaches the buttons of Look's parts too. To keep a part's
buttons as Look draws them, return your properties to Look's values there:

```css
look-theme-switch > button {
  padding: revert-layer;
  font-size: revert-layer;
}
```

## Themes

A page follows the theme of the reader's system. To force one, set `data-theme` to `light` or `dark`
on the root element. Remove the attribute to follow the system again.

To let the reader choose, add the theme switch:

1. In the head, before the stylesheets, load the early script as a classic script. Name the local
   storage key that keeps the choice in `data-key`; it's `theme` by default:

   ```html
   <script src="/js/theme-early.js" data-key="app.theme"></script>
   ```

   The script can also go inline, as the same text in a `<script data-key="app.theme">` element,
   which saves a request before the first paint.

2. Put the markup of `templates/theme-switch.html` where the switch goes, and load its module:

   ```html
   <script type="module" src="/js/theme-switch.js"></script>
   ```

The switch presses the reader's choice, and a click or an arrow key changes it. Each change sets
`data-theme`, stores the choice, and dispatches a `change` event whose `detail.value` is `auto`,
`light`, or `dark`. A script reads and sets the choice through `globalThis.__look.theme.mode`.

## Spinners

A `spinner` turns while it's on the page. An `io-spinner` turns only while the root element has a
`data-io` attribute: it shows after 0.1 s, so a quick request shows nothing, and it keeps its space
when hidden. Set `data-io` while a request runs:

```js
document.documentElement.toggleAttribute('data-io', pending > 0);
```

Under reduced motion, both stand still.

## Assemble a page

`assemblePage(source, fragments, values)` replaces each line of `source` that is a
`<!-- chrome: name -->` marker with the fragment `name`, indented as the marker is. Each `{{key}}`
in a fragment takes `values[key]`. A pair of markers, `<!-- chrome: name -->` and
`<!-- /chrome: name -->`, puts the lines between them in place of the fragment's `<!-- slot -->`
line. A marker with no fragment, a key with no value, or a pair around a fragment with no slot is a
`SyntaxError`.

```js
import {assemblePage} from './look/js/assemble-page.js';

const html = assemblePage(source, {header: headerHtml}, {page: 'index'});
```

## Classes

A plain button is outlined. In a form that has a field to fill in, the button that submits it is
filled. For the cases that HTML can't tell apart, use the following classes:

| Class        | Use it for                                             |
| ------------ | ------------------------------------------------------ |
| `button`     | A link that is drawn as a button.                      |
| `danger`     | A button that destroys something.                      |
| `io-spinner` | A spinner that shows while a request runs.             |
| `muted`      | Secondary text, such as a date beside a title.         |
| `panel`      | A group of related parts, on a fill of its own.        |
| `primary`    | The main button of a group that isn't a form's submit. |
| `spinner`    | A wait, such as a part that is still loading.          |

## Fonts

Look names the IBM Plex fonts and doesn't load them. Without them, a page uses Georgia for headings
and the system's font for text. To use IBM Plex, serve the fonts from your own site.

## License

Look is distributed under the [Apache-2.0 license](./LICENSE).
