// The outside of the halls (walls and roofs, one style per hall) and the overview that looks at the building from above.
import * as T from './lib/three.module.min.js';
import { plant } from './trees.js';
import { dome } from './entrance.js';

const W = 12, LOW = -.9, TOP = 6.25, FOV = 35;
const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
const paint = c => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t; };

// Outside wall: 4 m of it, with one tall window.
const wall = s => canvas(256, 422, (g, w, h) => {
  g.fillStyle = s.wall; g.fillRect(0, 0, w, h); g.fillStyle = s.dark; g.fillRect(0, h - 50, w, 50); g.fillRect(0, 0, w, 26); g.fillStyle = s.trim; g.fillRect(0, 26, w, 12); g.fillRect(0, h - 60, w, 10);
  const arch = (r, y0, y1) => { g.beginPath(); g.moveTo(128 - r, y1); g.lineTo(128 - r, y0 + r); g.quadraticCurveTo(128 - r, y0 + r * .3, 128, y0 - r * .25); g.quadraticCurveTo(128 + r, y0 + r * .3, 128 + r, y0 + r); g.lineTo(128 + r, y1); g.closePath(); g.fill(); };
  g.fillStyle = s.trim; arch(66, 96, 340); g.fillStyle = s.dark; arch(54, 112, 340); g.fillStyle = '#ffd88a'; arch(42, 128, 330); g.fillStyle = s.dark; g.fillRect(124, 110, 8, 220); g.fillRect(86, 220, 84, 8);
  g.fillStyle = s.trim; for (const x of [10, 246]) { g.fillRect(x - 10, 38, 20, h - 98); }
});

