# shelftalker-md

[![CI](https://github.com/isatimur/shelftalker-md/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/shelftalker-md/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/shelftalker-md)](https://github.com/isatimur/shelftalker-md/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-17181b)](https://isatimur.github.io/shelftalker-md/)

Turn a product list into shelf talkers and price tags for a small shop.

![A4 sheet of four kraft shelf talkers for a bookshop, with crop marks](site/shots/hero-books.jpg)

shelftalker-md is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. Website: https://isatimur.github.io/shelftalker-md/

## What it does

- Reads a product list as CSV, YAML or JSON.
- Prints sheets of cut-to-size cards with crop marks, N-up on A4 or US Letter.
- Makes shelf talkers with a staff note, price tags in three sizes, and shelf-edge strips.
- Works out the unit price when a product has a size: per kg, per litre, per 100 g.
- Formats €, £, $ and ¥ for the language of the shop.
- Flags a missing price, or a sale price higher than the original, before anything prints.
- Ships five themes, each with its own type and look.
- Escapes all user text. Arabic, Hebrew, Japanese and other scripts work.
- Runs on Node 20 or newer with no dependencies. Playwright is optional, for PDF export.

## Install

Claude Code:

```text
/plugin marketplace add isatimur/shelftalker-md
/plugin install shelftalker-md@shelftalker-md
```

Cursor, Codex and other agents ([skills.sh](https://skills.sh)):

```bash
npx skills add isatimur/shelftalker-md
```

Command line (Node 20 or newer):

```bash
npx github:isatimur/shelftalker-md render shelf.csv --out cards.html
```

## Ask your agent

> Here is my stock list. Make wine shelf talkers for the shop, in French, in euros.

The skill will:

1. Ask for what is missing: prices, the shop name, the currency.
2. Write a small CSV, YAML or JSON file next to your list.
3. Validate it and stop on every missing price.
4. Show three themes side by side, so you can pick one.
5. Render the sheets and open them for you to print and cut.

The skill never invents prices, sizes or staff notes.

## Themes

| | |
| --- | --- |
| ![Kraft: brown card with a taped note](site/shots/kraft.jpg) **kraft**: indie bookshop | ![Chalk: a chalkboard card](site/shots/chalk.jpg) **chalk**: natural wine shop |
| ![Market: green awning and a yellow price band](site/shots/market.jpg) **market**: deli and grocer | ![Minimal: grey card with a cobalt price](site/shots/minimal.jpg) **minimal**: design store |
| ![Rustic: whitewashed boards and a stamped price](site/shots/rustic.jpg) **rustic**: farm shop | |

Layouts: `talker` 90 x 120 mm (4 per A4 sheet), `tag-l` 60 x 85 mm (9), `tag-m` 45 x 60 mm (16), `tag-s` 30 x 40 mm (36) and `strip` 95 x 25 mm (22). More in [skills/shelftalker-md/references/themes.md](skills/shelftalker-md/references/themes.md).

## Use the CLI

From a clone, run `node cli/shelftalker-md.mjs <command>`. Without a clone, use `npx github:isatimur/shelftalker-md <command>`.

```text
shelftalker-md validate <shelf.csv|yaml|json>
shelftalker-md render   <shelf> [--theme kraft|chalk|market|minimal|rustic] [--layout talker|tag-l|tag-m|tag-s|strip]
                        [--paper a4|letter] [--no-marks] [--out cards.html]
shelftalker-md preview  <shelf> [--themes a,b,c|all] [--layouts talker,tag-m] [--item N] [--out previews.html]
shelftalker-md pdf      <cards.html> [--out cards.pdf]    # only when Playwright is installed
shelftalker-md themes | layouts
```

A CSV can carry the shop settings in lines at the top that start with `#`, or take `--shop`, `--currency`, `--lang` and `--locale` flags.

The input format is in [skills/shelftalker-md/references/schema.md](skills/shelftalker-md/references/schema.md) and [schema/shelftalker-md.schema.json](schema/shelftalker-md.schema.json). The six examples in [examples/](examples/) are fictional shops.

## Develop

```bash
npm test             # engine, XSS, CLI and repo tests (node --test, no dependencies)
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x layout x paper prints one PDF page per sheet (needs Playwright)
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## More agent skills

[presentation-md](https://github.com/isatimur/presentation-md) (slide decks), [menu-md](https://github.com/isatimur/menu-md) (menus), [invoice-md](https://github.com/isatimur/invoice-md) (invoices) and [certificate-md](https://github.com/isatimur/certificate-md) (certificates).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.
