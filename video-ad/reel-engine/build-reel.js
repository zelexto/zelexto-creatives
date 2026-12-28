#!/usr/bin/env node
// Zelexto reel engine CLI. Run from anywhere:
//   node reel-engine/build-reel.js check <date|all>           validate spec(s) (types, params, 20–35 s length)
//   node reel-engine/build-reel.js init <date>                scaffold reels/<date>/ (ad.html, audio.js, draft spec.json from the content plan)
//   node reel-engine/build-reel.js sync <date|all>            rewrite thin ad.html/audio.js + inline spec copy
//   node reel-engine/build-reel.js stills <date> [t1 t2 …]    contact sheet → reels/<date>/out/stills/_sheet.jpg (default: 3 frames per scene + end card)
//   node reel-engine/build-reel.js build <date|all> [--fps 30] [--jobs 2] [--force] [--no-copy]
//        renders mp4 via lib/render.js, then copies to content-plan/assets/reels/<date>.mp4
//        (refuses dates whose content-plan reel has an existing hand-made asset unless --force)
const fs = require('fs'), path = require('path'), { spawn, execFileSync } = require('child_process');
const ENG = __dirname, VAD = path.dirname(ENG), ROOT = path.dirname(VAD);
const REELS = path.join(ENG, 'reels'), PLAN = path.join(ROOT, 'content-plan', 'days'), DEST = path.join(ROOT, 'content-plan', 'assets', 'reels');
const RENDER = path.join(VAD, 'lib', 'render.js');
const ZR = require('./engine.js');

const args = process.argv.slice(2), cmd = args[0], target = args[1];
const flag = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true); };
const FPS = +flag('fps', 30), JOBS = Math.min(2, +flag('jobs', 2)), FORCE = !!flag('force', false), COPY = !flag('no-copy', false);

const dates = t => t === 'all' ? fs.readdirSync(REELS).filter(d => /^\d{4}-\d\d-\d\d$/.test(d) && fs.existsSync(path.join(REELS, d, 'spec.json'))).sort() : [t];
const dirOf = d => d.includes('/') ? path.resolve(d) : path.join(REELS, d);   // a date, or a path to any reel dir at the same depth
const readSpec = d => JSON.parse(fs.readFileSync(path.join(dirOf(d), 'spec.json'), 'utf8'));
const plan = d => { const f = path.join(PLAN, d + '.json'); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null; };

