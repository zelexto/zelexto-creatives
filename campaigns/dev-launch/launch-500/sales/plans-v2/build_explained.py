#!/usr/bin/env python3
"""Zelexto plans explained — internal study guide, English | Manglish side by side.
Run: python3 build_explained.py -> explained.html (render with Chrome)."""
import os
HERE = os.path.dirname(os.path.abspath(__file__))

TYPES = [
 ("01 · Coded websites", "Websites we hand-code from scratch. No website-builder subscription, very fast, very secure, and the client owns everything. <b>Think of it as a custom-built shop</b>: made to fit, no rent to a landlord.",
  "Njangal aadyam muthal code cheythu undaakkunna websites. Website-builder-nu monthly subscription illa, valare fast, secure, ellaam client-inte swantham. <b>Oru custom-built shop pole</b>: alavinu undaakkiyathu, landlord-nu vaadaka kodukkenda."),
 ("02 · Shopify stores", "An online store built on Shopify, the world's biggest e-commerce platform. It handles cart, payments, stock, orders and shipping. The client pays Shopify monthly. <b>Think of it as a shop inside a big, well-run mall</b>: everything works, you pay mall rent.",
  "Shopify-il undaakkunna online store. Lokathile ettavum valiya e-commerce platform aanu Shopify. Cart, payments, stock, orders, shipping ellaam athu nokkum. Client Shopify-kku maasam fee kodukkanam. <b>Oru valiya mall-inullile shop pole</b>: ellaam smooth aayi work cheyyum, mall rent kodukkanam."),
 ("03 · Cinematic websites", "Our signature. A website that plays like a film as you scroll: scenes move frame by frame (a gate opens, coffee pours, a bottle turns). Made with AI video from the client's real photos. <b>Think of it as a showroom with a grand entrance</b>: people remember it.",
  "Nammude signature. Scroll cheyyumbol oru film pole play aakunna website: scenes frame by frame move aakum (gate thurakkunnu, coffee pour aakunnu, bottle karangunnu). Client-inte real photos-il ninnu AI video vechu undaakkunnathu. <b>Grand entrance ulla oru showroom pole</b>: aalukal orkkum."),
 ("04 · Custom & AI", "Anything beyond a normal website: web apps, booking systems, dashboards, AI chat assistants, WhatsApp automation, integrations. Quoted after a call, from ₹60,000.",
  "Saadhaarana website-inu appuram ulla ellaam: web apps, booking systems, dashboards, AI chat assistants, WhatsApp automation, integrations. Call kazhinju quote cheyyum, ₹60,000 muthal."),
]

