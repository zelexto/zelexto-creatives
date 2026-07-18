# Pre-export QA checklist

Run through this while **looking at each rendered image**. If any fails, fix and re-render.

## Brand
- [ ] Logo is the **text wordmark only** (no circle mark); `.studio` gradient intact.
- [ ] Exactly **one italic-violet** word in the headline.
- [ ] **Lime** appears only on CTA + status dot (never a large fill).
- [ ] Background is warm off-white `#F5F4F0` (canvas) — not pure white.
- [ ] 70/20/8/2 balance holds (mostly ink/canvas, violet accent, lime spark).

## Layout / legibility
- [ ] No overlap: headline ↔ mockup ↔ CTA ↔ footer all clear.
- [ ] Sub-text wraps clear of any device that bleeds in.
- [ ] Full-bleed background screenshots are blurred+darkened; headline dominates.
- [ ] Light-site backgrounds have a strong enough top scrim (wordmark legible).
- [ ] Critical content inside a ~40px safe zone from every edge.
- [ ] Not all-black (→ JS error) and fonts loaded (Instrument Serif + Geist, not fallback).

## Content
- [ ] Copy matches intent; generic vs café wording correct.
- [ ] Price shown only where intended (no price on cold ads).
- [ ] No fabricated stats/testimonials presented as real.
- [ ] One clear CTA.

## Export
- [ ] Master PNG @2x (2160×2700) rendered.
- [ ] Upload JPG created (`sips -s format jpeg -s formatOptions 88 -z 1350 1080 in.png --out out.jpg`).
- [ ] JPG < 1 MB (Meta-safe).
- [ ] Filed in `gallery/<set>/` and logged in `CHANGELOG.md`.
