// Soundtrack from spec.json — every cue is timed from the same plan() functions the visuals use (engine.js).
// Usage (from a reel's audio.js):  require('../../audio-from-spec.js')(__dirname);
// Writes <dir>/out/soundtrack.wav via lib/synth.js. Chords, key, bpm and groove are seeded by spec.date.
const fs = require('fs'), path = require('path');
const S = require('../lib/synth.js');
const ZR = require('./engine.js');

// seeded RNG (mulberry32) from the date string
function rng(str) { let h = 1779033703 ^ str.length; for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
  let a = h >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// progressions (midi voicings, 2 bars each) — moods pick from different pools
const PROGS = {
  bright: [[[57, 60, 64, 71], [53, 57, 60, 67], [48, 52, 55, 62], [55, 59, 62, 69]],   // Am9 F C G
           [[48, 52, 55, 62], [55, 59, 62, 66], [57, 60, 64, 67], [53, 57, 60, 64]],   // C G Am F
           [[50, 53, 57, 64], [55, 59, 62, 65], [48, 52, 55, 59], [53, 57, 60, 64]],   // Dm9 G7 Cmaj7 Fmaj7
           [[52, 55, 59, 62], [48, 52, 55, 59], [53, 57, 60, 64], [55, 59, 62, 66]]],  // Em7 Cmaj7 Fmaj7 G
  dark:   [[[57, 60, 64, 67], [53, 57, 60, 64], [55, 58, 62, 65], [52, 55, 59, 62]],
           [[50, 53, 57, 60], [46, 50, 53, 57], [48, 51, 55, 58], [45, 48, 52, 55]],
           [[52, 55, 59, 62], [48, 52, 55, 59], [50, 53, 57, 60], [47, 50, 54, 57]]],
  comic:  [[[48, 52, 55, 60], [53, 57, 60, 65], [55, 59, 62, 67], [48, 52, 55, 60]],
           [[50, 54, 57, 62], [55, 59, 62, 67], [52, 56, 59, 64], [57, 61, 64, 69]],
           [[53, 57, 60, 65], [55, 59, 62, 67], [52, 55, 59, 64], [57, 60, 64, 69]]]
};
const MOOD_BY_PILLAR = { FUN: 'comic', MYTH: 'dark', PULSE: 'dark', AI: 'bright', SEO: 'bright', BUILD: 'bright', STUDIO: 'bright', FESTIVE: 'comic', OFFER: 'bright' };

module.exports = function audioFromSpec(dir) {
  const spec = JSON.parse(fs.readFileSync(path.join(dir, 'spec.json'), 'utf8'));
  const { tl, cues } = ZR.cues(spec);
  const R = rng(spec.date || 'zelexto'), au = spec.audio || {};
  const mood = au.mood || MOOD_BY_PILLAR[spec.pillar] || 'bright';
  const bpm = au.bpm || Math.round((mood === 'dark' ? 96 : mood === 'comic' ? 104 : 108) + R() * 16);
  const pool = PROGS[mood], prog = pool[Math.floor(R() * pool.length)], tr = Math.floor(R() * 5) - 2;
  const chords = prog.map(c => c.map(m => m + tr));
  const END = tl.END, endStart = tl.end.start, sc = tl.scenes;
  const drop = au.drop != null ? au.drop : (sc[1] ? sc[1].start : 2);
  S.init(END, bpm);
  const b = S.beat();

  // bed
  S.pad({ chords, drop, endFrom: endStart, dark: mood === 'dark', gain: mood === 'comic' ? .03 : .035, quietFrom: au.quietFrom, quietTo: au.quietTo });
  S.hum(0, Math.min(drop, 4), .02);
  if (mood !== 'comic') S.ticks(.15, drop - .2, .05);
  const quiet = (au.quiet || []).concat(cues.filter(c => c.k === 'stamp').map(c => [c.t - .5, c.t + .02]));
  S.drums(drop, endStart - .45, { clapFrom: drop + b * (mood === 'comic' ? 2 : 4), hats16From: drop + (sc[2] ? sc[2].start - drop : 4), skip: quiet });
  if (mood === 'comic') { // walking bass plucks for the light comic loop
    const root = chords.map(c => c[0] - 12);
    for (let t = drop, k = 0; t < endStart - .5; t += b, k++) { const ch = root[Math.floor((t / (b * 8))) % root.length]; S.pluck(t, ch + [0, 7, 12, 7][k % 4], .07); }
  }
  // hook accent
  S.impact(drop, .55);

  // cue dispatcher
  cues.forEach(c => {
    const g = c.g;
    switch (c.k) {
      case 'tr': if (c.end) break;
        if (c.tr === 'wipe' || c.tr === 'circle') S.whoosh(c.t - .55, .65, .36);
        else if (c.tr === 'cut') S.click(c.t, .2);
        else S.whoosh(c.t - .32, .5, c.tr === 'whip' ? .42 : .3);
        break;
      case 'pop': S.pop(c.t, c.f || 880, g || .16); break;
      case 'click': S.click(c.t, g || .28); break;
      case 'keys': S.keys(c.t, c.t + (c.d || .5), 22, g || .045); break;
      case 'notif': S.notif(c.t, g || .14); break;
      case 'tick': S.tick(c.t, g || .06, c.f || 2400); break;
      case 'pluck': S.pluck(c.t, c.m || chords[0][3] + 12, g || .12); break;
      case 'whoosh': S.whoosh(c.t, c.d || .5, g || .2, c.up !== false); break;
      case 'impact': S.impact(c.t, g || .6); break;
      case 'hit': S.impact(c.t, (g || .4) + .2); break;
      case 'stamp': S.impact(c.t, .75); S.click(c.t, .45); S.glitch(c.t, .08, .14); break;
      case 'snap': S.pop(c.t, 1180, .18); S.shimmer(c.t + .04, .05); break;
      case 'chime': S.pop(c.t, 1320, .16); S.shimmer(c.t + .02, .07); break;
      case 'shimmer': S.shimmer(c.t, g || .05); break;
      case 'marker': S.whoosh(c.t, .3, .1); S.whoosh(c.t + .28, .3, .09, false); break;
      case 'glitch': S.glitch(c.t, c.d || .4, g || .26); S.error(c.t + .05, .12); break;
      case 'error': S.error(c.t, g || .15); break;
      case 'scratch': S.whoosh(c.t, .14, .5, true); S.whoosh(c.t + .13, .22, .45, false); S.glitch(c.t + .05, .12, .12); break;
      case 'riser': S.riser(c.t, c.t + (c.d || 1.5), g || .2); break;
      case 'notifs': S.notif(c.t, g || .14); break;
    }
  });

  // into the end card
  S.riser(Math.max(0, endStart - 2), endStart, .2);
  S.whoosh(endStart - .55, .65, .4); S.impact(endStart + .02, .75); S.shimmer(endStart + .1, .06);
  S.pop(endStart + 2.1, 980, .2); S.shimmer(endStart + 2.15, .05);       // CTA lands (Z.endCard timing)
  S.write(dir);
  console.log(`audio: ${spec.date} mood=${mood} bpm=${bpm} transpose=${tr} cues=${cues.length}`);
};