PLANS = [
 ("Landing Page · ₹9,999 · 3–4 days", "Coded",
  "One long page with one offer and one action (WhatsApp / call / form). No menu, no distractions.",
  "Oru offer-um oru action-um (WhatsApp / call / form) maathram ulla oru neettamulla page. Menu illa, distraction illa.",
  "Businesses running Instagram/Facebook ads, a launch, an event, one service.",
  "Instagram/Facebook ads run cheyyunna business, launch, event, oru service.",
  "Ads send people to a profile, where they get lost. A focused page with one big WhatsApp button turns more of those paid clicks into messages.",
  "Ads profile-ilekku aalukale ayachaal avar avide lost aakum. Oru valiya WhatsApp button ulla focused page paisa koduthu konduvarunna clicks-ine kooduthal messages aakki maattum.",
  "Not for a new business with no ads: one page doesn't build trust or rank on Google.",
  "Ads illaatha puthiya business-nu venda: oru page kondu trust-um Google ranking-um kittilla."),
 ("Business Website · ₹14,999 · 7 days", "Coded · most chosen",
  "A complete website: up to 5 pages (Home, About, Services/Menu, Gallery, Contact), WhatsApp/call/Maps buttons, enquiry form, basic SEO, Google Business Profile setup. Year-1 domain + hosting included.",
  "Complete website: 5 pages vare (Home, About, Services/Menu, Gallery, Contact), WhatsApp/call/Maps buttons, enquiry form, basic SEO, Google Business Profile setup. Aadya varshathe domain-um hosting-um included.",
  "Almost every local business: café, clinic, salon, shop, homestay, gym, consultant.",
  "Mikka local businesses-num: café, clinic, salon, shop, homestay, gym, consultant.",
  "Customers check you online before visiting. This gives them everything (menu, photos, location, timings) in one link, makes you look established, and helps nearby searchers find you on Google. No monthly fee.",
  "Customers varunnathinu munpu online-il check cheyyum. Menu, photos, location, timing ellaam oru link-il kittum, ningal established aayi thonnum, aduthulla aalukal Google-il kandupidikkum. Monthly fee illa.",
  "If they want to sell products with online payment → Shopify.",
  "Online payment vechu products vilkkanamenkil → Shopify."),
 ("Growth Website · ₹29,999 · 12–15 days", "Coded",
  "Up to 12 pages, an easy editor so the client updates text/photos/offers, blog or projects section, English + Malayalam, booking form, smooth animations, full SEO on every page.",
  "12 pages vare, client-nu thanne text/photos/offers update cheyyaan easy editor, blog/projects section, English + Malayalam, booking form, smooth animations, ella page-ilum full SEO.",
  "Growing businesses with many services or branches, real estate projects, clinics with many treatments, schools/coaching centres.",
  "Kure services/branches ulla growing business, real estate projects, kure treatments ulla clinics, schools/coaching centres.",
  "More pages means more chances to appear on Google for specific searches (e.g. 'root canal Kochi'). The editor saves them calling us for every small change. Malayalam reaches local customers better.",
  "Kooduthal pages = specific searches-il ('root canal Kochi' pole) Google-il varaan kooduthal chance. Editor undenkil oro cheriya change-num nammale vilikkenda. Malayalam local customers-ne nannaayi reach cheyyum.",
  "If they won't use the editor or blog, Business is enough.",
  "Editor-o blog-o use cheyyillenkil Business mathi."),
 ("Shopify Launch · ₹29,999 · 10–12 days", "Shopify",
  "A ready-to-sell store: theme designed to their brand, up to 30 products, UPI/cards/COD, shipping set up, WhatsApp order alerts, Meta Pixel, Year-1 domain, training call. Shopify fee (₹1,499/mo) paid by client.",
  "Ready-to-sell store: brand-inu pattiya theme, 30 products vare, UPI/cards/COD, shipping setup, WhatsApp order alerts, Meta Pixel, aadya varshathe domain, training call. Shopify fee (₹1,499/mo) client kodukkanam.",
  "Anyone selling products: clothing, cosmetics, perfume, home bakers' packaged items, handicrafts, Instagram sellers.",
  "Products vilkkunna aarkkum: clothing, cosmetics, perfume, packaged food, handicrafts, Instagram sellers.",
  "Stops the 'price? size? COD?' DM loop. Customers order and pay 24/7, the owner gets alerts and ships. A proper store builds trust that an Instagram page can't.",
  "'Price? size? COD?' DM loop nirthum. Customers 24/7 order cheythu pay cheyyum, owner-inu alert varum, ship cheythaal mathi. Instagram page-nu tharaan pattaatha trust oru proper store tharum.",
  "Always say the monthly Shopify fee and 2% online-payment fee upfront (none on COD).",
  "Shopify monthly fee-um 2% online-payment fee-um aadyame parayuka (COD-nu illa)."),
 ("Shopify Growth · ₹54,999 · 15–20 days", "Shopify",
  "Everything in Launch plus custom-designed sections, up to 100 products, reviews, size charts, abandoned-cart reminders, Meta Conversions API, product SEO, offers set up, 30 days support.",
  "Launch-ile ellaam + custom-designed sections, 100 products vare, reviews, size charts, abandoned-cart reminders, Meta Conversions API, product SEO, offers setup, 30 divasam support.",
  "Established brands, 30–100 products, brands spending on ads.",
  "Established brands, 30–100 products, ads-nu paisa chelavaakkunna brands.",
  "Abandoned-cart reminders recover sales that were almost lost. Conversions API makes their ads smarter, so the same ad budget brings more buyers.",
  "Abandoned-cart reminders nashtappedaan pokunna sales thirichu pidikkum. Conversions API ads-ne smart aakkum, appo athe ad budget-il kooduthal buyers kittum.",
  "Only if products are ready and they have a marketing plan.",
  "Products ready aayi, marketing plan undenkil maathram."),
 ("Cinematic One-Page · ₹39,999 · 12–15 days", "Cinematic",
  "One scroll-film page with up to 3 cinematic scenes (~20–25 sec of film), text and buttons appearing at the right moments, mobile-optimised version, booking/WhatsApp action. AI video costs, Year-1 domain and video hosting included.",
  "3 cinematic scenes vare ulla oru scroll-film page (~20–25 sec film), correct samayathu varunna text-um buttons-um, mobile-optimised version, booking/WhatsApp action. AI video cost, aadya varshathe domain, video hosting included.",
  "A launch, one property or project, a premium ads landing page.",
  "Launch, oru property/project, premium ads landing page.",
  "First impression is everything for premium businesses. A scroll-film makes people stop, stay longer and share, which ordinary websites can't do.",
  "Premium business-nu first impression aanu ellaam. Scroll-film aalukale nirthum, kooduthal neram nilkkum, share cheyyum. Saadhaarana website-nu athu pattilla.",
  "Never sell without showing a demo.",
  "Demo kaanikkaathe sell cheyyaruthu."),
 ("Cinematic Website · ₹79,999 · 20–25 days", "Cinematic · signature",
  "A full website (up to 6 pages) with a cinematic home film of up to 8 scenes, easy editor, English + Malayalam, booking flow, full SEO, Meta Conversions API, premium video hosting.",
  "Full website (6 pages vare), 8 scenes vare ulla cinematic home film, easy editor, English + Malayalam, booking flow, full SEO, Meta Conversions API, premium video hosting.",
  "High-ticket businesses: resorts, villas, real estate developers, jewellers, fine dining, wedding/event venues.",
  "High-ticket businesses: resorts, villas, real estate developers, jewellers, fine dining, wedding/event venues.",
  "When one customer is worth ₹8,000–₹8 lakh, looking premium directly lifts bookings and price. One or two extra bookings pay for the site.",
  "Oru customer ₹8,000–₹8 lakh value ulla business-il premium look direct aayi bookings-um price-um koottum. Onno rando extra bookings kondu site recover aakum.",
  "Small café or shop → Business Website + one cinematic hero scene (₹9,999) instead.",
  "Cheriya café/shop-nu → Business Website + oru cinematic hero scene (₹9,999) mathi."),
]

