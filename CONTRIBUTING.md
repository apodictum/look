# Contributing to Look

Thank you for your interest in contributing!

## Discuss significant changes first

Every significant change starts as a conversation. Before you write code, open an
[issue](https://github.com/apodictum/look/issues) that describes the problem and the change you
propose, and wait for a maintainer to approve it explicitly. A pull request for a significant change
that wasn't discussed and approved first isn't merged, and may be closed without review.

A significant change is anything beyond a small fix: a token, a class, a styled element, a
component, a script, a template, a changed color or size, a dependency, or a change to the tests or
CI. Small fixes can go straight to a pull request: a typo, a broken link, or a bug fix of a few
lines.

### What a change has to fit

- **The project's purpose.** Look is the appearance of Apodictum's apps and Program Clerk. A change
  that serves another site belongs in a fork that you maintain yourself.
- **Generic parts.** A part any of Apodictum's sites could use belongs in Look, its behavior apart
  from its styling. A part tied to one product stays in that product.
- **One concern per pull request.** A pull request that mixes several changes goes back to its
  author to be split.

## Development workflow

```bash
git clone https://github.com/apodictum/look.git
cd look
npm install
```

1. Make your changes.
2. Format: `npm run lint:fix`
3. Test: `npm test`, and `npm run test:browser:all` for a script
4. Look at `sample/index.html` from a web server, in the light and dark themes.

## License

This project is distributed under the [Apache-2.0 license](./LICENSE). By submitting a contribution,
you agree that it is licensed under the same terms.

## AI agents

If you are an AI coding agent, see [AGENTS.md](./AGENTS.md) for the project's rules and conventions.
