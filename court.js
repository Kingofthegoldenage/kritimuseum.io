// The central courtyard: open to the sky, with every hall opening off it. Halls run clockwise in time order from the left of the gate.
import * as T from './lib/three.module.min.js';
import { plant } from './trees.js';
import { canvas, tex, stone, flower, paving, rangoli, dome } from './entrance.js';

export const CW = 30, FRONT = -7, BACK = -87; // the yard spans x -15..15 and z -7..-87
export const POOL = [-5.3, 5.3, -56.3, -37.7];
// Where each hall's door stands and which way the hall runs.
export function sites(n) { const out = []; for (let i = 0; i < n; i++) out.push(i < 6 ? { x: -CW / 2, z: -14.5 - 13 * i, turn: Math.PI / 2 } : i < 8 ? { x: i === 6 ? -7 : 7, z: BACK, turn: 0 } : { x: CW / 2, z: -79.5 + 13 * (i - 8), turn: -Math.PI / 2 }); return out; }
export const TREES = [-21, -34, -47, -60, -73].flatMap(z => [[-8.9, z], [8.9, z]]);
// The walkway round the court: pillars stand on these lines, with the middle arch of each three in front of a door.
export const DEEP = 2.6; const SIDE = CW / 2 - DEEP, END = BACK + DEEP, BAY = 13 / 3;
const zs = [FRONT - .2]; for (let i = 1; i < 18; i++) zs.push(-8 - BAY * i); zs.push(END); const xs = [-SIDE, -28 / 3, -14 / 3, 0, 14 / 3, 28 / 3, SIDE];
export const PILLARS = [...zs.slice(1).flatMap(z => [[-SIDE, z], [SIDE, z]]), ...xs.slice(1, -1).map(x => [x, END])];