TERMS = [
 ("Domain", "The website address, e.g. zelexto.com. Renewed every year (~₹1,500 for .com). Always registered in the client's name.", "Website-inte address, ex: zelexto.com. Ellaa varshavum renew cheyyanam (.com-nu ~₹1,500). Eppozhum client-inte peril register cheyyum."),
 ("Hosting", "The server that keeps the website online 24/7. Our coded sites use fast, free hosting, so no monthly cost.", "Website 24/7 online-il nirthunna server. Nammude coded sites fast aaya free hosting use cheyyunnu, monthly cost illa."),
 ("SSL", "The padlock 🔒 in the browser. Makes the site secure; Google and customers distrust sites without it.", "Browser-ile padlock 🔒. Site secure aakkum; athillenkil Google-um customers-um trust cheyyilla."),
 ("Mobile-first", "Designed for phones first, since most visitors come from phones.", "Aadyam phone-nu vendi design cheyyunnu, kaaranam mikka visitors-um phone-il ninnaanu."),
 ("SEO", "Search Engine Optimisation: setting up pages so Google understands them and shows them in searches. Nobody can guarantee #1.", "Google-nu pages manassilaakki search-il kaanikkaan vendi set cheyyunnathu. Aarkkum #1 guarantee cheyyan pattilla."),
 ("Google Business Profile", "The listing on Google Maps with photos, reviews, timings and directions. The #1 way local customers find a business.", "Google Maps-ile listing: photos, reviews, timing, directions. Local customers business kandupidikkunna #1 vazhi."),
 ("Meta Pixel", "A small code that tells Facebook/Instagram who visited and what they did, so ads can target and measure better.", "Aaru visit cheythu, enthu cheythu ennu Facebook/Instagram-ne ariyikkunna cheriya code. Ads nannaayi target cheyyaanum measure cheyyaanum."),
 ("Conversions API", "A stronger version of the Pixel that sends purchases/leads directly from the server. Ads learn better, even when browsers block tracking.", "Pixel-inte strong version: purchases/leads server-il ninnu direct aayi ayakkum. Browser tracking block cheythaalum ads nannaayi padikkum."),
 ("Editor / CMS", "A simple dashboard where the client changes text, photos and prices without coding.", "Code ariyaathe thanne client-nu text, photos, prices maattaan ulla simple dashboard."),
 ("Payment gateway", "The service that takes online payments (UPI/cards), e.g. Razorpay. Charges ~2% per payment.", "Online payments (UPI/cards) edukkunna service, ex: Razorpay. Oro payment-inum ~2%."),
 ("COD", "Cash on Delivery. Popular in Kerala; no gateway or Shopify fee on COD orders.", "Cash on Delivery. Kerala-yil popular; COD orders-nu gateway fee-um Shopify fee-um illa."),
 ("Abandoned cart", "Someone adds to cart but leaves. An automatic reminder (email/WhatsApp) brings many of them back.", "Cart-il add cheythittu pokunnavar. Automatic reminder (email/WhatsApp) kure perne thirichu konduvarum."),
 ("Scroll-triggered animation", "Movement linked to scrolling: the more you scroll, the more the scene plays. The heart of our cinematic sites.", "Scroll-umaayi link cheytha movement: kooduthal scroll cheyyumbol scene kooduthal play aakum. Nammude cinematic sites-inte core."),
 ("Revisions / rounds of changes", "Feedback rounds after the client sees the work. 2 rounds included in most plans; more cost extra.", "Work kandittu client tharunna feedback rounds. Mikka plans-ilum 2 rounds included; kooduthal venamenkil extra."),
 ("Care plan", "Optional yearly maintenance from Year 2: renewals, hosting, backups, small edits.", "Year 2 muthal optional yearly maintenance: renewals, hosting, backups, cheriya edits."),
]

