// Orkestrator render Zdog/kombinasi (GitHub Actions, mode chunk paralel).
// Konfigurasi episode: zdog/render.json (output, durasi, segmen, bobot).
// Pemakaian:
//   node zdog/render.js --frames build/frames                 (semua frame)
//   node zdog/render.js --frames build/frames --from 0 --to 90 (satu chunk)
// Hasil: frameNNNN.jpg 1080x1920 asli (JPEG q95; frame 2.5D memang JPEG q95
// dari canvas Chrome, frame Zdog ditulis JPEG q95 — tanpa konversi PNG).
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const root = process.cwd();
const args = process.argv.slice(2);
const opt = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const cfg = JSON.parse(fs.readFileSync(path.join(root, 'zdog', 'render.json'), 'utf8'));
const framesDir = path.resolve(root, opt('--frames') || 'build/frames');
const from = opt('--from') !== null ? parseInt(opt('--from'), 10) : 0;
const to = opt('--to') !== null ? parseInt(opt('--to'), 10) : cfg.totalFrames - 1;
if (!(from >= 0 && to >= from && to < cfg.totalFrames)) {
  console.error(`rentang frame tidak valid: ${from}-${to} (total ${cfg.totalFrames})`);
  process.exit(1);
}
fs.mkdirSync(framesDir, { recursive: true });
const t0 = Date.now();
const lap = label => console.log(`[${((Date.now() - t0) / 1000).toFixed(1)}s] ${label}`);
const run = (cmd, a, opts = {}) => {
  console.log('$', cmd, a.join(' '));
  execFileSync(cmd, a, { stdio: 'inherit', cwd: root, ...opts });
};
const frameName = n => 'frame' + String(n).padStart(4, '0') + '.jpg';

// Irisan rentang chunk ini dengan tiap segmen di render.json
const parts = cfg.segments
  .map(s => ({ ...s, a: Math.max(from, s.from), b: Math.min(to, s.to) }))
  .filter(s => s.b >= s.a);
lap(`chunk frame ${from}-${to}: ` +
  parts.map(s => `${s.type} ${s.a}-${s.b}`).join(', '));

// --- Segmen 2.5D (Chrome headless + SwiftShader, ukuran penuh) ---
const filmParts = parts.filter(s => s.type === 'film25d');
if (filmParts.length) {
  const tarball = path.join(root, 'build-assets', 'film25d.tar.gz');
  if (!fs.existsSync(path.join(root, 'film25d', 'tools', 'render.mjs'))) {
    if (!fs.existsSync(tarball)) { console.error('film25d.tar.gz tidak ada: ' + tarball); process.exit(1); }
    run('tar', ['-xzf', tarball, '-C', root]);
  }
  run('node', ['film25d/tools/build.mjs']);

  // Chrome: pakai $CHROME bila ada, else cache build/.browsers, else pasang
  const browsersDir = path.join(root, 'build', '.browsers');
  const findChrome = () => {
    const base = path.join(browsersDir, 'chrome-headless-shell');
    if (!fs.existsSync(base)) return null;
    for (const v of fs.readdirSync(base)) {
      const p = path.join(base, v, 'chrome-headless-shell-linux64', 'chrome-headless-shell');
      if (fs.existsSync(p)) return p;
    }
    return null;
  };
  let chrome = (process.env.CHROME && fs.existsSync(process.env.CHROME))
    ? process.env.CHROME : findChrome();
  if (!chrome) {
    run('npx', ['--yes', '@puppeteer/browsers', 'install',
      'chrome-headless-shell@stable', '--path', browsersDir]);
    chrome = findChrome();
  }
  if (!chrome) { console.error('chrome-headless-shell gagal dipasang'); process.exit(1); }
  lap('Chrome: ' + chrome);

  const frames25d = path.join(root, 'build', 'frames25d');
  const ranges = filmParts.map(s => `${s.a}-${s.b}`).join(',');
  const want = filmParts.reduce((n, s) => n + (s.b - s.a + 1), 0);
  run('node', ['tools/render.mjs', '--cek', ranges, '--ukuran', 'penuh',
    '--jendela', process.env.JENDELA || '4', '--ke', frames25d],
    { cwd: path.join(root, 'film25d'), env: { ...process.env, CHROME: chrome } });
  let got = 0;
  for (const s of filmParts) {
    for (let f = s.a; f <= s.b; f++) {
      const src = path.join(frames25d, String(f).padStart(4, '0') + '.jpg');
      if (!fs.existsSync(src)) { console.error('frame 2.5D hilang: ' + src); process.exit(1); }
      fs.copyFileSync(src, path.join(framesDir, frameName(f)));
      got++;
    }
  }
  lap(`frame 2.5D selesai: ${got}/${want}`);
}

// --- Segmen Zdog (canvas @napi-rs, full-res) ---
for (const s of parts.filter(x => x.type === 'zdog')) {
  run('node', [s.script, '--frames', framesDir,
    '--from', String(s.a), '--to', String(s.b),
    '--format', 'jpg', '--quality', '95']);
  lap(`frame Zdog ${s.a}-${s.b} selesai`);
}

// --- Overlay cover (opsional, dari render.json: cover) ---
// Cover tampil penuh dari frame cover.from, lalu fade lembut keluar sampai
// cover.to, menimpa frame segmen di bawahnya (hook narasi tetap jalan).
async function overlayCover() {
  if (!cfg.cover) return;
  const a = Math.max(from, cfg.cover.from), b = Math.min(to, cfg.cover.to);
  if (b < a) return;
  const coverPath = path.join(root, cfg.cover.asset);
  if (!fs.existsSync(coverPath)) { console.error('cover tidak ada: ' + coverPath); process.exit(1); }
  const { createCanvas, loadImage } = require('@napi-rs/canvas');
  const cover = await loadImage(fs.readFileSync(coverPath));
  const W = 1080, H = 1920;
  const hold = cfg.cover.holdTo; // frame terakhir cover opacity penuh
  for (let f = a; f <= b; f++) {
    const base = await loadImage(fs.readFileSync(path.join(framesDir, frameName(f))));
    const canvas = createCanvas(W, H);
    const ctx = canvas.getContext('2d');
    ctx.drawImage(base, 0, 0, W, H);
    const u = f <= hold ? 0 : (f - hold) / Math.max(1, cfg.cover.to - hold);
    const ease = u * u * (3 - 2 * u);
    // zoom masuk halus +-6,5% selama cover tampil, lalu fade keluar
    const zu = Math.min(1, Math.max(0, (f - cfg.cover.from) / Math.max(1, cfg.cover.to - cfg.cover.from)));
    const scale = 1 + 0.065 * (zu * zu * (3 - 2 * zu));
    ctx.globalAlpha = 1 - ease;
    const w = W * scale, h = H * scale;
    ctx.drawImage(cover, (W - w) / 2, (H - h) / 2, w, h);
    ctx.globalAlpha = 1;
    fs.writeFileSync(path.join(framesDir, frameName(f)),
      canvas.toBuffer('image/jpeg', 95));
  }
  lap(`overlay cover frame ${a}-${b} selesai`);
}

overlayCover().then(() => {
  // --- Verifikasi kelengkapan chunk ini ---
  const missing = [];
  for (let i = from; i <= to; i++) {
    if (!fs.existsSync(path.join(framesDir, frameName(i)))) missing.push(i);
  }
  if (missing.length) { console.error('frame hilang:', missing.slice(0, 20)); process.exit(1); }
  lap(`OK chunk ${from}-${to} lengkap (${to - from + 1} frame) di ${framesDir}`);
}).catch(e => { console.error(e); process.exit(1); });
