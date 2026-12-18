---
name: zine-md
description: Write eight pages of anything and lay them out as a fold-and-cut mini zine on one A4 or US Letter sheet (top row upside down, fold and cut guides), a 16-page stapled booklet, or a web reading view, as one HTML file. Use when the user wants a zine, a mini zine, a one-sheet booklet, a fanzine, a pocket guide or map, a poetry chapbook, a tour zine, or a small folded handout to print and copy.
license: MIT
metadata:
  author: isatimur
  version: "0.1.0"
  homepage: https://isatimur.github.io/zine-md/
  repository: https://github.com/isatimur/zine-md
---

# zine-md

Turn the user's idea into a zine: 8 short pages (cover, 6 inside pages, back) or 16 for a stapled booklet. The output is one HTML file. The user prints it on one sheet, folds it, makes one cut, and holds a zine that reads from page 1 to page 8.

## Run the engine

The engine is one zero-dependency Node script in this skill's folder. It needs Node 20 or newer.

```bash
node "${CLAUDE_SKILL_DIR}/scripts/zine-md.mjs" help
```

If `${CLAUDE_SKILL_DIR}` is empty in your agent, use the folder that holds this SKILL.md: `node "<skill-folder>/scripts/zine-md.mjs" help`. Keep the quotes; the command works in bash and zsh. In a clone of the repository, `node cli/zine-md.mjs` runs the same engine.

Below, `ENGINE` stands for the full path to `scripts/zine-md.mjs`.

## Rules

- **Never invent facts.** Use only the names, places, dates, prices and quotes the user gives. Ask for what is missing. A kids' nature zine can explain common knowledge; it must not invent statistics.
- **Keep the user's words.** Fix spelling, shorten, and split text over pages. Do not add claims, slogans or testimonials.
- **Keep the user's files.** Do not overwrite or delete their notes or JSON.
- **A mini page is small.** About 70 words of text fill a page. Prefer a heading and a short list to a long paragraph. Use shapes for air.
- Write the zine in the user's language. Set `lang` so Arabic, Hebrew, Persian and Urdu read right to left; the engine then mirrors the sheet.

## Workflow

### 1. Collect the content

Ask in one message for what you do not have yet: the subject, who it is for, the title, the author or group, and the facts to put inside. Ask for the theme and paper only if the user cares (defaults: `riso`, A4). If the user has more than 6 inside pages of material, offer 16 pages (a stapled booklet).

If the user says "no questions", plan the pages from what they gave, take the defaults (8 pages, `riso`, A4) and say which defaults you took.

### 2. Plan the pages

Plan before you write JSON:

- Page 1, the cover: a `level: 1` heading, maybe one line under it, and a shape or picture. `issue` and `author` print at the top.
- Pages 2 to 7: one idea per page. Page 2 is a good contents or welcome page.
- Page 8, the back: a sign-off, where to find the group, "copy this and pass it on".
- Pages 4 and 5 face each other in the middle of the mini zine; an `invert: true` page there makes a strong spread.

### 3. Write the JSON

Write `zine.json` next to the user's notes. Every field is in [references/schema.md](references/schema.md).

```json
{
  "title": "Fix a Flat",
  "author": "Loose Spoke Collective",
  "issue": "Issue 1",
  "theme": "punk",
  "paper": "a4",
  "lang": "en",
  "pages": [
    { "blocks": [{ "type": "heading", "level": 1, "text": "Fix a flat" }, { "type": "shape", "shape": "wheel", "size": "l", "color": "ink" }] },
    { "blocks": [{ "type": "heading", "text": "You need" }, { "type": "list", "items": ["Two tyre levers", "A pump", "A patch kit"] }] }
  ]
}
```

A zine has exactly 8 or 16 pages; the example above shows only two. Blocks: `heading`, `text`, `list`, `quote`, `image` (an `https://` address or a `data:image/` URI) and `shape` (ready-made SVG shapes, such as `star`, `burst`, `heart`, `leaf`, `pin`, `wheel`).

### 4. Validate

```bash
node "ENGINE" validate zine.json
```

Fix every error and run it again. Read the warnings: a busy page shrinks its text to fit, and a web image prints only online.

### 5. Show the themes

Skip this step when the user named a theme. Otherwise render the cover and first spread in three themes side by side and ask the user to pick one. The themes are in [references/themes.md](references/themes.md).

```bash
node "ENGINE" preview zine.json --themes riso,punk,chapbook --out zine-previews.html
```

Pick the three that suit the subject. Open the file: `open` on macOS, `xdg-open` on Linux, `start` on Windows.

### 6. Render and open

```bash
node "ENGINE" render zine.json --theme riso --paper a4 --out zine.html
node "ENGINE" render zine.json --layout reading --out zine-reading.html
```

The first file is the print sheet; the second is the reading view for the screen. Layouts: `mini` (8 pages on one sheet, the default for 8 pages), `booklet` (4 pages per sheet, both sides, the default for 16 pages) and `reading`.

`node "ENGINE" order zine.json` prints a text map of where each page sits on the sheet. Show it to the user when they ask how the fold works.

### 7. Tell the user how to print and fold

- Mini: print one sheet, landscape. Margins none, background graphics on, scale 100%. The top row prints upside down; that is right. Fold on the dashed lines, cut only the solid line in the middle, push the ends together, fold flat. The guide with pictures is at https://isatimur.github.io/zine-md/#fold.
- Booklet: print double-sided, flip on the short edge. Stack the sheets with sheet 1 outside, fold them together and staple twice on the fold.

`node "ENGINE" pdf zine.html --out zine.pdf` writes a PDF when Playwright is installed. If it is not, the command says so; tell the user to print from the browser instead.

## Report back

Tell the user the output paths, the layout, the theme and the paper, and any warnings. Keep it short.

## Troubleshooting

- **Text looks small.** The page holds too much text, so it shrank to fit. Cut it or move some to another page.
- **The pages come out in the wrong order after folding.** The print was scaled or rotated. Print at 100%, landscape, with margins none.
- **The booklet backs are upside down.** Change the duplex setting to flip on the short edge.
- **Fonts look plain offline.** Themes load Google Fonts. Without a network they fall back to local fonts. `--no-webfonts` skips the font link on purpose.

## Related skills

When the job grows past zine-md, suggest the skill that picks it up. These install from the same Artifacts marketplace (`/plugin marketplace add isatimur/artifacts-timurisa`); see https://artifacts.timurisa.com/skill/zine-md.

- `comic-md`, when the zine pages are a comic: `/plugin install comic-md@artifacts`
- `sticker-md`, when the zine ships with stickers: `/plugin install sticker-md@artifacts`
- `bookmark-md`, when the zine comes with a bookmark: `/plugin install bookmark-md@artifacts`