FEATS = [
 ("WhatsApp button", "One tap to chat: the way Kerala customers prefer to enquire. More enquiries, fewer missed calls.", "Oru tap-il chat: Kerala customers enquire cheyyaan ishtappedunna vazhi. Kooduthal enquiries, kurachu missed calls."),
 ("Fast loading (~1 sec)", "Every extra second loses visitors. Google also ranks faster sites higher.", "Oro extra second-ilum visitors pokum. Fast sites-ne Google mukalil kaanikkum."),
 ("Custom design (no templates)", "Looks unique to their brand, not like a hundred other sites. Builds trust and recall.", "Avarude brand-inu maathram ulla look, vere nooru sites pole alla. Trust-um orma-um undaakkum."),
 ("Google Maps + Business Profile", "Shows up when people search 'café near me'. Directions in one tap.", "'Café near me' search cheyyumbol varum. Oru tap-il directions."),
 ("Enquiry / booking form", "Captures leads even at midnight, straight to email/WhatsApp.", "Pathirakkum leads pidikkum, direct aayi email/WhatsApp-ilekku."),
 ("Malayalam version", "Reaches customers who prefer Malayalam; feels local and trustworthy.", "Malayalam ishtappedunna customers-ne reach cheyyum; local-um trustworthy-um aayi thonnum."),
 ("Reviews on site", "Social proof: strangers trust other customers more than the business.", "Social proof: business-ine kaalum mattu customers-ine aanu aalukal trust cheyyunnathu."),
 ("Domain in client's name", "They truly own their online identity; no lock-in with us.", "Avarude online identity sharikkum avarudethaanu; nammal lock cheyyilla."),
]

