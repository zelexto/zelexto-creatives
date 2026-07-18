# Changelog

All notable changes to the Zelexto creative engine. Format: date · what shipped · what improved.
Bump the version in `package.json` on design-system/engine changes and tag the release.

## v1.0.0 — 2026-07-18 · Foundation
Initial engine, rules and first creative library.

**Engine (templates + render scripts)**
- Poster templates: editorial (`poster3`), impact (`poster-impact`), 4-layout lib
  (`posters-lib`: split/fullbleed/center/cover), viral (`posters-fun`), style
  (`posters-style`), hooks (`posters-hooks`), brand posts (`posters-brand`, `posters-brand2`).
- Educational carousel with characters + objects, dark & canvas (`carousel-info3`).
- Meta ads: set A core (`ads`), set B 30 new layouts (`ads2`), generic all-business device-forward
  (`ads-generic`) with a new **monitor** mockup.
- `shoot.js` captures desktop/mobile screenshots of the 9 demo sites.

**Rules**
- `DESIGN-SYSTEM.md`, `POSTER-RULES.md` (with Lessons), `COPY-RULES.md`, `CHECKLIST.md`.
- Locked: text-only logo (no circle mark), one italic-violet word, lime only on CTA+dot, 70/20/8/2.

**Gallery (shipped this batch)**
- Café campaign: 6 static layouts × 9 cafés + carousels.
- Studio brand posts: 18 (two 3×3 grids).
- Fun/viral: 7 concepts (per-café + campaign).
- Style set: wrapped, receipt, search, big-stat, testimonial, poll, 404, chat, boarding, versus,
  price-tag, terminal.
- Educational "Why a website" carousel: 8 slides × 2 themes.
- **Meta ads: 50** (café) + **30 generic** — with `COPY-SHEET.md` (primary text + headline +
  description + CTA per ad) and cold→warm / no-price→price strategy.

**Lessons captured** (see POSTER-RULES → Lessons)
- All-black render = JS apostrophe-escape syntax error (`\\'` → use `'`).
- Overlay: blur+darken background screenshot so headline wins.
- Split: narrow text column + mockup off-edge to avoid overlap.
- Light-site full-bleed: strengthen top scrim.
- SVG does objects well, characters passably → object-forward illustration.

---

## Unreleased
_Add the next batch here, then bump the version._
