#!/usr/bin/env python3
"""Builds the internal pricing & sales playbook in English and Manglish.
Numbers live once in PLANS / COSTS so both versions always match.
Run: python3 build_playbook.py  -> playbook-en.html, playbook-ml.html"""
import os
HERE = os.path.dirname(os.path.abspath(__file__))
FX = 90  # ₹ per US$ (conservative)

def r(n):  # ₹ format, Indian grouping
    s = f"{int(round(n)):d}"
    if len(s) <= 3: return "₹" + s
    head, tail = s[:-3], s[-3:]
    parts = []
    while len(head) > 2: parts.insert(0, head[-2:]); head = head[:-2]
    if head: parts.insert(0, head)
    return "₹" + ",".join(parts) + "," + tail

# ---------- cost assumptions ----------
DOMAIN_COM = 1600      # .com ~₹1,300 + 18% GST, rounded up
VIDEO_HOST = 1500      # R2/Bunny CDN budget per year for cinematic
AI_SCENE = 900         # per scene incl. retries + 1.5x buffer (see table)
PLANS = [
  # key, name, founding, regular, hours, direct-cost parts
  ("landing", "Landing Page", 9999, 14999, 14, {"tools": 500}),
  ("business", "Business Website", 14999, 24999, 26, {"domain": DOMAIN_COM, "tools": 500}),
  ("growth", "Growth Website", 29999, 44999, 50, {"domain": DOMAIN_COM, "tools": 500}),
  ("shopL", "Shopify Launch", 29999, 39999, 32, {"domain": DOMAIN_COM, "tools": 1000}),
  ("shopG", "Shopify Growth", 54999, 74999, 60, {"domain": DOMAIN_COM, "tools": 1000}),
  ("cin1", "Cinematic One-Page", 39999, 59999, 40, {"domain": DOMAIN_COM, "video hosting": VIDEO_HOST, "AI video (4 scenes)": 4*AI_SCENE, "tools": 1500}),
  ("cin2", "Cinematic Website", 79999, 119999, 85, {"domain": DOMAIN_COM, "video hosting": VIDEO_HOST, "AI video (10 scenes)": 10*AI_SCENE, "tools": 1500}),
]
CAC = 2400  # ad cost per won client: ~₹600 per qualified lead, 1 in 4 closes

def plan_rows():
    out = []
    for k, n, f, reg, h, c in PLANS:
        d = sum(c.values())
        out.append(dict(key=k, name=n, f=f, reg=reg, h=h, d=d, parts=c,
                        hf=(f - d) / h, hr=(reg - d) / h, hfc=(f - d - CAC) / h))
    return out

# per-scene AI cost model (5 takes x 8 s = 40 s generated per usable scene)
GEN_S = 40
MODELS = [("Kling 2.5 Turbo · 1080p", 0.07), ("Veo 3.1 Fast · 1080p", 0.12), ("Veo 3.1 Standard · 1080p", 0.40)]