PICK = [
 ("Café / restaurant", "Business Website", "Menu, photos, timings, Maps, WhatsApp. Premium place → + cinematic hero scene.", "Menu, photos, timing, Maps, WhatsApp. Premium place-nu → + cinematic hero scene."),
 ("Clinic / dental / physio", "Business → Growth", "Trust + treatments + booking. Many treatments → Growth for more Google searches.", "Trust + treatments + booking. Kure treatments undenkil → Growth, kooduthal Google searches-nu."),
 ("Salon / spa / gym", "Business Website", "Services, prices, gallery, WhatsApp booking.", "Services, prices, gallery, WhatsApp booking."),
 ("Homestay / small resort", "Business → Cinematic", "Rooms, photos, booking. Premium property → Cinematic One-Page/Website.", "Rooms, photos, booking. Premium property-kku → Cinematic One-Page/Website."),
 ("Real estate developer", "Growth or Cinematic Website", "Project pages, enquiries; high ticket makes cinematic worth it.", "Project pages, enquiries; high ticket aayathukondu cinematic worth aanu."),
 ("Jewellery", "Cinematic or Shopify", "Showroom brand → Cinematic. Selling online → Shopify Growth.", "Showroom brand → Cinematic. Online-il vilkkanamenkil → Shopify Growth."),
 ("Clothing / boutique", "Shopify Launch", "Products, sizes, COD, orders. 30+ products or ads → Shopify Growth.", "Products, sizes, COD, orders. 30+ products/ads undenkil → Shopify Growth."),
 ("Perfume / cosmetics", "Shopify Launch", "Scent/skin notes, samples, COD. Luxury → + cinematic opening.", "Scent/skin notes, samples, COD. Luxury-kku → + cinematic opening."),
 ("Home baker / food products", "Shopify Launch or Business", "Ships products → Shopify. Local orders only → Business + WhatsApp.", "Products ship cheyyumenkil → Shopify. Local orders maathram → Business + WhatsApp."),
 ("Coaching / tuition / school", "Growth Website", "Courses, results, Malayalam, enquiry forms, news/blog.", "Courses, results, Malayalam, enquiry forms, news/blog."),
 ("Interior designer / architect", "Business or Cinematic", "Portfolio is everything; cinematic walkthrough wins premium clients.", "Portfolio aanu ellaam; cinematic walkthrough premium clients-ne kittaan sahaayikkum."),
 ("CA / lawyer / consultant", "Business Website", "Credibility, services, contact. Clean and professional.", "Credibility, services, contact. Clean, professional."),
 ("Event / wedding planner, venue", "Cinematic One-Page / Website", "Emotional, visual purchase; film-like site sells the experience.", "Emotional, visual purchase; film pole ulla site experience sell cheyyum."),
 ("Running ads for one offer", "Landing Page", "One offer, one button, made to convert ad clicks.", "Oru offer, oru button, ad clicks convert cheyyaan vendi."),
]

CMP_HEAD = ["Plan", "Pages / products", "Edit yourself", "Google setup", "Monthly fee", "Year-1 domain", "Time", "Price"]
CMP = [
 ("Landing Page", "1 page", "No", "Pixel + GA4", "None", "At cost", "3–4 d", "₹9,999"),
 ("Business Website", "Up to 5 pages", "No (Care plan edits)", "Basic SEO + GBP", "None", "Included", "7 d", "₹14,999"),
 ("Growth Website", "Up to 12 pages", "Yes", "Full SEO + GBP", "None", "Included", "12–15 d", "₹29,999"),
 ("Shopify Launch", "30 products", "Yes", "Store SEO basics", "Shopify ₹1,499+", "Included", "10–12 d", "₹29,999"),
 ("Shopify Growth", "100 products", "Yes", "Product SEO + CAPI", "Shopify ₹1,499+", "Included", "15–20 d", "₹54,999"),
 ("Cinematic One-Page", "1 page · 3 scenes", "No", "Pixel + GA4", "None", "Included", "12–15 d", "₹39,999"),
 ("Cinematic Website", "6 pages · 8 scenes", "Yes", "Full SEO + CAPI", "None", "Included", "20–25 d", "₹79,999"),
]