// The same wall in black, with only the window panes bright: these glow at night.
const panes = canvas(256, 422, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(86, 330); g.lineTo(86, 170); g.quadraticCurveTo(86, 141, 128, 117); g.quadraticCurveTo(170, 141, 170, 170); g.lineTo(170, 330); g.fill(); g.fillStyle = '#000'; g.fillRect(124, 110, 8, 220); g.fillRect(86, 220, 84, 8); });
export const SKIP = new T.MeshBasicMaterial({ visible: false });
// shells: one group per hall, in the same place as the hall itself.
export function buildShells(shells, HALLS, LOOK, Z) {
  const lam = o => new T.MeshLambertMaterial(o), gold = lam({ color: '#dba033', emissive: '#4a2c00' });
  const put = (geo, m, x, y, z, p) => { const q = new T.Mesh(geo, m); q.position.set(x, y, z); p.add(q); return q; };
  const box = (m, w, h, d, x, y, z, p) => put(new T.BoxGeometry(w, h, d), m, x, y, z, p);
  const red = lam({ color: '#b4573f' }), cream = lam({ color: '#f6e3c4' }), tops = [], lathe = (pts, m, n = 32) => new T.Mesh(new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), n), m);
  const roofs = {
    indus(p, L, m, t) { box(m, 8, 1, L * .7, 0, .5, 0, p); box(t, 5.6, 1, L * .5, 0, 1.5, 0, p); box(m, 3.4, 1, L * .32, 0, 2.5, 0, p); box(t, 1.6, .9, L * .16, 0, 3.4, 0, p); return 4; },
    kushan(p, L, m, t) { const r = Math.min(4.6, L * .42); put(new T.CylinderGeometry(r * 1.12, r * 1.16, .8, 40), t, 0, .4, 0, p); put(new T.SphereGeometry(r, 36, 18, 0, 7, 0, Math.PI / 2), cream, 0, .8, 0, p).scale.y = .86; box(t, r * .4, r * .22, r * .4, 0, r * .86 + 1, 0, p); for (let i = 0; i < 3; i++) put(new T.CylinderGeometry(r * (.26 - i * .07), r * (.28 - i * .07), .14, 20), gold, 0, r * .86 + 1.6 + i * .5, 0, p); put(new T.CylinderGeometry(.07, .07, 2.2, 8), gold, 0, r * .86 + 2, 0, p); return r + 3.2; },
    cave(p, L, m, t) { const g = put(new T.CylinderGeometry(4.6, 4.6, L * .86, 32, 1, false, -Math.PI / 2, Math.PI), m, 0, 0, 0, p); g.rotation.x = -Math.PI / 2; g.rotation.y = 0; for (let k = -2; k <= 2; k++) { const r = put(new T.TorusGeometry(4.65, .16, 8, 32, Math.PI), t, 0, 0, k * L * .2, p); r.renderOrder = 0; } return 5; },
    chola(p, L, m, t) { const w = Math.min(8, L * .8); for (let i = 0; i < 6; i++) { const k = w * (1 - i * .14); box(i % 2 ? t : m, k, 1.15, k, 0, .57 + i * 1.15, 0, p); for (const a of [-1, 1]) for (const b of [-1, 1]) { const d = dome(m, gold, .32); d.position.set(a * k * .42, 1.1 + i * 1.15, b * k * .42); p.add(d); } } const d = dome(m, gold, 1.25); d.position.y = 6.9; p.add(d); return 10; },
    mughal(p, L) { const r = Math.min(3.3, L * .28); put(new T.CylinderGeometry(r * .98, r, 1.6, 36), cream, 0, .8, 0, p); const d = dome(cream, gold, r); d.position.y = 1.6; p.add(d); for (const a of [-4.3, 4.3]) for (const b of [-1, 1]) { const e = dome(cream, gold, .95); e.position.set(a, 1.7, b * L * .36); p.add(e); put(new T.CylinderGeometry(.75, .8, 1.7, 8), red, a, .85, b * L * .36, p); } return r * 2.2 + 2.4; },
    colonial(p, L, m, t) { const s = new T.Shape(); s.moveTo(-6.2, 0); s.lineTo(0, 3); s.lineTo(6.2, 0); s.closePath(); put(new T.ExtrudeGeometry(s, { depth: L * .94, bevelEnabled: false }), [cream, t], 0, 0, -L * .47, p); put(new T.CylinderGeometry(1, 1.1, 2.2, 8), cream, 0, 3.4, 0, p); put(new T.ConeGeometry(1.4, 1.5, 8), t, 0, 5.2, 0, p); return 6; },
    bengal(p, L, m, t) { const s = new T.Shape(); s.moveTo(-6.3, -.2); s.quadraticCurveTo(-3, 3.2, 0, 3.7); s.quadraticCurveTo(3, 3.2, 6.3, -.2); s.quadraticCurveTo(0, 1.6, -6.3, -.2); const n = Math.max(1, Math.round(L / 8)); for (let i = 0; i < n; i++) put(new T.ExtrudeGeometry(s, { depth: L / n * .86, bevelEnabled: false, curveSegments: 16 }), [t, t], 0, .1, -L / 2 + L / n * (i + .07), p); for (const b of [-1, 0, 1]) { const e = lathe([[.22, 0], [.1, .25], [.18, .5], [0, 1.1]], gold, 12); e.position.set(0, 3.7, b * L * .3); p.add(e); } return 5; },
    north(p, L, m, t) { const tower = (r, h, z) => { const e = lathe([[r, 0], [r * 1.02, h * .12], [r * .95, h * .4], [r * .74, h * .68], [r * .42, h * .92], [r * .36, h]], m, 8); e.rotation.y = Math.PI / 8; e.position.z = z; p.add(e); for (let i = 1; i < 5; i++) { const q = put(new T.CylinderGeometry(r * (1.03 - i * i * .025), r * (1.05 - i * i * .025), .16, 8), t, 0, h * i * .17, z, p); q.rotation.y = Math.PI / 8; } put(new T.TorusGeometry(r * .3, r * .16, 10, 24), t, 0, h + r * .1, z, p).rotation.x = Math.PI / 2; const f = lathe([[.3, 0], [.12, .3], [.26, .7], [.08, 1], [0, 1.8]], gold, 12); f.position.set(0, h + r * .2, z); p.add(f); }; tower(3.4, 7.6, -L * .16); tower(2.1, 4.4, L * .28); return 10.5; },
    south(p, L, m, t) { const g = z => { for (let i = 0; i < 6; i++) box(i % 2 ? t : m, 8.4 - i * .95, 1.05, 4.4 - i * .5, 0, .52 + i * 1.05, z, p); const v = put(new T.CylinderGeometry(.95, .95, 3.4, 20), gold, 0, 6.6, z, p); v.rotation.z = Math.PI / 2; for (let k = -1; k <= 1; k++) { const f = lathe([[.2, 0], [.08, .2], [0, .9]], gold, 10); f.position.set(k * 1.1, 7.4, z); p.add(f); } }; g(-L * .3); g(L * .3); const d = dome(m, gold, 1.8); d.position.y = .1; p.add(d); return 9; },
    east(p, L, m, t) { for (const [z, r] of [[-L * .28, 2.7], [L * .02, 3.4], [L * .32, 2.4]]) { const e = lathe([[1, 0], [1.05, .3], [.98, .7], [.78, 1.1], [.45, 1.4], [.12, 1.55], [0, 1.56]].map(([a, b]) => [a * r, b * r]), m, 16); e.material = m; e.position.z = z; p.add(e); for (const y of [.25, .75, 1.15]) put(new T.TorusGeometry(r * { .25: 1.05, .75: .97, 1.15: .75 }[y], .1, 8, 32), t, 0, y * r, z, p).rotation.x = Math.PI / 2; const f = lathe([[.24, 0], [.1, .3], [.2, .6], [0, 1.5]], gold, 12); f.position.set(0, r * 1.55, z); p.add(f); } return 8; }
  };
  HALLS.forEach((h, i) => {
    const s = LOOK[h.style], L = Z[i] - Z[i + 1], z0 = Z[i], mid = z0 - L / 2, g = shells[i], side = paint(wall(s)); side.repeat.set(Math.round(L / 4), 1); const end = side.clone(); end.repeat.set(3, 1);
    const lit = r => { const t = paint(panes); t.repeat.set(r, 1); return { emissive: '#ffb347', emissiveMap: t, emissiveIntensity: 0 }; }, a = lam({ map: side, ...lit(Math.round(L / 4)) }), b = lam({ map: end, ...lit(3) }), top = lam({ color: s.dark }); (tops.lit ||= []).push(a, b); const m = lam({ color: s.wall, flatShading: ['north', 'east'].includes(h.style) }), t = lam({ color: s.trim });
    // Seen only from outside; the side facing the courtyard is the hall's own painted front.
    put(new T.BoxGeometry(W + .12, TOP - LOW, L - .1), [a, a, top, SKIP, SKIP, b], 0, (TOP + LOW) / 2, mid - .1, g);
    for (const x of [-6.15, 6.15]) box(t, .4, .35, L, x, TOP, mid, g); box(t, W + .6, .35, .5, 0, TOP, z0 - L, g); box(t, W + .6, .4, .7, 0, TOP, z0 - .05, g);
    const l = Math.min(L - 5, 16), z = z0 - 2.4 - l / 2, p = new T.Group(); p.position.set(0, TOP, z); g.add(p); const tall = (roofs[h.style] || roofs[s.base])(p, l, m, t); tops.push([TOP + tall, z]);
    // Longer halls get a row of small domes behind the main roof.
    for (let q = z - l / 2 - 3.6; q > Z[i + 1] + 2; q -= 6) for (const x of [-3, 3]) { const d = dome((s.base || h.style) === 'mughal' ? cream : m, gold, 1.15); d.position.set(x, TOP + .5, q); g.add(d); put(new T.CylinderGeometry(1.15, 1.25, .5, 24), t, x, TOP + .25, q, g); }
  });
  return tops;
}

