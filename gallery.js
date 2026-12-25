// The 3D museum: halls around a central courtyard. Distances are in metres.
// Each hall is built along its own line, from z = Z[i] at the door to Z[i + 1] at the far wall, inside a group that puts it in its place.
// A visitor's position is kept in the coordinates of the room they are in: a hall (0 and up), or the open ground (OUT, COURT).
import * as T from './lib/three.module.min.js';
import { decorate, beast, ART } from './decor.js';
import { buildEntrance, ground } from './entrance.js';
import { buildSky } from './sky.js';
import { buildCourt, sites, POOL, TREES, PILLARS, DEEP, CW, FRONT, BACK } from './court.js';
import { buildShells, buildView } from './overview.js';

const W = 12, STEP = 6, H = 6, EYE = 1.65;
const LOOK = {
  indus:   { wall: '#c98a5c', dark: '#9c5f38', floor: '#a9744c', trim: '#7d4526', ceil: '#6e4429', fog: '#8a5636', tex: 'brick' },
  kushan:  { wall: '#c4574a', dark: '#8f342c', floor: '#a14a3c', trim: '#f0c9a4', ceil: '#6b241f', fog: '#7d2f28', tex: 'block' },
  cave:    { wall: '#6f6a78', dark: '#46424f', floor: '#56525f', trim: '#a59db0', ceil: '#34313c', fog: '#3e3a47', tex: 'rock' },
  chola:   { wall: '#b99f84', dark: '#7d6650', floor: '#8a735c', trim: '#a3252c', ceil: '#57412f', fog: '#6e553f', tex: 'block' },
  mughal:  { wall: '#f3e8e4', dark: '#dcc3bd', floor: '#efe3df', trim: '#b23a34', ceil: '#123f5c', fog: '#c99a94', tex: 'inlay' },
  colonial:{ wall: '#8fc7c4', dark: '#6aa5a4', floor: '#f2f0ec', trim: '#1d5c4d', ceil: '#e9f1ee', fog: '#7fb3b1', tex: 'plain' },
  bengal:  { wall: '#e3b04b', dark: '#a3492b', floor: '#9c2f25', trim: '#b5532f', ceil: '#5a2a1c', fog: '#a8743a', tex: 'terracotta' },
  north:   { wall: "#c06f52", dark: "#7d3a2b", floor: "#cfa98c", trim: "#f2d9b8", ceil: "#5a2a22", fog: "#8f4a38", tex: "block", base: "kushan" },
  south:   { wall: "#86a08b", dark: "#4c6352", floor: "#93a08d", trim: "#b8442f", ceil: "#35483b", fog: "#5b7060", tex: "block", base: "chola" },
  east:    { wall: "#6c8fa6", dark: "#3a5468", floor: "#7990a1", trim: "#e3b04b", ceil: "#2b3f4f", fog: "#4a687d", tex: "rock", base: "cave" },
  modern:  { wall: '#d9c8b4', dark: '#8c5a4a', floor: '#e6dccb', trim: '#2f5d50', ceil: '#efe6d8', fog: '#b59a84', tex: 'plain', base: 'colonial' },
  poets:   { wall: '#efe4d2', dark: '#6b4a78', floor: '#e9dfe6', trim: '#4a2a5c', ceil: '#2c1c40', fog: '#8d7596', tex: 'inlay', base: 'mughal' },
  stories: { wall: '#e58f4e', dark: '#9c3f22', floor: '#c9774a', trim: '#ffe2ae', ceil: '#6b2a18', fog: '#a5552f', tex: 'block', base: 'kushan' },
  folk:    { wall: '#c65b3c', dark: '#6e2a1c', floor: '#8f3b27', trim: '#fff1d8', ceil: '#54221a', fog: '#8a3d2a', tex: 'terracotta', base: 'bengal' }
};

const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(42);
function canvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; }
function texture(c, rx = 1, ry = 1) { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 4; return t; }
function speckle(g, w, h, n, a) { for (let i = 0; i < n; i++) { g.fillStyle = rnd() < .5 ? `rgba(0,0,0,${a})` : `rgba(255,255,255,${a})`; const r = 1 + rnd() * 3; g.fillRect(rnd() * w, rnd() * h, r, r); } }

