// node build.js  → validates days/*.json and writes CALENDAR.md, calendar.csv, weeks/*.md, calendar.html
const fs = require('fs'), path = require('path');
const D = __dirname, sk = require('./skeleton.json');
const days = [], issues = [];
for (const [date] of sk) {
  const f = path.join(D, 'days', date + '.json');
  if (!fs.existsSync(f)) { issues.push(`${date}: MISSING`); continue; }
  try { days.push(JSON.parse(fs.readFileSync(f, 'utf8'))); } catch (e) { issues.push(`${date}: bad JSON ${e.message}`); }
}
// ---- validation
const em = s => ((s || '').match(/\*[^*]+\*/g) || []).length;
const stat = s => /\b\d{1,3}(\.\d+)?\s?%|\b\d+x\b/i.test(s || '');
for (const d of days) {
  const p = `${d.date}`;
  if (!d.reel || !d.post || !d.carousel) { issues.push(`${p}: missing section`); continue; }
  if (em(d.post.headline) !== 1) issues.push(`${p} post headline emphasis=${em(d.post.headline)}: ${d.post.headline}`);
  (d.carousel.slides || []).forEach(s => { if (em(s.headline) > 1) issues.push(`${p} slide ${s.n} has ${em(s.headline)} emphasis words`); });
  const n = (d.carousel.slides || []).length; if (n < 6 || n > 8) issues.push(`${p} carousel slides=${n}`);
  const b = (d.reel.beats || []).length; if (b < 4 || b > 7) issues.push(`${p} reel beats=${b}`);
  if ((d.reel.hook || '').split(/\s+/).length > 7) issues.push(`${p} reel hook >7 words: ${d.reel.hook}`);
  for (const k of ['reel', 'post', 'carousel']) {
    const h = d[k].hashtags || []; if (h.length < 5 || h.length > 8) issues.push(`${p} ${k} hashtags=${h.length}`);
    const txt = JSON.stringify(d[k]); if (stat(txt)) issues.push(`${p} ${k}: possible statistic → check (${txt.match(/\b\d{1,3}(\.\d+)?\s?%|\b\d+x\b/i)[0]})`);
    if (/brand(ing)? identity|social media management|content marketing/i.test(txt)) issues.push(`${p} ${k}: off-positioning service`);
  }
}
// ---- outputs
const plain = s => (s || '').replace(/\*/g, '');
const md = s => (s || '').replace(/\n/g, '  \n');
const wk = d => { const t = new Date(d + 'T00:00:00Z'), s = new Date('2026-12-07T00:00:00Z'); return Math.floor((t - s) / 864e5 / 7) + 1; };
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
const emh = s => esc(s).replace(/\*([^*]+)\*/g, '<em>$1</em>');

// CALENDAR.md
let cal = `# Zelexto content calendar · 11 Dec 2026 → 30 Jan 2027\n\n${days.length} days × (Reel + Post + Carousel) = ${days.length * 3} pieces. Full copy: \`weeks/\`. Viewer: \`calendar.html\`. ⚠ = has a verify note. 🎬 = reel already rendered.\n\n| Date | Day | Pillar | Reel hook (7:30 PM) | Post (1 PM) | Carousel (9 AM) |\n|---|---|---|---|---|---|\n`;
for (const d of days) cal += `| ${d.date.slice(5)}${d.verify ? ' ⚠' : ''} | ${d.weekday} | ${d.pillar} | ${d.reel.existing_asset ? '🎬 ' : ''}${plain(d.reel.hook)} | ${plain(d.post.headline)} | ${plain(d.carousel.title)} |\n`;
fs.writeFileSync(path.join(D, 'CALENDAR.md'), cal);

