# Content plan · 11 Dec 2026 → 30 Jan 2027

Each day for 51 days has one Reel, one Post and one Carousel, which makes 153 pieces. They follow the dev + AI + basic SEO positioning.

| File | What it is |
|---|---|
| `calendar.html` | **Start here.** A month grid you open in a browser. Click a day to see the full reel script, post and carousel copy. |
| `CALENDAR.md` | A one-page overview table. |
| `weeks/week-XX.md` | The full ready-to-post copy for each week: reel beats, captions, hashtags and slides. |
| `calendar.csv` | One row per piece, with a status column. Import it into Sheets, Notion or Meta Business Suite. |
| `DM-REPLIES.md` | A reply for every comment/DM keyword the CTAs promise, such as BUILD, AUDIT, AI and PROTO. |
| `STRATEGY.md` | Pillars, weekly rhythm, posting times, hashtag banks and the JSON schema. |
| `TRENDS.md` | Trend research from 10 Dec 2026, with sources. |
| `days/*.json` | The source of truth. Edit these, then run `node build.js` to regenerate everything else and re-check the rules. |

## Rendered assets (all 153 ✅)
| What | Where |
|---|---|
| 51 Reels, 9:16, 24–33 s, with soundtrack | `assets/reels/YYYY-MM-DD.mp4` |
| 51 Posts, 4:5, 2160×2700 JPG | `assets/posts/YYYY-MM-DD.jpg` |
| 51 Carousels, 397 slides | `assets/carousels/YYYY-MM-DD/01.jpg …` |
| Contact sheets for review | `assets/_sheets/` |

**Re-render after editing copy:**
- Posts and carousels: `node engine/render-social.js YYYY-MM-DD`
- Reel: edit `video-ad/reel-engine/reels/<date>/spec.json`, then run `node reel-engine/build-reel.js build <date>` from `video-ad/`. The format is in `video-ad/reel-engine/SPEC.md`.

## Weekly rhythm
| Mon | Tue | Wed | Thu | Fri | Sat | Sun |
|---|---|---|---|---|---|---|
| Myth vs Reality | Tech Pulse | AI Automation | Build Lab | SEO / AI search | Fun | Studio / Offer |

Festive days replace the normal pillar: Dec 25, Jan 1, Jan 14 and Jan 26.

**Posting times (IST):**
- Carousel 9:00
- Post 13:00
- Reel 19:30 (11:00 on weekends)

## Already-made reels
| Date | File |
|---|---|
| Dec 13 | `video-ad/out/zelexto-reel-9x16.mp4` |
| Dec 20 | `still-loading` |
| Dec 23 | `2am-ai-agent` |
| Jan 10 | `idea-to-app` |
| Jan 17 | `websites-that-move` |

The other 46 reels are scripts. Shoot the talking-head and skit ones. Build the motion-graphic ones with `video-ad/lib`.

## Before posting each day
- Read the ⚠ **verify** note if the day has one. These cover news, dates (CES, Pongal), the DPDP Act and prices.
- Make sure the post's visual matches the CONCEPT labels.
- Make sure each keyword's DM reply is set up.