// Wall texture: 4 m wide, full height, with the shading painted in.
function wallCanvas(s) { return canvas(512, 768, (g, w, h) => {
  g.fillStyle = s.wall; g.fillRect(0, 0, w, h);
  const rows = { brick: 40, block: 11, rock: 0, inlay: 0, plain: 0, terracotta: 0 }[s.tex];
  if (rows) { const rh = h / rows, cols = s.tex === 'brick' ? 8 : 3, cw = w / cols;
    for (let r = 0; r < rows; r++) for (let c = -1; c < cols; c++) { const x = c * cw + (r % 2) * cw / 2;
      g.fillStyle = rnd() < .5 ? `rgba(0,0,0,${rnd() * .13})` : `rgba(255,255,255,${rnd() * .13})`; g.fillRect(x, r * rh, cw, rh);
      g.strokeStyle = 'rgba(50,20,10,.28)'; g.lineWidth = 2; g.strokeRect(x, r * rh, cw, rh); } }
  if (s.tex === 'rock') for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(${rnd() < .5 ? '0,0,0' : '255,255,255'},.09)`; g.lineWidth = 1 + rnd() * 5; const x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 30 + rnd() * 60, y + rnd() * 26 - 13); g.stroke(); }
  if (s.tex === 'inlay') { g.fillStyle = s.trim; g.fillRect(0, h * .8, w, 6); g.fillRect(0, h * .985, w, 12); g.fillRect(0, h * .12, w, 6);
    for (let i = 0; i < 4; i++) { const x = 64 + i * 128, y = h * .895; g.strokeStyle = '#2f7d5b'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y + 50); g.lineTo(x, y - 6); g.stroke();
      for (const d of [-1, 1]) { g.fillStyle = '#2f7d5b'; g.beginPath(); g.ellipse(x + d * 15, y + 28, 16, 6, d * -.6, 0, 7); g.fill(); }
      for (let k = 0; k < 6; k++) { g.fillStyle = s.trim; g.beginPath(); g.ellipse(x + Math.cos(k * 1.047) * 12, y - 20 + Math.sin(k * 1.047) * 12, 11, 6, k * 1.047, 0, 7); g.fill(); } g.fillStyle = '#e6a63a'; g.beginPath(); g.arc(x, y - 20, 5, 0, 7); g.fill(); } }
  if (s.tex === 'plain') { g.fillStyle = '#f2f6f3'; g.fillRect(0, h * .86, w, h * .14); g.fillStyle = s.trim; g.fillRect(0, h * .85, w, 8); }
  if (s.tex === 'terracotta') { // carved tile bands, after the temples of Bishnupur
    for (const y of [h * .1, h * .83]) for (let i = 0; i < 4; i++) { const x = i * 128; g.fillStyle = s.trim; g.fillRect(x, y, 128, 118); g.strokeStyle = '#7a3019'; g.lineWidth = 6; g.strokeRect(x + 6, y + 6, 116, 106);
      for (let k = 0; k < 8; k++) { g.save(); g.translate(x + 64, y + 59); g.rotate(k * Math.PI / 4); g.fillStyle = k % 2 ? '#d9835a' : '#8a3a20'; g.beginPath(); g.ellipse(0, -26, 10, 20, 0, 0, 7); g.fill(); g.restore(); } g.fillStyle = '#f0c08f'; g.beginPath(); g.arc(x + 64, y + 59, 11, 0, 7); g.fill(); }
  }
  if (s === LOOK.chola || s === LOOK.south) for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#f1e6dc' : s.trim; g.fillRect(i * 64, h * .87, 64, h * .13); }
  speckle(g, w, h, 2600, .05);
  let v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(20,5,10,.5)'); v.addColorStop(.3, 'rgba(20,5,10,0)'); v.addColorStop(.85, 'rgba(20,5,10,0)'); v.addColorStop(1, 'rgba(20,5,10,.35)'); g.fillStyle = v; g.fillRect(0, 0, w, h);
}); }
function floorCanvas(s) { return canvas(512, 512, (g, w, h) => {
  g.fillStyle = s.floor; g.fillRect(0, 0, w, h);
  if (s.tex === 'plain') { g.fillStyle = '#2b3a3a'; g.fillRect(0, 0, 256, 256); g.fillRect(256, 256, 256, 256); }
  else if (s.tex === 'terracotta') { // white alpona patterns on a red floor
    g.strokeStyle = g.fillStyle = 'rgba(255,246,232,.85)'; g.lineWidth = 5; for (const r of [60, 150, 162]) { g.beginPath(); g.arc(256, 256, r, 0, 7); g.stroke(); }
    for (let k = 0; k < 12; k++) { g.save(); g.translate(256, 256); g.rotate(k * Math.PI / 6); g.beginPath(); g.moveTo(0, -62); g.quadraticCurveTo(-34, -104, 0, -146); g.quadraticCurveTo(34, -104, 0, -62); g.stroke(); g.beginPath(); g.arc(0, -178, 6, 0, 7); g.arc(0, -36, 5, 0, 7); g.fill(); g.restore(); }
    for (const [x, y] of [[0, 0], [512, 0], [0, 512], [512, 512]]) for (const r of [26, 52, 64]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); } }
  else if (s.tex === 'inlay') { g.fillStyle = s.trim; for (const [x, y] of [[0, 0], [512, 0], [0, 512], [512, 512], [256, 256]]) { g.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? 62 : 112, a = i * Math.PI / 8; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.fill(); } g.strokeStyle = '#2b5f73'; g.lineWidth = 5; g.strokeRect(0, 0, 512, 512); }
  else { const n = s.tex === 'brick' ? 8 : 2; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = `rgba(${rnd() < .5 ? '0,0,0' : '255,255,255'},${rnd() * .12})`; g.fillRect(i * w / n, j * h / n, w / n, h / n); g.strokeStyle = 'rgba(30,10,5,.3)'; g.lineWidth = 3; g.strokeRect(i * w / n, j * h / n, w / n, h / n); } }
  speckle(g, w, h, 1500, .05);
}); }
function lotus(s) { return canvas(512, 512, g => { g.translate(256, 256);
  for (const [n, r, len, c] of [[16, 150, 92, s.dark], [12, 96, 74, s.trim], [8, 48, 52, s.wall]]) { for (let i = 0; i < n; i++) { g.save(); g.rotate(i * 2 * Math.PI / n); g.fillStyle = c; g.strokeStyle = 'rgba(30,8,5,.55)'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, -r + 30); g.quadraticCurveTo(-len * .5, -r - len * .3, 0, -r - len); g.quadraticCurveTo(len * .5, -r - len * .3, 0, -r + 30); g.fill(); g.stroke(); g.restore(); } }
  g.fillStyle = s.dark; g.beginPath(); g.arc(0, 0, 42, 0, 7); g.fill(); }); }
function jali() { return canvas(384, 640, (g, w, h) => { g.fillStyle = '#ffe6b8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b23a34'; g.lineWidth = 13;
  const r = 48; for (let y = 0; y <= h + r; y += r * 1.5) for (let k = 0, x = (Math.round(y / (r * 1.5)) % 2) * r * .866; x <= w + r; x += r * 1.732, k++) { g.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.stroke(); g.beginPath(); g.arc(x, y, 14, 0, 7); g.stroke(); }
  g.lineWidth = 40; g.strokeRect(0, 0, w, h); }); }
function shutters(s) { return canvas(384, 640, (g, w, h) => { g.fillStyle = '#f5f8f6'; g.fillRect(0, 0, w, h); for (const x of [24, 200]) { g.fillStyle = s.trim; g.fillRect(x, 24, 160, 592); for (let y = 44; y < 590; y += 22) { g.fillStyle = '#134438'; g.fillRect(x + 16, y, 128, 8); g.fillStyle = '#3c8672'; g.fillRect(x + 16, y + 8, 128, 6); } } }); }
function wrapText(g, t, x, y, max, lh) { let line = ''; for (const w of t.split(' ')) { if (g.measureText(line + w).width > max && line) { g.fillText(line.trim(), x, y); y += lh; line = ''; } line += w + ' '; } g.fillText(line.trim(), x, y); return y + lh; }

// Left-hand outline of a doorway, floor to top; mirrored to make the full opening.
function doorPoints(style) {
  const p = [];
  if (style === 'indus') { p.push([1.5, 0], [1.5, 2.3]); for (let i = 1; i <= 5; i++) p.push([1.5 - (i - 1) * .27, 2.3 + i * .3], [1.5 - i * .27, 2.3 + i * .3]); }
  else if (style === 'kushan') { p.push([1.25, 0], [1.25, 1.95]); for (let i = 0; i <= 18; i++) { const a = -.55 + i / 18 * (Math.PI / 2 + .55), r = 1.5 + .3 * Math.exp(-(((a - Math.PI / 2) * 5) ** 2)); p.push([Math.cos(a) * r, 2.75 + Math.sin(a) * r]); } }
  else if (style === 'cave') p.push([1.4, 0], [1.4, 3], [1.15, 3], [1.15, 3.4], [0, 3.4]);
  else if (style === 'chola') p.push([1.45, 0], [1.45, 2.7], [1.2, 2.85], [1.2, 3.1], [.95, 3.25], [.95, 3.6], [0, 3.6]);
  else if (style === 'mughal') { p.push([1.4, 0], [1.4, 2.3]); for (let i = 0; i <= 32; i++) { const t = i / 32, a = t * Math.PI / 2, k = .86 + .14 * Math.abs(Math.sin(t * Math.PI * 4)); p.push([1.4 * Math.cos(a) * k, 2.3 + (1.45 * Math.sin(a) + .35 * t ** 6) * k + (t === 1 ? .25 : 0)]); } p[p.length - 1][0] = 0; }
  else if (style === 'bengal') { p.push([1.4, 0], [1.4, 2.5]); for (let i = 1; i <= 20; i++) { const t = i / 20; p.push([1.4 * (1 - t), 2.5 + .95 * Math.sin(t * Math.PI / 2) + .12 * Math.abs(Math.sin(t * Math.PI * 2.5))]); } }
  else { p.push([1.4, 0], [1.4, 2.4]); for (let i = 1; i <= 16; i++) { const a = i / 16 * Math.PI / 2; p.push([1.4 * Math.cos(a), 2.4 + 1.4 * Math.sin(a)]); } }
  if (Math.abs(p[p.length - 1][0]) < .01) p[p.length - 1][0] = 0;
  const right = p.slice(0, p[p.length - 1][0] === 0 ? -1 : undefined).reverse();
  return [...p.map(([x, y]) => [-x, y]), ...right];
}
const COLUMN = {
  indus: [[.42, 0], [.42, .3], [.32, .32], [.32, 5.3], [.42, 5.4], [.42, 6]],
  kushan: [[.5, 0], [.5, .25], [.44, .3], [.52, .55], [.4, .85], [.28, .95], [.25, 4.5], [.42, 4.75], [.4, 5.1], [.26, 5.25], [.45, 5.35], [.45, 6]],
  cave: [[.48, 0], [.48, 1.7], [.36, 1.8], [.36, 3.9], [.5, 4.2], [.55, 4.5], [.5, 4.8], [.36, 5], [.6, 5.2], [.6, 6]],
  chola: [[.46, 0], [.46, .7], [.32, .75], [.32, 2], [.4, 2.1], [.4, 2.4], [.32, 2.5], [.32, 4.4], [.48, 4.6], [.3, 4.8], [.55, 5.1], [.55, 6]],
  mughal: [[.42, 0], [.42, .25], [.26, .5], [.34, .75], [.24, .95], [.2, 4.3], [.3, 4.6], [.24, 4.8], [.44, 5.2], [.44, 6]],
  colonial: [[.4, 0], [.4, .25], [.33, .35], [.3, .45], [.25, 5.1], [.33, 5.2], [.3, 5.3], [.42, 5.45], [.42, 6]],
  bengal: [[.52, 0], [.52, .5], [.4, .6], [.46, 1], [.36, 1.4], [.42, 2.2], [.36, 3], [.46, 3.4], [.38, 3.8], [.52, 4.4], [.52, 4.8], [.4, 5], [.56, 5.3], [.56, 6]]
};
const SIDES = { bengal: 8, cave: 8, chola: 8, mughal: 12 };

export function createGallery(cv, HALLS, WORKS, cb) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const R = new T.WebGLRenderer({ canvas: cv, antialias: true });
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(62, 1, .08, 145);
  scene.background = new T.Color(LOOK.indus.fog); scene.fog = new T.Fog(LOOK.indus.fog, 20, 62); cam.rotation.order = 'YXZ';
  const sky = new T.HemisphereLight('#fff6ee', '#8a6a62', 2.1), sun = new T.DirectionalLight('#fff', .9); scene.add(sky, sun, sun.target);
  // Low sun behind the visitor's left shoulder, as in the painted sky. The building stands still, so its shadows are drawn once.
  const phone = matchMedia('(pointer: coarse)').matches; sun.target.position.set(6, 0, -42); sun.position.set(-34, 74, 43); sun.castShadow = true; sun.shadow.mapSize.setScalar(phone ? 2048 : 4096); Object.assign(sun.shadow.camera, { left: -88, right: 88, top: 80, bottom: -80, near: 5, far: 270 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .06; sun.shadow.radius = 2.5;
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.shadowMap.autoUpdate = false;
  const INSIDE = [.9, 2.1, new T.Color('#fff'), new T.Color('#fff6ee'), new T.Color('#8a6a62')];
  const light = (to, k) => { sun.intensity += (to[0] - sun.intensity) * k; sky.intensity += (to[1] - sky.intensity) * k; sun.color.lerp(to[2], k); sky.color.lerp(to[3], k); sky.groundColor.lerp(to[4], k); };
  let home = scene; // where add() puts things
  const box = new T.BoxGeometry(1, 1, 1), hits = [], spots = {}; let loaded = 0, asked = 0;
  const lam = o => new T.MeshLambertMaterial(o), flat = o => new T.MeshBasicMaterial(o);
  const add = (geo, mat, x, y, z, ry = 0, rx = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); home.add(m); return m; };
  const block = (mat, w, h, d, x, y, z, ry = 0) => { const m = add(box, mat, x, y, z, ry); m.scale.set(w, h, d); return m; };
  const loader = new T.TextureLoader();
  const glow = texture(canvas(256, 256, g => { const r = g.createRadialGradient(128, 110, 10, 128, 128, 128); r.addColorStop(0, 'rgba(255,244,214,.75)'); r.addColorStop(1, 'rgba(255,244,214,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); }));

  // Text comes from cb.words, so signs can change language. Each sign is redrawn by relabel().
  const W0 = { hall: h => h, work: w => w, court: 'Central court', larger: '(shown much larger than life)', font: '', rtl: false }, words = () => cb.words?.() || W0, signs = [];
  const headFont = px => `${px}px "Rozha One",${words().font}Mukta,Georgia,serif`, textFont = (px, wt = 400) => `${wt} ${px}px ${words().font}Mukta,sans-serif`;
  // Flat sign with text, drawn on a canvas.
  function sign(w, h, draw, x, y, z, ry) { const c = canvas(Math.round(w * 340), Math.round(h * 340), draw); const t = texture(c); t.anisotropy = 8; signs.push(() => { const g = c.getContext('2d'); g.save(); draw(g, c.width, c.height); g.restore(); t.needsUpdate = true; }); const m = add(new T.PlaneGeometry(w, h), flat({ map: t }), x, y, z, ry); return m; }

  function endWall(s, style, z, dir) { // dir: way the decorated face looks along z
    const sh = new T.Shape(); const pts = [[-W / 2, 0], ...doorPoints(style), [W / 2, 0], [W / 2, H], [-W / 2, H]];
    pts.forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y));
    const g = new T.ExtrudeGeometry(sh, { depth: .3, bevelEnabled: false });
    add(g, [lam({ map: s.endTex }), lam({ color: s.dark })], 0, 0, dir > 0 ? z - .3 : z);
    const d = doorPoints(style), im = new T.InstancedMesh(box, lam({ color: s.trim }), d.length - 1), o = new T.Object3D();
    for (let i = 0; i < d.length - 1; i++) { const [x1, y1] = d[i], [x2, y2] = d[i + 1], len = Math.hypot(x2 - x1, y2 - y1); o.position.set((x1 + x2) / 2, (y1 + y2) / 2, z + dir * .04); o.rotation.z = Math.atan2(y2 - y1, x2 - x1); o.scale.set(len + .16, .18, .16); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
    im.frustumCulled = false; home.add(im);
  }

  // Each hall is as long as its artworks need. Z[i] is where hall i starts; the last value is the far end.
  const plan = HALLS.map(h => { const n = WORKS.filter(w => w.hall === h.id).length + 1, left = Math.max(2, Math.ceil(n / 2)); return { left, right: Math.max(1, n - left), len: left * STEP + 2 }; });
  const Z = [0]; plan.forEach(p => Z.push(Z[Z.length - 1] - p.len));
  const queue = HALLS.map(() => []); const shafts = [];
  const SITES = sites(HALLS.length), group = i => { const g = new T.Group(), { x, z, turn } = SITES[i]; g.rotation.y = turn; g.position.set(x - Math.sin(turn) * Z[i], 0, z - Math.cos(turn) * Z[i]); scene.add(g); g.updateMatrixWorld(true); return g; };
  const rooms = HALLS.map((_, i) => group(i)), shells = HALLS.map((_, i) => group(i)), backs = [];

  const SPOT = new T.PlaneGeometry(2, 2); SPOT.rotateX(-Math.PI / 2); const dim = draw => flat({ map: texture(canvas(128, 128, draw)), transparent: true, depthWrite: false });
  const shadeSpot = dim(g => { const r = g.createRadialGradient(64, 64, 18, 64, 64, 64); r.addColorStop(0, 'rgba(25,8,5,.6)'); r.addColorStop(1, 'rgba(25,8,5,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }), shadeEdge = dim(g => { const r = g.createLinearGradient(0, 0, 0, 128); r.addColorStop(0, 'rgba(25,8,5,.5)'); r.addColorStop(1, 'rgba(25,8,5,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  HALLS.forEach((h, i) => {
    home = rooms[i];
    const s = LOOK[h.style], st = s.base || h.style, L = plan[i].len, z0 = Z[i], z1 = Z[i + 1], mid = (z0 + z1) / 2;
    const slot = (side, k) => { const n = side < 0 ? plan[i].left : plan[i].right, gap = (L - 2) / n; return z0 - 1 - gap * (k + .5); };
    const wc = wallCanvas(s), side = lam({ map: texture(wc, L / 4, 1) }); s.endTex = texture(wc, 1 / 4, 1 / H);
    add(new T.PlaneGeometry(L, H), side, -W / 2, H / 2, mid, Math.PI / 2); add(new T.PlaneGeometry(L, H), side, W / 2, H / 2, mid, -Math.PI / 2);
    const floor = add(new T.PlaneGeometry(W, L), lam({ map: texture(floorCanvas(s), W / 2, L / 2) }), 0, 0, mid, 0, -Math.PI / 2); floor.userData.floor = true; hits.push(floor);
    add(new T.PlaneGeometry(W, L), lam({ color: s.ceil }), 0, H, mid, 0, Math.PI / 2);
    for (let z = z0 - 1.4; z > z1 + 1; z -= 2.8) block(lam({ color: s.dark }), W, .28, .34, 0, H - .14, z);
    // The door wall is painted on both sides; the far wall is solid.
    endWall(s, st, z0 - .3, -1); add(new T.PlaneGeometry(W, H), lam({ map: texture(wc, W / 4, 1) }), 0, H / 2, z1);
    home = shells[i]; endWall(s, st, z0 + .02, 1); const back = add(new T.PlaneGeometry(3.6, 4.7), flat({ color: s.fog }), 0, 2.35, z0 - .29); back.userData.visit = i; backs.push(back);
    const name = sign(4.6, .84, (g, w, hh) => { g.fillStyle = '#8e1538'; g.fillRect(0, 0, w, hh); g.strokeStyle = '#f0c766'; g.lineWidth = 9; g.strokeRect(14, 14, w - 28, hh - 28); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = headFont(124); g.fillText(words().hall(h).name, w / 2, hh / 2, w - 80); }, 0, 5.3, z0 + DEEP + .28, 0); name.userData.visit = i;
    home = rooms[i];
    // Columns
    const lathe = new T.LatheGeometry(COLUMN[st].map(([x, y]) => new T.Vector2(x, y)), SIDES[st] || 24), base = ['mughal', 'kushan', 'bengal'].includes(st) ? s.trim : st === 'colonial' ? '#f7faf8' : s.dark, cm = lam({ color: base, flatShading: !!SIDES[st] }); shafts.push({ mat: cm, style: h.style, base });
    for (const sd of [-1, 1]) { const n = sd < 0 ? plan[i].left : plan[i].right; for (let k = 0; k <= n; k++) add(lathe, cm, sd * 5.45, 0, z0 - 1 - (L - 2) / n * k); }
    // Soft shade under the pillars and where the floor meets the walls
    { const pts = []; for (const sd of [-1, 1]) { const n = sd < 0 ? plan[i].left : plan[i].right; for (let k = 0; k <= n; k++) pts.push([sd * 5.45, z0 - 1 - (L - 2) / n * k]); } const q = new T.InstancedMesh(SPOT, shadeSpot, pts.length), o = new T.Object3D(); pts.forEach(([x, z], k) => { o.position.set(x, .012, z); o.updateMatrix(); q.setMatrixAt(k, o.matrix); }); q.frustumCulled = false; q.raycast = () => {}; home.add(q);
      for (const sd of [-1, 1]) add(new T.PlaneGeometry(L, 1.5), shadeEdge, sd * 5.25, .01, mid, sd > 0 ? -Math.PI / 2 : Math.PI / 2, 0).rotation.set(-Math.PI / 2, 0, sd > 0 ? -Math.PI / 2 : Math.PI / 2); const e = add(new T.PlaneGeometry(W, 1.5), shadeEdge, 0, .01, z1 + .75); e.rotation.x = -Math.PI / 2; }
    // Decoration beside the doorways
    const deco = { kushan: lotus, cave: lotus, chola: lotus, mughal: jali, colonial: shutters, bengal: lotus }[st];
    if (deco) { const round = deco === lotus, mt = (round ? lam : flat)({ map: texture(deco(s)), transparent: round }), geo = new T.PlaneGeometry(round ? 2 : 1.5, round ? 2 : 2.5); for (const x of [-3.4, 3.4]) { add(geo, mt, x, 2.4, z1 + .03); add(geo, mt, x, 2.4, z0 - .33, Math.PI); } }
    if (st === 'indus') { const jar = new T.LatheGeometry([[.12, 0], [.36, .3], [.44, .65], [.3, 1], [.18, 1.1], [.26, 1.22]].map(p => new T.Vector2(...p)), 28), jm = lam({ color: '#a5402a', side: T.DoubleSide }), bm = lam({ color: '#2f1a14' }); for (const [x, k] of [[-4, 1], [-3.1, .7], [4, 1], [3.1, .75]]) { add(jar, jm, x, 0, z1 + .95).scale.setScalar(k); const b = add(new T.TorusGeometry(.435, .02, 6, 28), bm, x, .66 * k, z1 + .95, 0, Math.PI / 2); b.scale.setScalar(k); } }
    if (st === 'chola') { const lamp = new T.LatheGeometry([[.24, 0], [.2, .08], [.05, .16], [.05, 1.1], [.09, 1.15], [.05, 1.2], [.24, 1.32], [.26, 1.38], [.03, 1.34], [.03, 1.6], [0, 1.7]].map(p => new T.Vector2(...p)), 24), lm = lam({ color: '#d59a35' }), fl = new T.SphereGeometry(.045, 8, 8), fm = flat({ color: '#ffe08a' }); for (const x of [-2.2, 2.2]) { add(lamp, lm, x, 0, z1 + .9); for (let k = 0; k < 5; k++) { const a = k * 1.2566; add(fl, fm, x + Math.cos(a) * .22, 1.45, z1 + .9 + Math.sin(a) * .22).scale.y = 1.9; } } }
    // Way out, over the door
    sign(3.4, .62, (g, w, hh) => { g.fillStyle = '#8e1538'; g.fillRect(0, 0, w, hh); g.strokeStyle = '#f0c766'; g.lineWidth = 8; g.strokeRect(12, 12, w - 24, hh - 24); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = headFont(92); g.fillText(words().court, w / 2, hh / 2, w - 60); }, 0, 5.12, z0 - .35, Math.PI);
    // Introduction panel
    sign(2.9, 2.5, (g, w, hh) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, hh); g.fillStyle = '#8e1538'; g.fillRect(0, 0, w, 250); g.fillStyle = '#fff'; const v = words(), t = v.hall(h), X = v.rtl ? w - 56 : 56; g.textAlign = v.rtl ? 'right' : 'left'; g.font = headFont(v.font ? 92 : 110); g.fillText(t.name, X, 128, w - 112); g.font = textFont(58, 500); g.fillText(t.dates, X, 212, w - 112); g.fillStyle = '#2a0f1a'; g.font = textFont(v.font ? 48 : 56); wrapText(g, t.intro, X, 340, w - 112, v.font ? 70 : 76); }, -W / 2 + .06, 2.1, slot(-1, 0), Math.PI / 2);
    // Artworks alternate: right wall, then left (after the introduction panel), and so on
    const mine = WORKS.filter(w => w.hall === h.id);
    mine.forEach((w, k) => {
      const sd = k % 2 ? -1 : 1, z = slot(sd, sd > 0 ? k / 2 : (k + 1) / 2), ry = sd > 0 ? -Math.PI / 2 : Math.PI / 2, ah = Math.min(2.5, (w.wide ? 4.9 : 3) * w.h / w.w), aw = ah * w.w / w.h, y = 2.35, x = sd * (W / 2);
      add(new T.PlaneGeometry(aw + 2.6, 5), flat({ map: glow, transparent: true, depthWrite: false }), x - sd * .015, y + .2, z, ry);
      block(lam({ color: '#3a1a14' }), aw + .34, ah + .34, .1, x - sd * .06, y, z, ry); block(lam({ color: '#d9a441' }), aw + .16, ah + .16, .1, x - sd * .075, y, z, ry);
      const mat = flat({ color: '#6b5a55' }), pic = add(new T.PlaneGeometry(aw, ah), mat, x - sd * .135, y, z, ry); pic.userData.work = w.id; hits.push(pic);
      queue[i].push(() => loader.load('img/' + w.id + '.jpg', t => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = R.capabilities.getMaxAnisotropy(); mat.map = t; mat.color.set('#fff'); mat.needsUpdate = true; cb.onLoad(++loaded, asked); }, undefined, () => cb.onLoad(++loaded, asked)));
      const lb = sign(2, .42, (g, cw, ch) => { g.fillStyle = '#fff'; g.fillRect(0, 0, cw, ch); g.fillStyle = '#2a0f1a'; g.textAlign = 'center'; const v = words(), t = v.work(w); g.font = textFont(46, 700); g.fillText(t.title, cw / 2, 62, cw - 40); g.font = textFont(40); g.fillText(t.date + (w.tiny ? ' ' + v.larger : ''), cw / 2, 115, cw - 40); }, x - sd * .03, y - ah / 2 - .5, z, ry); lb.userData.work = w.id; hits.push(lb);
      spots[w.id] = { sd, z, y, aw, ah, yaw: sd > 0 ? -Math.PI / 2 : Math.PI / 2, hall: i };
    });
  });

  home = scene;
  const decor = decorate(rooms, HALLS, LOOK, Z, plan), entrance = buildEntrance(scene, beast, ART.north), court = buildCourt(scene, entrance.wing), tops = buildShells(shells, HALLS, LOOK, Z);
  scene.background = null;
  for (const g of [...shells, ...scene.children.filter(o => !rooms.includes(o))]) g.traverse(o => { if (!o.isMesh || !o.visible || o.userData.enter && !o.material.length) return; const m = o.material; if (m.isMeshBasicMaterial) return; o.receiveShadow = true; o.castShadow = !m.transparent && !o.userData.floor && o.name !== 'flag'; });
  const air = buildSky(scene, [...entrance.lamps, ...court.lamps], tops.lit); let clock = 0; // seconds of the day so far
  R.shadowMap.needsUpdate = true; light(air.light, 1);
  for (const { mat, style, base } of shafts) { mat.map = decor.pillarMap(style, base); mat.color.set('#fff'); }

  // --- Rooms ---
  const OUT = -1, COURT = -3, turnOf = r => r < 0 ? 0 : SITES[r].turn;
  const toWorld = (r, x, z) => { if (r < 0) return [x, z]; const s = SITES[r], c = Math.cos(s.turn), n = Math.sin(s.turn), d = z - Z[r]; return [s.x + x * c + d * n, s.z - x * n + d * c]; };
  const toLocal = (r, X, Y) => { if (r < 0) return [X, Y]; const s = SITES[r], c = Math.cos(s.turn), n = Math.sin(s.turn), a = X - s.x, b = Y - s.z; return [a * c - b * n, a * n + b * c + Z[r]]; };

  // --- Walking ---
  const START = 26, pos = new T.Vector3(0, EYE, START); let room = OUT, eye = EYE, yaw = 0, pitch = .17, path = [], face = null, active = null, hall = null, paused = false, off = [0, 0], speed = 4, jump = 0;
  const keys = new Set(); let hurry = false; // Shift: walk faster
  function enter(r) { if (r === room) return; const [x, z] = toLocal(r, ...toWorld(room, pos.x, pos.z)); yaw += turnOf(room) - turnOf(r); pos.x = x; pos.z = z; room = r; }
  // Pictures load when a visitor comes near their hall, so the library can grow without slowing the start.
  const hang = i => { for (const go of (queue[i] || []).splice(0)) { asked++; go(); } };
  // Ways across the courtyard that go round the pool.
  const [PX0, PX1, PZ0, PZ1] = POOL, wet = (x, z, m = 0) => x > PX0 - m && x < PX1 + m && z > PZ0 - m && z < PZ1 + m, len = l => l.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - l[i][0], p[1] - l[i][1]), 0);
  const clear = (x, z) => wet(x, z, .35) ? [x < 0 ? PX0 - .36 : PX1 + .36, z] : [x, z];
  const dry = (a, b) => { for (let k = 1; k < 40; k++) if (wet(a[0] + (b[0] - a[0]) * k / 40, a[1] + (b[1] - a[1]) * k / 40, .25)) return false; return true; };
  function route(a, b) {
    if (dry(a, b)) return [b]; const c = [[PX0 - .6, PZ0 - .6], [PX1 + .6, PZ0 - .6], [PX0 - .6, PZ1 + .6], [PX1 + .6, PZ1 + .6]], all = c.map(p => [p, b]); for (const p of c) for (const q of c) if (p !== q) all.push([p, q, b]);
    return all.filter(l => [a, ...l].slice(1).every((p, i) => dry([a, ...l][i], p))).sort((l, m) => len([a, ...l]) - len([a, ...m]))[0] || [b];
  }
  // Path steps are [room, x, z].
  function walkTo(r, x, z, f) {
    clearTimeout(jump); cv.style.opacity = 1; path = []; hang(r);
    if (calm.matches) { room = r; pos.x = x; pos.z = z; face = f; if (f) { yaw = f[0]; pitch = f[1]; } return; }
    if (r !== room && r !== COURT && room !== COURT) { // hall to hall, or straight in from outside: fade and arrive at the door
      cv.style.transition = 'opacity .25s'; cv.style.opacity = 0; face = null;
      jump = setTimeout(() => { room = r; pos.set(0, EYE, r >= 0 ? Z[r] - 1 : START); yaw = 0; pitch = r === OUT ? .17 : 0; cv.style.opacity = 1; walkTo(r, x, z, f); }, 260); return; }
    const w = p => [COURT, ...p]; let at = [pos.x, pos.z];
    if (r === room) path = r === COURT ? route(at, [x, z]).map(w) : [[r, x, z]];
    else {
      if (room >= 0) { path.push([room, 0, Z[room] - 1.3], [room, 0, Z[room] + DEEP + 1.3]); at = toWorld(room, 0, Z[room] + DEEP + 1.3); } else if (room === OUT) { path.push([OUT, 0, 2.6], [OUT, 0, FRONT - 1.4]); at = [0, FRONT - 1.4]; }
      if (r >= 0) path.push(...route(at, toWorld(r, 0, Z[r] + DEEP + 1.3)).map(w), [r, 0, Z[r] - 1.3], [r, x, z]); else if (r === OUT) path.push(...route(at, [0, FRONT - 1.4]).map(w), [OUT, 0, 2.6], [OUT, x, z]); else path.push(...route(at, [x, z]).map(w));
    }
    speed = Math.max(3.5, len([toWorld(room, pos.x, pos.z), ...path.map(p => toWorld(...p))]) / 3.6); face = f;
  }
  function offsets() { const p = cb.panel(); if (!p || paused) return [0, 0]; const w = cv.clientWidth, h = cv.clientHeight; return p.width > w * .8 ? [0, (h - p.top) / 2 - 30] : [p.width / 2, 4]; }

  // --- Overview: the building from above ---
  let over = false, model = null;
  const fade = f => { clearTimeout(jump); if (calm.matches) return f(); cv.style.transition = 'opacity .25s'; cv.style.opacity = 0; jump = setTimeout(() => { cv.style.opacity = 1; f(); }, 260); };
  const nameModel = () => model?.label(h => words().hall(h).name, px => textFont(px, 700));
  function makeModel() {
    const zone = (i, w, h, d, x, y, z, p) => { const m = new T.Mesh(box); m.scale.set(w, h, d); m.position.set(x, y, z); p.add(m); return [i, m]; };
    const zones = HALLS.map((h, i) => { const L = Z[i] - Z[i + 1], t = tops[i][0]; return zone(i, W + .6, t + .9, L, 0, t / 2 - .45, Z[i] - L / 2, shells[i]); });
    zones.push(zone(OUT, 31, 11, 8, 0, 4.5, -3, scene), zone(OUT, 12, 1.5, 26, 0, -.4, 14.5, scene), zone(COURT, CW - 1, .6, 79, 0, .2, -47, scene));
    model = buildView(scene, HALLS, tops.map(([y, z], i) => new T.Vector3(0, y, z).applyMatrix4(shells[i].matrixWorld)), zones); nameModel();
  }
  const lookOver = on => { over = on; if (on) light(air.light, 1); model.group.visible = on; entrance.all.visible = true; if (on) { scene.fog.color.copy(air.haze); [scene.fog.near, scene.fog.far] = model.fog(); rooms.forEach((g, i) => { g.visible = false; backs[i].visible = true; }); } };
  function overview() { fade(() => { if (!model) makeModel(); free(); active = null; hall = -2; model.size(cv.clientWidth, cv.clientHeight); model.start(); lookOver(true); cb.onHall(-2); }); }
  // Leave the overview standing at the door of hall i, in the court or outside.
  function land(i) { hop = rise = 0; lookOver(false); hall = null; off = [0, 0]; free(); room = i; pitch = i === OUT ? .17 : 0; yaw = 0; pos.set(0, EYE, i === OUT ? START : i === COURT ? FRONT - 3.4 : Z[i] - 1); scene.fog.near = i < 0 ? 40 : 20; scene.fog.far = i < 0 ? 140 : 62; }
  function goToWork(id) {
    const s = spots[id]; if (!s) return; if (over) land(s.hall); active = id; const w = cv.clientWidth, h = cv.clientHeight, p = cb.panel();
    const vw = p && p.width <= w * .8 ? w - p.width : w, vh = (p && p.width > w * .8 ? p.top : h - 74) - 60, t = Math.tan(cam.fov * Math.PI / 360);
    const d = Math.min(10.4, Math.max((s.ah + .5) / 2 / t * h / vh, (s.aw + .5) / 2 / t * h / vw) * 1.06 + .1);
    walkTo(s.hall, s.sd * (W / 2 - d), s.z, [s.yaw, 0]);
  }
  const free = () => { path = []; face = null; };
  // Where a visitor may stand. Doorways are 2 m wide.
  const door = (x, z) => HALLS.findIndex((_, i) => { const [a, b] = toLocal(i, x, z); return Math.abs(a) <= 1.05 && b < Z[i] + 1 && b > Z[i] - 1; });
  function free2(x, z) {
    if (room >= 0) { const n = decor.statues, on = Math.abs(x) <= 1.05; return Math.abs(x) <= 4.9 && z >= Z[room + 1] + .7 && z <= Z[room] + (on ? 1 : -.75) && !n.some(([a, b]) => Math.hypot(x - a, z - b) < .95 && Math.hypot(x - a, z - b) < Math.hypot(pos.x - a, pos.z - b)); }
    if (z > 1.95) return z <= 27 && Math.abs(x) <= 4.9; if (z > FRONT - .7) return Math.abs(x) <= 1.45;
    return door(x, z) >= 0 || Math.abs(x) <= CW / 2 - .75 && z >= BACK + .75 && !wet(x, z, .3) && !TREES.some(([a, b]) => Math.hypot(x - a, z - b) < .7) && !PILLARS.some(([a, b]) => Math.hypot(x - a, z - b) < .62);
  }
  function tryMove(dx, dz) {
    for (const [a, b] of [[dx, dz], [dx, 0], [0, dz]]) if (free2(pos.x + a, pos.z + b)) { pos.x += a; pos.z += b; break; }
    if (room >= 0) { if (pos.z > Z[room] + .25) enter(COURT); } else { const i = door(pos.x, pos.z); if (i >= 0 && toLocal(i, pos.x, pos.z)[1] < Z[i] - .05) enter(i); }
  }
  // Things that can be clicked or that block the view: whatever is drawn, except glass and glow.
  const solids = () => [scene, ...rooms.filter(g => g.visible), ...shells].flatMap(g => g.children).filter(o => o.isMesh && (o.visible || o.userData.enter) && o.material.visible !== false && !o.material.transparent);

  // Mouse look: the view follows the mouse, no button needed. Up and down follow the pointer's height; near the left and right edges it keeps turning.
  // It rests while a story is open or the visitor is being walked somewhere. Touch screens drag instead.
  let mouse = null, tilt = null; const looking = () => !over && !paused && !cb.panel() && !(face && path.length);
  // After a click the mouse is held in the centre, so the view can turn for ever and the centre dot does the pointing. Escape lets it go.
  const held = () => document.pointerLockElement === cv, still = () => over || paused || !!cb.panel(); let shaken = 0, aimAt = 0, wasHeld = false;
  function hold() { if (held() || still() || !cv.requestPointerLock || !matchMedia('(any-hover: hover) and (any-pointer: fine)').matches) return; try { cv.requestPointerLock()?.catch?.(() => {}); } catch {} } // if the browser refuses, the view still follows the free mouse
  const letGo = () => { if (held()) document.exitPointerLock(); };
  document.addEventListener('pointerlockchange', () => { const on = held(); if (on === wasHeld) return; wasHeld = on; mouse = tilt = drag = null; shaken = 0; cb.onHold?.(on); });
  function heldLook(e) {
    const x = e.movementX, y = e.movementY; if (Math.abs(x) > 300 || Math.abs(y) > 300 || still()) return;
    if (face && path.length) { shaken += Math.abs(x) + Math.abs(y); if (shaken < 60) return; } shaken = 0; face = null; // a small knock does not stop the guided turn towards a door
    yaw -= x * .0023; pitch = Math.max(-1.2, Math.min(1.2, pitch - y * .0023));
  }
  function mouseLook(e) {
    if (e.pointerType !== 'mouse') return false; if (held()) { heldLook(e); return true; } const b = cv.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height, was = mouse; mouse = { x, y, at: performance.now() };
    if (!looking()) return false; if (was && x !== was.x) { yaw -= (x - was.x) * 1.7; face = null; } if (was && y !== was.y) { tilt = Math.max(-.75, Math.min(.75, (.5 - y) * 1.7)); face = null; } return true;
  }
  function mouseTurn(dt, ease) {
    if (held()) { if (still()) return letGo(); if (performance.now() - aimAt > 120) { aimAt = performance.now(); const h = pick(null), u = h?.object.userData; cb.onAim?.(!!u && !!(u.work || u.enter || Math.max(rooms.indexOf(h.object.parent), shells.indexOf(h.object.parent)) >= 0 && u.visit >= 0)); } return; }
    if (!looking()) { tilt = null; return; } if (tilt !== null) { pitch += (tilt - pitch) * (calm.matches ? 1 : Math.min(1, ease * 2)); if (Math.abs(tilt - pitch) < .001) tilt = null; }
    if (!mouse || calm.matches || performance.now() - mouse.at > 4000) return; const edge = Math.max(0, Math.abs(mouse.x - .5) - .26) / .24; if (edge) { yaw -= Math.sign(mouse.x - .5) * edge * edge * 1.6 * dt; face = null; }
  }
  for (const k of ['pointerleave', 'pointercancel']) cv.addEventListener(k, () => { mouse = null; }); addEventListener('blur', () => { mouse = null; });

  let drag = null; const ray = new T.Raycaster(), m = new T.Vector2();
  const pick = e => { const b = cv.getBoundingClientRect(); if (held()) m.set(0, 0); else m.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1); ray.setFromCamera(m, over ? model.cam : cam); if (over) return ray.intersectObjects(model.targets, false)[0]; return ray.intersectObjects(solids(), false)[0]; };
  cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, far: false }; if (!held()) cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => {
    const led = mouseLook(e);
    if (held()) return; if (!drag) { if (e.pointerType === 'mouse') { const h = pick(e); cv.style.cursor = h && (over || h.object.userData.work || h.object.userData.visit >= 0) ? 'pointer' : 'grab'; } return; }
    if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 6) drag.far = true;
    if (drag.far && over) { model.turn(e.clientX - drag.x, e.clientY - drag.y); cv.style.cursor = 'grabbing'; } else if (drag.far && !led) { const k = 1.6 / cv.clientHeight; yaw += (e.clientX - drag.x) * k; pitch = Math.max(-1.1, Math.min(1.1, pitch + (e.clientY - drag.y) * k)); face = null; cv.style.cursor = 'grabbing'; cb.onMove(); }
    drag.x = e.clientX; drag.y = e.clientY;
  });
  cv.addEventListener('pointerup', e => { const d = drag; drag = null; cv.style.cursor = 'grab'; if (!d || d.far) return; const h = pick(e); if (e.pointerType === 'mouse' && !h?.object.userData.work) hold(); if (!h) return; const u = h.object.userData; if (over) return cb.onVisit(u.go); cb.onMove();
    const far = Math.max(rooms.indexOf(h.object.parent), shells.indexOf(h.object.parent)); // any part of another hall leads into it
    if (u.work) cb.onWork(u.work); else if (far >= 0 && far !== room) cb.onVisit(far); else if (u.enter) cb.onVisit(COURT); else if (u.court) { const x = h.point.x, z = h.point.z; if (z > -1) walkTo(OUT, Math.max(-3.4, Math.min(3.4, x)), Math.max(2.6, Math.min(26, z)), null); else walkTo(COURT, ...clear(x, Math.max(BACK + 1.2, Math.min(FRONT - 1.2, z))), null); }
    else if (u.floor) { const n = rooms.indexOf(h.object.parent), [x, z] = toLocal(n, h.point.x, h.point.z); walkTo(n, Math.max(-4.6, Math.min(4.6, x)), Math.max(Z[n + 1] + 1, Math.min(Z[n] - 1, z)), n === room ? null : [0, .02]); } });
  cv.addEventListener('pointercancel', () => { drag = null; });
  // Two fingers move the overview closer or further away.
  const touch = new Map(), gap = () => { const [a, b] = [...touch.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
  cv.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') touch.set(e.pointerId, [e.clientX, e.clientY]); if (over && touch.size === 2) drag = null; });
  cv.addEventListener('pointermove', e => { if (!touch.has(e.pointerId)) return; const two = over && touch.size === 2, g = two && gap(); touch.set(e.pointerId, [e.clientX, e.clientY]); if (two) model.zoom((g - gap()) * 4); });
  for (const k of ['pointerup', 'pointercancel']) cv.addEventListener(k, e => touch.delete(e.pointerId));
  cv.addEventListener('wheel', e => { if (over) { model.zoom(e.deltaY); e.preventDefault(); } }, { passive: false });
  const WALK = ['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'];
  addEventListener('keydown', e => { const k = e.key.toLowerCase(); hurry = e.shiftKey; if (paused || e.ctrlKey || e.metaKey || e.altKey || !WALK.includes(k) || e.target.closest?.('input,select,#story')) return; keys.add(k); free(); cb.onMove(); e.preventDefault(); });
  addEventListener('keyup', e => { hurry = e.shiftKey; keys.delete(e.key.toLowerCase()); }); addEventListener('blur', () => { keys.clear(); hurry = false; });

  // Space: a small jump. A focused button keeps its own space bar, unless the mouse is held in the view.
  let hop = 0, rise = 0; const hopKey = e => e.key === ' ' && !still() && !e.ctrlKey && !e.metaKey && !e.altKey && (held() || !e.target.closest?.('button,a,input,select,#story'));
  addEventListener('keydown', e => { if (!hopKey(e)) return; e.preventDefault(); if (e.repeat || hop > 0 || rise > 0) return; rise = 4.4; if (active) free(); cb.onMove(); });
  addEventListener('keyup', e => { if (hopKey(e)) e.preventDefault(); });

  function size() { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; R.setPixelRatio(sharp); R.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 74 : 62; cam.updateProjectionMatrix(); model?.size(w, h); if (active && cb.panel()) goToWork(active); }
  const ro = new ResizeObserver(size); ro.observe(cv);
  const fogTo = new T.Color(), turn = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
  // On slower machines, draw fewer pixels first, then do without shadows.
  let slow = 0, seenFrames = 0, sharp = Math.min(devicePixelRatio, 2);
  const ease2 = ms => { if (ms > 250) return; slow += ms; if (++seenFrames < 90) return; const avg = slow / seenFrames; slow = seenFrames = 0; if (avg < 34) return; if (sharp > 1) { sharp = Math.max(1, sharp * .7); size(); } else if (sun.castShadow) { sun.castShadow = false; } else if (sharp > .7) { sharp = .7; size(); } };
  let last = performance.now();
  function frame(now) {
    const real = Math.max(0, Math.min(1, (now - last) / 1000)), dt = Math.min(.05, real); last = now; if (paused) letGo(); if (paused || !cv.clientWidth) return; if (now > 6000) ease2(real * 1000); if ((over || room < 0) && !calm.matches) { entrance.wave(now / 1000); court.water(now / 1000); }
    if (held() && still()) letGo(); if (!calm.matches) clock += real;
    if (over) { const k = c => keys.has(c) ? 1 : 0; if (keys.size) model.turn((k('arrowleft') - k('arrowright')) * 220 * dt, (k('arrowup') - k('arrowdown')) * 160 * dt); air.update(clock, model.cam); light(air.light, 1); scene.fog.color.copy(air.haze); R.render(scene, model.cam); return; }
    const ease = 1 - Math.exp(-real * 5);
    if (path.length) { let go = speed * real; while (path.length && go > 0) { const [r, x, z] = path[0]; if (r !== room && (r >= 0 || room >= 0)) enter(r); const dx = x - pos.x, dz = z - pos.z, d = Math.hypot(dx, dz); if (d <= go) { pos.x = x; pos.z = z; go -= d; path.shift(); } else { pos.x += dx / d * go; pos.z += dz / d * go; go = 0; if (face && path.length > 1) { yaw = turn(yaw, Math.atan2(-dx, -dz), ease * .8); pitch += (0 - pitch) * ease; } } } }
    if (room < 0) room = pos.z > -3.5 ? OUT : COURT;
    if (face && path.length <= 1) { yaw = turn(yaw, face[0], ease); pitch += (face[1] - pitch) * ease; }
    if (keys.size) { const on = (...k) => k.some(x => keys.has(x)) ? 1 : 0, f = on('arrowup', 'w') - on('arrowdown', 's'), st = on('d') - on('a'), v = (hurry ? 5.4 : 3.6) * dt; yaw += (on('arrowleft') - on('arrowright')) * 1.7 * dt; tryMove((-Math.sin(yaw) * f + Math.cos(yaw) * st) * v, (-Math.cos(yaw) * f - Math.sin(yaw) * st) * v); }
    mouseTurn(dt, ease);
    const o = offsets(), oe = calm.matches ? 1 : ease; off[0] += (o[0] - off[0]) * oe; off[1] += (o[1] - off[1]) * oe;
    const w = cv.clientWidth, h = cv.clientHeight; if (Math.abs(off[0]) + Math.abs(off[1]) > .5) cam.setViewOffset(w, h, off[0], off[1], w, h); else if (cam.view) cam.clearViewOffset();
    eye += ((active && face ? spots[active].y - .05 : EYE) - eye) * oe; // rise to picture height so it is seen straight on
    if (rise || hop) { hop += rise * dt; rise -= 11.5 * dt; if (hop <= 0) hop = rise = 0; }
    const [wx, wz] = toWorld(room, pos.x, pos.z); cam.position.set(wx, hop + eye + (room < 0 ? ground(pos.z) : 0), wz); cam.rotation.set(pitch, yaw + turnOf(room), 0);
    // Draw the inside of the hall you are in, and of any hall whose door is close.
    rooms.forEach((g, i) => { const s = SITES[i], see = i === room || (room < 0 && Math.hypot(s.x - wx, s.z - wz) < 23); g.visible = see; backs[i].visible = !see; if (see) hang(i); });
    entrance.update(room < 0 ? pos.z : 0, room < 0 || room === 6 || room === 7, real, calm.matches); if (room !== hall) { hall = room; cb.onHall(room); }
    air.update(clock, cam); light(room < 0 ? air.light : INSIDE, calm.matches ? 1 : ease * .6);
    room < 0 ? fogTo.copy(air.haze) : fogTo.set(LOOK[HALLS[room].style].fog); scene.fog.color.lerp(fogTo, ease * .5); scene.fog.near += ((room < 0 ? 40 : 20) - scene.fog.near) * ease * .5; scene.fog.far += ((room < 0 ? 140 : 62) - scene.fog.far) * ease * .5;
    R.render(scene, cam);
  }
  const go = i => { if (over) { fade(() => { land(i); if (i >= 0) go(i); }); return; } if (i === OUT) walkTo(OUT, 0, START, [0, .17]); else if (i === COURT) { walkTo(COURT, 0, FRONT - 3.4, [0, .06]); speed = Math.min(speed, 7.5); } else walkTo(i, 1.2, Z[i] - 1.4, [-.12, .02]); };
  scene.fog.color.copy(air.haze);
  hang(0); size(); R.setAnimationLoop(frame);
  const relabel = () => { for (const f of signs) f(); entrance.rename(cb.words?.().title, headFont(78)); nameModel(); };
  return { goToWork, hold, relabel, hall: () => hall, release: () => { active = null; }, pause: p => { paused = p; keys.clear(); }, goToHall: go, overview };
}
