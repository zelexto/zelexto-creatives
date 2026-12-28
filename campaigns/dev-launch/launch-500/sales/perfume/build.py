#!/usr/bin/env python3
"""Perfume-business proposal (client, English) + approach guide (internal, English | Manglish).
Set BRAND to the client's brand name and re-run:  python3 build.py  [then render with Chrome]."""
import os
HERE = os.path.dirname(os.path.abspath(__file__))
BRAND = None          # e.g. "Oudh House" — None = generic wording
CLIENT = None         # e.g. "Mr. Rahul" — optional greeting
DATE = "December 2026"
b = BRAND or "your perfume brand"
B = BRAND or "Your Brand"

PHONE = f"""
<div class="phone"><div class="scr">
  <div class="bar"><span>{B.upper()}</span><span>☰</span></div>
  <div class="phero"><div class="bottle"><div class="cap"></div><div class="neck"></div><div class="glass"><span>{B.split()[0].upper()}</span></div></div><div class="mist"></div></div>
  <div class="pname">Amber Oud · Eau de Parfum</div>
  <div class="stars">★★★★★ <i>128 reviews</i></div>
  <div class="notes"><span>Top · Bergamot</span><span>Heart · Rose</span><span>Base · Oud</span></div>
  <div class="sizes"><span>10 ml</span><span class="on">30 ml</span><span>50 ml</span></div>
  <div class="pr">₹1,299 <s>₹1,599</s></div>
  <div class="btn">Add to cart</div><div class="btn wa">Order on WhatsApp</div>
  <div class="tiny">COD available · Gift wrap · Free sample with every order</div>
</div></div>"""

