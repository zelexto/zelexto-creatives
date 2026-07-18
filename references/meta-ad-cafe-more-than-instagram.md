# Meta Ads Static Creative — Design Specification

**Campaign:** Zelexto for Cafés & Restaurants
**Concept:** "Your Café Deserves More Than Just Instagram."
**Objective:** Website leads from café / restaurant / bakery owners
**Format:** Meta Feed static (single image)
**Version:** /01 · Built to Zelexto Brand Guidelines v1.0

---

## 1. Canvas & Format

| Property | Value |
|---|---|
| **Primary size** | **1080 × 1350 px (4:5)** — highest vertical real-estate allowed in Meta Feed; maximum scroll-stop |
| Alt size | 1080 × 1080 (1:1) — reuse for legacy feed; compress mockup zone by 220px |
| Resolution | 72 ppi, sRGB, export @2x (2160 × 2700) |
| Safe zone | Keep all critical content within 40px of every edge (Meta UI overlap) |
| Background | Ink `#0B1020`, full bleed |

**Why 4:5, not 3:4 or square:** 4:5 is the tallest ratio Meta serves un-cropped in-feed. It maximizes headline scale and lets the laptop + phone mockup breathe without clutter — the brand's "restraint / one hero element" principle.

---

## 2. Grid System

**Column grid (Figma layout grid):**
- Columns: **6**
- Left/Right margin: **80 px**
- Gutter: **24 px**
- Column width: **≈134 px** ( (1080 − 160 − 5×24) / 6 )
- Content width: **920 px**

**Baseline / spacing grid:**
- Base unit: **8 px** (all spacing is a multiple of 8)
- Baseline rows: 8px grid overlay for vertical rhythm

**Margins (frame padding):**
| Edge | Value |
|---|---|
| Top | 72 px |
| Bottom | 72 px |
| Left | 80 px |
| Right | 80 px |

Content live area: **920 × 1206 px** (x: 80→1000, y: 72→1278).

---

## 3. Vertical Layout Zones

Stacked top → bottom inside the live area. Gaps use the 8px scale.

| Zone | Content | y-range (px) | Height |
|---|---|---|---|
| **A — Header rail** | Eyebrow micro-label (L) · coordinate + version stamp (R) | 72 → 104 | 32 |
| *gap* | | | 56 |
| **B — Headline** | 3-line hero, one italic word | 160 → 412 | 252 |
| *gap* | | | 48 |
| **C — Mockup stage** | Laptop (back-right) + phone (front-left), tilted, shadows | 460 → 852 | 392 |
| *gap* | | | 56 |
| **D — Supporting copy** | 2–3 lines Geist, max-width 600 | 908 → 1004 | 96 |
| *gap* | | | 40 |
| **E — CTA** | Lime pill button | 1044 → 1112 | 68 |
| *gap* | | | flexible |
| **F — Footer rail** | Logo lockup (L) · live dot + tagline (R) | 1234 → 1278 | 44 |

> Total is intentionally slightly under 1206 to preserve optical bottom breathing room. If tightening is needed, remove from the C→D gap first, never from margins.

---

## 4. Typography

Fonts: **Instrument Serif** (display/italic), **Geist** (body/UI), **Geist Mono** (micro-labels).

| Element | Font | Size / Line-height | Weight | Tracking | Color |
|---|---|---|---|---|---|
| **Eyebrow label** | Geist Mono | 12 / 16 | 500 | +0.22em, UPPERCASE | Graphite Soft `#8B95A8` |
| **Coordinate + version** | Geist Mono | 11 / 16 | 400 | +0.20em, UPPERCASE | Graphite `#5B6475` |
| **Headline** | Instrument Serif | **68 / 72** | 400 | −0.025em | Canvas `#F5F4F0` |
| **Headline emphasis word** | Instrument Serif *Italic* | 68 / 72 | 400 | −0.025em | Violet Soft `#8B7BF0` |
| **Supporting copy** | Geist | 19 / 30 | 400 | −0.01em | Graphite Soft `#8B95A8` |
| **CTA button label** | Geist | 17 / 20 | 600 | +0.02em | Ink `#0B1020` |
| **Logo wordmark** | Instrument Serif Italic | 26 | 400 | 0 | Canvas + violet gradient on ".studio" |
| **Footer tagline** | Geist Mono | 11 / 16 | 400 | +0.20em, UPPERCASE | Graphite `#5B6475` |