// CSV
const q = s => `"${String(s ?? '').replace(/"/g, '""')}"`;
const ex=p=>fs.existsSync(path.join(D,p))?"rendered":"todo";
const rows = [['date', 'weekday', 'pillar', 'format', 'time', 'hook/headline', 'caption', 'cta', 'hashtags', 'asset', 'verify', 'status']];
for (const d of days) {
  rows.push([d.date, d.weekday, d.pillar, 'Carousel', d.carousel.post_time, plain(d.carousel.title), d.carousel.caption, d.carousel.cta, (d.carousel.hashtags || []).join(' '), `assets/carousels/${d.date}/`, d.verify, ex(`assets/carousels/${d.date}/01.jpg`)]);
  rows.push([d.date, d.weekday, d.pillar, 'Post', d.post.post_time, plain(d.post.headline), d.post.caption, d.post.cta, (d.post.hashtags || []).join(' '), `assets/posts/${d.date}.jpg`, d.verify, ex(`assets/posts/${d.date}.jpg`)]);
  rows.push([d.date, d.weekday, d.pillar, 'Reel', d.reel.post_time, plain(d.reel.hook), d.reel.caption, d.reel.cta, (d.reel.hashtags || []).join(' '), `assets/reels/${d.date}.mp4`, d.verify, ex(`assets/reels/${d.date}.mp4`)]);
}
fs.writeFileSync(path.join(D, 'calendar.csv'), rows.map(r => r.map(q).join(',')).join('\n'));

// weeks/*.md
fs.mkdirSync(path.join(D, 'weeks'), { recursive: true });
const byWeek = {};
days.forEach(d => (byWeek[wk(d.date)] ||= []).push(d));
for (const [w, list] of Object.entries(byWeek)) {
  let o = `# Week ${w} · ${list[0].date} → ${list.at(-1).date}\n`;
  for (const d of list) {
    o += `\n---\n\n## ${d.weekday} ${d.date} · ${d.pillar}\n**Topic:** ${d.topic}\n`;
    if (d.trend_note) o += `\n**Why now:** ${d.trend_note}\n`;
    if (d.verify) o += `\n> ⚠ **Verify before posting:** ${d.verify}\n`;
    const r = d.reel;
    o += `\n### 🎬 Reel · ${r.post_time} · ${r.style}${r.existing_asset ? ` · ✅ ready: \`video-ad/${r.existing_asset}\`` : ''}\n**${r.title}**, hook: **${r.hook}**\n\n| Time | Visual | On-screen | VO |\n|---|---|---|---|\n`;
    for (const b of r.beats || []) o += `| ${b.t} | ${b.visual} | ${b.text || ''} | ${b.vo || ''} |\n`;
    o += `\n**Audio:** ${r.audio || ''} · **CTA:** ${r.cta}\n\n**Caption:**\n\n${md(r.caption)}\n\n${(r.hashtags || []).join(' ')}\n`;
    const p = d.post;
    o += `\n### 🖼 Post · ${p.post_time} · ${p.layout}\n**${p.headline}**\n\n${p.subtext || ''}\n\n*Visual:* ${p.visual} · **CTA:** ${p.cta}\n\n**Caption:**\n\n${md(p.caption)}\n\n${(p.hashtags || []).join(' ')}\n`;
    const c = d.carousel;
    o += `\n### 📚 Carousel · ${c.post_time} · ${c.style}: ${c.title}\n\n`;
    for (const s of c.slides || []) o += `${s.n}. **${s.headline}**: ${s.body || ''}\n`;
    o += `\n**CTA:** ${c.cta}\n\n**Caption:**\n\n${md(c.caption)}\n\n${(c.hashtags || []).join(' ')}\n`;
  }
  fs.writeFileSync(path.join(D, 'weeks', `week-${String(w).padStart(2, '0')}.md`), o);
}

