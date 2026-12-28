// Soundtrack for "Websites that move" — synced to ad.html timeline
const S = require('../../lib/synth.js'); S.init(27.5, 118);
const DROP = 3.65, b = S.beat();
S.pad({ drop: DROP, quietFrom: 18.9, quietTo: 22.6, endFrom: 22.6 });
S.ticks(.2, 2.3, .04);                                   // sleepy brochure tick
S.hum(.1, 2.4, .02);
S.glitch(2.35, .42, .3); S.error(2.4, .12);
S.riser(2.6, 3.62, .2); S.pluck(2.66, 69, .12); S.pluck(2.9, 76, .12);
S.impact(DROP, .8);
S.drums(DROP, 22.4, { clapFrom: DROP + b * 2, hats16From: 6.6, skip: [[18.6, 19.1]] });
[3.6, 6.6, 9.6, 12.6, 15.6].forEach(t => S.whoosh(t - .1, .6, .38));   // card fly-ins
S.whoosh(18.4, .7, .45); S.impact(19.0, .6);                           // wipe → montage
[19.0, 19.08, 19.16, 19.24, 19.32].forEach((t, i) => S.pop(t + .1, 600 + i * 90, .12));
S.whoosh(22.05, .7, .4); S.impact(22.62, .75); S.shimmer(22.7, .06);  // end card
// cursor clicks + UI
S.click(3.65 + 2.65, .3); S.click(6.65 + 2.6, .3); S.click(9.65 + 2.55, .3); S.click(12.65 + 2.3, .3); S.click(15.65 + 1.7, .3);
[0, 1, 2, 3, 4].forEach(i => S.pop(6.65 + .55 + i * .45, 900 + i * 60, .05));  // hover rows
[0, 1, 2, 3].forEach(i => S.whoosh(9.65 + .35 + i * .55, .35, .12));            // panels fold
[0, 1, 2, 3, 4, 5, 6].forEach(i => S.tick(12.65 + .08 + i * .07, .05, 1800));   // letters stagger
S.notif(15.65 + 2.4, .12);                                                     // toast
S.pop(25.0, 980, .18); S.shimmer(25.05, .05);                                  // CTA
S.write(__dirname);
