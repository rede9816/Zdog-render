// Zdog exploded-phone vertical video renderer (headless, deterministic).
// Usage:
//   node render.js --frames <dir>            render all frames frame0000.png...
//   node render.js --at <seconds> --out <png> render one preview frame
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { createCanvas, GlobalFonts } = require('@napi-rs/canvas');

const W = 1080, H = 1920, FPS = 30;
const here = __dirname;
const data = JSON.parse(fs.readFileSync(path.join(here, 'captions.json'), 'utf8'));
const DURATION = data.duration;
const SEGS = data.segments;

// font (decoded from assets-b64 by workflow; locally copied next to script)
for (const p of [path.join(here, 'assets', 'Poppins-Bold.ttf'),
                 path.join(here, 'Poppins-Bold.ttf')]) {
  if (fs.existsSync(p)) { GlobalFonts.registerFromPath(p, 'Poppins'); break; }
}

// load Zdog dist as browser global (its UMD CJS branch is broken upstream)
const ctx = { console };
ctx.window = ctx; ctx.self = ctx;
ctx.addEventListener = () => {}; ctx.removeEventListener = () => {};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(here, 'lib', 'zdog.dist.js'), 'utf8'), ctx);
const Zdog = ctx.Zdog;
const TAU = Zdog.TAU;

// ---------- scene ----------
const illoCanvas = createCanvas(W, H);
illoCanvas.nodeName = 'canvas';
const illo = new Zdog.Illustration({ element: illoCanvas, zoom: 1.85 });
const phone = new Zdog.Anchor({ addTo: illo });

function box(addTo, w, h, d, c, o = {}) {
  return new Zdog.Box(Object.assign({
    addTo, width: w, height: h, depth: d, stroke: false, color: c,
    frontFace: c, rearFace: shade(c, -28), leftFace: shade(c, -18),
    rightFace: shade(c, -18), topFace: shade(c, 22), bottomFace: shade(c, -34),
  }, o));
}
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const f = v => Math.max(0, Math.min(255, v + amt));
  const r = f(n >> 16), g = f((n >> 8) & 255), b = f(n & 255);
  return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
}

// layers back -> front, base z when assembled
const layers = {};
const details = [];
function layer(name, z) {
  const a = new Zdog.Anchor({ addTo: phone, translate: { z } });
  layers[name] = { anchor: a, z };
  return a;
}
// casing (teal, Bee palette)
box(layer('casing', -46), 300, 600, 16, '#2fb5a8');
// camera module on the back
{
  const a = layer('kamera', -72);
  box(a, 118, 118, 26, '#1d2733', { translate: { x: -72, y: -205 } });
  for (const [x, y] of [[-98, -232], [-46, -232], [-72, -178]]) {
    new Zdog.Cylinder({ addTo: a, diameter: 40, length: 20, stroke: false,
      color: '#0d141d', backface: '#3d5a73',
      translate: { x, y, z: -16 }, rotate: { x: TAU / 4 } });
    new Zdog.Ellipse({ addTo: a, diameter: 17, stroke: 7, fill: true,
      color: '#57b6ff', translate: { x, y, z: -27 } });
  }
}
// chip board
{
  let a = layer('chip', -18);
  box(a, 272, 562, 10, '#1f9d63');
  const d = new Zdog.Anchor({ addTo: a }); details.push(d); a = d;
  box(a, 96, 96, 16, '#14202b', { translate: { x: -52, y: -150, z: 10 } });
  box(a, 64, 64, 14, '#22364a', { translate: { x: 66, y: -168, z: 9 } });
  box(a, 150, 54, 12, '#22364a', { translate: { x: 10, y: -30, z: 8 } });
  box(a, 70, 110, 12, '#2c4a63', { translate: { x: -78, y: 96, z: 8 } });
  for (let i = 0; i < 7; i++)
    new Zdog.Ellipse({ addTo: a, diameter: 13, stroke: 6, fill: true,
      color: '#f2c14e', translate: { x: -96 + i * 32, y: 238, z: 8 } });
  for (let i = 0; i < 5; i++)
    new Zdog.Shape({ addTo: a, path: [{ x: -110, y: 40 + i * 34 }, { x: 110, y: 40 + i * 34 }],
      stroke: 5, color: '#157347', translate: { z: 7 } });
}
// battery
{
  let a = layer('baterai', 10);
  box(a, 252, 478, 24, '#f2b134');
  const d = new Zdog.Anchor({ addTo: a }); details.push(d); a = d;
  box(a, 252, 86, 26, '#d98e1b', { translate: { y: -196 } });
}
// screen
{
  const a = layer('layar', 44);
  box(a, 294, 594, 12, '#101826');
  new Zdog.RoundedRect({ addTo: a, width: 262, height: 548, cornerRadius: 26,
    stroke: 6, fill: true, color: '#2f9be8', translate: { z: 8 } });
  const cols = ['#ffd166', '#ef476f', '#06d6a0', '#f78c6b', '#c77dff', '#4cc9f0'];
  cols.forEach((c, i) => {
    new Zdog.RoundedRect({ addTo: a, width: 46, height: 46, cornerRadius: 12,
      stroke: 4, fill: true, color: c,
      translate: { x: -42 + (i % 2) * 84, y: -190 + Math.floor(i / 2) * 82, z: 20 } });
  });
  new Zdog.Ellipse({ addTo: a, diameter: 15, stroke: 6, fill: true,
    color: '#0b1220', translate: { y: -252, z: 13 } });
  new Zdog.Shape({ addTo: a, path: [{ x: -52, y: 252 }, { x: 52, y: 252 }],
    stroke: 9, color: '#dceeff', translate: { z: 13 } });
}

