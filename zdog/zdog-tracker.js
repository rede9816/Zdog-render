// Zdog tracker koin terurai — segmen tengah tracker-tas. Frame global 662..965.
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
const obj = new Zdog.Anchor({ addTo: illo, translate: { y: 20 } });
function shade(hex, amt) { const n = parseInt(hex.slice(1), 16); const f = v => Math.max(0, Math.min(255, v + amt)); return '#' + ((f(n >> 16) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255)).toString(16).padStart(6, '0'); }
function rrect(addTo, w, h, r, color, o = {}) { return new Zdog.RoundedRect(Object.assign({ addTo, width: w, height: h, cornerRadius: r, stroke: 6, fill: true, color }, o)); }
function dot(addTo, x, y, z, d, color) { return new Zdog.Ellipse({ addTo, diameter: d, stroke: d * 0.55, fill: true, color, translate: { x, y, z } }); }
function disc(addTo, x, y, z, outer, color) { return new Zdog.Ellipse({ addTo, diameter: outer * 0.62, stroke: outer * 0.38, fill: true, color, translate: { x, y, z } }); }
function ring(addTo, x, y, z, d, stroke, color) { return new Zdog.Ellipse({ addTo, diameter: d, stroke, fill: false, color, translate: { x, y, z } }); }
function line(addTo, pts, stroke, color, z = 0) { return new Zdog.Shape({ addTo, path: pts, stroke, color, translate: { z } }); }
function plate(a, w, h, r, color) { rrect(a, w, h, r, shade(color, -45), { translate: { x: 14, y: 16, z: -18 } }); rrect(a, w, h, r, color, {}); }
const parts = {};
function part(name, assembledY, explodedY, z) { const a = new Zdog.Anchor({ addTo: obj }); parts[name] = { anchor: a, assembledY, explodedY, z }; return a; }
// BASE backdrop plate
let basePlate;
{ const a = part('base', -40, -40, -60); basePlate = new Zdog.Anchor({ addTo: a });
  plate(basePlate, 560, 780, 60, '#16283e'); rrect(basePlate, 508, 728, 48, '#1d3654', { translate: { z: 8 } });
  for (const [x, y] of [[-222,-342],[222,-342],[-222,342],[222,342]]) dot(basePlate, x, y, 16, 18, '#ffd23a'); }
// GELOMBANG BLUETOOTH: busur + titik sinyal
let gelombangDots = [];
{ const a = part('gelombang', -430, -700, 58);
  const arc = (r, c, z) => { const pts = [];
    for (let i = 0; i <= 16; i++) { const t = Math.PI * (0.15 + 0.7 * i / 16);
      pts.push({ x: Math.cos(t) * r, y: 92 - Math.sin(t) * r }); }
    line(a, pts, 24, c, z); };
  arc(230, '#57b6ff', 16); arc(168, '#2b7de0', 22); arc(106, '#bfe6ff', 28);
  gelombangDots.push(dot(a, 0, 104, 36, 40, '#ff5a5a'));
  for (const [x, y, c] of [[-262,-36,'#7ee2ff'],[262,-52,'#7dff9a'],[-196,-150,'#57b6ff'],[208,-168,'#ffd23a']])
    gelombangDots.push(dot(a, x, y, 30, 30, c)); }
// PIN LOKASI merah melayang kanan atas
{ const a = part('pin', -430, -625, 70);
  const px = 345;
  disc(a, px, -30, 20, 150, '#e2303a');
  line(a, [{ x: px - 52, y: 28 }, { x: px, y: 128 }, { x: px + 52, y: 28 }], 44, '#e2303a', 14);
  dot(a, px, -38, 44, 62, '#ffffff');
  ring(a, px, 168, 10, 150, 14, '#ff5a5a'); ring(a, px, 168, 6, 230, 10, 'rgba(255,90,90,0.55)'); }
// CASING ATAS: cakram putih logo Bluetooth
{ const a = part('casingAtas', -268, -455, 62);
  disc(a, 14, 18, -16, 330, '#9fb2c8');
  disc(a, 0, 0, 0, 330, '#f2f4f8');
  ring(a, 0, 0, 26, 272, 14, '#c8d2e0');
  disc(a, 0, -26, 34, 150, '#2b7de0');
  // simbol Bluetooth sederhana dari garis putih
  line(a, [{ x: -22, y: -96 }, { x: 34, y: -60 }, { x: -22, y: -24 }, { x: -22, y: -96 }], 15, '#ffffff', 52);
  line(a, [{ x: -22, y: -60 }, { x: 34, y: -96 }], 15, '#ffffff', 52);
  line(a, [{ x: -22, y: -60 }, { x: 34, y: -24 }], 15, '#ffffff', 52);
  dot(a, 96, 96, 40, 30, '#ff3b30');
  rrect(a, 104, 24, 12, '#d8e2ee', { translate: { x: -74, y: 108, z: 36 } }); }
