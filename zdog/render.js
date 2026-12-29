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
  for (let i = -4; i <= 4; i++) {
    dot(a, i * 15, -16, 62 - Math.abs(i) * 6, 4.5, '#ffd9dd');
    dot(a, i * 11, -44, 46 - Math.abs(i) * 5, 4, '#ffd9dd');
  }
  vcyl(a, 150, 20, '#f4f6f8', { translate: { y: -2 } });
  vcyl(a, 152, 10, '#ffd166', { translate: { y: 12 } });
  // hazard stripes on the gold band
  for (let i = -4; i <= 4; i++)
    rrect(a, 9, 13, 2, '#22364a', { translate: { x: i * 16, y: 12, z: 72 - Math.abs(i) * 7 }, rotate: { z: 0.6 } });
  for (let i = -3; i <= 3; i++) dot(a, i * 19, -2, 72 - Math.abs(i) * 7, 7, '#8d99ae');
  for (let i = -5; i <= 5; i++) dot(a, i * 13, 8, 70 - Math.abs(i) * 5, 4, '#5b7186');
  // vents + stencil bars
  for (let i = 0; i < 3; i++) line(a, [{ x: -30, y: -24 + i * 7 }, { x: -12, y: -24 + i * 7 }], 4, '#7a1420', 52);
  rrect(a, 30, 8, 3, '#ffffff', { translate: { x: 26, y: -26, z: 50 } });
  rrect(a, 20, 8, 3, '#ffffff', { translate: { x: 21, y: -14, z: 54 } });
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
  // hinges + handle + rescue arrow
  rrect(a, 10, 18, 4, '#5b7186', { translate: { x: -46, y: -24, z: 66 } });
  rrect(a, 10, 18, 4, '#5b7186', { translate: { x: -46, y: 10, z: 66 } });
  line(a, [{ x: 48, y: -16 }, { x: 56, y: -16 }, { x: 56, y: 2 }, { x: 48, y: 2 }], 6, '#5b7186', 66);
  line(a, [{ x: -58, y: 44 }, { x: -38, y: 44 }], 7, '#e63946', 64);
  line(a, [{ x: -44, y: 36 }, { x: -36, y: 44 }, { x: -44, y: 52 }], 7, '#e63946', 64);
  // side portholes
  for (const sx of [-1, 1]) {
    new Zdog.Ellipse({ addTo: a, diameter: 24, stroke: 7, fill: true, color: '#22364a', translate: { x: sx * 62, y: -30, z: 52 } });
    dot(a, sx * 62, -30, 58, 13, '#57b6ff');
    dot(a, sx * 58, -35, 62, 5, '#eaf6ff');
  }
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
  // denser rivet rows + panel outlines
  for (let i = -5; i <= 5; i++) for (const y of [-56, -26, 12, 56])
    dot(a, i * 13, y, 74 - Math.abs(i) * 5, 3.6, '#a7b6c8');
  for (const [x, y, w, h] of [[-38, 24, 52, 40], [34, -44, 46, 24], [-40, -48, 44, 20]])
    new Zdog.RoundedRect({ addTo: a, width: w, height: h, cornerRadius: 7, stroke: 4, fill: false, color: '#b8c4d4', translate: { x, y, z: 72 } });
  // hatch door with hinges, wheel handle, corner bolts
  rrect(a, 44, 52, 9, '#dde6ef', { translate: { x: -38, y: 22, z: 70 } });
  new Zdog.Ellipse({ addTo: a, diameter: 26, stroke: 6, color: '#5b7186', translate: { x: -38, y: 22, z: 78 } });
  line(a, [{ x: -50, y: 22 }, { x: -26, y: 22 }], 5, '#5b7186', 78);
  line(a, [{ x: -38, y: 10 }, { x: -38, y: 34 }], 5, '#5b7186', 78);
  dot(a, -38, 22, 82, 8, '#ffd166');
  for (const [x, y] of [[-56, 0], [-20, 0], [-56, 44], [-20, 44]]) dot(a, x, y, 76, 5, '#5b7186');
  rrect(a, 8, 14, 3, '#5b7186', { translate: { x: -62, y: 8, z: 68 } });
  rrect(a, 8, 14, 3, '#5b7186', { translate: { x: -62, y: 36, z: 68 } });
  // serial plate + stencil bars + warning triangle
  rrect(a, 40, 16, 4, '#22364a', { translate: { x: 34, y: -44, z: 76 } });
  for (let i = 0; i < 4; i++) rrect(a, 5, 9, 2, '#ffd166', { translate: { x: 22 + i * 9, y: -44, z: 80 } });
  line(a, [{ x: 52, y: 34 }, { x: 64, y: 52 }, { x: 40, y: 52 }, { x: 52, y: 34 }], 6, '#ffd166', 74);
  dot(a, 52, 47, 78, 5, '#22364a');
  // conduit pipe with clamps down the side
  vcyl(a, 13, 118, '#57b6ff', { translate: { x: 68, y: 0, z: 34 } });
  for (const y of [-42, 0, 42]) vcyl(a, 19, 10, '#ffd166', { translate: { x: 68, y, z: 34 } });
  // hazard stripes along bottom red band
  for (let i = -4; i <= 4; i++)
    rrect(a, 9, 15, 2, '#ffffff', { translate: { x: i * 16, y: 62, z: 76 - Math.abs(i) * 7 }, rotate: { z: 0.6 } });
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
  // second small gauge
  new Zdog.Ellipse({ addTo: a, diameter: 34, stroke: 8, fill: true, color: '#22364a', translate: { x: 38, y: -42, z: 74 } });
  dot(a, 38, -42, 80, 20, '#fff7e6');
  line(a, [{ x: 38, y: -42 }, { x: 46, y: -50 }], 5, '#2a9d8f', 84);
  dot(a, 38, -42, 86, 6, '#22364a');
  rrect(a, 26, 92, 12, '#22364a', { translate: { x: 40, y: 6, z: 74 } });
  fuelLevel = rrect(a, 16, 58, 8, '#57b6ff', { translate: { x: 40, y: 20, z: 79 } });
  for (const [x, y, d] of [[36, 36, 6], [44, 24, 5], [37, 10, 4], [43, -2, 4]]) dot(a, x, y, 84, d, '#dff3ff');
  for (let i = 0; i < 6; i++) line(a, [{ x: 22, y: -36 + i * 17 }, { x: i % 2 ? 30 : 34, y: -36 + i * 17 }], 4, '#fff7e6', 80);
  rrect(a, 58, 12, 5, '#22364a', { translate: { x: -30, y: 34, z: 76 } });
  rrect(a, 42, 12, 5, '#22364a', { translate: { x: -38, y: 52, z: 76 } });
  for (let i = 0; i < 4; i++) rrect(a, 8, 7, 2, '#ffd166', { translate: { x: -50 + i * 14, y: 34, z: 80 } });
  // weld seams, frost band, insulation stripes, warning sign, bolts
  for (const y of [-44, -20, 22, 46]) line(a, [{ x: -76, y }, { x: 76, y }], 4, '#c75b12', 70);
  vcyl(a, 167, 16, '#dff3ff', { translate: { y: -52 } });
  for (let i = -5; i <= 5; i++) dot(a, i * 14, -46 + (Math.abs(i) % 2) * 6, 78 - Math.abs(i) * 6, 5, '#ffffff');
  for (let i = -3; i <= 3; i++)
    rrect(a, 8, 34, 3, '#e06a12', { translate: { x: i * 22, y: 12, z: 74 - Math.abs(i) * 8 }, rotate: { z: 0.5 } });
  line(a, [{ x: -62, y: -2 }, { x: -48, y: 20 }, { x: -76, y: 20 }, { x: -62, y: -2 }], 7, '#ffd166', 74);
  line(a, [{ x: -62, y: 6 }, { x: -62, y: 14 }], 6, '#22364a', 78);
  dot(a, -62, 17, 78, 4.5, '#22364a');
  for (let i = -5; i <= 5; i++) {
    dot(a, i * 14, -66, 80 - Math.abs(i) * 6, 4, '#7a3a08');
    dot(a, i * 14, 66, 80 - Math.abs(i) * 6, 4, '#7a3a08');
    dot(a, i * 14, 0, 80 - Math.abs(i) * 6, 3.6, '#a34d0a');
  }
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
    for (let i = 0; i < 6; i++)
      dot(a, sx * (84 + i * 9), 14 + i * 13, 14, 5, '#ffd166');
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
  // heat-shield tiles + bolts on engine skirt
  for (let i = -4; i <= 4; i++) for (const y of [-14, 8])
    rrect(a, 12, 15, 3, i % 2 ? '#3d546e' : '#2b3d52', { translate: { x: i * 15, y, z: 82 - Math.abs(i) * 6 } });
  for (let i = -5; i <= 5; i++) dot(a, i * 15, -26, 84 - Math.abs(i) * 6, 4, '#7a5a10');
  // layered nozzle rings
  coneDown(a, 96, 78, '#22364a', { translate: { y: 66 } });
  vcyl(a, 84, 12, '#5b7186', { translate: { y: 52 } });
  vcyl(a, 74, 10, '#8d99ae', { translate: { y: 70 } });
  vcyl(a, 66, 10, '#5b7186', { translate: { y: 88 } });
  for (let i = -3; i <= 3; i++) dot(a, i * 11, 52, 40 - Math.abs(i) * 4, 4.5, '#22364a');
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
      dot(a, sx * 84, y - 8, 20, 5, '#ffd166');
      dot(a, sx * 84, y + 8, 20, 5, '#ffd166');
    }
    // thinner parallel line + clamps + flow arrows
    vcyl(a, 9, 190, '#ffd166', { translate: { x: sx * 114, y: 2, z: -6 } });
    for (const y of [-70, 0, 70]) line(a, [{ x: sx * 98, y }, { x: sx * 114, y }], 8, '#8d99ae', -2);
    for (const y of [-38, 24, 84]) {
      line(a, [{ x: sx * 98, y: y - 12 }, { x: sx * 98, y: y + 8 }], 7, '#ffffff', 16);
      line(a, [{ x: sx * 91, y: y }, { x: sx * 98, y: y + 10 }, { x: sx * 105, y: y }], 7, '#ffffff', 16);
    }
    // small pressure gauge on pipe
    new Zdog.Ellipse({ addTo: a, diameter: 30, stroke: 7, fill: true, color: '#22364a', translate: { x: sx * 98, y: 52, z: 22 } });
    dot(a, sx * 98, 52, 28, 17, '#fff7e6');
    line(a, [{ x: sx * 98, y: 52 }, { x: sx * 104, y: 45 }], 4, '#e63946', 32);
    // flange bolts top/bottom
    for (const y of [-98, 108]) for (const d of [-9, 9]) dot(a, sx * 98 + d, y, 16, 5, '#ffd166');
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
  // nebula blobs
  for (const [nx, ny, nr, nc] of [[210, 760, 300, 'rgba(106,95,176,0.16)'], [880, 1080, 340, 'rgba(42,157,143,0.13)'], [760, 420, 240, 'rgba(87,182,255,0.12)']]) {
    const ng = g.createRadialGradient(nx, ny, 10, nx, ny, nr);
    ng.addColorStop(0, nc); ng.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = ng; g.fillRect(nx - nr, ny - nr, nr * 2, nr * 2);
  }
  // shooting star (brief, twice)
  for (const t0 of [5.2, 15.8]) {
    const sp = (t - t0) / 0.9;
    if (sp > 0 && sp < 1) {
      const sx = 180 + sp * 620, sy = 300 + sp * 260;
      const sg = g.createLinearGradient(sx, sy, sx - 150, sy - 63);
      sg.addColorStop(0, 'rgba(255,255,255,0.95)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
      g.strokeStyle = sg; g.lineWidth = 5; g.lineCap = 'round';
      g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx - 150, sy - 63); g.stroke();
    }
  }
  // ringed planet with bands
  g.save();
  g.beginPath(); g.arc(918, 330, 74, 0, TAU); g.clip();
  g.fillStyle = '#2a9d8f'; g.fillRect(844, 256, 148, 148);
  g.fillStyle = 'rgba(255,255,255,0.22)';
  g.fillRect(844, 292, 148, 16); g.fillRect(844, 330, 148, 22); g.fillRect(844, 368, 148, 12);
  g.fillStyle = 'rgba(10,40,50,0.25)'; g.fillRect(844, 256, 60, 148);
  g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.arc(892, 300, 26, 0, TAU); g.fill();
  g.restore();
  g.strokeStyle = '#ffd166'; g.lineWidth = 13;
  g.beginPath(); g.ellipse(918, 344, 128, 30, -0.32, 0, TAU); g.stroke();
  g.strokeStyle = 'rgba(255,209,102,0.45)'; g.lineWidth = 6;
  g.beginPath(); g.ellipse(918, 344, 152, 38, -0.32, 0, TAU); g.stroke();
  // moon with craters + terminator
  g.fillStyle = '#f4f6f8'; g.beginPath(); g.arc(122, 336, 42, 0, TAU); g.fill();
  g.fillStyle = 'rgba(141,153,174,0.55)';
  for (const [cx2, cy2, cr] of [[106, 322, 11], [138, 350, 8], [120, 356, 6], [142, 320, 5], [98, 346, 5]]) {
    g.beginPath(); g.arc(cx2, cy2, cr, 0, TAU); g.fill();
  }
  g.fillStyle = 'rgba(10,21,38,0.28)'; g.beginPath(); g.arc(144, 336, 38, 0, TAU); g.fill();
  const glow = g.createRadialGradient(W / 2, 900, 60, W / 2, 900, 640);
  glow.addColorStop(0, 'rgba(87,182,255,0.26)'); glow.addColorStop(1, 'rgba(87,182,255,0)');
  g.fillStyle = glow; g.fillRect(0, 200, W, 1400);
  // drifting clouds
  g.fillStyle = 'rgba(220,238,255,0.10)';
  for (const [cx3, cy3, s] of [[150, 1180, 1], [920, 860, 0.8], [860, 1380, 1.15]]) {
    const ox = Math.sin(t * 0.22 + cx3) * 26;
    for (const [dx, dy, r] of [[0, 0, 52], [48, 8, 40], [-48, 10, 38], [8, -22, 42]]) {
      g.beginPath(); g.arc(cx3 + ox + dx * s, cy3 + dy * s, r * s, 0, TAU); g.fill();
    }
  }
  // launch tower (left) with truss, platforms, crane arm, blinking lights
  const tx = 96, tw = 92, tTop = 560, tBot = 1548;
  g.strokeStyle = 'rgba(141,153,174,0.85)'; g.lineWidth = 9; g.lineCap = 'round';
  g.beginPath();
  g.moveTo(tx, tBot); g.lineTo(tx, tTop); g.moveTo(tx + tw, tBot); g.lineTo(tx + tw, tTop);
  for (let y = tTop; y < tBot; y += 110) {
    g.moveTo(tx, y); g.lineTo(tx + tw, y + 110);
    g.moveTo(tx + tw, y); g.lineTo(tx, y + 110);
    g.moveTo(tx - 14, y); g.lineTo(tx + tw + 14, y);
  }
  g.stroke();
  g.fillStyle = '#33475e';
  for (const y of [660, 920, 1180, 1440]) { roundRect(g, tx - 22, y, tw + 44, 20, 8); g.fill(); }
  g.fillStyle = '#22364a'; roundRect(g, tx - 8, tTop - 64, tw + 16, 64, 10); g.fill();
  g.strokeStyle = 'rgba(255,209,102,0.9)'; g.lineWidth = 10;
  g.beginPath(); g.moveTo(tx + tw, 700); g.lineTo(356, 700); g.stroke();
  g.strokeStyle = 'rgba(141,153,174,0.7)'; g.lineWidth = 5;
  g.beginPath(); g.moveTo(tx + tw / 2, tTop - 64); g.lineTo(356, 700); g.stroke();
  g.beginPath(); g.moveTo(356, 700); g.lineTo(356, 748); g.stroke();
  g.fillStyle = '#ffd166'; g.beginPath(); g.arc(356, 758, 13, 0, TAU); g.fill();
  for (let i = 0; i < 5; i++) {
    const on = Math.sin(t * 4 + i * 1.7) > 0;
    g.fillStyle = on ? '#ff3355' : 'rgba(255,51,85,0.25)';
    g.beginPath(); g.arc(tx + tw / 2, tTop - 84 - (i === 0 ? 0 : 0), i === 0 ? 11 : 0, 0, TAU); g.fill();
    g.fillStyle = on ? '#ffd166' : 'rgba(255,209,102,0.3)';
    g.beginPath(); g.arc(tx - 22, 670 + i * 260, 8, 0, TAU); g.fill();
    g.beginPath(); g.arc(tx + tw + 22, 670 + i * 260, 8, 0, TAU); g.fill();
  }
  // floodlight cones toward rocket
  for (const [fx, fy] of [[tx + tw + 30, 1450], [W - 120, 1450]]) {
    const fg = g.createLinearGradient(fx, fy, W / 2, 1050);
    fg.addColorStop(0, 'rgba(255,243,176,0.20)'); fg.addColorStop(1, 'rgba(255,243,176,0)');
    g.fillStyle = fg;
    g.beginPath(); g.moveTo(fx, fy); g.lineTo(W / 2 - 190, 980); g.lineTo(W / 2 + 190, 980); g.closePath(); g.fill();
    g.fillStyle = '#fff3b0'; g.beginPath(); g.arc(fx, fy, 13, 0, TAU); g.fill();
    g.fillStyle = '#33475e'; g.fillRect(fx - 6, fy + 10, 12, 92);
  }
  // launch platform + ground markings
  g.fillStyle = '#16263c'; roundRect(g, 190, 1548, 700, 34, 14); g.fill();
  g.fillStyle = '#22364a'; roundRect(g, 250, 1518, 580, 34, 14); g.fill();
  for (let i = 0; i < 9; i++) {
    g.fillStyle = i % 2 ? '#ffd166' : '#22364a';
    g.save(); g.translate(272 + i * 62, 1565); g.rotate(0.6); g.fillRect(-14, -12, 28, 24); g.restore();
  }
  g.fillStyle = ignite > 0.02 ? 'rgba(255,140,40,0.35)' : 'rgba(0,0,0,0.35)';
  g.beginPath(); g.ellipse(W / 2, 1560, 310, 44, 0, 0, TAU); g.fill();
  illo.updateRenderGraph();
  g.drawImage(illoCanvas, 0, -60);
  // launch sparks
  if (ignite > 0.02) {
    for (let i = 0; i < 42; i++) {
      const ph = ((t * 2.6 + i * 0.37) % 1);
      const ang = (i / 42) * TAU + Math.sin(i * 7) * 0.4;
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
