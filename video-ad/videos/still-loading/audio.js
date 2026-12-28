// Soundtrack for "Still loading…" — cues match ad.html timeline.
const S = require('../../lib/synth.js');
S.init(28.5, 112);
const DROP = 6.9;
S.pad({ drop: DROP, quietFrom: 3.9, quietTo: 6.9, endFrom: 23.85 });
S.hum(0, 4.0, .035);                       // fluorescent hum of the old site
S.ticks(.3, 3.9, .07);                     // tension clock
S.error(.9, .14);                          // "Not secure"
S.pop(1.7, 300, .12);                      // progress stalls
S.error(1.98, .2); S.glitch(1.98, .25, .12); // layout shift
S.click(3.32, .35);                        // back button
S.glitch(3.45, .6, .28);
// statement
[4.2, 4.32, 4.44, 4.56, 4.68].forEach((t, i) => S.pluck(t, [57, 60, 64, 67, 69][i], .1));
S.riser(5.2, 6.9, .22);
S.impact(DROP, .85);
S.drums(DROP, 23.3, { clapFrom: 8.9, hats16From: 11.4, skip: [[17.2, 17.6]] });
// rebuild
S.whoosh(7.45, .7, .3);
for (let i = 0; i < 8; i++) S.pop(7.75 + i * .07, 600 + i * 60, .07);
S.whoosh(8.3, .6, .25);
S.keys(8.95, 10.95, 24, .06);
S.whoosh(11.0, .55, .3, false);
S.shimmer(11.5, .05);
[11.65, 11.77, 11.89].forEach((t, i) => S.pluck(t, [72, 76, 79][i], .1));
S.pop(12.45, 760, .15);
S.whoosh(12.9, 2.6, .12);                  // scroll
[13.0, 13.35, 13.7].forEach((t, i) => S.pop(t, 880 + i * 110, .18));
S.click(16.38, .3); S.pop(16.4, 1100, .12);
S.whoosh(17.25, 1.0, .35);                 // morph to phone
S.pluck(17.4, 76, .12);
S.whoosh(19.8, .7, .45);                   // violet wipe
S.impact(20.42, .5);
[21.2, 21.37, 21.54, 21.71, 21.88].forEach((t, i) => S.pop(t, 520 + i * 90, .2));
S.whoosh(23.3, .7, .4);
S.impact(23.9, .75); S.shimmer(24.0, .06);
S.pop(25.95, 980, .2); S.shimmer(26.0, .05);
S.write(__dirname);