const AD = spec => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Zelexto reel · ${spec.date}</title>
<!-- thin page: everything comes from spec.json (inline copy below is the fallback for plain file:// previews; refresh it with build-reel.js sync) -->
<link rel="stylesheet" href="../../../assets/fonts/fonts.css">
<link rel="stylesheet" href="../../../lib/core.css">
<link rel="stylesheet" href="../../engine.css">
</head>
<body>
<div id="stage"></div>
<script id="spec-inline" type="application/json">
${JSON.stringify(spec).replace(/</g, '\\u003c')}
</script>
<script src="../../../lib/core.js"></script>
<script src="../../engine.js"></script>
<script>ZR.run();</script>
</body>
</html>
`;
const AUDIO = `// Soundtrack generated from spec.json (cue times come from the engine's scene plans).
require('../../audio-from-spec.js')(__dirname);
`;
function sync(d) {
  const dir = dirOf(d), spec = readSpec(d);
  fs.writeFileSync(path.join(dir, 'ad.html'), AD(spec));
  fs.writeFileSync(path.join(dir, 'audio.js'), AUDIO);
}
function check(d) {
  const spec = readSpec(d), errs = ZR.validate(spec), tl = ZR.timeline(spec);
  console.log(`${d}: ${tl.END.toFixed(2)} s, ${tl.scenes.length} scenes [${tl.scenes.map(s => s.type).join(' → ')} → endcard]${errs.length ? '' : ' ✓'}`);
  errs.forEach(e => console.log('   ✗ ' + e));
  return errs.length === 0;
}
function run(cmdArgs) {
  return new Promise((res, rej) => { const p = spawn('node', cmdArgs, { cwd: VAD, stdio: 'inherit' }); p.on('exit', c => c === 0 ? res() : rej(new Error('exit ' + c))); });
}
async function build(d) {
  const pl = plan(d);
  if (pl && pl.reel && pl.reel.existing_asset && !FORCE) { console.log(`${d}: skipped (hand-made reel exists: ${pl.reel.existing_asset}; use --force)`); return; }
  if (!check(d)) throw new Error(d + ': spec invalid');
  sync(d);
  const t0 = Date.now(), dir = path.join(REELS, d);
  await run([RENDER, dir, 'build', String(FPS)]);
  const mp4 = path.join(dir, 'out', `zelexto-${d}.mp4`), secs = ((Date.now() - t0) / 1000).toFixed(0);
  if (COPY) { fs.mkdirSync(DEST, { recursive: true }); fs.copyFileSync(mp4, path.join(DEST, d + '.mp4')); }
  console.log(`${d}: built in ${secs}s → ${COPY ? path.join(DEST, d + '.mp4') : mp4}`);
}

(async () => {
  if (cmd === 'check') { const ok = dates(target).map(check).every(Boolean); process.exit(ok ? 0 : 1); }
  if (cmd === 'sync') { dates(target).forEach(sync); console.log('synced', dates(target).join(' ')); return; }
  if (cmd === 'init') {
    const dir = path.join(REELS, target); fs.mkdirSync(dir, { recursive: true });
    const sp = path.join(dir, 'spec.json');
    if (!fs.existsSync(sp)) {
      const pl = plan(target); if (!pl) throw new Error('no content plan for ' + target);
      const r = pl.reel, scenes = r.beats.slice(0, -1).map((b, i) => i === 0
        ? { type: 'hook', dur: 2.4, text: r.hook, _beat: b.visual }
        : { type: 'captions', dur: 5, title: b.text, lines: b.vo ? [b.vo] : [b.text], _beat: b.visual });
      const last = r.beats[r.beats.length - 1];
      fs.writeFileSync(sp, JSON.stringify({ date: target, pillar: pl.pillar, title: r.title, scenes, end: { tag: 'Build *boldly.*', cta: r.cta, icon: 'arrow', _beat: last.text } }, null, 2));
      console.log('draft spec written (replace the captions placeholders with real scene types; delete the _beat notes when done):', sp);
    }
    sync(target); return;
  }
  if (cmd === 'stills') {
    const d = target, dir = dirOf(d); sync(d); check(d);
    let ts = args.slice(2).filter(a => !a.startsWith('--')).map(Number);
    if (!ts.length) { const tl = ZR.timeline(readSpec(d)); ts = [.5];
      tl.scenes.forEach(s => [.35, .65, .95].forEach(f => ts.push(+(s.start + s.dur * f).toFixed(2)))); ts.push(+(tl.end.start + 1.4).toFixed(2), +(tl.END - .3).toFixed(2)); ts = [...new Set(ts)].sort((a, b) => a - b); }
    await run([RENDER, dir, 'stills', ...ts.map(String)]); return;
  }
  if (cmd === 'build') {
    const list = dates(target), queue = [...list], t0 = Date.now(), failed = [];
    const worker = async () => { while (queue.length) { const d = queue.shift(); try { await build(d); } catch (e) { console.error(d + ': FAILED', e.message); failed.push(d); } } };
    await Promise.all(Array.from({ length: Math.min(JOBS, list.length) }, worker));
    console.log(`done: ${list.length - failed.length}/${list.length} in ${((Date.now() - t0) / 1000).toFixed(0)}s${failed.length ? ' · failed: ' + failed.join(' ') : ''}`);
    process.exit(failed.length ? 1 : 0);
  }
  console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(1, 11).join('\n'));
})().catch(e => { console.error(e.message); process.exit(1); });
