// Orkestrator render kombinasi 2.5D KAMU + Zdog smartwatch (GitHub Actions).
// Workflow memanggil: node zdog/render.js --frames build/frames
// Hasil: frame0000.png..frame0818.png (819 frame, 1080x1920 asli, 30fps).
// 0-114 pembuka 2.5D, 115-646 Zdog, 647-818 penutup 2.5D.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const root = process.cwd();
const args = process.argv.slice(2);
const opt = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const framesDir = path.resolve(root, opt('--frames') || 'build/frames');
fs.mkdirSync(framesDir, { recursive: true });
const run = (cmd, a, opts = {}) => {
  console.log('$', cmd, a.join(' '));
  execFileSync(cmd, a, { stdio: 'inherit', cwd: root, ...opts });
};

// 1) Ekstrak bundle film 2.5D (web/library/tools + story/world/cast episode ini)
const tarball = path.join(root, 'build-assets', 'film25d.tar.gz');
if (!fs.existsSync(tarball)) { console.error('film25d.tar.gz tidak ada: ' + tarball); process.exit(1); }
run('tar', ['-xzf', tarball, '-C', root]);
run('node', ['film25d/tools/build.mjs']);

// 2) Pasang chrome-headless-shell (WebGL SwiftShader) untuk render 2.5D full-res
const browsersDir = path.join(root, 'build', '.browsers');
let chrome = null;
const findChrome = () => {
  const base = path.join(browsersDir, 'chrome-headless-shell');
  if (!fs.existsSync(base)) return null;
  for (const v of fs.readdirSync(base)) {
    const p = path.join(base, v, 'chrome-headless-shell-linux64', 'chrome-headless-shell');
    if (fs.existsSync(p)) return p;
  }
  return null;
};
chrome = findChrome();
if (!chrome) {
  run('npx', ['--yes', '@puppeteer/browsers', 'install', 'chrome-headless-shell@stable', '--path', browsersDir]);
  chrome = findChrome();
}
if (!chrome) { console.error('chrome-headless-shell gagal dipasang'); process.exit(1); }
console.log('Chrome:', chrome);

// 3) Render segmen 2.5D pembuka + penutup, ukuran PENUH 1080x1920
const frames25d = path.join(root, 'build', 'frames25d');
run('node', ['tools/render.mjs', '--cek', '0-114,647-818', '--ukuran', 'penuh', '--jendela', '4', '--ke', frames25d],
  { cwd: path.join(root, 'film25d'), env: { ...process.env, CHROME: chrome } });
const jpg = fs.readdirSync(frames25d).filter(f => f.endsWith('.jpg'));
console.log('frame 2.5D:', jpg.length);
if (jpg.length !== 287) { console.error('frame 2.5D tidak lengkap: ' + jpg.length + '/287'); process.exit(1); }
for (const f of jpg) {
  const n = f.replace('.jpg', '');
  run('ffmpeg', ['-y', '-v', 'error', '-i', path.join(frames25d, f), path.join(framesDir, 'frame' + n + '.png')]);
}

// 4) Render segmen Zdog tengah (canvas, full-res)
run('node', ['zdog/zdog-smartwatch.js', '--frames', framesDir, '--from', '115', '--to', '646']);

// 5) Verifikasi kelengkapan frame
let missing = [];
for (let i = 0; i < 819; i++) {
  const p = path.join(framesDir, 'frame' + String(i).padStart(4, '0') + '.png');
  if (!fs.existsSync(p)) missing.push(i);
}
if (missing.length) { console.error('frame hilang:', missing.slice(0, 20)); process.exit(1); }
console.log('OK 819 frame lengkap di', framesDir);
