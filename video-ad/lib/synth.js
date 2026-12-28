// Zelexto sound kit — everything synthesized (no licensing). Usage in a video's audio.js:
//   const S = require('../../lib/synth.js'); S.init(28);
//   S.pad({ drop: 6.2, quietFrom: 21, quietTo: 25 }); S.drums(6.2, 24, { clapFrom: 8 });
//   S.whoosh(5.5,.8); S.pop(3.9,520); S.impact(6.2); ... ; S.write(__dirname);
const fs = require('fs'), path = require('path');
const SR = 48000; let DUR, N, L, R, seed = 7;
const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff) * 2 - 1;
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
const add = (i, l, r = l) => { if (i >= 0 && i < N) { L[i] += l; R[i] += r; } };
let BPM = 112; const beat = () => 60 / BPM;

exports.init = (dur, bpm = 112) => { DUR = dur; N = Math.floor(SR * dur); L = new Float32Array(N); R = new Float32Array(N); BPM = bpm; };
exports.beat = beat;

// chords: array of midi arrays, 2 bars each. drop: filter opens. quiet: duck range.
exports.pad = ({ chords = [[57, 60, 64, 71], [53, 57, 60, 67], [48, 52, 55, 62], [55, 59, 62, 69]], drop = 6, quietFrom = 1e9, quietTo = 1e9, endFrom = 1e9, gain = .035, dark = false } = {}) => {
  const bar = beat() * 4, ph = new Float64Array(24); let lpL = 0, lpR = 0;
  for (let i = 0; i < N; i++) {
    const t = i / SR, ch = chords[Math.floor(t / (bar * 2)) % chords.length]; let sl = 0, sr = 0;
    ch.forEach((m, k) => [-.09, 0, .11].forEach((dt, j) => { const x = k * 3 + j; ph[x] += mtof(m + dt) / SR; if (ph[x] > 1) ph[x] -= 1;
      const v = ph[x] * 2 - 1; if (j === 0) sl += v; else if (j === 2) sr += v; else { sl += v * .5; sr += v * .5; } }));
    const cut = (t < drop ? 450 + 450 * (t / drop) : t >= endFrom ? 2600 : 1500 + 500 * Math.sin(t * .8)) * (dark ? .7 : 1);
    const a = 1 - Math.exp(-2 * Math.PI * cut / SR); lpL += a * (sl - lpL); lpR += a * (sr - lpR);
    const env = Math.min(1, t / 1.5) * (t > DUR - 1 ? Math.max(0, DUR - t) : 1) * (t > quietFrom && t < quietTo ? .7 : 1);
    L[i] += lpL * gain * env; R[i] += lpR * gain * env;
  }
};
exports.kick = kick; function kick(t0, g = .9) { const s = Math.floor(t0 * SR); let ph = 0;
  for (let i = 0; i < SR * .45; i++) { const t = i / SR, f = 48 + 110 * Math.exp(-t * 28); ph += f / SR; add(s + i, Math.sin(2 * Math.PI * ph) * Math.exp(-t * 7) * g); } }
exports.hat = hat; function hat(t0, g = .12, d = 38) { const s = Math.floor(t0 * SR); let hp = 0, prev = 0;
  for (let i = 0; i < SR * .12; i++) { const n = rnd(); hp = .92 * (hp + n - prev); prev = n; const v = hp * Math.exp(-i / SR * d) * g; add(s + i, v * .8, v); } }
exports.clap = clap; function clap(t0, g = .22) { const s = Math.floor(t0 * SR); let bp = 0;
  for (let i = 0; i < SR * .25; i++) { const t = i / SR, n = rnd(); bp += .35 * (n - bp); add(s + i, (n - bp) * (Math.exp(-t * 18) + (t < .02 ? .6 : 0)) * g); } }
exports.tick = tick; function tick(t0, g = .08, f = 2400) { const s = Math.floor(t0 * SR); for (let i = 0; i < SR * .03; i++) add(s + i, Math.sin(2 * Math.PI * f * i / SR) * Math.exp(-i / SR * 160) * g); }
// drums from a→b; skip: [[a,b],...] ranges without kick
exports.drums = (a, b, { clapFrom = a + 2, skip = [], hats16From = a + 2 } = {}) => {
  for (let k = 0; ; k++) { const t = a + k * beat(); if (t > b) break;
    if (!skip.some(([x, y]) => t >= x && t < y)) kick(t, k % 4 === 0 ? 1 : .8);
    if (k % 2 === 1 && t > clapFrom) clap(t); hat(t + beat() / 2, .1);
    if (t > hats16From) { hat(t + beat() / 4, .045, 60); hat(t + 3 * beat() / 4, .045, 60); } }
};
exports.ticks = (a, b, g = .06) => { for (let t = a; t < b; t += beat() / 2) tick(t, g); };
exports.whoosh = (t0, dur = .7, g = .35, up = true) => { const s = Math.floor(t0 * SR), n = Math.floor(dur * SR); let lp = 0, lp2 = 0;
  for (let i = 0; i < n; i++) { const x = i / n, env = Math.sin(Math.PI * Math.pow(x, up ? 1.4 : .7)), cut = 300 + 5000 * (up ? x : 1 - x);
    const a = 1 - Math.exp(-2 * Math.PI * cut / SR); lp += a * (rnd() - lp); lp2 += a * (lp - lp2); const pan = Math.sin(x * Math.PI * 2) * .5;
    add(s + i, lp2 * env * g * (1 - pan), lp2 * env * g * (1 + pan)); } };
