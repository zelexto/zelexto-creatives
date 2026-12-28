# Zelexto story reels (development + AI positioning)

All reels are 9:16, 1080×1920, 60 fps and ~28 s, with an original synthesized soundtrack. Each folder holds:
`ad.html` (the animation, previewable in Chrome; add `?t=12` to freeze), `audio.js` (sound cues), `assets/`
(CC0 photos from Openverse/StockSnap) and `out/` (the mp4 and a review sheet).

| Folder | Hook | Offer | CTA |
|---|---|---|---|
| `still-loading/` | An outdated site that stalls → "Your website should *sell*, not stall." | Website rebuilds, responsive, SEO-ready | Get a free website audit |
| `idea-to-app/` | "Everyone has an app *idea*. Few *ship* it." → Sketch / Design / Build / Ship | Mobile & web apps | Book a free consultation |
| `2am-ai-agent/` | 2:13 AM enquiries → "Unless your AI agent is *awake*." | AI agents and automation | Book a free AI consultation |
| `websites-that-move/` | "Your website is a *brochure*. It could be an *experience*." → 5 live concepts | Animated websites and web apps | Book a free consultation |

All the sites and apps shown in these reels (LUMA, Northfold, Fieldwork, OFFBEAT, Orbitly, Slotly, Sharma Interiors) are original
fictional mockups, tagged "CONCEPT". They are not client work.

## Build
```bash
node lib/render.js videos/<name> stills 2 8 15   # spot-check frames → out/stills/_sheet.jpg
node lib/render.js videos/<name> build 60        # frames + audio + mp4 + review sheet
```
Shared engine: `lib/core.js` (timeline helpers, end card), `lib/core.css` (brand tokens, devices), `lib/synth.js` (sound kit).
