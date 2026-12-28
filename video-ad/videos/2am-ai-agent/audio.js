// Soundtrack for "2:13 AM" — cue times match ad.html
const S = require('../../lib/synth.js');
S.init(28.5, 112);
S.pad({ drop: 7.33, quietFrom: 16.9, quietTo: 20.7, endFrom: 24.27, dark: true });
S.hum(0, 7.2, .025);
S.ticks(.3, 6.6, .07);                                   // clock ticks in the dark
S.notif(1.45, .14); S.notif(3.15, .12); S.notif(3.6, .12); // enquiries arriving
S.pop(3.88, 420, .14);                                   // minute flip
S.pluck(4.6, 57, .14); S.pluck(5.75, 60, .12);           // "You're asleep" / "Most replies…"
S.riser(5.3, 7.3, .22); S.whoosh(6.65, .75, .45); S.impact(7.33, .8);
[7.5, 7.83, 8.16].forEach((t, i) => S.pluck(t, [69, 72, 76][i], .13));
S.whoosh(9.25, .65, .35);
S.drums(7.33, 16.2, { clapFrom: 9.8, hats16From: 10 });
// chat
[10.2, 12.3].forEach(t => S.pop(t, 760, .16));             // customer bubbles
[11.15, 13.15].forEach(t => S.pop(t, 1040, .18));          // AI bubbles
S.keys(10.55, 11.1, 20, .035); S.keys(12.65, 13.1, 20, .035);
S.pop(13.5, 880, .12); S.click(14.15, .3); S.notif(14.7, .16); S.shimmer(14.75, .05);
[11.15, 12.65, 14.35, 14.95].forEach(t => S.pop(t + .05, 1500, .06)); // flow node ticks
S.whoosh(16.3, .7, .38);
// morning
S.notif(17.45, .12); S.notif(17.85, .12); S.notif(18.25, .14);
S.drums(17.0, 23.6, { clapFrom: 18.5, hats16From: 20.8, skip: [[20.1, 20.8]] });
S.whoosh(20.1, .75, .42); S.impact(20.78, .5);
[21.55, 21.85, 22.15, 22.45].forEach((t, i) => S.pop(t, 520 + i * 90, .2));
S.whoosh(23.7, .7, .4); S.impact(24.3, .75); S.shimmer(24.4, .06);
S.pop(26.4, 980, .2); S.shimmer(26.45, .05);
S.write(__dirname);
