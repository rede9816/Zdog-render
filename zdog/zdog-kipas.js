// Zdog kipas pendingin laptop terurai — segmen tengah Tech. Frame global 103..355.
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
// BASE backdrop
let basePlate;
{ const a = part('base', 0, 0, -60); basePlate = new Zdog.Anchor({ addTo: a });
  plate(basePlate, 560, 700, 60, '#14304a'); rrect(basePlate, 508, 648, 48, '#1a4060', { translate: { z: 8 } });
  for (const [x, y] of [[-220,-290],[220,-290],[-220,290],[220,290]]) dot(basePlate, x, y, 16, 18, '#ffd166'); }
// LAYAR LAPTOP
{ const a = part('layar', -300, -575, 60);
  plate(a, 500, 300, 28, '#1b1b2b');
  rrect(a, 452, 252, 18, '#0d2438', { translate: { z: 12 } });
  for (let i = 0; i < 5; i++) rrect(a, 300 - (i % 3) * 70, 22, 10, ['#7ee2ff','#7dff9a','#ffd23a','#ff8ab0','#7ee2ff'][i], { translate: { x: -190 + (300 - (i % 3) * 70) / 2, y: -84 + i * 42, z: 42 } });
  dot(a, 0, -132, 24, 14, '#57b6ff');
}
// KIPAS: housing + bilah + motor
let blades;
{ const a = part('kipas', -118, -318, 56);
  plate(a, 470, 210, 90, '#23233a');
  new Zdog.Ellipse({ addTo: a, diameter: 188, stroke: 14, fill: true, color: '#14141f', translate: { x: -110, z: 18 } });
  blades = new Zdog.Anchor({ addTo: a, translate: { x: -110, z: 34 } });
  for (let i = 0; i < 9; i++) {
    const ang = i * TAU / 9;
    const b = rrect(blades, 38, 92, 17, i % 2 ? '#aebdd2' : '#7d92b2', { translate: { x: Math.cos(ang) * 56, y: Math.sin(ang) * 56 } });
    b.rotate.z = ang + 0.65;
  }
  dot(a, -110, 0, 48, 50, '#ffd23a'); dot(a, -110, 0, 58, 22, '#7a4a08');
  // motor + kabel
  rrect(a, 150, 120, 24, '#3d4a6e', { translate: { x: 128, z: 16 } });
  for (let i = 0; i < 3; i++) line(a, [{x:78,y:-34+i*34},{x:178,y:-34+i*34}], 10, '#57b6ff', 30);
  line(a, [{x:196,y:44},{x:252,y:88},{x:238,y:150}], 16, '#e2473f', 10);
  line(a, [{x:176,y:58},{x:224,y:104},{x:206,y:156}], 14, '#17171f', 8);
}
// HEATSINK sirip tembaga + debu
const dust = [];
{ const a = part('heatsink', -28, -108, 50);
  plate(a, 500, 150, 24, '#8a4a1e');
  for (let i = 0; i < 13; i++) {
    const x = -216 + i * 36;
    rrect(a, 20, 118, 7, i % 2 ? '#e08a3c' : '#c8742c', { translate: { x, z: 16 } });
    rrect(a, 7, 100, 3, '#ffb066', { translate: { x: x - 4, z: 26 } });
  }
  for (let i = 0; i < 16; i++) {
    const x = -210 + (i * 53) % 420, y = -52 + (i * 37) % 104;
    dust.push(dot(a, x, y, 40, 19 + (i % 3) * 7, i % 2 ? '#c2b294' : '#a08c68'));
  }
}
// HEAT PIPE tembaga
let pipeGlow;
{ const a = part('heatpipe', 62, 88, 46);
  line(a, [{x:-242,y:-16},{x:242,y:-16}], 42, '#a85a24', 8);
  pipeGlow = line(a, [{x:-242,y:-16},{x:242,y:-16}], 27, '#e08a3c', 18);
  line(a, [{x:-242,y:-27},{x:242,y:-27}], 8, '#ffcf9a', 30);
  line(a, [{x:-190,y:30},{x:190,y:30}], 34, '#a85a24', 6);
  line(a, [{x:-190,y:30},{x:190,y:30}], 21, '#d97e34', 14);
  line(a, [{x:-242,y:-16},{x:-242,y:44}], 30, '#c8742c', 10);
  line(a, [{x:242,y:-16},{x:242,y:-52}], 30, '#c8742c', 10);
  for (const [x, y] of [[-242, 44], [242, -52]]) dot(a, x, y, 34, 42, '#ffd166');
}
// MOTHERBOARD + PROSESOR
let cpuGlow;
{ const a = part('prosesor', 152, 272, 40);
  plate(a, 500, 190, 26, '#14532d');
  cpuGlow = rrect(a, 170, 130, 16, '#2b2b44', { translate: { x: -120, z: 14 } });
  rrect(a, 118, 82, 10, '#57b6ff', { translate: { x: -120, z: 26 } });
  for (let i = 0; i < 6; i++) { const x = -190 + i * 28; rrect(a, 12, 20, 4, '#ffd166', { translate: { x, y: -78, z: 10 } }); rrect(a, 12, 20, 4, '#ffd166', { translate: { x, y: 78, z: 10 } }); }
  for (const [x, y] of [[70,-48],[140,-48],[70,26],[140,26],[205,-10]]) rrect(a, 52, 58, 9, '#37b67a', { translate: { x, y, z: 12 } });
  for (let i = 0; i < 4; i++) line(a, [{x:36,y:-70+i*20},{x:220,y:-70+i*20}], 6, '#7dff9a', 8);
}
// CASING BASE + KEYBOARD
{ const a = part('casing', 262, 488, 32);
  plate(a, 540, 210, 36, '#2b2b44');
  rrect(a, 486, 160, 28, '#3d4a6e', { translate: { z: 10 } });
  for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++)
    rrect(a, 42, 30, 7, '#1d2b3a', { translate: { x: -196 + i * 49, y: -52 + r * 44, z: 42 } });
  rrect(a, 170, 34, 12, '#57b6ff', { translate: { y: 66, z: 42 } });
  for (const sx of [-1, 1]) rrect(a, 110, 26, 10, '#14141f', { translate: { x: sx * 176, y: 118, z: 4 } });
}
const clamp01 = v => Math.max(0, Math.min(1, v));
const ease = v => { v = clamp01(v); return v * v * (3 - 2 * v); };
const easeOutBack = v => { v = clamp01(v); const c = 1.35; return 1 + (c + 1) * Math.pow(v - 1, 3) + c * Math.pow(v - 1, 2); };
const easeInOut = v => { v = clamp01(v); return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; };
const segAt = t => SEGS.find(s => t >= s.start && t < s.end + 0.12) || SEGS[SEGS.length - 1];
const ACTIVE = { 2: 'heatpipe', 3: 'kipas', 4: 'heatsink' };
const ORDER = ['layar', 'kipas', 'heatsink', 'heatpipe', 'prosesor', 'casing'];
const T_IN = 103 / 30, T_OUT = 356 / 30, T_EXP = SEGS[1].start + 0.55, T_RE = SEGS[4].start - 0.85;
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
function fanAngle(t) {
  const pts = [[0, 7], [SEGS[2].start, 20], [SEGS[3].start, 31], [SEGS[4].start, 11]];
  let ang = 0;
  for (let i = 0; i < pts.length; i++) {
    const [t0, r] = pts[i], t1 = i + 1 < pts.length ? pts[i + 1][0] : t;
    if (t <= t0) break;
    ang += r * (Math.min(t, t1) - t0);
  }
  return ang;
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
  for (const name of ['prosesor', 'heatpipe', 'heatsink']) setVis(parts[name].anchor, partExplode(t, name) > 0.12);
  if (basePlate) setVis(basePlate, e < 0.45);
  if (blades) blades.rotate.z = fanAngle(t);
  const dustIn = seg.i >= 4 ? ease((t - seg.start) / 0.7) : 0;
  dust.forEach((d, i) => { const s = Math.max(0.001, dustIn * (1 + Math.sin(t * 3 + i) * 0.08)); d.visible = dustIn > 0.02; d.scale = { x: s * 1.35, y: s * 0.8, z: 1 }; });
  if (pipeGlow) pipeGlow.color = seg.i === 2 ? (Math.sin(t * 9) > 0 ? '#ffb066' : '#e08a3c') : '#e08a3c';
  if (cpuGlow) cpuGlow.color = seg.i >= 2 && seg.i <= 4 ? '#4a2b44' : '#2b2b44';
  const main = createCanvas(W, H); const g = main.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#10283e'); grad.addColorStop(0.6, '#173a52'); grad.addColorStop(1, '#0a1a2a');
  g.fillStyle = grad; g.fillRect(0, 0, W, H);
  // jendela + poster di dinding meja kerja
  g.fillStyle = '#cfe9ff'; roundRect(g, 64, 300, 300, 360, 18); g.fill();
  g.strokeStyle = '#5a3d1e'; g.lineWidth = 14; roundRect(g, 64, 300, 300, 360, 18); g.stroke();
  g.beginPath(); g.moveTo(214, 300); g.lineTo(214, 660); g.moveTo(64, 480); g.lineTo(364, 480); g.stroke();
  g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(140, 380, 42, 0, TAU); g.fill();
  g.fillStyle = '#173a52'; roundRect(g, 716, 320, 300, 300, 18); g.fill();
  g.strokeStyle = '#ffd23a'; g.lineWidth = 8; roundRect(g, 716, 320, 300, 300, 18); g.stroke();
  g.fillStyle = '#7ee2ff'; g.font = '700 54px Poppins, sans-serif'; g.textAlign = 'center';
  g.fillText('TECH', 866, 440); g.fillStyle = '#ffd23a'; g.fillText('TIPS', 866, 520);
  const glow = g.createRadialGradient(W / 2, 930, 60, W / 2, 930, 640);
  glow.addColorStop(0, 'rgba(255,150,60,0.16)'); glow.addColorStop(1, 'rgba(255,150,60,0)');
  g.fillStyle = glow; g.fillRect(0, 220, W, 1420);
  // meja kerja
  g.fillStyle = '#5a3d1e'; g.fillRect(0, 1452, W, 468);
  g.fillStyle = '#8a5f30'; g.fillRect(0, 1452, W, 16);
  g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 5;
  for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(0, 1452 + i * 116); g.lineTo(W, 1452 + i * 116); g.stroke(); }
  g.fillStyle = 'rgba(0,0,0,0.32)'; g.beginPath(); g.ellipse(W / 2, 1492, 350, 44, 0, 0, TAU); g.fill();
  // mug kiri + mouse kanan
  g.save(); g.translate(130, 1380);
  g.fillStyle = '#e2473f'; roundRect(g, -72, -80, 144, 160, 22); g.fill();
  g.strokeStyle = '#a82a24'; g.lineWidth = 18; g.beginPath(); g.arc(88, 0, 46, -1.2, 1.2); g.stroke();
  g.fillStyle = '#fff3df'; g.font = '700 40px Poppins, sans-serif'; g.textAlign = 'center'; g.fillText('KOPI', 0, 14);
  g.restore();
  g.save(); g.translate(928, 1408);
  g.fillStyle = '#2b2b44'; g.beginPath(); g.ellipse(0, 0, 78, 104, 0, 0, TAU); g.fill();
  g.strokeStyle = '#14141f'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, -104); g.lineTo(0, -20); g.stroke();
  g.fillStyle = '#ffd23a'; roundRect(g, -13, -78, 26, 52, 13); g.fill();
  g.restore();
  illo.updateRenderGraph();
  g.drawImage(illoCanvas, 0, 0);
  // gelombang panas keluar kanan (seg 2-4)
  if (seg.i >= 2 && seg.i <= 4) {
    g.save(); g.strokeStyle = 'rgba(255,122,42,0.85)'; g.lineWidth = 13; g.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const yy = 760 + i * 120, ph = (t * 160 + i * 70) % 150;
      g.globalAlpha = 0.85 * (1 - ph / 170);
      g.beginPath();
      for (let x = 0; x <= 130; x += 10) { const px = 830 + ph * 0.7 + x, py = yy + Math.sin((x + t * 220) / 34) * 20; x === 0 ? g.moveTo(px, py) : g.lineTo(px, py); }
      g.stroke();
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
  const from = parseInt(opt('--from') || '103'), to = parseInt(opt('--to') || '355');
  const format = opt('--format') || 'jpg', quality = parseInt(opt('--quality') || '95', 10);
  const ext = format === 'png' ? '.png' : '.jpg';
  for (let f = from; f <= to; f++) {
    fs.writeFileSync(path.join(dir, 'frame' + String(f).padStart(4, '0') + ext), encode(drawFrame(f / FPS), format, quality));
    if (f % 120 === 0) console.log(f);
  }
  console.log('done', from, to, format, quality);
} else { console.error('usage: --frames <dir> --from --to | --at <sec> --out <file>'); process.exit(1); }