CSS = """
@page{size:A4;margin:12mm 0 13mm}@page:first{margin-top:0}
html,body{background:#fff}.wrap{padding:12mm 14mm 6mm}
.hdr{background:var(--ink);color:var(--canvas);border-radius:5mm;padding:9mm 8mm;position:relative;overflow:hidden}
.hdr:before{content:"";position:absolute;right:-40mm;top:-50mm;width:110mm;height:110mm;border-radius:50%;background:radial-gradient(circle,rgba(108,92,231,.6),rgba(108,92,231,0) 68%)}
.hdr .mono{color:var(--grs);position:relative}.hdr h1{font-size:27pt;margin-top:3mm}.hdr h1 em{color:var(--vsoft)}
.hdr p{color:#C9CDD8;margin-top:3mm;position:relative;max-width:165mm}
h2.s{font-family:'Instrument Serif',serif;font-weight:400;font-size:20pt;letter-spacing:-.02em;margin:7mm 0 1.5mm}
.lead2{color:var(--gr);font-size:8.8pt;margin-bottom:1.5mm}
.bi{width:100%;border-collapse:separate;border-spacing:0 2mm}
.bi td{vertical-align:top;background:#FAF9F6;border-top:1px solid var(--line);border-bottom:1px solid var(--line);padding:2.5mm 3.2mm;font-size:8.6pt;line-height:1.42;width:50%}
.bi td:first-child{border-left:1px solid var(--line);border-radius:2.5mm 0 0 2.5mm}
.bi td:last-child{border-right:1px solid var(--line);border-radius:0 2.5mm 2.5mm 0;background:#F5F3FE}
.bi th{font-family:'Geist Mono',monospace;font-size:7pt;letter-spacing:.15em;text-transform:uppercase;color:var(--gr);text-align:left;font-weight:500;padding:0 3.2mm}
.bi tr{break-inside:avoid}
.k{display:block;font-family:'Geist Mono',monospace;font-size:6.8pt;letter-spacing:.12em;text-transform:uppercase;color:var(--violet);margin-bottom:.8mm}
.plan{border:1px solid var(--line);border-radius:3.5mm;margin-top:3mm;overflow:hidden;break-inside:avoid}
.plan .ph{background:var(--ink);color:var(--canvas);padding:2.8mm 4mm;display:flex;justify-content:space-between;align-items:baseline}
.plan .ph h3{font-size:14.5pt;color:var(--canvas)}.plan .ph span{font-family:'Geist Mono',monospace;font-size:7pt;letter-spacing:.14em;text-transform:uppercase;color:var(--lime)}
.plan table{width:100%;border-collapse:collapse}
.plan td{vertical-align:top;padding:2.2mm 3.5mm;font-size:8.4pt;line-height:1.4;border-top:1px solid var(--line);width:50%}
.plan td:first-child{background:#FAF9F6}.plan td:last-child{background:#F5F3FE}
.plan tr.no td{color:#9A4A2B}
table.t td{font-size:8pt}
.tw{break-inside:avoid}
"""

def bi(rows, heads=("English", "Manglish")):
    h = f"<table class='bi'><tr><th>{heads[0]}</th><th>{heads[1]}</th></tr>"
    for k, en, ml in rows:
        h += f"<tr><td><span class='k'>{k}</span>{en}</td><td><span class='k'>{k}</span>{ml}</td></tr>"
    return h + "</table>"