EXTRA_CSS = """
.phone{width:64mm;height:128mm;border-radius:9mm;background:#05070F;padding:2.6mm;border:1px solid #2A3150;position:relative}
.scr{width:100%;height:100%;border-radius:7mm;background:linear-gradient(180deg,#1B1410,#2A1E15 45%,#F4EEE6 45%);overflow:hidden;padding:4mm 3.6mm;color:#1B1410}
.bar{display:flex;justify-content:space-between;color:#E9D9C3;font-family:'Instrument Serif',serif;font-style:italic;font-size:10pt;letter-spacing:.06em}
.phero{height:44mm;position:relative;display:flex;justify-content:center;align-items:flex-end}
.bottle{display:flex;flex-direction:column;align-items:center;margin-bottom:2mm}
.cap{width:9mm;height:6mm;background:linear-gradient(90deg,#8C6A3B,#E8C98E,#8C6A3B);border-radius:1mm}
.neck{width:5mm;height:2.5mm;background:#C9A46A}
.glass{width:21mm;height:24mm;border-radius:3mm;background:linear-gradient(135deg,rgba(255,214,150,.95),rgba(196,120,40,.9) 55%,rgba(120,60,15,.95));display:flex;align-items:center;justify-content:center;box-shadow:inset 0 0 0 1px rgba(255,255,255,.35)}
.glass span{font-family:'Instrument Serif',serif;font-size:7pt;color:#3A2410;letter-spacing:.12em;background:rgba(255,245,230,.7);padding:1px 4px}
.mist{position:absolute;top:6mm;left:50%;width:26mm;height:20mm;background:radial-gradient(circle,rgba(255,240,220,.35),rgba(255,240,220,0) 70%);transform:translateX(-10%)}
.pname{font-family:'Instrument Serif',serif;font-size:12pt;margin-top:3mm}
.stars{font-size:7pt;color:#B8862E}.stars i{color:#6D6258;font-style:normal}
.notes{display:flex;flex-wrap:wrap;gap:1mm;margin-top:2mm}.notes span{font-size:6pt;border:1px solid #D9CDBD;border-radius:99px;padding:.6mm 1.8mm;background:#fff}
.sizes{display:flex;gap:1.2mm;margin-top:2mm}.sizes span{font-size:6.5pt;border:1px solid #CDBFAE;border-radius:1.5mm;padding:.8mm 2mm}.sizes .on{background:#1B1410;color:#F4EEE6;border-color:#1B1410}
.pr{font-family:'Instrument Serif',serif;font-size:14pt;margin-top:2mm}.pr s{font-size:8pt;color:#8B7F73}
.btn{background:#1B1410;color:#F4EEE6;text-align:center;font-size:7.5pt;font-weight:600;border-radius:2mm;padding:2mm;margin-top:1.8mm}
.btn.wa{background:#25D366;color:#06230F}
.tiny{font-size:5.6pt;color:#6D6258;text-align:center;margin-top:1.8mm}
.cover{display:grid;grid-template-columns:1.15fr .85fr;gap:8mm;margin-top:10mm;align-items:center;position:relative}
.prob{display:grid;grid-template-columns:1fr 1fr;gap:3mm;margin-top:6mm}
.prob div{background:#121831;border:1px solid #232B4A;border-radius:3mm;padding:3.5mm;font-size:8.4pt;color:#D6D9E2}
.prob b{display:block;color:var(--lime);font-size:8.6pt;margin-bottom:1mm}
.opt{display:grid;grid-template-columns:repeat(3,1fr);gap:3.5mm;margin-top:5mm;align-items:start}
.opt .card{display:block}
.feat{display:grid;grid-template-columns:repeat(3,1fr);gap:3mm;margin-top:4mm}
.feat div{background:#fff;border:1px solid var(--line);border-radius:3mm;padding:3.5mm}
.feat b{display:block;font-size:8.8pt;margin-bottom:1mm}.feat p{font-size:8pt;color:var(--gr);line-height:1.4}
.feat i{font-style:normal;font-size:13pt;display:block;margin-bottom:1mm}
.bi{width:100%;border-collapse:separate;border-spacing:0 2mm;margin-top:1mm}
.bi td{vertical-align:top;background:#FAF9F6;border-top:1px solid var(--line);border-bottom:1px solid var(--line);padding:2.6mm 3.2mm;font-size:8.7pt;line-height:1.42;width:50%}
.bi td:first-child{border-left:1px solid var(--line);border-radius:2.5mm 0 0 2.5mm}
.bi td:last-child{border-right:1px solid var(--line);border-radius:0 2.5mm 2.5mm 0;background:#F5F3FE}
.bi th{font-family:'Geist Mono',monospace;font-size:7pt;letter-spacing:.15em;text-transform:uppercase;color:var(--gr);text-align:left;font-weight:500;padding:0 3.2mm}
.bi tr{break-inside:avoid}
.bi .k{display:block;font-family:'Geist Mono',monospace;font-size:6.6pt;letter-spacing:.12em;text-transform:uppercase;color:var(--violet);margin-bottom:.8mm}
.g h2.s{font-family:'Instrument Serif',serif;font-weight:400;font-size:19pt;letter-spacing:-.02em;margin:7mm 0 1.5mm;break-after:avoid}
.g .lead2{color:var(--gr);font-size:8.8pt;margin-bottom:1.5mm}
.g .warnbox{background:#FFF5EF;border:1px solid #F2C9B4;border-radius:3mm;padding:3.5mm 4mm;margin-top:2mm;break-inside:avoid;font-size:8.7pt}
.g .warnbox h4{color:#B4532F;margin-bottom:1mm}
.chk{display:grid;grid-template-columns:1fr 1fr;gap:2mm 4mm;margin-top:2mm}
.chk div{background:#FAF9F6;border:1px solid var(--line);border-radius:2.5mm;padding:2.6mm 3.2mm;font-size:8.5pt}
"""

def r(n):
    s = f"{int(n):d}"
    if len(s) <= 3: return "₹" + s
    h, t = s[:-3], s[-3:]; p = []
    while len(h) > 2: p.insert(0, h[-2:]); h = h[:-2]
    if h: p.insert(0, h)
    return "₹" + ",".join(p) + "," + t

SHOP_Y1 = round(1499 * 12 * 1.18)  # Shopify Basic yearly incl. GST

