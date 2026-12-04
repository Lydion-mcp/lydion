// Renders the share images: node render-og.cjs   (needs puppeteer-core; NODE_PATH to its node_modules)
const path = require('path'), { pathToFileURL } = require('url'), puppeteer = require('puppeteer-core');
(async () => {
  const b = await puppeteer.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: 'new', args: ['--allow-file-access-from-files'] });
  for (const [html, out, w, h] of [['home.html', '../og-image.png', 1280, 640], ['rewards.html', '../og-rewards.png', 1200, 630]]) {
    const p = await b.newPage(); await p.setViewport({ width: w, height: h });
    await p.goto(pathToFileURL(path.join(__dirname, html)).href, { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready); await new Promise(r => setTimeout(r, 400));
    await p.screenshot({ path: path.join(__dirname, out) }); console.log('wrote', out); await p.close();
  }
  await b.close();
})();
