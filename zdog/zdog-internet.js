// Zdog menara sinyal + router terurai — segmen tengah internet-mati. Frame global 888..1222.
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
function line(addTo, pts, stroke, color, z = 0) { return new Zdog.Shape({ addTo, path: pts, stroke, color, translate: { z } }); }
function plate(a, w, h, r, color) { rrect(a, w, h, r, shade(color, -45), { translate: { x: 14, y: 16, z: -18 } }); rrect(a, w, h, r, color, {}); }
const parts = {};
function part(name, assembledY, explodedY, z) { const a = new Zdog.Anchor({ addTo: obj }); parts[name] = { anchor: a, assembledY, explodedY, z }; return a; }
// BASE backdrop plate
let basePlate;
{ const a = part('base', -40, -40, -60); basePlate = new Zdog.Anchor({ addTo: a });
  plate(basePlate, 540, 760, 60, '#16283e'); rrect(basePlate, 488, 708, 48, '#1d3654', { translate: { z: 8 } });
  for (const [x, y] of [[-212,-332],[212,-332],[-212,332],[212,332]]) dot(basePlate, x, y, 16, 18, '#ff5a5a'); }
// ANTENA MENARA: tiang + panel pemancar + lampu merah
let lampuMenara;
{ const a = part('antena', -360, -668, 62);
  line(a, [{x:-52,y:118},{x:-16,y:-118}], 15, '#aebdd2', 10);
  line(a, [{x:52,y:118},{x:16,y:-118}], 15, '#aebdd2', 10);
  for (let i = 0; i < 4; i++) line(a, [{x:-46+i*9,y:78-i*56},{x:46-i*9,y:78-i*56}], 9, '#7d8ea8', 14);
  line(a, [{x:-40,y:52},{x:34,y:-58}], 7, '#7d8ea8', 12);
  line(a, [{x:40,y:52},{x:-34,y:-58}], 7, '#7d8ea8', 12);
  rrect(a, 74, 150, 18, '#e8e2d4', { translate: { x: -118, y: -52, z: 30 } });
  rrect(a, 74, 150, 18, '#d8e2ee', { translate: { x: 118, y: -52, z: 30 } });
  rrect(a, 44, 108, 12, '#b9c8dc', { translate: { x: -118, y: -52, z: 44 } });
  rrect(a, 44, 108, 12, '#b9c8dc', { translate: { x: 118, y: -52, z: 44 } });
  rrect(a, 56, 96, 14, '#c23a3a', { translate: { x: -196, y: -18, z: 24 } });
  rrect(a, 56, 30, 8, '#ffffff', { translate: { x: -196, y: -42, z: 38 } });
  dot(a, 196, 6, 26, 62, '#aebdd2'); dot(a, 196, 6, 40, 30, '#7d8ea8');
  lampuMenara = dot(a, 0, -142, 40, 34, '#ff3b30');
  line(a, [{x:0,y:-118},{x:0,y:-132}], 10, '#aebdd2', 20);
}
// GELOMBANG SINYAL PUTUS: busur wifi retak + silang merah
let silang;
{ const a = part('gelombang', -196, -478, 58);
  const arc = (r, c, z) => {
    const pts = [];
    for (let i = 0; i <= 14; i++) { const t = Math.PI * (0.18 + 0.64 * i / 14);
      pts.push({ x: Math.cos(t) * r, y: 66 - Math.sin(t) * r }); }
    line(a, pts, 26, c, z);
  };
  arc(196, '#57b6ff', 16); arc(140, '#7ee2ff', 22); arc(86, '#d8ecf4', 28);
  dot(a, 0, 78, 34, 38, '#ffd23a');
  // retakan: garis gelap memotong busur
  line(a, [{x:52,y:-96},{x:88,y:-30},{x:60,y:26}], 13, '#0d1e33', 46);
  line(a, [{x:-96,y:-64},{x:-58,y:-8}], 11, '#0d1e33', 46);
  silang = new Zdog.Anchor({ addTo: a, translate: { z: 58 } });
  line(silang, [{x:-118,y:-118},{x:118,y:118}], 42, '#ff3b30', 0);
  line(silang, [{x:118,y:-118},{x:-118,y:118}], 42, '#ff3b30', 0);
}
// CASING ROUTER ATAS
{ const a = part('routerAtas', -58, -268, 56);
  plate(a, 440, 168, 46, '#23233a');
  rrect(a, 372, 112, 34, '#2e2e4a', { translate: { z: 12 } });
  for (let i = 0; i < 5; i++) rrect(a, 44, 12, 6, '#14141f', { translate: { x: -128 + i * 64, y: -30, z: 28 } });
  dot(a, 0, 34, 30, 30, '#57b6ff');
  for (const [x, y] of [[-192,-58],[192,-58],[-192,58],[192,58]]) dot(a, x, y, 24, 18, '#57b6ff');
  rrect(a, 150, 26, 9, '#ffd23a', { translate: { y: 58, z: 26 } });
}
// PCB ROUTER: chip + jalur + kapasitor
let chipRouter;
{ const a = part('pcb', 62, -66, 52);
  plate(a, 440, 196, 26, '#14532d');
  for (let i = 0; i < 4; i++) line(a, [{x:-198,y:-72+i*24},{x:198,y:-72+i*24}], 5, '#7dff9a', 10);
  chipRouter = rrect(a, 196, 136, 16, '#14141f', { translate: { x: -88, z: 24 } });
  rrect(a, 130, 78, 10, '#ffd23a', { translate: { x: -88, z: 40 } });
  rrect(a, 76, 26, 7, '#7a4a08', { translate: { x: -88, y: -16, z: 52 } });
  dot(a, -150, -46, 54, 15, '#ffffff');
  for (let i = 0; i < 5; i++) rrect(a, 12, 26, 4, '#e8c84a', { translate: { x: -158 + i * 36, y: 80, z: 14 } });
  for (const [x, y] of [[86,-52],[150,-52],[118,6]]) { dot(a, x, y, 26, 52, '#2a7ab5'); dot(a, x, y, 40, 30, '#57b6ff'); }
  rrect(a, 120, 44, 10, '#23233a', { translate: { x: 118, y: 62, z: 22 } });
  for (let i = 0; i < 4; i++) dot(a, 76 + i * 28, 62, 36, 16, i === 3 ? '#ff5a5a' : '#37e08b');
}
// CASING ROUTER BAWAH + dua antena router
let ledRouter;
{ const a = part('routerBawah', 196, 142, 48);
  line(a, [{x:-196,y:-40},{x:-258,y:-238}], 17, '#14141f', 6);
  line(a, [{x:196,y:-40},{x:258,y:-238}], 17, '#14141f', 6);
  dot(a, -262, -250, 10, 30, '#2e2e4a'); dot(a, 262, -250, 10, 30, '#2e2e4a');
  plate(a, 440, 176, 46, '#1b1b2b');
  rrect(a, 372, 118, 34, '#23233a', { translate: { z: 12 } });
  for (let i = 0; i < 4; i++) rrect(a, 58, 34, 10, '#101c33', { translate: { x: -132 + i * 88, y: 34, z: 26 } });
  ledRouter = dot(a, 0, -36, 40, 34, '#ff3b30');
  for (const x of [-92, -46, 46, 92]) dot(a, x, -36, 34, 20, '#3d4a6e');
  rrect(a, 170, 26, 9, '#e2303a', { translate: { y: 66, z: 26 } });
}
// KAKI MENARA bawah router: rangka tiang ke tanah
{ const a = part('kaki', 330, 386, 44);
  line(a, [{x:-34,y:-58},{x:-104,y:104}], 15, '#7d8ea8', 10);
  line(a, [{x:34,y:-58},{x:104,y:104}], 15, '#7d8ea8', 10);
  for (let i = 0; i < 3; i++) line(a, [{x:-56-i*20,y:-6+i*48},{x:56+i*20,y:-6+i*48}], 9, '#5a6a82', 14);
  rrect(a, 300, 44, 14, '#2a3d55', { translate: { y: 122, z: 16 } });
  for (const x of [-118, 118]) dot(a, x, 122, 30, 24, '#ffd23a');
}
const clamp01 = v => Math.max(0, Math.min(1, v));
const ease = v => { v = clamp01(v); return v * v * (3 - 2 * v); };
const easeOutBack = v => { v = clamp01(v); const c = 1.35; return 1 + (c + 1) * Math.pow(v - 1, 3) + c * Math.pow(v - 1, 2); };
const easeInOut = v => { v = clamp01(v); return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; };
const segAt = t => SEGS.find(s => t >= s.start && t < s.end + 0.12) || SEGS[SEGS.length - 1];
const ACTIVE = { 1: 'routerAtas', 2: 'gelombang', 3: 'pcb', 4: 'routerBawah', 5: 'antena' };
const ORDER = ['antena', 'gelombang', 'routerAtas', 'pcb', 'routerBawah', 'kaki'];
const T_IN = 888 / 30, T_OUT = 1223 / 30, T_EXP = SEGS[1].start + 0.35, T_RE = 40.0;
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
  // zoom masuk pelan sepanjang segmen: skala 0.87 -> 0.95 (+9,2%)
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
  setVis(parts.pcb.anchor, partExplode(t, 'pcb') > 0.12);
  if (basePlate) setVis(basePlate, e < 0.45);
  if (silang) setVis(silang, seg.i >= 2);
  if (chipRouter) chipRouter.color = seg.i === 3 && Math.sin(t * 8) > 0 ? '#4a3a2b' : '#14141f';
  if (ledRouter) ledRouter.color = Math.sin(t * 6) > 0 ? '#ff3b30' : '#7a1e1e';
  if (lampuMenara) lampuMenara.color = seg.i >= 4 && Math.sin(t * 5) > 0 ? '#39ff6a' : '#ff3b30';
  const main = createCanvas(W, H); const g = main.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#0a1830'); grad.addColorStop(0.6, '#122a44'); grad.addColorStop(1, '#060f1e');
  g.fillStyle = grad; g.fillRect(0, 0, W, H);
  // siluet gedung kota malam kiri-kanan
  const gedung = (x, w2, h2, c) => {
    g.fillStyle = c; g.fillRect(x, 1452 - h2, w2, h2);
    for (let r = 0; r < Math.floor(h2 / 92); r++) for (let i = 0; i < Math.floor(w2 / 58); i++) {
      g.fillStyle = (r * 3 + i * 7) % 4 === 0 ? 'rgba(255,217,138,0.85)' : 'rgba(127,178,216,0.35)';
      g.fillRect(x + 16 + i * 58, 1452 - h2 + 26 + r * 92, 32, 44);
    }
  };
  gedung(-30, 210, 980, '#16283e'); gedung(900, 220, 1120, '#122238'); gedung(64, 130, 640, '#1a3049');
  // jalan bawah
  g.fillStyle = '#141e2c'; g.fillRect(0, 1452, W, 468);
  g.strokeStyle = 'rgba(255,210,58,0.8)'; g.lineWidth = 12; g.setLineDash([90, 70]);
  g.beginPath(); g.moveTo(0, 1548); g.lineTo(W, 1548); g.stroke(); g.setLineDash([]);
  g.fillStyle = 'rgba(0,0,0,0.32)'; g.beginPath(); g.ellipse(W / 2, 1500, 340, 42, 0, 0, TAU); g.fill();
  const glow = g.createRadialGradient(W / 2, 920, 60, W / 2, 920, 650);
  glow.addColorStop(0, seg.i >= 4 ? 'rgba(57,255,106,0.12)' : 'rgba(255,90,90,0.14)');
  glow.addColorStop(1, 'rgba(255,90,90,0)');
  g.fillStyle = glow; g.fillRect(0, 220, W, 1420);
  illo.updateRenderGraph();
  g.drawImage(illoCanvas, 0, 0);
  // overlay HP kalkulator (seg 3)
  if (seg.i === 3) {
    const a = ease((t - seg.start) / 0.35);
    g.save(); g.globalAlpha = a; g.translate(848, 1330); g.rotate(-0.05);
    g.fillStyle = '#1b1b2b'; roundRect(g, -108, -196, 216, 392, 30); g.fill();
    g.strokeStyle = '#ffd23a'; g.lineWidth = 7; roundRect(g, -108, -196, 216, 392, 30); g.stroke();
    g.fillStyle = '#cfe8c8'; roundRect(g, -86, -172, 172, 74, 12); g.fill();
    g.fillStyle = '#1d3a1d'; g.font = '700 52px Poppins, sans-serif'; g.textAlign = 'right';
    g.fillText('0', 72, -118);
    for (let r = 0; r < 4; r++) for (let i = 0; i < 3; i++) {
      g.fillStyle = (r === 3 && i === 2) ? '#e2303a' : '#3d4a6e';
      roundRect(g, -86 + i * 62, -78 + r * 62, 50, 48, 10); g.fill();
    }
    g.restore();
    g.save(); g.globalAlpha = a;
    g.fillStyle = 'rgba(8,16,26,0.88)'; roundRect(g, 44, 1246, 408, 200, 18); g.fill();
    g.strokeStyle = '#ff5a5a'; g.lineWidth = 6; roundRect(g, 44, 1246, 408, 200, 18); g.stroke();
    g.font = '700 37px Poppins, sans-serif'; g.textAlign = 'left';
    const lines = ['> sinyal: kosong', '> chat: nyangkut', '> HP: kalkulator'];
    const shown = Math.min(3, 1 + Math.floor(Math.max(0, t - seg.start) / 0.85));
    for (let i = 0; i < shown; i++) { g.fillStyle = i === 2 ? '#ff5a5a' : '#7ee2ff'; g.fillText(lines[i], 72, 1308 + i * 56); }
    g.restore();
  }
  // overlay telepon + SMS + radio hidup (seg 4-5)
  if (seg.i >= 4) {
    const a = ease((t - SEGS[3].start) / 0.35);
    g.save(); g.globalAlpha = a; g.translate(206, 1338); g.rotate(0.04);
    g.fillStyle = '#123a2a'; roundRect(g, -150, -110, 300, 220, 24); g.fill();
    g.strokeStyle = '#39ff6a'; g.lineWidth = 7; roundRect(g, -150, -110, 300, 220, 24); g.stroke();
    g.fillStyle = '#ffffff'; g.font = '700 44px Poppins, sans-serif'; g.textAlign = 'center';
    g.fillText('TELEPON', 0, -34); g.fillText('SMS MASUK', 0, 30);
    g.fillStyle = '#7dff9a'; g.font = '700 38px Poppins, sans-serif';
    g.fillText('MASIH BISA', 0, 86);
    g.restore();
    g.save(); g.globalAlpha = a; g.translate(862, 1346); g.rotate(-0.04);
    g.fillStyle = '#b5452f'; roundRect(g, -158, -92, 316, 184, 22); g.fill();
    g.strokeStyle = '#ffd23a'; g.lineWidth = 7; roundRect(g, -158, -92, 316, 184, 22); g.stroke();
    g.fillStyle = '#3a2a20'; g.beginPath(); g.arc(-78, 0, 52, 0, TAU); g.fill();
    g.fillStyle = '#e8d8b8'; g.beginPath(); g.arc(72, -22, 34, 0, TAU); g.fill();
    g.strokeStyle = '#d8e2ee'; g.lineWidth = 9; g.beginPath();
    g.moveTo(118, -78); g.lineTo(196, -208); g.stroke();
    g.fillStyle = '#ffffff'; g.font = '700 42px Poppins, sans-serif'; g.textAlign = 'center';
    g.fillText('RADIO', 58, 66);
    g.restore();
  }
  // label pill
  const label = seg.label;
  const pop = easeOutBack((t - seg.start) / 0.38);
  const fade = clamp01((t - seg.start) / 0.22) * clamp01((seg.end + 0.12 - t) / 0.22);
  g.save(); g.globalAlpha = Math.max(0, Math.min(1, fade));
  g.translate(W / 2, 238); g.scale(0.94 + 0.06 * pop, 0.94 + 0.06 * pop);
  g.font = '700 54px Poppins, sans-serif';
  const lw = g.measureText(label).width + 84;
  g.fillStyle = 'rgba(0,0,0,0.35)'; roundRect(g, -lw / 2, -42, lw, 96, 48); g.fill();
  g.fillStyle = seg.i >= 4 ? '#37b67a' : '#ff5a5a'; roundRect(g, -lw / 2, -48, lw, 96, 48); g.fill();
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
  const from = parseInt(opt('--from') || '888'), to = parseInt(opt('--to') || '1222');
  const format = opt('--format') || 'jpg', quality = parseInt(opt('--quality') || '95', 10);
  const ext = format === 'png' ? '.png' : '.jpg';
  for (let f = from; f <= to; f++) {
    fs.writeFileSync(path.join(dir, 'frame' + String(f).padStart(4, '0') + ext), encode(drawFrame(f / FPS), format, quality));
    if (f % 120 === 0) console.log(f);
  }
  console.log('done', from, to, format, quality);
} else { console.error('usage: --frames <dir> --from --to | --at <sec> --out <file>'); process.exit(1); }
