// Still-frame contact sheet for one shot: renders the given times of a deterministic seek(t) page and tiles them.
// Usage: NODE_PATH=$HOME/.cache/ats-tools/node_modules node src/shots_sheet.js <index.html> <out.png> <cols> t1 t2 t3 ...
// Prints console errors, so a broken frame is noticed here and not in the QA run.
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process'), puppeteer = require('puppeteer-core');
const CHROME = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
(async () => {
  const [html, out, colsArg, ...ts] = process.argv.slice(2);
  const cols = Number(colsArg), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'guide-'));
  const b = await puppeteer.launch({ executablePath: CHROME, headless: true });
  const p = await b.newPage(), errs = [];
  p.on('pageerror', (e) => errs.push(String(e)));
  p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await p.setViewport({ width: 1080, height: 1920 });
  await p.goto('file://' + path.resolve(html), { waitUntil: 'load' });
  for (let i = 0; i < ts.length; i++) {
    await p.evaluate((t) => window.seek(t), Number(ts[i]));
    await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => r())));
    await p.screenshot({ path: path.join(tmp, 's' + String(i).padStart(3, '0') + '.png') });
  }
  await b.close();
  const rows = Math.ceil(ts.length / cols);
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', path.join(tmp, 's%03d.png'),
    '-vf', `scale=360:-1,tile=${cols}x${rows}:padding=6:color=white`, '-frames:v', '1', out]);
  fs.rmSync(tmp, { recursive: true, force: true });
  if (errs.length) console.log('CONSOLE ERRORS:\n' + errs.join('\n'));
  console.log(out, ts.length + ' frames');
})().catch((e) => { console.error(e); process.exit(1); });