def proposal():
    greet = f"Prepared for {CLIENT} · {B}" if CLIENT else f"Prepared for {B}"
    return f"""<!DOCTYPE html><html><head><meta charset="utf-8"><title>Zelexto — Online store proposal for {B}</title>
<link rel="stylesheet" href="../plans-v2/base.css"><style>{EXTRA_CSS}</style></head><body>

<section class="page dark glow">
  <div class="top"><div class="logo">zelexto<span>.studio</span></div><div class="mono">Proposal · {DATE}</div></div>
  <div class="cover">
    <div>
      <div class="mono" style="color:var(--lime)">{greet}</div>
      <h1 style="margin-top:3mm;font-size:33pt">An online store that sells the <em>feeling</em>, not just the bottle.</h1>
      <p class="lead">People can't smell a perfume online. So your website has to do what your tester does in the shop: create desire, build trust and make ordering effortless. Here is how we'd do that for {b}.</p>
    </div>
    <div style="display:flex;justify-content:center">{PHONE}</div>
  </div>
  <div class="mono" style="margin-top:9mm">What usually holds perfume sellers back</div>
  <div class="prob">
    <div><b>Orders stuck in DMs</b>Every order is a chat: price? sizes? COD? address? Hours lost, and buyers drop off while waiting.</div>
    <div><b>No trust for new buyers</b>Strangers hesitate to pay an Instagram page. A proper store with reviews and policies removes that doubt.</div>
    <div><b>Can't smell, can't decide</b>Without scent notes, moods and samples, people don't know which perfume to pick, so they pick none.</div>
    <div><b>Ads with nowhere to land</b>Ads that send people to a profile waste money. A store turns that traffic into orders you can measure.</div>
  </div>
  <p class="small" style="margin-top:4mm;position:relative">The phone above is a concept preview made for this proposal. Your store will be designed around your own bottles, photos and brand.</p>
  <div class="foot"><span>zelexto.com · +91 85900 90380</span><span>1</span></div>
</section>

<section class="page">
  <div class="top"><div class="logo">zelexto<span>.studio</span></div><div class="mono">Our recommendation</div></div>
  <h2 style="margin-top:8mm">Your own <em>Shopify store</em>, built for perfume.</h2>
  <p class="lead">Shopify handles checkout, payments, stock and orders reliably. We design it around how people choose fragrance, set up payments and delivery, add your products, and train you to run it from your phone.</p>
  <div class="feat">
    <div><i>🌿</i><b>Scent notes & moods</b><p>Top, heart and base notes, plus mood tags (fresh, oud, floral, sweet) on every product.</p></div>
    <div><i>🧭</i><b>"Find your scent" guide</b><p>A short quiz or mood filter that points undecided buyers to the right perfume.</p></div>
    <div><i>🧪</i><b>Samples & discovery sets</b><p>Let people try before a full bottle. This is the biggest trust-builder for online perfume.</p></div>
    <div><i>🎁</i><b>Sizes, combos & gifting</b><p>10/30/50 ml variants, combo offers, gift wrap and a message card at checkout.</p></div>
    <div><i>💳</i><b>UPI, cards & COD</b><p>Razorpay for online payments plus Cash on Delivery. Order alerts straight to your WhatsApp.</p></div>
    <div><i>🚚</i><b>Delivery set up right</b><p>Courier connected with perfume-safe shipping (fragrances usually go by surface). Tracking for customers.</p></div>
  </div>
  <h3 style="margin-top:7mm">Three ways to start</h3>
  <div class="opt">
    <div class="card">
      <h4>Essential</h4><div class="what">Business Website + WhatsApp ordering</div>
      <div class="price">₹14,999</div><div class="time">7 working days</div>
      <ul class="f"><li>Up to 5 pages, product showcase</li><li>"Order on WhatsApp" on every product</li><li>No monthly platform fee</li><li class="x">No cart or online payment: orders stay manual</li></ul>
    </div>
    <div class="card hero"><span class="tag">Recommended</span>
      <h4>Shopify Launch</h4><div class="what">A complete store you run yourself</div>
      <div class="price">₹29,999</div><div class="was">Regular <s>₹39,999</s></div><div class="time">10–12 working days</div>
      <ul class="f"><li>Store designed around your brand</li><li>Up to 30 products with sizes & scent notes</li><li>UPI / cards / COD + WhatsApp order alerts</li><li>Shipping, reviews, policies, Meta Pixel</li><li>Year-1 domain included</li><li>Training call + video guide</li></ul>
    </div>
    <div class="card">
      <h4>Signature</h4><div class="what">Shopify Launch + cinematic opening</div>
      <div class="price">₹39,998</div><div class="time">13–15 working days</div>
      <ul class="f"><li>Everything in Shopify Launch</li><li>Scroll-triggered film: your bottle turns, mist sprays, notes appear</li><li>Made from your real product photos</li><li>The premium first impression for a luxury brand</li></ul>
    </div>
  </div>
  <p class="small" style="margin-top:3mm">More than 30 products, or running ads at scale? <b>Shopify Growth (₹54,999)</b> adds custom sections, up to 100 products, abandoned-cart reminders and the Meta Conversions API.</p>
  <div class="foot"><span>Founding prices for our first 8 clients. GST extra if applicable.</span><span>2</span></div>
</section>

<section class="page">
  <div class="top"><div class="logo">zelexto<span>.studio</span></div><div class="mono">Costs · timeline · next step</div></div>
  <h2 style="margin-top:8mm">Every cost, <em>upfront</em>.</h2>
  <table class="t" style="margin-top:4mm">
    <tr><th>Item</th><th>Shopify Launch</th><th>Signature</th><th>Paid to</th></tr>
    <tr><td>Design, build, setup & training</td><td class="n">₹29,999</td><td class="n">₹39,998</td><td>Zelexto (one-time)</td></tr>
    <tr><td>Domain, Year 1</td><td class="n">Included</td><td class="n">Included</td><td>Registered in your name</td></tr>
    <tr><td>Shopify Basic plan</td><td class="n">{r(SHOP_Y1)}/yr</td><td class="n">{r(SHOP_Y1)}/yr</td><td>Shopify, on your card (₹1,499/mo + GST, yearly)</td></tr>
    <tr><td>Online payment fees</td><td class="n">~2% + 2%</td><td class="n">~2% + 2%</td><td>Razorpay ~2% + Shopify 2% on online payments. <b>Nothing on COD.</b></td></tr>
    <tr class="tot"><td>First-year total</td><td class="n">≈ {r(29999+SHOP_Y1)}</td><td class="n">≈ {r(39998+SHOP_Y1)}</td><td>+ payment fees on online orders</td></tr>
  </table>
  <p class="small" style="margin-top:2mm">Year 2 onwards: Shopify plan + domain renewal (~₹1,500). Optional Shopify Care ₹1,999/month: we upload new products, update offers and keep the store healthy.</p>

  <div class="grid2" style="margin-top:6mm">
    <div class="card"><h4>Timeline (Shopify Launch)</h4><ul class="f">
      <li><b>Day 1–2:</b> call, product list, homepage design</li>
      <li><b>Day 3–7:</b> store build, products, payments, shipping</li>
      <li><b>Day 8–10:</b> your review, 2 rounds of changes</li>
      <li><b>Day 10–12:</b> test orders, launch, training</li></ul></div>
    <div class="card"><h4>What we need from you</h4><ul class="f">
      <li>Logo and product photos (we can suggest a simple shoot)</li>
      <li>Product list: names, sizes, prices, scent notes</li>
      <li>Your courier (or we set up Shiprocket)</li>
      <li>Bank / Razorpay details for payments</li></ul></div>
  </div>
  <div class="grid2" style="margin-top:4mm">
    <div class="card"><h4>Payment</h4><ul class="f"><li>Shopify Launch: 50% to start, 50% at launch</li><li>Signature: 40% start · 40% design approval · 20% launch</li><li>UPI or bank transfer, invoice for every payment</li></ul></div>
    <div class="card"><h4>You own everything</h4><ul class="f"><li>Store on your Shopify account and card</li><li>Domain in your name</li><li>All photos, content and customer data are yours</li></ul></div>
  </div>
  <div class="cta" style="position:absolute;left:0;right:0;bottom:0;background:var(--ink);color:var(--canvas);padding:8mm 14mm 9mm;display:flex;justify-content:space-between;align-items:flex-end">
    <div><h3 style="font-size:21pt;color:var(--canvas)">Next step: see your <em style="color:var(--vsoft)">homepage first.</em></h3><p class="small" style="color:var(--grs);margin-top:2mm">Confirm the plan, and we'll design your homepage with one of your perfumes. The build starts only if you love it.</p></div>
    <div style="text-align:right;font-size:9.4pt;line-height:1.7"><span style="display:inline-block;background:var(--lime);color:var(--ink);font-weight:600;padding:6px 13px;border-radius:99px;font-size:10pt;margin-bottom:2mm;white-space:nowrap">WhatsApp +91 85900 90380</span><br>hello@zelexto.com · zelexto.com</div>
  </div>
</section>
</body></html>"""

