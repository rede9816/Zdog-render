// Zdog bohlam LED terurai — segmen tengah MaLiclips. Frame global 108..363.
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
function line(addTo, pts, stroke, color, z = 0) { return new Zdog.Shape({ addTo, path: pts, stroke, color, closed: false, translate: { z } }); }
function plate(a, w, h, r, color) { rrect(a, w, h, r, shade(color, -45), { translate: { x: 14, y: 16, z: -18 } }); rrect(a, w, h, r, color, {}); }
const parts = {};
function part(name, assembledY, explodedY, z) { const a = new Zdog.Anchor({ addTo: obj }); parts[name] = { anchor: a, assembledY, explodedY, z }; return a; }
// BASE backdrop
let basePlate;
{ const a = part('base', 0, 0, -60); basePlate = new Zdog.Anchor({ addTo: a });
  plate(basePlate, 540, 760, 70, '#173a2e'); rrect(basePlate, 490, 710, 58, '#1f4a3a', { translate: { z: 8 } });
  for (const [x, y] of [[-215,-320],[215,-320],[-215,320],[215,320]]) dot(basePlate, x, y, 16, 18, '#ffd166'); }
// DIFFUSER / casing atas
let diffuserGlow;
{ const a = part('diffuser', -235, -545, 60);
  new Zdog.Ellipse({ addTo: a, diameter: 330, stroke: 26, fill: true, color: '#e8d9a8', translate: { x: 12, y: 14, z: -16 } });
  diffuserGlow = new Zdog.Ellipse({ addTo: a, diameter: 330, stroke: 20, fill: true, color: '#fff3c4', translate: { z: 10 } });
  new Zdog.Ellipse({ addTo: a, diameter: 240, stroke: 14, fill: true, color: '#ffedb0', translate: { z: 26 } });
  const shine = rrect(a, 46, 150, 23, '#ffffff', { translate: { x: -92, y: -58, z: 44 } }); shine.rotate.z = 0.5;
  for (let i = 0; i < 3; i++) dot(a, -70 + i * 70, 52, 46, 34, '#ffd23a');
  rrect(a, 250, 44, 18, '#d8dde6', { translate: { y: 168, z: 20 } });
}
// CHIP LED di papan aluminium
{ const a = part('chip', -48, -335, 56);
  plate(a, 400, 96, 26, '#c8cfda');
  rrect(a, 356, 62, 18, '#e8ecf2', { translate: { z: 14 } });
  for (let i = 0; i < 6; i++) { const x = -150 + i * 60;
    rrect(a, 42, 42, 9, '#ffd23a', { translate: { x, z: 34 } });
    dot(a, x, 0, 48, 18, '#fff6c8'); }
  for (const sx of [-1, 1]) dot(a, sx * 182, 0, 30, 16, '#8a93a4');
}
// PAPAN ALUMINIUM / heatsink sirip
{ const a = part('heatsink', 34, -185, 52);
  plate(a, 380, 132, 26, '#9aa4b4');
  for (let i = 0; i < 11; i++) { const x = -160 + i * 32;
    rrect(a, 17, 104, 6, i % 2 ? '#d8dde6' : '#b8c0ce', { translate: { x, z: 18 } }); }
  line(a, [{x:-170,y:48},{x:170,y:48}], 8, '#7d8798', 34);
}
// DRIVER pengatur arus (yang dipangkas)
let driverChip, capGlow;
{ const a = part('driver', 128, 25, 58);
  plate(a, 360, 196, 24, '#14532d');
  for (let i = 0; i < 4; i++) line(a, [{x:-150,y:-66+i*24},{x:150,y:-66+i*24}], 6, '#37b67a', 10);
  driverChip = rrect(a, 130, 96, 14, '#1b1b2b', { translate: { x: -82, z: 30 } });
  for (let i = 0; i < 5; i++) { const y = -38 + i * 19;
    rrect(a, 26, 9, 4, '#c8cfda', { translate: { x: -158, y, z: 26 } });
    rrect(a, 26, 9, 4, '#c8cfda', { translate: { x: -6, y, z: 26 } }); }
  // kapasitor silinder
  for (const [x, y, c] of [[62,-42,'#2b4a8a'],[126,-42,'#2b4a8a'],[94,34,'#7a2a6e']]) {
    rrect(a, 52, 78, 16, c, { translate: { x, y, z: 28 } });
    rrect(a, 52, 18, 8, '#d8dde6', { translate: { x, y: y - 32, z: 40 } });
    line(a, [{x:x-14,y:y-8},{x:x+14,y:y-8}], 7, '#ffffff', 44);
  }
  capGlow = dot(a, 150, 62, 46, 26, '#e2473f');
  line(a, [{x:-130,y:82},{x:-190,y:140},{x:-170,y:200}], 15, '#e2473f', 12);
  line(a, [{x:-84,y:88},{x:-130,y:150},{x:-104,y:206}], 13, '#17171f', 10);
  line(a, [{x:120,y:80},{x:178,y:138},{x:156,y:198}], 15, '#ffd23a', 12);
}
// CASING BAWAH
{ const a = part('casing', 242, 245, 48);
  plate(a, 330, 150, 44, '#e8e2d4');
  rrect(a, 286, 108, 36, '#f7f2e4', { translate: { z: 14 } });
  for (let i = 0; i < 5; i++) rrect(a, 20, 74, 8, '#c9c0aa', { translate: { x: -104 + i * 52, z: 30 } });
  dot(a, 128, -38, 36, 22, '#37b67a');
}
// ULIR E27
{ const a = part('ulir', 368, 435, 44);
  for (let i = 0; i < 4; i++) {
    const w = 190 - i * 14, y = -66 + i * 44;
    rrect(a, w, 40, 18, i % 2 ? '#b8c0ce' : '#d8dde6', { translate: { y, z: 16 } });
    line(a, [{x:-w/2+16,y:y-8},{x:w/2-16,y:y-8}], 7, '#ffffff', 34);
  }
  rrect(a, 74, 44, 16, '#8a93a4', { translate: { y: 112, z: 14 } });
  dot(a, 0, 140, 26, 30, '#5a6272');
}
// PROPS: fitting gantung kiri atas, kotak lampu kanan bawah, koin kiri bawah
{ const a = part('fitting', -520, -520, 30); a.translate.x = -315;
  line(a, [{x:0,y:-190},{x:0,y:-52}], 13, '#17171f', 0);
  rrect(a, 104, 92, 20, '#2b2b44', { translate: { z: 14 } });
  rrect(a, 78, 30, 12, '#3d4a6e', { translate: { y: 34, z: 28 } });
  dot(a, 0, 66, 30, 34, '#ffd23a');
}
{ const a = part('kotak', 345, 345, 34); a.translate.x = 392;
  plate(a, 190, 240, 20, '#ffd23a');
  rrect(a, 190, 56, 16, '#e2473f', { translate: { y: -92, z: 22 } });
  new Zdog.Ellipse({ addTo: a, diameter: 92, stroke: 14, fill: true, color: '#ffffff', translate: { y: 18, z: 30 } });
  rrect(a, 52, 34, 10, '#b8c0ce', { translate: { y: 78, z: 30 } });
}
{ const a = part('koin', 395, 395, 34); a.translate.x = -392;
  new Zdog.Ellipse({ addTo: a, diameter: 150, stroke: 18, fill: true, color: '#e8a81c', translate: { x: 8, y: 10, z: -10 } });
  new Zdog.Ellipse({ addTo: a, diameter: 150, stroke: 16, fill: true, color: '#ffd23a', translate: { z: 12 } });
  new Zdog.Ellipse({ addTo: a, diameter: 108, stroke: 9, fill: false, color: '#fff0b8', translate: { z: 30 } });
  const k2 = new Zdog.Ellipse({ addTo: a, diameter: 104, stroke: 15, fill: true, color: '#ffcf4a', translate: { x: -58, y: 78, z: 26 } });
}
const clamp01 = v => Math.max(0, Math.min(1, v));
const ease = v => { v = clamp01(v); return v * v * (3 - 2 * v); };
const easeOutBack = v => { v = clamp01(v); const c = 1.35; return 1 + (c + 1) * Math.pow(v - 1, 3) + c * Math.pow(v - 1, 2); };
const easeInOut = v => { v = clamp01(v); return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; };
const segAt = t => SEGS.find(s => t >= s.start && t < s.end + 0.12) || SEGS[SEGS.length - 1];
const ACTIVE = { 2: 'driver', 3: 'heatsink', 4: 'kotak' };
const ORDER = ['diffuser', 'chip', 'heatsink', 'driver', 'casing', 'ulir'];
const T_IN = 108 / 30, T_OUT = 364 / 30, T_EXP = SEGS[1].start + 0.45, T_RE = SEGS[4].start - 0.8;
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
  const scale = zoomIn * zoomOut * 0.88;
  obj.scale = { x: scale, y: scale, z: 1 };
  obj.rotate.y = Math.sin(t * 0.85) * 0.15 * (1 - e * 0.55) + e * 0.05;
  obj.rotate.x = -0.05 + Math.sin(t * 0.6) * 0.03;
  obj.rotate.z = Math.sin(t * 0.9) * 0.013;
  obj.translate.y = 42 + (Math.sin(t * 1.5) * 7 + Math.sin(t * 2.4 + 1) * 3) * (1 - e * 0.4);
  for (const [name, P] of Object.entries(parts)) {
    const pe = partExplode(t, name), isActive = name === activeName;
    const pulse = 1 + (isActive ? w * (0.06 + Math.sin(t * 5.2) * 0.018) : 0);
    P.anchor.scale = { x: pulse, y: pulse, z: 1 };
    const idle = pe > 0.98 && pe < 1.02 && ORDER.includes(name) ? Math.sin(t * 1.7 + ORDER.indexOf(name) * 1.15) * 4 * e : 0;
    P.anchor.translate.y = P.assembledY + (P.explodedY - P.assembledY) * pe + idle;
    P.anchor.translate.z = (name === 'base' ? -45 : P.z * (1 - clamp01(pe)) + P.z * 0.55 * clamp01(pe)) + (isActive ? 55 * w : 0);
    P.anchor.rotate.y = Math.sin(t * 0.8 + ORDER.indexOf(name)) * 0.04 * e;
  }
  if (basePlate) { const cs = 1 - 0.72 * e; basePlate.scale = { x: cs, y: cs, z: 1 }; }
  const setVis = (anc, v) => { (anc.children || []).forEach(c => { if ('visible' in c) c.visible = v; setVis(c, v); }); };
  for (const name of ['chip', 'heatsink', 'driver']) setVis(parts[name].anchor, partExplode(t, name) > 0.12);
  if (basePlate) setVis(basePlate, e < 0.45);
  // diffuser berkedip saat seg 4 (mati), driver panas seg 3
  if (diffuserGlow) diffuserGlow.color = seg.i === 4 ? (Math.sin(t * 14) > 0.2 ? '#fff3c4' : '#b8ad8a') : '#fff3c4';
  if (driverChip) driverChip.color = seg.i === 3 ? (Math.sin(t * 9) > 0 ? '#4a1e1e' : '#1b1b2b') : '#1b1b2b';
  if (capGlow) capGlow.color = seg.i >= 3 ? '#ff3b30' : '#e2473f';
  const main = createCanvas(W, H); const g = main.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#123528'); grad.addColorStop(0.6, '#1a4a38'); grad.addColorStop(1, '#0a241c');
  g.fillStyle = grad; g.fillRect(0, 0, W, H);
  // rak warung kiri-kanan berisi kotak lampu
  for (const sx of [52, 828]) {
    g.fillStyle = '#5a3d1e'; roundRect(g, sx, 330, 200, 560, 14); g.fill();
    for (let r = 0; r < 3; r++) {
      g.fillStyle = '#8a5f30'; g.fillRect(sx + 10, 500 + r * 180, 180, 14);
      for (let i = 0; i < 3; i++) {
        g.fillStyle = ['#ffd23a','#7ee2a8','#ff8ab0'][(i + r) % 3];
        roundRect(g, sx + 18 + i * 60, 408 + r * 180, 50, 92, 8); g.fill();
        g.fillStyle = '#ffffff'; g.beginPath(); g.arc(sx + 43 + i * 60, 444 + r * 180, 15, 0, TAU); g.fill();
      }
    }
  }
  // papan warung
  g.fillStyle = '#0e2a20'; roundRect(g, 290, 300, 500, 104, 20); g.fill();
  g.strokeStyle = '#ffd23a'; g.lineWidth = 7; roundRect(g, 290, 300, 500, 104, 20); g.stroke();
  g.fillStyle = '#ffd23a'; g.font = '700 52px Poppins, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('WARUNG LAMPU', W / 2, 354);
  const glow = g.createRadialGradient(W / 2, 900, 60, W / 2, 900, 660);
  glow.addColorStop(0, 'rgba(255,210,80,0.18)'); glow.addColorStop(1, 'rgba(255,210,80,0)');
  g.fillStyle = glow; g.fillRect(0, 220, W, 1420);
  // counter warung
  g.fillStyle = '#5a3d1e'; g.fillRect(0, 1452, W, 468);
  g.fillStyle = '#8a5f30'; g.fillRect(0, 1452, W, 16);
  g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 5;
  for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(0, 1452 + i * 116); g.lineTo(W, 1452 + i * 116); g.stroke(); }
  g.fillStyle = 'rgba(0,0,0,0.32)'; g.beginPath(); g.ellipse(W / 2, 1492, 330, 42, 0, 0, TAU); g.fill();
  illo.updateRenderGraph();
  g.drawImage(illoCanvas, 0, 0);
  // panah arus seg 2, gelombang panas seg 3
  if (seg.i === 2) {
    g.save(); g.strokeStyle = 'rgba(126,226,255,0.9)'; g.fillStyle = 'rgba(126,226,255,0.9)'; g.lineWidth = 13; g.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const yy = 920 + i * 90, ph = (t * 220 + i * 60) % 120;
      g.globalAlpha = 0.9 * (1 - ph / 140);
      g.beginPath(); g.moveTo(150 + ph, yy); g.lineTo(280 + ph, yy); g.stroke();
      g.beginPath(); g.moveTo(280 + ph, yy - 24); g.lineTo(322 + ph, yy); g.lineTo(280 + ph, yy + 24); g.closePath(); g.fill();
    }
    g.restore();
  }
  if (seg.i === 3) {
    g.save(); g.strokeStyle = 'rgba(255,122,42,0.9)'; g.lineWidth = 13; g.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const xx = 745 + i * 62, ph = (t * 150 + i * 55) % 130;
      g.globalAlpha = 0.9 * (1 - ph / 150);
      g.beginPath();
      for (let y = 0; y <= 130; y += 10) { const py = 900 - ph * 0.7 - y, px = xx + Math.sin((y + t * 220) / 34) * 18; y === 0 ? g.moveTo(px, py) : g.lineTo(px, py); }
      g.stroke();
    }
    g.restore();
  }
  // label pill
  const label = seg.label;
  const pop = easeOutBack((t - seg.start) / 0.38);
  const fade = clamp01((t - seg.start) / 0.22) * clamp01((seg.end + 0.12 - t) / 0.22);
  g.save(); g.globalAlpha = Math.max(0, Math.min(1, fade));
  g.translate(W / 2, 208); g.scale(0.82 + 0.18 * pop, 0.82 + 0.18 * pop);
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
    g.strokeStyle = 'rgba(5,20,14,0.92)'; g.lineWidth = 15; g.strokeText(l, W / 2, y);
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
  const from = parseInt(opt('--from') || '108'), to = parseInt(opt('--to') || '363');
  const format = opt('--format') || 'jpg', quality = parseInt(opt('--quality') || '95', 10);
  const ext = format === 'png' ? '.png' : '.jpg';
  for (let f = from; f <= to; f++) {
    fs.writeFileSync(path.join(dir, 'frame' + String(f).padStart(4, '0') + ext), encode(drawFrame(f / FPS), format, quality));
    if (f % 120 === 0) console.log(f);
  }
  console.log('done', from, to, format, quality);
} else { console.error('usage: --frames <dir> --from --to | --at <sec> --out <file>'); process.exit(1); }
