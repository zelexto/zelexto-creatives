# Zelexto Creatives

The creative engine for Zelexto — **HTML/CSS poster & ad templates** rendered to pixel-perfect
images with headless Chrome, plus the **brand rules** and **copy system** that keep every batch
on-brand and improving over time.

> Studio: zelexto.studio · Web · Apps · Brand · AI · Kochi (09°56′N)

---

## Why this exists
Instead of hand-designing every social post, ads and carousels are **coded once as templates** and
rendered to images. Change the data → re-render → dozens of consistent, premium creatives. The
`rules/` folder is the memory: every design decision and every mistake we've fixed lives there, so
next month's work starts at this month's quality.

## Repo map
```
zelexto-creatives/
├── rules/                 # ⭐ the design system + hard-won lessons (read first)
│   ├── DESIGN-SYSTEM.md    # tokens, colour ratio, type, logo, device specs
│   ├── POSTER-RULES.md     # layout conventions, do/don'ts, LESSONS/pitfalls
│   ├── COPY-RULES.md       # voice, hook library, CTA list, price logic
│   └── CHECKLIST.md        # pre-export QA
├── brand/
│   ├── zelexto-brand-guidelines.md
│   └── zelexto-offer.md    # public-safe offer/positioning for copy
├── engine/                # the machine
│   ├── *.html              # templates (see "Templates" below)
│   ├── shoot.js            # capture site screenshots → engine/shots/ (gitignored)
│   └── render-*.js         # render a template set → engine/out-*/ (gitignored)
├── gallery/               # curated JPGs of everything shipped + copy sheets
├── references/            # specs & notes
├── CHANGELOG.md           # every batch + what improved
└── package.json           # npm scripts
```

## How to render (quick start)
```bash
npm install                # puppeteer-core (uses your installed Google Chrome)
npm run shoot              # 1) capture site screenshots into engine/shots/
npm run ads-generic        # 2) render a set → engine/out-generic/*.png
```
`shoot.js` and the render scripts point to Chrome at
`/Applications/Google Chrome.app/Contents/MacOS/Google Chrome` — change the `CHROME` const if your
path differs. Templates read `engine/shots/<site>/desktop-hero.png` etc., so **shoot before render**.

Export to JPG for upload with macOS `sips` (see CHANGELOG for the one-liner) or any converter.

## Templates (`engine/`)
| File | What it renders |
|---|---|
| `poster3.html` | Café poster — editorial (hook + laptop/phone + pills + CTA) |
| `poster-impact.html` | Impact poster — giant bold word, floating tags, 3D mockup, CTA bar |
| `posters-lib.html` | 4 layouts: split / fullbleed / center / cover |
| `posters-fun.html` | Viral: roast, transfer, scoreboard, menu, match, breaking, tierlist |
| `posters-style.html` | Wrapped, receipt, search, big-stat, testimonial, poll |
| `posters-hooks.html` | 404, chat, boarding pass, versus table, price tag, terminal |
| `posters-brand.html` / `posters-brand2.html` | Studio IG brand posts (manifesto, services, memes…) |
| `carousel-info3.html` | Educational carousel — characters + objects, grid, dark/canvas |
| `ads.html` | Meta ads set A (10 core) — compare, search, portfolio, price… |
| `ads2.html` | Meta ads set B (30) — split, overlay, big-type, duo, quote, steps |
| `ads-generic.html` | Generic all-business ads — monitor + laptop + mobile mockups |

Earlier iterations (`poster.html`, `poster2.html`, `carousel*.html`, `posters-brand.html`) are kept
for reference; the files in the table are the current-best.

## Versioning
- **Design system + engine:** semver (`v1.0.0`). Bump on token/rule changes; tag releases.
- **CHANGELOG.md:** one entry per batch / improvement.
- **On-artwork:** each creative carries a `/01 · MMXXVI` stamp.

## Golden rules (full list in `rules/`)
- Text-only `zelexto.studio` logo — **no circle mark**.
- One **italic-violet** emphasis word per headline.
- **Lime** only on CTA + status dot. **70/20/8/2** Ink/Violet/Canvas/Lime.
- Warm off-white (`#F5F4F0`), never pure white.
- Let the **work be the hero** — show real site screenshots on monitor/laptop/phone.
- **Always review each rendered image** and fix before shipping.
