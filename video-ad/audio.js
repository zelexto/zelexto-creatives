// Original soundtrack + SFX synthesized from scratch, synced to ad.html's timeline.
// node audio.js → out/soundtrack.wav (48 kHz stereo)
const fs = require('fs'), path = require('path');
const SR = 48000, DUR = 30.0, N = Math.floor(SR * DUR);
const L = new Float32Array(N), R = new Float32Array(N);
const BPM = 112, BEAT = 60 / BPM, DROP = 6.22;
let seed = 7; const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff) * 2 - 1;
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
const add = (i, l, r = l) => { if (i >= 0 && i < N) { L[i] += l; R[i] += r; } };

// ---------- pad: detuned saws → one-pole LPF, chord per 2 bars ----------
const chords = [[57, 60, 64, 71], [53, 57, 60, 67], [48, 52, 55, 62], [55, 59, 62, 69]]; // Am9 Fmaj9 Cadd9 G6
{
  const bar = BEAT * 4, ph = new Float64Array(16); let lpL = 0, lpR = 0;
  for (let i = 0; i < N; i++) {
    const t = i / SR, ci = Math.floor(t / (bar * 2)) % 4, ch = chords[ci];
    let sl = 0, sr = 0;
    ch.forEach((m, k) => [-0.09, 0, 0.11].forEach((dt, j) => {
      const idx = k * 3 + j; ph[idx] += mtof(m + dt) / SR; if (ph[idx] > 1) ph[idx] -= 1;
      const v = (ph[idx] * 2 - 1); if (j === 0) sl += v; else if (j === 2) sr += v; else { sl += v * .5; sr += v * .5; }
    }));
    // filter opens after the drop and on the end card
    const cut = t < DROP ? 500 + 500 * (t / DROP) : t < 25.4 ? 1500 + 500 * Math.sin(t * .8) : 2600;
    const a = 1 - Math.exp(-2 * Math.PI * cut / SR);
    lpL += a * (sl - lpL); lpR += a * (sr - lpR);
    const env = Math.min(1, t / 1.5) * (t > 29 ? Math.max(0, (30 - t)) : 1);
    const duck = t > 21.4 && t < 25.4 ? .75 : 1;
    L[i] += lpL * .035 * env * duck; R[i] += lpR * .035 * env * duck;
  }
}

// ---------- drums (after drop) ----------
function kick(t0, g = .9) { const s = Math.floor(t0 * SR); let ph = 0;
  for (let i = 0; i < SR * .45; i++) { const t = i / SR, f = 48 + 110 * Math.exp(-t * 28); ph += f / SR;
    const v = Math.sin(2 * Math.PI * ph) * Math.exp(-t * 7) * g; add(s + i, v); } }
function hat(t0, g = .12, d = 38) { const s = Math.floor(t0 * SR); let hp = 0, prev = 0;
  for (let i = 0; i < SR * .12; i++) { const n = rnd(); hp = .92 * (hp + n - prev); prev = n; const v = hp * Math.exp(-i / SR * d) * g; add(s + i, v * .8, v); } }
function clap(t0, g = .22) { const s = Math.floor(t0 * SR); let bp = 0;
  for (let i = 0; i < SR * .25; i++) { const t = i / SR, n = rnd(); bp += .35 * (n - bp);
    const e = (Math.exp(-t * 18) + (t < .02 ? .6 : 0)); add(s + i, (n - bp) * e * g); } }
function tick(t0, g = .08) { const s = Math.floor(t0 * SR); for (let i = 0; i < SR * .03; i++) { const v = Math.sin(2 * Math.PI * 2400 * i / SR) * Math.exp(-i / SR * 160) * g; add(s + i, v); } }

for (let t = .5; t < DROP - .2; t += BEAT / 2) tick(t, t < 3.5 ? .05 : .08);               // clock-tick tension
for (let b = 0; ; b++) { const t = DROP + b * BEAT; if (t > 25.2) break;
  const sect = t > 21.4 && t < 22.1; if (!sect) kick(t, b % 4 === 0 ? 1 : .8);
  if (b % 2 === 1 && t > 8.7) clap(t); hat(t + BEAT / 2, .1); if (t > 8.7) hat(t + BEAT / 4, .045, 60), hat(t + 3 * BEAT / 4, .045, 60); }

// ---------- SFX ----------
function whoosh(t0, dur, g = .35, up = true) { const s = Math.floor(t0 * SR), n = Math.floor(dur * SR); let lp = 0, lp2 = 0;
  for (let i = 0; i < n; i++) { const x = i / n, env = Math.sin(Math.PI * Math.pow(x, up ? 1.4 : .7)), cut = 300 + 5000 * (up ? x : 1 - x);
    const a = 1 - Math.exp(-2 * Math.PI * cut / SR); lp += a * (rnd() - lp); lp2 += a * (lp - lp2);
    const pan = Math.sin(x * Math.PI * 2) * .5; add(s + i, lp2 * env * g * (1 - pan), lp2 * env * g * (1 + pan)); } }