// spots: where each hall's label hangs, in the world. zones: [hall, box] to click.
export function buildView(scene, HALLS, spots, zones) {
  const cam = new T.PerspectiveCamera(FOV, 1, 4, 1500), targets = [], labels = [], group = new T.Group(); scene.add(group);
  for (const [i, m] of zones) { m.visible = false; m.userData.go = i; targets.push(m); m.updateMatrixWorld(true); }
  HALLS.forEach((h, i) => { const sp = new T.Sprite(new T.SpriteMaterial({ sizeAttenuation: false, depthTest: false, transparent: true, fog: false })); sp.position.copy(spots[i]); sp.center.set(.5, 0); sp.renderOrder = 5; sp.userData.go = i; group.add(sp); labels.push(sp); targets.push(sp); });
  // Trees around the building
  const far = [], palms = []; let n = 11; const rnd = () => (n = n * 16807 % 2147483647) / 2147483647;
  const inside = (x, z) => { const v = new T.Vector3(x, 0, z), b = new T.Box3(); return targets.some(m => m.isMesh && b.setFromObject(m).expandByScalar(3).containsPoint(v)); };
  for (let i = 0; i < 270; i++) { const X = -66 + rnd() * 144, Q = 30 - rnd() * 168; if (inside(X, Q) || (Math.abs(X) < 17 && Q > -92)) continue; (rnd() < .3 ? palms : far).push([X, LOW, Q, 1.1 + rnd() * .7, rnd() * 6]); }
  plant(group, 'far', far); plant(group, 'palm', palms);

  // --- Camera: circles the building ---
  let az = 0, el = 0, near = 1, base = 100, tall = false, vw = 1, vh = 1; const aim = new T.Vector3(6, 0, -42);
  const place = () => { const d = base * near; cam.position.set(aim.x + Math.sin(az) * Math.cos(el) * d, aim.y + Math.sin(el) * d, aim.z + Math.cos(az) * Math.cos(el) * d); cam.lookAt(aim); spread(); };
  // Keeps labels from covering each other or slipping under the header: each takes the nearest free height.
  const v = new T.Vector3(), spread = () => { cam.updateMatrixWorld(); const px = tall ? 23 : 30, used = []; for (const s of labels) { const im = s.material.map?.image; if (!im) continue; v.copy(s.position).project(cam); const w = px * im.width / im.height, x = (v.x + 1) / 2 * vw - w * s.center.x, y = (1 - v.y) / 2 * vh - px; let d = 0; const free = t => t > 84 && used.every(b => x > b[0] + b[2] + 3 || x + w + 3 < b[0] || Math.abs(t - b[1]) >= px + 3); for (let k = 0; k < 120; k++) { d = (k % 2 ? -1 : 1) * Math.ceil(k / 2) * 4; if (free(y + d)) break; } used.push([x, y + d, w]); s.center.y = d / px; } };
  function sizeLabels() { for (const s of labels) { const px = tall ? 23 : 30, k = px * 2 * Math.tan(FOV * Math.PI / 360) / vh, im = s.material.map?.image; if (im) s.scale.set(k * im.width / im.height, k, 1); } }
  return {
    cam, targets, group, fog: () => [base * 1.5, base * 4],
    size(w, h) { vw = w; vh = h; tall = w < h; cam.aspect = w / h; cam.updateProjectionMatrix(); const t = Math.tan(FOV * Math.PI / 360); base = tall ? 66 / (t * cam.aspect) : Math.max(66 / (t * cam.aspect), 52 / t); sizeLabels(); place(); },
    start() { near = 1; if (tall) { az = 0; el = .95; } else { az = .42; el = .66; } place(); },
    turn(dx, dy) { az -= dx * .006; el = Math.max(.12, Math.min(1.35, el + dy * .005)); place(); },
    zoom(d) { near = Math.max(.35, Math.min(1.25, near * Math.exp(d * .001))); place(); },
    label(name, font) { labels.forEach((s, i) => { const text = name(HALLS[i]), f = font(40); const c = canvas(8, 8, () => {}), g = c.getContext('2d'); g.font = f; c.width = Math.ceil(g.measureText(text).width) + 48; c.height = 76; g.font = f; g.fillStyle = '#8e1538'; g.fillRect(0, 0, c.width, 76); g.strokeStyle = '#f0c766'; g.lineWidth = 4; g.strokeRect(2, 2, c.width - 4, 72); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, c.width / 2, 40); s.material.map?.dispose(); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; s.material.map = t; s.material.needsUpdate = true; }); sizeLabels(); spread(); }
  };
}
