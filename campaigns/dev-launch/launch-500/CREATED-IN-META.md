# Created in Meta Ads Manager on 25 Dec 2026 (all PAUSED)

Ad account 266264684756789 · Page "Zelexto Studio" (1199716843216879) · IG @zelexto.studio · WhatsApp +91 85900 90380

| Level | Name | ID |
|---|---|---|
| Campaign | ZX_DevLaunch_CTWA_500_Dec26 (Engagement, ABO) | 120250398903130533 |
| Ad set | KL_Broad_EN-ML_500 (₹500/day, Kerala, 24–65 Advantage+, maximise conversations, WhatsApp, starts 26 Dec 8am) | 120250398903980533 |
| Ad | R3-EN_Thira_Reel | 120250398905650533 |
| Ad | R4-EN_BeforeAfter_Reel | 120250398906250533 |
| Ad | S1-ML_7Days_Static | 120250398906380533 |
| Ad | C1-C4_HomepageFirst_Carousel | 120250398907420533 |

Each ad has: CTA Send WhatsApp message, the welcome message with 3 buttons, its own prefilled text (R3 / R4 / S1-ML / C), standard enhancements opted out.
Videos were re-encoded to ~10 MB (H.264 CRF 23) for upload.

---

## Moved to the zelexto.studio business account (25 Dec 2026, user's choice)

Ad account **4193817010918096** (business portfolio zelexto.studio 3547756828723109), same Page, IG and WhatsApp.

| Level | Name | ID |
|---|---|---|
| Campaign | ZX_DevLaunch_CTWA_500_Dec26 (PAUSED) | 120251156117600482 |
| Ad set | KL_Broad_EN-ML_500 (PAUSED, ₹500/day) | 120251156119050482 |
| Creative | R3-EN_Thira_Reel | 29845798578407656 |
| Creative | R4-EN_BeforeAfter_Reel | 3704913749664492 |
| Creative | S1-ML_7Days_Static | 2383388242485756 |
| Creative | C1-C4_HomepageFirst_Carousel | 3030562584003261 |

**Ads not created yet:** Meta returns "No Payment Method" for this account. Add a payment method, then ask Claude to finish. That step attaches the 4 creatives above as paused ads.
The copy in the personal account (266264684756789) above is still there, paused. Delete it once the new one is complete.

---

## WENT LIVE on 25 Dec 2026, 6:15 pm IST (personal account 266264684756789, user's choice)

- **Campaign** 120250398903130533 · **ACTIVE**
- **Ad set** 120250398903980533, renamed `KL_Owners_EN-ML_500` · **ACTIVE**
  - ₹500/day. Kerala. Age 25–55. Advantage+ audience OFF. Detailed-targeting expansion OFF.
  - Behaviours: Small business owners · Business page admins · Food & Restaurant page admins.
  - Placements: Facebook + Instagram only (no Audience Network or Messenger).
  - Estimated audience 358k–421k.
- **Ads, all with v2 creatives** (owner-first copy, qualifying welcome message, new ice breakers):
  - R3-EN_Thira_Reel · **ACTIVE** · creative 1582506480568798
  - S1-ML_7Days_Static · **ACTIVE** · creative 1724404849241320
  - R4-EN_BeforeAfter_Reel · paused (queue #1) · creative 1645184416845207
  - C1-C4_HomepageFirst_Carousel · paused (queue #2) · creative 2711719299272850
- **Custom audience:** ZX_IG_Engagers_90d (120250399235070533).
  - Video-viewer audience not created: Meta requires the video to be a Page post. Create it in the UI after the ads have delivered: Audiences → Custom → Video → pick the R3/R4 ads.
- **Account notes:** available balance ₹4,000. **Account spending limit ₹4,237.29 total, of which ₹847.46 is already spent**, so delivery stops after about ₹3,390 more (around day 7). Raise or remove it in Billing → Account spending limit before then.

**Not changed (per the build sheet's assumptions):** the zelexto.studio account (4193817010918096) still has a paused campaign, ad set and creatives with no ads. Leave it or delete it.

## Rotation log
- **27 Dec 2026, 03:30 IST:** paused R3-EN_Thira_Reel (ad 120250398905650533). Meta had starved it: ₹33 total, nothing since 26 Dec morning. Turned on C1-C4_HomepageFirst_Carousel (ad 120250398907420533), with the WhatsApp CTA and v2 welcome message checked first. This changes the queue: the carousel goes before R4 because Meta favours non-video in this ad set. **Live: S1-ML + C1–C4.** Next in queue: R4 → L1 → L3 → R5.
- **27 Dec 2026, 17:05 IST:** ad set 120250398903980533 switched to **Instagram only**: publisher_platforms = instagram, all Instagram placements. Facebook had cost ₹353 for 10 taps and 0 chats; Instagram had cost ₹648 for 3 chats. Location, age and behaviours are unchanged. To undo, add "facebook" back to publisher_platforms.

- **28 Dec 11:20** — ad set 120250398903980533 placements narrowed to Instagram Reels + Stories (`instagram_positions: ["story","reels"]`). Feed/Explore removed (IG feed ₹535 for 1 chat vs Reels+Stories ₹146/chat). Undo: drop `instagram_positions` from targeting. Pre-change targeting saved in scratchpad tgt_before_reels.json.