### Headline treatment (the signature move)

```
Your Café Deserves
More Than Just
Instagram.
```

- Italicize exactly **one** word: **"More"** → Instrument Serif Italic, Violet Soft `#8B7BF0`.
- Everything else Canvas `#F5F4F0`, roman.
- Line breaks are manual (hard returns) — do NOT let auto-width rewrap. Three lines, left-aligned.
- Set optical kerning; leading is tight (72 on 68) for the editorial stacked look.
- The full stop after "Instagram." stays — it's a period of finality, on-brand punchiness.

---

## 5. Color Usage (applies the 70/20/8/2 rule)

| Role | Token | Hex | Where |
|---|---|---|---|
| **70% — Ink** | Ink | `#0B1020` | Full background |
| Atmosphere | Ink Deep → Violet | `#06091A` / `#6C5CE7` | One soft radial glow, top-right, behind mockup |
| **20% — Violet** | Violet Soft / Violet | `#8B7BF0` / `#6C5CE7` | Italic word, mockup UI accents, orbit line, ".studio" gradient |
| **8% — Canvas** | Canvas | `#F5F4F0` | Headline, mockup screen surfaces |
| **2% — Lime** | Lime | `#D4FF4F` | CTA button fill + one live-status dot only |

**Radial atmosphere (single, subtle):**
- Position: centered near x:820 y:380 (behind laptop, top-right bias)
- Type: radial gradient, `#6C5CE7` @ 22% opacity → transparent
- Diameter: ~760px, heavy blur (Figma layer blur ~40) — atmospheric, never a hard shape.
- A second, tighter `#06091A` vignette at corners deepens the frame edges.

**Orbit line (optional signature, keep faint):**
- One soft Bezier curve, Violet `#6C5CE7`, 2.5px stroke, opacity 0.5.
- Enters from behind the phone (bottom-left), sweeps up behind the laptop and off the top-right.
- Lime dot marks its start near the phone; do not let it cross the headline or CTA.

**Rule check:** Lime appears in exactly two places (CTA + one status dot). Do not add lime anywhere else — it must read as premium editorial, not electric.

---

## 6. Mockup Stage (Zone C)

Shows a **Zelexto-built café website** on two devices. The website is the product — so here mockups may occupy up to ~35% of the frame (the product-showcase exception), still clean and uncluttered.

### 6.1 Laptop (back layer)
- Device: minimal 16:10 laptop, thin bezel, dark aluminum body, no brand logo.
- Size: ~640px wide, positioned back-right (right edge ≈ x:1010, allowed to bleed 10px off-canvas right).
- Tilt: **6°** clockwise (per brand 5–8° rule).
- Screen content: café website **hero + nav** (see 6.3).
- Shadow: `0 30px 60px rgba(108,92,231,0.30)` violet-tinted + `0 8px 20px rgba(0,0,0,0.45)`.

### 6.2 Phone (front layer, overlaps laptop lower-left)
- Device: minimal edge-to-edge phone, ~230px wide, no notch branding.
- Tilt: **−6°** (counter-clockwise) so the two devices angle toward each other.
- Position: front-left, overlapping the laptop's lower-left corner by ~40%; bottom may bleed 8px off-canvas.
- Screen content: café website **menu / gallery** mobile view (see 6.3).
- Shadow: `0 24px 48px rgba(108,92,231,0.32)` + soft dark ambient. Cast a subtle contact shadow where it overlaps the laptop for depth.

### 6.3 Café website UI (what's on the screens) — "Café Aroma" sample
Design one coherent site; show hero on laptop, menu/gallery on phone.

**Laptop screen (desktop hero):**
- Top nav: left = "Café Aroma" (Instrument Serif Italic, Canvas). Right = links `Menu · Gallery · Visit · Contact` (Geist, 11px, Graphite Soft) + a small Violet pill button "Reserve".
- Hero: warm dark or canvas section, large serif line e.g. *"Slow mornings, good coffee."* with one violet italic word.
- One thin violet divider + a lime "Open now" status dot with hours.
- Keep it minimal: nav + hero + one CTA. No photos of people (no stock).

