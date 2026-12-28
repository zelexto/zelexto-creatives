// Local wrapper around the shared reel engine for campaign reels that live outside reel-engine/reels/.
//   node build.js check|stills|build <reelDir> [times…]
// Writes ad.html/audio.js with absolute paths to the engine, then calls video-ad/lib/render.js.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const VAD = '/Users/akashkottil/Desktop/zelexto/zelexto-creatives/video-ad', ENG = VAD + '/reel-engine';
const ZR = require(ENG + '/engine.js');
const [, , cmd, dirArg, ...rest] = process.argv; const DIR = path.resolve(__dirname, dirArg);
const spec = JSON.parse(fs.readFileSync(path.join(DIR, 'spec.json'), 'utf8'));
const u = p => 'file://' + p;
fs.writeFileSync(path.join(DIR, 'ad.html'), `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Zelexto campaign reel</title>
<link rel="stylesheet" href="${u(VAD + '/assets/fonts/fonts.css')}"><link rel="stylesheet" href="${u(VAD + '/lib/core.css')}"><link rel="stylesheet" href="${u(ENG + '/engine.css')}">
</head><body><div id="stage"></div><script id="spec-inline" type="application/json">${JSON.stringify(spec).replace(/</g, '\\u003c')}</script>
<script src="${u(VAD + '/lib/core.js')}"></script><script src="${u(ENG + '/engine.js')}"></script><script>ZR.run();</script></body></html>`);
fs.writeFileSync(path.join(DIR, 'audio.js'), `require(${JSON.stringify(ENG + '/audio-from-spec.js')})(__dirname);\n`);
const errs = ZR.validate(spec), tl = ZR.timeline(spec);
console.log(`${path.basename(DIR)}: ${tl.END.toFixed(2)} s [${tl.scenes.map(s => s.type).join(' → ')} → endcard]`); errs.forEach(e => console.log('  ✗ ' + e));
if (cmd === 'check') process.exit(errs.length ? 1 : 0);
let args = rest;
if (cmd === 'stills' && !args.length) { const ts = [.5]; tl.scenes.forEach(s => [.4, .8].forEach(f => ts.push(+(s.start + s.dur * f).toFixed(2)))); ts.push(+(tl.end.start + 2.6).toFixed(2), +(tl.END - .3).toFixed(2)); args = ts.map(String); }
execFileSync('node', [VAD + '/lib/render.js', DIR, cmd, ...(cmd === 'build' ? [args[0] || '30'] : args)], { stdio: 'inherit', cwd: VAD });
