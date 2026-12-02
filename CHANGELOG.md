# Changelog

All notable changes to this project are listed here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-02

First release.

### Added

- Agent skill `zine-md` for Claude Code, Cursor, Codex and other agents. The skill asks for missing details, plans the pages, writes a JSON file, validates it, shows theme previews and renders the zine.
- Zero-dependency Node CLI (Node 20 or newer) with the commands `validate`, `render`, `preview`, `order`, `pdf` and `themes`.
- Mini-zine imposition: 8 pages on one A4 or US Letter sheet, in fold order, top row upside down, with faint fold and cut guides.
- Booklet imposition: 16 pages on 4 sheets, printed on both sides, for saddle stitching.
- A reading view that shows the pages in order, as spreads, for the screen.
- Blocks: heading, text, list, quote, image (https or data URI) and 18 ready-made SVG shapes.
- Five themes: `punk`, `riso`, `comic`, `chapbook` and `field`.
- Five fictional example zines, one in Portuguese.
- Right-to-left zines mirror the sheet. All user text is escaped.
- Website on GitHub Pages with an illustrated fold guide, built from real engine output.

[Unreleased]: https://github.com/isatimur/zine-md/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/isatimur/zine-md/releases/tag/v0.1.0
