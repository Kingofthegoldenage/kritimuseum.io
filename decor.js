// Ornament for the halls: painted ceilings, friezes, carpets, garlands, lamps and stone elephants.
import * as T from './lib/three.module.min.js';

// a: main colour, b: second colour, g: gold or light line, frieze: which motif runs along the wall,
// f1/f2: garland flowers, carpet: false where the floor already has its own pattern.
export const ART = {
  indus:    { a: '#7a2f1d', b: '#1f5a63', g: '#f0c27a', frieze: 'circles', f1: '#f28c1b', f2: '#f7c531' },
  kushan:   { a: '#7c1f2c', b: '#1d5f62', g: '#f5cf8e', frieze: 'elephants', f1: '#f28c1b', f2: '#fff1cf', beast: '#d9a18c' },
  cave:     { a: '#3b2a5c', b: '#8a3558', g: '#e8c078', frieze: 'lotus', f1: '#f7c531', f2: '#f4e9ff' },
  chola:    { a: '#7f1d22', b: '#1c5b4a', g: '#f2bd4b', frieze: 'elephants', f1: '#f28c1b', f2: '#f7c531' },
  mughal:   { a: '#0f4d63', b: '#a62f36', g: '#f0c766', frieze: 'lotus', f1: '#d8324a', f2: '#fff4e2' },
  colonial: { a: '#175a52', b: '#a83a3f', g: '#f3d486', frieze: 'peacocks', f1: '#f28c1b', f2: '#fff4e2' },
  bengal:   { a: '#8e2a1c', b: '#1d6a63', g: '#fbe3ae', frieze: 'peacocks', f1: '#f7a81b', f2: '#fff4e2', carpet: false },
  north:    { a: '#8c1f3a', b: '#17626a', g: '#f6cd7c', frieze: 'elephants', f1: '#f28c1b', f2: '#f7c531', beast: '#e0b295' },
  south:    { a: '#83202a', b: '#14594a', g: '#f3c04e', frieze: 'lotus', f1: '#f28c1b', f2: '#fff4e2', beast: '#8b9b8d' },
  east:     { a: '#173f66', b: '#93313f', g: '#f3c65c', frieze: 'peacocks', f1: '#f7a81b', f2: '#fff4e2' },
  modern:   { a: '#2f5d50', b: '#9a3b3b', g: '#f1d79a', frieze: 'peacocks', f1: '#f28c1b', f2: '#fff4e2' },
  poets:    { a: '#4a2a5c', b: '#14606a', g: '#f0c766', frieze: 'lotus', f1: '#d8324a', f2: '#fff4e2' },
  stories:  { a: '#a3281f', b: '#17626a', g: '#ffd98a', frieze: 'elephants', f1: '#f28c1b', f2: '#f7c531', beast: '#e6a072' },
  folk:     { a: '#7a1f1a', b: '#1d6a63', g: '#fff1d8', frieze: 'peacocks', f1: '#f7a81b', f2: '#fff4e2', carpet: false }
};

const TAU = Math.PI * 2;
function canvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; }
function tex(c, rx = 1, ry = 1) { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; }
function dot(g, x, y, r, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
function ring(g, x, y, r, c, w) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); }
function petals(g, x, y, n, r0, r1, wide, fill, line) {
  for (let i = 0; i < n; i++) { g.save(); g.translate(x, y); g.rotate(i * TAU / n); g.beginPath(); g.moveTo(0, -r0); g.quadraticCurveTo(-wide, -(r0 + r1) / 2, 0, -r1); g.quadraticCurveTo(wide, -(r0 + r1) / 2, 0, -r0);
    g.fillStyle = fill; g.fill(); if (line) { g.strokeStyle = line; g.lineWidth = 3; g.stroke(); } g.restore(); }
}
function mandala(g, x, y, r, p) {
  dot(g, x, y, r, p.b); ring(g, x, y, r, p.g, r * .035); for (let i = 0; i < 32; i++) dot(g, x + Math.cos(i * TAU / 32) * r * .92, y + Math.sin(i * TAU / 32) * r * .92, r * .025, p.g);
  petals(g, x, y, 16, r * .5, r * .86, r * .15, p.a, p.g); ring(g, x, y, r * .5, p.g, r * .03);
  petals(g, x, y, 8, r * .12, r * .47, r * .17, p.g, p.a); dot(g, x, y, r * .15, p.a); dot(g, x, y, r * .07, p.g);
}

