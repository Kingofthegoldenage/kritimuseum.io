// The sky: golden hour, day and night blend into each other while people visit. Also the sun, moon, stars, birds and lamp glow.
import * as T from './lib/three.module.min.js';
import { canvas, HAZE } from './entrance.js';

export const DAY = 300; // seconds from one morning to the next
const TAU = Math.PI * 2; let seed = 77; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const step = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const clouds = Array.from({ length: 46 }, () => [rnd() * 2048, 215 + rnd() * 215, 60 + rnd() * 190, 4 + rnd() * 9, 4 + rnd() * 9, 4 + rnd() * 9, .12 + rnd() * .22]);
const stars = Array.from({ length: 900 }, () => [rnd() * 2048, Math.acos(1 - rnd() * .97) / Math.PI * 1024, .5 + rnd() * rnd() * 1.7, .35 + rnd() * .65]);
// air: colours from overhead down to the horizon. hills: far, near, temples, palms. mist: fog and horizon. land: below the horizon.
const GOLD = { air: ['#2d5f8a', '#7fa7b8', '#f3c79a', '#f6a873'], cloud: '255,238,214', hills: ['#d99a86', '#b9786f', '#8b4f55', '#7d4650'], mist: HAZE, land: '#b98a5e' };
const NOON = { air: ['#2f7fc4', '#6fb2dd', '#b5d9e8', '#d6e8e6'], cloud: '255,255,255', hills: ['#a9c3c0', '#7fa394', '#8a7a72', '#5f7f5c'], mist: '#d3e2de', land: '#b9ad82' };
const DARK = { air: ['#070d26', '#101b42', '#22305f', '#33406f'], cloud: '150,165,220', hills: ['#283259', '#1d2547', '#141a35', '#10152c'], mist: '#2b3560', land: '#1d2340', stars: true };

// All the way round, with hills, temple towers and palms on the horizon.
function paint(c) {
  const t = new T.CanvasTexture(canvas(2048, 1024, (g, w, h) => {
    const s = g.createLinearGradient(0, 0, 0, 520); [0, .45, .72, .9].forEach((k, i) => s.addColorStop(k, c.air[i])); s.addColorStop(1, c.mist); g.fillStyle = s; g.fillRect(0, 0, w, h);
    if (c.stars) for (const [x, y, r, a] of stars) { g.fillStyle = `rgba(255,250,232,${a * (1 - step(360, 500, y))})`; g.beginPath(); g.ellipse(x, y, Math.min(r * 4, r / Math.max(.2, Math.sin(y / h * Math.PI))), r, 0, 0, TAU); g.fill(); }
    for (const [x, y, l, a, b, d, k] of clouds) { g.fillStyle = `rgba(${c.cloud},${c.stars ? k * .35 : k})`; [[0, a], [w, b], [-w, d]].forEach(([o]) => { g.beginPath(); g.ellipse(x + o, y, l, a, 0, 0, TAU); g.fill(); }); }
    for (const [col, a, b, k] of [[c.hills[0], 26, 482, 3], [c.hills[1], 16, 495, 5]]) { g.fillStyle = col; g.beginPath(); g.moveTo(0, 540); for (let x = 0; x <= w; x += 8) g.lineTo(x, b - Math.sin(x / w * TAU * k) * a - Math.sin(x / w * TAU * (k * 2 + 1) + 1) * a * .5); g.lineTo(w, 540); g.fill(); }
    g.fillStyle = c.hills[2];
    for (const [x, k] of [[150, 1], [205, .65], [650, .8], [980, .7], [1240, 1.05], [1300, .7], [1890, .8]]) { const y = 512, H = 62 * k, W = 17 * k; g.beginPath(); g.moveTo(x - W, y); g.bezierCurveTo(x - W, y - H * .6, x - W * .35, y - H * .85, x - 2, y - H); g.lineTo(x, y - H - 12 * k); g.lineTo(x + 2, y - H); g.bezierCurveTo(x + W * .35, y - H * .85, x + W, y - H * .6, x + W, y); g.fill(); g.fillRect(x - W * 1.9, y - H * .3, W * 3.8, H * .3); }
    g.strokeStyle = c.hills[3]; for (const [x, k] of [[60, 1], [95, .75], [330, .9], [560, 1], [595, .7], [1100, .9], [1500, 1], [1535, .8], [1990, .9]]) { const y = 512, H = 58 * k; g.lineWidth = 3 * k; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 5, y - H / 2, x + 3, y - H); g.stroke(); g.lineWidth = 2.2 * k; for (let i = 0; i < 8; i++) { const a = Math.PI + i * Math.PI / 7; g.beginPath(); g.moveTo(x + 3, y - H); g.quadraticCurveTo(x + 3 + Math.cos(a) * 13 * k, y - H + Math.sin(a) * 13 * k - 5, x + 3 + Math.cos(a) * 24 * k, y - H + Math.sin(a) * 11 * k + 5); g.stroke(); } }
    const e = g.createLinearGradient(0, 510, 0, 640); e.addColorStop(0, c.mist); e.addColorStop(1, c.land); g.fillStyle = e; g.fillRect(0, 511, w, h);
  })); t.colorSpace = T.SRGBColorSpace; t.wrapS = T.RepeatWrapping; t.generateMipmaps = false; t.minFilter = T.LinearFilter; return t;
}

