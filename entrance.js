// The way in: a courtyard at sunset, steps, and a palace front whose doors open as you walk up.
// The front stands at z = 0, where the first hall begins; the courtyard runs towards +z.
import * as T from './lib/three.module.min.js';
import { plant } from './trees.js';

const RED = '#b4573f', DEEP = '#7f3427', CREAM = '#f6e3c4', GOLD = '#f0c25a', LAC = '#8e1538', TEAL = '#14606a', TAU = Math.PI * 2, LOW = -.9;
export const HAZE = '#f2bf94';
// Height of the ground: courtyard, then five steps, then the terrace.
export const ground = z => z <= 4.5 ? 0 : z >= 7 ? LOW : -(z - 4.5) / 2.5 * .9;

export function canvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; }
export function tex(c, rx = 1, ry = 1) { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; }
export function flower(g, x, y, n, r, wide, fill, mid) { for (let i = 0; i < n; i++) { g.save(); g.translate(x, y); g.rotate(i * TAU / n); g.fillStyle = fill; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-wide, -r * .55, 0, -r); g.quadraticCurveTo(wide, -r * .55, 0, 0); g.fill(); g.restore(); } g.fillStyle = mid; g.beginPath(); g.arc(x, y, r * .2, 0, TAU); g.fill(); }
function archPath(g, x, y, w, h) { const s = y - h * .58; g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x - w / 2, s); g.bezierCurveTo(x - w / 2, s - h * .22, x - w * .18, s - h * .3, x, y - h); g.bezierCurveTo(x + w * .18, s - h * .3, x + w / 2, s - h * .22, x + w / 2, s); g.lineTo(x + w / 2, y); g.closePath(); }
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
export function stone(g, w, h, base, bw, bh) { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let r = 0, y = 0; y < h; y += bh, r++) for (let x = -(r % 2) * bw / 2; x < w; x += bw) { g.fillStyle = rnd() < .5 ? `rgba(60,10,0,${rnd() * .13})` : `rgba(255,225,190,${rnd() * .13})`; g.fillRect(x, y, bw, bh); g.strokeStyle = 'rgba(70,20,10,.22)'; g.lineWidth = 2; g.strokeRect(x, y, bw, bh); } }

