/* Zelexto video engine — deterministic, time-seekable animation helpers.
   A video defines scenes and calls Z.boot({END, scenes:[{id,a,b,fn}], after(t)}).
   render(t) is pure: same t → same frame (needed for frame-by-frame capture). */
(function () {
  const $ = s => document.querySelector(s);
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, x) => a + (b - a) * x;
  const E = {
    lin: t => t,
    out: t => 1 - Math.pow(1 - t, 4),                     // brand ease-out-quart
    expo: t => t >= 1 ? 1 : 1 - Math.pow(2, -10 * t),
    inOut: t => t < .5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2,
    in: t => t * t * t,
    back: t => { const c1 = 1.45, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2) }
  };
  const P = (t, a, b, e = E.out) => e(clamp((t - a) / (b - a)));
  function tf(el, { x = 0, y = 0, s = 1, r = 0, o = 1, blur = 0, rx = 0, ry = 0, sx = 1, sy = 1 } = {}) {
    if (!el) return;
    el.style.transform = `translate(${x}px,${y}px) rotateX(${rx}deg) rotateY(${ry}deg) rotate(${r}deg) scale(${s * sx},${s * sy})`;
    el.style.opacity = o;
    el.style.filter = blur > .15 ? `blur(${blur.toFixed(2)}px)` : 'none';
  }
  const show = (el, v) => { if (el) el.style.display = v ? 'block' : 'none' };
  const wordIn = (t, a, dur = .55, dist = 40) => { const k = P(t, a, a + dur); return { y: (1 - k) * dist, o: k, blur: (1 - k) * 14 } };
  const wordOut = (t, a, dur = .35, dist = -30) => { const k = P(t, a, a + dur, E.in); return { y: k * dist, o: 1 - k, blur: k * 14 } };
  // words: "Your site should *sell*" → *x* marks the single italic emphasis word; "|" forces a line break
  function words(el, txt) {
    el.innerHTML = txt.split(' ').map(w => w === '|' ? '<br>' :
      w.startsWith('*') ? `<span class="w it hl">${w.replace(/\*/g, '')}</span>` : `<span class="w">${w}</span>`).join(' ');
    return [...el.querySelectorAll('.w')];
  }
  // animate a word list in at a (stagger st) and out at b
  function animWords(ws, t, a, b = 1e9, st = .1, dist = 46) {
    ws.forEach((w, i) => { const p = wordIn(t, a + i * st, .6, dist), q = wordOut(t, b + i * .03, .32, -32);
      tf(w, { y: p.y + q.y, o: p.o * q.o, blur: p.blur + q.blur }) });
  }
  // typewriter: reveal n chars of text with caret
  function typeText(el, txt, t, a, cps = 28, caret = true) {
    const n = Math.max(0, Math.min(txt.length, Math.floor((t - a) * cps)));
    const blink = caret && (Math.floor(t * 2.2) % 2 === 0 || (n > 0 && n < txt.length));
    el.innerHTML = txt.slice(0, n).replace(/\n/g, '<br>') + (caret ? `<span style="opacity:${blink ? 1 : 0}">▍</span>` : '');
    return n >= txt.length;
  }
  // orbit rings (brand device)
  function rings(svg, cy = 2050, cx = 540) {
    let h = ''; for (let i = 0; i < 22; i++) h += `<circle cx="${cx}" cy="${cy}" r="0" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="2.4"/>`;
    h += `<circle class="ld" r="9" fill="#D4FF4F" style="filter:drop-shadow(0 0 10px #D4FF4F)"/>`;
    svg.setAttribute('viewBox', '0 0 1080 1920'); svg.innerHTML = h;
    return { cs: [...svg.querySelectorAll('circle:not(.ld)')], ld: svg.querySelector('.ld'), cy, cx };
  }
  function drawRings(R, t) {
    const step = 150, off = (t * 55) % step;
    R.cs.forEach((c, i) => { const r = 120 + i * step + off; c.setAttribute('r', r);
      c.setAttribute('stroke', `rgba(255,255,255,${(.2 * clamp(1 - r / 3000)).toFixed(3)})`) });
    const rr = 120 + 5 * step + off, a = -Math.PI / 2 - .55 + Math.sin(t * .35) * .5;
    R.ld.setAttribute('cx', R.cx + Math.cos(a) * rr); R.ld.setAttribute('cy', R.cy + Math.sin(a) * rr);
  }
  // global transitions (elements #xcircle / #xwipe are injected by boot)
  function circleT(t, a, b, color) { const c = $('#xcircle'); if (t > a && t < b) { const k = P(t, a, b, E.inOut), r = k * 1200;
    c.style.display = 'block'; c.style.background = color; c.style.width = c.style.height = 2 * r + 'px'; c.style.margin = `${-r}px 0 0 ${-r}px`; return true } return false }
  function wipeT(t, a, b, bg) { const w = $('#xwipe'); if (t > a && t < b) { w.style.display = 'block'; w.style.background = bg;
    w.style.transform = `rotate(-32deg) translateY(${lerp(3300, 0, P(t, a, b, E.inOut))}px)`; return true } return false }

  // brand end card: Z.endCard(sectionEl, {tag:'Build *boldly.*', cta:'Book a free consultation', cats:'Web · Apps · AI · SEO'})
  function endCard(sec, o) {
    sec.classList.add('ink');
    sec.innerHTML += `<div class="dots" style="opacity:.6"></div>
      <div class="glow ec-g1" style="width:1300px;height:900px;background:rgba(108,92,231,.55)"></div>
      <div class="glow ec-g2" style="width:700px;height:600px;background:rgba(74,61,201,.6)"></div>
      <div class="ec-logo">${[...'zelexto'].map(c => `<span class="w">${c}</span>`).join('')}<span class="w st">.studio</span></div>
      <div class="ec-cats">${o.cats || 'Web · Apps · AI · SEO'}</div>
      <div class="ec-tag"></div>
      <div class="cta ec-cta"><span>${o.cta || 'Book a free consultation'}</span><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></div>
      <div class="ec-foot"><i></i>${o.foot || 'zelexto.studio · Kochi'}</div>`;
    const tw = words(sec.querySelector('.ec-tag'), o.tag);
    const ctaTop = o.ctaTop || (o.tag.includes('|') ? 1290 : 1250); sec.querySelector('.ec-cta').style.top = ctaTop + 'px';
    sec.querySelector('.ec-foot').style.top = (ctaTop + 190) + 'px';
    const L = [...sec.querySelectorAll('.ec-logo .w')];
    return function (t, t0) {
      const lt = t - t0, g1 = sec.querySelector('.ec-g1'), g2 = sec.querySelector('.ec-g2');
      g1.style.left = (-110 + Math.sin(t * .35) * 80) + 'px'; g1.style.top = (1450 + Math.cos(t * .3) * 60) + 'px';
      g2.style.left = (560 + Math.cos(t * .45) * 90) + 'px'; g2.style.top = (1350 + Math.sin(t * .4) * 70) + 'px';
      g1.style.opacity = g2.style.opacity = P(lt, 0, 1.2) * .9;
      L.forEach((l, i) => { const q = P(lt, .1 + i * .06, .85 + i * .06); tf(l, { y: (1 - q) * 60, o: q, blur: (1 - q) * 18 }) });
      { const q = P(lt, .9, 1.5); tf(sec.querySelector('.ec-cats'), { o: q, y: (1 - q) * 20, blur: (1 - q) * 8 }) }
      animWords(tw, t, t0 + 1.25, 1e9, .12, 40);
      { const q = P(lt, 2.1, 2.75, E.back), c = sec.querySelector('.ec-cta'), br = lt > 3 ? 1 + Math.max(0, Math.sin((lt - 3) * 3)) * .025 : 1;
        tf(c, { x: -c.offsetWidth / 2, s: lerp(.7, 1, q) * br, o: clamp(q * 2), blur: (1 - clamp(q * 1.4)) * 10 }) }
      { const q = P(lt, 2.6, 3.2); tf(sec.querySelector('.ec-foot'), { o: q * .95, y: (1 - q) * 16 }) }
      tf(sec.querySelector('.ec-logo'), { s: 1 + P(lt, 0, 5, E.lin) * .03 });
    };
  }

  let gctx, gimg;
  function grain(seed) { let x = seed * 9301 + 49297; for (let i = 0; i < gimg.data.length; i += 4) { x = (x * 1103515245 + 12345) & 0x7fffffff;
    const v = (x >> 16) & 255; gimg.data[i] = gimg.data[i + 1] = gimg.data[i + 2] = v; gimg.data[i + 3] = 255 } gctx.putImageData(gimg, 0, 0) }

  function boot({ END, scenes, after }) {
    const st = $('#stage');
    st.insertAdjacentHTML('beforeend', '<div id="xwipe"></div><div id="xcircle"></div><canvas id="grain" width="540" height="960"></canvas><div id="vig"></div>');
    gctx = $('#grain').getContext('2d'); gimg = gctx.createImageData(540, 960);
    window.END = END;
    window.render = function (t) {
      $('#xcircle').style.display = 'none'; $('#xwipe').style.display = 'none';
      scenes.forEach((s, i) => { const el = $('#' + s.id), on = t >= s.a && t < s.b; show(el, on); el.style.zIndex = i + 1; if (on) s.fn(t, t - s.a) });
      if (after) after(t);
      grain(Math.floor(t * 24));
    };
    window.ready = Promise.all([document.fonts.ready, ...[...document.images].map(i => i.complete ? 1 : new Promise(r => { i.onload = i.onerror = r }))]);
    if (!navigator.webdriver) window.ready.then(() => { const q = new URLSearchParams(location.search);
      if (q.has('t')) render(+q.get('t')); else { const s0 = performance.now(); (function loop() { render(((performance.now() - s0) / 1000) % END); requestAnimationFrame(loop) })() } });
  }
  window.Z = { $, clamp, lerp, E, P, tf, show, wordIn, wordOut, words, animWords, typeText, rings, drawRings, circleT, wipeT, endCard, boot };
})();