// lamps: [x, y, z] of each outdoor flame. windows: materials that light up after dark.
export function buildSky(scene, lamps, windows) {
  const group = new T.Group(); scene.add(group); const still = m => { m.raycast = () => {}; m.frustumCulled = false; group.add(m); return m; };
  const u = { gold: { value: paint(GOLD) }, noon: { value: paint(NOON) }, dark: { value: paint(DARK) }, mixed: { value: new T.Vector3(1, 0, 0) }, sun: { value: new T.Vector3() }, moon: { value: new T.Vector3() } };
  const dome = still(new T.Mesh(new T.SphereGeometry(100, 48, 32), new T.ShaderMaterial({ uniforms: u, side: T.BackSide, depthTest: false, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform sampler2D gold, noon, dark; uniform vec3 mixed, sun, moon; varying vec3 d;
      void main(){ vec3 n = normalize(d); vec2 p = vec2(atan(n.z, n.x) / 6.2831853 + .5, asin(clamp(n.y, -1., 1.)) / 3.1415927 + .5);
        vec3 c = texture2D(gold, p).rgb * mixed.x + texture2D(noon, p).rgb * mixed.y + texture2D(dark, p).rgb * mixed.z;
        float up = smoothstep(-.01, .03, n.y), s = distance(n, sun), m = distance(n, moon);
        c = mix(c, vec3(1., .82, .5), up * (1. - mixed.z) * .55 * exp(-s * 5.)); c = mix(c, vec3(1., .95, .74), up * (1. - smoothstep(.052, .06, s)));
        c += up * mixed.z * vec3(.12, .15, .24) * exp(-m * 6.);
        float face = 1. - smoothstep(.047, .052, m), bite = smoothstep(.044, .056, distance(n, normalize(moon + vec3(.022, .014, .016)))); c = mix(c, vec3(.95, .93, .8), up * face * mix(.12, 1., bite) * smoothstep(.1, .6, mixed.z));
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }` }))); dome.renderOrder = -10;

  // Three flocks. Each bird is a body and two wings that beat.
  const shape = a => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(a, 3)); return g; }, ink = new T.MeshBasicMaterial({ color: '#3b2b36', side: T.DoubleSide });
  const wingL = shape([.22, 0, 0, -.2, 0, 0, .1, 0, .5, -.2, 0, 0, -.12, 0, .48, .1, 0, .5, .1, 0, .5, -.12, 0, .48, -.24, 0, .98]), wingR = wingL.clone(); wingR.scale(1, 1, -1);
  const body = new T.SphereGeometry(1, 8, 6); body.scale(.4, .08, .09); const FLOCKS = [[0, 23, -22, 30, 11, .13, 9], [6, 29, -48, 40, 16, -.1, 8], [-4, 19, 4, 24, 13, .17, 6]], flying = [];
  FLOCKS.forEach(([x, y, z, rx, rz, v, n], f) => { for (let i = 0; i < n; i++) { const row = Math.ceil(i / 2), side = i % 2 ? 1 : -1; flying.push({ x, y, z, rx, rz, v, at: f * 2.3 - row * .055 * Math.sign(v), out: side * row * 1.05, beat: 6.5 + rnd() * 2, off: rnd() * TAU, size: .75 + rnd() * .3 }); } });
  const parts = [wingL, wingR, body].map(g => still(new T.InstancedMesh(g, ink, flying.length))), M = new T.Matrix4(), W = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(0, 0, 0, 'YXZ'), P = new T.Vector3(), S = new T.Vector3();
  function birds(t, night) {
    const show = 1 - step(.35, .75, night); for (const p of parts) p.visible = show > .01; if (show <= .01) return; // they roost after dark
    flying.forEach((b, i) => {
      const a = b.at + t * b.v, c = Math.cos(a), s = Math.sin(a), glide = step(-.2, .4, Math.sin(t * .5 + b.off)), flap = Math.sin(t * b.beat + b.off) * .62 * glide + .12;
      P.set(b.x + c * (b.rx + b.out), b.y + Math.sin(a * 2) * 2.4 + Math.sin(t * .9 + b.off) * .25, b.z + s * (b.rz + b.out)); const w = Math.sign(b.v); e.set(w * .22, -Math.atan2(c * b.rz * w, -s * b.rx * w), 0); q.setFromEuler(e);
      M.compose(P, q, S.setScalar(b.size * show)); parts[2].setMatrixAt(i, M); parts[0].setMatrixAt(i, W.makeRotationX(-flap).premultiply(M)); parts[1].setMatrixAt(i, W.makeRotationX(flap).premultiply(M));
    }); for (const p of parts) p.instanceMatrix.needsUpdate = true;
  }

  // Warm light round the lamps, only after dark
  const soft = new T.CanvasTexture(canvas(128, 128, g => { const r = g.createRadialGradient(64, 64, 2, 64, 64, 64); r.addColorStop(0, 'rgba(255,205,120,.95)'); r.addColorStop(.3, 'rgba(255,170,75,.35)'); r.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); })); soft.colorSpace = T.SRGBColorSpace;
  const add = { map: soft, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, opacity: 0 }, halo = still(new T.Points(new T.BufferGeometry().setFromPoints(lamps.map(l => new T.Vector3(...l))), new T.PointsMaterial({ ...add, size: 2.4 })));
  const pool = still(new T.InstancedMesh(new T.PlaneGeometry(6, 6).rotateX(-Math.PI / 2), new T.MeshBasicMaterial(add), lamps.length)); lamps.forEach(([x, y, z], i) => pool.setMatrixAt(i, M.makeTranslation(x, y - 1.37, z)));

  // Light, for the gallery: [sun strength, sky strength, sun colour, sky colour, ground colour]
  const C = v => new T.Color(v), L = [[2.5, 1.35, C('#ffdcae'), C('#e9ecff'), C('#a5745a')], [2.7, 1.75, C('#fff5e2'), C('#e2efff'), C('#a8977a')], [.75, .95, C('#a9bfff'), C('#7f92d6'), C('#3a3560')]], mists = [C(GOLD.mist), C(NOON.mist), C(DARK.mist)];
  const light = [0, 0, C('#fff'), C('#fff'), C('#fff')], haze = C(HAZE), blend = (out, list, k) => { out.setRGB(0, 0, 0); list.forEach((c, i) => { out.r += c.r * k[i]; out.g += c.g * k[i]; out.b += c.b * k[i]; }); };
  function set(t) { // t: seconds since the visit began, which is early morning
    const a = t / DAY * TAU, high = Math.sin(a), noon = step(.12, .5, high), night = step(.08, .42, -high), k = [1 - noon - night, noon, night];
    u.mixed.value.set(...k); u.sun.value.set(Math.cos(a) * .8, high * .75, -.62).normalize(); u.moon.value.set(-Math.cos(a) * .7, -high * .62, -.72).normalize();
    light[0] = L.reduce((s, l, i) => s + l[0] * k[i], 0); light[1] = L.reduce((s, l, i) => s + l[1] * k[i], 0); for (const j of [2, 3, 4]) blend(light[j], L.map(l => l[j]), k); blend(haze, mists, k);
    halo.material.opacity = night * .9; pool.material.opacity = night * .55; halo.visible = pool.visible = night > .01; for (const m of windows) m.emissiveIntensity = night; return night;
  }
  set(0); birds(0, 0);
  return { light, haze, update(t, cam) { const n = set(t); dome.position.copy(cam.position); birds(t, n); } }; // also from inside the halls: the sky shows through the doors
}