const FW = 9.4, FH = 9.6; // the tall central gateway
// The name board. Longer names are split over two lines.
function board(g, w, h, title, font) {
  const u = w / FW, Y = y => h - y * u; g.fillStyle = LAC; g.fillRect(w / 2 - 3.2 * u, Y(8), 6.4 * u, 1.45 * u); g.fillStyle = '#ffeec2'; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (!title) { g.font = '78px "Rozha One",Georgia,serif'; g.fillText('Indian Art', w / 2, Y(7.62), 6 * u); g.font = '62px "Rozha One",Georgia,serif'; g.fillText('History Library', w / 2, Y(6.86), 6 * u); return; }
  const p = title.split(' '), a = p.splice(0, Math.ceil(p.length / 2)).join(' '), b = p.join(' '); g.font = font.replace('78px', '60px'); if (b) { g.fillText(a, w / 2, Y(7.6), 6 * u); g.fillText(b, w / 2, Y(6.88), 6 * u); } else g.fillText(a, w / 2, Y(7.25), 6 * u);
}
function gateFace() { return canvas(1024, 1046, (g, w, h) => {
  const u = w / FW, X = x => w / 2 + x * u, Y = y => h - y * u; stone(g, w, h, RED, 110, 52);
  const band = (x0, y0, x1, y1, t) => { g.strokeStyle = CREAM; g.lineWidth = t; g.strokeRect(X(x0), Y(y1), (x1 - x0) * u, (y1 - y0) * u); };
  band(-4.42, .12, 4.42, 9.4, 7); g.lineWidth = 58; g.strokeStyle = TEAL; g.strokeRect(X(-4.02), Y(8.98), 8.04 * u, 9.6 * u); band(-3.66, -1, 3.66, 8.62, 7);
  for (let y = .3; y < 8.8; y += .56) for (const s of [-4.02, 4.02]) flower(g, X(s), Y(y), 8, 24, 9, GOLD, LAC); for (let x = -3.5; x < 3.6; x += .5) flower(g, X(x), Y(8.98), 8, 24, 9, GOLD, LAC);
  // spandrels beside the arch
  g.fillStyle = LAC; g.fillRect(X(-3.4), Y(5.95), 6.8 * u, 5.95 * u); g.strokeStyle = GOLD; g.lineWidth = 6; g.strokeRect(X(-3.4), Y(5.95), 6.8 * u, 7 * u);
  for (const s of [-1, 1]) { flower(g, X(s * 2.55), Y(5.05), 16, 74, 15, GOLD, CREAM); flower(g, X(s * 2.55), Y(5.05), 8, 42, 14, TEAL, GOLD); for (let y = .7; y < 4.2; y += .72) { flower(g, X(s * 2.82), Y(y), 6, 28, 12, GOLD, TEAL); } }
  // name of the library
  g.fillStyle = LAC; g.fillRect(X(-3.4), Y(8.2), 6.8 * u, 1.85 * u); g.strokeStyle = GOLD; g.lineWidth = 9; g.strokeRect(X(-3.4), Y(8.2), 6.8 * u, 1.85 * u); g.lineWidth = 3; g.strokeRect(X(-3.27), Y(8.07), 6.54 * u, 1.59 * u);
  board(g, w, h);
}); }
const WW = 9.6, WH = 7.6;
function wingFace() { return canvas(1024, 811, (g, w, h) => {
  const u = w / WW; stone(g, w, h, RED, 106, 50); g.fillStyle = CREAM; for (const y of [.62, 3.72, 6.72]) g.fillRect(0, h - y * u - 5, w, 9);
  g.fillStyle = TEAL; g.fillRect(0, h - 4.08 * u, w, .3 * u); g.fillRect(0, h - 7.22 * u, w, .44 * u); for (let x = 20; x < w; x += 42) { flower(g, x, h - 3.93 * u, 6, 14, 6, GOLD, LAC); flower(g, x, h - 7 * u, 8, 20, 7, GOLD, LAC); }
  for (const [y, H] of [[.85, 2.55], [4.3, 2.15]]) for (let i = 0; i < 4; i++) { const x = (1.3 + i * 2.33) * u; if (y > 4 && (i === 1 || i === 2)) continue;
    g.fillStyle = CREAM; g.fillRect(x - .92 * u, h - (y + H + .18) * u, 1.84 * u, (H + .18) * u); g.fillStyle = DEEP; g.fillRect(x - .84 * u, h - (y + H + .1) * u, 1.68 * u, (H + .1) * u);
    archPath(g, x, h - y * u, 1.42 * u, (H - .1) * u); g.fillStyle = '#ffd98c'; g.fill(); g.save(); g.clip(); g.strokeStyle = '#6b2a20'; g.lineWidth = 6; const r = 17; for (let yy = 0, q = 0; yy < H * u + r; yy += r * 1.5, q++) for (let xx = -90 + (q % 2) * r * .866; xx < 90; xx += r * 1.732) { g.beginPath(); for (let k = 0; k < 6; k++) g.lineTo(x + xx + Math.cos(Math.PI / 6 + k * Math.PI / 3) * r, h - y * u - yy + Math.sin(Math.PI / 6 + k * Math.PI / 3) * r); g.closePath(); g.stroke(); } g.restore();
    archPath(g, x, h - y * u, 1.42 * u, (H - .1) * u); g.strokeStyle = GOLD; g.lineWidth = 6; g.stroke(); }
}); }
function leafFace() { return canvas(512, 900, (g, w, h) => {
  g.fillStyle = '#6a3318'; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(${rnd() < .5 ? '30,8,0' : '200,120,60'},.16)`; g.lineWidth = 1 + rnd() * 3; const x = rnd() * w; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 12, h * .3, x - 12, h * .6, x + 5, h); g.stroke(); }
  for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) { const x = 34 + c * 228, y = 34 + r * 212; g.fillStyle = '#4e2210'; g.fillRect(x, y, 216, 196); g.strokeStyle = '#d99f3a'; g.lineWidth = 7; g.strokeRect(x + 8, y + 8, 200, 180); flower(g, x + 108, y + 98, 12, 76, 16, '#d99f3a', '#6a3318'); flower(g, x + 108, y + 98, 8, 40, 13, '#8e4a22', '#ffd77a'); }
  g.fillStyle = '#e3ae48'; for (let y = 20; y < h; y += 53) for (const x of [17, 250, w - 16]) { g.beginPath(); g.arc(x, y, 9, 0, TAU); g.fill(); }
}); }
export function paving() { return canvas(512, 512, (g, w, h) => { stone(g, w, h, '#dbb08a', 128, 128); g.strokeStyle = '#a8553f'; g.lineWidth = 14; g.strokeRect(0, 0, w, h); flower(g, 256, 256, 16, 150, 26, '#a8553f', CREAM); flower(g, 256, 256, 8, 88, 28, CREAM, '#a8553f'); for (const x of [0, w]) for (const y of [0, h]) flower(g, x, y, 8, 74, 22, '#a8553f', CREAM); }); }
export function rangoli() { return canvas(1024, 1024, g => { g.translate(512, 512); for (const [n, r, wd, c, m] of [[24, 500, 62, '#fff6e6', LAC], [24, 455, 52, '#d8324a', GOLD], [16, 385, 66, '#f7a81b', LAC], [16, 330, 52, '#fff6e6', LAC], [12, 270, 62, '#1d7f7a', GOLD], [12, 215, 46, '#ffe08a', LAC], [8, 150, 50, '#c22554', GOLD]]) flower(g, 0, 0, n, r, wd, c, m); g.fillStyle = '#fff6e6'; for (let i = 0; i < 48; i++) { g.beginPath(); g.arc(Math.cos(i * TAU / 48) * 498, Math.sin(i * TAU / 48) * 498, 9, 0, TAU); g.fill(); } }); }

export function dome(mat, gold, r) { const e = new T.Group(); const pts = [[1, 0], [1.05, .06], [1, .12], [1.08, .35], [1.1, .6], [.98, .9], [.72, 1.18], [.42, 1.38], [.16, 1.52], [0, 1.6]].map(v => new T.Vector2(v[0] * r, v[1] * r)); e.add(new T.Mesh(new T.LatheGeometry(pts, 32), mat)); const f = new T.Mesh(new T.LatheGeometry([[.13, 0], [.05, .06], [.1, .16], [.04, .24], [.07, .33], [.02, .42], [0, .62]].map(v => new T.Vector2(v[0] * r, v[1] * r)), 14), gold); f.position.y = 1.55 * r; e.add(f); return e; }

// The national flag: 3:2, saffron, white and green bands, and the navy Ashoka Chakra with 24 spokes.
const tricolour = () => canvas(1536, 1024, (g, w, h) => {
  const b = h / 3; g.fillStyle = '#ff671f'; g.fillRect(0, 0, w, b); g.fillStyle = '#fff'; g.fillRect(0, b, w, b); g.fillStyle = '#046a38'; g.fillRect(0, b * 2, w, b);
  const r = b * .46; g.translate(w / 2, h / 2); g.strokeStyle = g.fillStyle = '#06038d'; g.lineWidth = r * .1; g.beginPath(); g.arc(0, 0, r * .95, 0, TAU); g.stroke(); g.beginPath(); g.arc(0, 0, r * .17, 0, TAU); g.fill();
  for (let i = 0; i < 24; i++) { g.save(); g.rotate(i * TAU / 24); g.beginPath(); g.moveTo(0, 0); g.lineTo(-r * .045, -r * .5); g.lineTo(0, -r * .92); g.lineTo(r * .045, -r * .5); g.fill(); g.rotate(TAU / 48); g.beginPath(); g.arc(0, -r * .88, r * .05, 0, TAU); g.fill(); g.restore(); }
});

export function buildEntrance(scene, beast, art) {
  const all = new T.Group(), lam = o => new T.MeshLambertMaterial(o), put = (geo, m, x, y, z, p = all) => { const q = new T.Mesh(geo, m); q.position.set(x, y, z); p.add(q); return q; }; scene.add(all);
  const red = lam({ color: RED }), deep = lam({ color: DEEP }), cream = lam({ color: CREAM }), gold = lam({ color: '#dba033', emissive: '#4a2c00' }), o = new T.Object3D();
  const box = (m, w, h, d, x, y, z, p) => { const q = put(new T.BoxGeometry(w, h, d), m, x, y, z, p); return q; };
  const floor = (geo, m, x, y, z) => { const q = put(geo, m, x, y, z, scene); q.userData.floor = true; q.userData.court = true; return q; };
  const many = (geo, m, list, p = all) => { const q = new T.InstancedMesh(geo, m, list.length); list.forEach(([x, y, z, s = 1, sy = s, ry = 0], i) => { o.position.set(x, y, z); o.scale.set(s, sy, s); o.rotation.set(0, ry, 0); o.updateMatrix(); q.setMatrixAt(i, o.matrix); }); q.frustumCulled = false; p.add(q); return q; };

  // --- Gateway with its arch ---
  const front = gateFace(), face = tex(front, 1 / FW, 1 / FH); face.offset.x = .5;
  const sh = new T.Shape(); sh.moveTo(-FW / 2, 0); sh.lineTo(-2, 0); sh.lineTo(-2, 3.4); sh.bezierCurveTo(-2, 4.35, -.85, 4.7, 0, 5.45); sh.bezierCurveTo(.85, 4.7, 2, 4.35, 2, 3.4); sh.lineTo(2, 0); sh.lineTo(FW / 2, 0); sh.lineTo(FW / 2, FH); sh.lineTo(-FW / 2, FH); sh.closePath();
  const gate = put(new T.ExtrudeGeometry(sh, { depth: 1.2, bevelEnabled: false, curveSegments: 18 }), [lam({ map: face }), deep], 0, 0, .01, scene); gate.userData.enter = true;
  const line = []; for (const s of [-1, 1]) { const c = new T.CubicBezierCurve3(new T.Vector3(s * 2, 3.4, 1.24), new T.Vector3(s * 2, 4.35, 1.24), new T.Vector3(s * .85, 4.7, 1.24), new T.Vector3(0, 5.45, 1.24)); line.push(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(s * 2, 0, 1.24), new T.Vector3(s * 2, 1.7, 1.24), ...c.getPoints(14)]), 50, .085, 10)); } for (const q of line) put(q, gold, 0, 0, 0);
  // carved screen in the top of the arch, above the doors
  const top = new T.Shape(); top.moveTo(-2, 3.4); top.bezierCurveTo(-2, 4.35, -.85, 4.7, 0, 5.45); top.bezierCurveTo(.85, 4.7, 2, 4.35, 2, 3.4); top.closePath();
  const tym = tex(canvas(512, 256, (g, w, h) => { g.fillStyle = TEAL; g.fillRect(0, 0, w, h); flower(g, 256, 176, 16, 92, 17, GOLD, CREAM); flower(g, 256, 176, 8, 52, 16, LAC, GOLD); for (const s of [-1, 1]) { flower(g, 256 + s * 130, 200, 8, 48, 14, GOLD, LAC); flower(g, 256 + s * 205, 222, 6, 28, 10, GOLD, LAC); } g.fillStyle = GOLD; g.fillRect(0, h - 10, w, 10); }), 1 / 4, 1 / 2.05); tym.offset.set(.5, -3.4 / 2.05);
  put(new T.ShapeGeometry(top), lam({ map: tym }), 0, 0, .95);
  box(gold, 4, .12, .22, 0, 3.42, .95);
  // --- Doors: each leaf turns on its outer edge ---
  const leaf = tex(leafFace()), wood = lam({ color: '#5a2a13' }), doors = [-1, 1].map(s => { const p = new T.Group(); p.position.set(s * 1.96, 0, 1.12); scene.add(p); const d = put(new T.BoxGeometry(1.95, 3.34, .12), [wood, wood, wood, wood, lam({ map: leaf }), lam({ map: leaf })], -s * .985, 1.69, 0, p); d.raycast = () => {}; const k = put(new T.TorusGeometry(.13, .026, 10, 24), gold, -s * 1.78, 1.55, .1, p); k.raycast = () => {}; return p; });
  const tap = put(new T.PlaneGeometry(4, 5), red, 0, 2.5, 1.3, scene); tap.visible = false; tap.userData.enter = true; // click anywhere on the doors to go in
  // --- Wings, eaves and roof line ---
  const wf = wingFace(); for (const s of [-1, 1]) { const m = put(new T.PlaneGeometry(WW, WH), lam({ map: tex(wf) }), s * (FW / 2 + WW / 2), LOW + WH / 2, .5); m.scale.x = s; if (s < 0) { m.scale.x = 1; }
    box(red, WW, WH, .45, s * (FW / 2 + WW / 2), LOW + WH / 2, .26); box(cream, WW + .1, .16, .95, s * (FW / 2 + WW / 2), 6.78, .75); box(deep, WW, .3, .3, s * (FW / 2 + WW / 2), 6.58, .6); }
  box(cream, FW + .5, .2, 1.8, 0, FH + .1, .7); const merl = []; for (let x = -4.4; x <= 4.41; x += .55) merl.push([x, FH + .5, 1.2]); for (const s of [-1, 1]) for (let x = 5; x < 14; x += .55) merl.push([s * x, 7.16, .8]);
  const ms = new T.Shape(); ms.moveTo(-.2, -.3); ms.lineTo(-.2, .05); ms.quadraticCurveTo(-.18, .22, 0, .36); ms.quadraticCurveTo(.18, .22, .2, .05); ms.lineTo(.2, -.3); many(new T.ExtrudeGeometry(ms, { depth: .16, bevelEnabled: false }), red, merl);
  // balconies on the wings
  for (const s of [-1, 1]) { const b = new T.Group(); b.position.set(s * 9.5, 3.7, 1.05); all.add(b); const f = tex(canvas(512, 384, (g, w, h) => { g.fillStyle = CREAM; g.fillRect(0, 0, w, h); for (let i = 0; i < 3; i++) { const x = 92 + i * 164; archPath(g, x, 262, 124, 226); g.fillStyle = '#7a2b22'; g.fill(); archPath(g, x, 262, 100, 200); g.fillStyle = '#ffcf7d'; g.fill(); } g.fillStyle = LAC; g.fillRect(0, 262, w, 122); for (let i = 0; i < 6; i++) flower(g, 44 + i * 85, 323, 8, 38, 12, GOLD, CREAM); g.fillStyle = GOLD; g.fillRect(0, 256, w, 9); g.fillRect(0, 375, w, 9); }));
    put(new T.BoxGeometry(3, 2.25, 1.1), [cream, cream, cream, cream, lam({ map: f }), cream], 0, 1.13, 0, b); box(gold, 3.5, .1, 1.6, 0, 2.28, .1, b); box(red, 3.2, .16, 1.25, 0, -.02, 0, b); for (const x of [-1.1, 0, 1.1]) { const c = put(new T.ConeGeometry(.2, .55, 8), cream, x, -.34, .1, b); c.rotation.x = Math.PI; }
    const d = dome(cream, gold, .72); d.position.set(0, 2.33, 0); d.scale.set(1.5, 1, .8); b.add(d); }
  // corner towers and roof pavilions
  const pav = (x, y, z, k) => { const p = new T.Group(); p.position.set(x, y, z); p.scale.setScalar(k); all.add(p); box(cream, 2, .16, 2, 0, .08, 0, p); const c = new T.CylinderGeometry(.09, .12, 1.3, 10); for (const a of [-.75, .75]) for (const b of [-.75, .75]) put(c, red, a, .8, b, p); box(cream, 2.4, .12, 2.4, 0, 1.5, 0, p); const d = dome(cream, gold, .85); d.position.y = 1.56; p.add(d); };
  for (const s of [-1, 1]) { const t = put(new T.CylinderGeometry(1.25, 1.4, 8.6, 8), red, s * 15, LOW + 4.3, .4); t.rotation.y = Math.PI / 8; for (const y of [2.4, 5.2, 7.55]) { const r = put(new T.CylinderGeometry(1.46, 1.46, .2, 8), cream, s * 15, y, .4); r.rotation.y = Math.PI / 8; } pav(s * 15, 7.7, .4, 1); pav(s * 3.7, FH + .2, .4, .8); }
  // Dome over the gatehouse
  const drum = put(new T.CylinderGeometry(2.5, 2.6, 2.2, 32), cream, 0, 10.2, -3.2); drum.name = 'drum'; put(new T.CylinderGeometry(2.72, 2.72, .2, 32), gold, 0, 11.25, -3.2); const big = dome(cream, gold, 2.55); big.position.set(0, 11.3, -3.2); all.add(big);

  // --- Ground, terrace, steps, path ---
  const land = floor(new T.PlaneGeometry(1200, 1200), lam({ color: '#8d9c58' }), 0, LOW - .03, -8); land.rotation.x = -Math.PI / 2;
  const pv = paving(); const path = floor(new T.PlaneGeometry(7, 21), lam({ map: tex(pv, 2, 6) }), 0, LOW, 17.4); path.rotation.x = -Math.PI / 2;
  floor(new T.BoxGeometry(12, .9, 3.3), [deep, deep, lam({ map: tex(pv, 4, 1.1) }), deep, deep, deep], 0, LOW / 2, 2.85);
  for (let i = 0; i < 5; i++) { const y = -.9 + .18 * (i + 1) - .09, d = 2.5 - i * .5; floor(new T.BoxGeometry(11, .18, .5), i % 2 ? red : cream, 0, y, 7 - .25 - i * .5); box(deep, 11, .18, d - .5 || .01, 0, y, 7 - .5 - (d - .5) / 2 - i * .5 + 0); }
  const rg = put(new T.CircleGeometry(2.3, 48), lam({ map: tex(rangoli()), transparent: true }), 0, LOW + .02, 9.9); rg.rotation.x = -Math.PI / 2;
  for (const s of [-1, 1]) { const g = put(new T.PlaneGeometry(26, 24), lam({ color: '#7d9450' }), s * 16.9, LOW - .015, 19.5); g.rotation.x = -Math.PI / 2; }
  // --- Lotus pools ---
  const water = lam({ color: '#2f8791', emissive: '#0c3a44' }), pads = [], blooms = []; for (const s of [-1, 1]) { box(cream, 4.6, .34, 9.6, s * 7.3, LOW + .12, 16.5); const w = put(new T.PlaneGeometry(4, 9), water, s * 7.3, LOW + .3, 16.5); w.rotation.x = -Math.PI / 2; for (let i = 0; i < 17; i++) { const x = s * 7.3 + (rnd() - .5) * 3.4, z = 16.5 + (rnd() - .5) * 8.2; pads.push([x, LOW + .315, z, .22 + rnd() * .2, 1, rnd() * 6]); if (i % 2) blooms.push([x + .1, LOW + .33, z, .75 + rnd() * .5]); } }
  many(new T.CylinderGeometry(1, 1, .02, 16, 1, false, 0, TAU * .9), lam({ color: '#3f8a4a', side: T.DoubleSide }), pads);
  const petal = new T.SphereGeometry(.16, 8, 6), pl = []; const pk = new T.InstancedMesh(petal, lam({ color: '#f58fb0', emissive: '#4a1424' }), blooms.length * 12); blooms.forEach(([x, y, z, k], b) => { for (let i = 0; i < 12; i++) { const r = i < 7 ? .17 : .08, a = i * TAU / (i < 7 ? 7 : 5); o.position.set(x + Math.cos(a) * r * k, y + (i < 7 ? .08 : .16) * k, z + Math.sin(a) * r * k); o.rotation.set(0, -a, i < 7 ? -.75 : -1.2); o.scale.set(k, k * .3, k * .5); o.updateMatrix(); pk.setMatrixAt(b * 12 + i, o.matrix); } }); pk.frustumCulled = false; all.add(pk);
  // --- Trees ---
  for (const s of [-1, 1]) { const at = (x, z, k = 1) => [s * x, LOW, z, k, x + z];
    plant(all, 'palm', [at(11, 8, .95), at(11.4, 14.5, 1.1), at(11, 22, .95), at(17.5, 7, 1.25), at(24, 12, 1.2)]); plant(all, 'mango', [at(15.5, 11.5, 1.2), at(19.5, 18, 1.35), at(27, 6, 1.5)]); plant(all, 'banana', [at(9.4, 6.4, 1.05), at(12.8, 11.3), at(12.6, 18.4, 1.1)]);
    plant(all, 'rose', [5, 7, 9, 11, 13].map((x, i) => at(x, 2.2 + (i % 2) * .3, 1.2))); plant(all, 'marigold', [12, 14, 16, 18, 20].map(z => at(10.1, z, 1.1))); }
  // --- Elephants, garlands, lamps ---
  for (const s of [-1, 1]) { const e = beast({ ...art, beast: '#c9a58f' }); e.scale.setScalar(1.75); e.position.set(s * 5.1, LOW, 9.4); e.rotation.y = -Math.PI / 2 - s * .5; all.add(e); }
  const b1 = [], b2 = [], str = (a, b, sag, n, z) => { for (let k = 0; k <= n; k++) { const t = k / n; (k % 8 < 4 ? b1 : b2).push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), z]); } }; for (let i = 0; i < 4; i++) str([-3.3 + i * 1.65, 6.15], [-1.65 + i * 1.65, 6.15], .42, 26, 1.34); for (const s of [-1, 1]) { for (let k = 0; k < 42; k++) (k % 8 < 4 ? b1 : b2).push([s * 3.3, 6.1 - k * .1, 1.34]); for (let i = 0; i < 4; i++) str([s * (5 + i * 2.2), 6.42], [s * (7.2 + i * 2.2), 6.42], .4, 30, 1.2); }
  const bead = new T.SphereGeometry(.075, 7, 5); many(bead, lam({ color: '#f28c1b', emissive: '#3a1a00' }), b1); many(bead, lam({ color: '#f9cf3a', emissive: '#3a2600' }), b2);
  const post = new T.LatheGeometry([[.26, 0], [.22, .1], [.07, .18], [.06, .95], [.11, 1.02], [.06, 1.1], [.3, 1.24], [.33, 1.32], [.08, 1.27], [0, 1.27]].map(v => new T.Vector2(...v)), 18), at = []; for (const s of [-1, 1]) for (const z of [12.4, 16.2, 20, 23.8]) at.push([s * 3.9, LOW, z]); for (const s of [-1, 1]) at.push([s * 3.6, 0, 3.6]); many(post, gold, at); many(new T.SphereGeometry(.09, 8, 8), new T.MeshBasicMaterial({ color: '#ffe08a' }), at.map(([x, y, z]) => [x, y + 1.42, z, 1, 1.9]));
  const halo = new T.SpriteMaterial({ map: tex(canvas(128, 128, g => { const r = g.createRadialGradient(64, 64, 2, 64, 64, 64); r.addColorStop(0, 'rgba(255,220,130,.9)'); r.addColorStop(.3, 'rgba(255,190,90,.3)'); r.addColorStop(1, 'rgba(255,180,70,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); })), transparent: true, depthWrite: false, blending: T.AdditiveBlending }); for (const [x, y, z] of at) { const p = new T.Sprite(halo); p.position.set(x, y + 1.45, z); p.scale.setScalar(1.5); all.add(p); }

  
  // --- Flag: flies above everything else on the building ---
  const mast = put(new T.CylinderGeometry(.06, .1, 8.2, 12), cream, 0, 13.8, -.3); put(new T.SphereGeometry(.16, 14, 10), gold, 0, 18, -.3); mast.name = 'mast';
  const cloth = new T.PlaneGeometry(3.45, 2.3, 24, 4), ft = tex(tricolour()); cloth.translate(1.78, 0, 0); put(cloth, lam({ map: ft, side: T.DoubleSide, emissive: '#fff', emissiveMap: ft, emissiveIntensity: .3 }), 0, 16.6, -.3).name = 'flag';
  const wave = t => { const p = cloth.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / 3.5; p.setZ(i, Math.sin(x * 7 - t * 3.4 + p.getY(i) * .35) * .2 * x); } p.needsUpdate = true; cloth.computeVertexNormals(); }; wave(0);
  let open = 0;
  return { wing: wf, all, lamps: at.map(([x, y, z]) => [x, y + 1.42, z]), wave, rename(title, font) { board(front.getContext('2d'), front.width, front.height, title, font); face.needsUpdate = true; }, update(z, near, dt, calm) { all.visible = near; for (const d of doors) d.visible = near; if (!near) return; const want = z < 12.5 ? 1 : 0; open = calm ? want : open + (want - open) * (1 - Math.exp(-dt * 1.7)); doors[0].rotation.y = -open * 1.85; doors[1].rotation.y = open * 1.85; } };
}