# ---------- text (EN / Manglish) ----------
T = {
"en": dict(
  title="Pricing & Sales Playbook", lang="English", internal="Internal · for Akash only · never send to clients",
  h1="How we price, what it costs us, and <em>how to sell it</em>.",
  intro="This is the thinking behind the client plans PDF (Zelexto-Website-Plans-2027.pdf). Use it before every call: pick the right plan, explain it simply, quote the full cost honestly and close with homepage-first.",
  s_map="1 · Which plan to offer", map_lead="Ask the 4 diagnosis questions on the call, then follow the first matching rule.",
  map=[("Do they sell products and want online orders/payments?", "Shopify Launch (30+ products or running ads → Shopify Growth)"),
       ("Are they running ads for one offer, event or service?", "Landing Page"),
       ("Is it a premium, visual business with high ticket size? (resort, villa, real estate, jewellery, fine dining, venue)", "Cinematic Website (budget-tight → Cinematic One-Page, or Business + hero scene)"),
       ("Do they need many pages, a blog, Malayalam, or to edit content themselves?", "Growth Website"),
       ("Everyone else (café, clinic, salon, shop, homestay, services)", "Business Website")],
  s_price="2 · Price list, cost and margin", price_lead="Hours are realistic estimates for one person. Direct cost = money we actually spend. CAC = ad spend to win one client (~₹600 per qualified lead, 1 in 4 closes ≈ ₹2,400).",
  th=["Plan", "Founding", "Regular", "Hours", "Direct cost", "₹/hr founding", "₹/hr founding after CAC", "₹/hr regular"],
  price_notes=["<b>Business Website at founding price is a loss-leader</b> (~₹400/hr after ad cost). It exists to win the first 8 clients and testimonials. After 8 clients, move every plan to the regular price.",
               "Shopify and Cinematic give the best return per hour. Push them whenever they genuinely fit.",
               "Don't accept anything below founding price. If budget is short, cut scope (fewer pages, fewer scenes) or move down one plan."],
  s_cost="3 · Cost assumptions (what each item really costs)",
  cost_th=["Item", "Real cost", "How we treat it"],
  costs=[("Domain .com (1 yr)", "₹1,300–1,600 + GST → budget ₹1,600", "Included Y1 in Business, Growth, Shopify, Cinematic. At cost in Landing."),
         ("Domain .in (1 yr)", "₹600–1,000 incl. GST", "Same as above (cheaper)."),
         ("Hosting · coded sites", "₹0 · Cloudflare Pages free plan (commercial use allowed). Don't use Vercel Hobby for clients: it is non-commercial only (Pro is paid).", "Included. From Y2 covered by Care plans."),
         ("Forms / booking / editor", "₹0 · Web3Forms, Cal.com, Decap/Sanity free tiers", "Included. Upgrade only if a client outgrows free limits (charge at cost)."),
         ("Shopify plan", "Basic ₹1,499/mo yearly · ₹1,994/mo monthly + 18% GST. Grow ₹5,599/mo yearly.", "Always separate. Client's own account and card."),
         ("Shopify transaction fee", "2% Basic · 1% Grow · 0.6% Advanced on 3rd-party gateways. COD exempt.", "Explain upfront. Recommend Grow only above ~₹3 lakh/month online sales."),
         ("Razorpay gateway", "~2% per online payment", "Paid by client from each payment."),
         ("Shopify theme", "₹0 (free themes) · premium themes ~US$200–400 one-time", "We customise free themes. Premium theme only if client asks, at cost."),
         ("Video hosting (cinematic)", "~₹0–150/mo (Cloudflare R2 has free egress; Bunny CDN fallback)", "Included Y1 (budget ₹1,500). From Y2 in Cinematic Care."),
         ("AI video generation", "See table below · ~₹900 per finished scene incl. retries", "Included in cinematic plans with a scene cap. Extra scene ₹4,999."),
         ("Tools & misc per project", "₹500 coded · ₹1,000 Shopify · ₹1,500 cinematic (AI images, test orders, stock)", "Included."),
         ("Business email", "Zoho Mail Lite ~₹60–90/user/mo · Google Workspace ~₹140+/user/mo", "Separate: client's account. Setup fee ₹1,499."),
         ("GST", "18% only if you are GST-registered (mandatory above ₹20 lakh/yr services turnover)", "Prices are 'GST extra if applicable'. Not registered → charge none.")],
  s_ai="AI video cost per cinematic scene", ai_lead=f"One finished scene ≈ 8 seconds. We generate ~5 takes per scene ({GEN_S} s of video) to get one usable shot, plus ~8 key-frame images. US$1 = ₹{FX}.",
  ai_th=["Model", "$/second", "Cost per scene", "3-scene One-Page", "8-scene Website"],
  ai_note="<b>Budget rule:</b> mix Kling for most scenes and Veo Standard for the 1–2 hero shots, then add 50% buffer for client re-makes → <b>₹900 per scene</b>. The real cost of cinematic is your time (direction, editing, scroll build), not the AI.",
  s_host="4 · Domain & hosting: include or separate?",
  inc_title="Include it in the plan when…", inc=["the cost is fixed and known upfront (domain Y1 ≈ ₹1,600, static hosting ₹0)", "it is under ~10% of the plan price", "it removes the 'any extra charges?' objection, which is common in Kerala calls"],
  sep_title="Keep it separate when…", sep=["it is billed every month to the client's own account (Shopify plan, paid apps, Google Workspace, WhatsApp API)", "it is usage-based and unpredictable (heavy video traffic, SMS, AI chat usage)", "it is the cheapest entry plan (Landing ₹9,999) where every rupee shows", "the client already owns a domain (keep the price, use theirs)"],
  host_rules=["Always register the domain <b>in the client's name and email</b>; we stay as admin/technical contact.", "Never mark up renewals secretly. Renewals are either 'at cost' or part of a Care plan.", "Remind about renewal 30 days before expiry; that is when you offer the Care plan.", "Y2 options to say on the call: <b>'Year 2 you only pay the domain (~₹1,500), or ₹3,999/yr and we handle everything.'</b>"],
  care_th=["Care plan", "Price", "Our cost/yr", "Hours/yr", "₹/hr"],
  s_y1="Real first-year cost for the client (say this on the call)",
  y1_th=["Plan", "Our price", "Other Y1 costs", "Client's total Y1", "Year 2+"],
  s_explain="5 · How to explain each plan (20-second versions)",
  explain=[
   ("Landing Page · ₹9,999", "For people running ads. One page, one offer, one button.", "“Your ad brings people to this one page. It shows your offer clearly and has one big WhatsApp button, so more of the people you pay for actually message you. It's ready in 3–4 days.”", "Don't offer if they have no ads planned. A single page won't build trust for a new business."),
   ("Business Website · ₹14,999", "The default. A complete, professional online home.", "“This is your full website: home, about, services or menu, gallery and contact, with WhatsApp, call and Google Maps buttons. We also set up your Google Business Profile, so people searching nearby find you. Domain and hosting for the first year are included, and there's no monthly fee.”", "If they sell products online, move to Shopify."),
   ("Growth Website · ₹29,999", "Bigger site they can edit, built for Google traffic.", "“If you want to add offers, projects or blog posts yourself and show up for more searches, Growth gives you up to 12 pages, an easy editor, Malayalam and English, and full SEO on every page.”", "Don't push if they won't use the editor or blog. Business is enough."),
   ("Shopify Launch · ₹29,999", "Ready-to-sell store they run themselves.", "“You get your own online store on Shopify. Customers pay by UPI, card or COD, you get order alerts on WhatsApp, and shipping is connected. We upload your first 30 products and train you, so you can run it from your phone. Shopify charges ₹1,499 a month, directly to you.”", "Always say the Shopify monthly fee and 2% online-payment fee before they ask."),
   ("Shopify Growth · ₹54,999", "Store built to grow sales and run ads.", "“For brands that already sell or will run ads: custom-designed sections, up to 100 products, reviews, abandoned-cart reminders and the Meta Conversions API, so your ads learn from real purchases.”", "Only if they have products ready and a marketing plan."),
   ("Cinematic One-Page · ₹39,999", "One scroll-film page: wow first impression.", "“As customers scroll, your place comes alive like a film: the gate opens, the camera moves over the pool, then your offer and booking button appear. It's made from your real photos. People remember it and share it.”", "Show the demo first. Never sell cinematic without showing one."),
   ("Cinematic Website · ₹79,999", "Full premium site with a cinematic home film.", "“Your full website with a cinematic home film of up to 8 scenes, rooms or projects pages, booking and Malayalam. For a resort, one extra booking a month pays for it within the year.”", "Only for high-ticket businesses. A small café gets Business + hero scene instead."),
  ],
  s_call="6 · How to approach and convince on the call",
  steps=[("Diagnose (5 min)", "Ask: what you sell and to whom · how customers find you now · what the site must do (calls, orders, bookings) · deadline and who decides. Then match with section 1."),
         ("Show 3 options, recommend the middle", "Low option, <b>your recommendation</b>, premium option. People rarely pick the cheapest when a clear middle exists, and the premium option makes the middle feel fair. Example for a café: Landing ₹9,999 · <b>Business ₹14,999</b> · Cinematic One-Page ₹39,999."),
         ("Turn price into customers", "Do the maths with their numbers: “Your average bill is ₹400. The website is ₹14,999, which is about 38 bills. If it brings one extra table a day, it pays for itself in about 5 weeks.” Resort: “One booking is ₹8,000. Ten bookings over a year pays for the cinematic website.”"),
         ("Say the full cost first", "Before they ask: what's included, what's separate (Shopify fee, renewals) and what Year 2 costs. This builds trust and kills the 'hidden charges' fear."),
         ("Close softly with homepage-first", "“If this sounds right, I'll design your homepage (or the first cinematic scene) in 48 hours. If you like it, we start with the first payment. If not, no problem.”")],
  ex_title="Example: walking a café owner through 3 options",
  ex=["“Based on what you told me, there are three ways to do this.”",
      "“The simplest is a Landing Page, ₹9,999. Good only if you're running ads for one offer.”",
      "“What I'd recommend for you is the Business Website, ₹14,999: full site, menu, gallery, Google Maps and Google Business setup, with domain and hosting included for the first year.”",
      "“If you want people to talk about your café, there's the Cinematic One-Page at ₹39,999: your filter coffee pouring as they scroll. Or add a single cinematic scene to the Business Website for ₹9,999.”",
      "“Which of these feels closest to what you want?” (then stay quiet)"],
  s_obj="7 · New objections (plans, Shopify, cinematic)",
  obj_th=["They say", "You say"],
  obj=[("“Why do I pay Shopify every month?”", "“That fee covers hosting, secure checkout, payments and order management, the parts that keep an online store working 24/7. You own the account. If you only need enquiries and no online orders, a coded site has no monthly fee at all.”"),
       ("“Wix / WordPress is cheaper.”", "“They look cheaper on day one. You pay the builder every year, plugins break, and the sites are slower. Ours is coded, fast and yours, with no monthly fee. And you don't have to build it yourself.”"),
       ("“₹39,999 for cinematic is too much.”", "“A one-day professional shoot alone costs more than that, and it doesn't build you a website. If budget matters, we can add one cinematic hero scene to the Business Website for ₹9,999.”"),
       ("“Will AI video look fake?”", "“We start from your real photos and place, and you approve the first scene before we continue. Here's a demo.” (Show the demo.)"),
       ("“Can you include Shopify fees in your price?”", "“The store must be in your name and on your card, so you always own it. I'll tell you every cost upfront: ₹1,499 a month on the Basic plan.”"),
       ("“I already have a domain.”", "“Perfect, we'll use it. The price stays the same, and I'll add one extra page at no cost.”"),
       ("“Can I pay after it's done?”", "“You see the homepage design before paying anything. After that it's 50% to start and 50% at launch, or 40/40/20 for larger projects.”")],
  s_rules="8 · Rules that protect your margin",
  rules=["No discounts beyond the founding price. Instead reduce scope or switch plan.", "To close a deal this week, you may give <b>one</b> free add-on worth up to ₹5,000 (extra page, Malayalam, Pixel setup). Never cut the price.", "Revisions are counted. A 3rd round on Business = ₹1,500 per round.", "Content delays: if the client hasn't sent content within 7 days, the launch date moves. Say this at the start.", "Track founding slots (8 total). Say “X of 8 founding slots left” only if it's true.", "Before selling any cinematic plan, have a live demo ready (e.g. a 3-scene café scroll-film).", "Price to quote and invoice: 'GST extra if applicable'. If you're not GST-registered, charge no GST."],
  src="Sources (checked Dec 2026): shopify.com/in/pricing · Shopify third-party transaction fees (help.shopify.com) · Kling API pricing (kling.ai docs) · Google Veo 3.1 Gemini API pricing · Vercel fair-use policy (Hobby = non-commercial) · Indian registrar price lists (Hostinger, GoDaddy, OVHcloud, DomainIndia).",
),
"ml": dict(
  title="Pricing & Sales Playbook", lang="Manglish", internal="Internal · Akash-nu maathram · clients-nu ayakkaruthu",
  h1="Engane price cheyyunnu, nammakku ethra chelavaakum, <em>engane sell cheyyaam</em>.",
  intro="Client-nu ayakkunna plans PDF-inte (Zelexto-Website-Plans-2027.pdf) pinnile thinking aanu ithu. Ella call-inu munpum ithu nokkuka: correct plan select cheyyuka, simple aayi explain cheyyuka, full cost honest aayi parayuka, homepage-first vechu close cheyyuka.",
  s_map="1 · Ethu plan offer cheyyanam", map_lead="Call-il 4 diagnosis chodyangal chodikkuka. Ennittu aadyam match aakunna rule follow cheyyuka.",
  map=[("Products vilkkunnundo, online order/payment venamo?", "Shopify Launch (30+ products allenkil ads run cheyyunnundenkil → Shopify Growth)"),
       ("Oru offer / event / service-nu vendi ads run cheyyunnundo?", "Landing Page"),
       ("Premium, visual business aano, high ticket size undo? (resort, villa, real estate, jewellery, fine dining, venue)", "Cinematic Website (budget kuravaanenkil → Cinematic One-Page, allenkil Business + hero scene)"),
       ("Kure pages, blog, Malayalam, allenkil content swantham aayi edit cheyyanam ennundo?", "Growth Website"),
       ("Baaki ellaarum (café, clinic, salon, shop, homestay, services)", "Business Website")],
  s_price="2 · Price list, cost, margin", price_lead="Hours oru aal cheyyumbol ulla realistic estimate aanu. Direct cost = nammal sharikkum chelavaakkunna paisa. CAC = oru client-ne kittaan ulla ad chelavu (~₹600 oru qualified lead-nu, 4-il 1 close aakum ≈ ₹2,400).",
  th=["Plan", "Founding", "Regular", "Hours", "Direct cost", "₹/hr founding", "₹/hr founding (CAC kazhinju)", "₹/hr regular"],
  price_notes=["<b>Business Website founding price-il nammakku kaaryamaaya laabham illa</b> (ad cost kazhinjaal ~₹400/hr). Aadyathe 8 clients-um testimonials-um kittaan vendi maathram aanu ithu. 8 clients kazhinjaal ella plans-um regular price-ilekku maattuka.",
               "Shopify-um Cinematic-um aanu oru hour-nu best return. Sharikkum fit aakumbol avaye push cheyyuka.",
               "Founding price-inu thaazhe onnum accept cheyyaruthu. Budget kuravaanenkil scope kurakkuka (kurachu pages, kurachu scenes) allenkil oru plan thaazhottu maaruka."],
  s_cost="3 · Cost assumptions (oro item-inum sharikkum ethra)",
  cost_th=["Item", "Real cost", "Nammal engane handle cheyyum"],
  costs=[("Domain .com (1 varsham)", "₹1,300–1,600 + GST → budget ₹1,600", "Business, Growth, Shopify, Cinematic-il Y1 included. Landing-il at cost."),
         ("Domain .in (1 varsham)", "₹600–1,000 GST ulpede", "Mukalil ullathu pole (kurachu cheap)."),
         ("Hosting · coded sites", "₹0 · Cloudflare Pages free plan (commercial use ok). Clients-nu Vercel Hobby use cheyyaruthu: athu non-commercial maathram aanu (Pro paid aanu).", "Included. Y2 muthal Care plans-il."),
         ("Forms / booking / editor", "₹0 · Web3Forms, Cal.com, Decap/Sanity free tiers", "Included. Free limit kadannaal maathram upgrade (at cost charge cheyyuka)."),
         ("Shopify plan", "Basic ₹1,499/mo yearly · ₹1,994/mo monthly + 18% GST. Grow ₹5,599/mo yearly.", "Eppozhum separate. Client-inte swantham account-um card-um."),
         ("Shopify transaction fee", "3rd-party gateway-il Basic 2% · Grow 1% · Advanced 0.6%. COD-nu illa.", "Aadyame parayuka. Maasam ~₹3 lakh-inu mukalil online sales undenkil maathram Grow suggest cheyyuka."),
         ("Razorpay gateway", "Oro online payment-inum ~2%", "Client-inte payment-il ninnu thanne pokum."),
         ("Shopify theme", "₹0 (free themes) · premium themes ~US$200–400 one-time", "Free themes customise cheyyum. Client chodichaal maathram premium theme, at cost."),
         ("Video hosting (cinematic)", "~₹0–150/mo (Cloudflare R2-il egress free; Bunny CDN backup)", "Y1 included (budget ₹1,500). Y2 muthal Cinematic Care-il."),
         ("AI video generation", "Thaazhe table nokkuka · oru finished scene-nu ~₹900 retries ulpede", "Cinematic plans-il scene limit-odu koode included. Extra scene ₹4,999."),
         ("Tools & misc oro project-inum", "₹500 coded · ₹1,000 Shopify · ₹1,500 cinematic (AI images, test orders, stock)", "Included."),
         ("Business email", "Zoho Mail Lite ~₹60–90/user/mo · Google Workspace ~₹140+/user/mo", "Separate: client-inte account. Setup fee ₹1,499."),
         ("GST", "GST register cheythittundenkil maathram 18% (services turnover varsham ₹20 lakh kadannaal compulsory)", "Prices 'GST extra if applicable'. Register illenkil GST charge cheyyanda.")],
  s_ai="Oru cinematic scene-nte AI video cost", ai_lead=f"Oru finished scene ≈ 8 seconds. Oru usable shot kittaan ~5 takes ({GEN_S} s video) generate cheyyum, koode ~8 key-frame images. US$1 = ₹{FX}.",
  ai_th=["Model", "$/second", "Oru scene-nu", "3-scene One-Page", "8-scene Website"],
  ai_note="<b>Budget rule:</b> mikka scenes-num Kling, 1–2 hero shots-nu Veo Standard. Client re-makes-nu 50% buffer koode → <b>oru scene-nu ₹900</b>. Cinematic-inte sharikkulla cost ningalude samayam aanu (direction, editing, scroll build), AI alla.",
  s_host="4 · Domain & hosting: plan-il include cheyyano, separate aano?",
  inc_title="Plan-il include cheyyuka…", inc=["cost fixed aanu, aadyame ariyaam (domain Y1 ≈ ₹1,600, static hosting ₹0)", "plan price-inte ~10%-il thaazhe aanu", "'vere enthenkilum charges undo?' enna objection maarum (Kerala calls-il ithu sthiram aanu)"],
  sep_title="Separate aakki vekkuka…", sep=["ellaa maasavum client-inte swantham account-il bill varunnathu (Shopify plan, paid apps, Google Workspace, WhatsApp API)", "usage anusarichu maarunnathu, predict cheyyan pattaathathu (heavy video traffic, SMS, AI chat usage)", "ettavum cheap entry plan (Landing ₹9,999), avide oro rupayum kaanum", "client-nu already domain undenkil (price same, avarude domain use cheyyuka)"],
  host_rules=["Domain eppozhum <b>client-inte peril, avarude email-il</b> register cheyyuka. Nammal admin/technical contact aayi irikkum.", "Renewals-il secret aayi markup idaruthu. Renewal 'at cost' allenkil Care plan-inte bhaagam.", "Expiry-kku 30 divasam munpu renewal remind cheyyuka. Appozhaanu Care plan offer cheyyendathu.", "Call-il Y2-ne kurichu parayendathu: <b>'Randaam varsham domain maathram (~₹1,500), allenkil ₹3,999/yr thannaal ellaam njangal nokkum.'</b>"],
  care_th=["Care plan", "Price", "Nammude cost/yr", "Hours/yr", "₹/hr"],
  s_y1="Client-nu aadya varsham sharikkum ethra aakum (call-il ithu parayuka)",
  y1_th=["Plan", "Nammude price", "Vere Y1 costs", "Client-inte total Y1", "Year 2+"],
  s_explain="5 · Oro plan-um engane explain cheyyaam (20-second version)",
  explain=[
   ("Landing Page · ₹9,999", "Ads run cheyyunnavarkku. Oru page, oru offer, oru button.", "“Ningalude ad-il ninnu varunna aalukal ee oru page-ilekkaanu varunnathu. Offer clear aayi kaanikkum, oru valiya WhatsApp button undaakum. Appo ningal paisa koduthu konduvarunna aalukal kooduthal message cheyyum. 3–4 days-il ready.”", "Ads plan illenkil offer cheyyaruthu. Puthiya business-nu oru page kondu trust undaakilla."),
   ("Business Website · ₹14,999", "Default plan. Complete, professional online home.", "“Ithu ningalude full website aanu: home, about, services allenkil menu, gallery, contact. WhatsApp, call, Google Maps buttons und. Ningalude Google Business Profile-um set cheythu tharum, appo aduthulla aalukal search cheyyumbol ningale kaanum. Aadya varshathe domain-um hosting-um included, monthly fee onnum illa.”", "Online-il products vilkkanamenkil Shopify-ilekku maaruka."),
   ("Growth Website · ₹29,999", "Valiya site, swantham aayi edit cheyyaam, Google traffic-nu vendi.", "“Offers, projects, blog posts swantham aayi add cheyyanam, kooduthal searches-il varanam ennundenkil, Growth-il 12 pages vare, easy editor, Malayalam-um English-um, ella page-ilum full SEO und.”", "Editor-o blog-o use cheyyillenkil push cheyyaruthu. Business mathi."),
   ("Shopify Launch · ₹29,999", "Ready-to-sell store, avar thanne run cheyyum.", "“Shopify-il ningalude swantham online store. Customers UPI, card, COD vazhi pay cheyyum, order alerts WhatsApp-il varum, shipping connect cheythittundaakum. Aadyathe 30 products upload cheythu, ningale train cheyyum, appo phone-il ninnu thanne run cheyyaam. Shopify maasam ₹1,499 direct aayi ningalil ninnu charge cheyyum.”", "Shopify monthly fee-um 2% online payment fee-um avar chodikkunnathinu munpe parayuka."),
   ("Shopify Growth · ₹54,999", "Sales valarthaanum ads run cheyyaanum ulla store.", "“Already vilkkunna, allenkil ads run cheyyaan pokunna brands-nu: custom-designed sections, 100 products vare, reviews, abandoned-cart reminders, Meta Conversions API. Appo ningalude ads real purchases-il ninnu padikkum.”", "Products ready aayi, marketing plan undenkil maathram."),
   ("Cinematic One-Page · ₹39,999", "Oru scroll-film page: wow first impression.", "“Customers scroll cheyyumbol ningalude place oru film pole jeevikkum: gate thurakkum, camera pool-inu mukaliloode pokum, pinne offer-um booking button-um varum. Ningalude real photos-il ninnaanu undaakkunnathu. Aalukal ithu orkkum, share cheyyum.”", "Aadyam demo kaanikkuka. Demo kaanikkaathe cinematic sell cheyyaruthu."),
   ("Cinematic Website · ₹79,999", "Full premium site, cinematic home film-odu koode.", "“8 scenes vare ulla cinematic home film, rooms/projects pages, booking, Malayalam: ellaam ulla full website. Oru resort-nu maasam oru extra booking kittiyaal ee varsham thanne ithu recover aakum.”", "High-ticket business-nu maathram. Cheriya café-kku Business + hero scene mathi."),
  ],
  s_call="6 · Call-il engane approach cheythu convince cheyyaam",
  steps=[("Diagnose (5 min)", "Chodikkuka: enthu, aarkku vilkkunnu · ippo customers engane kandupidikkunnu · site enthu cheyyanam (calls, orders, bookings) · deadline, aaranu decide cheyyunnathu. Ennittu section 1 vechu match cheyyuka."),
         ("3 options kaanikkuka, middle recommend cheyyuka", "Low option, <b>ningalude recommendation</b>, premium option. Clear aaya oru middle undenkil aalukal cheapest edukkunnathu kuravaanu. Premium option middle-ne fair aakki thonnippikkum. Café-kku example: Landing ₹9,999 · <b>Business ₹14,999</b> · Cinematic One-Page ₹39,999."),
         ("Price-ne customers aakki maattuka", "Avarude numbers vechu kanakku koottuka: “Ningalude average bill ₹400 alle. Website ₹14,999, athaayathu ~38 bills. Divasam oru extra table kittiyaal ~5 aazhcha kondu recover aakum.” Resort: “Oru booking ₹8,000. Oru varshathil 10 bookings kittiyaal cinematic website recover aakum.”"),
         ("Full cost aadyame parayuka", "Avar chodikkunnathinu munpe: enthokke included, enthokke separate (Shopify fee, renewals), Year 2-il ethra. Ithu trust undaakkum, 'hidden charges' pedi maarum."),
         ("Homepage-first vechu soft aayi close cheyyuka", "“Ithu ok aanenkil, njan ningalude homepage (allenkil aadyathe cinematic scene) 48 hours-il design cheythu ayakkam. Ishtapettaal first payment-odu koode start cheyyam. Ishtapettillenkil oru problem-um illa.”")],
  ex_title="Example: oru café owner-inu 3 options explain cheyyunnathu",
  ex=["“Ningal paranjathu vechu nokkumbol, ithu cheyyaan moonnu vazhikal und.”",
      "“Ettavum simple Landing Page aanu, ₹9,999. Oru offer-nu ads run cheyyunnundenkil maathram nallathu.”",
      "“Ningalkku njan recommend cheyyunnathu Business Website aanu, ₹14,999: full site, menu, gallery, Google Maps, Google Business setup. Aadya varshathe domain-um hosting-um included.”",
      "“Aalukal ningalude café-ye kurichu samsaarikkanam ennundenkil, Cinematic One-Page und, ₹39,999: scroll cheyyumbol ningalude filter coffee pour aakunnathu. Allenkil Business Website-il oru cinematic scene maathram ₹9,999-nu add cheyyaam.”",
      "“Ithil ethaanu ningal udheshikkunnathinodu aduthu nilkkunnathu?” (pinne mindaathirikkuka)"],
  s_obj="7 · Puthiya objections (plans, Shopify, cinematic)",
  obj_th=["Avar parayunnathu", "Ningal parayendathu"],
  obj=[("“Shopify-kku ellaa maasavum enthinu kodukkanam?”", "“Aa fee-il hosting, secure checkout, payments, order management ellaam und. Online store 24/7 work cheyyaan ithokke venam. Account ningalude peril aanu. Enquiries maathram mathi, online orders venda ennaanenkil, coded site-nu monthly fee onnum illa.”"),
       ("“Wix / WordPress cheap alle?”", "“Aadyathe divasam cheap aayi thonnum. Pakshe ellaa varshavum builder-nu kodukkanam, plugins break aakum, site slow aakum. Nammudethu coded aanu: fast aanu, ningalude swantham aanu, monthly fee illa. Pinne ningal thanne build cheyyendiyum varilla.”"),
       ("“Cinematic-nu ₹39,999 kooduthal aanu.”", "“Oru divasathe professional shoot-nu maathram ithil kooduthal aakum, athu website-um tharilla. Budget nokkanamenkil, Business Website-il oru cinematic hero scene ₹9,999-nu add cheyyaam.”"),
       ("“AI video fake aayi thonnumo?”", "“Ningalude real photos-um place-um vechaanu start cheyyunnathu. Aadyathe scene ningal approve cheythittu maathrame munnottu pokoo. Ithaa oru demo.” (Demo kaanikkuka.)"),
       ("“Shopify fee-um ningalude price-il include cheyyamo?”", "“Store ningalude peril, ningalude card-il aakanam. Ennaale athu eppozhum ningalude swantham aakoo. Ella costs-um njan aadyame parayaam: Basic plan-il maasam ₹1,499.”"),
       ("“Enikku already domain und.”", "“Perfect, athu thanne use cheyyaam. Price same aanu, oru extra page free aayi add cheythu tharaam.”"),
       ("“Ellaam kazhinjittu pay cheythaal pore?”", "“Onnum pay cheyyunnathinu munpu ningal homepage design kaanum. Athu kazhinju start-il 50%, launch-il 50%. Valiya projects-nu 40/40/20.”")],
  s_rules="8 · Margin protect cheyyaan ulla rules",
  rules=["Founding price-inu appuram discount illa. Pakaram scope kurakkuka allenkil plan maattuka.", "Ee aazhcha deal close cheyyaan <b>oru</b> free add-on (₹5,000 vare: extra page, Malayalam, Pixel setup) kodukkaam. Price kurakkaruthu.", "Revisions count cheyyum. Business-il 3rd round = oro round-inum ₹1,500.", "Content delay: 7 divasathinullil client content ayachillenkil launch date maarum. Ithu start-il thanne parayuka.", "Founding slots track cheyyuka (motham 8). “8-il X founding slots baakki und” ennu sathyam aanenkil maathram parayuka.", "Cinematic plan sell cheyyunnathinu munpu oru live demo ready aakkuka (e.g. 3-scene café scroll-film).", "Quote-ilum invoice-ilum: 'GST extra if applicable'. GST register cheythittillenkil GST charge cheyyanda."],
  src="Sources (Dec 2026-il check cheythathu): shopify.com/in/pricing · Shopify third-party transaction fees (help.shopify.com) · Kling API pricing (kling.ai docs) · Google Veo 3.1 Gemini API pricing · Vercel fair-use policy (Hobby = non-commercial) · Indian registrar price lists (Hostinger, GoDaddy, OVHcloud, DomainIndia).",
),
}

