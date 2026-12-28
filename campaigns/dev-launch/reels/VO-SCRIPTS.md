# R3 "Thira" showcase Reel: voice-over scripts (Malayalam + English)

> **Update (voiced versions):** `final/R3-thira-EN-voice.mp4` (English, Kokoro "Heart" neural voice) and `final/R3-thira-ML-voice.mp4` (Malayalam, Piper "Meera" voice) are ready to run. Each is about 39 s, and every scene is timed to its spoken line. The spoken lines are in `r3-thira-*/vo/lines-*.json` and the on-screen captions in `vo/captions.json`. The Malayalam price is spoken as "പതിനയ്യായിരം രൂപയിൽ താഴെ" (under ₹15,000).
> **Rebuild or use your own voice:** put `l1.wav … l6.wav` (one per line) in a folder, then run `python3 voice-sync.py r3-thira-ml <folder> final/R3-thira-ML-voice.mp4 r3-thira-ml/vo/captions.json`. The scenes re-time to your recording.


**Video:** a café owner's problem (Instagram but no website), then a full concept website for a Fort Kochi café, then the mobile version with one-tap WhatsApp, then the offer and the CTA.
**Site shown:** *Thira Coffee House*, a concept site built for this ad (`../kochi-cafe/index.html`). It's labelled CONCEPT on screen, and the script calls it a concept.

| File | What it is |
|---|---|
| `R3-thira-ML-captions-no-voice.mp4` | Malayalam captions + music (33.8 s). Record your voice against this |
| `R3-thira-EN-captions-no-voice.mp4` | English captions + music (33.2 s) |
| `R3-thira-EN-SCRATCH-voice.mp4` | English with a **synthetic guide voice**, only to hear the timing. **Don't run this as an ad.** |
| `add-voice.sh` | Mixes your recording in, lowers the music under your voice, exports a Meta-ready MP4 |

---

## Delivery (both languages)
- **Tone:** a friendly local person talking to one shop owner, not an announcer. Smile while you talk; it carries into the voice.
- **Pace:** quick but clear, about 3 words a second. Pause slightly after each question.
- **Malayalam:** speak naturally, the way people in Kochi talk. English words (website, menu, WhatsApp, open, location) stay English. Don't translate them into formal Malayalam.
- **Price:** say it as "പതിനാലായിരത്തി തൊള്ളായിരത്തി തൊണ്ണൂറ്റി ഒമ്പത്" in Malayalam (or "fourteen nine ninety-nine" in Manglish style). In English: "fourteen nine ninety-nine".

---

## A) Malayalam version (Kochi Malayalam with English words, as people actually speak)

Timing is from the start of `R3-thira-ML-captions-no-voice.mp4`. The captions on screen show the same words.

| Time | On screen | Say (Malayalam) | Manglish (for reading) | Meaning |
|---|---|---|---|---|
| **0.0 – 3.6** | Hook: "Instagram-ൽ ഉണ്ട്. പക്ഷേ website ഉണ്ടോ?" | നിങ്ങളുടെ café Instagram-ൽ ഉണ്ട്. പക്ഷേ ഒരു website ഉണ്ടോ? | Ningalude café Instagram-il undu. Pakshe oru website undo? | Your café is on Instagram. But do you have a website? |
| **3.6 – 9.8** | Question stickers | Customers എപ്പോഴും ചോദിക്കുന്നത് ഒരേ കാര്യം. Menu എന്താ? ഇപ്പൊ open ആണോ? Location എവിടെയാ? | Customers eppozhum chodikkunnathu ore kaaryam. Menu entha? Ippo open aano? Location evideya? | Customers always ask the same thing. What's the menu? Open now? Where's the location? |
| **9.8 – 17.6** | Desktop site scrolling | അതുകൊണ്ട് ഞങ്ങൾ ഇത് design ചെയ്തു. Fort Kochi-യിലെ ഒരു café-ക്കുള്ള concept website. Menu, timing, location, എല്ലാം ഒറ്റ link-ൽ. | Athukondu njangal ithu design cheythu. Fort Kochi-yile oru café-kkulla concept website. Menu, timing, location, ellaam otta link-il. | So we designed this: a concept website for a café in Fort Kochi. Menu, timing, location, all in one link. |
| **17.6 – 23.2** | Phone, tap on WhatsApp | Phone-ൽ smooth ആയി work ചെയ്യും. ഒറ്റ tap മതി, customer നേരെ നിങ്ങളുടെ WhatsApp-ൽ. | Phone-il smooth aayi work cheyyum. Otta tap mathi, customer nere ningalude WhatsApp-il. | Works smoothly on phones. One tap and the customer is straight in your WhatsApp. |
| **23.2 – 28.8** | "7 ദിവസത്തിൽ Live." | 7 ദിവസം കൊണ്ട് live. Fixed price, ₹14,999 മുതൽ. ആദ്യത്തെ 8 clients-ന് മാത്രം. | Ezhu divasam kondu live. Fixed price, pathinaalaayirathi tholaayirathi thonnoottiyombathu muthal. Aadyathe ettu clients-nu maathram. | Live in 7 days. Fixed price from ₹14,999, only for the first 8 clients. |
| **28.8 – 33.8** | End card + WhatsApp button | നിങ്ങളുടെ business-നും ഇതുപോലൊന്ന് വേണോ? താഴെ tap ചെയ്ത് WhatsApp-ൽ ഒരു "Hi" അയക്കൂ. | Ningalude business-num ithupolonnu veno? Thaazhe tap cheythu WhatsApp-il oru "Hi" ayakkoo. | Want one like this for your business? Tap below and send a "Hi" on WhatsApp. |