// floating deco dots
const dots = [];
for (let i = 0; i < 14; i++) {
  const a = (i / 14) * TAU;
  dots.push(new Zdog.Ellipse({ addTo: illo, diameter: 10 + (i % 3) * 7,
    stroke: 6, fill: true, color: ['#ffd166', '#57b6ff', '#2fb5a8'][i % 3],
    translate: { x: Math.cos(a) * 252, y: Math.sin(a) * 392, z: -160 } }));
}

// ---------- timeline ----------
const clamp01 = v => Math.max(0, Math.min(1, v));
const ease = v => { v = clamp01(v); return v * v * (3 - 2 * v); };
const lerp = (a, b, t) => a + (b - a) * t;
const segAt = t => SEGS.find(s => t >= s.start && t < s.end + 0.3) || SEGS[SEGS.length - 1];
const ACTIVE = { 2: 'layar', 3: 'baterai', 4: 'chip', 5: 'kamera', 6: 'casing' };

function explodeAt(t) {
  if (t < 2.9) return 0;
  if (t < 4.3) return ease((t - 2.9) / 1.4);
  if (t < 19.4) return 1;
  if (t < 21.3) return 1 - ease((t - 19.4) / 1.9);
  return 0;
}

function drawFrame(t) {
  const e = explodeAt(t);
  const seg = segAt(t);
  const active = ACTIVE[seg.i];
  // phone rotation: gentle sway assembled, side view exploded, spin on close
  let ry = Math.sin(t * 0.9) * 0.42 + 0.18;
  ry = lerp(ry, 0.98 + Math.sin(t * 0.55) * 0.16, e);
  if (t > 21.3) ry = 0.98 - ease((t - 21.3) / 2.4) * (0.98 - 0.35) + Math.sin(t * 1.4) * 0.12;
  phone.rotate.y = ry;
  phone.rotate.x = -0.13 + Math.sin(t * 0.7) * 0.03;
  phone.translate.y = Math.sin(t * 1.6) * 7;
  const SLIDE = { layar: 70, baterai: 170, chip: 130, kamera: 430, casing: -70 };
  const w = active ? ease((t - seg.start) / 0.45) * ease((seg.end + 0.3 - t) / 0.45) * e : 0;
  for (const [name, L] of Object.entries(layers)) {
    const isActive = name === active;
    const pulse = 1 + (isActive ? w * (0.045 + Math.sin(t * 6) * 0.012) : 0);
    L.anchor.scale = { x: pulse, y: pulse, z: 1 };
    L.anchor.translate.z = L.z * (1 + 2.7 * e) + (isActive ? SLIDE[name] * w : 0);
    L.anchor.translate.x = isActive ? ({ casing: 70, chip: 96 }[name] || 0) * w : 0;
    L.anchor.translate.y = name === 'kamera' && isActive ? 150 * w : 0;
    if (name === 'kamera') { L.anchor.rotate.y = Math.PI * (isActive ? w : 0);
      const ks = 1 + (isActive ? w * 0.85 : 0); L.anchor.scale = { x: ks, y: ks, z: 1 }; }
  }
  const setVis = (a, v) => { a.visible = v; (a.children || []).forEach(c => setVis(c, v)); };
  details.forEach(d => setVis(d, e > 0.2));
  dots.forEach((d, i) => { d.translate.z = -160 + Math.sin(t * 1.3 + i) * 26; });

  const main = createCanvas(W, H);
  const g = main.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#0d1b30'); grad.addColorStop(0.55, '#14304f'); grad.addColorStop(1, '#0a1526');
  g.fillStyle = grad; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(140,190,240,0.13)';
  for (let x = 60; x < W; x += 90) for (let y = 60; y < H; y += 90) {
    g.beginPath(); g.arc(x, y, 3.2, 0, TAU); g.fill();
  }
  const glow = g.createRadialGradient(W / 2, 880, 60, W / 2, 880, 620);
  glow.addColorStop(0, 'rgba(87,182,255,0.30)'); glow.addColorStop(1, 'rgba(87,182,255,0)');
  g.fillStyle = glow; g.fillRect(0, 180, W, 1400);
  // floor shadow
  g.fillStyle = 'rgba(0,0,0,0.35)';
  g.beginPath(); g.ellipse(W / 2, 1528, 300 - e * 40, 42, 0, 0, TAU); g.fill();

  illo.updateRenderGraph();
  g.drawImage(illoCanvas, 0, -70);

  // label pill
  const label = seg.label;
  g.font = '700 58px Poppins, sans-serif';
  const lw = g.measureText(label).width + 84;
  const lx = (W - lw) / 2, ly = 128;
  g.fillStyle = '#ffd166';
  roundRect(g, lx, ly, lw, 96, 48); g.fill();
  g.fillStyle = '#14202b'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(label, W / 2, ly + 52);

  // caption pill bottom
  const lines = seg.caption.split('\n');
  g.font = '700 66px Poppins, sans-serif';
  const cw = Math.max(...lines.map(l => g.measureText(l).width)) + 96;
  const ch = lines.length * 86 + 44;
  const cx = (W - cw) / 2, cy = H - ch - 92;
  g.fillStyle = 'rgba(8,16,30,0.82)';
  roundRect(g, cx, cy, cw, ch, 36); g.fill();
  g.strokeStyle = 'rgba(87,182,255,0.55)'; g.lineWidth = 3;
  roundRect(g, cx, cy, cw, ch, 36); g.stroke();
  g.fillStyle = '#ffffff';
  lines.forEach((l, i) => g.fillText(l, W / 2, cy + 40 + i * 86 + 30));
  return main;
}
function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

// ---------- CLI ----------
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
