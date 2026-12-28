// Full-page screenshots of the Thira concept site: desktop (1200 wide) + mobile (780 wide @2x).
const puppeteer = require('../../../video-ad/node_modules/puppeteer-core');
const path = require('path'); const fs = require('fs');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const URL = 'file://' + path.join(__dirname, 'index.html');
const OUT = path.join(__dirname, 'shots'); fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--hide-scrollbars', '--force-color-profile=srgb', '--allow-file-access-from-files'] });
  for (const [name, w, dpr] of [['thira-desktop', 1200, 1], ['thira-mobile', 390, 2]]) {
    const p = await b.newPage(); await p.setViewport({ width: w, height: 900, deviceScaleFactor: dpr });
    await p.goto(URL, { waitUntil: 'networkidle0' }); await p.evaluateHandle('document.fonts.ready'); await new Promise(r => setTimeout(r, 500));
    await p.screenshot({ path: path.join(OUT, name + '.jpg'), fullPage: true, type: 'jpeg', quality: 90 });
    await p.screenshot({ path: path.join(OUT, name + '-fold.jpg'), type: 'jpeg', quality: 90 });
    console.log(name); await p.close();
  }
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
