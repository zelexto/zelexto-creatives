// node lib/render.js <videoDir> stills 1.5 3 ...  → <dir>/out/stills/t-*.jpg (+ contact sheet <dir>/out/stills/_sheet.jpg)
// node lib/render.js <videoDir> frames [fps]      → <dir>/frames/%05d.jpg
// node lib/render.js <videoDir> build [fps]       → frames + audio + <dir>/out/<name>.mp4 + cover, cleans frames
const puppeteer = require('puppeteer-core');
const path = require('path'), fs = require('fs'), { execFileSync } = require('child_process');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const [, , dirArg, mode = 'stills', ...rest] = process.argv;
const DIR = path.resolve(dirArg), NAME = 'zelexto-' + path.basename(DIR);

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new',
    args: ['--allow-file-access-from-files', '--disable-web-security', '--font-render-hinting=none', '--force-color-profile=srgb'] });
  const page = await browser.newPage();
  page.on('pageerror', e => console.error('PAGE ERROR:', e.message));
  page.on('console', m => { if (m.type() === 'error') console.error('CONSOLE:', m.text()) });
  await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
  await page.goto('file://' + path.join(DIR, 'ad.html'), { waitUntil: 'networkidle0' });
  await page.evaluate(() => window.ready);
  await page.evaluate(() => new Promise(r => setTimeout(r, 300)));
  const END = await page.evaluate(() => window.END);
  const out = path.join(DIR, 'out'); fs.mkdirSync(out, { recursive: true });

  if (mode === 'stills') {
    const dir = path.join(out, 'stills'); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir);
    const files = [];
    for (const s of rest) { await page.evaluate(t => window.render(t), +s);
      const f = path.join(dir, `t-${String((+s).toFixed(2)).padStart(5, '0')}.jpg`); files.push(f);
      await page.screenshot({ path: f, type: 'jpeg', quality: 85 }); }
    await browser.close();
    const cols = Math.min(8, files.length), rows = Math.ceil(files.length / cols);
    const args = []; files.forEach(f => args.push('-i', f));
    const pads = files.map((_, i) => `[${i}]scale=270:480[v${i}]`).join(';');
    const blanks = cols * rows - files.length; let ins = files.map((_, i) => `[v${i}]`).join('');
    let extra = ''; for (let b = 0; b < blanks; b++) { extra += `;color=black:s=270x480:d=1[b${b}]`; ins += `[b${b}]`; }
    execFileSync('ffmpeg', ['-v', 'error', '-y', ...args, '-filter_complex', `${pads}${extra};${ins}xstack=inputs=${cols * rows}:layout=${layout(cols, rows)}`, '-frames:v', '1', path.join(dir, '_sheet.jpg')]);
    console.log('sheet:', path.join(dir, '_sheet.jpg'));
    return;
  }
  const fps = +(rest[0] || 60);
  const fdir = path.join(DIR, 'frames'); fs.rmSync(fdir, { recursive: true, force: true }); fs.mkdirSync(fdir);
  const N = Math.round(END * fps), t0 = Date.now();
  for (let f = 0; f < N; f++) {
    await page.evaluate(t => window.render(t), f / fps);
    await page.screenshot({ path: path.join(fdir, String(f).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: 94 });
    if (f % 300 === 0) console.log(`${path.basename(DIR)} frame ${f}/${N} ${((Date.now() - t0) / 1000) | 0}s`);
  }
  await browser.close();
  if (mode === 'build') {
    execFileSync('node', [path.join(DIR, 'audio.js')], { stdio: 'inherit' });
    const mp4 = path.join(out, NAME + '.mp4');
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(fps), '-i', path.join(fdir, '%05d.jpg'), '-i', path.join(out, 'soundtrack.wav'),
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-movflags', '+faststart', '-c:a', 'aac', '-b:a', '256k', '-shortest', mp4]);
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', mp4, '-vf', 'fps=2,scale=180:320,tile=12x' + Math.ceil(END * 2 / 12), '-frames:v', '1', path.join(out, '_review-sheet.jpg')]);
    fs.rmSync(fdir, { recursive: true, force: true });
    console.log('built', mp4);
  }
})().catch(e => { console.error(e); process.exit(1); });

function layout(c, r) { const a = []; for (let y = 0; y < r; y++) for (let x = 0; x < c; x++) a.push(`${x * 270}_${y * 480}`); return a.join('|'); }
