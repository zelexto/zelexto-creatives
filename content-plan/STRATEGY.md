# Zelexto content plan: 11 Dec 2026 to 30 Jan 2027

**What we sell (the only things content may pitch):**
- development of any kind: websites, web apps, mobile apps and custom software
- AI agents and automations
- basic SEO, which comes with every build

We are **not** a marketing, branding or social-media agency. Never pitch those.

**Daily output:** 1 Reel, 1 static post and 1 carousel, for 51 days and 153 pieces in total.

**Brand rules:** `../rules/COPY-RULES.md`, `../rules/POSTER-RULES.md` and `../rules/DESIGN-SYSTEM.md`.

**Offer facts:** `../brand/zelexto-offer.md`.
- Landing page from ₹9,999.
- Business Website from ₹14,999 (always say "from").
- About 7 working days.
- Free consultation.
- Contact: hello@zelexto.com.
- We are in Kochi.

## Voice and hard rules
- Sound confident and short, like a senior builder and not a sales team. Write for non-technical business owners in India and Kerala: cafés, clinics, interiors, salons, D2C brands, startups and founders.
- Each headline has exactly **one** emphasis word, written as `*word*`, which renders as violet italic.
- **Don't invent statistics, reviews or client names.** Rhetorical framing is fine ("How many calls did you miss?"). Every demo or concept is labelled CONCEPT, and dashboard numbers are labelled "demo data".
- For news and trend content, state only what is widely reported, and put a `verify` note on anything time-sensitive. Mark predictions as predictions. Prefer neutral descriptions ("coding agents") to naming companies, unless naming is the point.
- Every piece has one CTA. Rotate these: Save this · Share with a founder · DM "AUDIT" · DM "BUILD" · DM "AI" · Book a free consultation · Comment "<keyword>" for the checklist · Link in bio.
- Use Indian context naturally: WhatsApp, UPI, Google Business Profile, Kerala places, ₹. Keep it light and don't force it.

## Weekly rhythm (pillar by weekday)
| Day | Pillar | Job |
|---|---|---|
| Mon | **MYTH**: Myth vs Reality | Problem awareness; corrects a belief that costs them money |
| Tue | **PULSE**: Tech Pulse | Trending tech news → "what this means for your business" |
| Wed | **AI**: AI Automation Playbook | One concrete automation, the workflow and what it saves (no fake numbers) |
| Thu | **BUILD**: Build Lab | Web and app dev explained, with animated concept sites |
| Fri | **SEO**: Found Online | Basic SEO and AI search visibility |
| Sat | **FUN**: Relatable | Memes, POVs and founder pain; the most shareable day |
| Sun | **STUDIO / OFFER**: Studio | Process, concepts, finished reels and offers |
| Festive | **FESTIVE** | Dec 25, Jan 1, Jan 14 and Jan 26 replace the normal pillar but stay useful |

**How the three formats differ each day:**
- **Reel and carousel share the day's topic.** The reel hooks and teases, and the carousel goes deep and is the "save" asset. Reel captions can point to it: "Full breakdown in today's carousel".
- **The static post takes a different single-image angle** within the same pillar, given as `post_angle` in `skeleton.json`, so the grid doesn't repeat itself.

**Already-made reels (use as that day's reel):**
| Date | Reel |
|---|---|
| Dec 13 | `video-ad/out/zelexto-reel-9x16.mp4` |
| Dec 20 | still-loading |
| Dec 23 | 2am-ai-agent |
| Jan 10 | idea-to-app; this concept also exists as a story, so script it as a fresh reel or reuse the existing one |
| Jan 17 | websites-that-move |

## Posting times (IST; adjust after 2 weeks of insights)
| Format | Time |
|---|---|
| Carousel | 9:00 AM |
| Post | 1:00 PM |
| Reel | 7:30 PM |

On Saturday and Sunday, post the reel at 11:00 AM.

## Formats
**Reel (20–35 s, 9:16):**
- The first 1.5 s is the hook: on-screen text of 7 words or fewer plus a pattern-break visual.
- Script it as 4–7 timed beats.
- Each beat gives the visual and the on-screen text, plus optional voiceover (VO).
- End on the CTA card.
- Pick one style: `motion-graphic` (our HTML engine), `screen-record` (a site or app in a phone or browser frame), `talking-head` (founder to camera with captions), or `meme/skit`.

**Post (4:5, 1080×1350):**
- One hero element.
- Use a layout archetype from POSTER-RULES: Editorial / Impact / Split / Overlay / Big-type / Trio / Monitor hero / Statement / chat / receipt / search / 404 / terminal / versus / tier-list.

**Carousel (4:5, 6–8 slides):**
- Slide 1 is the hook.
- Slides 2 to n−1 deliver one idea each, in 25 words or fewer.
- The last slide is a recap with the CTA.

## Hashtag banks (mix 5–8 per piece; rotate)
- **Core:** #zelexto #kochi #kerala #webdevelopment #appdevelopment #smallbusinessindia
- **AI:** #aiautomation #aiagents #whatsappautomation #businessautomation #nocode
- **SEO:** #seo #localseo #googlebusinessprofile #aisearch #websitetips
- **Build:** #webdesign #nextjs #reactnative #flutter #uxdesign #websiteanimation
- **Fun:** #developerlife #clientlife #startuplife #foundermemes

## Per-day JSON schema (`days/YYYY-MM-DD.json`)
```json
{
  "date": "2026-12-11", "weekday": "Fri", "pillar": "SEO", "topic": "...",
  "trend_note": "why it's timely, or empty", "verify": "fact to double-check before posting, or empty",
  "reel": {
    "title": "...", "style": "motion-graphic|screen-record|talking-head|meme/skit",
    "existing_asset": "path or empty",
    "hook": "on-screen hook text (≤7 words)",
    "beats": [{"t": "0–1.5s", "visual": "...", "text": "on-screen text", "vo": "optional"}],
    "cta": "...", "caption": "Instagram caption (first line = hook, ≤125 chars before the cut; 3–6 short lines total)",
    "hashtags": ["#..."], "audio": "music/sfx direction", "post_time": "19:30"
  },
  "post": {
    "layout": "archetype", "headline": "with exactly one *emphasis* word", "subtext": "...",
    "visual": "what's on the image", "cta": "...", "caption": "...", "hashtags": ["#..."], "post_time": "13:00"
  },
  "carousel": {
    "title": "...", "style": "dark|canvas",
    "slides": [{"n": 1, "headline": "with one *word*", "body": "..."}],
    "cta": "...", "caption": "...", "hashtags": ["#..."], "post_time": "09:00"
  }
}
```