# ---------- internal guide: rows of (label, English, Manglish) ----------
OPEN = [
 ("First message", "Hi! Thanks for messaging Zelexto 😊 I help perfume brands sell online with their own store. Quick questions: where do you sell now (Instagram, WhatsApp, shop)? Roughly how many products?",
  "Hi! Zelexto-yilekku message cheythathinu thanks 😊 Perfume brands-ne avarude swantham store vazhi online-il vilkkaan njan help cheyyunnu. Randu chodyam: ippo evideyaanu vilkkunnathu (Instagram, WhatsApp, shop)? Ethra products und?"),
 ("Ask for the call", "A 10-minute call is the fastest way to suggest the right setup and an exact price. When are you free today?",
  "Correct setup-um exact price-um parayaan oru 10 minute call aanu best. Innu eppozha free?"),
 ("Call opening", "Hi [Name], Akash from Zelexto. Thanks for your time. I'll ask a few things about your perfume business, then suggest what fits. No pressure at all.",
  "Hi [Name], Zelexto-il ninnu Akash aanu. Samayam thannathinu thanks. Ningalude perfume business-ine kurichu kurachu chodichittu, enthaanu fit aakunnathu ennu suggest cheyyaam. Oru pressure-um illa."),
]
DISC = [
 ("Where they sell", "Where do most orders come from now: Instagram DMs, WhatsApp, a shop, Amazon/Meesho? About how many orders a month?",
  "Ippo kooduthal orders evide ninnaanu: Instagram DM, WhatsApp, shop, Amazon/Meesho? Maasam ethra orders varum?"),
 ("Brand type ⚠", "Is it your own brand, attars, or other brands you resell?",
  "Ithu ningalude swantham brand aano, attar aano, allenkil vere brands resell cheyyunnatho?"),
 ("Products & sizes", "How many perfumes do you have, and in how many sizes (10, 30, 50 ml)?",
  "Ethra perfumes und, oro onninum ethra sizes (10, 30, 50 ml)?"),
 ("Order value & COD", "What's a typical order value? Do customers ask for cash on delivery a lot?",
  "Saadhaarana oru order ethra rupa varum? Customers COD kooduthal chodikkaarundo?"),
 ("Shipping ⚠", "How do you ship now? Any courier refusing perfume, or delays?",
  "Ippo engane aanu ship cheyyunnathu? Ethenkilum courier perfume edukkilla ennu paranjittundo, delay undo?"),
 ("Ads & goals", "Do you run ads, or plan to? What would make this website a success for you in 6 months?",
  "Ads run cheyyunnundo, plan undo? 6 maasam kazhinju ee website success aayi ennu parayaan enthu nadakkanam?"),
]
PITCH = [
 ("The core idea", "Perfume is bought on feeling, and online nobody can smell it. So the website has to do what your tester does in the shop: create desire and make choosing easy.",
  "Perfume aalukal vaangunnathu feeling kondaanu, pakshe online-il aarkkum smell cheyyan pattilla. Athukondu shop-ile tester cheyyunna pani website cheyyanam: aagraham undaakkanam, select cheyyunnathu easy aakkanam."),
 ("What we build", "We build your own Shopify store: each perfume with scent notes, mood, sizes and reviews, a 'find your scent' guide, sample sets, combos and gift wrap. Customers pay by UPI, card or COD, and every order comes to your WhatsApp.",
  "Ningalude swantham Shopify store undaakki tharum: oro perfume-inum scent notes, mood, sizes, reviews; 'find your scent' guide; sample sets, combos, gift wrap. Customers UPI, card, COD vazhi pay cheyyum, ella order-um ningalude WhatsApp-il varum."),
 ("Pain → gain", "No more answering 'price? size? COD?' in DMs all day. The store answers, takes payment and sends you the order.",
  "Divasam muzhuvan DM-il 'price? size? COD?' ennu reply cheyyenda. Store thanne answer cheyyum, payment edukkum, order ningalkku ayakkum."),
 ("Samples (trust)", "Sample and discovery sets are the biggest trust-builder online. People try a 2 ml vial, then buy the full bottle.",
  "Online-il trust undaakkaan ettavum nallathu sample/discovery sets aanu. Aadyam 2 ml try cheyyum, ishtapettaal full bottle vaangum."),
]
OPTS = [
 ("Show 3 options", "There are three ways to do this. Essential at ₹14,999 is a website with WhatsApp ordering: no cart, orders stay manual. <b>What I recommend is Shopify Launch at ₹29,999</b>: a complete store you run yourself. If you want it to feel luxury, Signature at ₹39,998 adds a cinematic opening where your bottle turns and mist sprays as people scroll.",
  "Ithu cheyyaan moonnu vazhikal und. Essential ₹14,999: WhatsApp ordering ulla website, cart illa, orders manual aayi thanne. <b>Njan recommend cheyyunnathu Shopify Launch ₹29,999 aanu</b>: ningal thanne run cheyyunna complete store. Luxury feel venamenkil Signature ₹39,998: scroll cheyyumbol ningalude bottle karangi mist varunna cinematic opening."),
 ("Price → orders", "Your average order is about ₹1,200 (use their number). The store is ₹29,999, about 25 orders. Shopify's ₹1,499 a month is roughly one order a month.",
  "Ningalude average order ~₹1,200 alle (avarude number use cheyyuka). Store ₹29,999, athaayathu ~25 orders. Shopify-yude maasam ₹1,499 ennu paranjaal maasam oru order maathram."),
 ("Full cost (say it first)", f"Upfront, so there are no surprises: ₹29,999 to us once. Shopify charges about {r(SHOP_Y1)} a year including GST, directly on your card. Online payments have about 2% gateway plus 2% Shopify fee; COD has none. Year 1 domain is included.",
  f"Surprise onnum varaathirikkaan aadyame parayaam: nammalkku ₹29,999 oru thavana. Shopify varsham ~{r(SHOP_Y1)} GST ulpede, ningalude card-il direct aayi. Online payments-nu ~2% gateway-um 2% Shopify fee-um; COD-nu onnum illa. Aadya varshathe domain included."),
 ("Close", "If this feels right, I'll design your homepage with one of your perfumes in 48 hours. If you love it, we start with 50%. If not, no problem.",
  "Ithu ok aayi thonnunnenkil, ningalude oru perfume vechu homepage 48 hours-il design cheythu ayakkam. Ishtapettaal 50% thannu start cheyyaam. Illenkil oru problem-um illa."),
]
OBJ = [
 ("“I'm selling fine on Instagram.”", "Great, that means people already want your perfumes. A store doesn't replace Instagram; it catches the buyers who won't DM, works while you sleep, and makes your ads pay back.",
  "Super, appo aalukalkku ningalude perfumes already ishtamaanu. Store Instagram-ne replace cheyyilla; DM cheyyaan madiyulla buyers-ne pidikkum, ningal urangumbozhum work cheyyum, ads-nu return tharum."),
 ("“Amazon / Meesho is enough.”", "Marketplaces are good for reach, but they take a commission on every order, own the customer, and put you next to cheaper sellers. Your store builds your brand and repeat customers. Many brands do both.",
  "Marketplaces reach-nu nallathaanu, pakshe oro order-inum commission edukkum, customer avarudethaakum, cheap sellers-inte aduthu ningale nirthum. Swantham store ningalude brand-um repeat customers-um undaakkum. Kure brands randum cheyyunnund."),
 ("“Shopify monthly fee?”", "₹1,499 a month covers hosting, secure checkout, payments and order management, about one order a month. It's on your own account, so you always own the store.",
  "Maasam ₹1,499-il hosting, secure checkout, payments, order management ellaam und, maasam oru order-inte cost maathram. Ningalude swantham account aayathukondu store eppozhum ningaludethaanu."),
 ("“People can't smell online.”", "Exactly why we add scent notes, mood guides and sample sets. Small samples turn 'not sure' into a first order, then full bottles.",
  "Athukondaanu scent notes, mood guide, sample sets add cheyyunnathu. Cheriya samples 'doubt' ulla aale aadyathe order-ilekkum pinne full bottle-ilekkum ethikkum."),
 ("“Too expensive.”", "Start with Essential at ₹14,999 and WhatsApp ordering, then upgrade to Shopify when orders grow. Upgrading later costs a bit more overall, so if you expect 50+ orders a month, Shopify now is cheaper.",
  "Essential ₹14,999-il WhatsApp ordering vechu start cheyyaam, orders koodumbol Shopify-ilekku upgrade cheyyaam. Pinne upgrade cheythaal motham kurachu kooduthal aakum, athukondu maasam 50+ orders pratheekshikkunnenkil ippo thanne Shopify aanu laabham."),
 ("“COD returns are a problem.”", "We can set COD only above a minimum order, add a small COD fee, and confirm COD orders on WhatsApp before shipping. That cuts fake orders a lot.",
  "COD oru minimum order-inu mukalil maathram aakkaam, cheriya COD fee vekkaam, ship cheyyunnathinu munpu WhatsApp-il COD orders confirm cheyyaam. Fake orders kure kurayum."),
]
FOLLOW = [
 ("After the call", "Thanks [Name]! As discussed: Shopify Launch, ₹29,999, live in 10–12 days. Next: I'll send your homepage design by [day]. Could you share your logo, 3–4 product photos and the product list?",
  "Thanks [Name]! Samsaarichathu pole: Shopify Launch, ₹29,999, 10–12 days-il live. Next: [day]-nullil homepage design ayakkam. Logo, 3–4 product photos, product list ayakkamo?"),
 ("Day 3 follow-up", "Hi [Name], I made a quick idea for your best-seller's product page: scent notes, sizes and a sample add-on. Want me to send it?",
  "Hi [Name], ningalude best-seller-inu oru product page idea undaakki: scent notes, sizes, sample add-on. Ayakkatte?"),
]

