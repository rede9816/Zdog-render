// Zdog detailed exploded-rocket vertical video renderer (headless, deterministic).
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { createCanvas, GlobalFonts } = require('@napi-rs/canvas');
const W = 1080, H = 1920, FPS = 30;
const here = __dirname;
const data = JSON.parse(fs.readFileSync(path.join(here, 'captions.json'), 'utf8'));
const DURATION = data.duration;
const SEGS = data.segments;
for (const p of [path.join(here, 'assets', 'Poppins-Bold.ttf'), path.join(here, 'Poppins-Bold.ttf'), '/tmp/Poppins-Bold.ttf']) {
  if (fs.existsSync(p)) { GlobalFonts.registerFromPath(p, 'Poppins'); break; }
}
const ctx = { console };
ctx.window = ctx; ctx.self = ctx;
ctx.addEventListener = () => {}; ctx.removeEventListener = () => {};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(here, 'lib', 'zdog.dist.js'), 'utf8'), ctx);
const Zdog = ctx.Zdog;
const TAU = Zdog.TAU;
const illoCanvas = createCanvas(W, H);
illoCanvas.nodeName = 'canvas';
const illo = new Zdog.Illustration({ element: illoCanvas, zoom: 1.5 });
const rocket = new Zdog.Anchor({ addTo: illo });
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const f = v => Math.max(0, Math.min(255, v + amt));
  return '#' + ((f(n >> 16) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255)).toString(16).padStart(6, '0');
}
function vcyl(addTo, diameter, length, color, o = {}) {
  return new Zdog.Cylinder(Object.assign({ addTo, diameter, length, stroke: false, color, backface: shade(color, -30), rotate: { x: TAU / 4 } }, o));
}
function coneUp(addTo, diameter, length, color, o = {}) {
  return new Zdog.Cone(Object.assign({ addTo, diameter, length, stroke: false, color, backface: shade(color, -30), rotate: { x: TAU / 4 } }, o));
}
function coneDown(addTo, diameter, length, color, o = {}) {
  return new Zdog.Cone(Object.assign({ addTo, diameter, length, stroke: false, color, backface: shade(color, -30), rotate: { x: TAU / 4 } }, o));
}
function dot(addTo, x, y, z, d, color) {
  return new Zdog.Ellipse({ addTo, diameter: d, stroke: d * 0.55, fill: true, color, translate: { x, y, z } });
}
function line(addTo, pts, stroke, color, z = 0) {
  return new Zdog.Shape({ addTo, path: pts, stroke, color, translate: { z } });
}
function rrect(addTo, w, h, r, color, o = {}) {
  return new Zdog.RoundedRect(Object.assign({ addTo, width: w, height: h, cornerRadius: r, stroke: 4, fill: true, color }, o));
}
const parts = {};
function part(name, baseY, dy) {
  const a = new Zdog.Anchor({ addTo: rocket, translate: { y: baseY } });
  parts[name] = { anchor: a, baseY, dy };
  return a;
}
// NOSE
{
  const a = part('hidung', -205, -70);
  coneUp(a, 148, 185, '#e63946');
  vcyl(a, 150, 20, '#f4f6f8', { translate: { y: -2 } });
  vcyl(a, 152, 10, '#ffd166', { translate: { y: 12 } });
  for (let i = -3; i <= 3; i++) dot(a, i * 19, -2, 72 - Math.abs(i) * 7, 7, '#8d99ae');
  line(a, [{ x: 0, y: -104 }, { x: 0, y: -140 }], 6, '#cbd5e1');
  dot(a, 0, -146, 0, 14, '#ffd166');
}
// CREW capsule + window
{
  const a = part('kru', -168, -50);
  vcyl(a, 152, 118, '#f4f6f8');
  vcyl(a, 154, 14, '#2a9d8f', { translate: { y: -52 } });
  vcyl(a, 154, 12, '#e63946', { translate: { y: 53 } });
  new Zdog.Ellipse({ addTo: a, diameter: 74, stroke: 13, fill: true, color: '#22364a', translate: { y: -8, z: 70 } });
  new Zdog.Ellipse({ addTo: a, diameter: 56, stroke: 8, fill: true, color: '#57b6ff', translate: { y: -8, z: 78 } });
  dot(a, -15, -26, 88, 15, '#eaf6ff');
  dot(a, 13, 4, 88, 8, '#bfe6ff');
  for (let i = 0; i < 8; i++) {
    const ang = i / 8 * TAU;
    dot(a, Math.cos(ang) * 43, -8 + Math.sin(ang) * 43, 76, 6.5, '#ffd166');
  }
  line(a, [{ x: -58, y: 34 }, { x: -58, y: -34 }], 5, '#b8c4d4', 62);
  line(a, [{ x: 58, y: 34 }, { x: 58, y: -34 }], 5, '#b8c4d4', 62);
  for (let i = -3; i <= 3; i++) {
    if (Math.abs(i) < 2) continue;
    dot(a, i * 20, -38, 68 - Math.abs(i) * 8, 6, '#8d99ae');
    dot(a, i * 20, 38, 68 - Math.abs(i) * 8, 6, '#8d99ae');
  }
}
// BODY panels/rivets/flag
{
  const a = part('badan', -38, -18);
  vcyl(a, 158, 148, '#eef2f6');
  vcyl(a, 160, 16, '#2a9d8f', { translate: { y: -66 } });
  vcyl(a, 160, 22, '#e63946', { translate: { y: 62 } });
  for (const y of [-34, 2, 34]) line(a, [{ x: -72, y }, { x: 72, y }], 5, '#b8c4d4', 66);
  for (const x of [-38, 38]) line(a, [{ x, y: -52 }, { x, y: 48 }], 5, '#c3cedd', 70);
  for (let i = -3; i <= 3; i++) for (const y of [-44, -16, 20, 46])
    dot(a, i * 20, y, 72 - Math.abs(i) * 8, 6, '#8d99ae');
  rrect(a, 56, 38, 6, '#ffffff', { translate: { x: -34, y: -18, z: 76 } });
  rrect(a, 56, 19, 6, '#e63946', { translate: { x: -34, y: -27.5, z: 79 } });
  for (let i = 0; i < 3; i++) rrect(a, 44 - i * 8, 9, 4, '#22364a', { translate: { x: 32, y: -30 + i * 17, z: 76 } });
  for (let i = 0; i < 4; i++) line(a, [{ x: 14, y: 12 + i * 11 }, { x: 52, y: 12 + i * 11 }], 6, '#5b7186', 74);
}
// TANK
{
  const a = part('tangki', 108, 30);
  vcyl(a, 166, 150, '#f4841f');
  vcyl(a, 168, 18, '#c75b12', { translate: { y: -66 } });
  vcyl(a, 168, 18, '#c75b12', { translate: { y: 66 } });
  vcyl(a, 167, 10, '#ffd166', { translate: { y: 0 } });
  for (let i = -3; i <= 3; i++) {
    dot(a, i * 21, -66, 76 - Math.abs(i) * 8, 7, '#7a3a08');
    dot(a, i * 21, 66, 76 - Math.abs(i) * 8, 7, '#7a3a08');
  }
  new Zdog.Ellipse({ addTo: a, diameter: 52, stroke: 10, fill: true, color: '#22364a', translate: { x: -36, y: -26, z: 76 } });
  new Zdog.Ellipse({ addTo: a, diameter: 38, stroke: 6, fill: true, color: '#fff7e6', translate: { x: -36, y: -26, z: 83 } });
  line(a, [{ x: -36, y: -26 }, { x: -24, y: -40 }], 6, '#e63946', 88);
  dot(a, -36, -26, 90, 8, '#22364a');
  rrect(a, 26, 92, 12, '#22364a', { translate: { x: 40, y: 6, z: 74 } });
  rrect(a, 16, 58, 8, '#57b6ff', { translate: { x: 40, y: 20, z: 79 } });
  for (let i = 0; i < 4; i++) line(a, [{ x: 24, y: -28 + i * 22 }, { x: 34, y: -28 + i * 22 }], 5, '#fff7e6', 80);
  rrect(a, 58, 12, 5, '#22364a', { translate: { x: -30, y: 34, z: 76 } });
  rrect(a, 42, 12, 5, '#22364a', { translate: { x: -38, y: 52, z: 76 } });
}
// ENGINE + fins + nozzle + flame/smoke
let flame, smoke;
{
  const a = part('mesin', 238, 92);
  vcyl(a, 172, 64, '#33475e');
  vcyl(a, 174, 14, '#ffd166', { translate: { y: -26 } });
  for (let i = -3; i <= 3; i++) dot(a, i * 22, -2, 80 - Math.abs(i) * 9, 7, '#cbd5e1');
  const fin = (sx) => {
    line(a, [{ x: sx * 70, y: -18 }, { x: sx * 138, y: 78 }, { x: sx * 138, y: 104 }, { x: sx * 74, y: 44 }], 34, '#e63946', -6);
    line(a, [{ x: sx * 96, y: 22 }, { x: sx * 126, y: 72 }], 8, '#ffb3ba', 14);
    dot(a, sx * 120, 88, 14, 8, '#ffd166');
    dot(a, sx * 104, 58, 14, 8, '#ffd166');
    dot(a, sx * 88, 30, 14, 8, '#ffd166');
  };
  fin(-1); fin(1);
  line(a, [{ x: 0, y: 6 }, { x: 0, y: 96 }], 30, '#c22f3d', 58);
  coneDown(a, 96, 78, '#22364a', { translate: { y: 66 } });
  vcyl(a, 62, 16, '#101826', { translate: { y: 102 } });
  flame = new Zdog.Anchor({ addTo: a, translate: { y: 112 } });
  coneDown(flame, 74, 150, '#ff7b1c', { translate: { y: 70 } });
  coneDown(flame, 48, 112, '#ffb703', { translate: { y: 52, z: 8 } });
  coneDown(flame, 26, 74, '#fff3b0', { translate: { y: 34, z: 14 } });
  smoke = new Zdog.Anchor({ addTo: a, translate: { y: 130 } });
  for (let i = 0; i < 7; i++) {
    const sx = (i - 3) * 34;
    dot(smoke, sx, 26 + Math.abs(i - 3) * 8, -14, 44 - Math.abs(i - 3) * 5, '#dbe4ee');
  }
}
// PIPES
{
  const a = part('pipa', 150, 30);
  for (const sx of [-1, 1]) {
    vcyl(a, 22, 210, '#57b6ff', { translate: { x: sx * 98, y: 6 } });
    vcyl(a, 13, 210, '#bfe6ff', { translate: { x: sx * 93, y: 6, z: 8 } });
    dot(a, sx * 98, -98, 0, 30, '#2a9d8f');
    dot(a, sx * 98, 108, 0, 30, '#2a9d8f');
    line(a, [{ x: sx * 98, y: -98 }, { x: sx * 76, y: -98 }], 20, '#57b6ff');
    line(a, [{ x: sx * 98, y: 108 }, { x: sx * 74, y: 108 }], 20, '#57b6ff');
    for (const y of [-52, 8, 66]) vcyl(a, 30, 15, '#ffd166', { translate: { x: sx * 98, y } });
    new Zdog.Ellipse({ addTo: a, diameter: 40, stroke: 9, color: '#e63946', translate: { x: sx * 98, y: -20, z: 24 } });
    line(a, [{ x: sx * 98 - 17, y: -20 }, { x: sx * 98 + 17, y: -20 }], 7, '#e63946', 24);
    line(a, [{ x: sx * 98, y: -37 }, { x: sx * 98, y: -3 }], 7, '#e63946', 24);
    dot(a, sx * 98, -20, 28, 11, '#ffd166');
  }
}
const stars = [];
let seed = 42;
const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
for (let i = 0; i < 90; i++) stars.push({ x: rnd() * W, y: rnd() * H, r: 1.4 + rnd() * 2.8, p: rnd() * TAU });
const clamp01 = v => Math.max(0, Math.min(1, v));
const ease = v => { v = clamp01(v); return v * v * (3 - 2 * v); };
const segAt = t => SEGS.find(s => t >= s.start && t < s.end + 0.16) || SEGS[SEGS.length - 1];
const ACTIVE = { 2: ['hidung', 'kru'], 3: ['badan'], 4: ['tangki'], 5: ['mesin'], 6: ['pipa'] };
function explodeAt(t) {
  if (t < 2.95) return 0;
  if (t < 4.25) return ease((t - 2.95) / 1.3);
  if (t < 21.6) return 1;
  if (t < 22.9) return 1 - ease((t - 21.6) / 1.3);
  return 0;
}
function drawFrame(t) {
  const e = explodeAt(t);
  const seg = segAt(t);
  const active = ACTIVE[seg.i] || [];
  const w = active.length ? ease((t - seg.start) / 0.4) * ease((seg.end + 0.16 - t) / 0.4) * e : 0;
  const ignite = ease((t - 23.3) / 0.25);
  const lift = t > 23.55 ? Math.pow((t - 23.55) / 1.09, 2) * 330 : 0;
  const shake = (t > 22.9 && t < 23.55) ? Math.sin(t * 70) * 2.2 : 0;
  rocket.rotate.y = Math.sin(t * 0.85) * 0.34 * (1 - e * 0.45) + e * 0.16;
  rocket.rotate.x = -0.05 + Math.sin(t * 0.6) * 0.02;
  rocket.translate.y = 24 + Math.sin(t * 1.5) * 6 * (1 - ignite) - lift;
  rocket.translate.x = shake;
  for (const [name, P] of Object.entries(parts)) {
    const isActive = active.includes(name);
    const pulse = 1 + (isActive ? w * (0.055 + Math.sin(t * 6) * 0.014) : 0);
    P.anchor.scale = { x: pulse, y: pulse, z: 1 };
    P.anchor.translate.y = P.baseY + P.dy * e;
    P.anchor.translate.z = isActive ? 46 * w : 0;
  }
  const setVis = (a, v) => { a.visible = v; (a.children || []).forEach(c => setVis(c, v)); };
  setVis(flame, ignite > 0.02);
  setVis(smoke, ignite > 0.02);
  if (ignite > 0.02) {
    const fl = ignite * (1 + Math.sin(t * 34) * 0.10);
    flame.scale = { x: 0.7 + 0.3 * ignite, y: fl, z: 1 };
    const sm = 0.6 + ease((t - 23.4) / 1.1) * 1.5;
    smoke.scale = { x: sm, y: sm * 0.8, z: 1 };
    smoke.translate.y = 130 + lift * 0.55;
  }
  const main = createCanvas(W, H);
  const g = main.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#070d1f'); grad.addColorStop(0.55, '#10233f'); grad.addColorStop(1, '#0a1526');
  g.fillStyle = grad; g.fillRect(0, 0, W, H);
  for (const s of stars) {
    g.globalAlpha = 0.45 + 0.4 * Math.sin(t * 2 + s.p);
    g.fillStyle = '#dceeff';
    g.beginPath(); g.arc(s.x, s.y, s.r, 0, TAU); g.fill();
  }
  g.globalAlpha = 1;
  g.fillStyle = '#2a9d8f'; g.beginPath(); g.arc(918, 330, 74, 0, TAU); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.20)'; g.beginPath(); g.arc(892, 306, 30, 0, TAU); g.fill();
  g.strokeStyle = '#ffd166'; g.lineWidth = 13;
  g.beginPath(); g.ellipse(918, 344, 128, 30, -0.32, 0, TAU); g.stroke();
  g.fillStyle = '#f4f6f8'; g.beginPath(); g.arc(128, 452, 44, 0, TAU); g.fill();
  g.fillStyle = 'rgba(141,153,174,0.5)';
  g.beginPath(); g.arc(112, 438, 11, 0, TAU); g.fill();
  g.beginPath(); g.arc(144, 466, 8, 0, TAU); g.fill();
  const glow = g.createRadialGradient(W / 2, 900, 60, W / 2, 900, 640);
  glow.addColorStop(0, 'rgba(87,182,255,0.26)'); glow.addColorStop(1, 'rgba(87,182,255,0)');
  g.fillStyle = glow; g.fillRect(0, 200, W, 1400);
  g.fillStyle = ignite > 0.02 ? 'rgba(255,140,40,0.35)' : 'rgba(0,0,0,0.35)';
  g.beginPath(); g.ellipse(W / 2, 1560, 310, 44, 0, 0, TAU); g.fill();
  illo.updateRenderGraph();
  g.drawImage(illoCanvas, 0, -60);
  const label = seg.label;
  g.font = '700 58px Poppins, sans-serif';
  const lw = g.measureText(label).width + 84;
  const lx = (W - lw) / 2, ly = 118;
  g.fillStyle = '#ffd166';
  roundRect(g, lx, ly, lw, 96, 48); g.fill();
  g.fillStyle = '#14202b'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(label, W / 2, ly + 52);
  const lines = seg.caption.split('\n');
  g.font = '700 64px Poppins, sans-serif';
  const cw = Math.max(...lines.map(l => g.measureText(l).width)) + 96;
  const ch = lines.length * 84 + 44;
  const cx = (W - cw) / 2, cy = H - ch - 88;
  g.fillStyle = 'rgba(8,16,30,0.85)';
  roundRect(g, cx, cy, cw, ch, 36); g.fill();
  g.strokeStyle = 'rgba(87,182,255,0.55)'; g.lineWidth = 3;
  roundRect(g, cx, cy, cw, ch, 36); g.stroke();
  g.fillStyle = '#ffffff';
  lines.forEach((l, i) => g.fillText(l, W / 2, cy + 40 + i * 84 + 30));
  return main;
}
function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r);
  g.closePath();
}
const args = process.argv.slice(2);
const opt = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
if (opt('--at') !== null) {
  const t = parseFloat(opt('--at'));
  fs.writeFileSync(opt('--out'), drawFrame(t).toBuffer('image/png'));
  console.log('frame', t, '->', opt('--out'));
} else if (opt('--frames')) {
  const dir = opt('--frames');
  fs.mkdirSync(dir, { recursive: true });
  const n = Math.round(DURATION * FPS);
  for (let f = 0; f < n; f++) {
    const name = 'frame' + String(f).padStart(4, '0') + '.png';
    fs.writeFileSync(path.join(dir, name), drawFrame(f / FPS).toBuffer('image/png'));
    if (f % 120 === 0) console.log(f, '/', n);
  }
  console.log('done', n, 'frames');
} else {
  console.error('usage: --frames <dir> | --at <sec> --out <png>');
  process.exit(1);
}
