// Zdog exploded-rocket vertical video renderer — middle-detail revision (launch tower + spotlights kept, other clutter reduced).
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
let beacon, beaconHalo;
{
  const a = part('hidung', -205, -70);
  coneUp(a, 148, 185, '#e63946');
  // panel seams on cone + shading stripe
  line(a, [{ x: -52, y: 2 }, { x: -8, y: -88 }], 4, '#b81f2e', 46);
  line(a, [{ x: 52, y: 2 }, { x: 8, y: -88 }], 4, '#ff6b78', 46);
  line(a, [{ x: 0, y: 4 }, { x: 0, y: -96 }], 4, '#c22f3d', 58);
  line(a, [{ x: -38, y: -34 }, { x: 38, y: -34 }], 4, '#c22f3d', 40);
  line(a, [{ x: -24, y: -62 }, { x: 24, y: -62 }], 4, '#c22f3d', 34);
  for (let i = -3; i <= 3; i++) dot(a, i * 18, -16, 62 - Math.abs(i) * 7, 4.5, '#ffd9dd');
  for (let i = -3; i <= 3; i++) dot(a, i * 19, -2, 72 - Math.abs(i) * 7, 7, '#8d99ae');
  // antenna with crossbar + blinking beacon
  line(a, [{ x: 0, y: -104 }, { x: 0, y: -142 }], 6, '#cbd5e1');
  line(a, [{ x: -16, y: -128 }, { x: 16, y: -128 }], 5, '#cbd5e1');
  dot(a, -16, -128, 0, 8, '#57b6ff'); dot(a, 16, -128, 0, 8, '#57b6ff');
  beaconHalo = dot(a, 0, -150, -4, 22, '#ff8fa3');
  beacon = dot(a, 0, -150, 2, 15, '#ff3355');
}
// CREW capsule + window
{
  const a = part('kru', -168, -50);
  vcyl(a, 152, 118, '#f4f6f8');
  vcyl(a, 154, 14, '#2a9d8f', { translate: { y: -52 } });
  vcyl(a, 154, 12, '#e63946', { translate: { y: 53 } });
  new Zdog.Ellipse({ addTo: a, diameter: 82, stroke: 7, fill: false, color: '#8d99ae', translate: { y: -8, z: 68 } });
  new Zdog.Ellipse({ addTo: a, diameter: 74, stroke: 13, fill: true, color: '#22364a', translate: { y: -8, z: 70 } });
  new Zdog.Ellipse({ addTo: a, diameter: 56, stroke: 8, fill: true, color: '#57b6ff', translate: { y: -8, z: 78 } });
  // astronaut silhouette inside the window
  dot(a, 2, -18, 84, 30, '#f4f6f8');
  rrect(a, 24, 15, 7, '#22364a', { translate: { x: 4, y: -19, z: 88 } });
  dot(a, -2, -24, 92, 6, '#bfe6ff');
  rrect(a, 34, 26, 10, '#e63946', { translate: { x: 2, y: 8, z: 84 } });
  rrect(a, 20, 12, 5, '#ffd166', { translate: { x: 2, y: 6, z: 88 } });
  dot(a, -15, -26, 94, 13, '#eaf6ff');
  dot(a, 16, -2, 94, 7, '#bfe6ff');
  for (let i = 0; i < 4; i++) {
    const ang = i / 4 * TAU + TAU / 8;
    dot(a, Math.cos(ang) * 43, -8 + Math.sin(ang) * 43, 76, 6.5, '#ffd166');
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
  // hatch door with hinges, wheel handle, corner bolts
  rrect(a, 44, 52, 9, '#dde6ef', { translate: { x: -38, y: 22, z: 70 } });
  new Zdog.Ellipse({ addTo: a, diameter: 26, stroke: 6, color: '#5b7186', translate: { x: -38, y: 22, z: 78 } });
  line(a, [{ x: -50, y: 22 }, { x: -26, y: 22 }], 5, '#5b7186', 78);
  line(a, [{ x: -38, y: 10 }, { x: -38, y: 34 }], 5, '#5b7186', 78);
  dot(a, -38, 22, 82, 8, '#ffd166');
  for (const [x, y] of [[-56, 0], [-20, 0], [-56, 44], [-20, 44]]) dot(a, x, y, 76, 5, '#5b7186');
  rrect(a, 8, 14, 3, '#5b7186', { translate: { x: -62, y: 8, z: 68 } });
  rrect(a, 8, 14, 3, '#5b7186', { translate: { x: -62, y: 36, z: 68 } });
}
// TANK
let needle, fuelLevel;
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
  for (let i = 0; i < 9; i++) {
    const ang = Math.PI * 0.75 + i / 8 * Math.PI * 1.5;
    dot(a, -36 + Math.cos(ang) * 15, -26 + Math.sin(ang) * 15, 87, 3.4, '#5b7186');
  }
  needle = new Zdog.Anchor({ addTo: a, translate: { x: -36, y: -26, z: 88 } });
  line(needle, [{ x: 0, y: 4 }, { x: 0, y: -16 }], 6, '#e63946');
  dot(a, -36, -26, 90, 8, '#22364a');
  rrect(a, 26, 92, 12, '#22364a', { translate: { x: 40, y: 6, z: 74 } });
  fuelLevel = rrect(a, 16, 58, 8, '#57b6ff', { translate: { x: 40, y: 20, z: 79 } });
  for (const [x, y, d] of [[36, 36, 6], [44, 24, 5], [37, 10, 4], [43, -2, 4]]) dot(a, x, y, 84, d, '#dff3ff');
  for (let i = 0; i < 6; i++) line(a, [{ x: 22, y: -36 + i * 17 }, { x: i % 2 ? 30 : 34, y: -36 + i * 17 }], 4, '#fff7e6', 80);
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
    line(a, [{ x: sx * 82, y: 6 }, { x: sx * 112, y: 58 }], 6, '#b81f2e', 14);
    line(a, [{ x: sx * 132, y: 84 }, { x: sx * 132, y: 100 }], 7, '#ffffff', 14);
    for (let i = 0; i < 3; i++)
      dot(a, sx * (90 + i * 16), 26 + i * 24, 14, 5, '#ffd166');
    // fin logo: gold circle + star dot + stripe
    new Zdog.Ellipse({ addTo: a, diameter: 34, stroke: 7, fill: true, color: '#ffd166', translate: { x: sx * 112, y: 66, z: 16 } });
    dot(a, sx * 112, 66, 22, 13, '#e63946');
    dot(a, sx * 112, 66, 26, 6, '#ffffff');
    rrect(a, 30, 8, 3, '#ffffff', { translate: { x: sx * 104, y: 94, z: 16 }, rotate: { z: sx * 0.35 } });
  };
  fin(-1); fin(1);
  line(a, [{ x: 0, y: 6 }, { x: 0, y: 96 }], 30, '#c22f3d', 58);
  line(a, [{ x: 0, y: 18 }, { x: 0, y: 84 }], 8, '#ffb3ba', 72);
  for (const y of [30, 52, 74]) dot(a, 0, y, 74, 6, '#ffd166');
  // layered nozzle rings
  coneDown(a, 96, 78, '#22364a', { translate: { y: 66 } });
  vcyl(a, 84, 12, '#5b7186', { translate: { y: 52 } });
  vcyl(a, 66, 10, '#5b7186', { translate: { y: 88 } });
  vcyl(a, 62, 16, '#101826', { translate: { y: 102 } });
  vcyl(a, 46, 8, '#ff7b1c', { translate: { y: 108 } });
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
    // branch pipes into tank/engine with flange bolts
    for (const y of [-64, 40]) {
      line(a, [{ x: sx * 98, y }, { x: sx * 72, y }], 14, '#57b6ff', 6);
      vcyl(a, 26, 12, '#2a9d8f', { translate: { x: sx * 84, y, z: 6 } });
    }
    for (const y of [-38, 36]) {
      line(a, [{ x: sx * 98, y: y - 12 }, { x: sx * 98, y: y + 8 }], 7, '#ffffff', 16);
      line(a, [{ x: sx * 91, y: y }, { x: sx * 98, y: y + 10 }, { x: sx * 105, y: y }], 7, '#ffffff', 16);
    }
  }
}
const stars = [];
let seed = 42;
const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
for (let i = 0; i < 45; i++) stars.push({ x: rnd() * W, y: rnd() * H, r: 1.4 + rnd() * 2.8, p: rnd() * TAU });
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
const easeOutBack = v => { v = clamp01(v); const c = 1.35; return 1 + (c + 1) * Math.pow(v - 1, 3) + c * Math.pow(v - 1, 2); };
const easeInOut = v => { v = clamp01(v); return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; };
const PART_ORDER = ['hidung', 'kru', 'badan', 'tangki', 'pipa', 'mesin'];
function partExplode(t, name) {
  const idx = PART_ORDER.indexOf(name);
  const dOut = idx * 0.09, dIn = (PART_ORDER.length - 1 - idx) * 0.07;
  if (t < 2.95 + dOut) return 0;
  if (t < 4.15 + dOut) return easeOutBack((t - 2.95 - dOut) / 1.2);
  if (t < 21.6 + dIn) return 1;
  if (t < 22.85 + dIn) return 1 - easeInOut((t - 21.6 - dIn) / 1.25);
  return 0;
}
function drawFrame(t) {
  const e = explodeAt(t);
  const seg = segAt(t);
  const active = ACTIVE[seg.i] || [];
  const w = active.length ? ease((t - seg.start) / 0.4) * ease((seg.end + 0.16 - t) / 0.4) * e : 0;
  const ignite = ease((t - 23.3) / 0.25);
  const liftT = clamp01((t - 23.55) / 1.09);
  const lift = t > 23.55 ? (liftT * liftT * (0.6 + 0.4 * liftT)) * 360 : 0;
  const shakeAmp = t > 22.9 && t < 23.9 ? (t < 23.55 ? 2.4 : 2.4 * (1 - (t - 23.55) / 0.35)) : 0;
  const shake = Math.sin(t * 72) * shakeAmp + Math.sin(t * 47) * shakeAmp * 0.5;
  // gentle sway rotation with soft accel/decel + slight banking
  rocket.rotate.y = Math.sin(t * 0.72) * 0.32 * (1 - e * 0.45) + Math.sin(t * 0.31) * 0.07 + e * 0.15;
  rocket.rotate.x = -0.05 + Math.sin(t * 0.55) * 0.025;
  rocket.rotate.z = Math.sin(t * 0.9) * 0.012 * (1 - ignite);
  // two-sine bobbing so hovering feels alive, not metronomic
  const bob = (Math.sin(t * 1.45) * 6 + Math.sin(t * 2.35 + 1.2) * 2.4) * (1 - ignite);
  rocket.translate.y = 24 + bob - lift;
  rocket.translate.x = shake;
  for (const [name, P] of Object.entries(parts)) {
    const isActive = active.includes(name);
    const pe = partExplode(t, name);
    const pulse = 1 + (isActive ? w * (0.055 + Math.sin(t * 5.2) * 0.016) : 0);
    P.anchor.scale = { x: pulse, y: pulse, z: 1 };
    // staggered separation with overshoot/settle + idle float per part while exploded
    const idle = pe > 0.98 && pe < 1.02 ? Math.sin(t * 1.7 + PART_ORDER.indexOf(name) * 1.1) * 3.2 * e : 0;
    P.anchor.translate.y = P.baseY + P.dy * pe + idle;
    P.anchor.translate.z = isActive ? 46 * w : 0;
    P.anchor.rotate.y = Math.sin(t * 0.8 + PART_ORDER.indexOf(name)) * 0.045 * e;
  }
  // blinking beacon + moving gauge needle + fuel shimmer
  const blink = 0.5 + 0.5 * Math.sin(t * 5.6);
  if (beacon) beacon.scale = { x: 0.75 + blink * 0.55, y: 0.75 + blink * 0.55, z: 1 };
  if (beaconHalo) beaconHalo.scale = { x: 0.45 + blink * 0.75, y: 0.45 + blink * 0.75, z: 1 };
  if (needle) needle.rotate.z = -0.7 + (0.5 + 0.5 * Math.sin(t * 0.9)) * 1.15 + ignite * 0.35;
  if (fuelLevel) fuelLevel.translate.y = 20 + Math.sin(t * 2.1) * 1.6;
  const setVis = (a, v) => { a.visible = v; (a.children || []).forEach(c => setVis(c, v)); };
  setVis(flame, ignite > 0.02);
  setVis(smoke, ignite > 0.02);
  if (ignite > 0.02) {
    const fl = ignite * (1 + Math.sin(t * 34) * 0.10 + Math.sin(t * 57) * 0.05);
    flame.scale = { x: (0.7 + 0.3 * ignite) * (1 + Math.sin(t * 43) * 0.06), y: fl, z: 1 };
    (flame.children || []).forEach((c, i) => {
      const s = 1 + Math.sin(t * (38 + i * 13) + i * 2.1) * (0.10 + i * 0.05);
      c.scale = { x: 2 - s, y: s, z: 1 };
    });
    const sm = 0.6 + ease((t - 23.4) / 1.1) * 1.6;
    smoke.scale = { x: sm, y: sm * 0.8, z: 1 };
    smoke.translate.y = 130 + lift * 0.55;
    smoke.translate.x = Math.sin(t * 1.8) * 8;
    (smoke.children || []).forEach((c, i) => {
      const s = 1 + Math.sin(t * 3.1 + i * 1.3) * 0.14;
      c.scale = { x: s, y: s * 0.85, z: 1 };
    });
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
  // ringed planet with bands
  g.save();
  g.beginPath(); g.arc(930, 318, 52, 0, TAU); g.clip();
  g.fillStyle = '#2a9d8f'; g.fillRect(878, 266, 104, 104);
  g.fillStyle = 'rgba(255,255,255,0.22)';
  g.fillRect(878, 300, 104, 12); g.fillRect(878, 330, 104, 14);
  g.fillStyle = 'rgba(10,40,50,0.25)'; g.fillRect(878, 266, 42, 104);
  g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.arc(912, 296, 18, 0, TAU); g.fill();
  g.restore();
  g.strokeStyle = '#ffd166'; g.lineWidth = 10;
  g.beginPath(); g.ellipse(930, 330, 92, 22, -0.32, 0, TAU); g.stroke();
  // moon with craters + terminator
  g.fillStyle = '#f4f6f8'; g.beginPath(); g.arc(118, 330, 32, 0, TAU); g.fill();
  g.fillStyle = 'rgba(141,153,174,0.55)';
  for (const [cx2, cy2, cr] of [[106, 320, 8], [132, 344, 6], [116, 350, 5]]) {
    g.beginPath(); g.arc(cx2, cy2, cr, 0, TAU); g.fill();
  }
  g.fillStyle = 'rgba(10,21,38,0.28)'; g.beginPath(); g.arc(136, 330, 29, 0, TAU); g.fill();
  const glow = g.createRadialGradient(W / 2, 900, 60, W / 2, 900, 640);
  glow.addColorStop(0, 'rgba(87,182,255,0.16)'); glow.addColorStop(1, 'rgba(87,182,255,0)');
  g.fillStyle = glow; g.fillRect(0, 200, W, 1400);
  // two soft spotlight beams aimed at the rocket (kept per Bee, low alpha so it stays calm)
  for (const sx of [-1, 1]) {
    const fx = W / 2 + sx * 372, fy = 1512;
    const beam = g.createLinearGradient(fx, fy, W / 2, 1180);
    beam.addColorStop(0, 'rgba(255,224,150,0.20)');
    beam.addColorStop(1, 'rgba(255,224,150,0.02)');
    g.fillStyle = beam;
    g.beginPath();
    g.moveTo(fx, fy);
    g.lineTo(W / 2 + sx * 60, 1120);
    g.lineTo(W / 2 - sx * 150, 1260);
    g.closePath(); g.fill();
    // fixture: small pole + lamp head + warm glow dot
    g.strokeStyle = '#5b7186'; g.lineWidth = 9; g.lineCap = 'round';
    g.beginPath(); g.moveTo(fx, fy + 42); g.lineTo(fx, fy); g.stroke();
    g.fillStyle = '#ffd166';
    g.beginPath(); g.arc(fx, fy - 6, 13, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,209,102,0.35)';
    g.beginPath(); g.arc(fx, fy - 6, 26, 0, TAU); g.fill();
  }
  // launch tower (kept per Bee): slim truss left of the rocket, crane arm, blinking top lamp
  {
    const tx = 148, tw = 92, ty0 = 668, ty1 = 1546;
    g.strokeStyle = 'rgba(141,153,174,0.85)'; g.lineWidth = 8; g.lineCap = 'round';
    g.beginPath();
    g.moveTo(tx, ty0); g.lineTo(tx, ty1);
    g.moveTo(tx + tw, ty0); g.lineTo(tx + tw, ty1);
    g.stroke();
    g.lineWidth = 6;
    const rows = 7, rh = (ty1 - ty0) / rows;
    g.beginPath();
    for (let i = 0; i <= rows; i++) {
      const y = ty0 + i * rh;
      g.moveTo(tx, y); g.lineTo(tx + tw, y);
      if (i < rows) {
        g.moveTo(tx, y); g.lineTo(tx + tw, y + rh);
        g.moveTo(tx + tw, y); g.lineTo(tx, y + rh);
      }
    }
    g.stroke();
    // top cabin + blinking beacon
    g.fillStyle = '#22364a'; roundRect(g, tx - 8, ty0 - 44, tw + 16, 48, 10); g.fill();
    const tb = 0.5 + 0.5 * Math.sin(t * 4.4);
    g.fillStyle = `rgba(255,51,85,${0.35 + tb * 0.65})`;
    g.beginPath(); g.arc(tx + tw / 2, ty0 - 58, 9, 0, TAU); g.fill();
    g.fillStyle = `rgba(255,51,85,${tb * 0.25})`;
    g.beginPath(); g.arc(tx + tw / 2, ty0 - 58, 22, 0, TAU); g.fill();
    // small warm lamps down the tower
    g.fillStyle = '#ffd166';
    for (let i = 1; i < rows; i += 2) {
      g.beginPath(); g.arc(tx - 4, ty0 + i * rh, 7, 0, TAU); g.fill();
      g.beginPath(); g.arc(tx + tw + 4, ty0 + i * rh, 7, 0, TAU); g.fill();
    }
    // crane arm toward the rocket + cable + hook ball
    const cy = ty0 + rh * 1.55;
    g.strokeStyle = 'rgba(141,153,174,0.9)'; g.lineWidth = 7;
    g.beginPath();
    g.moveTo(tx + tw / 2, ty0 - 10); g.lineTo(356, cy);
    g.moveTo(tx + tw, cy); g.lineTo(356, cy);
    g.moveTo(356, cy); g.lineTo(356, cy + 92);
    g.stroke();
    g.strokeStyle = '#ffd166'; g.lineWidth = 8;
    g.beginPath(); g.moveTo(tx + tw, cy); g.lineTo(356, cy); g.stroke();
    g.fillStyle = '#ffd166';
    g.beginPath(); g.arc(356, cy + 104, 13, 0, TAU); g.fill();
  }
  // simple launch platform with a few hazard diamonds
  g.fillStyle = '#16263c'; roundRect(g, 240, 1548, 600, 30, 14); g.fill();
  g.fillStyle = '#22364a'; roundRect(g, 310, 1522, 460, 30, 14); g.fill();
  g.fillStyle = ignite > 0.02 ? 'rgba(255,140,40,0.30)' : 'rgba(0,0,0,0.35)';
  g.beginPath(); g.ellipse(W / 2, 1556, 280, 38, 0, 0, TAU); g.fill();
  g.fillStyle = 'rgba(255,209,102,0.75)';
  for (let i = -2; i <= 2; i++) {
    const hx = W / 2 + i * 118;
    g.save(); g.translate(hx, 1563); g.rotate(Math.PI / 4);
    g.fillRect(-11, -11, 22, 22); g.restore();
  }
  illo.updateRenderGraph();
  g.drawImage(illoCanvas, 0, -60);
  // launch sparks
  if (ignite > 0.02) {
    for (let i = 0; i < 18; i++) {
      const ph = ((t * 2.6 + i * 0.37) % 1);
      const ang = (i / 18) * TAU + Math.sin(i * 7) * 0.4;
      const rr = 40 + ph * 300;
      const px = W / 2 + Math.cos(ang) * rr;
      const py = 1490 - lift * 1.5 + Math.sin(ang) * rr * 0.32 + ph * 90;
      g.globalAlpha = (1 - ph) * ignite;
      g.fillStyle = i % 3 ? '#ffb703' : '#fff3b0';
      g.beginPath(); g.arc(px, py, 4.5 - ph * 2.5, 0, TAU); g.fill();
    }
    g.globalAlpha = 1;
  }
  // label pill pops in smoothly at each segment
  const label = seg.label;
  const pop = easeOutBack((t - seg.start) / 0.38);
  const fade = clamp01((t - seg.start) / 0.22) * clamp01((seg.end + 0.16 - t) / 0.22);
  g.save();
  g.globalAlpha = Math.max(0, Math.min(1, fade));
  g.translate(W / 2, 166);
  g.scale(0.82 + 0.18 * pop, 0.82 + 0.18 * pop);
  g.font = '700 58px Poppins, sans-serif';
  const lw = g.measureText(label).width + 84;
  g.fillStyle = 'rgba(0,0,0,0.35)';
  roundRect(g, -lw / 2, -42, lw, 96, 48); g.fill();
  g.fillStyle = '#ffd166';
  roundRect(g, -lw / 2, -48, lw, 96, 48); g.fill();
  g.fillStyle = '#14202b'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(label, 0, 4);
  g.restore();
  // subtitle WITHOUT frame: direct text, thick outline + soft shadow for readability
  const lines = seg.caption.split('\n');
  const capIn = ease((t - seg.start) / 0.3);
  g.save();
  g.globalAlpha = Math.max(0, Math.min(1, fade));
  g.font = '700 66px Poppins, sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round';
  const baseY = H - 196 + (1 - capIn) * 26;
  lines.forEach((l, i) => {
    const y = baseY + i * 88;
    g.shadowColor = 'rgba(0,0,0,0.75)';
    g.shadowBlur = 18; g.shadowOffsetY = 6;
    g.strokeStyle = 'rgba(5,10,20,0.92)';
    g.lineWidth = 15;
    g.strokeText(l, W / 2, y);
    g.shadowBlur = 0; g.shadowOffsetY = 0;
    g.fillStyle = '#ffffff';
    g.fillText(l, W / 2, y);
  });
  g.restore();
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
