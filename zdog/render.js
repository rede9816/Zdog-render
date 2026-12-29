// Zdog exploded-robot vertical video renderer — locked Bee style: detailed but not crowded,
// scene props fitting the object (charging dock + toolbox), smooth animation, frameless subtitles.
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
const robot = new Zdog.Anchor({ addTo: illo });
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const f = v => Math.max(0, Math.min(255, v + amt));
  return '#' + ((f(n >> 16) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255)).toString(16).padStart(6, '0');
}
function box(addTo, w, h, d, color, o = {}) {
  return new Zdog.Box(Object.assign({
    addTo, width: w, height: h, depth: d, stroke: false, color,
    frontFace: color, rearFace: shade(color, -45),
    leftFace: shade(color, -28), rightFace: shade(color, -18),
    topFace: shade(color, 18), bottomFace: shade(color, -38),
  }, o));
}
function vcyl(addTo, diameter, length, color, o = {}) {
  return new Zdog.Cylinder(Object.assign({ addTo, diameter, length, stroke: false, color, backface: shade(color, -30), rotate: { x: TAU / 4 } }, o));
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
function ring(addTo, d, stroke, color, o = {}) {
  return new Zdog.Ellipse(Object.assign({ addTo, diameter: d, stroke, fill: false, color }, o));
}
const parts = {};
function part(name, baseX, baseY, dx, dy) {
  const a = new Zdog.Anchor({ addTo: robot, translate: { x: baseX, y: baseY } });
  parts[name] = { anchor: a, baseX, baseY, dx, dy };
  return a;
}
// HEAD with glowing blinking eyes, antenna beacon, ear dials
let eyeL, eyeR, beacon, beaconHalo;
{
  const a = part('kepala', 0, -212, 0, -78);
  box(a, 224, 182, 158, '#f4f6f8');
  rrect(a, 224, 34, 14, '#2a9d8f', { translate: { y: -74, z: 80 } });
  rrect(a, 176, 122, 30, '#22364a', { translate: { y: 4, z: 80 } });
  rrect(a, 164, 110, 26, '#101826', { translate: { y: 8, z: 86 } });
  eyeL = dot(a, -42, -8, 94, 34, '#57e6ff');
  eyeR = dot(a, 42, -8, 94, 34, '#57e6ff');
  dot(a, -50, -16, 98, 10, '#eafcff');
  dot(a, 34, -16, 98, 10, '#eafcff');
  dot(a, -66, 26, 92, 20, '#ff9db0');
  dot(a, 66, 26, 92, 20, '#ff9db0');
  line(a, [{ x: -26, y: 30 }, { x: -10, y: 42 }, { x: 10, y: 42 }, { x: 26, y: 30 }], 8, '#57e6ff', 94);
  for (const [x, y] of [[-98, -78], [98, -78], [-98, 78], [98, 78]]) dot(a, x, y, 82, 9, '#8d99ae');
  for (const sx of [-1, 1]) {
    new Zdog.Cylinder({ addTo: a, diameter: 58, length: 26, stroke: false, color: '#ffd166', backface: '#c99a2e', rotate: { z: TAU / 4 }, translate: { x: sx * 122, y: 6 } });
    dot(a, sx * 138, 6, 0, 24, '#e63946');
  }
  line(a, [{ x: 0, y: -90 }, { x: 0, y: -132 }], 8, '#8d99ae');
  beaconHalo = dot(a, 0, -146, -4, 30, '#ff8fa3');
  beacon = dot(a, 0, -146, 2, 20, '#ff3355');
  vcyl(a, 92, 26, '#5b7186', { translate: { y: 102 } });
  vcyl(a, 98, 10, '#ffd166', { translate: { y: 94 } });
}
// BRAIN CHIP (hidden while assembled, pops out above the head)
{
  const a = part('otak', 0, -212, 0, -202);
  box(a, 118, 92, 26, '#1d7a5f');
  rrect(a, 84, 58, 10, '#14202b', { translate: { z: 16 } });
  rrect(a, 56, 34, 7, '#57e6ff', { translate: { z: 20 } });
  dot(a, 0, 0, 26, 16, '#ffd166');
  for (let i = -2; i <= 2; i++) {
    line(a, [{ x: i * 22, y: -46 }, { x: i * 22, y: -66 }], 7, '#ffd166');
    line(a, [{ x: i * 22, y: 46 }, { x: i * 22, y: 66 }], 7, '#ffd166');
    line(a, [{ x: -59, y: i * 18 }, { x: -79, y: i * 18 }], 7, '#ffd166');
    line(a, [{ x: 59, y: i * 18 }, { x: 79, y: i * 18 }], 7, '#ffd166');
  }
  for (const [x, y] of [[-44, -32], [44, -32], [-44, 32], [44, 32]]) dot(a, x, y, 16, 7, '#bff3dd');
  line(a, [{ x: -34, y: -20 }, { x: -14, y: -20 }, { x: -14, y: 8 }], 5, '#57e6ff', 18);
  line(a, [{ x: 34, y: 20 }, { x: 14, y: 20 }, { x: 14, y: -8 }], 5, '#57e6ff', 18);
}
// BODY with chest panel + animated battery meter
let meterBars = [], heartLight;
{
  const a = part('badan', 0, 6, 0, -8);
  box(a, 246, 218, 172, '#2a9d8f');
  rrect(a, 246, 40, 16, '#ffd166', { translate: { y: -89, z: 88 } });
  rrect(a, 178, 128, 22, '#eef6f4', { translate: { y: 6, z: 90 } });
  rrect(a, 118, 44, 12, '#14202b', { translate: { y: -34, z: 96 } });
  for (let i = 0; i < 4; i++) {
    meterBars.push(rrect(a, 22, 30, 6, i < 3 ? '#57e6a9' : '#2c4a3e', { translate: { x: -42 + i * 28, y: -34, z: 100 } }));
  }
  rrect(a, 12, 22, 5, '#14202b', { translate: { x: 66, y: -34, z: 96 } });
  heartLight = dot(a, 0, 24, 100, 30, '#ff5d73');
  dot(a, -7, 17, 106, 9, '#ffd9de');
  for (let i = 0; i < 3; i++) dot(a, -44 + i * 44, 58, 98, 17, ['#e63946', '#ffd166', '#57b6ff'][i]);
  for (let i = 0; i < 3; i++) line(a, [{ x: -70, y: 84 + i * 12 }, { x: 70, y: 84 + i * 12 }], 6, '#1d7a6e', 88);
  for (const [x, y] of [[-108, -94], [108, -94], [-108, 94], [108, 94]]) dot(a, x, y, 90, 9, '#17685c');
}
// CORE BATTERY + cables (hidden inside body while assembled, slides out left-down)
{
  const a = part('baterai', 0, 6, -238, 96);
  box(a, 104, 158, 74, '#ffb703');
  rrect(a, 104, 34, 12, '#14202b', { translate: { y: -62, z: 40 } });
  rrect(a, 34, 20, 6, '#8d99ae', { translate: { y: -88, z: 0 } });
  line(a, [{ x: 12, y: -38 }, { x: -16, y: 8 }, { x: 2, y: 8 }, { x: -12, y: 48 }, { x: 20, y: -2 }, { x: 2, y: -2 }], 13, '#14202b', 42);
  for (let i = 0; i < 3; i++) rrect(a, 62 - i * 12, 10, 5, '#c77f0a', { translate: { y: 56 + i * 16, z: 40 } });
  line(a, [{ x: 40, y: -70 }, { x: 92, y: -80 }, { x: 150, y: -70 }], 10, '#e63946', 10);
  line(a, [{ x: 40, y: -52 }, { x: 100, y: -66 }, { x: 150, y: -34 }], 10, '#22364a', 10);
  dot(a, 152, -70, 10, 18, '#ffd166');
  dot(a, 152, -34, 10, 18, '#ffd166');
}
// ARMS with joints + claw hands (right arm waves at the end)
let armR;
function buildArm(name, sx) {
  const a = part(name, sx * 138, -52, sx * 104, -16);
  dot(a, 0, 0, 0, 62, '#ffd166');
  dot(a, 0, 0, 26, 30, '#e63946');
  line(a, [{ x: sx * 8, y: 14 }, { x: sx * 52, y: 84 }], 40, '#f4f6f8');
  line(a, [{ x: sx * 2, y: 20 }, { x: sx * 42, y: 78 }], 12, '#c3cedd', 16);
  dot(a, sx * 56, 92, 6, 46, '#5b7186');
  dot(a, sx * 56, 92, 24, 20, '#ffd166');
  const fore = new Zdog.Anchor({ addTo: a, translate: { x: sx * 56, y: 92 } });
  line(fore, [{ x: 0, y: 8 }, { x: sx * 26, y: 76 }], 36, '#f4f6f8');
  line(fore, [{ x: sx * -6, y: 16 }, { x: sx * 18, y: 68 }], 11, '#c3cedd', 14);
  dot(fore, sx * 30, 88, 8, 40, '#33475e');
  const claw = (dir) => {
    line(fore, [
      { x: sx * 30, y: 96 },
      { x: sx * (30 + dir * 30), y: 122 },
      { x: sx * (30 + dir * 18), y: 152 },
    ], 15, '#8d99ae', 10);
  };
  claw(-1); claw(1);
  dot(fore, sx * 12, 152, 12, 13, '#ffd166');
  dot(fore, sx * 48, 152, 12, 13, '#ffd166');
  return { anchor: a, fore };
}
buildArm('lenganL', -1);
armR = buildArm('lenganR', 1);
// LEGS + big wheels with rotating spokes
let wheelL, wheelR;
{
  const a = part('kaki', 0, 128, 0, 108);
  box(a, 190, 56, 140, '#33475e', { translate: { y: -6 } });
  rrect(a, 190, 18, 8, '#ffd166', { translate: { y: -26, z: 72 } });
  const wheel = (sx) => {
    line(a, [{ x: sx * 58, y: 16 }, { x: sx * 92, y: 74 }], 34, '#5b7186');
    const w = new Zdog.Anchor({ addTo: a, translate: { x: sx * 98, y: 92 } });
    ring(w, 118, 30, '#22364a');
    ring(w, 118, 12, '#3d5a76', { translate: { z: 10 } });
    for (let i = 0; i < 3; i++) {
      const ang = i / 3 * TAU;
      line(w, [
        { x: Math.cos(ang) * -44, y: Math.sin(ang) * -44 },
        { x: Math.cos(ang) * 44, y: Math.sin(ang) * 44 },
      ], 13, '#8d99ae', 8);
    }
    dot(w, 0, 0, 14, 36, '#ffd166');
    dot(w, 0, 0, 22, 16, '#e63946');
    return w;
  };
  wheelL = wheel(-1);
  wheelR = wheel(1);
}
const clamp01 = v => Math.max(0, Math.min(1, v));
const ease = v => { v = clamp01(v); return v * v * (3 - 2 * v); };
const segAt = t => SEGS.find(s => t >= s.start && t < s.end + 0.12) || SEGS[SEGS.length - 1];
const ACTIVE = { 2: ['kepala', 'otak'], 3: ['badan'], 4: ['baterai'], 5: ['lenganL', 'lenganR'], 6: ['kaki'] };
const easeOutBack = v => { v = clamp01(v); const c = 1.35; return 1 + (c + 1) * Math.pow(v - 1, 3) + c * Math.pow(v - 1, 2); };
const easeInOut = v => { v = clamp01(v); return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; };
const PART_ORDER = ['otak', 'kepala', 'lenganL', 'lenganR', 'badan', 'baterai', 'kaki'];
function partExplode(t, name) {
  const idx = PART_ORDER.indexOf(name);
  const dOut = idx * 0.09, dIn = (PART_ORDER.length - 1 - idx) * 0.07;
  if (t < 3.3 + dOut) return 0;
  if (t < 4.5 + dOut) return easeOutBack((t - 3.3 - dOut) / 1.2);
  if (t < 20.95 + dIn) return 1;
  if (t < 22.2 + dIn) return 1 - easeInOut((t - 20.95 - dIn) / 1.25);
  return 0;
}
function explodeAt(t) {
  if (t < 3.3) return 0;
  if (t < 4.6) return ease((t - 3.3) / 1.3);
  if (t < 20.95) return 1;
  if (t < 22.3) return 1 - ease((t - 20.95) / 1.35);
  return 0;
}
const setVis = (a, v) => { a.visible = v; (a.children || []).forEach(c => setVis(c, v)); };
function drawFrame(t) {
  const e = explodeAt(t);
  const seg = segAt(t);
  const active = ACTIVE[seg.i] || [];
  const w = active.length ? ease((t - seg.start) / 0.4) * ease((seg.end + 0.12 - t) / 0.4) * e : 0;
  const wave = ease((t - 22.45) / 0.45);
  const roll = seg.i === 6 ? ease((t - seg.start) / 0.5) * ease((seg.end + 0.12 - t) / 0.5) : 0;
  robot.rotate.y = Math.sin(t * 0.66) * 0.20 * (1 - e * 0.4) + e * 0.08;
  robot.rotate.x = -0.03 + Math.sin(t * 0.5) * 0.02;
  robot.rotate.z = Math.sin(t * 0.85) * 0.01 + wave * Math.sin(t * 6) * 0.012;
  const bob = (Math.sin(t * 1.5) * 5 + Math.sin(t * 2.4 + 1.1) * 2) * (1 - wave * 0.5);
  const hop = wave > 0 ? Math.abs(Math.sin((t - 22.45) * 5.2)) * -16 * wave : 0;
  robot.translate.y = 30 + bob + hop;
  robot.translate.x = roll * Math.sin(t * 2.2) * 14;
  for (const [name, P] of Object.entries(parts)) {
    const isActive = active.includes(name);
    const pe = partExplode(t, name);
    const pulse = 1 + (isActive ? w * (0.05 + Math.sin(t * 5.2) * 0.015) : 0);
    P.anchor.scale = { x: pulse, y: pulse, z: 1 };
    const idle = pe > 0.98 && pe < 1.02 ? Math.sin(t * 1.7 + PART_ORDER.indexOf(name) * 1.15) * 3 * e : 0;
    P.anchor.translate.x = P.baseX + P.dx * pe;
    P.anchor.translate.y = P.baseY + P.dy * pe + idle;
    P.anchor.translate.z = isActive ? 42 * w : 0;
    P.anchor.rotate.y = Math.sin(t * 0.8 + PART_ORDER.indexOf(name)) * 0.04 * e;
  }
  setVis(parts.otak.anchor, partExplode(t, 'otak') > 0.04);
  setVis(parts.baterai.anchor, partExplode(t, 'baterai') > 0.04);
  const blinkPhase = (t % 3.4);
  const eyeScale = blinkPhase > 3.22 ? 0.12 : 1;
  for (const eye of [eyeL, eyeR]) eye.scale = { x: 1, y: eyeScale, z: 1 };
  const blink = 0.5 + 0.5 * Math.sin(t * 5.4);
  beacon.scale = { x: 0.75 + blink * 0.55, y: 0.75 + blink * 0.55, z: 1 };
  beaconHalo.scale = { x: 0.45 + blink * 0.75, y: 0.45 + blink * 0.75, z: 1 };
  const heart = 1 + Math.sin(t * 4.6) * 0.10;
  heartLight.scale = { x: heart, y: heart, z: 1 };
  meterBars.forEach((b, i) => {
    const s = 1 + Math.sin(t * 3 + i * 0.9) * 0.05;
    b.scale = { x: 1, y: s, z: 1 };
  });
  const spin = roll * t * 2.6 + wave * Math.sin(t * 3) * 0.25;
  wheelL.rotate.z = spin;
  wheelR.rotate.z = spin;
  armR.fore.rotate.z = -wave * (2.15 + Math.sin(t * 7.5) * 0.38);
  armR.anchor.rotate.z = -wave * 0.35;

  const main = createCanvas(W, H);
  const g = main.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#0d2033'); grad.addColorStop(0.62, '#14324a'); grad.addColorStop(1, '#0c1c2c');
  g.fillStyle = grad; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(160,205,230,0.10)';
  for (let x = 70; x < W; x += 72) for (let y = 300; y < 1280; y += 72) {
    g.beginPath(); g.arc(x, y, 4, 0, TAU); g.fill();
  }
  const glow = g.createRadialGradient(W / 2, 900, 60, W / 2, 900, 640);
  glow.addColorStop(0, 'rgba(87,230,255,0.14)'); glow.addColorStop(1, 'rgba(87,230,255,0)');
  g.fillStyle = glow; g.fillRect(0, 200, W, 1400);
  g.fillStyle = '#0a1826'; g.fillRect(0, 1470, W, H - 1470);
  g.fillStyle = 'rgba(120,190,220,0.14)'; g.fillRect(0, 1470, W, 6);
  g.fillStyle = 'rgba(0,0,0,0.38)';
  g.beginPath(); g.ellipse(W / 2, 1492, 300, 40, 0, 0, TAU); g.fill();
  // charging dock on the right
  {
    const dx = 856, dy = 1010;
    g.fillStyle = '#17354d'; roundRect(g, dx, dy, 168, 452, 26); g.fill();
    g.strokeStyle = 'rgba(120,190,220,0.35)'; g.lineWidth = 5;
    roundRect(g, dx, dy, 168, 452, 26); g.stroke();
    g.fillStyle = '#0d2438'; roundRect(g, dx + 24, dy + 30, 120, 120, 20); g.fill();
    g.strokeStyle = '#ffd166'; g.lineWidth = 11; g.lineCap = 'round';
    g.beginPath();
    g.moveTo(dx + 62, dy + 58); g.lineTo(dx + 62, dy + 88);
    g.moveTo(dx + 106, dy + 58); g.lineTo(dx + 106, dy + 88);
    g.stroke();
    g.fillStyle = '#ffd166'; roundRect(g, dx + 48, dy + 88, 72, 34, 10); g.fill();
    g.strokeStyle = '#ffd166'; g.lineWidth = 9;
    g.beginPath(); g.moveTo(dx + 84, dy + 122); g.quadraticCurveTo(dx + 84, dy + 150, dx + 60, dy + 152); g.stroke();
    for (let i = 0; i < 4; i++) {
      const on = (Math.floor(t * 1.6) % 5) > i;
      g.fillStyle = on ? '#57e6a9' : 'rgba(87,230,169,0.18)';
      roundRect(g, dx + 30 + i * 30, dy + 196, 20, 44, 6); g.fill();
    }
    const cl = 0.5 + 0.5 * Math.sin(t * 4.2);
    g.fillStyle = `rgba(87,230,169,${0.4 + cl * 0.6})`;
    g.beginPath(); g.arc(dx + 84, dy + 292, 12, 0, TAU); g.fill();
    g.fillStyle = `rgba(87,230,169,${cl * 0.22})`;
    g.beginPath(); g.arc(dx + 84, dy + 292, 28, 0, TAU); g.fill();
    g.fillStyle = '#8fb8cc'; g.font = '700 30px Poppins, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('CAS', dx + 84, dy + 348);
    g.strokeStyle = '#22364a'; g.lineWidth = 13; g.lineCap = 'round';
    g.beginPath();
    g.moveTo(dx + 30, dy + 420);
    g.quadraticCurveTo(dx - 90, 1506, 742, 1496);
    g.stroke();
    g.strokeStyle = '#57b6ff'; g.lineWidth = 5;
    g.beginPath();
    g.moveTo(dx + 30, dy + 420);
    g.quadraticCurveTo(dx - 90, 1506, 742, 1496);
    g.stroke();
  }
  // toolbox on the left floor
  {
    const tx = 66, ty = 1336;
    g.fillStyle = '#c22f3d'; roundRect(g, tx, ty, 216, 118, 18); g.fill();
    g.fillStyle = '#e63946'; roundRect(g, tx, ty, 216, 44, 18); g.fill();
    g.strokeStyle = '#8d99ae'; g.lineWidth = 13; g.lineCap = 'round';
    g.beginPath();
    g.moveTo(tx + 62, ty); g.quadraticCurveTo(tx + 108, ty - 52, tx + 154, ty);
    g.stroke();
    g.fillStyle = '#ffd166'; roundRect(g, tx + 88, ty + 34, 40, 34, 8); g.fill();
    g.fillStyle = '#14202b'; g.beginPath(); g.arc(tx + 108, ty + 51, 8, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.16)'; roundRect(g, tx + 18, ty + 82, 180, 12, 6); g.fill();
  }
  const gear = (cx, cy, r, rot, color) => {
    g.save(); g.translate(cx, cy); g.rotate(rot);
    g.fillStyle = color;
    for (let i = 0; i < 8; i++) {
      g.save(); g.rotate(i / 8 * TAU);
      g.fillRect(-r * 0.16, -r * 1.22, r * 0.32, r * 0.42);
      g.restore();
    }
    g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
    g.fillStyle = '#0d2033';
    g.beginPath(); g.arc(0, 0, r * 0.38, 0, TAU); g.fill();
    g.restore();
  };
  gear(150, 1288, 34, t * 0.25, '#5b7186');
  gear(228, 1312, 24, -t * 0.35, '#8d99ae');

  illo.updateRenderGraph();
  g.drawImage(illoCanvas, 0, -60);
  const label = seg.label;
  const pop = easeOutBack((t - seg.start) / 0.38);
  const fade = clamp01((t - seg.start) / 0.22) * clamp01((seg.end + 0.12 - t) / 0.22);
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
  const lines = seg.caption.split('\n');
  const capIn = ease((t - seg.start) / 0.3);
  g.save();
  g.globalAlpha = Math.max(0, Math.min(1, fade));
  let capSize = 66;
  g.font = `700 ${capSize}px Poppins, sans-serif`;
  const widest = Math.max(...lines.map(l => g.measureText(l).width));
  if (widest > 1004) { capSize = Math.floor(66 * 1004 / widest); g.font = `700 ${capSize}px Poppins, sans-serif`; }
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