function ceiling(p) { return canvas(768, 540, (g, w, h) => {
  g.fillStyle = p.a; g.fillRect(0, 0, w, h); g.strokeStyle = p.g; g.lineWidth = 7; g.strokeRect(20, 44, w - 40, h - 88); g.lineWidth = 2; g.strokeRect(34, 58, w - 68, h - 116);
  mandala(g, w / 2, h / 2, 188, p);
  for (const [x, y] of [[92, 116], [w - 92, 116], [92, h - 116], [w - 92, h - 116]]) { petals(g, x, y, 8, 6, 46, 16, p.g); dot(g, x, y, 10, p.b); }
}); }
function carpet(p) { return canvas(512, 768, (g, w, h) => { // 2.8 m across, 4.2 m along
  g.fillStyle = p.a; g.fillRect(0, 0, w, h); g.fillStyle = p.b; g.fillRect(0, 0, 84, h); g.fillRect(w - 84, 0, 84, h);
  g.fillStyle = p.g; for (const x of [0, 78, w - 84, w - 10]) g.fillRect(x, 0, 7, h);
  for (let i = 0; i < 8; i++) for (const x of [43, w - 43]) { petals(g, x, 48 + i * 96, 6, 4, 27, 10, p.g); dot(g, x, 48 + i * 96, 7, p.a); dot(g, x, i * 96, 6, p.g); }
  mandala(g, w / 2, h / 2, 158, p);
  for (const y of [0, h]) { petals(g, w / 2, y, 12, 14, 92, 20, p.g); petals(g, w / 2, y, 12, 14, 58, 14, p.b); dot(g, w / 2, y, 16, p.g); }
  for (const y of [118, h - 118]) for (const x of [116, w - 116]) petals(g, x, y, 5, 4, 30, 11, p.g);
}); }

