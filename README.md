# Look

Look is two stylesheets that give Apodictum's apps and Program Clerk one appearance. It styles plain
HTML elements, so a page needs a class only for what its HTML can't say. Light and dark themes are
built in. The files are served as they are, with no build step.

## Files

The following files are the ones that a project serves:

- `css/tokens.css` holds the colors, fonts, corners, and spaces, as custom properties.
- `css/look.css` styles links, buttons, inputs, tables, and menus with those tokens.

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

## Themes

A page follows the theme of the reader's system. To force one, set `data-theme` to `light` or `dark`
on the root element. Remove the attribute to follow the system again.

## Classes

A plain button is outlined. In a form that has a field to fill in, the button that submits it is
filled. For the cases that HTML can't tell apart, use the following classes:

| Class     | Use it for                                             |
| --------- | ------------------------------------------------------ |
| `button`  | A link that is drawn as a button.                      |
| `danger`  | A button that destroys something.                      |
| `muted`   | Secondary text, such as a date beside a title.         |
| `panel`   | A group of related parts, on a fill of its own.        |
| `primary` | The main button of a group that isn't a form's submit. |

## Fonts

Look names the IBM Plex fonts and doesn't load them. Without them, a page uses Georgia for headings
and the system's font for text. To use IBM Plex, serve the fonts from your own site.

## License

Look is distributed under the [Apache-2.0 license](./LICENSE).
