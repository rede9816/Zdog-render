// Zdog smartwatch exploded — segmen tengah kombinasi 2.5D+Zdog. Frame global 115..646 (t 3.833..21.564).
const fs = require('fs'); const path = require('path'); const vm = require('vm');
const { createCanvas, GlobalFonts } = require('@napi-rs/canvas');
const W = 1080, H = 1920, FPS = 30;
const here = __dirname;
const data = JSON.parse(fs.readFileSync(path.join(here, 'captions.json'), 'utf8'));
const SEGS = data.segments;
GlobalFonts.registerFromPath(path.join(here, 'assets', 'Poppins-Bold.ttf'), 'Poppins');
const ctx = { console }; ctx.window = ctx; ctx.self = ctx;
ctx.addEventListener = () => {}; ctx.removeEventListener = () => {};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(here, 'lib', 'zdog.dist.js'), 'utf8'), ctx);
const Zdog = ctx.Zdog, TAU = Zdog.TAU;
const illoCanvas = createCanvas(W, H); illoCanvas.nodeName = 'canvas';
const illo = new Zdog.Illustration({ element: illoCanvas, zoom: 1 });
const watch = new Zdog.Anchor({ addTo: illo, translate: { y: 60 } });
function shade(hex, amt) { const n = parseInt(hex.slice(1), 16); const f = v => Math.max(0, Math.min(255, v + amt)); return '#' + ((f(n >> 16) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255)).toString(16).padStart(6, '0'); }
function rrect(addTo, w, h, r, color, o = {}) { return new Zdog.RoundedRect(Object.assign({ addTo, width: w, height: h, cornerRadius: r, stroke: 6, fill: true, color }, o)); }
function dot(addTo, x, y, z, d, color) { return new Zdog.Ellipse({ addTo, diameter: d, stroke: d * 0.55, fill: true, color, translate: { x, y, z } }); }
function line(addTo, pts, stroke, color, z = 0) { return new Zdog.Shape({ addTo, path: pts, stroke, color, translate: { z } }); }
function plate(a, w, h, r, color) { // pseudo-3D thickness: darker offset copy behind
  rrect(a, w, h, r, shade(color, -45), { translate: { x: 14, y: 16, z: -18 } });
  rrect(a, w, h, r, color, {});
}
const parts = {};
function part(name, assembledY, explodedY, z) {
  const a = new Zdog.Anchor({ addTo: watch });
  parts[name] = { anchor: a, assembledY, explodedY, z };
  return a;
}
// STRAP + CASING (backdrop, stays center; strap extends as it explodes)
let strapTop, strapBot, crown, casingPlate;
{
  const a = part('casing', 0, 0, -60);
  strapTop = new Zdog.Anchor({ addTo: a }); strapBot = new Zdog.Anchor({ addTo: a });
  for (const [anc, dir] of [[strapTop, -1], [strapBot, 1]]) {
    rrect(anc, 210, 340, 60, '#1f8a7d', { translate: { y: dir * 300, z: -30 } });
    rrect(anc, 170, 320, 50, '#2fb5a8', { translate: { y: dir * 300, z: -24 } });
    for (let i = 0; i < 4; i++) dot(anc, 0, dir * (210 + i * 62), -14, 20, '#14665b');
    line(anc, [{ x: -62, y: dir * 160 }, { x: -62, y: dir * 440 }], 7, '#7fe0d2', -14);
    line(anc, [{ x: 62, y: dir * 160 }, { x: 62, y: dir * 440 }], 7, '#1f8a7d', -14);
  }
  casingPlate = new Zdog.Anchor({ addTo: a });
  plate(casingPlate, 470, 540, 110, '#2b2b44'); // casing frame behind layers
  rrect(casingPlate, 420, 490, 95, '#3a3a5c', { translate: { z: 8 } });
  crown = new Zdog.Cylinder({ addTo: a, diameter: 54, length: 44, stroke: false, color: '#c8ccd4', backface: '#8d99ae', rotate: { z: TAU / 4 }, translate: { x: 258, y: -120, z: 10 } });
  rrect(a, 26, 90, 12, '#8d99ae', { translate: { x: 248, y: 40, z: 6 } });
  for (const [x, y] of [[-195, -225], [195, -225], [-195, 225], [195, 225]]) dot(casingPlate, x, y, 16, 16, '#c8ccd4');
}
// LAYAR
let heartLine;
{
  const a = part('layar', -60, -445, 50);
  plate(a, 440, 500, 100, '#14142a');
  rrect(a, 392, 452, 84, '#0d2b33', { translate: { z: 10 } });
  rrect(a, 392, 452, 84, '#123a44', { translate: { z: 6 } });
  // jam + tanggal (blok teks digambar sbg garis; angka besar pakai dot-matrix sederhana di bawah)
  for (let i = 0; i < 3; i++) rrect(a, 120 - i * 26, 20, 10, i ? '#3d7a8a' : '#7ee2ff', { translate: { x: -105, y: -178 + i * 38, z: 18 } });
  dot(a, 128, -168, 18, 44, '#ffd166'); dot(a, 128, -168, 24, 26, '#ff9f1c');
  // ECG heart line
  heartLine = line(a, [{ x: -160, y: 30 }, { x: -95, y: 30 }, { x: -65, y: -28 }, { x: -35, y: 78 }, { x: -8, y: 30 }, { x: 55, y: 30 }, { x: 82, y: -18 }, { x: 108, y: 62 }, { x: 132, y: 30 }, { x: 165, y: 30 }], 11, '#39ff6a', 20);
  // hati
  dot(a, -34, 116, 20, 52, '#ff4d6d'); dot(a, 34, 116, 20, 52, '#ff4d6d');
  line(a, [{ x: -56, y: 128 }, { x: 0, y: 188 }, { x: 56, y: 128 }], 52, '#ff4d6d', 18);
  dot(a, -38, 104, 28, 15, '#ffc2cf');
  for (let i = 0; i < 4; i++) dot(a, -66 + i * 44, 204, 18, 13, i === 1 ? '#7dff9a' : '#3d7a8a');
}
// BATERAI
let battBar;
{
  const a = part('baterai', -30, -218, 40);
  plate(a, 400, 185, 42, '#1d6a4a');
  rrect(a, 356, 142, 32, '#2e9e6b', { translate: { z: 8 } });
  rrect(a, 44, 62, 12, '#c8ccd4', { translate: { x: 222, y: 0, z: 4 } });
  battBar = rrect(a, 250, 84, 20, '#7dff9a', { translate: { x: -38, y: 0, z: 16 } });
  line(a, [{ x: -20, y: -52 }, { x: -52, y: 8 }, { x: -8, y: 8 }, { x: -38, y: 56 }], 17, '#fff3b0', 24); // petir
  for (const sx of [-1, 1]) { dot(a, sx * 150, -52, 18, 17, '#0f3d2a'); }
  line(a, [{ x: -158, y: 52 }, { x: -142, y: 52 }], 9, '#dfffe9', 18);
  line(a, [{ x: 142, y: 52 }, { x: 158, y: 52 }], 9, '#dfffe9', 18);
  line(a, [{ x: 150, y: 44 }, { x: 150, y: 60 }], 9, '#dfffe9', 18);
}
// CHIP
{
  const a = part('chip', 0, 0, 30);
  plate(a, 410, 200, 36, '#14532d');
  for (let i = 0; i < 9; i++) { const x = -160 + i * 40; rrect(a, 18, 30, 5, '#ffd166', { translate: { x, y: -112, z: 2 } }); rrect(a, 18, 30, 5, '#ffd166', { translate: { x, y: 112, z: 2 } }); }
  for (let i = 0; i < 4; i++) { const y = -66 + i * 44; rrect(a, 30, 18, 5, '#ffd166', { translate: { x: -218, y, z: 2 } }); rrect(a, 30, 18, 5, '#ffd166', { translate: { x: 218, y, z: 2 } }); }
  rrect(a, 190, 150, 22, '#1b1b2b', { translate: { z: 14 } });
  rrect(a, 150, 112, 16, '#2b2b44', { translate: { z: 20 } });
  dot(a, -52, -34, 28, 18, '#ffd166');
  for (let i = 0; i < 3; i++) rrect(a, 92 - i * 18, 15, 7, '#7ee2ff', { translate: { x: 6, y: -6 + i * 30, z: 28 } });
  // traces
  for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) {
    line(a, [{ x: sx * 100, y: -50 + i * 50 }, { x: sx * 150, y: -50 + i * 50 }, { x: sx * 150, y: -78 + i * 62 }], 8, '#ffd166', 10);
    dot(a, sx * 150, -78 + i * 62, 12, 15, '#fff3b0');
  }
  dot(a, -168, 72, 12, 30, '#c8ccd4'); dot(a, 168, 72, 12, 30, '#c8ccd4');
  dot(a, -168, -72, 12, 22, '#57b6ff'); dot(a, 168, -72, 12, 22, '#ff8ab0');
}
// SENSOR PPG
let leds = [], ledHalo;
{
  const a = part('sensor', 30, 218, 20);
  plate(a, 400, 185, 80, '#23233a');
  new Zdog.Ellipse({ addTo: a, diameter: 172, stroke: 9, color: '#3a3a5c', translate: { z: 10 } });
  new Zdog.Ellipse({ addTo: a, diameter: 126, stroke: 8, color: '#2e9e6b', translate: { z: 12 } });
  ledHalo = dot(a, 0, 0, 12, 104, '#1d6a4a');
  for (const [x, y] of [[0, -52], [-58, 30], [58, 30]]) { leds.push(dot(a, x, y, 22, 46, '#39ff6a')); dot(a, x - 8, y - 10, 30, 14, '#d8ffe2'); }
  dot(a, 0, 6, 24, 34, '#101826'); dot(a, 0, 6, 30, 16, '#57b6ff');
  for (const sx of [-1, 1]) { rrect(a, 52, 26, 12, '#ffd166', { translate: { x: sx * 152, y: 58, z: 12 } }); }
}
// MOTOR GETAR
let motorCoin;
{
  const a = part('motor', 60, 415, 10);
  plate(a, 360, 150, 60, '#4a3a6e');
  rrect(a, 316, 112, 48, '#6a5fb0', { translate: { z: 8 } });
  motorCoin = new Zdog.Anchor({ addTo: a, translate: { x: -78, z: 18 } });
  new Zdog.Ellipse({ addTo: motorCoin, diameter: 96, stroke: 14, fill: true, color: '#c8ccd4' });
  new Zdog.Ellipse({ addTo: motorCoin, diameter: 62, stroke: 10, fill: true, color: '#8d99ae', translate: { z: 8 } });
  dot(motorCoin, 0, 0, 16, 24, '#ffd166');
  line(a, [{ x: -28, y: 0 }, { x: 30, y: 0 }], 10, '#ffd166', 14);
  for (let i = 0; i < 3; i++) line(a, [{ x: 58 + i * 34, y: -34 }, { x: 74 + i * 34, y: 0 }, { x: 58 + i * 34, y: 34 }], 11, i === 1 ? '#ffd166' : '#b8aef0', 16);
}
const clamp01 = v => Math.max(0, Math.min(1, v));
const ease = v => { v = clamp01(v); return v * v * (3 - 2 * v); };
const easeOutBack = v => { v = clamp01(v); const c = 1.35; return 1 + (c + 1) * Math.pow(v - 1, 3) + c * Math.pow(v - 1, 2); };
const easeInOut = v => { v = clamp01(v); return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; };
const segAt = t => SEGS.find(s => t >= s.start && t < s.end + 0.14) || SEGS[SEGS.length - 1];
const ACTIVE = { 2: 'layar', 3: 'baterai', 4: 'chip', 5: 'sensor', 6: 'motor' };
const ORDER = ['layar', 'baterai', 'chip', 'sensor', 'motor'];
// explode: mulai 4.35 (setelah assembled berputar sebentar), rakit lagi 20.75..21.5
function partExplode(t, name) {
  const idx = ORDER.indexOf(name); if (idx < 0) return ease((t - 4.35) / 1.1) * (1 - ease((t - 20.75) / 0.75));
  const dOut = idx * 0.1, dIn = (ORDER.length - 1 - idx) * 0.07;
  if (t < 4.35 + dOut) return 0;
  if (t < 5.45 + dOut) return easeOutBack((t - 4.35 - dOut) / 1.1);
  if (t < 20.75 + dIn) return 1;
  if (t < 21.5 + dIn) return 1 - easeInOut((t - 20.75 - dIn) / 0.75);
  return 0;
}
function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function drawFrame(t) {
  const seg = segAt(t);
  const activeName = ACTIVE[seg.i];
  const e = ease((t - 4.35) / 1.1) * (1 - ease((t - 20.75) / 0.75));
  const w = activeName ? ease((t - seg.start) / 0.4) * ease((seg.end + 0.14 - t) / 0.4) : 0;
  // zoom-in masuk dari 2.5D (3.833..4.35) dan zoom-out keluar (21.3..21.564)
  const zoomIn = 0.82 + 0.18 * ease((t - 3.833) / 0.55);
  const zoomOut = 1 - 0.16 * ease((t - 21.25) / 0.31);
  const scale = zoomIn * zoomOut;
  watch.scale = { x: scale, y: scale, z: 1 };
  watch.rotate.y = Math.sin(t * 0.85) * 0.30 * (1 - e * 0.55) + e * 0.10;
  watch.rotate.x = -0.06 + Math.sin(t * 0.6) * 0.03;
  watch.rotate.z = Math.sin(t * 0.9) * 0.014;
  watch.translate.y = 60 + (Math.sin(t * 1.5) * 7 + Math.sin(t * 2.4 + 1) * 3) * (1 - e * 0.4);
  for (const [name, P] of Object.entries(parts)) {
    const pe = partExplode(t, name);
    const isActive = name === activeName;
    const pulse = 1 + (isActive ? w * (0.06 + Math.sin(t * 5.2) * 0.018) : 0);
    // layar mengecil saat terurai supaya lapis lain muat
    const base = name === 'layar' ? 1 - 0.42 * clamp01(pe) : 1;
    P.anchor.scale = { x: pulse * base, y: pulse * base, z: 1 };
    const idle = pe > 0.98 && pe < 1.02 && name !== 'casing' ? Math.sin(t * 1.7 + ORDER.indexOf(name) * 1.15) * 4 * e : 0;
    P.anchor.translate.y = P.assembledY + (P.explodedY - P.assembledY) * pe + idle;
    P.anchor.translate.z = (name === 'casing' ? -45 : P.z * (1 - clamp01(pe)) + P.z * 0.55 * clamp01(pe)) + (isActive ? 55 * w : 0);
    P.anchor.rotate.y = Math.sin(t * 0.8 + ORDER.indexOf(name)) * 0.04 * e;
  }
  // strap memanjang mengikuti explode
  const strapScale = 0.95 + 0.38 * e;
  if (casingPlate) { const cs = 1 - 0.48 * e; casingPlate.scale = { x: cs, y: cs, z: 1 }; }
  strapTop.scale = { x: 1, y: strapScale, z: 1 }; strapBot.scale = { x: 1, y: strapScale, z: 1 };
  // LED PPG berdenyut seperti detak
  const beat = Math.pow(0.5 + 0.5 * Math.sin(t * 7.5), 3);
  leds.forEach((l, i) => { const s = 0.85 + beat * 0.45; l.scale = { x: s, y: s, z: 1 }; });
  if (ledHalo) { const s = 0.8 + beat * 0.7; ledHalo.scale = { x: s, y: s, z: 1 }; }
  if (motorCoin) motorCoin.translate.x = -78 + (seg.i === 6 ? Math.sin(t * 55) * 5 * w : 0);
  if (battBar) battBar.scale = { x: 0.92 + 0.08 * Math.sin(t * 2), y: 1, z: 1 };
  const main = createCanvas(W, H); const g = main.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#0d2b33'); grad.addColorStop(0.6, '#123a44'); grad.addColorStop(1, '#0a1f26');
  g.fillStyle = grad; g.fillRect(0, 0, W, H);
  // lingkaran lembut latar
  for (const [x, y, r, c] of [[150, 420, 180, 'rgba(47,181,168,0.10)'], [950, 700, 220, 'rgba(57,255,106,0.07)'], [880, 260, 110, 'rgba(255,209,102,0.08)']]) {
    g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  }
  const glow = g.createRadialGradient(W / 2, 900, 60, W / 2, 900, 620);
  glow.addColorStop(0, 'rgba(57,255,106,0.13)'); glow.addColorStop(1, 'rgba(57,255,106,0)');
  g.fillStyle = glow; g.fillRect(0, 200, W, 1400);
  // permukaan meja
  g.fillStyle = '#1a3a3f'; g.fillRect(0, 1430, W, 490);
  g.fillStyle = '#2a5a5f'; g.fillRect(0, 1430, W, 14);
  g.fillStyle = 'rgba(0,0,0,0.30)'; g.beginPath(); g.ellipse(W / 2, 1465, 330, 42, 0, 0, TAU); g.fill();
  // HP di samping kiri (props)
  g.save(); g.translate(148, 1295); g.rotate(-0.10);
  g.fillStyle = '#14142a'; roundRect(g, -78, -165, 156, 330, 26); g.fill();
  g.fillStyle = '#16233f'; roundRect(g, -64, -148, 128, 296, 18); g.fill();
  g.fillStyle = '#39ff6a'; g.beginPath(); g.arc(0, -78, 30, 0, TAU); g.fill();
  g.strokeStyle = '#39ff6a'; g.lineWidth = 7; g.lineJoin = 'round'; g.beginPath();
  g.moveTo(-48, -8); g.lineTo(-22, -8); g.lineTo(-10, -34); g.lineTo(4, 18); g.lineTo(16, -8); g.lineTo(48, -8); g.stroke();
  g.fillStyle = '#7ee2ff'; roundRect(g, -44, 42, 88, 16, 8); g.fill();
  g.fillStyle = '#3d7a8a'; roundRect(g, -44, 72, 62, 16, 8); g.fill();
  g.restore();
  // charging dock kanan
  g.save(); g.translate(918, 1362);
  g.fillStyle = '#23233a'; roundRect(g, -92, 34, 184, 34, 16); g.fill();
  g.fillStyle = '#3a3a5c'; roundRect(g, -66, -58, 132, 104, 30); g.fill();
  g.strokeStyle = '#39ff6a'; g.lineWidth = 8; g.beginPath(); g.arc(0, -6, 34, 0, TAU); g.stroke();
  g.fillStyle = '#ffd166'; g.beginPath(); g.arc(0, -6, 11, 0, TAU); g.fill();
  g.strokeStyle = '#14142a'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(60, 60); g.quadraticCurveTo(120, 96, 96, 150); g.stroke();
  g.restore();
  // objek Zdog smartwatch (wajib: render graph + tempel canvas illo)
  illo.updateRenderGraph();
  g.drawImage(illoCanvas, 0, 0);
  // label pill
  const label = seg.label;
  const pop = easeOutBack((t - seg.start) / 0.38);
  const fade = clamp01((t - seg.start) / 0.22) * clamp01((seg.end + 0.14 - t) / 0.22);
  g.save(); g.globalAlpha = Math.max(0, Math.min(1, fade));
  g.translate(W / 2, 158); g.scale(0.82 + 0.18 * pop, 0.82 + 0.18 * pop);
  g.font = '700 56px Poppins, sans-serif';
  const lw = g.measureText(label).width + 84;
  g.fillStyle = 'rgba(0,0,0,0.35)'; roundRect(g, -lw / 2, -42, lw, 96, 48); g.fill();
  g.fillStyle = '#7dff9a'; roundRect(g, -lw / 2, -48, lw, 96, 48); g.fill();
  g.fillStyle = '#0d2b33'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(label, 0, 4); g.restore();
  // subtitle frameless outline
  const lines = seg.caption.split('\n');
  const capIn = ease((t - seg.start) / 0.3);
  g.save(); g.globalAlpha = Math.max(0, Math.min(1, fade));
  g.font = '700 66px Poppins, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const baseY = H - 210 + (1 - capIn) * 26;
  lines.forEach((l, i) => {
    const y = baseY + i * 88;
    g.shadowColor = 'rgba(0,0,0,0.75)'; g.shadowBlur = 18; g.shadowOffsetY = 6;
    g.strokeStyle = 'rgba(5,20,16,0.92)'; g.lineWidth = 15; g.strokeText(l, W / 2, y);
    g.shadowBlur = 0; g.shadowOffsetY = 0; g.fillStyle = '#ffffff'; g.fillText(l, W / 2, y);
  });
  g.restore();
  return main;
}
const args = process.argv.slice(2);
const opt = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
// Frame antara JPEG q95 (PSNR ±50 dB vs PNG, ±15% lebih kecil, encode jauh
// lebih cepat); --format png tetap tersedia untuk cek satu frame.
const encode = (canvas, format, quality) =>
  format === 'png' ? canvas.toBuffer('image/png')
    : canvas.toBuffer('image/jpeg', quality);
if (opt('--at') !== null) {
  const t = parseFloat(opt('--at'));
  const out = opt('--out');
  const format = opt('--format') || (out.endsWith('.jpg') ? 'jpg' : 'png');
  fs.writeFileSync(out, encode(drawFrame(t), format, parseInt(opt('--quality') || '95', 10)));
  console.log('frame', t, '->', out);
} else if (opt('--frames')) {
  const dir = opt('--frames'); fs.mkdirSync(dir, { recursive: true });
  const from = parseInt(opt('--from') || '115'), to = parseInt(opt('--to') || '646');
  const format = opt('--format') || 'jpg';
  const quality = parseInt(opt('--quality') || '95', 10);
  const ext = format === 'png' ? '.png' : '.jpg';
  for (let f = from; f <= to; f++) {
    fs.writeFileSync(path.join(dir, 'frame' + String(f).padStart(4, '0') + ext),
      encode(drawFrame(f / FPS), format, quality));
    if (f % 120 === 0) console.log(f);
  }
  console.log('done', from, to, format, quality);
} else { console.error('usage: --frames <dir> --from --to [--format jpg|png] | --at <sec> --out <file>'); process.exit(1); }