export function buildCourt(scene, wingFace) {
  const g = new T.Group(); scene.add(g);
  const lam = o => new T.MeshLambertMaterial(o), red = lam({ color: '#b4573f' }), deep = lam({ color: '#7f3427' }), cream = lam({ color: '#f6e3c4' }), gold = lam({ color: '#dba033', emissive: '#4a2c00' });
  const put = (geo, m, x, y, z, p = g) => { const q = new T.Mesh(geo, m); q.position.set(x, y, z); p.add(q); return q; }, box = (m, w, h, d, x, y, z, p) => put(new T.BoxGeometry(w, h, d), m, x, y, z, p);
  const flatOn = (geo, m, x, y, z, p) => { const q = put(geo, m, x, y, z, p); q.rotation.x = -Math.PI / 2; return q; }, floor = q => { q.userData.floor = q.userData.court = true; return q; };
  const o = new T.Object3D(), many = (geo, m, list) => { const q = new T.InstancedMesh(geo, m, list.length); list.forEach(([x, y, z, s = 1, sy = s, ry = 0], i) => { o.position.set(x, y, z); o.scale.set(s, sy, s); o.rotation.set(0, ry, 0); o.updateMatrix(); q.setMatrixAt(i, o.matrix); }); q.frustumCulled = false; g.add(q); return q; };
  let seed = 23; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

  // Gatehouse: the block behind the palace front, with a passage through it
  const st = tex(canvas(512, 512, (c, w, h) => stone(c, w, h, '#b4573f', 128, 64)), 2, 2), wall = lam({ map: st }), pv = paving();
  for (const s of [-1, 1]) { box(wall, 2.7, 9.6, 7, s * 3.35, 4.8, -3.5, scene); box(red, 9.6, 7.6, 7, s * 9.5, 2.9, -3.49); const f = put(new T.PlaneGeometry(9.6, 7.6), lam({ map: tex(wingFace) }), s * 9.5, 2.9, FRONT - .02); f.rotation.y = Math.PI; box(cream, 9.8, .16, .9, s * 9.5, 6.76, FRONT - .3); box(cream, .12, 3.5, 6.9, s * 2.02, 1.75, -3.5); }
  box(wall, 4, 6.1, 7, 0, 6.55, -3.5, scene); box(cream, 9.8, .2, 7.6, 0, 9.68, -3.4);
  floor(flatOn(new T.PlaneGeometry(4, 8.4), lam({ map: tex(pv, 1.4, 3) }), 0, .005, -2.85, scene));
  // Painted panel over the passage, seen on the way out
  const panel = put(new T.PlaneGeometry(8.4, 4.4), lam({ map: tex(canvas(1008, 528, (c, w, h) => { c.fillStyle = '#8e1538'; c.fillRect(0, 0, w, h); c.strokeStyle = '#f0c25a'; c.lineWidth = 10; c.strokeRect(18, 18, w - 36, h - 36); flower(c, w / 2, h / 2, 16, 170, 34, '#f0c25a', '#f6e3c4'); flower(c, w / 2, h / 2, 8, 100, 32, '#14606a', '#f0c25a'); for (const s of [-1, 1]) { flower(c, w / 2 + s * 330, h / 2, 12, 110, 26, '#f0c25a', '#14606a'); flower(c, w / 2 + s * 330, h / 2, 8, 58, 20, '#c22554', '#f0c25a'); } })) }), 0, 6.6, FRONT - .03); panel.rotation.y = Math.PI;
  for (const s of [-1, 1]) box(gold, .16, 3.6, .16, s * 2.05, 1.8, FRONT - .06); box(gold, 4.26, .16, .16, 0, 3.6, FRONT - .06);

  // Arched walkway: a pierced stone wall on pillars, painted band, sloping eave, hanging lamps and garlands
  function arcades() {
    const stoneM = lam({ map: tex(canvas(512, 512, (c, w, h) => stone(c, w, h, '#e6c49c', 170, 85)), .4, .4) }), band = tex(canvas(1024, 96, (c, w, h) => { c.fillStyle = '#14606a'; c.fillRect(0, 0, w, h); c.fillStyle = '#f0c25a'; c.fillRect(0, 0, w, 6); c.fillRect(0, h - 6, w, 6); for (let i = 0; i < 8; i++) { flower(c, 64 + i * 128, h / 2, 10, 36, 11, '#f0c25a', '#8e1538'); flower(c, i * 128, h / 2, 6, 18, 8, '#f6e3c4', '#8e1538'); } flower(c, 1024, h / 2, 6, 18, 8, '#f6e3c4', '#8e1538'); }));
    const run = (list, place) => { const e = [...list].sort((a, b) => a - b), a0 = e[0], a1 = e[e.length - 1], sh = new T.Shape(), P = .26, h = new T.Group(); place(h); g.add(h);
      sh.moveTo(a0 - P, 0); for (let i = 0; i < e.length - 1; i++) { const l = e[i] + P, r = e[i + 1] - P, m = (l + r) / 2, w = (r - l) / 2, rise = Math.min(1.55, w * .85); sh.lineTo(l, 0); sh.lineTo(l, 3.15); for (let k = 0; k <= 48; k++) { const t = k / 48, a = Math.PI * (1 - t), q = 1 - .1 * (1 - Math.abs(Math.sin(t * Math.PI * 7))) * Math.sin(Math.PI * t) ** .3; sh.lineTo(m + Math.cos(a) * w * q, 3.15 + (Math.sin(a) * rise + .28 * Math.max(0, 1 - Math.abs(t - .5) * 9)) * q); } sh.lineTo(r, 3.15); sh.lineTo(r, 0); } sh.lineTo(a1 + P, 0); sh.lineTo(a1 + P, 6.1); sh.lineTo(a0 - P, 6.1); sh.closePath();
      const q = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: .46, bevelEnabled: false, curveSegments: 4 }), stoneM); q.position.z = -.23; h.add(q); q.userData.block = true;
      const L = a1 - a0 + .5, b = band.clone(); b.repeat.set(L / 5, 1); const bm = new T.Mesh(new T.PlaneGeometry(L, .46), lam({ map: b })); bm.position.set((a0 + a1) / 2, 5.8, .24); h.add(bm);
      const eave = new T.Mesh(new T.BoxGeometry(L, .09, 1.15), red); eave.position.set((a0 + a1) / 2, 6.1, .68); eave.rotation.x = .3; h.add(eave); const roof = new T.Mesh(new T.BoxGeometry(L, .2, DEEP + .5), cream); roof.position.set((a0 + a1) / 2, 6.26, -DEEP / 2 + .1); h.add(roof); };
    run(zs.map(z => -z), h => { h.position.set(-SIDE, 0, 0); h.rotation.y = Math.PI / 2; }); run(zs, h => { h.position.set(SIDE, 0, 0); h.rotation.y = -Math.PI / 2; }); run(xs, h => { h.position.set(0, 0, END); });
    const cols = [], lamps = [], beads = []; for (const [x, z] of PILLARS) { const f = z === END ? [0, .3] : [x < 0 ? .3 : -.3, 0]; cols.push([x + f[0], 0, z + f[1]]); }
    many(new T.LatheGeometry([[.27, 0], [.27, .22], [.2, .3], [.23, .42], [.15, .55], [.14, 2.5], [.2, 2.62], [.15, 2.72], [.27, 2.98], [.29, 3.15], [0, 3.15]].map(v => new T.Vector2(...v)), 18), lam({ color: '#c9704f' }), cols);
    const hang = (ax, az, bx, bz) => { for (let k = 0; k <= 22; k++) { const t = k / 22; beads.push([ax + (bx - ax) * t, 5.42 - .5 * 4 * t * (1 - t), az + (bz - az) * t]); } lamps.push([(ax + bx) / 2, 4.35, (az + bz) / 2]); };
    for (const s of [-1, 1]) for (let i = 1; i < zs.length - 1; i++) hang(s * (SIDE - .3), zs[i], s * (SIDE - .3), zs[i + 1]); for (let i = 0; i < xs.length - 1; i++) hang(xs[i], END + .3, xs[i + 1], END + .3);
    const bd = many(new T.SphereGeometry(.07, 6, 5), lam({ color: '#fff', emissive: '#2a1200' }), beads), c = new T.Color(); beads.forEach((_, i) => bd.setColorAt(i, c.set(i % 6 < 3 ? '#f28c1b' : '#f9cf3a')));
    const inn = lamps.map(([x, y, z]) => z > END + .4 ? [x + Math.sign(x) * 1.5, 4.5, z] : [x, 4.5, z - 1.5]); many(new T.LatheGeometry([[0, -.3], [.05, -.2], [.12, -.16], [.3, -.02], [.32, .05], [.08, .04], [.05, .2], [.015, .3], [.015, 1.65]].map(v => new T.Vector2(...v)), 14), gold, inn); many(new T.SphereGeometry(.07, 8, 6), new T.MeshBasicMaterial({ color: '#ffe08a' }), inn.map(([x, y, z]) => [x, y + .13, z, 1, 1.8]));
  }
  // Walls between the halls, with a cornice and battlements
  for (const s of [-1, 1]) { for (const z of [-7.5, -21, -34, -47, -60, -73, -86.5]) { box(red, .7, 7.3, 1.02, s * 15.2, 2.75, z, scene); box(cream, .2, 6.1, .5, s * 14.8, 3, z); } }
  for (const x of [-14, 0, 14]) { box(red, 2.04, 7.3, .7, x, 2.75, BACK - .2, scene); box(cream, 1.1, 6.1, .2, x, 3, BACK + .2); } arcades();
  const ms = new T.Shape(); ms.moveTo(-.22, 0); ms.lineTo(-.22, .32); ms.quadraticCurveTo(-.2, .5, 0, .66); ms.quadraticCurveTo(.2, .5, .22, .32); ms.lineTo(.22, 0); const merl = [];
  for (let z = -7.6; z > END; z -= .62) for (const s of [-1, 1]) merl.push([s * (SIDE + .05), 6.42, z, 1, 1, Math.PI / 2]); for (let x = -SIDE; x < SIDE + .1; x += .62) merl.push([x, 6.42, END - .1]); many(new T.ExtrudeGeometry(ms, { depth: .14, bevelEnabled: false }), red, merl);
  for (const s of [-1, 1]) { const p = new T.Group(); p.position.set(s * 13.6, 6.4, BACK + 1.4); g.add(p); box(cream, 2, .16, 2, 0, .08, 0, p); for (const a of [-.75, .75]) for (const b of [-.75, .75]) put(new T.CylinderGeometry(.09, .12, 1.3, 10), red, a, .8, b, p); box(cream, 2.4, .12, 2.4, 0, 1.5, 0, p); const d = dome(cream, gold, .85); d.position.y = 1.56; p.add(d); }

  // Floor, lawns and paths
  floor(flatOn(new T.PlaneGeometry(CW, 80), lam({ map: tex(pv, 9, 24) }), 0, 0, -47, scene));
  const lawn = lam({ color: '#6f9a4c' }); for (const s of [-1, 1]) for (const z of [-29.5, -64.5]) { box(cream, 4.3, .16, 27.4, s * 8.9, .04, z); flatOn(new T.PlaneGeometry(3.9, 27), lawn, s * 8.9, .13, z); }
  const rg = flatOn(new T.CircleGeometry(2.1, 56), lam({ map: tex(rangoli()), transparent: true }), 0, .02, -16.5); rg.renderOrder = 1; for (const z of [-30, -64, -78]) { const c = rg.clone(); c.position.z = z; g.add(c); }
  plant(g, 'banyan', TREES.filter(t => t[1] === -47).map(([x, z]) => [x, .1, z, .92, x])); plant(g, 'palm', TREES.filter(t => t[1] !== -47).map(([x, z]) => [x, .1, z, 1.05, z + x]));
  const bed = (k, off) => TREES.flatMap(([x, z], i) => [-1, 1].map(s => [x + s * (off % 2 ? 1.2 : .5), .12, z + s * (1.6 + off * .75), .9 + (i % 3) * .12, i + s])); plant(g, 'banana', bed(0, 1).filter((_, i) => i % 2)); plant(g, 'rose', [...bed(0, 0), ...bed(0, 3)]); plant(g, 'marigold', [...bed(0, 2), ...bed(0, 4)]);

  // Lotus pool with a fountain
  box(cream, 9.6, .5, 17.6, 0, .2, -47); box(red, 9.8, .12, 17.8, 0, .06, -47); flatOn(new T.PlaneGeometry(8.6, 16.6), lam({ color: '#2f8791', emissive: '#0c3a44' }), 0, .46, -47);
  const pads = [], bloom = []; for (let i = 0; i < 34; i++) { const x = (rnd() - .5) * 7.8, z = -47 + (rnd() - .5) * 15.6; if (Math.hypot(x, z + 47) < 2.6) continue; pads.push([x, .48, z, .22 + rnd() * .22, 1, rnd() * 6]); if (i % 2) for (let k = 0; k < 12; k++) bloom.push([x, .5, z, k]); }
  many(new T.CylinderGeometry(1, 1, .02, 16, 1, false, 0, 5.65), lam({ color: '#3f8a4a', side: T.DoubleSide }), pads);
  const pk = new T.InstancedMesh(new T.SphereGeometry(.16, 8, 6), lam({ color: '#f58fb0', emissive: '#4a1424' }), bloom.length); bloom.forEach(([x, y, z, i], n) => { const r = i < 7 ? .17 : .08, a = i * 6.283 / (i < 7 ? 7 : 5); o.position.set(x + Math.cos(a) * r, y + (i < 7 ? .08 : .16), z + Math.sin(a) * r); o.rotation.set(0, -a, i < 7 ? -.75 : -1.2); o.scale.set(1, .3, .5); o.updateMatrix(); pk.setMatrixAt(n, o.matrix); }); pk.frustumCulled = false; g.add(pk);
  const bowl = put(new T.LatheGeometry([[1.7, 0], [1.6, .3], [.35, .45], [.28, 1.1], [1.25, 1.35], [1.35, 1.5], [1.2, 1.46], [.2, 1.4], [.16, 1.9], [.62, 2.02], [.68, 2.12], [.1, 2.08], [.06, 2.4], [0, 2.4]].map(v => new T.Vector2(...v)), 32), cream, 0, .4, -47); bowl.name = 'fountain';
  const N = 90, drops = new T.InstancedMesh(new T.SphereGeometry(.05, 6, 5), new T.MeshBasicMaterial({ color: '#e8fbff', transparent: true, opacity: .8 }), N); drops.frustumCulled = false; g.add(drops);
  const water = t => { for (let i = 0; i < N; i++) { const f = (t * .75 + i / N * 7) % 1, a = i * 2.4, r = f * 1.5; o.position.set(Math.cos(a) * r, 2.75 + f * 2.6 - f * f * 4.7, -47 + Math.sin(a) * r); o.rotation.set(0, 0, 0); o.scale.setScalar(1 + f * .5); o.updateMatrix(); drops.setMatrixAt(i, o.matrix); } drops.instanceMatrix.needsUpdate = true; }; water(0);

  // Brass lamps and benches
  const lampAt = []; for (const s of [-1, 1]) for (const z of [-11, -23, -35, -47, -59, -71, -83]) lampAt.push([s * 6.1, 0, z]);
  many(new T.LatheGeometry([[.26, 0], [.22, .1], [.07, .18], [.06, .95], [.11, 1.02], [.06, 1.1], [.3, 1.24], [.33, 1.32], [.08, 1.27], [0, 1.27]].map(v => new T.Vector2(...v)), 18), gold, lampAt); many(new T.SphereGeometry(.09, 8, 8), new T.MeshBasicMaterial({ color: '#ffe08a' }), lampAt.map(([x, y, z]) => [x, 1.42, z, 1, 1.9]));
  return { water, lamps: lampAt.map(([x, , z]) => [x, 1.42, z]) };
}