function elephant(g, x, y, k, p) { // facing right, standing on y
  g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = p.g;
  g.beginPath(); g.ellipse(0, -62, 46, 32, 0, 0, TAU); g.fill();
  for (const l of [-36, -16, 10, 28]) g.fillRect(l, -44, 15, 44);
  g.beginPath(); g.arc(52, -80, 24, 0, TAU); g.fill();
  g.strokeStyle = p.g; g.lineCap = 'round'; g.lineWidth = 13; g.beginPath(); g.moveTo(70, -78); g.quadraticCurveTo(88, -48, 80, -20); g.quadraticCurveTo(82, -8, 94, -16); g.stroke();
  g.lineWidth = 5; g.beginPath(); g.moveTo(-44, -70); g.quadraticCurveTo(-58, -52, -54, -30); g.stroke();
  g.fillStyle = p.b; g.beginPath(); g.moveTo(-26, -92); g.quadraticCurveTo(0, -104, 26, -92); g.lineTo(22, -44); g.lineTo(-22, -44); g.fill();
  g.strokeStyle = p.a; g.lineWidth = 4; g.strokeRect(-17, -84, 34, 34); petals(g, 0, -67, 6, 2, 13, 5, p.g);
  g.fillStyle = p.a; g.beginPath(); g.ellipse(40, -78, 11, 18, .3, 0, TAU); g.fill(); dot(g, 60, -86, 3.5, p.a);
  g.fillStyle = p.b; g.fillRect(-20, -124, 40, 6); g.fillRect(-15, -120, 4, 24); g.fillRect(11, -120, 4, 24); g.beginPath(); g.moveTo(-24, -122); g.quadraticCurveTo(0, -152, 24, -122); g.fill();
  g.restore();
}
function peacock(g, x, y, d, p) { // d: 1 faces right, -1 left
  g.save(); g.translate(x, y); g.scale(d, 1);
  for (let i = 0; i < 9; i++) { const a = Math.PI + .1 + i * .19, r = 92, ex = Math.cos(a) * r, ey = Math.sin(a) * r * .95 - 40; g.strokeStyle = p.g; g.lineWidth = 4; g.beginPath(); g.moveTo(-8, -40); g.lineTo(ex, ey); g.stroke(); dot(g, ex, ey, 13, p.g); dot(g, ex, ey, 8, p.b); dot(g, ex, ey, 3.5, p.g); }
  g.fillStyle = p.g; g.beginPath(); g.ellipse(4, -40, 28, 19, -.35, 0, TAU); g.fill(); g.strokeStyle = p.g; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(22, -48); g.quadraticCurveTo(44, -66, 34, -96); g.stroke(); dot(g, 36, -100, 10, p.g);
  g.beginPath(); g.moveTo(44, -105); g.lineTo(60, -98); g.lineTo(44, -95); g.fill(); g.lineWidth = 3; for (const c of [-8, 0, 8]) { g.beginPath(); g.moveTo(35, -108); g.lineTo(35 + c, -124); g.stroke(); dot(g, 35 + c, -126, 3, p.g); }
  dot(g, 38, -102, 2.6, p.a); g.lineWidth = 4; for (const c of [0, 12]) { g.beginPath(); g.moveTo(c, -26); g.lineTo(c, 0); g.stroke(); } g.restore();
}
function frieze(p) { return canvas(1024, 192, (g, w, h) => { // 4.8 m along, 0.9 m high
  g.fillStyle = p.a; g.fillRect(0, 0, w, h); g.fillStyle = p.b; g.fillRect(0, 0, w, 20); g.fillRect(0, h - 20, w, 20); g.fillStyle = p.g; g.fillRect(0, 20, w, 4); g.fillRect(0, h - 24, w, 4);
  for (let x = 16; x < w; x += 32) { dot(g, x, 10, 5, p.g); dot(g, x, h - 10, 5, p.g); }
  if (p.frieze === 'elephants') for (let i = 0; i < 4; i++) { elephant(g, 104 + i * 256, h - 26, .93, p); petals(g, 238 + i * 256, 60, 8, 3, 20, 8, p.g); }
  else if (p.frieze === 'peacocks') for (let i = 0; i < 2; i++) { const o = i * 512; peacock(g, 128 + o, h - 28, 1, p); peacock(g, 384 + o, h - 28, -1, p); petals(g, 256 + o, 98, 10, 8, 50, 15, p.g); dot(g, 256 + o, 98, 12, p.b); petals(g, (512 + o) % w, 98, 8, 6, 26, 9, p.g); if (!i) petals(g, 0, 98, 8, 6, 26, 9, p.g); }
  else if (p.frieze === 'circles') { for (let x = 0; x <= w + 64; x += 64) for (const y of [32, 96, 160]) { g.save(); g.beginPath(); g.rect(0, 26, w, h - 52); g.clip(); ring(g, x, y, 64, p.g, 5); g.restore(); } for (let x = 32; x < w; x += 64) for (const y of [64, 128]) dot(g, x, y, 6, p.b); }
  else { g.strokeStyle = p.g; g.lineWidth = 6; g.beginPath(); for (let x = 0; x <= w; x += 4) g.lineTo(x, 96 + Math.sin(x / 256 * TAU) * 38); g.stroke();
    for (let i = 0; i < 8; i++) { const x = 64 + i * 128, y = i % 2 ? 80 : 112; petals(g, x, y, 10, 7, 44, 14, p.g, p.a); petals(g, x, y, 10, 5, 25, 9, p.b); dot(g, x, y, 9, p.g); } }
}); }
function pillar(p, base) { return canvas(256, 1024, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  const band = (y, t, c) => { g.fillStyle = c; g.fillRect(0, y, w, t); g.fillStyle = p.g; g.fillRect(0, y - 6, w, 7); g.fillRect(0, y + t - 1, w, 7); for (let i = 0; i < 4; i++) { petals(g, 32 + i * 64, y + t / 2, 8, 3, Math.min(26, t * .42), 8, p.g); } };
  band(70, 62, p.a); band(262, 44, p.b); band(720, 44, p.b); band(880, 70, p.a);
}); }

