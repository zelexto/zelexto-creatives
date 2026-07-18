# Zelexto Design System (creatives)

The tokens and specs every template uses. Full brand context: `brand/zelexto-brand-guidelines.md`.

## Colour tokens
```
--ink:        #0B1020   /* primary dark surface (70%) */
--ink-deep:   #06091A   /* gradient depths */
--canvas:     #F5F4F0   /* warm off-white (never pure white) */
--violet:     #6C5CE7   /* primary accent (20%) */
--violet-soft:#8B7BF0   /* italic emphasis on dark */
--violet-deep:#4A3DC9   /* gradient ends / shadows */
--lime:       #D4FF4F   /* spark (2%) — CTA + status dot ONLY */
--graphite:   #5B6475   /* muted text / dividers */
--graphite-soft:#8B95A8 /* low-emphasis on dark */
```
**70 / 20 / 8 / 2** — Ink / Violet / Canvas / Lime. Too much lime = gaming; too much violet =
generic SaaS. Lime is never a large fill.

## Themes (per-artwork background)
- `dark` → Ink `#0B1020`
- `canvas` → `#F5F4F0`
- `gradient` → `radial-gradient(125% 95% at 50% -6%, #4636b0, #241d63 34%, #0e1230 70%, #0B1020)`
- `violet` (statement posts) → `linear-gradient(150deg,#7A6BF0,#5A48D6 46%,#3a2f8f)` — on this, the
  italic emphasis word flips to **lime** and `.studio` in the logo flips to lime.

## Typography
- **Display / headlines / logo:** Instrument Serif, 400. Italic only for the emphasis word.
- **Body / UI / CTA:** Geist (300–900).
- **Micro-labels:** Geist Mono, uppercase, letter-spacing 0.2em.
- **The signature move:** exactly **one italic-violet word** per headline. Never two.
- Headline tracking `-0.025em`, line-height ~1.0–1.14.

## Logo (critical)
- **Text wordmark only:** `zelexto` (Canvas/Ink) + `.studio` (violet gradient `#6C5CE7→#8B7BF0`).
- **NO circle "z." mark** in creatives. (Removed v1 — it read as clutter.)
- Instrument Serif *italic*, ~27px, bottom-left. On violet bg, `.studio` → lime.

## Devices (mockups — let the work be the hero)
All carry violet-tinted shadows on dark, neutral+violet on canvas.
- **Browser card:** rounded 14px, 38px top bar (3 dots + `zelexto.studio/<site>` url pill).
- **Laptop:** screen (10px pad) + wider base bar (`margin:0 -34px`) + notch.
- **Monitor:** screen (12px pad) + neck (74×46) + base (44% width, rounded bottom).
- **Phone:** rounded 32–34px, dynamic-island, mobile screenshot.
- Shadows: dark → `drop-shadow(0 40px 70px rgba(108,92,231,.3)) drop-shadow(0 16px 34px rgba(0,0,0,.5))`.
- Tilt 3–8° for movement; overlap devices for a "responsive" trio (monitor + laptop + phone).

## Atmosphere / micro-elements
- Soft radial **violet glow** on dark (blur ~30, low opacity). One or two, never aggressive.
- Optional technical **grid** overlay (60–64px, ~0.03–0.045 opacity lines).
- Lime **status dot** with `0 0 8px lime` glow.
- Geist Mono stamps: `/01`, `MMXXVI`, `09°56′N`.

## Formats
- **4:5 · 1080×1350** — primary feed / ads (default).
- **1:1 · 1080×1080** — legacy grid.
- **9:16 · 1080×1920** — stories/reels.
- Render at `deviceScaleFactor: 2` → 2160×2700 masters; export JPG for upload.
