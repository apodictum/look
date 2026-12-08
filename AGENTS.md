# Look — AI Agent Rules

## Project identity

The parts that Apodictum's apps and Program Clerk's UI load from a git submodule: two stylesheets,
`css/tokens.css` and `css/look.css`; the theme switch, `js/theme-early.js` (a classic script for the
head), `js/theme-switch.js` (`<look-theme-switch>`), and its markup, `templates/theme-switch.html`;
and the page assembler, `js/assemble-page.js` with its types, which runs at build time. Every file
is served or imported as it stands, with no build step. The package is private: npm carries the
development tools alone.

## Critical rules

- **A generic part goes to Look.** A part any of Apodictum's sites could use (a style, a component,
  a script, a font, an image, a template, a utility) lives here; a part tied to one product's
  content, routes, or files stays in that product. Look ships generic styling and components whose
  behavior every site shares, kept apart: a site modifies or replaces the styling to look its own,
  and customizes behavior less often.
- **Plain elements carry the look.** Style an element and its states (`:hover`, `:focus-visible`,
  `:disabled`, `:user-invalid`, `[aria-current]`) before adding a class. A class is for what HTML
  can't tell apart, and each one is a row of the README's table, which a test compares.
- **Everything in `css/look.css` is in a layer,** `look.base` or `look.components`, so a project's
  unlayered rule wins whatever its selector. Selectors on elements go through `:where()`. The one
  `!important` pair, `[hidden]` and reduced motion, is meant to win over every project's rules.
- **A color is a token, and a `light-dark()` pair.** A new color joins the contrast test in
  `tests/test-look.js` with each fill it is read on: 4.5:1 for text, 3:1 for a frame.
- **Each sheet is whole:** it holds no `@import`, `url()`, or font. The projects' content security
  policies refuse other hosts, and Program Clerk's refuses `data:` images.
- **A renamed or removed token, class, element, script, or template breaks every project.** Check
  both users first, `apodictum/web` and `apodictum/pc`, and say in the report which of their files
  change.
- **The repository is public.** Keep decision numbers, hosts, and internal plans out of its files
  and its commit messages.

## Code style

- Prettier: 100 char width, single quotes, no bracket spacing, no trailing commas, arrow parens
  "avoid", prose wrapped.
- 2-space indentation (`.editorconfig`).
- **No comments that narrate the code.** Comment only the _why_: a decision, a constraint, or a
  trap, as the shortest possible marker.

## Verification commands

- `npm test` — the contrast of every pair of colors, the layers, the classes, that the sheets load
  nothing, the assembler, and that the sample carries the switch's template.
- `npm run test:browser` / `npm run test:browser:all` — the scripts' tests (`tests/web/`) in
  headless Chromium / in Chromium, Firefox, and Playwright's WebKit. Run the second before a script
  change is handed over.
- `npm run lint` / `npm run lint:fix` — Prettier check / write.
- `sample/index.html`, from a web server, shows every part. `?theme=dark` and `?heading=sans` set
  its two switches, and its button sets `data-io` for two seconds. Look at it in Chromium, Firefox,
  and WebKit, in both themes, before a change is handed over.