def rows(title, lead, data):
    h = f"<div style='break-inside:avoid'><h2 class='s'>{title}</h2>" + (f"<p class='lead2'>{lead}</p>" if lead else "")
    h += "<table class='bi'><tr><th>English</th><th>Manglish</th></tr>"
    for k, en, ml in data:
        h += f"<tr><td><span class='k'>{k}</span>{en}</td><td><span class='k'>{k}</span>{ml}</td></tr>"
    return h + "</table></div>"

def guide():
    css = EXTRA_CSS + """
@page{size:A4;margin:12mm 0 13mm}@page:first{margin-top:0}
html,body{background:#fff}.wrap{padding:12mm 14mm 6mm}
.hdr{background:var(--ink);color:var(--canvas);border-radius:5mm;padding:9mm 8mm;position:relative;overflow:hidden}
.hdr:before{content:"";position:absolute;right:-40mm;top:-50mm;width:110mm;height:110mm;border-radius:50%;background:radial-gradient(circle,rgba(108,92,231,.6),rgba(108,92,231,0) 68%)}
.hdr .mono{color:var(--grs);position:relative}.hdr h1{font-size:26pt;margin-top:3mm}.hdr h1 em{color:var(--vsoft)}
.hdr p{color:#C9CDD8;margin-top:3mm;position:relative;max-width:165mm}
.dec{display:grid;grid-template-columns:1.3fr 1fr;border:1px solid var(--line);border-radius:3mm;overflow:hidden;margin-top:2mm;background:#FAF9F6}
.dec div{padding:2.4mm 3.4mm;border-top:1px solid var(--line);font-size:8.6pt}.dec div:nth-child(-n+2){border-top:none}
.dec .a{font-weight:600;color:var(--violet);background:#F3F1FD}
"""
    h = [f"<!DOCTYPE html><html><head><meta charset='utf-8'><title>Zelexto — Perfume business approach guide (EN + Manglish)</title><link rel='stylesheet' href='../plans-v2/base.css'><style>{css}</style></head><body class='g'><div class='wrap'>"]
    h.append("<div class='hdr'><div class='mono'>Internal · for Akash only · English + Manglish</div><h1>How to approach a <em>perfume business</em>.</h1><p>Goal of the call: understand how they sell, check the 2 risks, recommend <b>Shopify Launch (₹29,999)</b> in most cases, say the full cost upfront, and close with a homepage design. Send the proposal PDF only after the call (or after they answer the first questions).</p></div>")
    h.append("<h2 class='s'>1 · Which option to recommend</h2><div class='dec'>")
    for q, a in [("Sells on Instagram/WhatsApp, up to ~30 products", "Shopify Launch ₹29,999 (default)"),
                 ("Own brand, 30–100 products incl. sizes, runs/plans ads", "Shopify Growth ₹54,999"),
                 ("Premium / luxury positioning, strong visuals matter", "Signature: Launch + cinematic hero ₹39,998"),
                 ("Very few products, refuses monthly fees, low order volume", "Essential: Business Website ₹14,999 + WhatsApp ordering")]:
        h.append(f"<div>{q}</div><div class='a'>→ {a}</div>")
    h.append("</div>")
    h.append("<h2 class='s'>2 · Before the call (5 min)</h2><div class='chk'>" + "".join(f"<div>{x}</div>" for x in [
        "Open their Instagram: count products, check sizes, prices, reviews, how they take orders.",
        "Note 1 gap to mention: e.g. 'price only in DM', 'no sample option', 'link in bio goes nowhere'.",
        "Check brand names in their posts. Do any listings use famous brand names? (see risks)",
        "Keep the proposal PDF, zelexto.com/#work and lead-sheet.csv open."]) + "</div>")
    h.append("<div class='warnbox'><h4>⚠ The 2 risks to check before quoting</h4><b>1 · Copies / 'inspired by':</b> if they sell first copies, or name products like 'Inspired by Dior Sauvage', that's a trademark problem. Shopify can shut the store, and Meta rejects ads using brand names. Own brands, attars and genuine resellers with invoices are fine. Ask politely: <i>“Are these your own blends, or do you resell brands?”</i> Don't build or advertise for copies.<br><br><b>2 · Shipping:</b> perfume contains alcohol and is treated as flammable, so many couriers accept it only by surface (road), and some refuse. Confirm their courier, or check Shiprocket's surface options, before promising delivery times.</div>")
    h.append(rows("3 · Opening", None, OPEN))
    h.append(rows("4 · Discovery questions", "Ask, then listen. ⚠ marks the two risk checks.", DISC))
    h.append(rows("5 · The pitch", None, PITCH))
    h.append(rows("6 · Present options, cost and close", "Recommend the middle option. Say the full cost before they ask.", OPTS))
    h.append(rows("7 · Objections", None, OBJ))
    h.append(rows("8 · Follow-up messages", None, FOLLOW))
    h.append("<p class='small' style='margin-top:5mm'>After the call: log the lead in lead-sheet.csv. Edit build.py (BRAND, CLIENT) to personalise the proposal PDF before sending.</p></div></body></html>")
    return "".join(h)

open(os.path.join(HERE, "proposal.html"), "w").write(proposal())
open(os.path.join(HERE, "guide.html"), "w").write(guide())
print("built", B)