// rooms: one group per hall. Everything is added to its hall's group.
export function decorate(rooms, HALLS, LOOK, Z, plan) {
  const statues = []; let grp = rooms[0]; const quiet = m => { m.raycast = () => {}; grp.add(m); return m; }, o = new T.Object3D();
  const brass = new T.MeshLambertMaterial({ color: '#d99a2b', emissive: '#4a2a00' }), flame = new T.MeshBasicMaterial({ color: '#ffd66b' });
  const lampGeo = new T.LatheGeometry([[0, -.3], [.03, -.26], [.05, -.2], [.12, -.16], [.34, -.02], [.37, .05], [.3, .03], [.08, .04], [.05, .16], [.1, .22], [.03, .28], [.015, .34], [.015, 2.2]].map(v => new T.Vector2(...v)), 20);
  const flameGeo = new T.SphereGeometry(.045, 8, 8), bead = new T.SphereGeometry(.062, 7, 5);
  const halo = tex(canvas(128, 128, g => { const r = g.createRadialGradient(64, 64, 2, 64, 64, 64); r.addColorStop(0, 'rgba(255,214,120,.85)'); r.addColorStop(.35, 'rgba(255,190,90,.28)'); r.addColorStop(1, 'rgba(255,180,70,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }));
  const haloMat = new T.SpriteMaterial({ map: halo, transparent: true, depthWrite: false, blending: T.AdditiveBlending });

  HALLS.forEach((h, i) => { grp = rooms[i];
    const p = ART[h.style], z0 = Z[i], z1 = Z[i + 1], L = z0 - z1, mid = (z0 + z1) / 2;
    const plane = (w, d, map, x, y, z, rx, ry, floor) => { const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshLambertMaterial({ map })); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); if (floor) { m.userData.floor = true; grp.add(m); } else quiet(m); return m; };
    // Painted ceiling: each panel sits between two beams
    const ct = tex(ceiling(p), 3, L / 2.8), cm = new T.Mesh(new T.PlaneGeometry(12, L), new T.MeshBasicMaterial({ map: ct, color: '#c9b8b0' })); cm.position.set(0, 5.985, mid); cm.rotation.x = Math.PI / 2; ct.offset.y = .5; quiet(cm);
    // Frieze high on every wall
    const fc = frieze(p), fy = 4.86; for (const s of [-1, 1]) plane(L, .9, tex(fc, L / 4.8, 1), s * 5.985, fy, mid, 0, -s * Math.PI / 2);
    const ends = [[z1 + .015, 0], [z0 - .315, Math.PI]]; for (const [z, ry] of ends) plane(12, .9, tex(fc, 2.5, 1), 0, fy, z, 0, ry);
    // Carpet down the middle
    if (p.carpet !== false) { const cl = L - 2.4; plane(2.8, cl, tex(carpet(p), 1, Math.round(cl / 4.2)), 0, .02, mid, -Math.PI / 2, 0, true); }
    // Marigold garlands: between the pillars and over the doors
    const beads = [], swag = (a, b, sag, n) => { for (let k = 0; k <= n; k++) { const t = k / n; beads.push([a[0] + (b[0] - a[0]) * t, a[1] - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t, k % 6 < 3 ? 0 : 1]); } };
    const tail = (x, y, z, n) => { for (let k = 0; k < n; k++) beads.push([x, y - k * .1, z, k % 4 < 2 ? 0 : 1]); };
    for (const s of [-1, 1]) { const n = s < 0 ? plan[i].left : plan[i].right, gap = (L - 2) / n; for (let k = 0; k < n; k++) { const a = z0 - 1 - gap * k; for (let q = 0; q < 2; q++) swag([s * 5.15, 5.55, a - gap * q / 2], [s * 5.15, 5.55, a - gap * (q + 1) / 2], .42, 30); tail(s * 5.15, 5.5, a - gap / 2, 6); } }
    for (const [z, ry] of ends) { if (!ry) continue; const zz = z + (ry ? -.12 : .12); for (let q = 0; q < 3; q++) swag([-2.1 + q * 1.4, 4.34, zz], [-.7 + q * 1.4, 4.34, zz], .22, 16); for (const x of [-2.1, 2.1]) tail(x, 4.3, zz, 15); }
    const im = new T.InstancedMesh(bead, new T.MeshLambertMaterial({ color: '#fff' }), beads.length), c1 = new T.Color(p.f1), c2 = new T.Color(p.f2); o.rotation.set(0, 0, 0); o.scale.setScalar(1);
    beads.forEach((b, k) => { o.position.set(b[0], b[1], b[2]); o.updateMatrix(); im.setMatrixAt(k, o.matrix); im.setColorAt(k, b[3] ? c2 : c1); }); quiet(im);
    // Painted medallion on the far wall
    const mt = tex(canvas(768, 768, g => { g.fillStyle = p.g; g.beginPath(); g.arc(384, 384, 380, 0, TAU); g.fill(); g.fillStyle = p.b; g.beginPath(); g.arc(384, 384, 364, 0, TAU); g.fill(); mandala(g, 384, 384, 340, p); })); const md = new T.Mesh(new T.CircleGeometry(1.55, 64), new T.MeshLambertMaterial({ map: mt })); md.position.set(0, 2.55, z1 + .03); quiet(md);
    // Hanging brass lamps
    const spots = []; const count = Math.max(2, Math.round(L / 7)); for (let k = 0; k < count; k++) spots.push(z0 - L * (k + .5) / count);
    const lamps = new T.InstancedMesh(lampGeo, brass, spots.length), fires = new T.InstancedMesh(flameGeo, flame, spots.length * 6);
    spots.forEach((z, k) => { o.scale.setScalar(1); o.position.set(0, 4.15, z); o.updateMatrix(); lamps.setMatrixAt(k, o.matrix);
      for (let q = 0; q < 6; q++) { o.scale.set(1, 1.9, 1); o.position.set(Math.cos(q * TAU / 6) * .33, 4.26, z + Math.sin(q * TAU / 6) * .33); o.updateMatrix(); fires.setMatrixAt(k * 6 + q, o.matrix); }
      const sp = quiet(new T.Sprite(haloMat)); sp.position.set(0, 4.25, z); sp.scale.setScalar(1.9); }); quiet(lamps); quiet(fires);
    // A pair of stone elephants beside the far door
    if (p.beast) for (const s of [-1, 1]) { const e = beast(p); e.position.set(s * 3.55, 0, z1 + 1.35); e.rotation.y = -Math.PI / 2 - s * .35; e.traverse(m => { m.raycast = () => {}; }); grp.add(e); statues.push([s * 3.55, z1 + 1.35]); }
  });
  return { statues, pillarMap: (style, base) => tex(pillar(ART[style], base)) };
}

export function beast(p) { // built facing +x, about 1.6 m tall
  const e = new T.Group(), stone = new T.MeshLambertMaterial({ color: p.beast }), cloth = new T.MeshLambertMaterial({ color: p.a }), trim = new T.MeshLambertMaterial({ color: p.g }), ivory = new T.MeshLambertMaterial({ color: '#fff6e0' }), dark = new T.MeshLambertMaterial({ color: '#2a1512' });
  const ball = new T.SphereGeometry(1, 20, 14), put = (geo, m, x, y, z, sx = 1, sy = sx, sz = sx) => { const q = new T.Mesh(geo, m); q.position.set(x, y, z); q.scale.set(sx, sy, sz); e.add(q); return q; };
  const box = (m, w, h, d, x, y, z) => put(new T.BoxGeometry(1, 1, 1), m, x, y, z, w, h, d), tube = (pts, r, m) => put(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v => new T.Vector3(...v))), 24, r, 12), m, 0, 0, 0);
  box(stone, 1.9, .14, 1, .05, .07, 0); box(trim, 1.94, .035, 1.04, .05, .15, 0);
  put(ball, stone, -.08, .95, 0, .62, .46, .4); put(ball, stone, .55, 1.2, 0, .31, .34, .29); put(ball, stone, .6, 1.42, .09, .15, .14, .12); put(ball, stone, .6, 1.42, -.09, .15, .14, .12);
  const leg = new T.CylinderGeometry(.125, .15, .66, 18), foot = new T.CylinderGeometry(.157, .157, .045, 18); for (const x of [-.42, .28]) for (const z of [-.21, .21]) { put(leg, stone, x, .47, z); put(foot, trim, x, .24, z); }
  tube([[.78, 1.2, 0], [.96, 1, 0], [1, .7, 0], [.94, .45, 0], [1.05, .32, 0]], .078, stone); tube([[-.68, 1.05, 0], [-.78, .8, 0], [-.74, .52, 0]], .03, stone);
  for (const s of [-1, 1]) { const ear = put(ball, stone, .42, 1.15, s * .3, .2, .3, .045); ear.rotation.y = s * .45; tube([[.76, 1.06, s * .13], [.93, .96, s * .16], [1.06, 1.02, s * .17]], .028, ivory); put(ball, dark, .81, 1.27, s * .165, .025); put(ball, trim, .53, .86, s * .32, .045); }
  put(ball, cloth, -.1, .99, 0, .42, .46, .435); put(new T.TorusGeometry(1, .05, 8, 40), trim, .27, .98, 0, .3, .42, .39).rotation.y = Math.PI / 2; put(new T.TorusGeometry(1, .05, 8, 40), trim, -.45, .98, 0, .3, .39, .36).rotation.y = Math.PI / 2;
  for (const s of [-1, 1]) { put(new T.CircleGeometry(.15, 24), trim, -.1, .99, s * .44).rotation.y = s > 0 ? 0 : Math.PI; put(new T.CircleGeometry(.085, 8), cloth, -.1, .99, s * .445).rotation.y = s > 0 ? 0 : Math.PI; }
  put(ball, cloth, .73, 1.35, 0, .1, .15, .13); put(ball, trim, .825, 1.36, 0, .028);
  return e;
}
