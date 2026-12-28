// Soundtrack for "Idea → App" — cues mirror ad.html timings.
const S = require('../../lib/synth.js');
S.init(28.6, 112);
const DROP = 5.55, R1 = 14.42, R2 = 15.68;
S.pad({ drop: DROP, endFrom: 24.2, quietFrom: 20.3, quietTo: 24.2 });
S.hum(0, 5.4, .025);
// hook: typing in the notes app
S.keys(.55, 1.05, 18, .05); S.keys(1.15, 2.75, 24, .05);
[3.55, 3.71, 3.87].forEach((t, i) => S.pluck(t, [64, 67, 71][i], .14));   // Few ship it.
S.riser(3.7, DROP, .22); S.whoosh(4.85, .75, .5); S.impact(DROP, .8);
S.drums(DROP, 23.9, { clapFrom: 9, hats16From: 12.5, skip: [[20.3, 21]] });
// sketch: pencil strokes
[5.85, 6.6, 6.8, 7.2, 7.4, 7.6, 7.95, 8.25, 8.35].forEach(t => S.whoosh(t, .35, .07, false));
// design
S.whoosh(8.85, .5, .25); [10.4, 10.52, 10.64, 10.76].forEach((t, i) => S.pop(t, 700 + i * 110, .12));
S.click(10.05, .3); S.click(10.95, .3); S.pop(11.0, 1100, .12);
// build: code + hot reloads
S.whoosh(12.35, .6, .3); S.pop(12.9, 500, .15);
S.keys(13.05, 15.9, 26, .045);
[R1, R2].forEach(t => { S.pop(t, 1320, .16); S.pluck(t + .05, 84, .08); });
// launch
S.whoosh(16.35, .8, .38);
S.notif(17.4, .16); S.notif(18.15, .14); S.pop(18.75, 980, .16);
// capabilities
S.whoosh(20.3, .7, .4); [21.75, 21.87, 21.99, 22.11, 22.23].forEach((t, i) => S.pop(t, 600 + i * 90, .12));
// end card
S.impact(24.2, .7); S.shimmer(24.3, .06); S.pop(26.35, 980, .2); S.shimmer(26.4, .05);
S.write(__dirname);
