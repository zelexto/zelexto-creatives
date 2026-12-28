#!/usr/bin/env node
/* Zelexto social renderer: posts + carousels -> JPG (2160x2700, q92) + ffmpeg contact sheets.
   Usage:
     node render-social.js                 # everything
     node render-social.js 2026-12-11      # one date (post + carousel)
     node render-social.js --posts         # only posts (all dates)
     node render-social.js 2027-01-03 --carousels
     node render-social.js --no-sheets     # skip contact sheets
*/
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const puppeteer = require(path.join(__dirname, '../../video-ad/node_modules/puppeteer-core'));

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const ROOT = path.join(__dirname, '..');
const DAYS = path.join(ROOT, 'days');
const OUT = path.join(ROOT, 'assets');
const SETTLE = 350;

const args = process.argv.slice(2);
const onlyDate = args.find(a => /^\d{4}-\d{2}-\d{2}$/.test(a));
const doPosts = !args.includes('--carousels');
const doCars = !args.includes('--posts');
const doSheets = !args.includes('--no-sheets');

const dates = fs.readdirSync(DAYS).filter(f => f.endsWith('.json')).map(f => f.slice(0, 10)).sort()
  .filter(d => !onlyDate || d === onlyDate);
if (!dates.length) { console.error('No matching dates'); process.exit(1); }
const day = d => JSON.parse(fs.readFileSync(path.join(DAYS, d + '.json'), 'utf8'));
const specs = JSON.parse(fs.readFileSync(path.join(__dirname, 'post-specs.json'), 'utf8'));
const carSpecsPath = path.join(__dirname, 'carousel-specs.json');
const carSpecs = fs.existsSync(carSpecsPath) ? JSON.parse(fs.readFileSync(carSpecsPath, 'utf8')) : {};

async function preparePage(browser, file) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1080, height: 1350, deviceScaleFactor: 2 });
  page.on('pageerror', e => console.log(`  [pageerror] ${file}: ${e.message}`));
  page.on('console', m => { if (m.type() === 'error') console.log(`  [console] ${file}: ${m.text()}`); });
  page.on('requestfailed', r => console.log(`  [requestfailed] ${r.url()}`));
  await page.goto('file://' + path.join(__dirname, file), { waitUntil: 'load' });
  // Load every face before any measuring/fitting happens.
  await page.evaluate(async () => {
    const faces = ['400 40px "Instrument Serif"', 'italic 400 40px "Instrument Serif"', '300 40px Geist', '400 40px Geist',
      '500 40px Geist', '600 40px Geist', '700 40px Geist', '400 40px "Geist Mono"', '500 40px "Geist Mono"'];
    await Promise.all(faces.map(f => document.fonts.load(f)));
    await document.fonts.ready;
  });
  const ok = await page.evaluate(() => document.fonts.check('40px "Instrument Serif"') && document.fonts.check('40px Geist'));
  if (!ok) console.log('  [warn] fonts did not load in ' + file);
  return page;
}
async function settle(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
  });
  await new Promise(r => setTimeout(r, SETTLE));
}
async function shoot(page, file) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const el = await page.$('#stage');
  await el.screenshot({ path: file, type: 'jpeg', quality: 92 });
}

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--allow-file-access-from-files', '--font-render-hinting=none'] });
  let nPosts = 0, nSlides = 0; const warnings = [];
  if (doPosts) {
    const page = await preparePage(browser, 'post.html');
    for (const d of dates) {
      const spec = specs[d];
      if (!spec) { console.log(`  [skip] no post spec for ${d}`); continue; }
      const w = await page.evaluate((dy, sp) => window.renderPost(dy, sp), day(d), spec);
      await settle(page);
      await shoot(page, path.join(OUT, 'posts', d + '.jpg'));
      nPosts++;
      if (w && w.length) { w.forEach(x => warnings.push(`post ${d}: ${x}`)); }
      process.stdout.write(`post ${d} ${spec.layout}${w && w.length ? '  ⚠ ' + w.length : ''}\n`);
    }
    await page.close();
  }
  if (doCars) {
    const page = await preparePage(browser, 'carousel.html');
    for (const d of dates) {
      const dy = day(d); const n = dy.carousel.slides.length;
      const dir = path.join(OUT, 'carousels', d);
      fs.mkdirSync(dir, { recursive: true });
      for (const f of fs.readdirSync(dir)) if (f.endsWith('.jpg')) fs.unlinkSync(path.join(dir, f));
      for (let i = 0; i < n; i++) {
        const w = await page.evaluate((dy, i, cs) => window.renderSlide(dy, i, cs), dy, i, carSpecs[d] || {});
        await settle(page);
        await shoot(page, path.join(dir, String(i + 1).padStart(2, '0') + '.jpg'));
        nSlides++;
        if (w && w.length) w.forEach(x => warnings.push(`carousel ${d}/${i + 1}: ${x}`));
      }
      process.stdout.write(`carousel ${d} ${dy.carousel.style} ${n} slides\n`);
    }
    await page.close();
  }
  await browser.close();
  console.log(`\nRendered ${nPosts} posts, ${nSlides} carousel slides.`);
  if (warnings.length) { console.log(`\nQA warnings (${warnings.length}):`); warnings.forEach(w => console.log('  ' + w)); }
  if (doSheets && !onlyDate) sheets();
})();

/* ---------------- contact sheets (ffmpeg, no drawtext) ---------------- */
function sheets() {
  const SH = path.join(OUT, '_sheets');
  fs.mkdirSync(SH, { recursive: true });
  const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'zx-sheet-'));
  const blank = path.join(tmp, 'blank.jpg');
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'lavfi', '-i', 'color=c=0x222222:s=2160x2700', '-frames:v', '1', blank]);
  const tile = (files, cols, rows, tw, th, out) => {
    const dir = fs.mkdtempSync(path.join(tmp, 's'));
    files.forEach((f, i) => fs.symlinkSync(f || blank, path.join(dir, String(i).padStart(4, '0') + '.jpg')));
    for (let i = files.length; i < cols * rows; i++) fs.symlinkSync(blank, path.join(dir, String(i).padStart(4, '0') + '.jpg'));
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-reinit_filter', '0', '-framerate', '1', '-i', path.join(dir, '%04d.jpg'),
      '-vf', `scale=${tw}:${th}:flags=lanczos,pad=${tw + 8}:${th + 8}:4:4:color=0x111111,tile=${cols}x${rows}`, '-frames:v', '1', '-q:v', '3', out]);
  };
  const posts = fs.readdirSync(path.join(OUT, 'posts')).filter(f => f.endsWith('.jpg')).sort().map(f => path.join(OUT, 'posts', f));
  for (let i = 0; i * 12 < posts.length; i++) tile(posts.slice(i * 12, i * 12 + 12), 4, 3, 360, 450, path.join(SH, `posts-${i + 1}.jpg`));
  const cdir = path.join(OUT, 'carousels');
  const cdates = fs.existsSync(cdir) ? fs.readdirSync(cdir).filter(d => /^\d{4}/.test(d)).sort() : [];
  for (let w = 0; w * 7 < cdates.length; w++) {
    const files = [];
    for (const d of cdates.slice(w * 7, w * 7 + 7)) {
      const s = fs.readdirSync(path.join(cdir, d)).filter(f => f.endsWith('.jpg')).sort().map(f => path.join(cdir, d, f));
      for (let k = 0; k < 8; k++) files.push(s[k] || null);
    }
    tile(files, 8, files.length / 8, 216, 270, path.join(SH, `carousels-week-${w + 1}.jpg`));
  }
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log('Contact sheets -> ' + SH);
}
