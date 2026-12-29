// Zdog printer struk thermal terurai — segmen tengah MaLiclips. Frame global 116..389 (t 3.87..13.00), versi 15 detik.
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
const obj = new Zdog.Anchor({ addTo: illo, translate: { y: 30 } });
function shade(hex, amt) { const n = parseInt(hex.slice(1), 16); const f = v => Math.max(0, Math.min(255, v + amt)); return '#' + ((f(n >> 16) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255)).toString(16).padStart(6, '0'); }
function rrect(addTo, w, h, r, color, o = {}) { return new Zdog.RoundedRect(Object.assign({ addTo, width: w, height: h, cornerRadius: r, stroke: 6, fill: true, color }, o)); }
function dot(addTo, x, y, z, d, color) { return new Zdog.Ellipse({ addTo, diameter: d, stroke: d * 0.55, fill: true, color, translate: { x, y, z } }); }
function line(addTo, pts, stroke, color, z = 0) { return new Zdog.Shape({ addTo, path: pts, stroke, color, translate: { z } }); }
function plate(a, w, h, r, color) { rrect(a, w, h, r, shade(color, -45), { translate: { x: 14, y: 16, z: -18 } }); rrect(a, w, h, r, color, {}); }
const parts = {};
function part(name, assembledY, explodedY, z) { const a = new Zdog.Anchor({ addTo: obj }); parts[name] = { anchor: a, assembledY, explodedY, z }; return a; }
// BASE backdrop kasir
let basePlate;
{ const a = part('base', 0, 0, -60); basePlate = new Zdog.Anchor({ addTo: a });
  plate(basePlate, 560, 700, 60, '#173a3a'); rrect(basePlate, 508, 648, 48, '#1d4a4a', { translate: { z: 8 } });
  for (const [x, y] of [[-220,-290],[220,-290],[-220,290],[220,290]]) dot(basePlate, x, y, 16, 18, '#ffd166'); }
