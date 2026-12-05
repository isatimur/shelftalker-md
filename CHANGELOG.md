# Changelog

All notable changes to this project are listed here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-04

First release.

### Added

- Agent skill `shelftalker-md` for Claude Code, Cursor, Codex and other agents. The skill collects a product list, writes a file, validates it, shows theme previews and renders the sheets.
- Zero-dependency Node CLI (Node 20 or newer) with the commands `validate`, `render`, `preview`, `pdf`, `themes` and `layouts`.
- Input as CSV, YAML or JSON: product, price, was price, size, unit price, maker, origin, staff note, tags and copies.
- Five layouts, N-up on A4 and US Letter with crop marks: shelf talker, three price tag sizes and a shelf-edge strip.
- Unit price from the size (per kg, per litre, per metre, per piece, or per 100 g and 100 ml).
- Currency and locale formatting for €, £, $, ¥ and any ISO code, with printed words in eight languages.
- Validation that stops on a missing price or a sale price higher than the original.
- Five themes: `kraft`, `chalk`, `market`, `minimal` and `rustic`.
- Right-to-left pages for Arabic, Hebrew, Persian and Urdu. All user text is escaped.
- Website on GitHub Pages, built from real engine output.

[Unreleased]: https://github.com/isatimur/shelftalker-md/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/isatimur/shelftalker-md/releases/tag/v0.1.0