---

## B) English version

Timing is from the start of `R3-thira-EN-captions-no-voice.mp4`.

| Time | Say |
|---|---|
| **0.0 – 3.4** | Your café is on Instagram. But no website? |
| **3.4 – 9.4** | Customers keep asking the same things. What's on the menu? Are you open? Where are you? |
| **9.4 – 17.2** | So we designed this. A concept site for a café in Fort Kochi. Menu, timings, location, all in one link. |
| **17.2 – 22.6** | It works beautifully on phones. One tap, and customers are straight in your WhatsApp. |
| **22.6 – 28.2** | Live in seven days. Fixed price, from fourteen nine ninety-nine. Only eight founding slots. |
| **28.2 – 33.2** | Want one for your business? Tap below and send us a "Hi" on WhatsApp. |

---

## Alternative hooks (for A/B tests; swap the first line and the hook text in `spec.json`)
| # | Malayalam | English |
|---|---|---|
| H1 (current) | നിങ്ങളുടെ café Instagram-ൽ ഉണ്ട്. പക്ഷേ ഒരു website ഉണ്ടോ? | Your café is on Instagram. But no website? |
| H2 | Google-ൽ നിങ്ങളുടെ shop search ചെയ്താൽ എന്താ വരുന്നത്? | What shows up when someone Googles your shop? |
| H3 | "Menu അയക്കാമോ?" ഈ message ദിവസവും വരാറുണ്ടോ? | Do you get "Can you send the menu?" every single day? |
| H4 | ₹14,999-ന് ഇത്രയും നല്ല website കിട്ടുമോ? നോക്കിക്കേ. | A website this good from ₹14,999? Watch this. |

---

## Recording (phone is fine)
1. Record somewhere quiet and soft: a bedroom with curtains, or inside a wardrobe full of clothes. Avoid empty rooms and fans.
2. Hold the phone 15–20 cm from your mouth, slightly to the side. Use Voice Memos (iPhone) or any recorder app.
3. Play `R3-thira-ML-captions-no-voice.mp4` on your laptop with the sound low, and read along with the captions. Record 2–3 full takes.
4. Trim any silence at the start, so the first word ("നിങ്ങളുടെ") is right at 0.0 s. Then AirDrop the file to the Mac.
5. Mix it in:
   ```bash
   cd ~/Desktop/zelexto/zelexto-creatives/campaigns/dev-launch/reels
   ./add-voice.sh R3-thira-ML-captions-no-voice.mp4 ~/Downloads/my-voice-ml.m4a final/R3-thira-ML-voice.mp4 0.2
   ./add-voice.sh R3-thira-EN-captions-no-voice.mp4 ~/Downloads/my-voice-en.m4a final/R3-thira-EN-voice.mp4 0.2
   ```
   The 4th number is when your voice starts (seconds). If the music feels loud, add a 5th value, e.g. `0.15`.
6. Or send me the recordings and I'll mix, check sync and adjust the scene timing to your pace.

## Ad copy for R3 (Ads Manager)
- **Primary text (ML):** Instagram ഉണ്ട്, പക്ഷേ website ഇല്ലേ? Fort Kochi-യിലെ ഒരു café-ക്ക് വേണ്ടി ഞങ്ങൾ design ചെയ്ത concept website കാണൂ. Menu, timing, location, WhatsApp — എല്ലാം ഒറ്റ link-ൽ. 7 ദിവസത്തിൽ live, ₹14,999 മുതൽ. ആദ്യ 8 clients-ന് മാത്രം.
- **Primary text (EN):** On Instagram but no website? Here's a concept site we designed for a Fort Kochi café: menu, timings, location and WhatsApp, all in one link. Live in 7 days, from ₹14,999, for our first 8 clients.
- **Headline:** Your website, live in 7 days · **CTA:** Send WhatsApp message

> Have a native Malayalam speaker read the Malayalam lines before recording. Change any word that doesn't sound like how you'd say it; then edit the matching `vo` caption line in `r3-thira-ml/spec.json` and re-render (`node build.js build r3-thira-ml 30`) so the captions still match.