// CHIP: PCB hijau + chip Bluetooth + antena
let chipBT;
{ const a = part('chip', -108, -238, 56);
  plate(a, 600, 190, 30, '#14532d');
  for (let i = 0; i < 4; i++) line(a, [{x:-272,y:-62+i*40},{x:272,y:-62+i*40}], 5, '#7dff9a', 10);
  chipBT = rrect(a, 220, 138, 16, '#14141f', { translate: { x: -110, z: 24 } });
  rrect(a, 140, 82, 10, '#2b7de0', { translate: { x: -110, z: 40 } });
  rrect(a, 84, 28, 8, '#ffffff', { translate: { x: -110, y: -16, z: 52 } });
  dot(a, -184, -48, 54, 15, '#ffffff');
  for (let i = 0; i < 6; i++) rrect(a, 13, 28, 4, '#e8c84a', { translate: { x: -200 + i * 36, y: 80, z: 14 } });
  // antena zigzag kanan
  line(a, [{x:96,y:52},{x:150,y:-52},{x:196,y:52},{x:248,y:-52}], 16, '#ffd23a', 30);
  dot(a, 248, -52, 36, 26, '#ff5a5a');
  for (const [x, y] of [[96,66],[176,66]]) { dot(a, x, y, 26, 40, '#2a7ab5'); dot(a, x, y, 40, 23, '#57b6ff'); } }
// BATERAI KOIN perak
{ const a = part('baterai', 42, -52, 52);
  disc(a, 12, 16, -14, 272, '#7a8698');
  disc(a, 0, 0, 0, 272, '#d8e2ee');
  ring(a, 0, 0, 24, 212, 12, '#9aa6b8');
  ring(a, 0, 0, 28, 156, 9, '#b8c4d4');
  rrect(a, 150, 34, 10, '#7a8698', { translate: { y: -52, z: 34 } });
  rrect(a, 104, 28, 9, '#9aa6b8', { translate: { y: 6, z: 34 } });
  line(a, [{x:-34,y:72},{x:34,y:72}], 18, '#e2303a', 36);
  line(a, [{x:0,y:38},{x:0,y:106}], 18, '#e2303a', 36); }
// CASING BAWAH: mangkuk putih + kontak emas
let ledTr;
{ const a = part('casingBawah', 208, 188, 48);
  disc(a, 12, 16, -14, 330, '#8a9ab0');
  disc(a, 0, 0, 0, 330, '#e8eef6');
  disc(a, 0, 0, 18, 252, '#c8d2e0');
  disc(a, 0, 0, 30, 196, '#dde6f0');
  for (const x of [-84, 0, 84]) rrect(a, 46, 18, 8, '#e8c84a', { translate: { x, y: 92, z: 40 } });
  ledTr = dot(a, 0, -92, 44, 30, '#ff3b30');
  for (const x of [-112, 112]) dot(a, x, -46, 40, 18, '#3d4a6e'); }
// TAS / meja bawah
{ const a = part('meja', 356, 440, 44);
  rrect(a, 620, 210, 46, '#24365e', { translate: { z: 10 } });
  rrect(a, 620, 54, 20, '#2b7de0', { translate: { y: -82, z: 24 } });
  rrect(a, 300, 110, 30, '#1d2b4a', { translate: { y: 28, z: 26 } });
  rrect(a, 300, 22, 10, '#ffd23a', { translate: { y: -18, z: 38 } });
  for (const x of [-238, 238]) rrect(a, 44, 130, 14, '#16233f', { translate: { x, y: -130, z: 6 } }); }
