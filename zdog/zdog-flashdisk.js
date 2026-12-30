// Zdog flashdisk terurai — segmen tengah Tech. Frame global 124..393.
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
  plate(basePlate, 520, 560, 60, '#16283e'); rrect(basePlate, 468, 508, 48, '#1d3654', { translate: { z: 8 } });
  for (const [x, y] of [[-202,-232],[202,-232],[-202,232],[202,232]]) dot(basePlate, x, y, 16, 18, '#ff5a5a'); }
// KONEKTOR USB
{ const a = part('konektor', -255, -585, 62);
  plate(a, 300, 150, 22, '#aebdd2');
  rrect(a, 252, 104, 14, '#d8e2ee', { translate: { z: 12 } });
  rrect(a, 190, 58, 10, '#2b6cb0', { translate: { z: 28 } });
  for (let i = 0; i < 4; i++) rrect(a, 30, 34, 5, '#e8c84a', { translate: { x: -66 + i * 44, z: 42 } });
  for (const x of [-108, 108]) { dot(a, x, -38, 30, 26, '#3d4a6e'); dot(a, x, 38, 30, 26, '#3d4a6e'); }
}
// CASING ATAS + label kertas
{ const a = part('casingAtas', -128, -362, 58);
  plate(a, 420, 205, 42, '#1d2b4a');
  rrect(a, 356, 146, 30, '#2a3d66', { translate: { z: 12 } });
  rrect(a, 308, 104, 12, '#fffdf4', { translate: { y: -8, z: 30 } });
  rrect(a, 220, 10, 5, '#c22a2a', { translate: { y: 52, z: 44 } });
  dot(a, 168, 66, 36, 26, '#ff3b30');
  for (const [x, y] of [[-182,-76],[182,-76],[-182,76],[182,76]]) dot(a, x, y, 26, 20, '#57b6ff');
}
// CHIP CONTROLLER (menyamar jadi keyboard)
let controllerChip;
{ const a = part('controller', -28, -128, 54);
  plate(a, 420, 195, 26, '#14532d');
  for (let i = 0; i < 4; i++) line(a, [{x:-188,y:-70+i*22},{x:188,y:-70+i*22}], 5, '#7dff9a', 10);
  controllerChip = rrect(a, 190, 132, 16, '#14141f', { translate: { x: -82, z: 24 } });
  rrect(a, 126, 76, 10, '#ffd23a', { translate: { x: -82, z: 40 } });
  rrect(a, 74, 24, 7, '#7a4a08', { translate: { x: -82, y: -14, z: 52 } });
  dot(a, -142, -44, 54, 15, '#ffffff');
  for (let i = 0; i < 5; i++) rrect(a, 12, 26, 4, '#e8c84a', { translate: { x: -150 + i * 34, y: 78, z: 14 } });
  // ikon keyboard kecil di PCB kanan
  rrect(a, 150, 92, 14, '#23233a', { translate: { x: 118, y: -6, z: 22 } });
  for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++)
    rrect(a, 26, 18, 5, r === 1 && i === 2 ? '#ff5a5a' : '#57b6ff', { translate: { x: 72 + i * 32, y: -34 + r * 28, z: 38 } });
  for (const [x, y] of [[66,64],[128,64],[178,30]]) dot(a, x, y, 24, 26, '#37b67a');
}
// CHIP NAND (file jebakan)
let nandChip;
{ const a = part('nand', 62, 118, 50);
  plate(a, 420, 200, 26, '#173a52');
  nandChip = rrect(a, 216, 142, 16, '#14141f', { translate: { x: -70, z: 24 } });
  rrect(a, 140, 26, 8, '#57b6ff', { translate: { x: -70, y: -36, z: 42 } });
  rrect(a, 100, 20, 7, '#d8ecf4', { translate: { x: -70, y: 4, z: 42 } });
  dot(a, -150, -52, 44, 15, '#ffd166');
  for (let p = 0; p < 6; p++) rrect(a, 11, 22, 3, '#e8c84a', { translate: { x: -150 + p * 32, y: 82, z: 14 } });
  // ikon file di kanan PCB
  rrect(a, 104, 132, 12, '#fffdf4', { translate: { x: 128, y: -8, z: 22 } });
  rrect(a, 104, 34, 10, '#ffd23a', { translate: { x: 128, y: -57, z: 36 } });
  for (let i = 0; i < 3; i++) rrect(a, 70 - i * 14, 13, 5, '#8a94a8', { translate: { x: 120, y: -12 + i * 28, z: 36 } });
  dot(a, 168, 44, 40, 34, '#ff3b30');
  for (let i = 0; i < 3; i++) line(a, [{x:-188,y:58+i*18},{x:40,y:58+i*18}], 5, '#7ee2ff', 10);
}
// CASING BAWAH + LED
let ledDot;
{ const a = part('casingBawah', 150, 372, 46);
  plate(a, 420, 190, 42, '#24365e');
  rrect(a, 356, 128, 30, '#1a2947', { translate: { z: 12 } });
  for (let i = 0; i < 5; i++) rrect(a, 36, 78, 12, '#101c33', { translate: { x: -128 + i * 64, z: 26 } });
  ledDot = dot(a, 0, 0, 44, 36, '#ff3b30');
  for (const [x, y] of [[-182,-68],[182,-68],[-182,68],[182,68]]) dot(a, x, y, 26, 22, '#aebdd2');
  rrect(a, 150, 24, 9, '#ffd23a', { translate: { y: 64, z: 30 } });
}
const clamp01 = v => Math.max(0, Math.min(1, v));
const ease = v => { v = clamp01(v); return v * v * (3 - 2 * v); };
const easeOutBack = v => { v = clamp01(v); const c = 1.35; return 1 + (c + 1) * Math.pow(v - 1, 3) + c * Math.pow(v - 1, 2); };
const easeInOut = v => { v = clamp01(v); return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; };
const segAt = t => SEGS.find(s => t >= s.start && t < s.end + 0.12) || SEGS[SEGS.length - 1];
const ACTIVE = { 1: 'casingAtas', 2: 'controller', 3: 'controller', 4: 'nand' };
const ORDER = ['konektor', 'casingAtas', 'controller', 'nand', 'casingBawah'];
const T_IN = 719 / 30, T_OUT = 1095 / 30, T_EXP = SEGS[0].start + 0.35, T_RE = 35.55;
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
  // zoom masuk sangat pelan sepanjang segmen twist: skala 0.87 -> 0.95
  // (+9,2% dalam +-12,5 detik, <1%/detik, easing halus dua ujung)
  const zu = clamp01((t - T_IN) / (T_OUT - T_IN));
  const scale = 0.87 + 0.08 * (zu * zu * (3 - 2 * zu));
  obj.scale = { x: scale, y: scale, z: 1 };
  obj.rotate.y = Math.sin(t * 0.45) * 0.09 * (1 - e * 0.55) + e * 0.03;
  obj.rotate.x = -0.05 + Math.sin(t * 0.35) * 0.018;
  obj.rotate.z = Math.sin(t * 0.5) * 0.007;
  obj.translate.y = 30 + (Math.sin(t * 0.8) * 4 + Math.sin(t * 1.3 + 1) * 2) * (1 - e * 0.4);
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
  for (const name of ['controller', 'nand']) setVis(parts[name].anchor, partExplode(t, name) > 0.12);
  if (basePlate) setVis(basePlate, e < 0.45);
  if (controllerChip) controllerChip.color = (seg.i === 2 || seg.i === 3) && Math.sin(t * 8) > 0 ? '#4a3a2b' : '#14141f';
  if (nandChip) nandChip.color = seg.i === 4 && Math.sin(t * 8) > 0 ? '#2a2a4a' : '#14141f';
  if (ledDot) ledDot.color = Math.sin(t * 6) > 0 ? '#ff3b30' : '#7a1e1e';
  const main = createCanvas(W, H); const g = main.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#0d1e33'); grad.addColorStop(0.6, '#14304a'); grad.addColorStop(1, '#081422');
  g.fillStyle = grad; g.fillRect(0, 0, W, H);
  // parkiran: pilar + garis parkir lantai
  for (const px of [70, 910]) {
    g.fillStyle = '#2a3d55'; roundRect(g, px, 300, 100, 1150, 14); g.fill();
    g.fillStyle = '#ffd23a'; g.fillRect(px, 1080, 100, 46); g.fillRect(px, 1172, 100, 46);
    g.fillStyle = 'rgba(255,255,255,0.14)'; g.fillRect(px + 14, 300, 16, 1150);
  }
  g.fillStyle = '#1c2735'; g.fillRect(0, 1452, W, 468);
  g.strokeStyle = 'rgba(255,210,58,0.85)'; g.lineWidth = 12;
  for (const lx of [180, 540, 900]) { g.beginPath(); g.moveTo(lx, 1452); g.lineTo(lx - 90, 1920); g.stroke(); }
  g.fillStyle = 'rgba(0,0,0,0.32)'; g.beginPath(); g.ellipse(W / 2, 1492, 330, 42, 0, 0, TAU); g.fill();
  // papan PARKIRAN kiri atas
  g.fillStyle = '#0e2438'; roundRect(g, 56, 330, 250, 110, 16); g.fill();
  g.strokeStyle = '#ffd23a'; g.lineWidth = 7; roundRect(g, 56, 330, 250, 110, 16); g.stroke();
  g.fillStyle = '#ffd23a'; g.font = '700 46px Poppins, sans-serif'; g.textAlign = 'center';
  g.fillText('PARKIRAN', 181, 402);
  // laptop layar merah kanan atas
  g.save(); g.translate(892, 392); g.rotate(0.05);
  g.fillStyle = '#14141f'; roundRect(g, -118, -92, 236, 164, 16); g.fill();
  g.fillStyle = seg.i >= 2 ? '#e2303a' : '#7a1e1e'; roundRect(g, -102, -76, 204, 132, 10); g.fill();
  g.fillStyle = '#ffffff'; g.font = '700 84px Poppins, sans-serif'; g.textAlign = 'center';
  g.fillText('!', 0, 34);
  g.fillStyle = '#23233a'; roundRect(g, -134, 72, 268, 30, 10); g.fill();
  g.restore();
  const glow = g.createRadialGradient(W / 2, 930, 60, W / 2, 930, 640);
  glow.addColorStop(0, 'rgba(255,90,90,0.14)'); glow.addColorStop(1, 'rgba(255,90,90,0)');
  g.fillStyle = glow; g.fillRect(0, 220, W, 1420);
  illo.updateRenderGraph();
  g.drawImage(illoCanvas, 0, 0);
  // teks label GAJI KARYAWAN mengikuti casing atas
  {
    const P = parts.casingAtas, pe = clamp01(partExplode(t, 'casingAtas'));
    const cy = H / 2 + obj.translate.y + (P.assembledY + (P.explodedY - P.assembledY) * pe - 8) * scale;
    g.save(); g.translate(W / 2, cy); g.rotate(Math.sin(t * 0.9) * 0.013);
    g.fillStyle = '#1d1a20'; g.font = '700 ' + Math.round(44 * scale) + 'px Poppins, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('GAJI', 0, -34 * scale); g.fillText('KARYAWAN', 0, 18 * scale);
    g.restore();
  }
  // overlay keyboard mengetik sendiri (seg 3)
  if (seg.i === 2 || seg.i === 3) {
    const a = ease((t - seg.start) / 0.35);
    g.save(); g.globalAlpha = a; g.translate(838, 1362); g.rotate(-0.05);
    g.fillStyle = '#23233a'; roundRect(g, -168, -86, 336, 172, 22); g.fill();
    g.strokeStyle = '#ff5a5a'; g.lineWidth = 7; roundRect(g, -168, -86, 336, 172, 22); g.stroke();
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) {
      const hot = Math.floor(t * 7 + r * 2 + i) % 5 === 0;
      g.fillStyle = hot ? '#ff5a5a' : '#57b6ff';
      roundRect(g, -146 + i * 50, -64 + r * 46, 40, 34, 8); g.fill();
    }
    g.restore();
    // baris perintah mengetik sendiri kiri bawah
    g.save(); g.globalAlpha = a;
    g.fillStyle = 'rgba(8,16,26,0.88)'; roundRect(g, 56, 1252, 360, 196, 18); g.fill();
    g.strokeStyle = '#7dff9a'; g.lineWidth = 6; roundRect(g, 56, 1252, 360, 196, 18); g.stroke();
    g.font = '700 40px Poppins, sans-serif'; g.textAlign = 'left';
    const lines = ['> ketik sendiri', '> perintah jalan', '> dalam 3 detik'];
    const shown = Math.min(3, 1 + Math.floor(Math.max(0, t - 29.79) / 1.05));
    for (let i = 0; i < shown; i++) { g.fillStyle = i === 2 ? '#ff5a5a' : '#7dff9a'; g.fillText(lines[i], 84, 1312 + i * 56); }
    g.restore();
  }
  // overlay file jebakan (seg 4)
  if (seg.i === 4) {
    const a = ease((t - seg.start) / 0.35);
    g.save(); g.globalAlpha = a; g.translate(212, 1348); g.rotate(0.04);
    g.fillStyle = '#fffdf4'; roundRect(g, -104, -132, 208, 264, 18); g.fill();
    g.fillStyle = '#ffd23a'; roundRect(g, -104, -132, 208, 62, 18); g.fill();
    g.fillStyle = '#3a1c04'; g.font = '700 42px Poppins, sans-serif'; g.textAlign = 'center';
    g.fillText('FILE', 0, -88);
    g.fillStyle = '#8a94a8';
    for (let i = 0; i < 3; i++) { roundRect(g, -72, -36 + i * 44, 144 - i * 30, 20, 8); g.fill(); }
    // segitiga peringatan
    g.fillStyle = '#ff3b30'; g.beginPath();
    g.moveTo(86, 58); g.lineTo(138, 150); g.lineTo(34, 150); g.closePath(); g.fill();
    g.fillStyle = '#ffffff'; g.font = '700 62px Poppins, sans-serif'; g.fillText('!', 86, 142);
    g.restore();
    // kursor bergerak mendekat file
    const u = ease((t - seg.start) / 1.6);
    const cx = 560 - u * 250, cy = 1520 - u * 130 + Math.sin(t * 5) * 8;
    g.save(); g.translate(cx, cy); g.globalAlpha = a;
    g.fillStyle = '#ffffff'; g.strokeStyle = '#14141f'; g.lineWidth = 7; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 92); g.lineTo(30, 68); g.lineTo(48, 108); g.lineTo(70, 98); g.lineTo(52, 58); g.lineTo(88, 58); g.closePath();
    g.fill(); g.stroke(); g.restore();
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
  g.fillStyle = seg.i >= 2 ? '#ff5a5a' : '#ffd23a'; roundRect(g, -lw / 2, -48, lw, 96, 48); g.fill();
  g.fillStyle = seg.i >= 2 ? '#ffffff' : '#3a1c04'; g.textAlign = 'center'; g.textBaseline = 'middle';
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
  const from = parseInt(opt('--from') || '719'), to = parseInt(opt('--to') || '1094');
  const format = opt('--format') || 'jpg', quality = parseInt(opt('--quality') || '95', 10);
  const ext = format === 'png' ? '.png' : '.jpg';
  for (let f = from; f <= to; f++) {
    fs.writeFileSync(path.join(dir, 'frame' + String(f).padStart(4, '0') + ext), encode(drawFrame(f / FPS), format, quality));
    if (f % 120 === 0) console.log(f);
  }
  console.log('done', from, to, format, quality);
} else { console.error('usage: --frames <dir> --from --to | --at <sec> --out <file>'); process.exit(1); }