**Phone screen (mobile menu/gallery):**
- Sticky mini-nav with hamburger + "Café Aroma".
- Section header "Menu" (serif), 3–4 clean menu rows (item / price in Geist), price in Canvas.
- Below: a 2×2 gallery grid of abstract warm-tone / product-color swatches (flat color blocks or stylized coffee imagery — NOT stock photos), rounded 12px.
- A violet "Get directions" button pinned near bottom.

> The two screens must clearly read as the *same brand's site* — proves the "one beautiful place for menu, gallery, location, contact" promise.

---

## 7. Supporting Copy (Zone D)

```
Give your customers one place to explore your menu,
gallery, location, and contact details — beautifully
designed for every device.
```

- Geist 19/30, Graphite Soft `#8B95A8`, left-aligned, max-width **600px** (≈ 4.5 columns).
- Optional: set "one place" OR "every device" in Canvas `#F5F4F0` (500 weight) for a single emphasis lift — keep it to one phrase, do not italicize (italic belongs to the headline only).

---

## 8. CTA Button (Zone E)

| Property | Value |
|---|---|
| Style | Solid pill |
| Fill | Lime `#D4FF4F` |
| Label | "Book a Free Consultation" |
| Label style | Geist 17, 600, Ink `#0B1020`, +0.02em |
| Padding | 20px vertical, 32px horizontal (Auto Layout) |
| Corner radius | Fully rounded (height/2 ≈ 34px) |
| Width | Hug contents (≈ 300px), left-aligned to grid |
| Shadow | `0 12px 30px rgba(212,255,79,0.20)` — soft lime glow, subtle |
| Optional | Small Ink arrow "→" 8px after label, or a lime→canvas micro-detail. Keep restrained. |

Alignment: left edge aligns with headline/copy left edge (x:80) for a clean vertical spine.

---

## 9. Footer Rail (Zone F)

- **Left:** Zelexto logo lockup — mark ("z." in ring) + wordmark `zelexto.studio`.
  - ".studio" carries the violet gradient `#6C5CE7 → #8B7BF0`.
  - Wordmark ~26px; total lockup ~150px wide. Bottom-left per brand signature.
- **Right:** Live dot + micro-label.
  - Lime `#D4FF4F` status dot (8px) with `0 0 8px lime` glow.
  - Text: `NOW BOOKING · 09°56′N` — Geist Mono 11, +0.20em, Graphite `#5B6475`.

---

## 10. Component Hierarchy (visual layering, back → front)

```
AD_1080x1350 (frame, Ink fill)
├── 00_bg_atmosphere
│   ├── radial_violet_glow (blur)
│   └── corner_vignette
├── 01_orbit_line (violet bezier + lime start dot)   [optional, faint]
├── 02_header_rail
│   ├── eyebrow_label        (left)
│   └── coord_version_stamp  (right)
├── 03_headline_block
│   └── headline_text (3 lines; "More" = italic violet)
├── 04_mockup_stage
│   ├── laptop  (back, +6°, violet shadow)
│   │   └── screen_desktop_cafe_site
│   └── phone   (front, −6°, violet shadow)
│       └── screen_mobile_cafe_site
├── 05_supporting_copy
├── 06_cta_button (lime pill)
└── 07_footer_rail
    ├── logo_lockup       (left)
    └── live_dot + label  (right)
```

**Z-order note:** mockup_stage sits above atmosphere but below no text; ensure headline and CTA never overlap devices (whitespace separation is the point).

---

## 11. Suggested Auto Layout Structure (Figma)

Root frame is fixed size; interior uses a vertical Auto Layout spine with two "escape" absolute-positioned layers (atmosphere + mockup stage) so they can bleed and tilt.