exports.pop = (t0, f = 880, g = .2) => { const s = Math.floor(t0 * SR); let ph = 0;
  for (let i = 0; i < SR * .18; i++) { const t = i / SR; ph += f * (1 + 1.2 * Math.exp(-t * 60)) / SR; add(s + i, Math.sin(2 * Math.PI * ph) * Math.exp(-t * 22) * g); } };
exports.pluck = pluck; function pluck(t0, m, g = .16) { const s = Math.floor(t0 * SR), f = mtof(m);
  for (let i = 0; i < SR * .9; i++) { const t = i / SR, v = (Math.sin(2 * Math.PI * f * t) + .35 * Math.sin(4 * Math.PI * f * t) + .12 * Math.sin(6 * Math.PI * f * t)) * Math.exp(-t * 5) * g; add(s + i, v * .9, v); } }
exports.riser = (t0, t1, g = .2) => { const s = Math.floor(t0 * SR), n = Math.floor((t1 - t0) * SR); let ph = 0, lp = 0;
  for (let i = 0; i < n; i++) { const x = i / n; ph += (200 + 1400 * x * x) / SR; const a = 1 - Math.exp(-2 * Math.PI * (400 + 7000 * x) / SR); lp += a * (rnd() - lp);
    add(s + i, (Math.sin(2 * Math.PI * ph) * .25 + lp) * x * x * g); } };
exports.impact = (t0, g = .75) => { kick(t0, g * 1.2); const s = Math.floor(t0 * SR); let lp = 0;
  for (let i = 0; i < SR * 2.5; i++) { const t = i / SR, a = 1 - Math.exp(-2 * Math.PI * 900 / SR); lp += a * (rnd() - lp); add(s + i, lp * Math.exp(-t * 2.2) * g * .5); } };
exports.shimmer = (t0, g = .06) => [81, 84, 88, 91, 93].forEach((m, k) => pluck(t0 + k * .07, m, g));
// UI sounds
exports.click = (t0, g = .25) => { const s = Math.floor(t0 * SR); for (let i = 0; i < SR * .02; i++) add(s + i, rnd() * Math.exp(-i / SR * 400) * g); };
exports.keys = (a, b, cps = 22, g = .05) => { for (let t = a; t < b; t += 1 / cps * (0.7 + 0.6 * Math.abs(rnd()))) exports.click(t, g * (0.6 + .4 * Math.abs(rnd()))); };
exports.notif = (t0, g = .16) => { pluck(t0, 88, g); pluck(t0 + .09, 93, g * .9); };
exports.glitch = (t0, dur = .4, g = .25) => { const s = Math.floor(t0 * SR), n = Math.floor(dur * SR); let hold = 0;
  for (let i = 0; i < n; i++) { if (i % 900 === 0) hold = rnd(); const sq = Math.sign(Math.sin(2 * Math.PI * (120 + 400 * Math.abs(hold)) * i / SR)); add(s + i, (sq * .4 + rnd() * .6) * g * (Math.abs(hold) > .3 ? 1 : .2)); } };
exports.error = (t0, g = .18) => { const s = Math.floor(t0 * SR); for (let i = 0; i < SR * .35; i++) { const t = i / SR; add(s + i, (Math.sign(Math.sin(2 * Math.PI * 180 * t)) * .5) * Math.exp(-t * 7) * g * (t < .14 || t > .18 ? 1 : 0)); } };
exports.hum = (a, b, g = .03) => { const s = Math.floor(a * SR), n = Math.floor((b - a) * SR); for (let i = 0; i < n; i++) { const t = i / SR, e = Math.min(1, t * 2, (b - a - t) * 2); add(s + i, (Math.sin(2 * Math.PI * 55 * t) + .5 * Math.sin(2 * Math.PI * 110.3 * t)) * g * e); } };

exports.write = (dir) => {
  let peak = 0; for (let i = 0; i < N; i++) { const f = i / SR > DUR - .8 ? Math.max(0, (DUR - i / SR) / .8) : 1;
    L[i] = Math.tanh(L[i] * 1.1) * f; R[i] = Math.tanh(R[i] * 1.1) * f; peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i])); }
  const norm = .89 / peak, buf = Buffer.alloc(44 + N * 4);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
  for (let i = 0; i < N; i++) { buf.writeInt16LE(Math.round(L[i] * norm * 32767), 44 + i * 4); buf.writeInt16LE(Math.round(R[i] * norm * 32767), 46 + i * 4); }
  fs.mkdirSync(path.join(dir, 'out'), { recursive: true }); fs.writeFileSync(path.join(dir, 'out', 'soundtrack.wav'), buf);
  console.log('wrote', path.join(dir, 'out', 'soundtrack.wav'));
};
