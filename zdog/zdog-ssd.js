// Zdog SSD terurai — segmen tengah Tech. Frame global 107..422.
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
const obj = new Zdog.Anchor({ addTo: illo, translate: { y: 40 } });
function shade(hex, amt) { const n = parseInt(hex.slice(1), 16); const f = v => Math.max(0, Math.min(255, v + amt)); return '#' + ((f(n >> 16) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255)).toString(16).padStart(6, '0'); }
function rrect(addTo, w, h, r, color, o = {}) { return new Zdog.RoundedRect(Object.assign({ addTo, width: w, height: h, cornerRadius: r, stroke: 6, fill: true, color }, o)); }
function dot(addTo, x, y, z, d, color) { return new Zdog.Ellipse({ addTo, diameter: d, stroke: d * 0.55, fill: true, color, translate: { x, y, z } }); }
function line(addTo, pts, stroke, color, z = 0) { return new Zdog.Shape({ addTo, path: pts, stroke, color, translate: { z } }); }
function plate(a, w, h, r, color) { rrect(a, w, h, r, shade(color, -45), { translate: { x: 14, y: 16, z: -18 } }); rrect(a, w, h, r, color, {}); }
const parts = {};
function part(name, assembledY, explodedY, z) { const a = new Zdog.Anchor({ addTo: obj }); parts[name] = { anchor: a, assembledY, explodedY, z }; return a; }
// BASE backdrop
let basePlate;
{ const a = part('base', 0, 0, -60); basePlate = new Zdog.Anchor({ addTo: a });
  plate(basePlate, 580, 450, 60, '#123044'); rrect(basePlate, 528, 398, 48, '#18405c', { translate: { z: 8 } });
  for (const [x, y] of [[-232,-172],[232,-172],[-232,172],[232,172]]) dot(basePlate, x, y, 16, 18, '#7dff9a'); }
