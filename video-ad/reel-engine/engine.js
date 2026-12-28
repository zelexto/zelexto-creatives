/* Zelexto reel engine — data-driven 9:16 motion-graphic reels.
   spec.json → scenes (DOM, driven by window.Z from ../../lib/core.js) + cue list (for audio-from-spec.js).
   Works in two places:
     · browser: ZR.run() builds every scene, then Z.boot() → deterministic window.render(t)
     · node:    require('./engine.js').cues(spec) → {tl, cues} (pure timing; no DOM)
   Every scene type = { bg, plan(s,dur) → timing (pure), cues(s,plan,dur) → [{t,k,...}] (pure, local time),
                        build(body,s,plan,ctx) → fn(lt) (DOM) }.  See SPEC.md. */
(function (G) {
  'use strict';
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, x) => a + (b - a) * x;
  const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) };
  const wcount = s => String(s || '').replace(/\|/g, ' ').split(/\s+/).filter(Boolean).length;
  const plain = s => String(s || '').replace(/[*|]/g, '').replace(/\s+/g, ' ').trim();
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const TYPES = {};
  const reg = (n, o) => { TYPES[n] = o };

  /* ================= timeline (pure) ================= */
  // pre: incoming scene shows this long before its boundary · post: outgoing stays this long after it
  const TR = { cut: { pre: 0, post: 0 }, fade: { pre: .35, post: 0 }, push: { pre: .3, post: .2 }, whip: { pre: .18, post: .18 },
    zoom: { pre: .25, post: .25 }, wipe: { pre: 0, post: 0 }, circle: { pre: 0, post: 0 } };
  const AUTO_TR = ['push', 'whip', 'circle', 'push', 'wipe', 'whip', 'zoom'];

  function normalize(spec) {
    const sp = JSON.parse(JSON.stringify(spec));
    sp.scenes = sp.scenes || [];
    const last = sp.scenes[sp.scenes.length - 1];
    if (last && last.type === 'endcard') { sp.end = Object.assign({}, last, sp.end || {}); sp.scenes.pop(); }
    sp.scenes.forEach(s => { if (s.type === 'counter') s.type = 'statement'; });
    return sp;
  }
  function timeline(spec) {
    const sp = normalize(spec);
    let t = 0;
    const scenes = sp.scenes.map((s0, i) => {
      const s = Object.assign({}, s0, { i });
      s.dur = +s.dur; s.start = t; s.end = t + s.dur; t = s.end;
      s.tin = i === 0 ? 'cut' : (s.tr || AUTO_TR[(i - 1) % AUTO_TR.length]);
      if (!TR[s.tin]) s.tin = 'push';
      return s;
    });
    const end = Object.assign({ dur: 4.4, tr: 'circle' }, sp.end || {});
    end.start = t; end.end = t + end.dur; end.tin = TR[end.tr] ? end.tr : 'circle';
    scenes.forEach((s, i) => { s.tout = i < scenes.length - 1 ? scenes[i + 1].tin : end.tin; });
    return { scenes, end, END: +end.end.toFixed(3), spec: sp };
  }

  /* kinetic captions planner (pure) — items [{spk,text,at,end}] → word + chunk timings */
  function kinetic(items, maxChars) {
    return items.map(it => {
      const ws = String(it.text).replace(/\|/g, ' ').split(/\s+/).filter(Boolean);
      const nat = ws.map(w => .2 + .028 * plain(w).length + (/[.,?!…:;]$/.test(w) ? .14 : 0));
      const tot = nat.reduce((a, b) => a + b, 0) || 1, win = Math.max(.4, it.end - it.at - .35);
      const k = Math.min(1, win / tot);
      let tt = it.at; const words = ws.map((w, i) => { const o = { w, t: tt }; tt += nat[i] * k; return o; });
      const chunks = [], sents = [[]];   // balanced chunks per sentence (no orphan last word)
      words.forEach((o, i) => { sents[sents.length - 1].push(o); if (/[.?!…]$/.test(o.w) && i < words.length - 1) sents.push([]); });
      sents.forEach(sw => { const lens = sw.map(o => plain(o.w).length + 1), L = lens.reduce((a, b) => a + b, 0), n = Math.ceil(L / maxChars), tgt = L / n;
        let cur = null, acc = 0, made = 0;
        sw.forEach((o, j) => { if (!cur || (made < n && acc + lens[j] / 2 > tgt * made)) { cur = { words: [], chars: 0 }; chunks.push(cur); made++; }
          cur.words.push(o); cur.chars += lens[j]; acc += lens[j]; }); });
      chunks.forEach((c, i) => { c.t0 = c.words[0].t; c.t1 = i < chunks.length - 1 ? chunks[i + 1].words[0].t : it.end; c.text = c.words.map(o => o.w).join(' '); });
      return Object.assign({}, it, { words, chunks });
    });
  }
  // "text" | ["a","b"] | [{text,at}] → [{text,at}]
  function timed(v, dur, a0 = 0) {
    if (v == null || v === '') return [];
    if (typeof v === 'string') return [{ text: v, at: a0 }];
    const arr = v.map(x => typeof x === 'string' ? { text: x } : Object.assign({}, x));
    const n = arr.length, span = Math.max(.5, dur - a0 - .3);
    arr.forEach((x, i) => { if (x.at == null) x.at = a0 + span * i / n; });
    return arr;
  }
  function voItems(s) {
    const its = timed(s.vo, s.dur, s.voAt != null ? s.voAt : .35);
    return its.map((it, i) => {
      let spk = it.spk || null, tx = it.text;
      const m = tx.match(/^([A-Z][A-Za-z .'-]{0,18}):\s+(.*)$/);
      if (m && !spk) { spk = m[1]; tx = m[2]; }
      tx = tx.replace(/^["“]\s*/, '').replace(/\s*["”]$/, '');
      const end = i < its.length - 1 ? its[i + 1].at - .15 : s.dur - .2;
      return { spk, text: tx, at: it.at, end };
    });
  }

  /* cue list for audio (pure). t is absolute seconds. */
  function cues(spec) {
    const tl = timeline(spec), out = [];
    tl.scenes.forEach(s => {
      const ty = TYPES[s.type]; if (!ty) return;
      const pl = ty.plan ? ty.plan(s, s.dur) : {};
      (ty.cues ? ty.cues(s, pl, s.dur) : []).forEach(c => out.push(Object.assign({}, c, { t: c.t + s.start, scene: s.i })));
      if (s.under && TYPES[s.under.type] && TYPES[s.under.type].cues) {
        const u = Object.assign({ dur: s.dur }, s.under), up = TYPES[u.type].plan ? TYPES[u.type].plan(u, s.dur) : {};
        TYPES[u.type].cues(u, up, s.dur).forEach(c => out.push(Object.assign({}, c, { g: (c.g || .1) * .5, t: c.t + s.start })));
      }
      timed(s.title, s.dur, s.titleAt || 0).forEach((x, j) => { if (j > 0) out.push({ t: s.start + x.at, k: 'pluck', g: .08 }); });
      (s.sfx || []).forEach(c => out.push(Object.assign({}, c, { t: c.t + s.start })));
      if (s.i > 0) out.push({ t: s.start, k: 'tr', tr: s.tin, scene: s.i, type: s.type });
    });
    out.push({ t: tl.end.start, k: 'tr', tr: tl.end.tin, end: true });
    return { tl, cues: out.filter(c => c.t >= 0 && c.t < tl.END).sort((a, b) => a.t - b.t) };
  }

  /* validation (pure) → array of problems */
  function validate(spec) {
    const errs = [], tl = timeline(spec);
    if (!spec.date) errs.push('spec.date missing');
    if (tl.END < 20 || tl.END > 35) errs.push(`total length ${tl.END.toFixed(1)}s is outside 20–35 s`);
    if (!tl.end.tag || !tl.end.cta) errs.push('end.tag and end.cta are required');
    tl.scenes.forEach(s => {
      const ty = TYPES[s.type], at = `scene ${s.i} (${s.type})`;
      if (!ty) { errs.push(`${at}: unknown type`); return; }
      if (!(s.dur > 0)) errs.push(`${at}: dur must be > 0`);
      (ty.req || []).forEach(k => { if (s[k] == null) errs.push(`${at}: missing "${k}"`); });
      timed(s.title, s.dur).forEach(x => x.text.split('|').forEach(l => { if ((l.match(/\*/g) || []).length > 2) errs.push(`${at}: more than one *emphasis* word in a title line: "${l.trim()}"`); }));
      if (s.under && !TYPES[s.under.type]) errs.push(`${at}: under.type "${s.under.type}" unknown`);
    });
    if (tl.scenes[0] && tl.scenes[0].type !== 'hook' && !tl.scenes[0].title) errs.push('scene 0 should be a hook or carry a title (hook text must be visible by 0.5 s)');
    return errs;
  }

  /* ================= browser-only ================= */
  let Z, LAYOUT = [];
  const ASSETS = '../../../assets/';
  const A = p => !p ? p : /^(\.\.?\/|\/|https?:|data:)/.test(p) ? p : ASSETS + p;
  function h(tag, cls, html, parent) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (parent) parent.appendChild(e); return e; }
  const W = (el, txt) => Z.words(el, esc(String(txt).replace(/\*([^*]+)\*/g, (m, g) => g.trim().split(/\s+/).map(w => '*' + w + '*').join(' ')).replace(/\s*\|\s*/g, ' | ')));
  // fitText: after fonts load, shrink font so the widest (unwrapped) line fits maxW; never grow past max
  const fitText = (el, max, maxW = 960) => { el.style.fontSize = max + 'px'; LAYOUT.push(() => { const ws = el.style.whiteSpace; el.style.whiteSpace = 'nowrap'; el.style.display = 'inline-block';
    const w = el.scrollWidth; el.style.whiteSpace = ws; el.style.display = ''; if (w > maxW) el.style.fontSize = Math.floor(max * maxW / w) + 'px'; }); };
  const anc = (parent, y) => { const a = h('div', 'anc', null, parent); a.style.top = y; return a; };
  const svgEl = (parent, cls) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); if (cls) s.setAttribute('class', cls); parent.appendChild(s); return s; };

  const ICO = {
    chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
    whatsapp: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1.2-1.3-1.8-1-1 .8a4 4 0 0 1-2.4-2.4l.8-1-1-1.8z"/>',
    bot: '<rect x="4" y="8" width="16" height="11" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01M9 16.5h6"/>',
    ai: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
    user: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>',
    crm: '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><path d="M16 7h5M16 11h5M17.5 15H21"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4M8 14h3"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    filter: '<path d="M4 5h16l-6 7.5V19l-4-2v-4.5z"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    bookmark: '<path d="M6 3h12v18l-6-4.5L6 21z"/>',
    share: '<path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7"/><path d="M12 3v12M7 8l5-5 5 5"/>',
    send: '<path d="M21 3L10 14"/><path d="M21 3l-7 18-4-7-7-4z"/>',
    comment: '<path d="M4 5h16v11H9l-5 4z"/>',
    pin: '<path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    phone: '<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    card: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3 10h18M7 15h4"/>',
    rupee: '<path d="M7 4h10M7 8.5h10M7 4c5 0 6 2.5 6 4.5S11 13 7 13l8 7"/>',
    cart: '<path d="M3 4h2.5l2.2 11h10.6L21 8H6.5"/><circle cx="9" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/>',
    truck: '<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="1.8"/><circle cx="17.5" cy="18" r="1.8"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 6.5l8.5 6.5 8.5-6.5"/>',
    sheet: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 9h16M4 15h16M10 3v18"/>',
    doc: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
    code: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>',
    bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
    gift: '<rect x="3" y="9" width="18" height="12" rx="1.5"/><path d="M3 13h18M12 9v12M12 9c-2-4-6-4-6-1.5S10 9 12 9zM12 9c2-4 6-4 6-1.5S14 9 12 9z"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
    alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
    db: '<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v13c0 1.7 3.6 3 8 3s8-1.3 8-3v-13M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    trend: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    heart: '<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/>',
    home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    server: '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/>',
    form: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    key: '<circle cx="8" cy="14" r="4"/><path d="M11 11l9-9M17 5l2 2M15 7l2 2"/>',
    phoneapp: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>'
  };
  const ic = k => `<svg viewBox="0 0 24 24">${ICO[k] || ICO.check}</svg>`;
  const CURSOR = '<svg viewBox="0 0 24 24" width="52" height="52"><path d="M4 2l15 11-6.5 1.2L16 21l-3 1.4-3.4-6.9L4 19z" fill="#111" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg><i class="rip"></i>';
  const BGCOL = { ink: '#0B1020', black: '#05070f', canvas: '#F5F4F0', gradient: '#1d1850', photo: '#05070f',
    violet: 'linear-gradient(160deg,#7A6BF0 0%,#5F4EDC 45%,#3f3396 100%)' };

  // fit wrapper: a native-size box centred in `body`, scaled to fit (computed in the layout pass)
  function fit(body, w, hh, o = {}) {
    const f = h('div', 'fit', null, body);
    Object.assign(f.style, { width: w + 'px', height: hh + 'px', marginLeft: -w / 2 + 'px', marginTop: -hh / 2 + 'px' });
    f.refit = (nw, nh) => { if (nw) { w = nw; f.style.width = w + 'px'; f.style.marginLeft = -w / 2 + 'px'; } if (nh) { hh = nh; f.style.height = hh + 'px'; f.style.marginTop = -hh / 2 + 'px'; }
      const s = Math.min(o.max || 1.3, body.clientWidth * (o.wf || 1) / w, body.clientHeight * (o.hf || 1) / hh);
      f._s = s; f.style.transform = `translate(${o.dx || 0}px,${o.dy || 0}px) scale(${s})`; };
    LAYOUT.push(() => f.refit());
    return f;
  }
  function cursor(parent, keys) {
    const c = h('div', 'cur', CURSOR, parent), rip = c.querySelector('.rip');
    if (!keys || !keys.length) { c.style.display = 'none'; return () => {}; }
    return lt => {
      let x = keys[0].x, y = keys[0].y, sc = 1, ro = 0;
      for (let i = 1; i < keys.length; i++) { const k = keys[i], q = Z.P(lt, k.at - (k.move || .55), k.at, Z.E.inOut); x = lerp(x, k.x, q); y = lerp(y, k.y, q); }
      keys.forEach(k => { if (k.click) { const d = lt - k.at; if (d > 0 && d < .25) sc = 1 - .2 * Math.sin(Math.PI * d / .25); if (d > 0 && d < .55) ro = 1 - d / .55; } });
      Z.tf(c, { x, y, s: sc, o: Z.P(lt, keys[0].at - .3, keys[0].at) });
      rip.style.opacity = ro * .8; rip.style.transform = `scale(${.4 + (1 - ro) * 1.8})`;
    };
  }
  function phoneDev(parent, cls) { const p = h('div', 'phone', null, parent), scr = h('div', 'scr ' + (cls || ''), null, p); h('div', 'isl', null, scr); return { p, scr }; }
  function browserDev(parent, url, H) {
    const b = h('div', 'browser', null, parent);
    h('div', 'bar', `<i></i><i></i><i></i><span><b>&#x1F512;&#xFE0E;</b>${esc(url || 'yourbusiness.in')}</span>`, b);
    const v = h('div', 'view', null, b); v.style.height = (H - 52) + 'px'; return { b, v };
  }
  const emph = t => esc(t).replace(/\*([^*]+)\*/g, '<span class="hl it">$1</span>').replace(/\s*\|\s*/g, '<br>');

  /* concept website builder: {style:'clean'|'messy'|'glossy', accent, blocks:[...]} */
  function site(parent, cfg, width) {
    cfg = cfg || {};
    const d = h('div', 'cs ' + (cfg.style && cfg.style !== 'clean' ? cfg.style : ''), null, parent);
    if (width) d.style.width = width + 'px';
    if (cfg.accent) d.style.setProperty('--accent', cfg.accent);
    const mq = [];
    (cfg.blocks || []).forEach(b => {
      switch (b.type) {
        case 'nav': h('div', 'c-nav', `<div class="c-brand">${esc(b.brand || 'Brand').replace(/\*([^*]+)\*/g, '<em>$1</em>')}</div><div class="c-links">${(b.links || ['Services', 'About', 'Contact']).map(l => `<span>${esc(l)}</span>`).join('')}</div>`, d); break;
        case 'hero': { const e = h('div', 'c-hero', null, d); h('div', 'c-h1', emph(b.title || ''), e); if (b.size) e.firstChild.style.fontSize = b.size + 'px';
          if (b.sub) h('div', 'c-sub', esc(b.sub), e); if (b.cta) h('div', 'c-btn', esc(b.cta) + ' &rarr;', e); break; }
        case 'img': { const e = h('div', 'c-img', null, d); e.style.height = (b.h || 300) + 'px'; if (b.src) { const i = h('img', null, null, e); i.src = A(b.src); } else h('div', 'ph-g', null, e); break; }
        case 'facts': { const e = h('div', 'c-facts', null, d); (b.items || []).forEach(it => h('div', 'c-fact', `${ic(it[0])}<b>${esc(it[1])}</b><span>${esc(it[2] || '')}</span>`, e)); break; }
        case 'sec': h('div', 'c-sec', esc(b.text), d); break;
        case 'faq': { const e = h('div', 'c-faq', null, d); (b.items || []).forEach(q => h('div', 'c-q', `<span>${esc(q)}</span><i>+</i>`, e)); break; }
        case 'cards': { const e = h('div', 'c-cards', null, d); (b.items || []).forEach(c => { const k = h('div', 'c-card', null, e);
          if (c.img) h('img', null, null, k).src = A(c.img); else h('div', 'ph-g', null, k); h('div', null, `${esc(c.label || '')}<span>${esc(c.meta || '')}</span>`, k); }); break; }
        case 'price': { const e = h('div', 'c-price', null, d); (b.items || []).forEach(it => h('div', 'c-pr', `<span>${esc(it[0])}</span><b>${esc(it[1])}</b>`, e)); break; }
        case 'form': { const e = h('div', 'c-form', null, d); (b.fields || ['Name', 'Phone']).forEach(f => h('div', 'c-field', esc(f), e)); h('div', 'c-btn', esc(b.cta || 'Send') + ' &rarr;', e); break; }
        case 'p': h('div', 'c-p', esc(b.text), d); break;
        case 'big': h('div', 'c-big', emph(b.text), d); break;
        case 'banner': h('div', 'c-banner', esc(b.text), d); break;
        case 'marquee': { const e = h('div', 'c-mq', `<span>${esc(b.text)}</span>`, d); mq.push(e.firstChild); break; }
        case 'button': { const e = h('div', 'c-p', null, d); h('div', 'c-btn', esc(b.text) + ' &rarr;', e); break; }
        case 'foot': h('div', 'c-foot', esc(b.text), d); break;
        case 'space': h('div', null, null, d).style.height = (b.h || 40) + 'px'; break;
      }
    });
    d._anim = lt => mq.forEach(m => { m.style.transform = `translateX(${900 - ((lt * 170) % 2000)}px)`; });
    return d;
  }
  function scrollY(sc, lt, dur, max = 1e9) {
    if (sc == null) return 0;
    if (typeof sc === 'number') sc = Math.min(sc, max);
    const keys = typeof sc === 'number' ? [{ to: sc, at: .9, dur: Math.max(.8, dur - 2) }] : sc;
    let y = 0; keys.forEach(k => { y = lerp(y, Math.min(k.to, max), Z.P(lt, k.at, k.at + (k.dur || 1.2), Z.E.inOut)); }); return y;
  }
  // device entry: rise + settle
  const enter = (el, lt, a = 0, dist = 140) => { const r = Z.P(lt, a, a + .7, Z.E.expo); Z.tf(el, { y: lerp(dist, 0, r), s: lerp(.94, 1, r), o: clamp(r * 2.2), blur: (1 - r) * 10 }); return r; };

  /* ================= scene types ================= */

  // ---- hook: giant kinetic serif words
  reg('hook', { bg: 'ink', req: ['text'],
    plan: s => ({ at: s.at != null ? s.at : .02, st: s.stagger || .07 }),
    cues: (s, p) => { const c = [{ t: p.at, k: s.punch ? 'hit' : 'pluck', g: .14 }];
      if (s.punch) for (let i = 0; i < wcount(s.text); i++) c.push({ t: p.at + i * p.st, k: 'pop', f: 420 + i * 70, g: .1 }); return c; },
    build(body, s, p) {
      const c = h('div', 'bigc', null, body), qm = s.quote ? h('div', 'qmark', '&ldquo;', c) : null, t = h('div', 'bigt', null, c);
      const ws = W(t, s.text); fitText(t, s.size || 160, 960); const sub = s.sub ? h('div', 'bsub', esc(s.sub), c) : null;
      return lt => {
        if (s.punch) ws.forEach((w, i) => { const k = Z.P(lt, p.at + i * p.st, p.at + i * p.st + .28); Z.tf(w, { s: lerp(1.7, 1, k), o: clamp(k * 2.5), blur: (1 - k) * 12 }); });
        else ws.forEach((w, i) => { const k = Z.P(lt, p.at + i * p.st, p.at + i * p.st + .42); Z.tf(w, { y: (1 - k) * 46, o: k, blur: (1 - k) * 12 }); });
        const z = Z.P(lt, 0, s.dur, Z.E.lin) * (s.zoom === true ? .14 : (s.zoom || .04));
        let jx = 0, jy = 0; if (s.shake) { const f = Math.floor(lt * 30), d = clamp(1 - lt / .5); jx = (hash(f) - .5) * 30 * d; jy = (hash(f + 7) - .5) * 30 * d; }
        Z.tf(t, { s: 1 + z, x: jx, y: jy });
        if (sub) Z.tf(sub, Z.wordIn(lt, p.at + .45 + ws.length * p.st, .5, 16));
        if (qm) { const k = Z.P(lt, p.at, p.at + .5, Z.E.back); Z.tf(qm, { s: lerp(.4, 1, k) * (1 + z * .6), o: clamp(k * 2) * .9, r: -6 + lt * 1.2 }); }
      };
    } });

  // ---- statement / counter: giant word or number with underline
  reg('statement', { bg: 'ink',
    plan: s => { const at = s.at != null ? s.at : .1, v = s.value;
      return { at, vAt: v ? (v.at != null ? v.at : at) : 0, vDur: v ? (v.dur || 1.4) : 0, uAt: s.underlineAt != null ? s.underlineAt : at + .55, aAt: s.after ? (s.after.at != null ? s.after.at : s.dur * .55) : 1e9 }; },
    cues: (s, p) => { const c = [{ t: p.at, k: s.hit ? 'hit' : 'pluck', g: .14 }];
      if (s.value) for (let x = 0; x < p.vDur; x += .07) c.push({ t: p.vAt + x, k: 'tick', g: .05 });
      if (s.underline) c.push({ t: p.uAt, k: 'whoosh', d: .3, g: .1 });
      if (s.after) c.push({ t: p.aAt, k: 'pop', f: 520, g: .12 }); return c; },
    build(body, s, p) {
      const c = h('div', 'bigc', null, body);
      const kick = s.kicker ? h('div', 'bsub', esc(s.kicker), c) : null; if (kick) { kick.style.marginTop = 0; kick.style.marginBottom = '40px'; }
      const t = h('div', 'bigt', null, c); let ws = [], num = null;
      if (s.value) { num = h('span', 'w', '', t); t.style.fontSize = (s.size || 260) + 'px'; if (s.text) { h('br', null, null, t); const tw = h('span', null, null, t); tw.style.fontSize = '.42em'; ws = W(tw, s.text); } }
      else { ws = W(t, s.text || ''); fitText(t, s.size || 200, 960); }
      const u = s.underline ? h('i', 'uline', null, c) : null;
      const sub = s.sub ? h('div', 'bsub', esc(s.sub), c) : null;
      const aft = s.after ? h('div', 'bsub', esc(s.after.text), c) : null;
      if (u) LAYOUT.push(() => { u.style.width = Math.min(900, t.offsetWidth * .7) + 'px'; });
      const v = s.value, fmt = x => (v.prefix || '') + Number(x.toFixed(v.dec || 0)).toLocaleString('en-IN', { minimumFractionDigits: v.dec || 0, useGrouping: v.group != null ? v.group : Math.abs(v.to) >= 10000 }) + (v.suffix || '');
      return lt => {
        if (kick) Z.tf(kick, Z.wordIn(lt, p.at - .05, .5, 16));
        if (num) { num.textContent = fmt(lerp(v.from || 0, v.to, Z.P(lt, p.vAt, p.vAt + p.vDur, Z.E.out))); const k = Z.P(lt, p.vAt, p.vAt + .4); Z.tf(num, { y: (1 - k) * 50, o: k, blur: (1 - k) * 12 }); }
        if (s.punch) ws.forEach((w, i) => { const k = Z.P(lt, p.at + i * .08, p.at + i * .08 + .26); Z.tf(w, { s: lerp(1.8, 1, k), o: clamp(k * 2.5), blur: (1 - k) * 12 }); });
        else Z.animWords(ws, lt, p.at + (num ? .4 : 0), 1e9, .08, 50);
        if (u) Z.tf(u, { sx: Z.P(lt, p.uAt, p.uAt + .5, Z.E.inOut), o: 1 });
        if (sub) Z.tf(sub, Z.wordIn(lt, p.uAt + .2, .5, 16));
        if (aft) Z.tf(aft, Z.wordIn(lt, p.aAt, .5, 16));
        let jx = 0, jy = 0; if (s.shake) { const f = Math.floor(lt * 30), d = clamp(1 - Math.abs(lt - p.at - .1) / .45); jx = (hash(f) - .5) * 34 * d; jy = (hash(f + 5) - .5) * 34 * d; }
        Z.tf(c, { s: 1 + Z.P(lt, 0, s.dur, Z.E.lin) * (s.zoom === true ? .16 : (s.zoom || .03)), x: jx, y: jy });
      };
    } });

  // ---- stamp: MYTH / FACT / POV / BREAKING slams in, then a line
  reg('stamp', { bg: 'ink', req: ['stamp'],
    plan: s => { const sAt = s.at != null ? s.at : (s.subject ? 1.0 : .3); return { sAt, lAt: s.textAt != null ? s.textAt : sAt + .45 }; },
    cues: (s, p) => [{ t: p.sAt - .28, k: 'whoosh', d: .3, g: .22 }, { t: p.sAt, k: 'stamp' }, ...(s.text ? [{ t: p.lAt, k: 'pluck', g: .12 }] : [])],
    build(body, s, p) {
      const sy = s.text ? '38%' : '50%';
      let subj = null, x = null;
      if (s.subject) { subj = h('div', 'subj', emph(s.subject), anc(body, sy)); if (s.strike !== false) x = h('i', 'x', null, subj); }
      const st = h('div', 'stp ' + (s.color || 'violet'), esc(s.stamp), anc(body, sy));
      const line = s.text ? h('div', 'stline', null, body) : null; let ws = [];
      if (line) { line.style.top = '66%'; line.style.fontSize = (s.size || 104) + 'px'; ws = W(line, s.text); }
      return lt => {
        if (subj) { const k = Z.P(lt, .05, .6, Z.E.back), d = Z.P(lt, p.sAt, p.sAt + .3); Z.tf(subj, { s: lerp(.7, 1, k) * (1 - d * .04), o: clamp(k * 2) * (1 - d * .35), r: -2 - d * 2, y: (1 - k) * 60 }); }
        if (x) Z.tf(x, { sx: Z.P(lt, p.sAt + .05, p.sAt + .3, Z.E.out), y: -5, r: -4 });
        const k = Z.P(lt, p.sAt, p.sAt + .17, Z.E.in), b = Math.sin(Math.PI * clamp((lt - p.sAt - .17) / .25)) * .05;
        Z.tf(st, { s: lerp(2.6, 1, k) + b, o: clamp(k * 3), r: (s.rot != null ? s.rot : -9), blur: (1 - k) * 8 });
        const f = Math.floor(lt * 30), dd = clamp(1 - (lt - p.sAt) / .45) * (lt > p.sAt ? 1 : 0);
        Z.tf(body, { x: (hash(f) - .5) * 40 * dd, y: (hash(f + 3) - .5) * 40 * dd });
        if (line) Z.animWords(ws, lt, p.lAt, 1e9, .08, 46);
      };
    } });

  // ---- captions: VO lines as big kinetic word-by-word subtitles over an ambient backdrop
  reg('captions', { bg: 'gradient',
    plan: (s, dur) => { const lines = s.lines || [s.text]; const its = timed(lines, dur, s.at != null ? s.at : .25);
      return { items: kinetic(its.map((x, i) => ({ text: x.text, at: x.at, end: i < its.length - 1 ? its[i + 1].at - .1 : dur - .2 })), s.maxChars || 30) }; },
    cues: (s, p) => { const c = []; p.items.forEach(it => it.chunks.forEach(ch => c.push({ t: ch.t0, k: 'tick', g: .04 }))); return c; },
    build(body, s, p) {
      const spk = s.speaker ? h('div', 'cap-spk', '<i></i>' + esc(s.speaker), body) : null; if (spk) spk.style.top = '14%';
      const a = anc(body, '47%'), size = s.size || 92; const chunks = [];
      p.items.forEach(it => it.chunks.forEach(ch => { const e = h('div', 'cap-big', null, a); Object.assign(e.style, { position: 'absolute', left: '50%', marginLeft: '-500px', width: '1000px', top: 0, transform: 'none', fontSize: size + 'px' });
        const inner = h('div', null, null, e); inner.style.transform = 'translateY(-50%)'; chunks.push({ ch, ws: W(inner, ch.text), e }); }));
      let wave = null, bars = [];
      if (s.wave !== false) { wave = h('div', 'wave', null, body); wave.style.top = '78%'; wave.style.marginLeft = '-240px';
        for (let i = 0; i < 24; i++) bars.push(h('i', null, null, wave)); }
      return lt => {
        if (spk) Z.tf(spk, Z.wordIn(lt, 0, .5, 14));
        chunks.forEach(({ ch, ws, e }) => {
          const on = lt >= ch.t0 - .05 && lt < ch.t1 + .05; e.style.display = on ? 'block' : 'none'; if (!on) return;
          const out = Z.P(lt, ch.t1 - .12, ch.t1);
          ws.forEach((w, i) => { const k = Z.P(lt, ch.words[i].t, ch.words[i].t + .2, Z.E.back); Z.tf(w, { y: (1 - clamp(k)) * 26 - out * 20, s: lerp(.85, 1, k), o: clamp(k * 2) * (1 - out) }); });
        });
        if (wave) { const talking = p.items.some(it => lt > it.at && lt < it.end - .3);
          bars.forEach((b, i) => { const v = talking ? .25 + .75 * Math.abs(Math.sin(lt * 9 + i * 1.7) * Math.sin(lt * 4.3 + i * .6)) : .1; b.style.height = (14 + v * 100) + 'px'; b.style.opacity = .35 + v * .65; });
          Z.tf(wave, { o: Z.P(lt, .1, .6) }); }
      };
    } });

  // ---- chat: phone with WhatsApp-like thread, typing, optional AI reply, slots, card, tag
  reg('chat', { bg: 'gradient', req: ['messages'],
    plan(s, dur) {
      const a0 = s.at != null ? s.at : .45; let t = a0; const items = s.messages.map(m0 => {
        const m = Object.assign({}, m0); if (m.at != null) t = m.at;
        const typ = (m.from === 'ai' || m.from === 'me') && m.typing !== false && m.text && !m.sys;
        if (typ) { m.tt = t; m.te = t + (m.typingDur || .65); t = m.te + .05; }
        m.ti = t; t += m.gap != null ? m.gap : (m.slots ? 1.4 : m.card ? 1.2 : Math.max(.75, Math.min(2.1, .45 + wcount(m.text) * .1)));
        if (m.slots) m.pickAt = m.ti + (m.pickDelay || .9);
        return m; });
      const lastT = Math.max(...items.map(m => m.pickAt || m.ti)), lim = dur - .8;
      if (lastT > lim) { const f = (lim - a0) / (lastT - a0); items.forEach(m => ['tt', 'te', 'ti', 'pickAt'].forEach(k => { if (m[k] != null) m[k] = a0 + (m[k] - a0) * f; })); }
      return { items };
    },
    cues: (s, p) => { const c = []; p.items.forEach(m => {
      if (m.tt != null) c.push({ t: m.tt, k: 'keys', d: m.te - m.tt, g: .03 });
      if (m.sys) c.push({ t: m.ti, k: 'tick', g: .06 });
      else if (m.card) c.push({ t: m.ti, k: 'notif', g: .14 });
      else if (m.tag) c.push({ t: m.ti, k: 'pop', f: 1320, g: .14 });
      else c.push({ t: m.ti, k: 'pop', f: m.from === 'ai' ? 1040 : m.from === 'me' ? 900 : 760, g: .16 });
      if (m.slots) c.push({ t: m.pickAt, k: 'click', g: .3 }); }); return c; },
    build(body, s, p) {
      const f = fit(body, 400, 840, { max: 1.32 }), { p: ph, scr } = phoneDev(f);
      const hd = s.header || {}, ch = h('div', 'chat', '<div class="wall"></div>', scr);
      h('div', 'hdr', `<span class="bk">&lsaquo;</span><div class="av">${esc(hd.avatar || (hd.name || 'B')[0])}</div><div><div class="nm">${esc(hd.name || 'Your Business')}</div><div class="st">${hd.online === false ? '' : '<i></i>'}${esc(hd.status || 'online')}</div></div>`, ch);
      const cb = h('div', 'body', null, ch); h('div', 'inp', 'Message', ch);
      const els = p.items.map(m => {
        const side = m.sys || m.tag ? 'c' : m.from === 'me' ? 'r' : m.from === 'ai' ? 'ai' : 'l';
        const e = h('div', 'msg ' + side, null, cb); let typ = null;
        if (m.sys) h('div', 'sys', esc(m.sys), e);
        else if (m.tag) h('div', 'ctag', esc(m.tag), e);
        else if (m.slots) { e.className = 'msg ai'; h('div', 'slots', m.slots.map((x, i) => `<div class="slot${i === (m.pick != null ? m.pick : 1) ? ' pk' : ''}">${esc(x)}</div>`).join(''), e); }
        else if (m.card) { e.className = 'msg ai'; h('div', 'ccard', `<div class="ok"><b>${ic(m.card.icon || 'check')}</b>${esc(m.card.title)}</div>${m.card.text ? `<p>${esc(m.card.text).replace(/\n/g, '<br>')}</p>` : ''}${m.card.foot ? `<small>${esc(m.card.foot)}</small>` : ''}`, e); }
        else h('div', 'bub', `${m.from === 'ai' && s.aiLabel !== false ? `<span class="who">${esc(s.aiLabel || 'AI assistant')}</span>` : ''}${esc(m.text)}${m.time ? `<small>${esc(m.time)}${m.from === 'me' ? '<b>&#10003;&#10003;</b>' : ''}</small>` : ''}`, e);
        if (m.tt != null) { typ = h('div', 'msg ' + (m.from === 'me' ? 'r' : 'ai'), '<div class="bub typing"><span></span><span></span><span></span></div>', cb); }
        return { m, e, typ };
      });
      LAYOUT.push(() => { els.forEach(o => { o.h = o.e.offsetHeight; if (o.typ) o.th = o.typ.offsetHeight; }); });
      return lt => {
        enter(ph, lt, 0, 260);
        let y = 16; const bodyH = cb.clientHeight || 600, rows = [];
        els.forEach(o => {
          if (o.typ) { const a = Z.P(lt, o.m.tt, o.m.tt + .25), b = Z.P(lt, o.m.te - .05, o.m.te + .1); const k = a * (1 - b); rows.push({ el: o.typ, y, k, a, b, typing: true }); y += (o.th + 12) * k; }
          const a = Z.P(lt, o.m.ti, o.m.ti + .35); rows.push({ el: o.e, y, k: a, a, b: 0, o }); y += (o.h + 12) * a;
        });
        const scroll = Math.max(0, y - bodyH + 8);
        rows.forEach(r => { r.el.style.top = (r.y - scroll) + 'px'; const bub = r.el.firstElementChild, q = Z.P(lt, r.typing ? r.el._t || 0 : 0, 0);
          const pop = r.typing ? r.a : Z.E.back(clamp(r.a));
          Z.tf(bub, { s: lerp(.6, 1, pop) * (1 - r.b * .3), o: clamp(r.a * 2) * (1 - r.b), blur: (1 - clamp(r.a * 1.6)) * 6 });
          if (r.typing) [...bub.children].forEach((d, j) => d.style.transform = `translateY(${-Math.max(0, Math.sin(lt * 9 - j * .8)) * 6}px)`);
          if (r.o && r.o.m.slots) { const pk = r.el.querySelector('.pk'), tap = lt > r.o.m.pickAt; if (pk) { pk.style.background = tap ? 'var(--violet-soft)' : 'transparent'; Z.tf(pk, { s: 1 - .1 * Math.sin(Math.PI * clamp((lt - r.o.m.pickAt) / .25)) }); } }
          void q; });
      };
    } });

  // ---- notifs: lock screen with stacking notifications
  reg('notifs', { bg: 'black', req: ['items'],
    plan: (s, dur) => ({ ts: s.items.map((n, i) => n.at != null ? n.at : (s.at != null ? s.at : .7) + i * (s.gap || Math.min(.9, (dur - 1.6) / s.items.length))) }),
    cues: (s, p) => p.ts.map(t => ({ t, k: 'notif', g: .13 })),
    build(body, s, p) {
      const f = fit(body, 400, 840, { max: 1.32 }), wp = s.wallpaper || 'night';
      const { p: ph, scr } = phoneDev(f);
      scr.style.background = wp === 'day' ? 'linear-gradient(170deg,#f7e7d3 0%,#eadcf5 55%,#c9c0f3 100%)' : wp === 'violet' ? 'linear-gradient(170deg,#6C5CE7,#2a2170 70%)' : 'linear-gradient(170deg,#1b1840,#0c0e1d 60%)';
      const lk = h('div', 'lock ' + (wp === 'day' ? 'day' : 'night'), `<div class="date">${esc(s.date || 'Wednesday, 23 December')}</div><div class="ltime">${esc(s.time || '9:41')}</div>`, scr);
      lk.style.color = wp === 'day' ? 'var(--ink)' : '#F5F4F0';
      const st = h('div', null, null, lk); st.style.position = 'relative';
      const els = s.items.map(n => h('div', 'ntf', `<div class="ico">${ic(n.icon || 'chat')}</div><div class="tx"><div class="hd"><span>${esc(n.app || 'Message')}</span><b>${esc(n.ago || 'now')}</b></div><div class="bd">${n.title ? `<b>${esc(n.title)}</b><br>` : ''}${esc(n.body || '')}</div></div>`, st));
      const foot = s.footer ? h('div', 'unr', esc(s.footer), st) : null;
      LAYOUT.push(() => els.forEach(e => { e._h = e.offsetHeight; }));
      return lt => {
        enter(ph, lt, 0, 300);
        let y = 14; [...els.keys()].reverse().forEach(i => { const t0 = p.ts[i], k = Z.P(lt, t0, t0 + .55, Z.E.expo), kk = Z.P(lt, t0, t0 + .3);
          Z.tf(els[i], { y: y + (1 - k) * -60, s: lerp(.86, 1, k), o: kk, blur: (1 - kk) * 8 }); y += (els[i]._h + 12) * k; });
        if (foot) { foot.style.top = (y + 8) + 'px'; Z.tf(foot, { o: Z.P(lt, p.ts[p.ts.length - 1] + .4, p.ts[p.ts.length - 1] + .8) * .7 }); }
      };
    } });

  // ---- browser: concept site or real work screenshot, scroll, cursor, CONCEPT tag
  reg('browser', { bg: 'ink',
    plan: s => ({ clicks: (s.cursor || []).filter(k => k.click).map(k => k.at), scrolls: s.scroll == null ? [] : typeof s.scroll === 'number' ? [.9] : s.scroll.map(k => k.at) }),
    cues: (s, p) => [...p.clicks.map(t => ({ t, k: 'click', g: .3 })), ...p.scrolls.map(t => ({ t, k: 'whoosh', d: .9, g: .07 }))],
    build(body, s) {
      const H = s.height || 1180, f = fit(body, 940, H, { max: 1.1 }), { b, v } = browserDev(f, s.url, H);
      let page;
      if (s.img) { page = h('img', null, null, v); page.src = A(s.img); Object.assign(page.style, { width: '100%', display: 'block', position: 'absolute', left: 0, top: 0 }); }
      else page = site(v, s.site || {}, 940);
      const cur = cursor(v, s.cursor); let maxS = 1e9;
      LAYOUT.push(() => { if (s.img && !s.height) { const ih = page.offsetHeight; if (ih && ih < H - 52) { v.style.height = ih + 'px'; f.refit(null, ih + 52); } }
        maxS = Math.max(0, page.offsetHeight - v.clientHeight); });
      return lt => {
        Z.tf(b, { y: lerp(160, 0, Z.P(lt, 0, .7, Z.E.expo)), s: lerp(.94, 1, Z.P(lt, 0, .7, Z.E.expo)), o: Z.P(lt, 0, .3), r: s.tilt || 0 });
        page.style.transform = `translateY(${-scrollY(s.scroll, lt, s.dur, maxS)}px)`; if (page._anim) page._anim(lt);
        cur(lt);
      };
    } });

  // ---- phone: mobile screenshot or concept mobile site, scroll + taps
  reg('phone', { bg: 'gradient',
    plan: s => ({ taps: (s.taps || []).map(k => k.at) }),
    cues: (s, p) => p.taps.map(t => ({ t, k: 'click', g: .28 })),
    build(body, s) {
      const f = fit(body, 400, 840, { max: 1.32 }), { p: ph, scr } = phoneDev(f, 'light');
      const vw = h('div', null, null, scr); Object.assign(vw.style, { position: 'absolute', inset: '0', overflow: 'hidden' });
      let page; if (s.img) { page = h('img', null, null, vw); page.src = A(s.img); Object.assign(page.style, { width: '100%', display: 'block', position: 'absolute', left: 0, top: 0 }); }
      else { page = site(vw, s.site || {}, 372); page.style.paddingTop = '56px'; page.style.zoom = 1; }
      const taps = (s.taps || []).map(k => { const r = h('div', null, null, vw); Object.assign(r.style, { position: 'absolute', left: k.x - 40 + 'px', top: k.y - 40 + 'px', width: '80px', height: '80px', borderRadius: '50%', background: 'rgba(108,92,231,.45)', border: '3px solid #fff', zIndex: 9 }); return { k, r }; });
      let maxS = 1e9; LAYOUT.push(() => { maxS = Math.max(0, page.offsetHeight - vw.clientHeight); });
      return lt => {
        Z.tf(ph, { y: lerp(300, 0, Z.P(lt, 0, .7, Z.E.expo)) + Math.sin(lt * 1.2) * 5, o: Z.P(lt, 0, .3), r: s.tilt || 0 });
        page.style.transform = `translateY(${-scrollY(s.scroll, lt, s.dur, maxS)}px)`; if (page._anim) page._anim(lt);
        taps.forEach(({ k, r }) => { const d = lt - k.at; const on = d > -.25 && d < .6; r.style.display = on ? 'block' : 'none'; if (on) Z.tf(r, { s: d < 0 ? 1 - d * -2 : lerp(.7, 1.6, clamp(d / .6)), o: d < 0 ? clamp(1 + d * 4) : 1 - clamp(d / .6) }); });
      };
    } });

  // ---- search: query types, AI answer card snaps in, sources glow, results grey out
  reg('search', { bg: 'gradient', req: ['query'],
    plan(s) { const at = s.at != null ? s.at : .1, cps = s.cps || 42, te = at + s.query.length / cps, aAt = s.answerAt != null ? s.answerAt : te + .15;
      const z = s.zoomAt != null ? s.zoomAt : null, srcs = ((s.answer || {}).sources || []);
      return { at, cps, te, aAt, rAt: aAt + .2, z, srcT: srcs.map((_, i) => (z != null ? z + .45 : aAt + .7) + i * .32) }; },
    cues: (s, p) => [{ t: p.at, k: 'keys', d: p.te - p.at, g: .05 }, { t: p.te + .05, k: 'click', g: .2 }, ...(s.answer ? [{ t: p.aAt, k: 'snap' }] : []),
      ...(p.z != null ? [{ t: p.z, k: 'whoosh', d: .6, g: .14 }] : []), ...p.srcT.map((t, i) => ({ t, k: 'pluck', m: 76 + [0, 3, 7, 10][i % 4], g: .09 }))],
    build(body, s, p) {
      const H = s.height || 1080, f = fit(body, 960, H, { max: 1.08 }), wrap = h('div', 'dev', null, f), clip = h('div', 'srch', null, wrap), sr = h('div', null, null, clip); Object.assign(sr.style, { position: 'absolute', inset: 0 });
      const sb = h('div', 'sb', ic('search') + '<div class="q"></div>', sr), q = sb.querySelector('.q');
      h('div', 'tabs', `<b>${esc(s.mode || 'AI Mode')}</b><span>All</span><span>Maps</span><span>Images</span><span>News</span>`, sr);
      const an = s.answer ? h('div', 'ans', `<div class="ah"><svg viewBox="0 0 24 24"><path d="M12 2l2.2 6.6L21 11l-6.8 2.4L12 20l-2.2-6.6L3 11l6.8-2.4z"/></svg>${esc(s.answer.label || 'AI answer')}</div><p>${esc(s.answer.text || '')}</p>${s.answer.lines ? '<div class="ln" style="width:92%"></div><div class="ln" style="width:70%"></div>' : ''}<div class="srcs">${(s.answer.sources || []).map(x => `<div class="src"><i></i>${esc(x)}</div>`).join('')}</div>`, sr) : null;
      const srcs = an ? [...an.querySelectorAll('.src')] : [];
      const res = (s.results || [{ title: 'Best dental clinics near you', url: 'listings.example' }, { title: 'Sunday hours: clinics open today', url: 'directory.example' }, { title: 'Dental care in Kochi: a guide', url: 'healthblog.example' }])
        .map(r => h('div', 'res', `<div class="ru">${esc(r.url || '')}</div><div class="rt">${esc(r.title)}</div><div class="rl" style="width:94%"></div><div class="rl" style="width:76%"></div>`, sr));
      const cur = cursor(sr, s.cursor);
      LAYOUT.push(() => { let y = an ? 206 + an.offsetHeight + 40 : 206; res.forEach(r => { r.style.top = y + 'px'; y += r.offsetHeight + 34; });
        if (an) sr.style.transformOrigin = `50% ${206 + an.offsetHeight / 2}px`; });
      return lt => {
        enter(wrap, lt, -.1, 120);
        const n = Math.max(0, Math.min(s.query.length, Math.floor((lt - p.at) * p.cps)));
        q.innerHTML = esc(s.query.slice(0, n)) + `<span style="color:var(--violet);opacity:${(n < s.query.length || Math.floor(lt * 2.4) % 2 === 0) && lt < p.aAt ? 1 : 0}">|</span>`;
        if (!n) q.innerHTML = `<span style="color:#9aa0ad">${esc(s.placeholder || 'Ask anything')}</span>`;
        if (an) { const k = Z.P(lt, p.aAt, p.aAt + .45, Z.E.back), kk = Z.P(lt, p.aAt, p.aAt + .2); Z.tf(an, { s: lerp(.86, 1, k), o: kk, y: (1 - k) * -20, blur: (1 - kk) * 8 }); }
        const zk = p.z != null ? Z.P(lt, p.z, p.z + .9, Z.E.inOut) : 0;
        res.forEach((r, i) => { const k = Z.P(lt, p.rAt + i * .12, p.rAt + i * .12 + .4); Z.tf(r, { y: (1 - k) * 30, o: k * lerp(1, .28, zk) }); r.style.filter = zk > .02 ? `grayscale(${zk})` : 'none'; });
        Z.tf(sr, { s: 1 + zk * ((s.zoom || 1.16) - 1), y: zk * (s.zoomY != null ? s.zoomY : 60) });
        srcs.forEach((e, i) => { const g = Z.P(lt, p.srcT[i], p.srcT[i] + .3); e.style.borderColor = `rgba(108,92,231,${g})`; e.style.boxShadow = g > .01 ? `0 0 ${26 * g}px rgba(108,92,231,${.55 * g})` : 'none'; Z.tf(e, { s: 1 + .08 * Math.sin(Math.PI * g) }); });
        cur(lt);
      };
    } });

  // ---- checklist: rows tick in one by one
  reg('checklist', { bg: 'ink', req: ['items'],
    plan: (s, dur) => { const n = s.items.length, at = s.at != null ? s.at : .5, gap = s.gap || clamp((dur - at - 1.6) / n, .45, 1.6); return { ts: s.items.map((_, i) => at + i * gap) }; },
    cues: (s, p) => p.ts.flatMap((t, i) => [{ t, k: 'pop', f: 600 + i * 60, g: .1 }, { t: t + .38, k: 'pluck', m: [72, 76, 79, 84, 86, 88][i % 6], g: .12 }]),
    build(body, s, p) {
      const a = anc(body, s.y || '50%'), card = h('div', 'ckl', null, a); card.style.position = 'relative'; card.style.width = '960px';
      if (s.cardTitle) h('div', null, esc(s.cardTitle), card).style.cssText = 'font-family:var(--mono);font-size:22px;letter-spacing:.2em;text-transform:uppercase;color:var(--graphite);padding:10px 0 8px';
      const rows = s.items.map(t => { const r = h('div', 'ckr', `<div class="bx"><i class="f"></i><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" pathLength="1"/></svg></div><span>${emph(t)}</span>`, card);
        return { r, f: r.querySelector('.f'), pa: r.querySelector('path'), tx: r.querySelector('span') }; });
      if (s.size) rows.forEach(o => o.r.style.fontSize = s.size + 'px');
      return lt => {
        const k0 = Z.P(lt, 0, .6, Z.E.expo); Z.tf(card, { y: (1 - k0) * 120, o: clamp(k0 * 2), s: lerp(.95, 1, k0) });
        rows.forEach((o, i) => { const t0 = p.ts[i], a = Z.P(lt, .15 + i * .08, .6 + i * .08), k = Z.P(lt, t0, t0 + .4), c = Z.P(lt, t0 + .3, t0 + .55, Z.E.back);
          Z.tf(o.r, { x: (1 - a) * 50 - Math.sin(Math.PI * k) * 10, o: a * lerp(.38, 1, k) });
          o.f.style.transform = `scale(${clamp(c)})`; o.f.style.opacity = clamp(c * 3);
          o.pa.style.strokeDasharray = 1; o.pa.style.strokeDashoffset = 1 - Z.P(lt, t0 + .38, t0 + .62);
        });
      };
    } });

  // ---- chips: pill tags or stickers popping in; optional hand-drawn box around some + dismiss the rest
  reg('chips', { bg: 'ink', req: ['items'],
    plan: (s, dur) => { const n = s.items.length, at = s.at != null ? s.at : .45, gap = s.gap || clamp((dur * .55) / n, .22, 1.1);
      const bx = s.box || null; return { ts: s.items.map((_, i) => at + i * gap), bAt: bx ? (bx.at != null ? bx.at : dur * .6) : null, dAt: bx && bx.dismiss !== false ? (bx.dismissAt != null ? bx.dismissAt : (bx.at != null ? bx.at : dur * .6) + 1.0) : (s.dismissAt != null ? s.dismissAt : null) }; },
    cues: (s, p) => [...p.ts.map((t, i) => ({ t, k: 'pop', f: 520 + i * 80, g: s.style === 'sticker' ? .2 : .16 })), ...(s.style === 'sticker' ? p.ts.map(t => ({ t: t + .02, k: 'click', g: .12 })) : []),
      ...(p.bAt != null ? [{ t: p.bAt, k: 'marker' }] : []), ...(p.dAt != null ? [{ t: p.dAt, k: 'whoosh', d: .5, g: .22 }] : [])],
    build(body, s, p) {
      const stk = s.style === 'sticker', box = s.box ? new Set(s.box.items) : null;
      const els = s.items.map((t, i) => { const c = h('div', 'chp' + (stk ? ' stk s' + (i % 4) : ''), (stk ? '' : (s.icons ? ic(s.icons[i]) : '<i></i>')) + emph(t), body); if (s.size) c.style.fontSize = s.size + 'px'; return c; });
      const rot = i => stk ? [-6, 4, -3, 7, -5, 3, -8, 5][i % 8] : [-1.5, 1.5, -1, 1.2, -.8, 1][i % 6];
      let svg = null, path = null, lab = null, plen = 0, shift = { x: 0, y: 0 };
      if (s.box) { svg = svgEl(body, 'boxm'); Object.assign(svg.style, { left: 0, top: 0, width: '100%', height: '100%' }); path = document.createElementNS('http://www.w3.org/2000/svg', 'path'); svg.appendChild(path);
        lab = h('div', 'boxl', esc(s.box.label || 'PHASE 1'), body); }
      LAYOUT.push(() => {
        const BW = body.clientWidth, BH = body.clientHeight, gap = stk ? 34 : 24, rowGap = stk ? 44 : 26;
        const order = box ? [...els.keys()].sort((a, b) => (box.has(a) ? 0 : 1) - (box.has(b) ? 0 : 1)) : [...els.keys()];
        const rows = [[]]; let w = 0;
        order.forEach(i => { const cw = els[i].offsetWidth; if (w + cw > BW - 20 && rows[rows.length - 1].length) { rows.push([]); w = 0; }
          if (box && rows[rows.length - 1].length && box.has(i) !== box.has(rows[rows.length - 1][0])) { rows.push([]); w = 0; }
          rows[rows.length - 1].push(i); w += cw + gap; });
        const rh = Math.max(...els.map(e => e.offsetHeight)), tot = rows.length * rh + (rows.length - 1) * rowGap; let y = (BH - tot) / 2;
        const gapAfter = r => box && box.has(r[0]) && rows[rows.indexOf(r) + 1] && !box.has(rows[rows.indexOf(r) + 1][0]) ? 110 : 0;
        const tot2 = tot + rows.reduce((a, r) => a + gapAfter(r), 0); y = (BH - tot2) / 2;
        rows.forEach(r => { const rw = r.reduce((a, i) => a + els[i].offsetWidth, 0) + (r.length - 1) * gap; let x = (BW - rw) / 2;
          r.forEach((i, j) => { els[i]._x = x + (stk ? (hash(i + 3) - .5) * 30 : 0); els[i]._y = y + (stk ? (hash(i + 9) - .5) * 24 : 0); x += els[i].offsetWidth + gap; }); y += rh + rowGap + gapAfter(r); });
        if (box) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; els.forEach((e, i) => { if (!box.has(i)) return; x0 = Math.min(x0, e._x); y0 = Math.min(y0, e._y); x1 = Math.max(x1, e._x + e.offsetWidth); y1 = Math.max(y1, e._y + e.offsetHeight); });
          x0 -= 34; y0 -= 34; x1 += 34; y1 += 34;
          path.setAttribute('d', `M${x0 + 20} ${y0 - 6} L${x1 + 8} ${y0 + 4} L${x1 - 6} ${y1 + 8} L${x0 - 4} ${y1 - 2} L${x0 + 6} ${y0 + 14} L${x0 + 60} ${y0 - 8}`);
          plen = path.getTotalLength(); lab.style.left = (x0 + 10) + 'px'; lab.style.top = (y0 - 74) + 'px';
          shift = { x: BW / 2 - (x0 + x1) / 2, y: BH / 2 - (y0 + y1) / 2 + 30 }; }
      });
      return lt => {
        const sh = p.dAt != null && box ? Z.P(lt, p.dAt + .25, p.dAt + .9, Z.E.inOut) : 0;
        els.forEach((c, i) => { const t0 = p.ts[i], k = Z.P(lt, t0, t0 + (stk ? .32 : .6), stk ? Z.E.out : Z.E.back), kk = Z.P(lt, t0, t0 + .2);
          let x = c._x || 0, y = (c._y || 0) + (stk ? 0 : (1 - kk) * 60 + Math.sin(lt * 1.3 + i) * 4), o = kk, r = rot(i), sc = stk ? lerp(1.9, 1, k) : lerp(.55, 1, k);
          if (p.dAt != null && (!box || !box.has(i))) { const d = Z.P(lt, p.dAt + (i % 3) * .06, p.dAt + .5 + (i % 3) * .06, Z.E.in); x += d * 1300 * (i % 2 ? 1 : -1); r += d * 25; }
          if (box && box.has(i)) { x += shift.x * sh; y += shift.y * sh; }
          Z.tf(c, { x, y, s: sc, r, o, blur: (1 - kk) * 10 }); });
        if (svg) { const d = Z.P(lt, p.bAt, p.bAt + .6, Z.E.inOut); path.style.strokeDasharray = plen; path.style.strokeDashoffset = plen * (1 - d); svg.style.opacity = d > 0 ? 1 : 0;
          svg.style.transform = `translate(${shift.x * sh}px,${shift.y * sh}px)`; const lk = Z.P(lt, p.bAt + .45, p.bAt + .8, Z.E.back);
          Z.tf(lab, { x: shift.x * sh, y: shift.y * sh + (1 - lk) * 20, s: lerp(.6, 1, lk), o: clamp(lk * 2), r: -3 }); }
      };
    } });

  // ---- steps: numbered items (listicle), each lights up in turn
  reg('steps', { bg: 'ink', req: ['items'],
    plan: (s, dur) => { const at = s.at != null ? s.at : .4, gap = s.gap || clamp((dur - at - 1) / s.items.length, .4, 2.5); return { ts: s.items.map((_, i) => at + i * gap) }; },
    cues: (s, p) => p.ts.map((t, i) => ({ t, k: 'pop', f: 560 + i * 90, g: .16 })),
    build(body, s, p) {
      const a = anc(body, '50%'), box = h('div', 'stps', null, a); Object.assign(box.style, { position: 'relative', width: '960px' });
      const n0 = s.numFrom || 1, rows = s.items.map((t, i) => { const r = h('div', 'stp-r', `<div class="n">${s.numbers === false ? '&bull;' : String(n0 + i).padStart(2, '0')}</div><div class="x">${emph(t)}</div>`, box); if (s.size) r.querySelector('.x').style.fontSize = s.size + 'px'; return r; });
      return lt => rows.forEach((r, i) => { const t0 = p.ts[i], k = Z.P(lt, t0, t0 + .5), nx = p.ts[i + 1], dim = s.dim === false || nx == null ? 0 : Z.P(lt, nx, nx + .4);
        Z.tf(r, { x: (1 - k) * 80, o: k * lerp(1, .38, dim), blur: (1 - k) * 8 }); });
    } });

  // ---- versus: two columns (Old vs New, Prototype vs Product); lists, mini sites or images
  reg('versus', { bg: 'ink', req: ['left', 'right'],
    plan: (s, dur) => ({ at: s.at != null ? s.at : .2, wAt: s.winner ? (s.winAt != null ? s.winAt : dur * .55) : null }),
    cues: (s, p) => [{ t: p.at, k: 'whoosh', d: .5, g: .16 }, { t: p.at + .25, k: 'whoosh', d: .5, g: .14 }, { t: p.at + .55, k: 'pop', f: 600, g: .15 }, ...(p.wAt != null ? [{ t: p.wAt, k: 'chime' }] : [])],
    build(body, s, p) {
      const vs = h('div', 'vs', null, body), cols = [s.left, s.right].map((c, ci) => {
        const col = h('div', 'col', null, vs); const lab = h('div', 'vl', esc(c.label || (ci ? 'New' : 'Old')), col); const vb = h('div', 'vb', null, col); let inner = null;
        if (c.site || c.img) { const m = h('div', 'mini', '<div class="mb"><i></i><i></i><i></i></div>', vb), mv = h('div', 'mv', null, m);
          if (c.img) { inner = h('img', null, null, mv); inner.src = A(c.img); inner.style.width = '100%'; } else { inner = site(mv, c.site, 620); inner.style.transformOrigin = '0 0'; LAYOUT.push(() => { const k = mv.clientWidth / 620; inner.style.transform = `scale(${k})`; inner._sc = k; inner.style.minHeight = (mv.clientHeight / k + 2) + 'px'; }); } }
        else { const l = h('div', 'vlist', null, vb); (c.items || []).forEach(t => h('div', 'vi', emph(t), l)); inner = l; }
        return { col, lab, vb, inner, c };
      });
      const vx = h('div', 'vsx', 'vs', vs), tk = s.winner ? h('div', 'tick', ic('check'), cols[s.winner === 'left' ? 0 : 1].vb) : null;
      return lt => {
        cols.forEach((o, i) => { const k = Z.P(lt, p.at + i * .25, p.at + i * .25 + .7, Z.E.expo); const win = p.wAt != null && lt > p.wAt, isW = s.winner === (i ? 'right' : 'left'), dk = p.wAt != null ? Z.P(lt, p.wAt, p.wAt + .4) : 0;
          Z.tf(o.col, { x: (1 - k) * (i ? 600 : -600), o: clamp(k * 1.5) * (s.winner && !isW ? lerp(1, .42, dk) : 1), s: s.winner && isW ? 1 + dk * .02 : 1 });
          o.col.style.filter = s.winner && !isW && dk > 0 ? `grayscale(${dk})` : 'none'; o.col.classList.toggle('win', !!(win && isW));
          if (o.inner && o.inner._sc && o.c.scroll) o.inner.style.transform = `scale(${o.inner._sc}) translateY(${-scrollY(o.c.scroll, lt, s.dur)}px)`;
          if (o.inner && o.inner.classList && o.inner.classList.contains('vlist')) [...o.inner.children].forEach((e, j) => { const q = Z.P(lt, p.at + .6 + j * .25 + i * .12, p.at + 1 + j * .25 + i * .12); Z.tf(e, { y: (1 - q) * 30, o: q }); }); });
        { const k = Z.P(lt, p.at + .5, p.at + .9, Z.E.back), g = p.wAt != null ? Z.P(lt, p.wAt - .2, p.wAt + .1) : 0; Z.tf(vx, { s: lerp(.3, 1, k) * (1 - g), o: clamp(k * 2) * (1 - g) }); }
        if (tk) { const k = Z.P(lt, p.wAt, p.wAt + .45, Z.E.back); Z.tf(tk, { s: lerp(2.2, 1, clamp(k)), o: clamp(k * 3), r: (1 - k) * -20 }); }
      };
    } });

  // ---- flow: automation nodes connected by an animated line (vertical)
  reg('flow', { bg: 'gradient', req: ['nodes'],
    plan: (s, dur) => { const at = s.at != null ? s.at : .6, gap = s.gap || clamp((dur - at - 1.2) / s.nodes.length, .5, 1.8); return { ts: s.nodes.map((_, i) => at + i * gap) }; },
    cues: (s, p) => p.ts.flatMap((t, i) => [{ t, k: 'pop', f: 700 + i * 110, g: .15 }, ...(i ? [{ t: t - .4, k: 'whoosh', d: .4, g: .06 }] : []), { t: t + .25, k: 'tick', g: .06, f: 1800 }]),
    build(body, s, p) {
      const n = s.nodes.length, NH = 136, GAP = s.compact ? 46 : 74, H = n * NH + (n - 1) * GAP, f = fit(body, 860, H, { max: 1.1 });
      const wrap = h('div', 'flw', null, f); Object.assign(wrap.style, { width: '860px', height: H + 'px' });
      const sv = svgEl(wrap, 'ln'); sv.setAttribute('width', 860); sv.setAttribute('height', H);
      const X = 76, y0 = NH / 2, y1 = H - NH / 2;
      sv.innerHTML = `<path d="M${X} ${y0}V${y1}" stroke="rgba(255,255,255,.18)" stroke-width="4" stroke-dasharray="10 10" fill="none"/><path class="on" d="M${X} ${y0}V${y0}" stroke="#8B7BF0" stroke-width="6" fill="none"/><circle r="13" cx="${X}" cy="${y0}" fill="#D4FF4F" style="filter:drop-shadow(0 0 12px #D4FF4F)"/>`;
      const on = sv.querySelector('.on'), pc = sv.querySelector('circle');
      const els = s.nodes.map((nd, i) => { const e = h('div', 'fnd', `<div class="ic">${ic(nd.icon || 'bolt')}</div><div>${esc(nd.label)}${nd.sub ? `<span class="sb">${esc(nd.sub)}</span>` : ''}</div><div class="ck">${ic('check')}</div>`, wrap); e.style.top = i * (NH + GAP) + 'px'; return e; });
      return lt => {
        let lit = 0; s.nodes.forEach((_, i) => { if (i > 0) lit = lerp(lit, i, Z.P(lt, p.ts[i] - .45, p.ts[i], Z.E.inOut)); });
        const y = y0 + lit * (NH + GAP); on.setAttribute('d', `M${X} ${y0}V${y}`); pc.setAttribute('cy', y);
        pc.style.opacity = lt < p.ts[0] ? 0 : .6 + .4 * Math.abs(Math.sin(lt * 4));
        els.forEach((e, i) => { const app = Z.P(lt, .05 + i * .08, .55 + i * .08, Z.E.back), a = Z.P(lt, p.ts[i], p.ts[i] + .35);
          Z.tf(e, { x: (1 - app) * 80, o: clamp(app * 2), s: 1 + .05 * Math.sin(Math.PI * clamp((lt - p.ts[i]) / .35)) });
          e.style.background = `rgba(108,92,231,${(.05 + .9 * a).toFixed(3)})`; e.style.borderColor = a > .5 ? '#8B7BF0' : ''; e.style.color = a > .5 ? '#fff' : '';
          e.style.boxShadow = a > .5 ? `0 0 ${46 * a}px rgba(139,123,240,.55)` : 'none'; e.querySelector('.ck').style.opacity = Z.P(lt, p.ts[i] + .25, p.ts[i] + .5); });
      };
    } });

  // ---- code: editor typing (syntax-highlighted) or terminal lines
  const KW = /\b(const|let|var|function|return|import|from|export|default|await|async|if|else|new|true|false|null|for|of|in|class|extends|type|interface)\b/;
  function tokens(line, term) {
    if (term) { const cls = /^\$ /.test(line) ? 'pr' : /^(✓|ok|done|success|✔)/i.test(line) ? 'ok' : /^(✗|x |error|fail)/i.test(line) ? 'er' : /^#/.test(line) ? 'cm' : '';
      return [{ c: line, cls }]; }
    const out = []; let rest = line;
    const re = /(\/\/.*$|#.*$)|("[^"]*"|'[^']*'|`[^`]*`)|(<\/?[A-Za-z][\w.]*|\/?>)|(\b\d[\d_.]*\b)|([A-Za-z_$][\w$]*)/;
    while (rest.length) { const m = rest.match(re); if (!m) { out.push({ c: rest, cls: '' }); break; }
      if (m.index) out.push({ c: rest.slice(0, m.index), cls: '' });
      const cls = m[1] ? 'cm' : m[2] ? 's' : m[3] ? 'n' : m[4] ? 'n' : KW.test(m[5]) && m[5].match(KW)[0] === m[5] ? 'k' : '';
      out.push({ c: m[0], cls }); rest = rest.slice(m.index + m[0].length); }
    return out;
  }
  reg('code', { bg: 'ink', req: ['lines'],
    plan(s, dur) { const at = s.at != null ? s.at : .5, cps = s.cps || 32, starts = []; let t = at;
      s.lines.forEach(l => { const typed = !s.terminal || /^\$ /.test(l); starts.push({ t, d: typed ? l.length / cps : 0 }); t += (typed ? l.length / cps : 0) + (s.terminal ? (typed ? .35 : .22) : .08); });
      const lim = dur - .6; if (t > lim) { const f = (lim - at) / (t - at); starts.forEach(x => { x.t = at + (x.t - at) * f; x.d *= f; }); t = lim; }
      return { at, starts, te: t, rAt: s.result ? (s.result.at != null ? s.result.at : Math.min(dur - .9, t + .1)) : null }; },
    cues: (s, p) => [...p.starts.filter(x => x.d > .05).map(x => ({ t: x.t, k: 'keys', d: x.d, g: .045 })), ...(s.terminal ? p.starts.filter(x => x.d === 0).map(x => ({ t: x.t, k: 'tick', g: .05 })) : []), ...(p.rAt != null ? [{ t: p.rAt, k: 'notif', g: .14 }] : [])],
    build(body, s, p) {
      const n = s.lines.length, H = Math.max(520, 60 + 52 + n * 49 + (s.result ? 150 : 30)), f = fit(body, 960, H, { max: 1.05 });
      const ed = h('div', 'ed', `<div class="eb"><i></i><i></i><i></i><span>${esc(s.file || (s.terminal ? 'terminal' : 'app/page.tsx'))}</span></div>`, f);
      const code = h('div', 'code', null, ed); if (s.terminal) code.style.fontSize = '26px';
      const lines = s.lines.map(l => ({ l, tk: tokens(l, s.terminal) }));
      const toast = s.result ? h('div', 'toast', `<b>${ic(s.result.icon || 'check')}</b>${esc(s.result.text)}`, ed) : null;
      const render = (tk, n) => { let o = '', c = 0; for (const t of tk) { if (c >= n) break; const part = t.c.slice(0, n - c); c += part.length; o += t.cls ? `<span class="${t.cls}">${esc(part)}</span>` : esc(part); } return o; };
      return lt => {
        enter(ed, lt, 0, 140);
        let html = '', caret = false;
        lines.forEach((L, i) => { const st = p.starts[i]; if (lt < st.t) return;
          const nch = st.d > 0 ? Math.min(L.l.length, Math.floor((lt - st.t) / st.d * L.l.length)) : L.l.length;
          const isCur = st.d > 0 && nch < L.l.length; if (isCur) caret = true;
          html += `<span class="lnn">${s.terminal ? '' : i + 1}</span>${render(L.tk, nch)}${isCur ? '<span style="color:#D4FF4F">▍</span>' : ''}\n`; });
        if (!caret) html += `<span class="lnn"></span><span style="opacity:${Math.floor(lt * 2.2) % 2 ? 0 : 1};color:#8B7BF0">▍</span>`;
        code.innerHTML = html;
        if (toast) { const k = Z.P(lt, p.rAt, p.rAt + .5, Z.E.back); Z.tf(toast, { y: (1 - clamp(k)) * 60, s: lerp(.8, 1, k), o: clamp(k * 2) }); }
      };
    } });

  // ---- loading: progress bar / spinner that gets stuck, then a glitch
  reg('loading', { bg: 'ink',
    plan: (s, dur) => ({ sAt: s.stallAt != null ? s.stallAt : 1.6, gAt: s.glitchAt != null ? s.glitchAt : (s.glitch === false ? null : dur - 1.1), eAt: s.error ? (s.errorAt != null ? s.errorAt : (s.stallAt != null ? s.stallAt : 1.6) + 1.2) : null }),
    cues: (s, p, dur) => { const c = []; for (let t = .3; t < (p.gAt || dur) - .1; t += .5) c.push({ t, k: 'tick', g: .06 }); c.push({ t: p.sAt, k: 'error', g: .14 });
      if (p.eAt != null) c.push({ t: p.eAt, k: 'error', g: .18 }); if (p.gAt != null) c.push({ t: p.gAt, k: 'glitch', d: .5 }); return c; },
    build(body, s, p) {
      const ph = s.device === 'phone', W0 = ph ? 400 : 940, H0 = ph ? 840 : (s.height || 1000), f = fit(body, W0, H0, { max: ph ? 1.3 : 1.05 });
      let dev, view; if (ph) { const d = phoneDev(f, 'light'); dev = d.p; view = d.scr; } else { const d = browserDev(f, s.url || 'yourbusiness.in', H0); dev = d.b; view = d.v; }
      const L = h('div', 'ldv', `${s.spinner === false ? '' : '<div class="spin"></div>'}<div class="lt">${esc(s.text || 'Loading, please wait…')}</div><div class="pbar"><i></i></div><div class="pct">0%</div>${s.error ? `<div class="err"><i></i>${esc(s.error)}</div>` : ''}`, view);
      const sp = L.querySelector('.spin'), bar = L.querySelector('.pbar i'), pct = L.querySelector('.pct'), er = L.querySelector('.err');
      const bands = [0, 1, 2].map(() => { const b = h('div', 'gband', null, body.closest('.scene')); b.style.display = 'none'; return b; });
      const stuck = s.stuck != null ? s.stuck : 87;
      return lt => {
        enter(dev, lt, 0, 150);
        if (sp) sp.style.transform = `rotate(${lt * (lt < p.sAt ? 420 : 140)}deg)`;
        const v = lt < p.sAt ? stuck * Z.E.out(clamp(lt / p.sAt)) : stuck + (lt > p.sAt + 1.6 ? .0 : 0);
        bar.style.width = v + '%'; pct.textContent = Math.floor(v) + '%';
        if (er) { const k = Z.P(lt, p.eAt, p.eAt + .4, Z.E.back); Z.tf(er, { y: (1 - clamp(k)) * 40, o: clamp(k * 2) }); }
        const g = p.gAt != null && lt > p.gAt; let jx = 0, jy = 0;
        if (g) { const fr = Math.floor(lt * 30); jx = (hash(fr) - .5) * 70; jy = (hash(fr + 3) - .5) * 26;
          dev.style.filter = `hue-rotate(${(hash(fr) * 180) | 0}deg) contrast(1.5) saturate(1.8)`;
          bands.forEach((b, i) => { b.style.display = hash(fr + i * 11) > .35 ? 'block' : 'none'; b.style.top = (hash(fr * 3 + i) * 1800) + 'px'; b.style.height = (10 + hash(fr + i * 5) * 90) + 'px'; }); }
        else { dev.style.filter = 'none'; bands.forEach(b => b.style.display = 'none'); }
        f.style.translate = `${jx}px ${jy}px`;
      };
    } });

  // ---- carousel: today's carousel cover card slides in, bookmark pulses (save CTA)
  reg('carousel', { bg: 'ink', req: ['slides'],
    plan: (s, dur) => ({ at: s.at != null ? s.at : .2, sAt: s.saveAt != null ? s.saveAt : Math.min(dur - 1, 1.5) }),
    cues: (s, p) => [{ t: p.at, k: 'whoosh', d: .55, g: .2 }, { t: p.sAt, k: 'pop', f: 980, g: .2 }, { t: p.sAt + .05, k: 'shimmer', g: .05 }],
    build(body, s, p) {
      const W0 = 640, H0 = 800, f = fit(body, W0, H0 + 120, { max: 1.15 }), cr = h('div', 'crs', null, f);
      Object.assign(cr.style, { left: 0, top: 0, width: W0 + 'px', height: H0 + 'px' });
      const sl = s.slides.slice(0, 3), N = s.total || 8;
      const cards = sl.map((x, i) => [x, i]).reverse().map(([x, i]) => h('div', 'sl', `<div class="g"></div><div class="n">${String(i + 1).padStart(2, '0')} / ${String(N).padStart(2, '0')}</div><h4>${emph(x.headline || x)}</h4>${x.body ? `<p>${esc(x.body)}</p>` : ''}<div class="lg">zelexto<em>.studio</em></div><div class="sw" style="bottom:auto;top:62px">${i ? '' : 'SWIPE &rarr;'}</div>`, cr));
      const dots = h('div', 'dotsr', Array.from({ length: N }, (_, i) => `<i class="${i ? '' : 'on'}"></i>`).join(''), cr); dots.style.top = (H0 + 40) + 'px';
      const bm = h('div', 'bmk', ic('bookmark') + '<i class="rp"></i>', cr); Object.assign(bm.style, { left: (W0 - 110) + 'px', top: (H0 - 110) + 'px' }); const rp = bm.querySelector('.rp');
      return lt => {
        cards.forEach((c, j) => { const i = cards.length - 1 - j, k = Z.P(lt, p.at + (cards.length - 1 - i) * .12, p.at + .7 + (cards.length - 1 - i) * .12, Z.E.expo);
          Z.tf(c, { x: lerp(900, i * 26, k), y: i * -22, r: lerp(12, i ? (i % 2 ? 4 : -4) : 0, k), s: 1 - i * .04, o: clamp(k * 2) }); });
        Z.tf(dots, { o: Z.P(lt, p.at + .6, p.at + 1) });
        const k = Z.P(lt, p.sAt - .3, p.sAt + .1, Z.E.back), pu = lt > p.sAt ? 1 + .06 * Math.max(0, Math.sin((lt - p.sAt) * 5)) : 1;
        Z.tf(bm, { s: lerp(.3, 1, k) * pu, o: clamp(k * 2) }); bm.classList.toggle('on', lt > p.sAt);
        const r = ((lt - p.sAt) % 1.2) / 1.2; rp.style.opacity = lt > p.sAt ? (1 - r) * .7 : 0; rp.style.transform = `scale(${1 + r * .9})`;
      };
    } });

  // ---- card: generic UI card (profile, invoice, scope doc, price card, report) — rows fill in
  reg('card', { bg: 'ink', req: ['title'],
    plan: (s, dur) => { const n = (s.rows || []).length, at = s.at != null ? s.at : .3, gap = s.gap || clamp((dur * .55) / Math.max(1, n), .25, 1);
      return { at, ts: (s.rows || []).map((_, i) => at + .5 + i * gap), bAt: s.badge ? (s.badge.at != null ? s.badge.at : at + .6 + n * gap) : null }; },
    cues: (s, p) => [{ t: p.at, k: 'whoosh', d: .45, g: .14 }, ...p.ts.map((t, i) => ({ t, k: 'pop', f: 640 + i * 70, g: .12 })), ...(p.bAt != null ? [{ t: p.bAt, k: 'chime' }] : [])],
    build(body, s, p) {
      const a = anc(body, s.y || '50%'), c = h('div', 'uic', null, a); c.style.position = 'relative'; c.style.width = (s.width || 900) + 'px';
      h('div', 'uh', `<div class="ui">${ic(s.icon || 'doc')}</div><div><h3>${esc(s.title)}</h3>${s.sub ? `<p>${esc(s.sub)}</p>` : ''}</div>`, c);
      const big = s.big ? h('div', 'ubig', emph(s.big), c) : null;
      const rows = (s.rows || []).map(r => h('div', 'ur', `<span>${esc(r[0])}</span><b>${esc(r[1] || '')}</b>`, c));
      const ft = s.foot ? h('div', 'ufoot', esc(s.foot), c) : null;
      const bd = s.badge ? h('div', 'ubadge', esc(s.badge.text), c) : null;
      return lt => {
        const k = Z.P(lt, p.at, p.at + .7, Z.E.expo); Z.tf(c, { y: (1 - k) * 140, s: lerp(.92, 1, k), o: clamp(k * 2), r: (1 - k) * 3 });
        if (big) { const q = Z.P(lt, p.at + .35, p.at + .8); Z.tf(big, { y: (1 - q) * 30, o: q, blur: (1 - q) * 10 }); }
        rows.forEach((r, i) => { const q = Z.P(lt, p.ts[i], p.ts[i] + .4); Z.tf(r, { x: (1 - q) * 40, o: q }); });
        if (ft) Z.tf(ft, { o: Z.P(lt, (p.ts[p.ts.length - 1] || p.at) + .3, (p.ts[p.ts.length - 1] || p.at) + .7) });
        if (bd) { const q = Z.P(lt, p.bAt, p.bAt + .45, Z.E.back); Z.tf(bd, { s: lerp(1.8, 1, clamp(q)), o: clamp(q * 3), r: 4 }); }
      };
    } });

  // ---- dialogue: skit characters as text (speaker tag + big speech bubble), stacking
  reg('dialogue', { bg: 'ink', req: ['lines'],
    plan: (s, dur) => { const at = s.at != null ? s.at : .3; let t = at; return { ts: s.lines.map(l => { if (l.at != null) t = l.at; const r = t; t += Math.max(1.1, .5 + wcount(l.text) * .26); return r; }) }; },
    cues: (s, p) => p.ts.map((t, i) => ({ t, k: 'pop', f: i % 2 ? 900 : 700, g: .16 })),
    build(body, s, p) {
      const who = [...new Set(s.lines.map(l => l.who))], cast = s.cast || {};
      const side = w => (cast[w] && cast[w].side) || (who.indexOf(w) % 2 ? 'right' : 'left');
      const box = h('div', 'dlg', null, body);
      const els = s.lines.map(l => { const e = h('div', 'dl ' + side(l.who), `<div class="who"><b>${esc((cast[l.who] && cast[l.who].initial) || (l.who || '?')[0])}</b>${esc(l.who)}</div>`, box);
        const sp = h('div', 'sp', null, e); W(sp, l.text); if (s.size) sp.style.fontSize = s.size + 'px'; return { e, sp }; });
      LAYOUT.push(() => els.forEach(o => { o.h = o.e.offsetHeight; }));
      return lt => {
        let y = 0; const BH = body.clientHeight || 1000, ys = [];
        els.forEach((o, i) => { const k = Z.P(lt, p.ts[i], p.ts[i] + .4); ys.push(y); y += (o.h + 40) * k; });
        const tot = y - 40, off = tot > BH ? BH - tot : Math.max(0, (BH - tot) / 2);
        els.forEach((o, i) => { o.e.style.top = (ys[i] + off) + 'px'; const k = Z.P(lt, p.ts[i], p.ts[i] + .45, Z.E.back), kk = Z.P(lt, p.ts[i], p.ts[i] + .2);
          Z.tf(o.e, { o: kk }); Z.tf(o.sp, { s: lerp(.6, 1, k), o: kk, blur: (1 - kk) * 8 }); });
      };
    } });

  /* ================= shared layers ================= */
  function buildBg(sec, s, bg) {
    const L = h('div', 'bgl', null, sec); let photo = null, R = null; const glows = [];
    if (s.photo) { photo = h('img', 'ph', null, L); photo.src = A(s.photo); photo.style.opacity = s.photoDim != null ? s.photoDim : .38; photo.style.filter = `blur(${s.photoBlur != null ? s.photoBlur : 2}px) saturate(.7)`; h('div', 'shade', null, L); }
    if (bg === 'violet') R = Z.rings(svgEl(L, 'rings'), s.ringsY || 2250);
    if (s.dots !== false) h('div', 'dots', null, L).style.opacity = bg === 'canvas' ? .7 : bg === 'violet' ? .25 : .45;
    if (s.glow !== false && bg !== 'violet') { const g = h('div', 'glow', null, L); Object.assign(g.style, { width: '900px', height: '900px', background: bg === 'canvas' ? 'rgba(108,92,231,.13)' : 'rgba(108,92,231,.3)' }); glows.push(g);
      if (bg !== 'canvas') { const g2 = h('div', 'glow', null, L); Object.assign(g2.style, { width: '700px', height: '600px', background: 'rgba(74,61,201,.25)' }); glows.push(g2); } }
    const ph = (s.i || 0) * 1.7;
    return (lt, t) => {
      if (photo) Z.tf(photo, { s: 1.04 + lt * .012 });
      glows.forEach((g, i) => { g.style.left = (i ? 500 : -150) + Math.sin(t * .4 + ph + i) * 90 + 'px'; g.style.top = (i ? 1250 : 150) + Math.cos(t * .33 + ph + i * 2) * 110 + 'px'; });
      if (R) Z.drawRings(R, t);
    };
  }
  function buildTitle(ttl, s) {
    const lab = s.label ? h('div', 'lbl', (s.labelDot ? '<i></i>' : '') + esc(s.label), ttl) : null;
    const tt = h('div', 'tt', null, ttl), items = timed(s.title, s.dur, s.titleAt != null ? s.titleAt : 0);
    const lines = items.map(it => { const d = h('div', 'tl', null, tt); d.style.fontSize = (it.size || s.titleSize || 96) + 'px'; return { ws: W(d, it.text), at: it.at }; });
    return lt => {
      if (lab) Z.tf(lab, Z.wordIn(lt, 0, .45, 16));
      lines.forEach((L, i) => { const nx = lines[i + 1]; Z.animWords(L.ws, lt, L.at + .02, nx ? nx.at - .3 : 1e9, .06, 40); });
    };
  }
  function buildVO(vo, s) {
    const its = voItems(s); if (!its.length) { vo.classList.add('none'); return null; }
    const ks = kinetic(its, s.voChars || 26), parts = ks.map(it => {
      const spk = it.spk ? h('div', 'spk', esc(it.spk), vo) : null;
      const chunks = it.chunks.map(ch => { const e = h('div', 'ch', null, vo); if (s.voSize) e.style.fontSize = s.voSize + 'px'; return { ch, e, ws: W(e, ch.text) }; });
      return { it, spk, chunks };
    });
    return lt => parts.forEach(({ it, spk, chunks }) => {
      const on = lt > it.at - .1 && lt < it.end + .1;
      if (spk) { spk.style.display = on ? 'block' : 'none'; if (on) Z.tf(spk, { o: Z.P(lt, it.at - .1, it.at + .2) * (1 - Z.P(lt, it.end - .1, it.end + .1)) }); }
      chunks.forEach(({ ch, e, ws }) => {
        const vis = lt >= ch.t0 - .02 && lt < ch.t1 + .02; e.style.display = vis ? 'block' : 'none'; if (!vis) return;
        const out = Z.P(lt, ch.t1 - .1, ch.t1);
        ws.forEach((w, i) => { const k = Z.P(lt, ch.words[i].t, ch.words[i].t + .18, Z.E.back); Z.tf(w, { y: (1 - clamp(k)) * 18 - out * 14, s: lerp(.8, 1, k), o: clamp(k * 2) * (1 - out) }); });
      });
    });
  }
  function trStyle(sec, s, t) {
    let x = 0, y = 0, sc = 1, o = 1, bl = 0; const B = s.start, B2 = s.end, P = (a, b, e) => Z.P(t, a, b, e);
    switch (s.tin) {
      case 'push': { const k = P(B - .3, B + .2, Z.E.inOut); y += (1 - k) * 1920; break; }
      case 'whip': { const k = P(B - .18, B + .18, Z.E.inOut); x += (1 - k) * 1080; bl += Math.sin(Math.PI * k) * 26; break; }
      case 'zoom': { const k = P(B - .25, B + .25); sc *= lerp(.8, 1, k); o *= k; bl += (1 - k) * 16; break; }
      case 'fade': { const k = P(B - .35, B, Z.E.lin); o *= k; break; }
    }
    switch (s.tout) {
      case 'push': { const k = P(B2 - .3, B2 + .2, Z.E.inOut); y -= k * 1920; break; }
      case 'whip': { const k = P(B2 - .18, B2 + .18, Z.E.inOut); x -= k * 1080; bl += Math.sin(Math.PI * k) * 26; break; }
      case 'zoom': { const k = P(B2 - .25, B2 + .25, Z.E.in); sc *= lerp(1, 1.6, k); o *= 1 - k; bl += k * 18; break; }
    }
    Z.tf(sec, { x, y, s: sc, o, blur: bl < .3 ? 0 : bl });
  }
  function buildScene(stage, s) {
    const ty = TYPES[s.type], bg = s.bg || (s.photo ? 'photo' : ty.bg || 'ink');
    const sec = h('section', 'scene rs bg-' + bg, null, stage); sec.id = 's' + s.i;
    const bgFn = buildBg(sec, s, bg); let underFn = null;
    if (s.under && TYPES[s.under.type]) {
      const u = Object.assign({ dur: s.dur, i: s.i }, s.under), ul = h('div', 'under', null, sec), lay = h('div', 'lay', null, ul), ub = h('div', 'body', null, lay);
      ub.style.marginTop = 0; ul.style.opacity = u.dim != null ? u.dim : .3; ul.style.filter = `blur(${u.blur != null ? u.blur : 5}px)`;
      underFn = TYPES[u.type].build(ub, u, TYPES[u.type].plan ? TYPES[u.type].plan(u, s.dur) : {}, {});
    }
    const lay = h('div', 'lay', null, sec);
    if (s.pad) lay.style.padding = s.pad;
    const ttl = h('div', 'ttl', null, lay), titleFn = (s.title || s.label) ? buildTitle(ttl, s) : null;
    const body = h('div', 'body', null, lay); if (!titleFn) { ttl.style.display = 'none'; body.style.marginTop = 0; }
    const vo = h('div', 'vo', null, lay), voFn = buildVO(vo, s);
    const tags = []; if (s.concept) tags.push(h('div', 'tag c', esc(typeof s.concept === 'string' ? s.concept : 'Concept'), sec));
    if (s.demo) tags.push(h('div', 'tag d', esc(typeof s.demo === 'string' ? s.demo : 'Demo data'), sec));
    const fn = ty.build(body, s, ty.plan ? ty.plan(s, s.dur) : {}, { sec, lay, ttl, vo });
    return { id: sec.id, a: s.start - TR[s.tin].pre, b: s.end + TR[s.tout].post,
      fn: t => { const lt = t - s.start; trStyle(sec, s, t); bgFn(lt, t); if (underFn) underFn(lt); fn(lt, t); if (titleFn) titleFn(lt); if (voFn) voFn(lt);
        tags.forEach(g => Z.tf(g, { o: Z.P(lt, .3, .7) * .95 })); } };
  }
  const END_ICON = { share: 'share', bookmark: 'bookmark', save: 'bookmark', comment: 'comment', dm: 'send', link: 'link', arrow: 'arrow', call: 'phone', whatsapp: 'whatsapp' };

  function loadSpec() {
    try { const x = new XMLHttpRequest(); x.open('GET', 'spec.json?' + Date.now(), false); x.send(); if ((x.status === 200 || x.status === 0) && x.responseText && x.responseText.trim()[0] === '{') return JSON.parse(x.responseText); } catch (e) { /* file:// without flags → inline copy */ }
    const el = document.getElementById('spec-inline'); return JSON.parse(el.textContent);
  }
  function run(spec) {
    Z = G.Z; spec = spec || loadSpec();
    validate(spec).forEach(e => console.warn('SPEC:', e));
    const tl = timeline(spec), stage = document.getElementById('stage');
    document.title = 'Zelexto reel · ' + (spec.date || '');
    const scenes = tl.scenes.map(s => buildScene(stage, s));
    const e = tl.end, sec = h('section', 'scene', null, stage); sec.id = 'send';
    const EC = Z.endCard(sec, { tag: e.tag, cta: e.cta, cats: e.cats, foot: e.foot, ctaTop: e.ctaTop });
    if (e.icon && END_ICON[e.icon]) { const sv = sec.querySelector('.ec-cta svg'); sv.innerHTML = ICO[END_ICON[e.icon]]; }
    scenes.push({ id: 'send', a: e.start, b: e.end + 1, fn: t => EC(t, e.start) });
    const covers = [...tl.scenes, e].filter((s, i) => i > 0 && (s.tin === 'wipe' || s.tin === 'circle'));
    Z.boot({ END: tl.END, scenes, after: t => covers.forEach(s => {
      const col = s === e ? BGCOL.ink : BGCOL[s.bg || (s.photo ? 'photo' : TYPES[s.type].bg || 'ink')];
      if (s.tin === 'wipe') Z.wipeT(t, s.start - .55, s.start, col); else Z.circleT(t, s.start - .5, s.start, col.startsWith('linear') ? '#5F4EDC' : col); }) });
    // one-time layout pass (needs fonts + visible sections) before the first frame
    const r0 = G.render; let laid = false;
    G.render = t => { if (!laid) { laid = true; const ss = [...stage.querySelectorAll('.scene')]; ss.forEach(x => x.style.display = 'block'); LAYOUT.forEach(f => f()); ss.forEach(x => x.style.display = 'none'); } r0(t); };
    G.ZR.timeline = tl;
  }

  const api = { TYPES, TR, timeline, cues, validate, kinetic, run, normalize };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else G.ZR = api;
})(typeof window !== 'undefined' ? window : globalThis);
