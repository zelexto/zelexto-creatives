# Poster & Ad Rules

Layout conventions + the **lessons we've paid for**. Read the Lessons section before every new
batch — it's how quality compounds.

## Composition principles
- **One hero element** per creative (a headline, a mockup, a number — not all three fighting).
- **Generous whitespace.** Restraint is the brand.
- **The work is the hero:** show real website screenshots on monitor/laptop/phone whenever possible.
- **Vary text placement** — don't centre everything. Use left-aligned splits, bottom-left overlays,
  big-type columns. A feed of identical centred posters looks like a template.
- Consistent **header rail** (eyebrow micro-label left + stamp right) and **footer** (wordmark
  bottom-left + live-dot/coord right).

## Proven layouts (archetypes)
| Layout | Use for | Key spec |
|---|---|---|
| Editorial | premium hook + mockup | headline top, laptop+phone, pills, CTA |
| Impact | scroll-stop | giant bold word + lime underline, floating tags, 3D mockup, CTA bar |
| Split | editorial ads | text-left column (≤440px), mockup bleeding off the right |
| Overlay | bold statement | screenshot **blurred + darkened** as backdrop, headline bottom-left |
| Big-type | type-led | huge left headline, small device in a corner |
| Trio | "responsive" / every screen | monitor (back) + laptop (left) + phone (front), same site |
| Monitor/Laptop hero | offer / clean | one device centred, headline above, CTA below |
| Portfolio wall | trust | 3 different sites across monitor + browser + phone |
| Statement / price / scarcity | offer | giant lime number/price, minimal |
| Carousel | education | grid bg, character + object per slide, dark & canvas variants |

## Do
- ✅ Text-only logo; one italic-violet word; lime only on CTA + status dot.
- ✅ Leave clear space between headline / mockup / CTA — verify no overlaps.
- ✅ Blur+darken any full-bleed background screenshot so the headline dominates.
- ✅ Keep the split text column narrow (≤440px) and push the mockup **off the right edge**.
- ✅ Render → **look at every image** → fix → export. Never ship unseen.

## Don't
- ❌ Circle "z." logo mark. ❌ Two italic words. ❌ Lime as a large fill.
- ❌ Pure white. ❌ Icon-checklist "50% OFF" agency clutter.
- ❌ Let a mockup or CTA overlap the headline/sub-text.
- ❌ Fabricated statistics or testimonials presented as real (frame aspirational copy as such).

---

## ⭐ LESSONS / pitfalls (append after every batch)

### Rendering pipeline
- **Apostrophes in template JS strings:** use a real `'` (U+2019), **never** `\\'`. A bad escape is
  a syntax error that makes the whole script throw → the poster renders **all-black**. If a render
  is solid black, check for a JS error first.
- **Fonts:** `@import` Google Fonts in the template, then in the render script
  `await page.evaluateHandle('document.fonts.ready')` + ~500–700ms settle before screenshot, or type
  renders in fallback fonts.
- **Emoji** render in full colour in headless Chrome on macOS — safe to use as accents.
- **Screenshot before render:** templates read `shots/<site>/desktop-hero.png`; run `shoot` first.
- Use `deviceScaleFactor: 2` for crisp 2160×2700 masters. Screenshot the `.stage` element, not the
  full page.

### Layout fixes we made
- **Overlay competing text:** a raw site screenshot behind a headline competes badly. Fix:
  `filter: blur(4px) brightness(0.6)` + a strong dark gradient scrim (top ~0.9, mid ~0.7, bottom
  ~0.95). The site becomes atmosphere; the headline wins.
- **Split overlap:** sub-text ran under the mockup. Fix: text column width ≤430–440px, mockup
  `right:-120…-150px`. Verify the sub-text wraps clear of the device.
- **CTA vs mockup:** price-hero CTA overlapped the monitor base. Fix: shrink/raise the device and
  keep ≥80px clearance above the CTA.
- **Light-site full-bleed:** on a light screenshot the top wordmark washes out. Fix: strengthen the
  top scrim (~0.82) so top elements stay legible.
- **Copy/mockup on first drafts:** supporting copy overlapped the laptop base — nudge copy+CTA down.

### Illustration
- Hand-coded SVG does **objects** (browsers, phones, badges, rockets, monitors) beautifully with
  gradients + soft shadows + highlights. It does **characters** only passably. Prefer object-forward
  scenes; use simple characters sparingly. For rich character art, an illustrator / image-gen tool
  is needed — the slide frames are built to drop art in.

*(Add the next lesson here → then bump CHANGELOG.)*
