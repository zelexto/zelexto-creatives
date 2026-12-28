// Render dev-launch statics. Usage: node render.js [ID] [fmt]
const puppeteer = require('../../../video-ad/node_modules/puppeteer-core');
const path = require('path'); const fs = require('fs');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const BASE = 'file://' + path.join(__dirname, 'local.html');
const OUT = path.join(__dirname, 'out-local'); fs.mkdirSync(OUT, { recursive: true });
const JOBS = [];
for (const id of ['L1','L2','L3','L4']) for (const fmt of ['feed', 'story']) JOBS.push([id, fmt]);
const [onlyId, onlyFmt] = process.argv.slice(2);
(async () => {
  const b = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox', '--hide-scrollbars', '--force-color-profile=srgb', '--allow-file-access-from-files'] });
  for (const [id, fmt] of JOBS) {
    if (onlyId && id !== onlyId) continue; if (onlyFmt && fmt !== onlyFmt) continue;
    const p = await b.newPage();
    await p.setViewport({ width: 1080, height: fmt === 'story' ? 1920 : 1350, deviceScaleFactor: 2 });
    await p.goto(`${BASE}?ad=${encodeURIComponent(id)}&fmt=${fmt}`, { waitUntil: 'networkidle0', timeout: 60000 });
    await p.evaluateHandle('document.fonts.ready'); await new Promise(r => setTimeout(r, 600));
    const el = await p.$('.stage');
    const file = path.join(OUT, `${id}-${fmt === 'story' ? '9x16' : '4x5'}.png`);
    await el.screenshot({ path: file }); console.log(path.basename(file)); await p.close();
  }
  await b.close(); console.log('DONE');
})().catch(e => { console.error(e); process.exit(1); });
