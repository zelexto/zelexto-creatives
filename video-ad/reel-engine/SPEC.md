# Zelexto reel engine: spec format

A reel is **one JSON file**: `reel-engine/reels/<YYYY-MM-DD>/spec.json`. The engine (`engine.js` + `engine.css`,
built on `../lib/core.js`) turns it into a 1080×1920 motion-graphic video. The soundtrack (`audio-from-spec.js`
→ `../lib/synth.js`) is generated from the **same timings**, so you never write audio cues by hand.
Everything is local: no network, no online tools.

```
reel-engine/
  engine.js  engine.css        scene library (all types below)
  audio-from-spec.js           soundtrack from spec (seeded per date)
  build-reel.js  build-all.sh  CLI
  reels/<date>/spec.json       ← you write only this
  reels/<date>/ad.html         thin page, generated (do not edit)
  reels/<date>/audio.js        thin, generated (do not edit)
  examples/all-types/spec.json one example of every type (rendered sheet in out/stills/)
```

## Workflow (for each date)

```bash
cd video-ad
node reel-engine/build-reel.js init 2026-12-14     # scaffold + draft spec from content-plan beats (placeholders!)
#   … edit reels/2026-12-14/spec.json …
node reel-engine/build-reel.js check 2026-12-14    # types, required params, 20–35 s total, 1 emphasis word per title line
node reel-engine/build-reel.js stills 2026-12-14   # contact sheet: reels/<date>/out/stills/_sheet.jpg (3 frames/scene + end)
#   LOOK at the sheet (and single stills in out/stills/t-*.jpg). Fix overflow, overlaps, empty frames, tiny text.
node reel-engine/build-reel.js build 2026-12-14    # 30 fps mp4 + _review-sheet.jpg, copied to content-plan/assets/reels/<date>.mp4
./reel-engine/build-all.sh                          # every date with a spec, at most 2 renders at a time
```
Stills at chosen times: `node reel-engine/build-reel.js stills <date> 0.5 3 7.2`. Preview live: open `reels/<date>/ad.html`
in Chrome (loops; add `?t=12.5` to freeze). If you open it without file-access flags, the page uses the inline copy
of the spec, which `build-reel.js sync|stills|build` refreshes.

Dates whose content-plan reel has `existing_asset` (12-13, 12-20, 12-23, 01-10, 01-17) are hand-made. `build` skips them unless you pass `--force`.

## Top level

```json
{
  "date": "2026-12-14",                // required; seeds the music (key, chords, bpm)
  "pillar": "MYTH",                    // optional; picks the music mood (FUN/FESTIVE→comic, MYTH/PULSE→dark, else bright)
  "title": "AI built your app. Now what?",   // optional, informational
  "scenes": [ { "type": "...", "dur": 3.0, ... }, ... ],
  "end": { "tag": "AI is a tool. | Not a *team.*", "cta": "Comment \"PROTO\"", "icon": "comment" },
  "audio": { "mood": "dark", "bpm": 104 }    // optional overrides
}
```

Rules that the checker enforces or that the reviewer will reject:
- **Total length 20–35 s.** That is the sum of the scene `dur`s plus `end.dur` (default 4.4).
- **The hook is visible by 0.5 s.** Scene 0 must be `hook`, or any type with a `title` (titles start at 0 s).
- **Text markup:** `*word*` = the ONE violet-italic emphasis word per line (lime on `bg:"violet"`). `|` = a line break,
  with spaces around it: `"Your website should | *sell*, not stall."`. `*two words*` works, but brand rules want one word.
- **No invented stats.** Use only numbers that are in the script (prices, times, years).
- **CONCEPT/demo labels.** Fictional sites, apps and chats need `"concept": true`. Fake data needs `"demo": "Demo data"`.
- Lime is only for the end-card CTA and status dots. Don't ask for lime anywhere else.
- Real brands: you may name them in copy ("Like Amazon"), but never mimic their logos or UI.

### Timeline and transitions
Scenes play back to back. Scene *i* starts at the sum of the earlier `dur`s. Every time inside a scene (`at`, `gap`, …)
is **local**: seconds from the start of that scene. The scene after a transition is visible a little early
(push 0.3 s, whip 0.18 s, zoom 0.25 s, fade 0.35 s); wipe and circle cover the cut.