def build():
    h = [f"<!DOCTYPE html><html><head><meta charset='utf-8'><title>Zelexto — Plans explained (English + Manglish)</title><link rel='stylesheet' href='base.css'><style>{CSS}</style></head><body><div class='wrap'>"]
    h.append("<div class='hdr'><div class='mono'>Internal study guide · English + Manglish</div><h1>Every Zelexto plan, <em>explained simply</em>.</h1><p>Read this before approaching any client. It covers the 4 types of work we do, all 7 plans (what's inside, who they suit and why), the technical words in plain language, why each feature matters to a business owner, and which plan to suggest for each type of business. Prices match Zelexto-Website-Plans-2027.pdf (founding prices).</p></div>")
    h.append("<h2 class='s'>1 · The 4 types of work</h2><p class='lead2'>Every plan belongs to one of these. First decide the type, then the plan.</p>" + bi(TYPES))
    h.append("<div class='tw'><h2 class='s'>2 · All plans at a glance</h2><table class='t'><tr>" + "".join(f"<th>{x}</th>" for x in CMP_HEAD) + "</tr>" +
             "".join("<tr>" + "".join(f"<td>{c}</td>" for c in row) + "</tr>" for row in CMP) + "</table></div>")
    h.append("<h2 class='s'>3 · Each plan in detail</h2><p class='lead2'>What it is · who it suits · why it suits them · when not to offer it.</p>")
    for name, typ, w_en, w_ml, f_en, f_ml, y_en, y_ml, n_en, n_ml in PLANS:
        h.append(f"<div class='plan'><div class='ph'><h3>{name}</h3><span>{typ}</span></div><table>"
                 f"<tr><td><span class='k'>What it is</span>{w_en}</td><td><span class='k'>Enthaanu</span>{w_ml}</td></tr>"
                 f"<tr><td><span class='k'>Best for</span>{f_en}</td><td><span class='k'>Aarkku pattum</span>{f_ml}</td></tr>"
                 f"<tr><td><span class='k'>Why it suits them</span>{y_en}</td><td><span class='k'>Enthukondu pattum</span>{y_ml}</td></tr>"
                 f"<tr class='no'><td><span class='k'>⚠ Don't offer if</span>{n_en}</td><td><span class='k'>⚠ Offer cheyyaruthu</span>{n_ml}</td></tr></table></div>")
    h.append("<h2 class='s'>4 · Technical words, in plain language</h2><p class='lead2'>Use these simple explanations with clients. Never say just the jargon.</p>" + bi(TERMS))
    h.append("<h2 class='s'>5 · Why each feature matters to a business owner</h2><p class='lead2'>Clients buy results, not features. Always say the feature and then what it does for them.</p>" + bi(FEATS))
    h.append("<h2 class='s'>6 · Domain, hosting and Year 2 (simple version)</h2>" + bi([
        ("Year 1", "Business, Growth, Shopify and Cinematic plans include the domain for the first year. Coded and cinematic plans include hosting too. Landing Page: domain at cost (~₹1,500) or use theirs.",
         "Business, Growth, Shopify, Cinematic plans-il aadya varshathe domain included. Coded, cinematic plans-il hosting-um included. Landing Page: domain at cost (~₹1,500), allenkil avarudethu use cheyyaam."),
        ("Year 2+", "Coded sites: only the domain renewal (~₹1,500), or a Care plan (₹3,999 / ₹8,999 a year) where we handle everything. Cinematic: Cinematic Care ₹14,999 a year (video hosting). Shopify: Shopify fee + domain; Shopify Care ₹1,999/month is optional.",
         "Coded sites: domain renewal maathram (~₹1,500), allenkil Care plan (varsham ₹3,999 / ₹8,999), appo ellaam njangal nokkum. Cinematic: Cinematic Care varsham ₹14,999 (video hosting). Shopify: Shopify fee + domain; Shopify Care maasam ₹1,999 optional."),
        ("Ownership", "Domain always in the client's name. Shopify store on their own account and card. We hand over everything on request, with no lock-in.",
         "Domain eppozhum client-inte peril. Shopify store avarude swantham account-ilum card-ilum. Chodichaal ellaam handover cheyyum, lock-in illa."),
        ("Add-ons", "Extra page ₹1,500 · Malayalam ₹4,999 · Blog ₹4,999 · Booking ₹3,999 · Copywriting ₹750/page · Cinematic hero scene ₹9,999 · Extra cinematic scene ₹4,999 · Pixel + CAPI ₹2,999 · Express +25%.",
         "Extra page ₹1,500 · Malayalam ₹4,999 · Blog ₹4,999 · Booking ₹3,999 · Copywriting ₹750/page · Cinematic hero scene ₹9,999 · Extra cinematic scene ₹4,999 · Pixel + CAPI ₹2,999 · Express +25%.")]))
    h.append("<h2 class='s'>7 · Which plan for which business</h2><p class='lead2'>A starting point. Always confirm with the diagnosis questions on the call.</p>")
    h.append("<table class='bi'><tr><th>Business → plan · English</th><th>Manglish</th></tr>")
    for biz, plan, en, ml in PICK:
        h.append(f"<tr><td><span class='k'>{biz} → {plan}</span>{en}</td><td><span class='k'>{biz} → {plan}</span>{ml}</td></tr>")
    h.append("</table>")
    h.append("<h2 class='s'>8 · The 3 rules to remember</h2>" + bi([
        ("Type first", "Do they sell products online? → Shopify. Is it a premium, high-ticket business? → Cinematic. Everyone else → Coded.",
         "Online-il products vilkkunnundo? → Shopify. Premium, high-ticket business aano? → Cinematic. Baaki ellaarum → Coded."),
        ("One recommendation", "Show 3 options (low, recommended, premium), but clearly recommend one. Confused clients don't buy.",
         "3 options kaanikkuka (low, recommended, premium), pakshe oru plan clear aayi recommend cheyyuka. Confuse aaya client vaangilla."),
        ("Full cost first", "Say what's included, what's separate (Shopify fee, renewals) and what Year 2 costs, before they ask.",
         "Enthokke included, enthokke separate (Shopify fee, renewals), Year 2-il ethra: ellaam avar chodikkunnathinu munpe parayuka.")]))
    h.append("</div></body></html>")
    open(os.path.join(HERE, "explained.html"), "w").write("".join(h))

build(); print("ok")