CARE = [("Essential Care", 3999, DOMAIN_COM, 3), ("Plus Care", 8999, DOMAIN_COM, 8),
        ("Cinematic Care", 14999, DOMAIN_COM + VIDEO_HOST + AI_SCENE, 12), ("Shopify Care (×12)", 1999 * 12, 0, 36)]

SHOP_Y1 = round(1499 * 12 * 1.18)
Y1 = [("Landing Page", 9999, f"Domain at cost ~{r(DOMAIN_COM)} (if new)", 9999 + DOMAIN_COM, "~₹1,600 domain, or ₹3,999 Care"),
      ("Business Website", 14999, "None", 14999, "~₹1,600 domain, or ₹3,999 Care"),
      ("Growth Website", 29999, "None", 29999, "~₹1,600 domain, or ₹3,999 / ₹8,999 Care"),
      ("Shopify Launch", 29999, f"Shopify Basic yearly {r(SHOP_Y1)} incl. GST + 2% on online payments", 29999 + SHOP_Y1, f"{r(SHOP_Y1)} Shopify + domain"),
      ("Cinematic One-Page", 39999, "None", 39999, "₹14,999 Cinematic Care (video hosting)"),
      ("Cinematic Website", 79999, "None", 79999, "₹14,999 Cinematic Care (video hosting)")]

