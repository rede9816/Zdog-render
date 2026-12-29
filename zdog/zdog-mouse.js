// Zdog mouse wireless terurai — segmen tengah kombinasi 2.5D+Zdog. Frame global 140..655 (t 4.667..21.833).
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
const mouse = new Zdog.Anchor({ addTo: illo, translate: { y: 40 } });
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
// BASE (backdrop, mengecil saat terurai)
let basePlate;
{
  const a = part('base', 0, 0, -60);
  basePlate = new Zdog.Anchor({ addTo: a });
  plate(basePlate, 480, 640, 200, '#1d2438');
  rrect(basePlate, 428, 588, 176, '#2b3550', { translate: { z: 8 } });
  for (const [x, y] of [[-170, -250], [170, -250], [-170, 250], [170, 250]]) dot(basePlate, x, y, 16, 18, '#8d99ae');
}
// CASING ATAS + TOMBOL KLIK
{
  const a = part('casing', -160, -478, 60);
  plate(a, 460, 300, 150, '#2b2b44');
  rrect(a, 410, 256, 128, '#3d4a6e', { translate: { z: 10 } });
  line(a, [{ x: 0, y: -128 }, { x: 0, y: 40 }], 9, '#14142a', 20); // garis pisah klik kiri-kanan
  line(a, [{ x: -205, y: 52 }, { x: 205, y: 52 }], 8, '#232c44', 20);
  dot(a, 0, 104, 20, 34, '#57b6ff'); dot(a, 0, 104, 26, 16, '#d8f2ff'); // logo menyala
  for (const sx of [-1, 1]) line(a, [{ x: sx * 150, y: -96 }, { x: sx * 118, y: 20 }], 7, '#5a6c96', 18);
}
// SCROLL WHEEL
let wheel;
{
  const a = part('scroll', -235, -302, 55);
  rrect(a, 300, 92, 44, '#232c44', { translate: { z: -6 } });
  wheel = new Zdog.Cylinder({ addTo: a, diameter: 118, length: 72, stroke: false, color: '#ffd23a', backface: '#c98f1c', rotate: { z: TAU / 4 }, translate: { z: 22 } });
  for (let i = -2; i <= 2; i++) line(a, [{ x: i * 26, y: -52 }, { x: i * 26, y: 52 }], 8, '#a8741a', 62);
  for (const sx of [-1, 1]) { rrect(a, 54, 64, 14, '#8d99ae', { translate: { x: sx * 128, z: 14 } }); dot(a, sx * 128, 0, 24, 18, '#2b3550'); }
  line(a, [{ x: -190, y: 34 }, { x: -120, y: 34 }], 8, '#57b6ff', 10);
  line(a, [{ x: 120, y: 34 }, { x: 190, y: 34 }], 8, '#57b6ff', 10);
}
// SWITCH KLIK
let plungerL, plungerR;
{
  const a = part('switch', -60, -148, 48);
  plate(a, 400, 140, 36, '#14532d');
  for (let i = 0; i < 8; i++) rrect(a, 16, 26, 5, '#ffd166', { translate: { x: -154 + i * 44, y: 82, z: 2 } });
  const mk = (x, c) => {
    const g = new Zdog.Anchor({ addTo: a, translate: { x } });
    rrect(g, 118, 96, 18, '#1b1b2b', { translate: { z: 14 } });
    rrect(g, 92, 70, 14, '#2b2b44', { translate: { z: 20 } });
    const p = rrect(g, 44, 34, 10, c, { translate: { y: -58, z: 24 } });
    dot(g, -30, 22, 28, 15, '#c8ccd4'); dot(g, 30, 22, 28, 15, '#c8ccd4');
    return p;
  };
  plungerL = mk(-104, '#ff5a5a'); plungerR = mk(104, '#57b6ff');
  line(a, [{ x: -40, y: 30 }, { x: 40, y: 30 }], 8, '#ffd166', 12);
}
// CHIP + WIRELESS
let arcs = [];
{
  const a = part('chip', 0, 18, 40);
  plate(a, 420, 190, 36, '#14532d');
  for (let i = 0; i < 9; i++) { const x = -160 + i * 40; rrect(a, 18, 28, 5, '#ffd166', { translate: { x, y: -106, z: 2 } }); rrect(a, 18, 28, 5, '#ffd166', { translate: { x, y: 106, z: 2 } }); }
  rrect(a, 180, 138, 20, '#1b1b2b', { translate: { x: -70, z: 14 } });
  rrect(a, 142, 102, 14, '#2b2b44', { translate: { x: -70, z: 20 } });
  dot(a, -122, -30, 28, 17, '#ffd166');
  for (let i = 0; i < 3; i++) rrect(a, 84 - i * 16, 14, 7, '#7ee2ff', { translate: { x: -58, y: -4 + i * 28, z: 28 } });
  // antena wireless + gelombang
  line(a, [{ x: 92, y: 44 }, { x: 92, y: -40 }], 10, '#c8ccd4', 16);
  dot(a, 92, -52, 18, 22, '#57b6ff');
  for (let i = 0; i < 3; i++) {
    const arc = new Zdog.Ellipse({ addTo: a, diameter: 66 + i * 52, quarters: 1, stroke: 9, color: '#57b6ff', rotate: { z: -TAU / 8 }, translate: { x: 92, y: -52, z: 14 } });
    arcs.push(arc);
  }
  for (const sx of [-1, 1]) for (let i = 0; i < 2; i++) {
    line(a, [{ x: sx * 150, y: -40 + i * 70 }, { x: sx * 182, y: -40 + i * 70 }], 8, '#ffd166', 10);
    dot(a, sx * 182, -40 + i * 70, 12, 14, '#fff3b0');
  }
}
// BATERAI
{
  const a = part('baterai', 40, 192, 32);
  plate(a, 380, 150, 66, '#1d6a4a');
  rrect(a, 336, 112, 52, '#2e9e6b', { translate: { z: 8 } });
  rrect(a, 40, 56, 12, '#c8ccd4', { translate: { x: 208, z: 4 } });
  rrect(a, 220, 72, 18, '#7dff9a', { translate: { x: -34, z: 16 } });
  line(a, [{ x: -18, y: -44 }, { x: -48, y: 6 }, { x: -6, y: 6 }, { x: -34, y: 48 }], 16, '#fff3b0', 24);
  for (const sx of [-1, 1]) dot(a, sx * 140, -42, 18, 16, '#0f3d2a');
}
// SENSOR OPTIK (bawah)
let lens, lensHalo;
{
  const a = part('sensor', 190, 362, 24);
  plate(a, 420, 190, 84, '#23233a');
  for (const [x, y] of [[-168, -62], [168, -62], [-168, 62], [168, 62]]) rrect(a, 74, 34, 16, '#3a3a5c', { translate: { x, y, z: 10 } });
  new Zdog.Ellipse({ addTo: a, diameter: 150, stroke: 9, color: '#3a3a5c', translate: { z: 12 } });
  lensHalo = dot(a, 0, 0, 12, 108, '#7a1e1e');
  lens = dot(a, 0, 0, 22, 64, '#ff3b30');
  dot(a, -14, -14, 30, 18, '#ffc9c4');
  dot(a, 0, 0, 28, 24, '#5c0f0f');
  for (const sx of [-1, 1]) rrect(a, 48, 24, 12, '#ffd166', { translate: { x: sx * 128, y: 0, z: 12 } });
}
const clamp01 = v => Math.max(0, Math.min(1, v));
const ease = v => { v = clamp01(v); return v * v * (3 - 2 * v); };
const easeOutBack = v => { v = clamp01(v); const c = 1.35; return 1 + (c + 1) * Math.pow(v - 1, 3) + c * Math.pow(v - 1, 2); };
const easeInOut = v => { v = clamp01(v); return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; };
const segAt = t => SEGS.find(s => t >= s.start && t < s.end + 0.14) || SEGS[SEGS.length - 1];
const ACTIVE = { 2: 'sensor', 3: 'chip', 4: 'chip', 5: 'switch', 6: 'scroll' };
const ORDER = ['casing', 'scroll', 'switch', 'chip', 'baterai', 'sensor'];
const T_IN = 4.667, T_OUT = 21.877;
function partExplode(t, name) {
  const idx = ORDER.indexOf(name); if (idx < 0) return ease((t - 5.2) / 1.1) * (1 - ease((t - 21.05) / 0.75));
  const dOut = idx * 0.09, dIn = (ORDER.length - 1 - idx) * 0.06;
  if (t < 5.2 + dOut) return 0;
  if (t < 6.3 + dOut) return easeOutBack((t - 5.2 - dOut) / 1.1);
  if (t < 21.05 + dIn) return 1;
  if (t < 21.8 + dIn) return 1 - easeInOut((t - 21.05 - dIn) / 0.75);
  return 0;
}
function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function drawFrame(t) {
  const seg = segAt(t);
  const activeName = ACTIVE[seg.i];
  const e = ease((t - 5.2) / 1.1) * (1 - ease((t - 21.05) / 0.75));
  const w = activeName ? ease((t - seg.start) / 0.4) * ease((seg.end + 0.14 - t) / 0.4) : 0;
  const zoomIn = 0.82 + 0.18 * ease((t - T_IN) / 0.55);
  const zoomOut = 1 - 0.16 * ease((t - (T_OUT - 0.31)) / 0.31);
  const scale = zoomIn * zoomOut;
  mouse.scale = { x: scale, y: scale, z: 1 };
  mouse.rotate.y = Math.sin(t * 0.85) * 0.30 * (1 - e * 0.55) + e * 0.10;
  mouse.rotate.x = -0.06 + Math.sin(t * 0.6) * 0.03;
  mouse.rotate.z = Math.sin(t * 0.9) * 0.014;
  mouse.translate.y = 40 + (Math.sin(t * 1.5) * 7 + Math.sin(t * 2.4 + 1) * 3) * (1 - e * 0.4);
  for (const [name, P] of Object.entries(parts)) {
    const pe = partExplode(t, name);
    const isActive = name === activeName;
    const pulse = 1 + (isActive ? w * (0.06 + Math.sin(t * 5.2) * 0.018) : 0);
    const base = name === 'casing' ? 1 - 0.30 * clamp01(pe) : 1;
    P.anchor.scale = { x: pulse * base, y: pulse * base, z: 1 };
    const idle = pe > 0.98 && pe < 1.02 && name !== 'base' ? Math.sin(t * 1.7 + ORDER.indexOf(name) * 1.15) * 4 * e : 0;
    P.anchor.translate.y = P.assembledY + (P.explodedY - P.assembledY) * pe + idle;
    P.anchor.translate.z = (name === 'base' ? -45 : P.z * (1 - clamp01(pe)) + P.z * 0.55 * clamp01(pe)) + (isActive ? 55 * w : 0);
    P.anchor.rotate.y = Math.sin(t * 0.8 + ORDER.indexOf(name)) * 0.04 * e;
  }
  if (basePlate) { const cs = 1 - 0.52 * e; basePlate.scale = { x: cs, y: cs, z: 1 }; }
  // detail dalam disembunyikan saat masih utuh (Zdog tanpa depth buffer)
  const setVis = (anc, v) => { (anc.children || []).forEach(c => { if ('visible' in c) c.visible = v; setVis(c, v); }); };
  for (const name of ['switch', 'chip', 'baterai', 'sensor']) setVis(parts[name].anchor, partExplode(t, name) > 0.12);
  // animasi khas tiap bagian
  const scan = 0.5 + 0.5 * Math.sin(t * 9);
  if (lens) { const s = 0.9 + scan * 0.3; lens.scale = { x: s, y: s, z: 1 }; }
  if (lensHalo) { const s = 0.85 + scan * 0.55; lensHalo.scale = { x: s, y: s, z: 1 }; }
  arcs.forEach((arc, i) => { const s = 0.85 + 0.3 * (0.5 + 0.5 * Math.sin(t * 6 - i * 1.1)); arc.scale = { x: s, y: s, z: 1 }; });
  if (wheel) wheel.rotate.x = seg.i === 6 ? t * 4.5 : Math.sin(t * 1.2) * 0.4;
  const click = seg.i === 5 ? Math.max(0, Math.sin(t * 10)) : 0;
  if (plungerL) plungerL.translate.y = -58 + click * 10;
  if (plungerR) plungerR.translate.y = -58 + Math.max(0, Math.sin(t * 10 + Math.PI)) * (seg.i === 5 ? 10 : 0);
  const main = createCanvas(W, H); const g = main.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#0e1a30'); grad.addColorStop(0.6, '#16294a'); grad.addColorStop(1, '#0a1424');
  g.fillStyle = grad; g.fillRect(0, 0, W, H);
  for (const [x, y, r, c] of [[150, 420, 180, 'rgba(87,182,255,0.10)'], [950, 700, 220, 'rgba(126,226,255,0.07)'], [880, 260, 110, 'rgba(255,209,102,0.08)']]) {
    g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  }
  const glow = g.createRadialGradient(W / 2, 900, 60, W / 2, 900, 620);
  glow.addColorStop(0, 'rgba(87,182,255,0.13)'); glow.addColorStop(1, 'rgba(87,182,255,0)');
  g.fillStyle = glow; g.fillRect(0, 200, W, 1400);
  // permukaan meja + mousepad
  g.fillStyle = '#1a2c44'; g.fillRect(0, 1430, W, 490);
  g.fillStyle = '#2a4468'; g.fillRect(0, 1430, W, 14);
  g.fillStyle = '#101c30'; roundRect(g, 190, 1408, 700, 120, 34); g.fill();
  g.strokeStyle = '#57b6ff'; g.lineWidth = 5; roundRect(g, 190, 1408, 700, 120, 34); g.stroke();
  g.fillStyle = 'rgba(0,0,0,0.30)'; g.beginPath(); g.ellipse(W / 2, 1465, 330, 42, 0, 0, TAU); g.fill();
  // keyboard sebagian, kiri (props)
  g.save(); g.translate(150, 1320); g.rotate(-0.06);
  g.fillStyle = '#141c2e'; roundRect(g, -150, -86, 300, 172, 22); g.fill();
  for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) {
    g.fillStyle = (r * 5 + i) % 7 === 0 ? '#57b6ff' : '#2b3a58';
    roundRect(g, -132 + i * 56, -68 + r * 52, 44, 40, 9); g.fill();
  }
  g.restore();
  // dongle USB kanan (props) + gelombang ke mouse
  g.save(); g.translate(922, 1330); g.rotate(0.12);
  g.fillStyle = '#c8ccd4'; roundRect(g, -34, -118, 68, 62, 8); g.fill();
  g.fillStyle = '#8d99ae'; roundRect(g, -22, -106, 44, 16, 4); g.fill();
  g.fillStyle = '#1b2438'; roundRect(g, -52, -58, 104, 128, 26); g.fill();
  g.fillStyle = '#57b6ff'; g.beginPath(); g.arc(0, -6, 15, 0, TAU); g.fill();
  g.fillStyle = '#7ee2ff'; roundRect(g, -30, 30, 60, 13, 6); g.fill();
  g.restore();
  g.strokeStyle = 'rgba(87,182,255,0.75)'; g.lineWidth = 8; g.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const r = 46 + i * 40 + Math.sin(t * 6 - i) * 5;
    g.beginPath(); g.arc(922, 1212, r, Math.PI * 0.95, Math.PI * 1.45); g.stroke();
  }
  // objek Zdog mouse (wajib: render graph + tempel canvas illo)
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
  g.fillStyle = '#7ee2ff'; roundRect(g, -lw / 2, -48, lw, 96, 48); g.fill();
  g.fillStyle = '#0e1a30'; g.textAlign = 'center'; g.textBaseline = 'middle';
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
  const from = parseInt(opt('--from') || '140'), to = parseInt(opt('--to') || '655');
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