const clamp01 = v => Math.max(0, Math.min(1, v));
const ease = v => { v = clamp01(v); return v * v * (3 - 2 * v); };
const easeOutBack = v => { v = clamp01(v); const c = 1.35; return 1 + (c + 1) * Math.pow(v - 1, 3) + c * Math.pow(v - 1, 2); };
const easeInOut = v => { v = clamp01(v); return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; };
const segAt = t => SEGS.find(s => t >= s.start && t < s.end + 0.12) || SEGS[SEGS.length - 1];
const ACTIVE = { 1: 'baterai', 2: 'gelombang', 3: 'pin', 4: 'chip' };
const ORDER = ['gelombang', 'pin', 'casingAtas', 'chip', 'baterai', 'casingBawah', 'meja'];
const T_IN = 662 / 30, T_OUT = 966 / 30, T_EXP = SEGS[0].start + 0.35, T_RE = 31.35;
function partExplode(t, name) {
  const idx = ORDER.indexOf(name);
  if (idx < 0) return ease((t - T_EXP) / 0.95) * (1 - ease((t - T_RE) / 0.72));
  const dOut = idx * 0.08, dIn = (ORDER.length - 1 - idx) * 0.05;
  if (t < T_EXP + dOut) return 0;
  if (t < T_EXP + 0.95 + dOut) return easeOutBack((t - T_EXP - dOut) / 0.95);
  if (t < T_RE + dIn) return 1;
  if (t < T_RE + 0.72 + dIn) return 1 - easeInOut((t - T_RE - dIn) / 0.72);
  return 0;
}
function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function drawFrame(t) {
  const seg = segAt(t), activeName = ACTIVE[seg.i];
  const e = ease((t - T_EXP) / 0.95) * (1 - ease((t - T_RE) / 0.72));
  const w = activeName ? ease((t - seg.start) / 0.4) * ease((seg.end + 0.12 - t) / 0.4) : 0;
  // zoom masuk pelan sepanjang segmen: skala 0.82 -> 0.895 (+9,1%)
  const zu = clamp01((t - T_IN) / (T_OUT - T_IN));
  const scale = 0.82 + 0.075 * (zu * zu * (3 - 2 * zu));
  obj.scale = { x: scale, y: scale, z: 1 };
  obj.rotate.y = Math.sin(t * 0.45) * 0.09 * (1 - e * 0.55) + e * 0.03;
  obj.rotate.x = -0.05 + Math.sin(t * 0.35) * 0.018;
  obj.rotate.z = Math.sin(t * 0.5) * 0.007;
  obj.translate.y = 20 + (Math.sin(t * 0.8) * 4 + Math.sin(t * 1.3 + 1) * 2) * (1 - e * 0.4);
  for (const [name, P] of Object.entries(parts)) {
    const pe = partExplode(t, name), isActive = name === activeName;
    const pulse = 1 + (isActive ? w * (0.025 + Math.sin(t * 2.6) * 0.008) : 0);
    P.anchor.scale = { x: pulse, y: pulse, z: 1 };
    const idle = pe > 0.98 && pe < 1.02 && name !== 'base' ? Math.sin(t * 1.7 + ORDER.indexOf(name) * 1.15) * 4 * e : 0;
    P.anchor.translate.y = P.assembledY + (P.explodedY - P.assembledY) * pe + idle;
    P.anchor.translate.z = (name === 'base' ? -45 : P.z * (1 - clamp01(pe)) + P.z * 0.55 * clamp01(pe)) + (isActive ? 55 * w : 0);
    P.anchor.rotate.y = Math.sin(t * 0.8 + ORDER.indexOf(name)) * 0.04 * e;
  }
  if (basePlate) { const cs = 1 - 0.72 * e; basePlate.scale = { x: cs, y: cs, z: 1 }; }
  const setVis = (anc, v) => { (anc.children || []).forEach(c => { if ('visible' in c) c.visible = v; setVis(c, v); }); };
  setVis(parts.chip.anchor, partExplode(t, 'chip') > 0.12);
  setVis(parts.baterai.anchor, partExplode(t, 'baterai') > 0.12);
  if (basePlate) setVis(basePlate, e < 0.45);
  if (chipBT) chipBT.color = (seg.i === 2 || seg.i === 4) && Math.sin(t * 8) > 0 ? '#2b3a5e' : '#14141f';
  if (ledTr) ledTr.color = Math.sin(t * 6) > 0 ? '#ff3b30' : '#7a1e1e';
  const main = createCanvas(W, H); const g = main.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#0a1830'); grad.addColorStop(0.6, '#122a44'); grad.addColorStop(1, '#060f1e');
  g.fillStyle = grad; g.fillRect(0, 0, W, H);
  // peta jalan latar: grid + rute titik lokasi
  g.strokeStyle = 'rgba(87,182,255,0.16)'; g.lineWidth = 5;
  for (let x = 60; x < W; x += 150) { g.beginPath(); g.moveTo(x, 300); g.lineTo(x - 80, 1460); g.stroke(); }
  for (let y = 380; y < 1460; y += 150) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y - 60); g.stroke(); }
  g.strokeStyle = 'rgba(255,90,90,0.85)'; g.lineWidth = 8; g.setLineDash([4, 26]); g.lineCap = 'round';
  g.beginPath(); g.moveTo(90, 1380);
  g.bezierCurveTo(330, 1150, 260, 880, 540, 760);
  g.bezierCurveTo(800, 650, 760, 460, 950, 360); g.stroke(); g.setLineDash([]);
  for (const [x, y] of [[90, 1380], [540, 760], [950, 360]]) {
    g.fillStyle = '#ff5a5a'; g.beginPath(); g.arc(x, y, 17, 0, TAU); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x, y, 7, 0, TAU); g.fill(); }
  // lantai bawah
  g.fillStyle = '#141e2c'; g.fillRect(0, 1452, W, 468);
  g.fillStyle = 'rgba(0,0,0,0.32)'; g.beginPath(); g.ellipse(W / 2, 1496, 350, 42, 0, 0, TAU); g.fill();
  const glow = g.createRadialGradient(W / 2, 920, 60, W / 2, 920, 650);
  glow.addColorStop(0, 'rgba(87,182,255,0.16)'); glow.addColorStop(1, 'rgba(87,182,255,0)');
  g.fillStyle = glow; g.fillRect(0, 220, W, 1420);
  illo.updateRenderGraph();
  g.drawImage(illoCanvas, 0, 0);
  // HP orang sekitar yang ditumpangi (seg numpang/lokasi)
  if (seg.label.includes('NUMPANG') || seg.label.includes('LOKASI') || seg.label.includes('RAMAI')) {
    const a = ease((t - seg.start) / 0.4);
    g.save(); g.globalAlpha = a;
    const phones = [[86, 1180, -0.08], [994, 1120, 0.08], [120, 620, 0.06]];
    phones.forEach(([x, y, r], i) => {
      g.save(); g.translate(x, y); g.rotate(r);
      g.fillStyle = '#1b1b2b'; roundRect(g, -52, -96, 104, 192, 16); g.fill();
      g.fillStyle = '#cfe9ff'; roundRect(g, -42, -82, 84, 150, 10); g.fill();
      g.fillStyle = '#e2303a'; g.beginPath(); g.arc(0, -28, 17, 0, TAU); g.fill();
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(0, -32, 7, 0, TAU); g.fill();
      g.fillStyle = '#2b7de0'; roundRect(g, -30, 12, 60, 14, 7); g.fill();
      g.fillStyle = '#57b6ff'; roundRect(g, -30, 38, 44, 14, 7); g.fill();
      g.restore();
      // gelombang ke tengah
      g.strokeStyle = 'rgba(87,182,255,0.8)'; g.lineWidth = 6;
      for (let k = 0; k < 2; k++) { g.beginPath();
        g.arc(x + (x < W / 2 ? 78 : -78), y - 60, 26 + k * 24 + Math.sin(t * 3 + i) * 4,
              x < W / 2 ? -0.9 : Math.PI - 0.9, x < W / 2 ? 0.9 : Math.PI + 0.9); g.stroke(); }
    });
    g.restore(); }
  // label pill
  const label = seg.label;
  const pop = easeOutBack((t - seg.start) / 0.38);
  const fade = clamp01((t - seg.start) / 0.22) * clamp01((seg.end + 0.12 - t) / 0.22);
  g.save(); g.globalAlpha = Math.max(0, Math.min(1, fade));
  g.translate(W / 2, 238); g.scale(0.94 + 0.06 * pop, 0.94 + 0.06 * pop);
  g.font = '700 54px Poppins, sans-serif';
  const lw = g.measureText(label).width + 84;
  g.fillStyle = 'rgba(0,0,0,0.35)'; roundRect(g, -lw / 2, -42, lw, 96, 48); g.fill();
  g.fillStyle = '#ff5a5a'; roundRect(g, -lw / 2, -48, lw, 96, 48); g.fill();
  g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(label, 0, 4); g.restore();
  // subtitle frameless
  const lines = seg.caption.split('\n');
  const capIn = ease((t - seg.start) / 0.3);
  g.save(); g.globalAlpha = Math.max(0, Math.min(1, fade));
  let capSize = 66; g.font = '700 ' + capSize + 'px Poppins, sans-serif';
  const widest = Math.max(...lines.map(l => g.measureText(l).width));
  if (widest > 972) { capSize = Math.floor(capSize * 972 / widest); g.font = '700 ' + capSize + 'px Poppins, sans-serif'; }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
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
const encode = (canvas, format, quality) => format === 'png' ? canvas.toBuffer('image/png') : canvas.toBuffer('image/jpeg', quality);
if (opt('--at') !== null) {
  const t = parseFloat(opt('--at')), out = opt('--out');
  const format = opt('--format') || (out.endsWith('.jpg') ? 'jpg' : 'png');
  fs.writeFileSync(out, encode(drawFrame(t), format, parseInt(opt('--quality') || '95', 10)));
  console.log('frame', t, '->', out);
} else if (opt('--frames')) {
  const dir = opt('--frames'); fs.mkdirSync(dir, { recursive: true });
  const from = parseInt(opt('--from') || '662'), to = parseInt(opt('--to') || '965');
  const format = opt('--format') || 'jpg', quality = parseInt(opt('--quality') || '95', 10);
  const ext = format === 'png' ? '.png' : '.jpg';
  for (let f = from; f <= to; f++) {
    const name = 'frame' + String(f).padStart(4, '0') + ext;
    fs.writeFileSync(path.join(dir, name), encode(drawFrame(f / FPS), format, quality));
  }
  console.log('frames', from, '-', to, '->', dir);
}