`tr` = how this scene **enters**: `push` (vertical slide) · `whip` (fast horizontal + motion blur) · `zoom`
(old scales up and out, new settles in) · `wipe` (diagonal panel with a lime edge, Z.wipeT) · `circle` (expanding circle,
Z.circleT) · `fade` · `cut`. If you leave it out, the engine cycles push, whip, circle, push, wipe, whip, zoom.
Mix them, and put a `whip` or `zoom` on punchlines. `end.tr` defaults to `circle`.

### Common params (every scene type)
| param | meaning |
|---|---|
| `type`, `dur` | required. `dur` in seconds (2.4–8 is typical; give text 1 s per ~3 words) |
| `tr` | entry transition (see above) |
| `bg` | `ink` · `black` · `canvas` · `gradient` (violet radial) · `violet` (brand violet + orbit rings; emphasis turns lime). Default depends on type |
| `photo`, `photoDim` (0.38), `photoBlur` (2) | full-bleed photo backdrop under a dark shade, e.g. `"photos/night.jpg"` |
| `dots`, `glow` | `false` removes the dot grid / drifting violet glows |
| `label`, `labelDot` | mono micro-label above the title (`"Prediction 1"`); `labelDot:true` adds a lime status dot |
| `title` | serif headline at the top. String, or a list that swaps mid-scene: `[{"text":"…","at":0},{"text":"…","at":3.2}]` |
| `titleSize` | px, default 96 (use 80–110; 3 lines max) |
| `vo` | kinetic word-by-word captions at the bottom: the script's VO line. String or `[{"text","at"}]`. A leading `Client:` / `Developer:` becomes a speaker tag. Quotes are stripped |
| `voAt` | when a string `vo` starts (default 0.35) |
| `concept` | `true` → "CONCEPT" pill top-right (or a string for custom text) |
| `demo` | `true` / `"Demo data"` → pill top-left |
| `under` | another scene object drawn **behind** this one, dimmed and blurred: `{"type":"browser", …, "dim":0.3, "blur":5}` |
| `sfx` | extra sounds `[{"t":0.1,"k":"scratch"}]`; `k` ∈ pop click keys(`d`) notif tick pluck(`m` midi) whoosh(`d`) impact hit stamp snap chime shimmer marker glitch error scratch riser(`d`) |
| `pad` | CSS padding override for the layout (default `150px 60px 250px`) |

Layout: the title sits on top, then the scene body fills the middle, then a 170 px VO caption band, then the bottom
250 px is left empty for the Instagram UI. Devices are scaled to fit the body automatically.

Asset paths are relative to `video-ad/assets/`: `photos/*.jpg` (alps, analytics, arch-white, brand-sketch, coffee, dawn,
designer, facade, headphones, loft, morning, night, phone-hand, sneaker, sofa, team, team2, treehouse, window-coffee)
and `work/*.jpg` (real Zelexto portfolio: fieldnotes, halcyon, hearthside, kinfolk, nuvia, pulse, soundfield, velocity,
verde; mobile: fieldnotes-mobile, ledgerly-mobile, pulse-mobile, soundfield-mobile). Paths that start with `./` are
relative to the reel folder.

Icons (`icon` fields): chat whatsapp bot ai user crm cal bell check x link filter search bookmark share send comment pin
clock phone lock shield card rupee cart truck star mail sheet doc code bolt gear gift globe alert refresh db mic image
eye trend heart home arrow plus server form key phoneapp.

---

## Scene types