// calendar.html (local viewer)
const P = { MYTH: '#8B7BF0', PULSE: '#D4FF4F', AI: '#6C5CE7', BUILD: '#4A3DC9', SEO: '#b9b3ff', FUN: '#ffb86b', STUDIO: '#F5F4F0', OFFER: '#D4FF4F', FESTIVE: '#ff7a9a' };
let h = `<!doctype html><meta charset=utf-8><title>Zelexto content calendar</title><link rel=stylesheet href="../video-ad/assets/fonts/fonts.css"><style>
body{margin:0;background:#0B1020;color:#F5F4F0;font:15px/1.5 Geist,system-ui,sans-serif}header{padding:40px 48px 8px}h1{font:400 56px 'Instrument Serif',serif;margin:0}h1 em,.h em{color:#8B7BF0}
.grid{display:grid;grid-template-columns:repeat(7,1fr);gap:10px;padding:24px 48px}.wd{font:500 12px 'Geist Mono',monospace;opacity:.5;text-transform:uppercase}
.c{background:#141a30;border-radius:14px;padding:12px;cursor:pointer;min-height:120px;border:1px solid #232a45}.c:hover{border-color:#6C5CE7}.d{font:500 12px 'Geist Mono',monospace;opacity:.6}
.tag{display:inline-block;font:500 10px 'Geist Mono',monospace;padding:2px 7px;border-radius:99px;color:#0B1020;margin:4px 0}.k{font-size:12.5px;opacity:.9;margin-top:3px}.k b{opacity:.55;font-weight:500}
#m{position:fixed;inset:0;background:#0B1020ee;display:none;overflow:auto}#m .in{max-width:860px;margin:40px auto;background:#F5F4F0;color:#0B1020;border-radius:20px;padding:36px}
.h{font:400 30px/1.15 'Instrument Serif',serif}.sec{margin-top:26px;border-top:1px solid #0B102022;padding-top:14px}pre{white-space:pre-wrap;font:14px/1.5 Geist,sans-serif;background:#0B10200d;padding:12px;border-radius:10px}
table{border-collapse:collapse;width:100%;font-size:13px}td{border-bottom:1px solid #0B102018;padding:6px;vertical-align:top}.warn{background:#D4FF4F;padding:8px 12px;border-radius:10px;margin-top:10px}button{float:right;font:inherit;border:0;background:#0B1020;color:#F5F4F0;border-radius:99px;padding:6px 14px;cursor:pointer}
</style><header><h1>Content, <em>daily.</em></h1><p style="opacity:.6">11 Dec 2026 → 30 Jan 2027 · Reel 7:30 PM · Post 1 PM · Carousel 9 AM · click a day</p></header><div class=grid>`;
['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].forEach(w => h += `<div class=wd>${w}</div>`);
h += '<div></div>'.repeat(4); // Dec 11 is a Friday
days.forEach((d, i) => h += `<div class=c onclick="o(${i})"><div class=d>${d.date.slice(5)} ${d.verify ? '⚠' : ''}${d.reel.existing_asset ? ' 🎬' : ''}</div><span class=tag style="background:${P[d.pillar] || '#ccc'}">${d.pillar}</span><div class=k><b>R</b> ${esc(plain(d.reel.hook))}</div><div class=k><b>P</b> ${esc(plain(d.post.headline))}</div><div class=k><b>C</b> ${esc(plain(d.carousel.title))}</div></div>`);
h += `</div><div id=m onclick="if(event.target==this)this.style.display='none'"><div class=in id=mi></div></div><script>const D=${JSON.stringify(days).replace(/</g, '\\u003c')};
const e=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;'),em=s=>e(s).replace(/\\*([^*]+)\\*/g,'<em>$1</em>');
function o(i){const d=D[i],r=d.reel,p=d.post,c=d.carousel;let x='<button onclick="m.style.display=\\'none\\'">close</button><div class=d style="opacity:.6">'+d.weekday+' '+d.date+' · '+d.pillar+'</div><div class=h>'+e(d.topic)+'</div>'+(d.verify?'<div class=warn>⚠ Verify: '+e(d.verify)+'</div>':'');
x+='<div class=sec><b>🎬 Reel · '+r.post_time+' · '+e(r.style)+'</b>'+(r.existing_asset?' · ✅ ready: <code>video-ad/'+e(r.existing_asset)+'</code>':'')+'<div class=h>'+em(r.hook)+'</div><table>'+(r.beats||[]).map(b=>'<tr><td>'+e(b.t)+'</td><td>'+e(b.visual)+'</td><td><b>'+em(b.text)+'</b></td><td><i>'+e(b.vo)+'</i></td></tr>').join('')+'</table><p>Audio: '+e(r.audio)+'</p><pre>'+e(r.caption)+'\\n\\n'+(r.hashtags||[]).join(' ')+'</pre></div>';
x+='<div class=sec><b>🖼 Post · '+p.post_time+' · '+e(p.layout)+'</b><div class=h>'+em(p.headline)+'</div><p>'+e(p.subtext)+'</p><p><i>Visual:</i> '+e(p.visual)+'</p><pre>'+e(p.caption)+'\\n\\n'+(p.hashtags||[]).join(' ')+'</pre></div>';
x+='<div class=sec><b>📚 Carousel · '+c.post_time+' · '+e(c.style)+'</b><div class=h>'+em(c.title)+'</div><ol>'+(c.slides||[]).map(s=>'<li><b>'+em(s.headline)+'</b>: '+e(s.body)+'</li>').join('')+'</ol><pre>'+e(c.caption)+'\\n\\n'+(c.hashtags||[]).join(' ')+'</pre></div>';
mi.innerHTML=x;m.style.display='block';m.scrollTop=0}</script>`;
fs.writeFileSync(path.join(D, 'calendar.html'), h);

console.log(`days: ${days.length}/${sk.length}`);
console.log(issues.length ? 'ISSUES:\n' + issues.join('\n') : 'no issues');

// DM-REPLIES.md: one ready reply per CTA keyword
const STD = {
  BUILD: `Hey! 👋 Thanks for reaching out.\nTell us in 2–3 lines what you want to build (website, app, internal tool…) and roughly when you need it. We'll reply with next steps and set up a free consultation.\nWebsites from ₹14,999 · landing pages from ₹9,999 · custom builds quoted.\n— zelexto.studio · hello@zelexto.com`,
  AUDIT: `Hey! 👋 Send us your website link (and your business name + city).\nWithin 48 hours we'll send a free audit: speed, mobile, basic SEO and the 3 fixes that matter most.\n— zelexto.studio`,
  AI: `Hey! 👋 Which task eats most of your team's time? (enquiries, bookings, follow-ups, invoices, reports…)\nTell us how it works today, and we'll suggest an AI automation and book a free AI consultation.\n— zelexto.studio`,
};
const kw = {};
for (const d of days) for (const t of ['reel', 'post', 'carousel']) {
  const m = (d[t].cta || '').match(/(?:Comment|DM)\s*["“]([^"”]+)["”]/i);
  if (m) (kw[m[1].toUpperCase()] ||= []).push(d);
}
let dm = `# DM / comment auto-replies\n\nPaste these into Instagram quick replies, or into ManyChat-style keyword automations. Each keyword promised in a CTA has a reply. The checklists come from that day's carousel, so the promise always matches the post.\n`;
for (const [k, list] of Object.entries(kw)) {
  dm += `\n## ${k}\nUsed: ${[...new Set(list.map(d => d.date))].join(', ')}\n\n`;
  if (STD[k]) { dm += '```\n' + STD[k] + '\n```\n'; continue; }
  const d = list[0], c = d.carousel;
  dm += '```\nHere\'s your checklist: ' + plain(c.title) + ' ✅\n\n' +
    c.slides.slice(1, -1).map(s => `□ ${plain(s.headline)}: ${s.body}`).join('\n') +
    `\n\nWant us to check this for your business? Reply "AUDIT" or "BUILD".\n— zelexto.studio\n` + '```\n';
}
fs.writeFileSync(path.join(D, 'DM-REPLIES.md'), dm);
console.log('keywords:', Object.keys(kw).length);
