// Zdog timbangan digital terurai — segmen tengah kombinasi 2.5D+Zdog MaLiclips. Frame global 144..690 (t 4.8..23.0).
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
const mouse = new Zdog.Anchor({ addTo: illo, translate: { y: 40 } }); // objek timbangan
function shade(hex, amt) { const n = parseInt(hex.slice(1), 16); const f = v => Math.max(0, Math.min(255, v + amt)); return '#' + ((f(n >> 16) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255)).toString(16).padStart(6, '0'); }
function rrect(addTo, w, h, r, color, o = {}) { return new Zdog.RoundedRect(Object.assign({ addTo, width: w, height: h, cornerRadius: r, stroke: 6, fill: true, color }, o)); }
function dot(addTo, x, y, z, d, color) { return new Zdog.Ellipse({ addTo, diameter: d, stroke: d * 0.55, fill: true, color, translate: { x, y, z } }); }
function line(addTo, pts, stroke, color, z = 0) { return new Zdog.Shape({ addTo, path: pts, stroke, color, translate: { z } }); }
function plate(a, w, h, r, color) {
  rrect(a, w, h, r, shade(color, -45), { translate: { x: 14, y: 16, z: -18 } });
  rrect(a, w, h, r, color, {});
}
const parts = {};
function part(name, assembledY, explodedY, z) {
  const a = new Zdog.Anchor({ addTo: mouse });
  parts[name] = { anchor: a, assembledY, explodedY, z };
  return a;
}
// BASE (backdrop lapak, mengecil saat terurai)
let basePlate;
{
  const a = part('base', 0, 0, -60);
  basePlate = new Zdog.Anchor({ addTo: a });
  plate(basePlate, 560, 700, 60, '#3a2a18');
  rrect(basePlate, 508, 648, 48, '#4a3820', { translate: { z: 8 } });
  for (const [x, y] of [[-220, -290], [220, -290], [-220, 290], [220, 290]]) dot(basePlate, x, y, 16, 18, '#c8a878');
}
// PIRINGAN TIMBANG + BUAH
let oranges;
{
  const a = part('piringan', -235, -520, 60);
  new Zdog.Ellipse({ addTo: a, width: 520, height: 150, stroke: 26, fill: true, color: '#c8ccd4', translate: { z: 6 } });
  new Zdog.Ellipse({ addTo: a, width: 448, height: 112, stroke: 10, fill: true, color: '#e8ecf2', translate: { z: 16 } });
  rrect(a, 54, 74, 14, '#8d99ae', { translate: { y: 66, z: 0 } });
  oranges = new Zdog.Anchor({ addTo: a });
  for (const [x, y, c] of [[-150, -58, '#ff8a2a'], [-48, -72, '#ffb02a'], [58, -70, '#ff7a2a'], [152, -54, '#ff9a3a'], [-96, -128, '#ffb02a'], [8, -140, '#ff8a2a'], [104, -124, '#e2473f']]) {
    dot(oranges, x, y, 30, 96, c);
    dot(oranges, x - 18, y - 20, 52, 26, '#ffe0b8');
  }
  dot(oranges, 8, -196, 34, 44, '#4f8f4a');
}
// SENSOR LOAD CELL (batang logam + strain gauge)
let gauge;
{
  const a = part('loadcell', -112, -322, 52);
  plate(a, 460, 104, 30, '#9aa4b4');
  rrect(a, 420, 72, 24, '#c8ccd4', { translate: { z: 10 } });
  for (const sx of [-1, 1]) { dot(a, sx * 186, 0, 22, 44, '#5a6474'); dot(a, sx * 186, 0, 30, 20, '#2b2b44'); }
  gauge = new Zdog.Anchor({ addTo: a, translate: { z: 24 } });
  const pts = []; for (let i = 0; i <= 8; i++) pts.push({ x: -128 + i * 32, y: (i % 2 ? -24 : 24) });
  line(gauge, pts, 11, '#e2473f', 0);
  for (const sx of [-1, 1]) line(a, [{ x: sx * 150, y: 34 }, { x: sx * 196, y: 58 }], 9, '#ffd166', 14);
}
// CHIP PENGHITUNG (PCB)
{
  const a = part('chip', -6, -128, 44);
  plate(a, 440, 168, 32, '#14532d');
  for (let i = 0; i < 9; i++) { const x = -160 + i * 40; rrect(a, 18, 26, 5, '#ffd166', { translate: { x, y: -94, z: 2 } }); rrect(a, 18, 26, 5, '#ffd166', { translate: { x, y: 94, z: 2 } }); }
  rrect(a, 196, 124, 18, '#1b1b2b', { translate: { x: -64, z: 14 } });
  rrect(a, 156, 88, 12, '#2b2b44', { translate: { x: -64, z: 20 } });
  dot(a, -124, -28, 28, 17, '#ffd166');
  for (let i = 0; i < 3; i++) rrect(a, 92 - i * 18, 14, 7, '#7dff9a', { translate: { x: -50, y: -2 + i * 28, z: 28 } });
  for (const [x, y] of [[116, -42], [168, -42], [116, 28], [168, 28]]) { rrect(a, 40, 52, 10, '#37b67a', { translate: { x, y, z: 12 } }); dot(a, x, y - 14, 22, 14, '#d8f2e2'); }
}
// LAYAR ANGKA
let digits;
{
  const a = part('layar', 118, 66, 40);
  plate(a, 430, 158, 34, '#23233a');
  rrect(a, 384, 116, 24, '#0d2b1e', { translate: { z: 12 } });
  digits = new Zdog.Anchor({ addTo: a, translate: { x: -12, z: 26 } });
  // angka "1.000" dari batang digital sederhana
  const seg7 = (x, on) => {
    const segs = [[0,-38,44,11],[-24,-18,11,36],[24,-18,11,36],[0,0,44,11],[-24,20,11,36],[24,20,11,36],[0,40,44,11]];
    segs.forEach(([dx, dy, w, h], i) => { if (on.includes(i)) rrect(digits, w, h, 5, '#7dff9a', { translate: { x: x + dx, y: dy } }); });
  };
  seg7(-150, [2, 5]);                  // 1
  dot(digits, -84, 40, 0, 17, '#7dff9a');
  seg7(-30, [0, 1, 2, 4, 5, 6]);      // 0
  seg7(52, [0, 1, 2, 4, 5, 6]);       // 0
  seg7(134, [0, 1, 2, 4, 5, 6]);      // 0
  rrect(a, 92, 22, 11, '#ffd166', { translate: { x: 132, y: -58, z: 20 } });
}
// BATERAI
{
  const a = part('baterai', 196, 252, 32);
  plate(a, 360, 128, 58, '#1d6a4a');
  rrect(a, 318, 94, 46, '#2e9e6b', { translate: { z: 8 } });
  rrect(a, 38, 50, 12, '#c8ccd4', { translate: { x: 196, z: 4 } });
  rrect(a, 206, 62, 16, '#7dff9a', { translate: { x: -32, z: 16 } });
  line(a, [{ x: -16, y: -38 }, { x: -44, y: 4 }, { x: -4, y: 4 }, { x: -30, y: 42 }], 15, '#fff3b0', 24);
}
// CASING + KAKI + SEGEL TERA
let segel;
{
  const a = part('casing', 252, 442, 26);
  plate(a, 540, 252, 52, '#e8e2d4');
  rrect(a, 486, 204, 42, '#f7f2e4', { translate: { z: 10 } });
  for (let i = 0; i < 4; i++) {
    const c = ['#e2473f', '#ffd23a', '#37b67a', '#57b6ff'][i];
    rrect(a, 72, 40, 16, c, { translate: { x: -162 + i * 108, y: 58, z: 22 } });
  }
  segel = new Zdog.Anchor({ addTo: a, translate: { x: 178, y: -58, z: 30 } });
  dot(segel, 0, 0, 0, 104, '#e2473f');
  dot(segel, 0, 0, 8, 76, '#c22a2a');
  line(segel, [{ x: -26, y: 2 }, { x: -8, y: 22 }, { x: 30, y: -24 }], 15, '#ffffff', 14);
  for (const sx of [-1, 1]) rrect(a, 96, 44, 18, '#3a3a4a', { translate: { x: sx * 178, y: 142, z: 4 } });
}
const clamp01 = v => Math.max(0, Math.min(1, v));
const ease = v => { v = clamp01(v); return v * v * (3 - 2 * v); };
const easeOutBack = v => { v = clamp01(v); const c = 1.35; return 1 + (c + 1) * Math.pow(v - 1, 3) + c * Math.pow(v - 1, 2); };
const easeInOut = v => { v = clamp01(v); return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; };
const segAt = t => SEGS.find(s => t >= s.start && t < s.end + 0.14) || SEGS[SEGS.length - 1];
const ACTIVE = { 2: 'loadcell', 3: 'chip', 4: 'loadcell', 5: 'piringan', 6: 'casing' };
const ORDER = ['piringan', 'loadcell', 'chip', 'layar', 'baterai', 'casing'];
const T_IN = 4.8, T_OUT = 23.025;
function partExplode(t, name) {
  const idx = ORDER.indexOf(name); if (idx < 0) return ease((t - 5.35) / 1.1) * (1 - ease((t - 22.2) / 0.75));
  const dOut = idx * 0.09, dIn = (ORDER.length - 1 - idx) * 0.06;
  if (t < 5.35 + dOut) return 0;
  if (t < 6.45 + dOut) return easeOutBack((t - 5.35 - dOut) / 1.1);
  if (t < 22.2 + dIn) return 1;
  if (t < 22.95 + dIn) return 1 - easeInOut((t - 22.2 - dIn) / 0.75);
  return 0;
}
function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function drawFrame(t) {
  const seg = segAt(t);
  const activeName = ACTIVE[seg.i];
  const e = ease((t - 5.35) / 1.1) * (1 - ease((t - 22.2) / 0.75));
  const w = activeName ? ease((t - seg.start) / 0.4) * ease((seg.end + 0.14 - t) / 0.4) : 0;
  const zoomIn = 0.82 + 0.18 * ease((t - T_IN) / 0.55);
  const zoomOut = 1 - 0.16 * ease((t - (T_OUT - 0.31)) / 0.31);
  const scale = zoomIn * zoomOut;
  mouse.scale = { x: scale, y: scale, z: 1 };
  mouse.rotate.y = Math.sin(t * 0.85) * 0.16 * (1 - e * 0.55) + e * 0.06;
  mouse.rotate.x = -0.06 + Math.sin(t * 0.6) * 0.03;
  mouse.rotate.z = Math.sin(t * 0.9) * 0.014;
  mouse.translate.y = 40 + (Math.sin(t * 1.5) * 7 + Math.sin(t * 2.4 + 1) * 3) * (1 - e * 0.4);
  for (const [name, P] of Object.entries(parts)) {
    const pe = partExplode(t, name);
    const isActive = name === activeName;
    const pulse = 1 + (isActive ? w * (0.06 + Math.sin(t * 5.2) * 0.018) : 0);
    const base = 1;
    P.anchor.scale = { x: pulse * base, y: pulse * base, z: 1 };
    const idle = pe > 0.98 && pe < 1.02 && name !== 'base' ? Math.sin(t * 1.7 + ORDER.indexOf(name) * 1.15) * 4 * e : 0;
    P.anchor.translate.y = P.assembledY + (P.explodedY - P.assembledY) * pe + idle;
    P.anchor.translate.z = (name === 'base' ? -45 : P.z * (1 - clamp01(pe)) + P.z * 0.55 * clamp01(pe)) + (isActive ? 55 * w : 0);
    P.anchor.rotate.y = Math.sin(t * 0.8 + ORDER.indexOf(name)) * 0.04 * e;
  }
  if (basePlate) { const cs = 1 - 0.52 * e; basePlate.scale = { x: cs, y: cs, z: 1 }; }
  // detail dalam disembunyikan saat masih utuh (Zdog tanpa depth buffer)
  const setVis = (anc, v) => { (anc.children || []).forEach(c => { if ('visible' in c) c.visible = v; setVis(c, v); }); };
  for (const name of ['chip', 'baterai']) setVis(parts[name].anchor, partExplode(t, name) > 0.12);
  // animasi khas tiap bagian
  const bend = seg.i === 2 || seg.i === 4 ? Math.sin(t * 7) * 0.05 : Math.sin(t * 2.2) * 0.02;
  if (gauge) gauge.scale = { x: 1, y: 1 + bend * 2.2, z: 1 };
  if (oranges) oranges.translate.y = seg.i === 5 ? Math.abs(Math.sin(t * 6)) * -10 : Math.sin(t * 1.8) * 3;
  if (segel) { const s2 = seg.i === 6 ? 1 + Math.max(0, Math.sin(t * 6)) * 0.16 : 1; segel.scale = { x: s2, y: s2, z: 1 }; }
  if (digits) { digits.translate.x = -12 + (seg.i === 4 ? Math.sin(t * 13) * 3 : 0); digits.scale = { x: 0.92, y: 0.92, z: 1 }; }
  if (segel) setVis(segel, partExplode(t, 'casing') > 0.12);
  const main = createCanvas(W, H); const g = main.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#2a1a0e'); grad.addColorStop(0.6, '#3d2812'); grad.addColorStop(1, '#1d1208');
  g.fillStyle = grad; g.fillRect(0, 0, W, H);
  // tenda lapak bergaris di atas
  for (let i = 0; i < 8; i++) {
    g.fillStyle = i % 2 ? '#f7f2e4' : '#e2473f';
    g.beginPath(); g.moveTo(i * 140 - 20, 0); g.lineTo(i * 140 + 120, 0); g.lineTo(i * 140 + 96, 92); g.lineTo(i * 140 + 4, 92); g.closePath(); g.fill();
    g.beginPath(); g.arc(i * 140 + 50, 92, 46, 0, Math.PI); g.fill();
  }
  for (const [x, y, r, c] of [[150, 520, 180, 'rgba(255,176,42,0.10)'], [950, 760, 220, 'rgba(125,255,154,0.07)'], [880, 340, 110, 'rgba(255,209,102,0.09)']]) {
    g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  }
  const glow = g.createRadialGradient(W / 2, 900, 60, W / 2, 900, 620);
  glow.addColorStop(0, 'rgba(255,196,86,0.14)'); glow.addColorStop(1, 'rgba(255,196,86,0)');
  g.fillStyle = glow; g.fillRect(0, 200, W, 1400);
  // meja lapak kayu
  g.fillStyle = '#5a3d1e'; g.fillRect(0, 1440, W, 480);
  g.fillStyle = '#8a5f30'; g.fillRect(0, 1440, W, 16);
  g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 5;
  for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(0, 1440 + i * 118); g.lineTo(W, 1440 + i * 118); g.stroke(); }
  g.fillStyle = 'rgba(0,0,0,0.32)'; g.beginPath(); g.ellipse(W / 2, 1478, 350, 44, 0, 0, TAU); g.fill();
  // karung beras kiri (props)
  g.save(); g.translate(148, 1330);
  g.fillStyle = '#c8a878'; roundRect(g, -104, -128, 208, 256, 52); g.fill();
  g.fillStyle = '#a8875a'; roundRect(g, -104, -128, 208, 54, 26); g.fill();
  g.fillStyle = '#7a5a30'; g.font = '700 44px Poppins, sans-serif'; g.textAlign = 'center';
  g.fillText('BERAS', 0, 8); g.fillText('5 KG', 0, 62);
  g.restore();
  // tumpukan koin + uang kanan (props)
  g.save(); g.translate(922, 1380);
  for (let i = 0; i < 4; i++) {
    g.fillStyle = i % 2 ? '#e8a81c' : '#ffd23a';
    g.beginPath(); g.ellipse(0, -i * 30, 92, 30, 0, 0, TAU); g.fill();
    g.strokeStyle = '#a8741a'; g.lineWidth = 5; g.stroke();
  }
  g.fillStyle = '#7a4a08'; g.font = '700 46px Poppins, sans-serif'; g.textAlign = 'center';
  g.fillText('Rp', 0, -78);
  g.fillStyle = '#37b67a'; roundRect(g, -118, -262, 236, 104, 14); g.fill();
  g.strokeStyle = '#1d6a4a'; g.lineWidth = 6; roundRect(g, -118, -262, 236, 104, 14); g.stroke();
  g.fillStyle = '#eafff2'; g.font = '700 52px Poppins, sans-serif';
  g.fillText('100', 0, -192);
  g.restore();
  // objek Zdog timbangan (wajib: render graph + tempel canvas illo)
  illo.updateRenderGraph();
  g.drawImage(illoCanvas, 0, 0);
  // label pill
  const label = seg.label;
  const pop = easeOutBack((t - seg.start) / 0.38);
  const fade = clamp01((t - seg.start) / 0.22) * clamp01((seg.end + 0.14 - t) / 0.22);
  g.save(); g.globalAlpha = Math.max(0, Math.min(1, fade));
  g.translate(W / 2, 238); g.scale(0.82 + 0.18 * pop, 0.82 + 0.18 * pop);
  g.font = '700 56px Poppins, sans-serif';
  const lw = g.measureText(label).width + 84;
  g.fillStyle = 'rgba(0,0,0,0.35)'; roundRect(g, -lw / 2, -42, lw, 96, 48); g.fill();
  g.fillStyle = '#ffd23a'; roundRect(g, -lw / 2, -48, lw, 96, 48); g.fill();
  g.fillStyle = '#3a1c04'; g.textAlign = 'center'; g.textBaseline = 'middle';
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
    g.strokeStyle = 'rgba(5,14,26,0.92)'; g.lineWidth = 15; g.strokeText(l, W / 2, y);
    g.shadowBlur = 0; g.shadowOffsetY = 0; g.fillStyle = '#ffffff'; g.fillText(l, W / 2, y);
  });
  g.restore();
  return main;
}
const args = process.argv.slice(2);
const opt = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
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
  const from = parseInt(opt('--from') || '144'), to = parseInt(opt('--to') || '690');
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