### `hook`: giant kinetic serif words
`text` (req) · `size` (max px, default 160; auto-shrinks to fit) · `at` (0.02) · `stagger` (0.07) · `punch` (words slam in)
· `zoom` (slow push: `true`=0.14 or a number) · `shake` · `quote` (huge violet " behind, for skit lines) · `sub` (mono line under).
Default bg `ink`. Use `photo` for a photo backdrop.
```json
{ "type": "hook", "dur": 2.6, "label": "Client · on speaker", "labelDot": true, "quote": true,
  "text": "Just a simple website. | Like *Amazon.*", "zoom": 0.06, "vo": "Client: \"Nothing big.\"", "voAt": 1.1 }
```

### `stamp`: MYTH / FACT / POV / BREAKING / REALITY slams in, plus a line
`stamp` (req, label text) · `color` `violet`|`red`|`ink`|`canvas` · `text` (serif line below) · `size` (line px, 104) ·
`subject` (a sticker card that gets stamped, e.g. "PAY ONCE, | DONE FOREVER") · `strike` (default true with subject) ·
`at` (stamp time; 0.3, or 1.0 with a subject) · `textAt` · `rot` (−9). Sound: whoosh + impact.
```json
{ "type": "stamp", "dur": 2.8, "stamp": "MYTH", "text": "No developer *needed.*" }
{ "type": "stamp", "dur": 3, "bg": "canvas", "subject": "PAY ONCE, | DONE FOREVER", "stamp": "MYTH", "color": "red", "text": "Websites need *care.*" }
```

### `captions`: VO as big kinetic subtitles (talking-head replacement)
`lines` (array of VO sentences) or `text` · `speaker` (mono tag with lime dot, e.g. "Founder") · `at` (0.25) · `size` (92) ·
`maxChars` per chunk (30) · `wave` (speaking waveform, default on). The lines share the scene evenly unless you give `[{"text","at"}]`.
Default bg `gradient`. **Use this for every talking-head beat.**
```json
{ "type": "captions", "dur": 5, "speaker": "Founder", "lines": ["Nobody wants a website.", "They want *calls.*"] }
```

### `chat`: phone with a WhatsApp-like thread
`messages` (req) is a list of items. Typing dots are added before `ai` and `me` messages automatically:
- `{"from":"them"|"me"|"ai", "text":"…", "time":"9:42 PM", "at"?, "typing"?:false, "gap"?}`
- `{"sys":"Next day · 10:15 AM"}` (centred date/system pill)
- `{"from":"ai", "slots":["Tomorrow 8 AM","6 PM"], "pick":0}` (slot chips, one gets tapped)
- `{"card":{"title":"Booked","text":"Tomorrow · 8:00 AM\nBack pain consult","foot":"Reminder set","icon":"check"}}`
- `{"tag":"Qualified"}` (status tag lights up)

`header` `{name,status,avatar,online}` · `aiLabel` (default "AI assistant", `false` hides it) · `at` (0.45). Times are
auto-spaced, then compressed to fit `dur`. Default bg `gradient`. Add `concept` and `demo`.
```json
{ "type": "chat", "dur": 6, "title": "Now with an AI *agent.*", "header": { "name": "Align Physio", "status": "AI assistant · online" },
  "messages": [ { "sys": "Today · 9:42 PM" }, { "from": "them", "text": "Any slot tomorrow?", "time": "9:42 PM" },
    { "from": "ai", "text": "Yes! Is this for back or knee pain?" }, { "from": "ai", "slots": ["Tomorrow 8 AM", "Fri 10 AM"], "pick": 0 },
    { "card": { "title": "Booked", "text": "Tomorrow · 8:00 AM" } }, { "tag": "Qualified" } ], "concept": true, "demo": "Demo data" }
```

### `notifs`: lock screen with stacking notifications
`items` (req): `[{app, icon, body, title?, ago?("now"), at?}]` · `time` ("9:41") · `date` · `wallpaper` `night`|`day`|`violet` ·
`footer` (e.g. "3 unread enquiries") · `at` (0.7) · `gap`. Newest notification lands on top. Default bg `black`.
```json
{ "type": "notifs", "dur": 4.6, "time": "2:13", "date": "Wednesday, 23 December", "footer": "3 unread enquiries",
  "items": [ { "app": "WhatsApp", "icon": "whatsapp", "body": "Do you deliver to Kakkanad?" }, { "app": "WhatsApp", "icon": "whatsapp", "body": "Open this Sunday?" } ] }
```

### `browser`: concept site or real work screenshot
`url` · **either** `img` (screenshot, e.g. `"work/verde.jpg"`; the frame fits the image) **or** `site` (concept builder, below) ·
`scroll` (px number = one smooth scroll; or `[{to,at,dur}]`; clamped to the page) · `cursor` `[{x,y,at,click?,move?}]`
(px in a 940-wide page; the first key is where it appears) · `height` (frame px, 1180) · `tilt` (deg). Fictional site → `concept:true`.
```json
{ "type": "browser", "dur": 4, "title": "Real *work.*", "url": "verde.studio", "img": "work/verde.jpg",
  "cursor": [ { "x": 700, "y": 600, "at": 1 }, { "x": 420, "y": 420, "at": 2.4, "click": true } ] }
```
**Concept site builder** (`site`, also used by `phone`, `versus`, `under`): `{"style":"clean"|"messy"|"glossy", "accent":"#hex", "blocks":[…]}`.
`messy` = 2009 look (Times, Comic Sans, garish). This is deliberate, so don't "fix" it. `glossy` = dark hero, pretty but empty.
Blocks: `nav{brand:"Kakkanad *Dental*",links[]}` · `hero{title,sub,cta,size}` · `img{src?,h}` (no src → violet placeholder) ·
`facts{items:[[icon,label,value]]}` · `sec{text}` · `faq{items[]}` · `cards{items:[{img,label,meta}]}` · `price{items:[[name,price]]}` ·
`form{fields[],cta}` · `p{text}` · `big{text}` · `banner{text}` · `marquee{text}` (animated) · `button{text}` · `foot{text}` · `space{h}`.

### `phone`: mobile screenshot or concept mobile site
`img` (e.g. `"work/pulse-mobile.jpg"`) or `site` (372 px wide) · `scroll` · `taps` `[{x,y,at}]` (ripple; px on a 372×812 screen) · `tilt`.
```json
{ "type": "phone", "dur": 4, "title": "Every *screen.*", "img": "work/pulse-mobile.jpg", "scroll": 300, "taps": [ { "x": 190, "y": 560, "at": 3 } ] }
```

### `search`: search bar types a query, AI answer card, results
`query` (req) · `at` (0.1) · `cps` (42 chars/s) · `placeholder` · `mode` (tab label, "AI Mode") ·
`answer` `{label("AI answer"), text, sources[], lines?}` · `answerAt` (after typing +0.15) · `results` `[{title,url}]` ·
`zoomAt` (camera pushes into the answer; results grey out; sources glow one by one) · `zoom` (1.16) · `cursor` (hover only, never clicking, is the joke) · `height` (1080).
```json
{ "type": "search", "dur": 7, "title": [{ "text": "Google answered. | Nobody *clicked.*", "at": 0 }, { "text": "AI picks a few | *sources* to quote.", "at": 2.7 }],
  "query": "dental clinic near Kakkanad open on Sunday?", "answerAt": 1.05, "zoomAt": 2.8,
  "answer": { "text": "Yes. A few clinics near Kakkanad open on Sunday mornings.", "sources": ["kakkanaddental.in", "Maps listing"] } }
```

### `checklist`: rows tick in one by one
`items` (req; `*em*` allowed) · `at` (0.5) · `gap` (auto) · `size` (row px, 44) · `cardTitle` (mono header) · `y` (vertical anchor, "50%").
Every row shows dimmed from the start, then ticks with a rising chime. A good pairing is `under` with the site being audited.
```json
{ "type": "checklist", "dur": 7.6, "title": "Be the page | worth *quoting.*", "items": ["Plain answers", "Facts on the page", "Schema markup", "Google Business Profile"],
  "under": { "type": "browser", "url": "kakkanaddental.in", "site": { "blocks": [ { "type": "hero", "title": "Open Sundays" } ] }, "dim": 0.22 } }
```

### `chips`: pills or stickers popping in (optional box + dismiss)
`items` (req) · `style` `pill` (default) | `sticker` (rotated, bold, slaps in) · `icons` (array, pills only) · `at` · `gap` · `size` ·
`box` `{items:[indices], label:"PHASE 1", at, dismissAt?, dismiss?:false}`: draws a hand-drawn box around those chips, the
rest fly off and the boxed group re-centres · `dismissAt` (no box: everything flies off).
```json
{ "type": "chips", "dur": 11.4, "style": "sticker", "items": ["Login", "UPI payments", "Order tracking", "Reviews", "Offers", "\"App also.\""],
  "box": { "items": [0, 1, 2], "label": "PHASE 1", "at": 6.6, "dismissAt": 7.5 } }
{ "type": "chips", "dur": 3.6, "bg": "violet", "title": "If it runs on a screen, | we *build* it.", "items": ["Websites", "Web apps", "Mobile apps", "AI automation"] }
```

### `steps`: numbered listicle; each item lights up and the previous one dims
`items` (req) · `at` (0.4) · `gap` (auto) · `numFrom` (1) · `numbers:false` (bullets) · `dim:false` (keep earlier items bright) · `size` (50).
Use for "1. … 2. …" beats. Split long lists across scenes, 3–5 items per scene.
```json
{ "type": "steps", "dur": 5, "title": "From idea to *live.*", "items": ["Free consultation", "Written scope", "Design, then build", "Two revisions, then *launch*"] }
```

### `versus`: two columns (Old vs New, Prototype vs Product, Pretty vs Clear)
`left`, `right` (req): `{label, items:[…]}` **or** `{label, site:{…}, scroll?}` **or** `{label, img}` · `winner` `left`|`right`
(tick lands, loser greys out) · `winAt` (dur × 0.55) · `at` (0.2).
```json
{ "type": "versus", "dur": 4.5, "title": "Demo day is not day *100.*", "winner": "right",
  "left": { "label": "Prototype", "items": ["Works on my laptop", "One happy path"] }, "right": { "label": "Product", "items": ["Security", "Backups", "Payments"] } }
```

### `flow`: automation nodes connected by an animated line (vertical)
`nodes` (req): `[{icon, label, sub?}]` (2–5) · `at` (0.6) · `gap` (auto) · `compact`. A lime pulse travels down and each node lights up and ticks.
```json
{ "type": "flow", "dur": 5, "title": "You just *show up.*", "demo": "Demo data",
  "nodes": [ { "icon": "whatsapp", "label": "WhatsApp", "sub": "Customer asks" }, { "icon": "ai", "label": "AI qualifies" }, { "icon": "cal", "label": "Calendar" }, { "icon": "bell", "label": "Team notified" } ] }
```

### `code`: editor typing, or terminal
`lines` (req) · `file` ("app/page.tsx") · `terminal:true` (only lines that start with `$ ` are typed; `✓…` shows green, `✗…`/`error` red, `#…` dim) ·
`cps` (32) · `at` (0.5) · `result` `{text, at?, icon?}` (toast at the end). Keep lines ≤ 46 chars and ≤ 12 lines.
```json
{ "type": "code", "dur": 4.5, "title": "Let's *rebuild* it.", "lines": ["export default function Home() {", "  return <Hero title=\"Rooms that breathe.\" />", "}"],
  "result": { "text": "Deployed · loads fast on 4G" } }
{ "type": "code", "dur": 3.6, "terminal": true, "lines": ["$ agent \"add booking page\"", "✓ created app/book/page.tsx", "✓ tests passed"] }
```

### `statement` (alias `counter`): giant word or number + underline
`text` (serif, auto-fit; `size` max px 200) · `kicker` (mono line above) · `value` `{from,to,prefix,suffix,dec,at,dur,group}` (counts up;
numbers from the script only) · `underline` + `underlineAt` · `sub` · `after` `{text, at}` (a mono beat that appears later) ·
`zoom` (dramatic slow push: `true` or e.g. 0.22) · `punch` · `shake` · `hit` (impact sound).
```json
{ "type": "statement", "dur": 3, "bg": "black", "kicker": "The developer", "text": "*Simple,* | he said.", "zoom": 0.22, "sfx": [{ "t": 0.02, "k": "scratch" }] }
{ "type": "statement", "dur": 3, "label": "Prediction 1", "value": { "from": 2026, "to": 2027, "dur": 1 }, "text": "What *changes?*", "underline": true }
```

### `loading`: progress bar / spinner that gets stuck, then a glitch
`device` `browser`|`phone` · `url` · `text` ("Loading, please wait…") · `stuck` (87 %) · `stallAt` (1.6) · `error` (toast text) + `errorAt` ·
`glitchAt` (default dur − 1.1; `glitch:false` disables it) · `spinner:false`.
```json
{ "type": "loading", "dur": 3.6, "title": "Still *loading…*", "url": "sharmainteriors-online.biz", "stallAt": 1.2, "error": "This page is taking too long", "glitchAt": 2.8 }
```

### `carousel`: today's carousel slides in, and the bookmark pulses ("save" beats)
`slides` (req): up to 3 `{headline, body?}`; copy them from the day's `carousel.slides` · `total` (8; the dots and "01 / 08") · `at` · `saveAt` (1.5).
```json
{ "type": "carousel", "dur": 4.6, "title": "Full breakdown in | today's *carousel.*", "slides": [ { "headline": "Google answers first. Be the *source*.", "body": "…" } ], "vo": "Save this." }
```

### `card`: generic UI card (price card, Google profile, invoice, scope doc, weekly report)
`title` (req) · `sub` · `icon` · `big` (serif big line, e.g. `"from *₹14,999*"`) · `rows` `[[label, value]]` (fill in one by one) ·
`badge` `{text, at?}` · `foot` · `width` (900) · `at` · `gap` · `y`.
```json
{ "type": "card", "dur": 4, "bg": "canvas", "title": "Business website", "sub": "Fixed scope · milestone payments", "icon": "globe",
  "big": "from *₹14,999*", "rows": [["Delivery", "about 7 working days"], ["Revisions", "2 rounds"]], "badge": { "text": "January slots" } }
```

### `dialogue`: skit characters as text (speaker tag + big speech bubble)
`lines` (req): `[{who, text, at?}]` · `cast` `{"Owner":{"side":"left","initial":"O"}}` (default: first speaker on the left, second on the right) ·
`size` (52) · `at`. Bubbles stack and scroll. **Use this, `captions` or `hook quote:true` for every meme/skit line.**
```json
{ "type": "dialogue", "dur": 5, "lines": [ { "who": "Owner", "text": "Website is there. My cousin made it in *2016.*" }, { "who": "Customer", "text": "Is this number still working?" } ] }
```

### `end`: end card (wraps `Z.endCard`; always last)
`tag` (req; serif line, `*em*`, `|`) · `cta` (req; lime button text, e.g. `Save this`, `Comment "CITED"`, `DM "AI"`, `Link in bio`, `Share with a founder`) ·
`icon` `arrow`(default)|`bookmark`|`save`|`share`|`comment`|`dm`|`link`|`call`|`whatsapp` · `cats` ("Web · Apps · AI · SEO") ·
`foot` ("zelexto.studio · Kochi") · `dur` (4.4; the CTA lands at +2.1 s) · `tr` (circle) · `ctaTop`. The end card is always ink.
You can also write it as the last scene `{"type":"endcard", …}`.

---

## Translating a content-plan reel
1. One beat is one scene, usually. Keep the beat's `text` as the scene `title` (use `*em*` as written), and put the beat's `vo` in `vo`.
   Don't put the same words in both: if the title already says it, give `vo` only the rest.
2. The first beat is a `hook` (or a device scene with the hook as its `title`). Keep it 2.2–3 s.
3. **talking-head:** founder-to-camera beats become `captions` (speaker "Founder"). Props and screens become the matching
   device scene (phone/browser/code). Counting on fingers becomes `chips` or `steps`.
4. **meme/skit:** actors become text. Dramatic zooms become `statement` with `zoom` plus an `sfx` scratch. Quoted lines become
   `hook quote:true`, `dialogue` or `vo` with a speaker. Stickers become `chips style:"sticker"`. Reactions become
   `statement` `after:{text}` ("The developer turns slowly to camera.").
5. "Full breakdown in today's carousel" becomes `carousel` (copy the slides). The last beat becomes `end` (CTA from `reel.cta`).
6. Aim for 25–30 s. If you need to fit, trim `dur`, not text.
7. Run `stills`, look at every frame, fix, then `build`, and look at `out/_review-sheet.jpg`.

Worked examples: `reels/2026-12-11/spec.json` (SEO, search → versus → checklist → carousel) and
`reels/2026-12-12/spec.json` (meme/skit: hook-quote → statement → sticker chips with a PHASE 1 box → statement).
`examples/all-types/spec.json` has the rest.