CSS = """
.wrap{padding:13mm 14mm 14mm}
@page{size:A4;margin:12mm 0 13mm}
@page:first{margin-top:0}
html,body.page-flow{background:#fff}
.page-flow table.t td,.page-flow .box,.page-flow .ex,.page-flow .step,.page-flow .say,.page-flow .map,.page-flow .note{background:#FAF9F6}
.page-flow .map .a{background:#F3F1FD}
.page-flow table.t tr.tot td{background:#EFEDFC}
h2.s{font-family:'Instrument Serif',serif;font-weight:400;font-size:20pt;letter-spacing:-.02em;margin:8mm 0 1.5mm;break-after:avoid}
.lead2{color:var(--gr);font-size:8.8pt;margin-bottom:2mm}
.hdr{background:var(--ink);color:var(--canvas);border-radius:5mm;padding:9mm 8mm;position:relative;overflow:hidden}
.hdr:before{content:"";position:absolute;right:-40mm;top:-50mm;width:110mm;height:110mm;border-radius:50%;background:radial-gradient(circle,rgba(108,92,231,.6),rgba(108,92,231,0) 68%)}
.hdr .mono{color:var(--grs);position:relative}.hdr h1{font-size:27pt;margin-top:3mm}.hdr h1 em{color:var(--vsoft)}
.hdr p{color:#C9CDD8;margin-top:3mm;position:relative;max-width:160mm}
.map{display:grid;grid-template-columns:1.25fr 1fr;gap:0;margin-top:2mm;border:1px solid var(--line);border-radius:3mm;overflow:hidden;background:#fff}
.map div{padding:2.6mm 3.5mm;border-top:1px solid var(--line);font-size:8.8pt}
.map div:nth-child(-n+2){border-top:none}
.map .a{font-weight:600;color:var(--violet);background:#F7F6FE}
.tw{break-inside:avoid}
table.t td{font-size:8.2pt}
.cols{display:grid;grid-template-columns:1fr 1fr;gap:4mm;margin-top:2mm;break-inside:avoid}
.box{background:#fff;border:1px solid var(--line);border-radius:3mm;padding:4mm}
.box h4{margin-bottom:1.5mm}.box li{margin:0 0 1.2mm 4mm;font-size:8.6pt}
ul.b{margin-top:2mm}ul.b li{margin:0 0 1.5mm 4.5mm;font-size:8.8pt}
.ex{background:#fff;border:1px solid var(--line);border-radius:3mm;padding:3.5mm 4mm;margin-top:2.5mm;break-inside:avoid}
.ex .head{display:flex;justify-content:space-between;align-items:baseline}
.ex h4{font-family:'Instrument Serif',serif;font-weight:400;font-size:14pt}
.ex .one{font-size:8.2pt;color:var(--gr)}
.ex .sayit{font-size:9.2pt;margin-top:1.5mm}
.ex .warn{font-size:8pt;color:#B4532F;margin-top:1.5mm}
.step{display:grid;grid-template-columns:11mm 1fr;gap:2mm;background:#fff;border:1px solid var(--line);border-radius:3mm;padding:3mm 4mm;margin-top:2.2mm;break-inside:avoid}
.step .num{font-size:18pt}.step h4{margin-bottom:.8mm}.step p{font-size:8.8pt}
.src{font-size:7.4pt;color:var(--gr);margin-top:6mm;border-top:1px solid var(--line);padding-top:2.5mm}
"""

