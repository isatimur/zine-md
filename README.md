# zine-md

[![CI](https://github.com/isatimur/zine-md/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/zine-md/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/zine-md)](https://github.com/isatimur/zine-md/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-1c4a3b)](https://isatimur.github.io/zine-md/)

Write eight pages of anything, print one sheet, fold it into a zine.

![A printed mini-zine sheet in the riso theme: eight pages of a food map, the top row upside down, with fold and cut guides](site/shots/riso.jpg)

zine-md is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. Website and fold guide: https://isatimur.github.io/zine-md/

## What it does

- Turns an idea into a small JSON file of 8 pages, and the JSON into one print-ready HTML file.
- Lays out the classic one-sheet mini zine on A4 or US Letter: the right page order, the top row upside down, faint fold and cut guides.
- Lays out 16 pages as a stapled booklet: 4 sheets, both sides.
- Renders a reading view for the screen, page by page.
- Ships five themes: cut-and-paste punk, two-colour riso, comic panels, poetry chapbook and naturalist field notes.
- Escapes all user text, and mirrors the sheet for Arabic, Hebrew, Persian and Urdu.
- Runs on Node 20 or newer with no dependencies. Playwright is optional, for PDF export.

## Install

Claude Code:

```text
/plugin marketplace add isatimur/zine-md
/plugin install zine-md@zine-md
```

Cursor, Codex and other agents ([skills.sh](https://skills.sh)):

```bash
npx skills add isatimur/zine-md
```

Command line (Node 20 or newer):

```bash
npx github:isatimur/zine-md render zine.json --out zine.html
```

## Ask your agent

> Make a zine about fixing a flat tyre for our Saturday bike workshop. Eight pages, punk style, A4.

The skill will:

1. Ask for the details it does not have yet.
2. Plan eight pages and write a small JSON file.
3. Validate it and fix every problem it finds.
4. Show the cover in three themes, so you can pick one.
5. Render the sheet and tell you how to fold it.

The skill never invents names, dates or facts.

## Fold it

```text
+-----+-----+-----+-----+
|  5↻ |  4↻ |  3↻ |  2↻ |   top row printed upside down
+-----+=====+=====+-----+   ===== the one cut
|  6  |  7  |  8  |  1  |   8 is the back cover, 1 the front
+-----+-----+-----+-----+
```

Print landscape at 100% with no margins. Fold on the dashed lines, cut the middle line, push the ends together, fold flat. The [fold guide](https://isatimur.github.io/zine-md/#fold) has pictures. `zine-md order zine.json` prints this map for any zine.

## Themes

| | |
| --- | --- |
| ![Punk theme: ransom-note headings and typewriter strips](site/shots/punk.jpg) **punk**: cut and paste, photocopy grain | ![Comic theme: caption boxes, speech balloons, a sunburst cover](site/shots/comic.jpg) **comic**: inked panels and speech balloons |
| ![Chapbook theme: poems in an old-style serif with wide margins](site/shots/chapbook.jpg) **chapbook**: a quiet poetry chapbook | ![Field theme: graph paper, handwritten headings, a kraft cover](site/shots/field.jpg) **field**: a naturalist's notebook |

The fifth theme, **riso**, is the picture at the top. More in [skills/zine-md/references/themes.md](skills/zine-md/references/themes.md).

## Use the CLI

From a clone, run `node cli/zine-md.mjs <command>`.

```text
zine-md validate <zine.json>
zine-md render   <zine.json> [--theme <id>] [--paper a4|letter] [--layout mini|booklet|reading] [--out zine.html]
zine-md preview  <zine.json> [--themes a,b,c] [--out previews.html]
zine-md order    <zine.json> [--layout mini|booklet]
zine-md pdf      <zine.html> [--out zine.pdf]    # only when Playwright is installed
zine-md themes
```

The input format is in [skills/zine-md/references/schema.md](skills/zine-md/references/schema.md) and [schema/zine-md.schema.json](schema/zine-md.schema.json). The five zines in [examples/](examples/) are fictional: a bike repair guide, a poetry chapbook, a neighbourhood food map in Portuguese, a band's tour zine and a kids' nature zine.

## Develop

```bash
npm test             # imposition, engine, XSS, CLI and repo tests (node --test, no dependencies)
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x paper prints to the right page count (needs Playwright)
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## More agent skills

[presentation-md](https://github.com/isatimur/presentation-md) (slide decks), [menu-md](https://github.com/isatimur/menu-md) (menus), [invoice-md](https://github.com/isatimur/invoice-md) (invoices) and [certificate-md](https://github.com/isatimur/certificate-md) (certificates).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.
