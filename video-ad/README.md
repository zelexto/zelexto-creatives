# Zelexto reel: "That's where we come in"

A 30 s, 1080×1920, 60 fps motion-graphic ad. It is coded in HTML/CSS/JS, rendered frame by frame with headless Chrome, and has an original synthesized soundtrack.

## Output
- `out/zelexto-reel-9x16.mp4`: the final reel (H.264 + AAC)
- `out/zelexto-reel-cover.jpg`: the end-card frame, for use as the cover
- `out/soundtrack.wav`: the soundtrack on its own

## Storyboard
| Time | Beat |
|---|---|
| 0–6 s | Hook on Ink: "Your business looks good…" → "But is it actually *working?*" → pain chips (No leads / Weak branding / Outdated website / Manual workflows) |
| 6–8.7 s | Violet wipe with a lime edge → "That's / where / *we* / come in." over orbit rings |
| 8.7–21.9 s | Five services: Websites (coverflow of real portfolio sites) · Apps (phone trio) · Brand (photos, palette, type) · Content (a wall of real Zelexto ads) · AI agents (automation flow) |
| 22–25.4 s | Canvas: "With Zelexto → More *clarity / consistency / growth*." |
| 25.4–30 s | End card: zelexto.studio · Build boldly. Ship *fast.* · lime CTA "Book a free consultation" |

## Re-render
```bash
npm install
node render.js stills 3 12 27      # spot-check frames → out/stills/
node audio.js                      # → out/soundtrack.wav
node render.js frames 60           # → frames/ (about 90 s)
ffmpeg -framerate 60 -i frames/%05d.jpg -i out/soundtrack.wav -c:v libx264 -preset slow -crf 17 \
  -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 256k -shortest out/zelexto-reel-9x16.mp4
```
You can also open `ad.html` in Chrome to preview it live in a loop, or add `?t=12.5` to freeze on one moment.
All timings are in `ad.html` (`T`, `SV[].t0/t1`, `chipT`, …). The SFX cue times are in `audio.js`.

## Asset credits
- `assets/work/`: Zelexto portfolio screenshots (from zelexto-landing)
- `assets/creatives/`: Zelexto's own ad creatives (from gallery/)
- `assets/photos/`: CC0 photos from StockSnap.io, found through Openverse (no attribution required)
- Fonts: Instrument Serif, Geist and Geist Mono (SIL OFL, from Google Fonts)
- Audio: synthesized from scratch in `audio.js`, so there are no licensing issues