function pop(t0, f = 880, g = .25) { const s = Math.floor(t0 * SR); let ph = 0;
  for (let i = 0; i < SR * .18; i++) { const t = i / SR, ff = f * (1 + 1.2 * Math.exp(-t * 60)); ph += ff / SR;
    add(s + i, Math.sin(2 * Math.PI * ph) * Math.exp(-t * 22) * g); } }
function pluck(t0, m, g = .18) { const s = Math.floor(t0 * SR), f = mtof(m);
  for (let i = 0; i < SR * .9; i++) { const t = i / SR, v = (Math.sin(2 * Math.PI * f * t) + .35 * Math.sin(4 * Math.PI * f * t) + .12 * Math.sin(6 * Math.PI * f * t)) * Math.exp(-t * 5) * g;
    add(s + i, v * .9, v); } }
function riser(t0, t1, g = .18) { const s = Math.floor(t0 * SR), n = Math.floor((t1 - t0) * SR); let ph = 0, lp = 0;
  for (let i = 0; i < n; i++) { const x = i / n; ph += (200 + 1400 * x * x) / SR; const a = 1 - Math.exp(-2 * Math.PI * (400 + 7000 * x) / SR); lp += a * (rnd() - lp);
    add(s + i, (Math.sin(2 * Math.PI * ph) * .25 + lp) * x * x * g); } }
function impact(t0, g = .7) { kick(t0, g * 1.2); const s = Math.floor(t0 * SR); let lp = 0;
  for (let i = 0; i < SR * 2.5; i++) { const t = i / SR, a = 1 - Math.exp(-2 * Math.PI * 900 / SR); lp += a * (rnd() - lp); add(s + i, lp * Math.exp(-t * 2.2) * g * .5); } }
function shimmer(t0, g = .07) { [81, 84, 88, 91, 93].forEach((m, k) => pluck(t0 + k * .07, m, g)); }

// hook: soft blips per word
[.25, .38, .51, .64].forEach((t, i) => pop(t, 660 + i * 40, .06));
pop(2.35, 520, .07); pop(2.85, 330, .12);
[3.95, 4.4, 4.85, 5.3].forEach((t, i) => pop(t, 520 + i * 70, .22));                    // chips
riser(4.2, 6.2, .22); whoosh(5.5, .8, .5);                                              // wipe
impact(DROP, .8);
[6.3, 6.85, 7.38, 7.9].forEach((t, i) => pluck(t, [69, 72, 76, 81][i], .14));           // That's where we come in
[8.75, 11.45, 13.85, 16.35, 18.95].forEach(t => whoosh(t - .2, .6, .32));               // service changes
[9.73, 10.21, 10.69, 11.17].forEach(t => whoosh(t, .35, .12));                            // coverflow slides
[15.0, 15.1, 15.2, 15.3].forEach((t, i) => pop(t, 900 + i * 120, .1));                    // swatches
[19.1, 19.7, 19.8, 20.4].forEach((t, i) => pop(t, 700 + i * 90, .14));                    // flow nodes
pop(21.15, 1320, .18); whoosh(21.35, .8, .4);                                            // → canvas
[22.25, 23.15, 24.05].forEach((t, i) => pluck(t, [72, 76, 79][i], .16));                  // More ___
whoosh(24.75, .8, .4); impact(25.42, .75); shimmer(25.5, .06);                          // end card
pop(27.5, 980, .2); shimmer(27.55, .05);                                                // CTA

// ---------- master: soft clip + fade, write WAV ----------
let peak = 0; for (let i = 0; i < N; i++) { const f = i / SR > 29.2 ? Math.max(0, (30 - i / SR) / .8) : 1;
  L[i] = Math.tanh(L[i] * 1.1) * f; R[i] = Math.tanh(R[i] * 1.1) * f; peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i])); }
const norm = .89 / peak, buf = Buffer.alloc(44 + N * 4);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) { buf.writeInt16LE(Math.round(L[i] * norm * 32767), 44 + i * 4); buf.writeInt16LE(Math.round(R[i] * norm * 32767), 46 + i * 4); }
fs.mkdirSync(path.join(__dirname, 'out'), { recursive: true });
fs.writeFileSync(path.join(__dirname, 'out', 'soundtrack.wav'), buf);
console.log('wrote out/soundtrack.wav  peak', peak.toFixed(2));