```
AD_1080x1350   [Frame · Fixed 1080×1350 · fill Ink · clip content ON]
│
├── bg_atmosphere        [Absolute position · ignore layout · full bleed]
├── orbit_line           [Absolute position · ignore layout]
│
├── content_spine        [Auto Layout ▼ Vertical]
│     • Direction: Vertical
│     • Padding: 72 T / 80 R / 72 B / 80 L
│     • Item spacing: use "Auto" OR fixed per-gap (see below)
│     • Width: Fill (1080) · Height: Fill (1350)
│     • Align: Top-Left
│
│     ├── header_rail        [Auto Layout ► Horizontal · Space Between · Fill width · Hug height]
│     │     ├── eyebrow_label        [Hug]
│     │     └── coord_version_stamp  [Hug]
│     │
│     ├── (spacer 56)         [or set spine gap]
│     │
│     ├── headline_block      [Auto Layout ▼ · Hug height · Fill width]
│     │     └── headline_text        [Fill width]
│     │
│     ├── mockup_slot         [Fixed height 392 · Fill width]
│     │     └── (mockup_stage is absolute — see below; slot just reserves vertical space)
│     │
│     ├── supporting_copy     [Text · max-width 600 · Fill→Fixed 600 · Hug height]
│     │
│     ├── cta_button          [Auto Layout ► Horizontal · Hug · Pad 20×32 · radius full · fill Lime]
│     │     ├── label
│     │     └── arrow (optional)
│     │
│     └── footer_rail         [Auto Layout ► Horizontal · Space Between · Fill width · Hug height · pinned bottom via spine]
│           ├── logo_lockup   [Hug]
│           └── live_status   [Auto Layout ► · Hug · gap 8 · center]
│                 ├── lime_dot
│                 └── label
│
└── mockup_stage         [Absolute position · overlaps mockup_slot region · clip OFF so shadows/tilt bleed]
      ├── laptop  [rotate +6°]
      │     └── screen_desktop_cafe_site  [nested Auto Layout ▼: nav row + hero]
      └── phone   [rotate −6°]
            └── screen_mobile_cafe_site   [nested Auto Layout ▼: mini-nav + menu rows + gallery grid + button]
```

**Resizing behavior:**
- `content_spine`: Fill × Fill.
- Text blocks: Fill width, Hug height.
- `cta_button`, rails' children: Hug.
- Devices: fixed size, rotated; keep in an absolute stage so Auto Layout doesn't fight the tilt.

**Spacing tokens to apply as spine gaps (top→bottom):** 56, 48, 56, 40, then push footer to bottom (set spine to "Space Between" only if you convert gaps to fixed spacers; otherwise use explicit spacer frames of 56/48/56/40 px).

---

## 12. Effects & Depth Reference

| Element | Effect |
|---|---|
| Laptop shadow | `0 30px 60px rgba(108,92,231,0.30)` + `0 8px 20px rgba(0,0,0,0.45)` |
| Phone shadow | `0 24px 48px rgba(108,92,231,0.32)` + soft ambient |
| CTA glow | `0 12px 30px rgba(212,255,79,0.20)` |
| Radial atmosphere | `#6C5CE7` @22% → transparent, layer blur ~40 |
| Live dot | fill Lime + `0 0 8px #D4FF4F` glow |
| Screen inner | 1px inset `rgba(255,255,255,0.06)` top edge for glass realism |

---

## 13. Scroll-Stop Rationale

1. **Instant contrast:** deep Ink + a single violet glow reads as premium and "different" in a bright feed.
2. **Big serif headline** with one violet italic word = editorial, not template.
3. **Named tension:** "More Than Just Instagram" challenges the viewer's status quo in the first second.
4. **Proof in one glance:** laptop + phone showing a real café site answers "what do I get?" immediately.
5. **Single lime CTA** is the only bright spark — the eye lands on the action.

---

## 14. Pre-Export Checklist

- [ ] Exactly **one** italic word in the headline (violet).
- [ ] Lime used in **only two** places (CTA + status dot).
- [ ] Canvas is warm off-white `#F5F4F0`, never pure white.
- [ ] Logo lockup bottom-left; ".studio" gradient intact.
- [ ] Mockups tilted 6° / −6°, violet-tinted shadows present.
- [ ] No stock photos, no extra icons, no clutter.
- [ ] All critical content inside 40px safe zone.
- [ ] Fonts outlined OR embedded before hand-off; export @2x PNG (2160×2700) + a compressed JPG (<1MB) for upload.
- [ ] Test legibility of headline + CTA at ~420px preview width (mobile feed size).

---

*Spec built to Zelexto Brand Guidelines v1.0 · Kochi · MMXXVI*
