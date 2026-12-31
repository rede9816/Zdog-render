// Zdog keyboard terurai — segmen tengah suara-ketikan. Frame global 626..999.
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
  plate(basePlate, 560, 780, 60, '#16283e'); rrect(basePlate, 508, 728, 48, '#1d3654', { translate: { z: 8 } });
  for (const [x, y] of [[-222,-342],[222,-342],[-222,342],[222,342]]) dot(basePlate, x, y, 16, 18, '#ffd23a'); }
// GELOMBANG SUARA: busur dari tombol + titik bunyi
let gelombangDots = [];
{ const a = part('gelombang', -430, -700, 58);
  const arc = (r, c, z) => { const pts = [];
    for (let i = 0; i <= 16; i++) { const t = Math.PI * (0.15 + 0.7 * i / 16);
      pts.push({ x: Math.cos(t) * r, y: 92 - Math.sin(t) * r }); }
    line(a, pts, 24, c, z); };
  arc(230, '#ffd23a', 16); arc(168, '#ffb02a', 22); arc(106, '#fff0b8', 28);
  gelombangDots.push(dot(a, 0, 104, 36, 40, '#ff5a5a'));
  for (const [x, y, c] of [[-262,-36,'#7ee2ff'],[262,-52,'#7dff9a'],[-196,-150,'#ff8ab0'],[208,-168,'#ffd23a']])
    gelombangDots.push(dot(a, x, y, 30, 30, c));
}
// KEYCAPS: 3 baris tombol + spasi + enter
let keyHighlight;
{ const a = part('keycaps', -268, -500, 62);
  plate(a, 620, 300, 42, '#2e2e4a');
  const cols = ['#57b6ff','#ffd23a','#ff8ab0','#7dff9a','#e8e2d4','#ff9a3a','#aebdd2','#7ee2ff'];
  for (let r = 0; r < 3; r++) for (let i = 0; i < 8; i++) {
    const x = -252 + i * 72, y = -92 + r * 74;
    rrect(a, 60, 60, 13, shade(cols[(i + r * 3) % 8], -55), { translate: { x: x + 5, y: y + 7, z: 14 } });
    rrect(a, 60, 60, 13, cols[(i + r * 3) % 8], { translate: { x, y, z: 26 } });
    rrect(a, 34, 12, 5, '#ffffff', { translate: { x, y: y - 8, z: 40 } });
  }
  keyHighlight = rrect(a, 68, 68, 15, '#ff3b30', { translate: { x: -36, y: -18, z: 34 } });
  rrect(a, 300, 54, 14, '#e8e2d4', { translate: { x: -72, y: 116, z: 26 } });
  rrect(a, 150, 54, 14, '#37e08b', { translate: { x: 196, y: 116, z: 26 } });
  rrect(a, 86, 16, 6, '#123a2a', { translate: { x: 196, y: 116, z: 40 } });
}
// SWITCH: batang switch warna-warni di atas pelat
{ const a = part('switch', -108, -272, 56);
  plate(a, 600, 150, 30, '#3d4a6e');
  const cols = ['#ff5a5a','#57b6ff','#ffd23a','#7dff9a'];
  for (let i = 0; i < 8; i++) { const x = -252 + i * 72;
    rrect(a, 46, 46, 10, '#e8e2d4', { translate: { x, y: -18, z: 22 } });
    line(a, [{x: x - 14, y: -34}, {x: x + 14, y: -34}], 13, cols[i % 4], 38);
    line(a, [{x, y: -48}, {x, y: -20}], 13, cols[i % 4], 38);
    dot(a, x, 34, 30, 17, i % 3 ? '#ffd23a' : '#ff5a5a');
  }
  rrect(a, 210, 24, 8, '#ffd23a', { translate: { y: 58, z: 28 } });
}
// PCB: chip AI + jalur + kapasitor
let chipAI;
{ const a = part('pcb', 42, -38, 52);
  plate(a, 600, 210, 28, '#14532d');
  for (let i = 0; i < 5; i++) line(a, [{x:-272,y:-80+i*28},{x:272,y:-80+i*28}], 5, '#7dff9a', 10);
  chipAI = rrect(a, 230, 150, 18, '#14141f', { translate: { x: -120, z: 24 } });
  rrect(a, 158, 92, 12, '#ffd23a', { translate: { x: -120, z: 40 } });
  rrect(a, 92, 30, 8, '#7a4a08', { translate: { x: -120, y: -18, z: 52 } });
  dot(a, -196, -54, 54, 16, '#ffffff');
  for (let i = 0; i < 6; i++) rrect(a, 13, 30, 4, '#e8c84a', { translate: { x: -210 + i * 38, y: 88, z: 14 } });
  for (const [x, y] of [[96,-58],[176,-58],[136,8]]) { dot(a, x, y, 26, 54, '#2a7ab5'); dot(a, x, y, 40, 31, '#57b6ff'); }
  rrect(a, 150, 50, 11, '#23233a', { translate: { x: 150, y: 66, z: 22 } });
  for (let i = 0; i < 4; i++) dot(a, 102 + i * 32, 66, 36, 17, i === 3 ? '#ff5a5a' : '#37e08b');
}
// CASING BAWAH + kabel
let ledKb;
{ const a = part('casing', 208, 192, 48);
  line(a, [{x:250,y:-30},{x:330,y:-120},{x:316,y:-240}], 16, '#14141f', 6);
  dot(a, 314, -252, 10, 30, '#2e2e4a');
  plate(a, 620, 190, 46, '#1b1b2b');
  rrect(a, 532, 126, 36, '#23233a', { translate: { z: 12 } });
  for (let i = 0; i < 6; i++) rrect(a, 52, 13, 6, '#101c33', { translate: { x: -190 + i * 76, y: -34, z: 26 } });
  ledKb = dot(a, 0, 28, 40, 36, '#ff3b30');
  for (const x of [-110, -56, 56, 110]) dot(a, x, 28, 34, 21, '#3d4a6e');
  rrect(a, 220, 28, 9, '#e2303a', { translate: { y: 68, z: 26 } });
}
// MEJA bawah
{ const a = part('meja', 356, 428, 44);
  rrect(a, 660, 52, 16, '#5a3d1e', { translate: { z: 14 } });
  rrect(a, 660, 18, 8, '#8a5a34', { translate: { y: -20, z: 26 } });
  for (const x of [-280, 280]) rrect(a, 44, 110, 12, '#3d2f22', { translate: { x, y: 76, z: 8 } });
}
const clamp01 = v => Math.max(0, Math.min(1, v));
const ease = v => { v = clamp01(v); return v * v * (3 - 2 * v); };
const easeOutBack = v => { v = clamp01(v); const c = 1.35; return 1 + (c + 1) * Math.pow(v - 1, 3) + c * Math.pow(v - 1, 2); };
const easeInOut = v => { v = clamp01(v); return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; };
const segAt = t => SEGS.find(s => t >= s.start && t < s.end + 0.12) || SEGS[SEGS.length - 1];
const ACTIVE = { 1: 'gelombang', 2: 'pcb', 3: 'keycaps', 4: 'switch' };
const ORDER = ['gelombang', 'keycaps', 'switch', 'pcb', 'casing', 'meja'];
const T_IN = 626 / 30, T_OUT = 1000 / 30, T_EXP = SEGS[0].start + 0.35, T_RE = 32.5;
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
  setVis(parts.pcb.anchor, partExplode(t, 'pcb') > 0.12);
  setVis(parts.switch.anchor, partExplode(t, 'switch') > 0.12);
  if (basePlate) setVis(basePlate, e < 0.45);
  if (chipAI) chipAI.color = seg.i === 2 && Math.sin(t * 8) > 0 ? '#4a3a2b' : '#14141f';
  if (ledKb) ledKb.color = Math.sin(t * 6) > 0 ? '#ff3b30' : '#7a1e1e';
  if (keyHighlight) keyHighlight.color = Math.sin(t * 7) > 0 ? '#ff3b30' : '#ffd23a';
  const main = createCanvas(W, H); const g = main.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#0a1830'); grad.addColorStop(0.6, '#122a44'); grad.addColorStop(1, '#060f1e');
  g.fillStyle = grad; g.fillRect(0, 0, W, H);
  // rak server lab kiri-kanan
  const rak = (x, w2, h2, c) => {
    g.fillStyle = c; g.fillRect(x, 1452 - h2, w2, h2);
    for (let r = 0; r < Math.floor(h2 / 110); r++) {
      g.fillStyle = 'rgba(42,51,80,0.9)'; g.fillRect(x + 14, 1452 - h2 + 22 + r * 110, w2 - 28, 62);
      for (let i = 0; i < 4; i++) { g.fillStyle = (r + i) % 4 === 3 ? 'rgba(255,90,90,0.9)' : 'rgba(57,224,139,0.85)';
        g.beginPath(); g.arc(x + 42 + i * 44, 1452 - h2 + 53 + r * 110, 9, 0, TAU); g.fill(); }
    }
  };
  rak(-24, 196, 1080, '#16283e'); rak(908, 196, 1180, '#122238');
  // meja bawah + waveform
  g.fillStyle = '#141e2c'; g.fillRect(0, 1452, W, 468);
  g.strokeStyle = 'rgba(255,210,58,0.85)'; g.lineWidth = 7; g.beginPath();
  for (let x = 0; x <= W; x += 18) { const y = 1548 + Math.sin(x * 0.045 + t * 3) * 34 * Math.sin(x * 0.006);
    x === 0 ? g.moveTo(x, y) : g.lineTo(x, y); }
  g.stroke();
  g.fillStyle = 'rgba(0,0,0,0.32)'; g.beginPath(); g.ellipse(W / 2, 1496, 350, 42, 0, 0, TAU); g.fill();
  const glow = g.createRadialGradient(W / 2, 920, 60, W / 2, 920, 650);
  glow.addColorStop(0, 'rgba(255,176,42,0.15)'); glow.addColorStop(1, 'rgba(255,176,42,0)');
  g.fillStyle = glow; g.fillRect(0, 220, W, 1420);
  illo.updateRenderGraph();
  g.drawImage(illoCanvas, 0, 0);
  // huruf melayang dari gelombang suara
  { const a = ease((t - SEGS[0].start) / 0.5);
    g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'middle';
    const huruf = [['A', 176, 560, '#ffd23a', 84], ['S', 904, 520, '#7ee2ff', 78],
                   ['P', 132, 830, '#ff8ab0', 70], ['7', 948, 820, '#7dff9a', 76],
                   ['K', 196, 1120, '#ffb02a', 64], ['?', 896, 1108, '#ffffff', 82]];
    huruf.forEach(([ch, x, y, c, sz], i) => {
      const bob = Math.sin(t * 1.6 + i * 1.3) * 14;
      g.font = '700 ' + sz + 'px Poppins, sans-serif';
      g.lineWidth = 12; g.strokeStyle = 'rgba(5,14,26,0.9)'; g.strokeText(ch, x, y + bob);
      g.fillStyle = c; g.fillText(ch, x, y + bob);
    });
    g.restore(); }
  // overlay terminal tebakan (seg 2-3)
  if (seg.i === 2 || seg.i === 3) {
    const a = ease((t - SEGS[1].start) / 0.35);
    g.save(); g.globalAlpha = a;
    g.fillStyle = 'rgba(8,16,26,0.9)'; roundRect(g, 44, 1246, 452, 210, 18); g.fill();
    g.strokeStyle = '#ffd23a'; g.lineWidth = 6; roundRect(g, 44, 1246, 452, 210, 18); g.stroke();
    g.font = '700 38px Poppins, sans-serif'; g.textAlign = 'left';
    const lines = seg.i === 2 ? ['> bunyi: klik klik', '> pola: dihafal', '> tombol: ???']
                              : ['> bunyi: klik', '> tombol: A?', '> berikutnya: S?'];
    const shown = Math.min(3, 1 + Math.floor(Math.max(0, t - seg.start) / 0.9));
    for (let i = 0; i < shown; i++) { g.fillStyle = i === 2 ? '#ff8a8a' : '#7ee2ff'; g.fillText(lines[i], 72, 1312 + i * 58); }
    g.restore();
  }
  // overlay mikrofon dekat (seg 4)
  if (seg.i === 4) {
    const a = ease((t - seg.start) / 0.35);
    g.save(); g.globalAlpha = a; g.translate(862, 1338); g.rotate(-0.04);
    g.fillStyle = '#7a1e1e'; roundRect(g, -164, -118, 328, 236, 24); g.fill();
    g.strokeStyle = '#ffd23a'; g.lineWidth = 7; roundRect(g, -164, -118, 328, 236, 24); g.stroke();
    g.fillStyle = '#3d4a6e'; g.beginPath(); g.ellipse(-72, -34, 46, 62, 0, 0, TAU); g.fill();
    g.strokeStyle = '#d8e2ee'; g.lineWidth = 8;
    for (const dy of [-28, 0, 28]) { g.beginPath(); g.moveTo(-112, -34 + dy); g.lineTo(-32, -34 + dy); g.stroke(); }
    g.fillStyle = '#14141f'; roundRect(g, -88, 26, 32, 66, 12); g.fill();
    g.fillStyle = '#ffffff'; g.font = '700 42px Poppins, sans-serif'; g.textAlign = 'center';
    g.fillText('MIK', 66, -28); g.fillText('DEKAT!', 66, 30);
    g.fillStyle = '#ffd23a'; g.font = '700 34px Poppins, sans-serif';
    g.fillText('KONDISI LAB', 0, 92);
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
  const from = parseInt(opt('--from') || '626'), to = parseInt(opt('--to') || '999');
  const format = opt('--format') || 'jpg', quality = parseInt(opt('--quality') || '95', 10);
  const ext = format === 'png' ? '.png' : '.jpg';
  for (let f = from; f <= to; f++) {
    fs.writeFileSync(path.join(dir, 'frame' + String(f).padStart(4, '0') + ext), encode(drawFrame(f / FPS), format, quality));
    if (f % 120 === 0) console.log(f);
  }
  console.log('done', from, to, format, quality);
} else { console.error('usage: --frames <dir> --from --to | --at <sec> --out <file>'); process.exit(1); }