def build(lang):
    t = T[lang]; P = plan_rows()
    h = [f"<!DOCTYPE html><html><head><meta charset='utf-8'><title>Zelexto — {t['title']} ({t['lang']})</title><link rel='stylesheet' href='base.css'><style>{CSS}</style></head><body class='page-flow'><div class='wrap'>"]
    h.append(f"<div class='hdr'><div class='mono'>{t['internal']} · {t['lang']}</div><h1>{t['h1']}</h1><p>{t['intro']}</p></div>")
    # 1 map
    h.append(f"<h2 class='s'>{t['s_map']}</h2><p class='lead2'>{t['map_lead']}</p><div class='map'>")
    for q, a in t['map']: h.append(f"<div>{q}</div><div class='a'>→ {a}</div>")
    h.append("</div>")
    # 2 price
    h.append(f"<h2 class='s'>{t['s_price']}</h2><p class='lead2'>{t['price_lead']}</p><div class='tw'><table class='t'><tr>" + "".join(f"<th>{x}</th>" for x in t['th']) + "</tr>")
    for p in P:
        h.append(f"<tr><td>{p['name']}</td><td class='n'>{r(p['f'])}</td><td class='n'>{r(p['reg'])}</td><td class='n'>{p['h']}</td><td class='n'>{r(p['d'])}</td><td class='n'>{r(p['hf'])}</td><td class='n'>{r(p['hfc'])}</td><td class='n'>{r(p['hr'])}</td></tr>")
    h.append("</table></div><ul class='b'>" + "".join(f"<li>{x}</li>" for x in t['price_notes']) + "</ul>")
    # 3 costs
    h.append(f"<h2 class='s'>{t['s_cost']}</h2><table class='t'><tr>" + "".join(f"<th>{x}</th>" for x in t['cost_th']) + "</tr>")
    for a, b, c in t['costs']: h.append(f"<tr><td>{a}</td><td>{b}</td><td>{c}</td></tr>")
    h.append("</table>")
    h.append(f"<div class='tw'><h2 class='s' style='font-size:15pt'>{t['s_ai']}</h2><p class='lead2'>{t['ai_lead']}</p><table class='t'><tr>" + "".join(f"<th>{x}</th>" for x in t['ai_th']) + "</tr>")
    for name, ps in MODELS:
        sc = (ps * GEN_S + 0.32) * FX + 50
        h.append(f"<tr><td>{name}</td><td class='n'>${ps:.2f}</td><td class='n'>{r(sc)}</td><td class='n'>{r(sc*4)}</td><td class='n'>{r(sc*10)}</td></tr>")
    h.append(f"<tr class='tot'><td>Zelexto budget</td><td class='n'>mix</td><td class='n'>{r(AI_SCENE)}</td><td class='n'>{r(AI_SCENE*4)}</td><td class='n'>{r(AI_SCENE*10)}</td></tr></table>")
    h.append(f"<p class='small' style='margin-top:1.5mm'>One-Page = 3 scenes + 1 re-make (4). Website = 8 scenes + 2 re-makes (10).</p><div class='note'>{t['ai_note']}</div></div>")
    # 4 hosting
    h.append(f"<h2 class='s'>{t['s_host']}</h2><div class='cols'><div class='box'><h4>✅ {t['inc_title']}</h4><ul>" + "".join(f"<li>{x}</li>" for x in t['inc']) + f"</ul></div><div class='box'><h4>➖ {t['sep_title']}</h4><ul>" + "".join(f"<li>{x}</li>" for x in t['sep']) + "</ul></div></div>")
    h.append("<ul class='b'>" + "".join(f"<li>{x}</li>" for x in t['host_rules']) + "</ul>")
    h.append("<div class='tw'><table class='t'><tr>" + "".join(f"<th>{x}</th>" for x in t['care_th']) + "</tr>")
    for n, pr, c, hrs in CARE: h.append(f"<tr><td>{n}</td><td class='n'>{r(pr)}</td><td class='n'>{r(c)}</td><td class='n'>{hrs}</td><td class='n'>{r((pr-c)/hrs)}</td></tr>")
    h.append("</table></div>")
    h.append(f"<div class='tw'><h2 class='s' style='font-size:15pt'>{t['s_y1']}</h2><table class='t'><tr>" + "".join(f"<th>{x}</th>" for x in t['y1_th']) + "</tr>")
    for n, pr, oth, tot, y2 in Y1: h.append(f"<tr><td>{n}</td><td class='n'>{r(pr)}</td><td>{oth}</td><td class='n'><b>{r(tot)}</b></td><td>{y2}</td></tr>")
    h.append("</table></div>")
    # 5 explain
    h.append(f"<h2 class='s'>{t['s_explain']}</h2>")
    for name, one, say, warn in t['explain']:
        h.append(f"<div class='ex'><div class='head'><h4>{name}</h4><span class='one'>{one}</span></div><p class='sayit'>{say}</p><p class='warn'>⚠ {warn}</p></div>")
    # 6 call
    h.append(f"<h2 class='s'>{t['s_call']}</h2>")
    for i, (a, b) in enumerate(t['steps'], 1): h.append(f"<div class='step'><div class='num'>0{i}</div><div><h4>{a}</h4><p>{b}</p></div></div>")
    h.append(f"<div class='say' style='margin-top:3mm'><span class='lbl'>{t['ex_title']}</span>" + "".join(f"<p>{x}</p>" for x in t['ex']) + "</div>")
    # 7 objections
    h.append(f"<h2 class='s'>{t['s_obj']}</h2><table class='t'><tr>" + "".join(f"<th>{x}</th>" for x in t['obj_th']) + "</tr>")
    for a, b in t['obj']: h.append(f"<tr><td style='width:32%'>{a}</td><td style='font-weight:400'>{b}</td></tr>")
    h.append("</table>")
    # 8 rules
    h.append(f"<h2 class='s'>{t['s_rules']}</h2><ul class='b'>" + "".join(f"<li>{x}</li>" for x in t['rules']) + "</ul>")
    h.append(f"<p class='src'>{t['src']}</p></div></body></html>")
    open(os.path.join(HERE, f"playbook-{lang}.html"), "w").write("".join(h))

for l in T: build(l)
for p in plan_rows(): print(f"{p['name']:20} F {p['f']:>7} R {p['reg']:>7} h {p['h']:>3} cost {p['d']:>6} ₹/hr F {p['hf']:>6.0f} F-CAC {p['hfc']:>6.0f} R {p['hr']:>6.0f}")