// STRUK KELUAR (kertas + tulisan memudar)
const receiptLines = [];
{ const a = part('struk', -300, -560, 62);
  plate(a, 360, 330, 18, '#fffdf4');
  rrect(a, 200, 34, 10, '#2b2b44', { translate: { y: -118, z: 12 } });
  for (let i = 0; i < 6; i++) {
    const w = 268 - (i % 3) * 54;
    receiptLines.push(rrect(a, w, 17, 8, '#3a3a44', { translate: { x: -134 + w / 2, y: -62 + i * 38, z: 14 } }));
  }
  for (let i = 0; i < 9; i++) dot(a, -160 + i * 40, 168, 10, 26, '#fffdf4'); // tepi sobekan
  rrect(a, 150, 30, 10, '#e2473f', { translate: { y: 118, z: 14 } });
}
// GULUNGAN KERTAS THERMAL
let roll;
{ const a = part('gulungan', -150, -312, 54); roll = new Zdog.Anchor({ addTo: a });
  plate(roll, 470, 152, 72, '#f7f2e4');
  rrect(roll, 420, 104, 50, '#fffdf4', { translate: { z: 12 } });
  for (const sx of [-1, 1]) { new Zdog.Ellipse({ addTo: a, width: 74, height: 148, stroke: 8, fill: true, color: '#e8e2d4', translate: { x: sx * 226, z: 20 } }); new Zdog.Ellipse({ addTo: a, width: 38, height: 84, stroke: 6, fill: true, color: '#c8a878', translate: { x: sx * 226, z: 30 } }); }
  line(a, [{x:-190,y:-46},{x:190,y:-46}], 9, '#d8d2c2', 30);
  line(a, [{x:-190,y:44},{x:190,y:44}], 9, '#e8e2d4', 30);
}
// KEPALA PEMANAS
const heatDots = [];
{ const a = part('pemanas', -52, -132, 50);
  plate(a, 500, 96, 28, '#23233a');
  rrect(a, 452, 58, 20, '#3d4a6e', { translate: { z: 10 } });
  for (let i = 0; i < 11; i++) heatDots.push(dot(a, -200 + i * 40, 0, 24, 25, '#ff8a2a'));
  line(a, [{x:-220,y:30},{x:220,y:30}], 9, '#ffd166', 18);
}
// ROLLER KARET
let roller;
{ const a = part('roller', 28, 28, 44); roller = new Zdog.Anchor({ addTo: a });
  plate(roller, 478, 96, 46, '#2c2c34');
  rrect(roller, 430, 58, 28, '#3a3a44', { translate: { z: 12 } });
  for (const sx of [-1, 1]) { dot(a, sx * 248, 0, 24, 76, '#4a4a55'); dot(a, sx * 248, 0, 36, 30, '#c8ccd4'); }
  for (let i = 0; i < 7; i++) line(a, [{x:-180+i*60,y:-34},{x:-180+i*60,y:34}], 8, '#55555f', 30);
}
// CHIP
{ const a = part('chip', 112, 196, 38);
  plate(a, 440, 154, 30, '#14532d');
  for (let i = 0; i < 9; i++) { const x = -160 + i * 40; rrect(a, 18, 24, 5, '#ffd166', { translate: { x, y: -86, z: 2 } }); rrect(a, 18, 24, 5, '#ffd166', { translate: { x, y: 86, z: 2 } }); }
  rrect(a, 190, 112, 16, '#1b1b2b', { translate: { x: -70, z: 14 } });
  dot(a, -128, -26, 28, 16, '#ffd166');
  for (let i = 0; i < 3; i++) rrect(a, 92 - i * 18, 13, 6, '#7dff9a', { translate: { x: -56, y: -2 + i * 26, z: 28 } });
  for (const [x, y] of [[104,-36],[158,-36],[104,30],[158,30]]) rrect(a, 38, 46, 9, '#37b67a', { translate: { x, y, z: 12 } });
}
// CASING + BATERAI/KABEL
let led;
{ const a = part('casing', 218, 386, 30);
  plate(a, 540, 238, 52, '#2b2b44');
  rrect(a, 486, 192, 42, '#3d4a6e', { translate: { z: 10 } });
  rrect(a, 250, 84, 24, '#1d6a4a', { translate: { x: -96, y: 18, z: 22 } });
  line(a, [{x:-84,y:-16},{x:-112,y:22},{x:-72,y:22},{x:-98,y:58}], 14, '#fff3b0', 34);
  led = dot(a, 158, -42, 30, 34, '#39ff6a');
  rrect(a, 120, 38, 16, '#ffd23a', { translate: { x: 142, y: 42, z: 24 } });
  // kabel keluar kanan
  line(a, [{x:262,y:58},{x:330,y:96},{x:322,y:168}], 20, '#17171f', 6);
  rrect(a, 54, 76, 14, '#f7f4ea', { translate: { x: 322, y: 196, z: 8 } });
  for (const sx of [-1, 1]) rrect(a, 96, 40, 16, '#17171f', { translate: { x: sx * 178, y: 132, z: 4 } });
}
const clamp01 = v => Math.max(0, Math.min(1, v));
const ease = v => { v = clamp01(v); return v * v * (3 - 2 * v); };
const easeOutBack = v => { v = clamp01(v); const c = 1.35; return 1 + (c + 1) * Math.pow(v - 1, 3) + c * Math.pow(v - 1, 2); };
const easeInOut = v => { v = clamp01(v); return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; };
const segAt = t => SEGS.find(s => t >= s.start && t < s.end + 0.08) || SEGS[SEGS.length - 1];
const ACTIVE = { 2: 'pemanas', 3: 'chip', 4: 'struk' };
const ORDER = ['struk', 'gulungan', 'pemanas', 'roller', 'chip', 'casing'];
const T_IN = 116 / 30, T_OUT = 390 / 30, T_EXP = 4.3, T_RE = 12.15;
function partExplode(t, name) {
  const idx = ORDER.indexOf(name);
  if (idx < 0) return ease((t - T_EXP) / 0.8) * (1 - ease((t - T_RE) / 0.65));
  const dOut = idx * 0.08, dIn = (ORDER.length - 1 - idx) * 0.05;
  if (t < T_EXP + dOut) return 0;
  if (t < T_EXP + 0.8 + dOut) return easeOutBack((t - T_EXP - dOut) / 0.8);
  if (t < T_RE + dIn) return 1;
  if (t < T_RE + 0.65 + dIn) return 1 - easeInOut((t - T_RE - dIn) / 0.65);
  return 0;
}
function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function drawFrame(t) {
  const seg = segAt(t), activeName = ACTIVE[seg.i];
  const e = ease((t - T_EXP) / 0.8) * (1 - ease((t - T_RE) / 0.65));
  const w = activeName ? ease((t - seg.start) / 0.4) * ease((seg.end + 0.08 - t) / 0.4) : 0;
  const zoomIn = 0.84 + 0.16 * ease((t - T_IN) / 0.5);
  const zoomOut = 1 - 0.15 * ease((t - (T_OUT - 0.3)) / 0.3);
  const scale = zoomIn * zoomOut;
  obj.scale = { x: scale, y: scale, z: 1 };
  obj.rotate.y = Math.sin(t * 0.85) * 0.15 * (1 - e * 0.55) + e * 0.05;
  obj.rotate.x = -0.05 + Math.sin(t * 0.6) * 0.03;
  obj.rotate.z = Math.sin(t * 0.9) * 0.013;
  obj.translate.y = 66 + (Math.sin(t * 1.5) * 7 + Math.sin(t * 2.4 + 1) * 3) * (1 - e * 0.4);
  for (const [name, P] of Object.entries(parts)) {
    const pe = partExplode(t, name), isActive = name === activeName;
    const pulse = 1 + (isActive ? w * (0.06 + Math.sin(t * 5.2) * 0.018) : 0);
    P.anchor.scale = { x: pulse, y: pulse, z: 1 };
    const idle = pe > 0.98 && pe < 1.02 && name !== 'base' ? Math.sin(t * 1.7 + ORDER.indexOf(name) * 1.15) * 4 * e : 0;
    P.anchor.translate.y = P.assembledY + (P.explodedY - P.assembledY) * pe + idle;
    P.anchor.translate.z = (name === 'base' ? -45 : P.z * (1 - clamp01(pe)) + P.z * 0.55 * clamp01(pe)) + (isActive ? 55 * w : 0);
    P.anchor.rotate.y = Math.sin(t * 0.8 + ORDER.indexOf(name)) * 0.04 * e;
  }
  if (basePlate) { const cs = 1 - 0.72 * e; basePlate.scale = { x: cs, y: cs, z: 1 }; }
  const setVis = (anc, v) => { (anc.children || []).forEach(c => { if ('visible' in c) c.visible = v; setVis(c, v); }); };
  for (const name of ['chip', 'roller']) setVis(parts[name].anchor, partExplode(t, name) > 0.12);
  if (basePlate) setVis(basePlate, e < 0.45);
  // tulisan struk: menghitam di seg3, memudar di seg4
  receiptLines.forEach((l, i) => {
    let c = '#3a3a44';
    if (seg.i === 2) c = (t - seg.start - 1.2) * 2.2 > i ? '#14141c' : '#b9b9c2';
    if (seg.i >= 4) c = ['#c9c9cf', '#d8d8de', '#e2e2e8'][i % 3];
    l.color = c;
  });
  heatDots.forEach((d, i) => { const s = (seg.i === 2 || seg.i === 3) ? 1 + Math.max(0, Math.sin(t * 8 + i * 0.7)) * 0.45 : 1; d.scale = { x: s, y: s, z: 1 }; d.color = (seg.i === 2 || seg.i === 3) ? '#ffb02a' : '#c86a2a'; });
  if (roll) roll.rotate.x = Math.sin(t * 1.4) * 0.05;
  if (roller) roller.translate.y = seg.i === 2 ? Math.sin(t * 9) * 3 : 0;
  if (led) { const s = 1 + Math.max(0, Math.sin(t * 5)) * 0.25; led.scale = { x: s, y: s, z: 1 }; }
  const main = createCanvas(W, H); const g = main.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#123a3a'); grad.addColorStop(0.6, '#1d4a44'); grad.addColorStop(1, '#0d2424');
  g.fillStyle = grad; g.fillRect(0, 0, W, H);
  // rak barang toko di belakang atas
  for (let r = 0; r < 2; r++) {
    g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(56, 300 + r * 190, 968, 16);
    for (let i = 0; i < 7; i++) {
      g.fillStyle = ['#e2473f','#ffd23a','#37b67a','#57b6ff','#ff8ab0','#ffb02a','#7ee2a8'][(i + r * 3) % 7];
      roundRect(g, 84 + i * 136, 196 + r * 190, 92, 104, 12); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.75)'; roundRect(g, 100 + i * 136, 226 + r * 190, 60, 30, 8); g.fill();
    }
  }
  const glow = g.createRadialGradient(W / 2, 930, 60, W / 2, 930, 640);
  glow.addColorStop(0, 'rgba(255,209,102,0.15)'); glow.addColorStop(1, 'rgba(255,209,102,0)');
  g.fillStyle = glow; g.fillRect(0, 220, W, 1420);
  // meja kasir
  g.fillStyle = '#5a3d1e'; g.fillRect(0, 1452, W, 468);
  g.fillStyle = '#8a5f30'; g.fillRect(0, 1452, W, 16);
  g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 5;
  for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(0, 1452 + i * 116); g.lineTo(W, 1452 + i * 116); g.stroke(); }
  g.fillStyle = 'rgba(0,0,0,0.32)'; g.beginPath(); g.ellipse(W / 2, 1492, 350, 44, 0, 0, TAU); g.fill();
  // kantong belanja kiri
  g.save(); g.translate(150, 1352);
  g.fillStyle = '#ffb02a'; roundRect(g, -104, -120, 208, 240, 26); g.fill();
  g.strokeStyle = '#a86a10'; g.lineWidth = 13;
  g.beginPath(); g.arc(0, -112, 56, Math.PI, 0); g.stroke();
  g.fillStyle = '#7a4a08'; g.font = '700 42px Poppins, sans-serif'; g.textAlign = 'center';
  g.fillText('BELANJA', 0, 18);
  g.restore();
  // koin kanan
  g.save(); g.translate(928, 1396);
  for (let i = 0; i < 4; i++) {
    g.fillStyle = i % 2 ? '#e8a81c' : '#ffd23a';
    g.beginPath(); g.ellipse(0, -i * 30, 90, 30, 0, 0, TAU); g.fill();
    g.strokeStyle = '#a8741a'; g.lineWidth = 5; g.stroke();
  }
  g.fillStyle = '#7a4a08'; g.font = '700 46px Poppins, sans-serif'; g.textAlign = 'center';
  g.fillText('Rp', 0, -76);
  g.restore();
  illo.updateRenderGraph();
  g.drawImage(illoCanvas, 0, 0);
  // label pill
  const label = seg.label;
  const pop = easeOutBack((t - seg.start) / 0.38);
  const fade = clamp01((t - seg.start) / 0.22) * clamp01((seg.end + 0.08 - t) / 0.22);
  g.save(); g.globalAlpha = Math.max(0, Math.min(1, fade));
  g.translate(W / 2, 238); g.scale(0.82 + 0.18 * pop, 0.82 + 0.18 * pop);
  g.font = '700 56px Poppins, sans-serif';
  const lw = g.measureText(label).width + 84;
  g.fillStyle = 'rgba(0,0,0,0.35)'; roundRect(g, -lw / 2, -42, lw, 96, 48); g.fill();
  g.fillStyle = '#ffd23a'; roundRect(g, -lw / 2, -48, lw, 96, 48); g.fill();
  g.fillStyle = '#3a1c04'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(label, 0, 4); g.restore();
  // subtitle frameless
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
const encode = (canvas, format, quality) => format === 'png' ? canvas.toBuffer('image/png') : canvas.toBuffer('image/jpeg', quality);
if (opt('--at') !== null) {
  const t = parseFloat(opt('--at')), out = opt('--out');
  const format = opt('--format') || (out.endsWith('.jpg') ? 'jpg' : 'png');
  fs.writeFileSync(out, encode(drawFrame(t), format, parseInt(opt('--quality') || '95', 10)));
  console.log('frame', t, '->', out);
} else if (opt('--frames')) {
  const dir = opt('--frames'); fs.mkdirSync(dir, { recursive: true });
  const from = parseInt(opt('--from') || '116'), to = parseInt(opt('--to') || '389');
  const format = opt('--format') || 'jpg', quality = parseInt(opt('--quality') || '95', 10);
  const ext = format === 'png' ? '.png' : '.jpg';
  for (let f = from; f <= to; f++) {
    fs.writeFileSync(path.join(dir, 'frame' + String(f).padStart(4, '0') + ext), encode(drawFrame(f / FPS), format, quality));
    if (f % 120 === 0) console.log(f);
  }
  console.log('done', from, to, format, quality);
} else { console.error('usage: --frames <dir> --from --to | --at <sec> --out <file>'); process.exit(1); }