// CASING ATAS SSD
{ const a = part('casingAtas', -82, -560, 60);
  plate(a, 520, 190, 34, '#1d3a5f');
  rrect(a, 452, 122, 24, '#2a5484', { translate: { z: 12 } });
  rrect(a, 210, 44, 14, '#7ee2ff', { translate: { x: -96, y: -24, z: 30 } });
  rrect(a, 300, 26, 10, '#d8ecf4', { translate: { x: -52, y: 30, z: 30 } });
  for (const [x, y] of [[-228,-68],[228,-68],[-228,68],[228,68]]) { dot(a, x, y, 26, 26, '#aebdd2'); dot(a, x, y, 36, 10, '#3d4a6e'); }
  for (let i = 0; i < 3; i++) line(a, [{x:118+i*34,y:38},{x:152+i*34,y:8}], 13, '#ffd23a', 32);
}
// CHIP NAND
const nandChips = [];
{ const a = part('nand', -28, -330, 56);
  plate(a, 520, 210, 26, '#14532d');
  for (let i = 0; i < 4; i++) {
    const x = -186 + i * 124;
    nandChips.push(rrect(a, 104, 128, 14, '#14141f', { translate: { x, y: -8, z: 30 } }));
    rrect(a, 64, 20, 7, '#3d4a6e', { translate: { x, y: -38, z: 46 } });
    rrect(a, 44, 14, 6, '#57b6ff', { translate: { x, y: 2, z: 46 } });
    dot(a, x - 36, -52, 48, 13, '#ffd166');
    for (let p = 0; p < 5; p++) rrect(a, 10, 18, 3, '#e8c84a', { translate: { x: x - 40 + p * 20, y: 68, z: 14 } });
  }
  for (let i = 0; i < 3; i++) line(a, [{x:-232,y:86-i*8},{x:232,y:86-i*8}], 5, '#7dff9a', 10);
}
// CONTROLLER + CACHE DRAM
let controllerChip, dramChip;
{ const a = part('controller', 22, -90, 52);
  plate(a, 520, 195, 26, '#173a52');
  controllerChip = rrect(a, 190, 138, 18, '#2b2b44', { translate: { x: -118, z: 16 } });
  rrect(a, 128, 84, 12, '#ffd23a', { translate: { x: -118, z: 30 } });
  rrect(a, 76, 26, 8, '#7a4a08', { translate: { x: -118, y: -14, z: 42 } });
  dot(a, -178, -50, 44, 16, '#ffffff');
  dramChip = rrect(a, 150, 104, 14, '#14141f', { translate: { x: 132, y: -18, z: 16 } });
  rrect(a, 96, 22, 8, '#ff8ab0', { translate: { x: 132, y: -34, z: 30 } });
  rrect(a, 70, 16, 7, '#d8ecf4', { translate: { x: 132, y: 6, z: 30 } });
  for (let i = 0; i < 6; i++) { const x = -212 + i * 34; rrect(a, 12, 22, 4, '#ffd166', { translate: { x, y: -80, z: 10 } }); }
  for (const [x, y] of [[62,58],[122,58],[182,58],[222,20]]) dot(a, x, y, 24, 30, '#37b67a');
  for (let i = 0; i < 3; i++) line(a, [{x:-20,y:34+i*22},{x:228,y:34+i*22}], 6, '#7ee2ff', 8);
}
// PCB + KONEKTOR SATA/NVMe
{ const a = part('pcb', 66, 160, 48);
  plate(a, 520, 200, 26, '#1a5c3a');
  for (let i = 0; i < 4; i++) line(a, [{x:-228,y:-62+i*34},{x:228,y:-62+i*34}], 7, i % 2 ? '#7dff9a' : '#ffd166', 12);
  for (const [x, y] of [[-180,-40],[-96,28],[8,-52],[86,36]]) rrect(a, 56, 44, 9, '#2b2b44', { translate: { x, y, z: 16 } });
  // konektor emas di bawah
  rrect(a, 330, 34, 8, '#8a6a1e', { translate: { x: -40, y: 92, z: 14 } });
  for (let i = 0; i < 11; i++) rrect(a, 18, 30, 4, '#e8c84a', { translate: { x: -186 + i * 29, y: 92, z: 28 } });
  rrect(a, 96, 58, 10, '#14141f', { translate: { x: 196, y: 66, z: 16 } });
  rrect(a, 64, 20, 7, '#57b6ff', { translate: { x: 196, y: 66, z: 30 } });
}
// CASING BAWAH
{ const a = part('casingBawah', 98, 405, 44);
  plate(a, 520, 175, 34, '#3d4a6e');
  rrect(a, 452, 110, 24, '#2b3654', { translate: { z: 12 } });
  for (let i = 0; i < 7; i++) rrect(a, 34, 66, 12, '#14141f', { translate: { x: -180 + i * 60, z: 26 } });
  for (const [x, y] of [[-228,-60],[228,-60],[-228,60],[228,60]]) dot(a, x, y, 26, 24, '#aebdd2');
  dot(a, 0, 0, 40, 30, '#39ff6a');
}
const clamp01 = v => Math.max(0, Math.min(1, v));
const ease = v => { v = clamp01(v); return v * v * (3 - 2 * v); };
const easeOutBack = v => { v = clamp01(v); const c = 1.35; return 1 + (c + 1) * Math.pow(v - 1, 3) + c * Math.pow(v - 1, 2); };
const easeInOut = v => { v = clamp01(v); return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; };
const segAt = t => SEGS.find(s => t >= s.start && t < s.end + 0.12) || SEGS[SEGS.length - 1];
const ACTIVE = { 3: 'nand', 4: 'controller' };
const ORDER = ['casingAtas', 'nand', 'controller', 'pcb', 'casingBawah'];
const T_IN = 107 / 30, T_OUT = 423 / 30, T_EXP = SEGS[2].start - 0.4, T_RE = SEGS[4].start - 0.85;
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
  const zoomIn = 0.84 + 0.16 * ease((t - T_IN) / 0.5);
  const zoomOut = 1 - 0.12 * ease((t - (T_OUT - 0.3)) / 0.3);
  const scale = zoomIn * zoomOut * 0.92;
  obj.scale = { x: scale, y: scale, z: 1 };
  obj.rotate.y = Math.sin(t * 0.85) * 0.15 * (1 - e * 0.55) + e * 0.05;
  obj.rotate.x = -0.05 + Math.sin(t * 0.6) * 0.03;
  obj.rotate.z = Math.sin(t * 0.9) * 0.013;
  obj.translate.y = 40 + (Math.sin(t * 1.5) * 7 + Math.sin(t * 2.4 + 1) * 3) * (1 - e * 0.4);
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
  for (const name of ['nand', 'controller', 'pcb']) setVis(parts[name].anchor, partExplode(t, name) > 0.12);
  if (basePlate) setVis(basePlate, e < 0.45);
  nandChips.forEach((c, i) => { c.color = seg.i === 3 && Math.sin(t * 7 + i * 1.6) > 0 ? '#2a2a4a' : '#14141f'; });
  if (controllerChip) controllerChip.color = seg.i === 4 ? (Math.sin(t * 8) > 0 ? '#4a3a2b' : '#2b2b44') : '#2b2b44';
  if (dramChip) dramChip.color = seg.i === 4 && Math.sin(t * 8 + 2) > 0 ? '#2a2a4a' : '#14141f';
  const main = createCanvas(W, H); const g = main.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#0e2a3a'); grad.addColorStop(0.6, '#143a4a'); grad.addColorStop(1, '#081a26');
  g.fillStyle = grad; g.fillRect(0, 0, W, H);
  // jendela kiri + poster kanan
  g.fillStyle = '#cfe9ff'; roundRect(g, 56, 300, 280, 340, 18); g.fill();
  g.strokeStyle = '#5a3d1e'; g.lineWidth = 14; roundRect(g, 56, 300, 280, 340, 18); g.stroke();
  g.beginPath(); g.moveTo(196, 300); g.lineTo(196, 640); g.moveTo(56, 470); g.lineTo(336, 470); g.stroke();
  g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(126, 378, 40, 0, TAU); g.fill();
  g.fillStyle = '#123a2a'; roundRect(g, 776, 310, 248, 286, 18); g.fill();
  g.strokeStyle = '#7dff9a'; g.lineWidth = 8; roundRect(g, 776, 310, 248, 286, 18); g.stroke();
  g.fillStyle = '#7dff9a'; g.font = '700 72px Poppins, sans-serif'; g.textAlign = 'center';
  g.fillText('SSD', 900, 442); g.fillStyle = '#ffd23a'; g.font = '700 44px Poppins, sans-serif'; g.fillText('NGEBUT', 900, 522);
  const glow = g.createRadialGradient(W / 2, 930, 60, W / 2, 930, 640);
  glow.addColorStop(0, 'rgba(80,220,160,0.15)'); glow.addColorStop(1, 'rgba(80,220,160,0)');
  g.fillStyle = glow; g.fillRect(0, 220, W, 1420);
  // meja komputer
  g.fillStyle = '#4a3319'; g.fillRect(0, 1452, W, 468);
  g.fillStyle = '#7a5230'; g.fillRect(0, 1452, W, 16);
  g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 5;
  for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(0, 1452 + i * 116); g.lineTo(W, 1452 + i * 116); g.stroke(); }
  g.fillStyle = 'rgba(0,0,0,0.32)'; g.beginPath(); g.ellipse(W / 2, 1492, 350, 44, 0, 0, TAU); g.fill();
  illo.updateRenderGraph();
  g.drawImage(illoCanvas, 0, 0);
  // harddisk pembanding kecil kiri bawah: piringan berputar + jarum
  {
    const hx = 168, hy = 1336, hr = 104, hot = seg.i === 2;
    if (hot) { g.save(); g.strokeStyle = 'rgba(255,210,58,0.9)'; g.lineWidth = 10; g.beginPath(); g.arc(hx, hy, hr + 38 + Math.sin(t * 6) * 5, 0, TAU); g.stroke(); g.restore(); }
    g.fillStyle = '#23233a'; roundRect(g, hx - 126, hy - 126, 252, 252, 30); g.fill();
    g.strokeStyle = '#57b6ff'; g.lineWidth = 6; roundRect(g, hx - 126, hy - 126, 252, 252, 30); g.stroke();
    g.fillStyle = '#c8d2e0'; g.beginPath(); g.arc(hx - 8, hy - 6, 88, 0, TAU); g.fill();
    g.fillStyle = '#aebdd2'; g.beginPath(); g.arc(hx - 8, hy - 6, 62, 0, TAU); g.fill();
    const spin = t * (hot ? 9 : 2.2);
    g.fillStyle = '#7d92b2';
    for (let i = 0; i < 6; i++) { const a = spin + i * TAU / 6; g.beginPath(); g.arc(hx - 8 + Math.cos(a) * 74, hy - 6 + Math.sin(a) * 74, 11, 0, TAU); g.fill(); }
    g.fillStyle = '#3d4a6e'; g.beginPath(); g.arc(hx - 8, hy - 6, 24, 0, TAU); g.fill();
    const armA = -0.7 + Math.sin(t * (hot ? 5.5 : 1.6)) * 0.38;
    g.strokeStyle = '#ffd23a'; g.lineWidth = 15; g.lineCap = 'round';
    g.beginPath(); g.moveTo(hx + 92, hy + 88); g.lineTo(hx - 8 + Math.cos(armA) * 76, hy - 6 + Math.sin(armA) * 76); g.stroke();
    g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(hx + 92, hy + 88, 19, 0, TAU); g.fill();
    g.fillStyle = '#ffffff'; g.font = '700 40px Poppins, sans-serif'; g.textAlign = 'center';
    g.strokeStyle = 'rgba(5,14,26,0.9)'; g.lineWidth = 9; g.strokeText('HDD', hx, hy + 168); g.fillText('HDD', hx, hy + 168);
  }
  // keyboard kecil kanan bawah
  g.save(); g.translate(908, 1408); g.rotate(-0.06);
  g.fillStyle = '#2b2b44'; roundRect(g, -118, -52, 236, 104, 18); g.fill();
  for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { g.fillStyle = r === 1 && i === 3 ? '#7dff9a' : '#57b6ff'; roundRect(g, -100 + i * 36, -36 + r * 30, 28, 20, 6); g.fill(); }
  g.restore();
  // garis kecepatan kanan (seg 3-4)
  if (seg.i >= 3 && seg.i <= 4) {
    g.save(); g.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const yy = 700 + i * 150, ph = (t * 420 + i * 90) % 260;
      g.strokeStyle = 'rgba(125,255,154,0.85)'; g.lineWidth = 13;
      g.globalAlpha = 0.85 * (1 - ph / 300);
      g.beginPath(); g.moveTo(820 + ph * 0.55, yy); g.lineTo(950 + ph * 0.55, yy); g.stroke();
    }
    g.restore();
  }
  // label pill
  const label = seg.label;
  const pop = easeOutBack((t - seg.start) / 0.38);
  const fade = clamp01((t - seg.start) / 0.22) * clamp01((seg.end + 0.12 - t) / 0.22);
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
  const from = parseInt(opt('--from') || '107'), to = parseInt(opt('--to') || '422');
  const format = opt('--format') || 'jpg', quality = parseInt(opt('--quality') || '95', 10);
  const ext = format === 'png' ? '.png' : '.jpg';
  for (let f = from; f <= to; f++) {
    fs.writeFileSync(path.join(dir, 'frame' + String(f).padStart(4, '0') + ext), encode(drawFrame(f / FPS), format, quality));
    if (f % 120 === 0) console.log(f);
  }
  console.log('done', from, to, format, quality);
} else { console.error('usage: --frames <dir> --from --to | --at <sec> --out <file>'); process.exit(1); }
