/* Word City: low-poly 3D town for Picture Vocab. three.js (MIT) renders it; buildings, people and cars are built here in code. */
import * as THREE from './three.module.min.js';

export const HALFS = [10, 12.5, 15];
// plots along the two roads: arm (+x,-x,+z,-z) x side (+1,-1) x distance. Level 1 and 2 add plots further out when the island grows.
export const PLOTS = (() => {
  const out = [];
  for (const [lv, ds] of [[0, [3.9, 6.2, 8.5]], [1, [10.8]], [2, [13.1]]]) for (const arm of ["+x", "-x", "+z", "-z"]) for (const side of [1, -1]) for (const d of ds) {
    const sg = arm[0] === "+" ? 1 : -1, ax = arm[1];
    const along = sg * d, off = side * 2.3;
    const x = ax === "x" ? along : off, z = ax === "x" ? off : along;
    // building faces the road it sits on
    const rot = ax === "x" ? (side > 0 ? Math.PI : 0) : (side > 0 ? -Math.PI / 2 : Math.PI / 2);
    out.push({ arm, side, d, x, z, rot, lv });
  }
  return out;
})();

export const DECOR_SLOTS = (() => { const out = []; for (const [sx, sz] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) for (const [a, b] of [[4.6, 4.6], [7.0, 4.6], [4.6, 7.0], [7.0, 7.0]]) out.push({ x: sx * a, z: sz * b }); return out; })();
const COL = { grass: 0x86c97a, dirt: 0x8a6a4a, road: 0x3a3f4b, line: 0xf2f2f2, walk: 0xcfc8bb };
const SHIRTS = [0xec6b62, 0x5f8df5, 0xf2b25c, 0x6ad48f, 0xb56cf0, 0x5fc9c0, 0xffffff, 0xe88fb4];
const SKIN = [0xf1c9a5, 0xd9a47a, 0x8d5a3b, 0xf6d7bd];
const HAIR = [0x3a2a1e, 0x111111, 0xd9a441, 0x7a3b1e];
const CARS = [0xec6b62, 0x5f8df5, 0xf2b25c, 0xffffff, 0x6ad48f, 0x333a48];

const mats = new Map();
const M = c => { if (!mats.has(c)) mats.set(c, new THREE.MeshStandardMaterial({ color: c, roughness: .75, metalness: .04 })); return mats.get(c); };
const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];

function winTex(base, lit, cols, rows) {
  const c = document.createElement("canvas"); c.width = 128; c.height = 32 * rows; const g = c.getContext("2d");
  g.fillStyle = base; g.fillRect(0, 0, c.width, c.height);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    g.fillStyle = Math.random() < lit ? "#ffe7a3" : "#2b3550";
    g.fillRect(10 + x * (108 / cols), 7 + y * 32, 108 / cols - 10, 18);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function winMat(tex, o) { const m = new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0x000000, ...o }); WINMATS.push(m); return m; }
function box(g, w, h, d, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m;
}
function tree(g, x, z, s = 1) {
  const t = new THREE.Mesh(new THREE.CylinderGeometry(.07 * s, .09 * s, .45 * s, 6), M(0x7a5233)); t.position.set(x, .22 * s, z); t.castShadow = true; g.add(t);
  const c = new THREE.Mesh(new THREE.ConeGeometry(.4 * s, 1 * s, 7), M(0x3f9b55)); c.position.set(x, .85 * s, z); c.castShadow = true; g.add(c);
}
function roundTree(g, x, z, s = 1) {
  const t = new THREE.Mesh(new THREE.CylinderGeometry(.06 * s, .08 * s, .5 * s, 6), M(0x7a5233)); t.position.set(x, .25 * s, z); t.castShadow = true; g.add(t);
  const c = new THREE.Mesh(new THREE.IcosahedronGeometry(.38 * s, 0), M(0x58b86a)); c.position.set(x, .72 * s, z); c.castShadow = true; g.add(c);
}

/* ---------- building models. Local space: the door faces +z (toward the road) ---------- */
export const MODELS = {
  house(lvl) {
    const g = new THREE.Group(), wall = pick([0xf4d6b5, 0xd9e8f5, 0xf6e3a0, 0xf3d0d7]), roof = pick([0xe0705a, 0x5f7fd0, 0x4f9c6a, 0xb56cf0]);
    const fl = Math.min(lvl, 3), h = .9 * fl + .3;
    box(g, 1.5, h, 1.4, M(wall), 0, h / 2, 0);
    const r = new THREE.Mesh(new THREE.ConeGeometry(1.25, .8, 4), M(roof)); r.position.y = h + .4; r.rotation.y = Math.PI / 4; r.castShadow = true; g.add(r);
    box(g, .32, .55, .05, M(0x5a3d2b), .35, .28, .71);
    for (let f = 0; f < fl; f++) { box(g, .3, .28, .04, HOUSEWIN, -.35, .55 + f * .9, .71); }
    if (lvl >= 2) box(g, .5, .08, .4, M(0xffffff), .35, .62, .9); // small porch roof
    if (lvl >= 3) roundTree(g, -.85, .6, .7);
    return g;
  },
  cafe(lvl) {
    const g = new THREE.Group();
    box(g, 1.7, 1.1, 1.3, M(0xf0efe8), 0, .55, -.1);
    box(g, 1.9, .1, .55, M(lvl >= 2 ? 0xec6b62 : 0x5fc9c0), 0, 1.0, .75);
    box(g, 1.0, .5, .05, M(0x9fd8ff), -.25, .55, .56);
    box(g, .3, .6, .05, M(0x5a3d2b), .55, .3, .56);
    // outdoor tables (NPCs eat here)
    const n = Math.min(1 + lvl, 3);
    for (let i = 0; i < n; i++) {
      const tx = -.7 + i * .7;
      const t = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .04, 12), M(0xffffff)); t.position.set(tx, .38, 1.0); g.add(t);
      const l = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .36, 6), M(0x777777)); l.position.set(tx, .18, 1.0); g.add(l);
      const u = new THREE.Mesh(new THREE.ConeGeometry(.3, .18, 8), M(i % 2 ? 0xf2b25c : 0xec6b62)); u.position.set(tx, .78, 1.0); g.add(u);
      const p = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, .4, 4), M(0xdddddd)); p.position.set(tx, .58, 1.0); g.add(p);
    }
    if (lvl >= 3) box(g, 1.2, .35, .05, M(0xf2b25c), 0, 1.3, .2);
    return g;
  },
  bakery(lvl) {
    const g = new THREE.Group();
    box(g, 1.6, 1.2, 1.3, M(0xf6e3c8), 0, .6, -.1);
    const r = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, 1.6, 3, 1), M(0xb5653a)); r.rotation.z = Math.PI / 2; r.rotation.y = Math.PI / 2; r.scale.set(1, 1, .55); r.position.set(0, 1.45, -.1); r.castShadow = true; g.add(r);
    box(g, 1.7, .1, .5, M(0xf2b25c), 0, 1.0, .7);
    box(g, .9, .45, .05, M(0x9fd8ff), -.3, .55, .56); box(g, .3, .6, .05, M(0x5a3d2b), .5, .3, .56);
    const bread = new THREE.Mesh(new THREE.CapsuleGeometry(.12, .3, 4, 8), M(0xd99a4e)); bread.rotation.z = Math.PI / 2; bread.position.set(0, 1.25, .62); g.add(bread);
    if (lvl >= 2) { const t = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .04, 12), M(0xffffff)); t.position.set(-.5, .38, 1.0); g.add(t); }
    return g;
  },
  park(lvl) {
    const g = new THREE.Group();
    box(g, 1.9, .06, 1.9, M(0x6fbf63), 0, .03, 0);
    box(g, .3, .07, 1.9, M(COL.walk), 0, .04, 0);
    const b = (x, z, r) => { const s = new THREE.Group(); box(s, .6, .06, .2, M(0x9c6b3c), 0, .2, 0); box(s, .6, .2, .05, M(0x9c6b3c), 0, .32, -.09); box(s, .05, .2, .2, M(0x555555), -.25, .1, 0); box(s, .05, .2, .2, M(0x555555), .25, .1, 0); s.position.set(x, 0, z); s.rotation.y = r; g.add(s); };
    b(-.55, .35, Math.PI / 2); b(.55, -.35, -Math.PI / 2);
    roundTree(g, -.6, -.55, 1); roundTree(g, .6, .55, .9);
    if (lvl >= 2) { const f = new THREE.Mesh(new THREE.CylinderGeometry(.35, .4, .2, 16), M(0xcfd6dd)); f.position.set(0, .12, 0); f.castShadow = true; g.add(f);
      const w = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .03, 16), M(0x7fc7ff)); w.position.set(0, .22, 0); g.add(w); }
    if (lvl >= 3) { tree(g, -.75, .75, .8); tree(g, .75, -.75, .8);
      for (const [x, z, c] of [[-.3, .7, 0xff8fb1], [.3, -.7, 0xffd166], [.7, .1, 0xc49bff]]) { const fl = new THREE.Mesh(new THREE.SphereGeometry(.09, 6, 5), M(c)); fl.position.set(x, .12, z); g.add(fl); } }
    return g;
  },
  office(lvl) {
    const g = new THREE.Group(), floors = 2 + lvl, h = floors * .55, col = pick(["#4f6fb0", "#3e5a8c", "#5a6aa6"]);
    const tex = winTex(col, .6, 4, floors), m = winMat(tex, { roughness: .55 }), top = M(new THREE.Color(col).multiplyScalar(.75).getHex());
    const t = new THREE.Mesh(new THREE.BoxGeometry(1.5, h, 1.4), [m, m, top, top, m, m]); t.position.y = h / 2; t.castShadow = t.receiveShadow = true; g.add(t);
    box(g, .5, .55, .06, M(0x9fd8ff), 0, .28, .72);
    if (lvl >= 4) box(g, .6, .3, .6, M(0x8a93a8), .3, h + .15, -.2);
    return g;
  },
  school(lvl) {
    const g = new THREE.Group(), fl = Math.min(lvl, 2);
    box(g, 1.9, .8 * fl + .2, 1.2, M(0xf3e9d6), 0, (.8 * fl + .2) / 2, -.2);
    box(g, 2.0, .18, 1.3, M(0xb56cf0), 0, .8 * fl + .3, -.2);
    box(g, .45, .6, .05, M(0x5a3d2b), 0, .3, .41);
    for (let f = 0; f < fl; f++) for (const x of [-.6, .6]) box(g, .35, .3, .04, M(0x9fd8ff), x, .5 + f * .8, .41);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, 1.3, 6), M(0xcccccc)); pole.position.set(.85, .65, .75); g.add(pole);
    box(g, .4, .25, .02, M(0xec6b62), 1.06, 1.15, .75);
    if (lvl >= 3) { box(g, 1.6, .03, .5, M(0xe2b07a), 0, .02, .75); }
    return g;
  },
  tower(lvl) {
    const g = new THREE.Group(), floors = 8 + lvl * 3, h = floors * .45;
    const tex = winTex("#2f3f6b", .45, 3, floors), m = winMat(tex, { roughness: .4, metalness: .2 }), top = M(0x24304f);
    const t = new THREE.Mesh(new THREE.BoxGeometry(1.2, h, 1.2), [m, m, top, top, m, m]); t.position.y = h / 2; t.castShadow = true; g.add(t);
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(.03, .05, 1.2, 6), M(0xdddddd)); sp.position.y = h + .6; g.add(sp);
    const bl = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff5050 })); bl.position.y = h + 1.2; g.add(bl);
    return g;
  },
  stadium() {
    const g = new THREE.Group();
    const w = new THREE.Mesh(new THREE.CylinderGeometry(.95, 1.0, .5, 28, 1, true), M(0xe8e3d8)); w.material.side = THREE.DoubleSide; w.position.y = .25; w.castShadow = true; g.add(w);
    const f = new THREE.Mesh(new THREE.CylinderGeometry(.85, .85, .05, 28), M(0x58b86a)); f.position.y = .05; g.add(f);
    for (const a of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 1.1, 6), M(0xcccccc)); l.position.set(Math.cos(a) * .9, .55, Math.sin(a) * .9); g.add(l); }
    return g;
  }
};

export const DECOR = {
  lamp() { const g = new THREE.Group(); const p = new THREE.Mesh(new THREE.CylinderGeometry(.04, .05, 1.4, 6), M(0x3b4256)); p.position.y = .7; p.castShadow = true; g.add(p);
    const b = new THREE.Mesh(new THREE.SphereGeometry(.13, 10, 8), BULB); b.position.y = 1.45; g.add(b); return g; },
  bench() { const g = new THREE.Group(); box(g, .8, .07, .26, M(0x9c6b3c), 0, .26, 0); box(g, .8, .26, .06, M(0x9c6b3c), 0, .42, -.11); box(g, .06, .26, .26, M(0x555555), -.32, .13, 0); box(g, .06, .26, .26, M(0x555555), .32, .13, 0); return g; },
  flowers() { const g = new THREE.Group(); box(g, 1.1, .2, .7, M(0x9c6b3c), 0, .1, 0); box(g, 1.0, .06, .6, M(0x5a3d2b), 0, .2, 0);
    for (let i = 0; i < 9; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(.09, 6, 5), M(pick([0xff8fb1, 0xffd166, 0xc49bff, 0xec6b62, 0xffffff]))); f.position.set(-.4 + (i % 5) * .2, .3, -.15 + Math.floor(i / 5) * .3); g.add(f); } return g; },
  fountain() { const g = new THREE.Group(); const a = new THREE.Mesh(new THREE.CylinderGeometry(.75, .8, .3, 20), M(0xcfd6dd)); a.position.y = .15; a.castShadow = true; g.add(a);
    const w = new THREE.Mesh(new THREE.CylinderGeometry(.66, .66, .05, 20), M(0x7fc7ff)); w.position.y = .29; g.add(w);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(.1, .14, .6, 10), M(0xcfd6dd)); c.position.y = .55; g.add(c);
    const t = new THREE.Mesh(new THREE.SphereGeometry(.2, 12, 8), M(0x9fd8ff)); t.position.y = .9; g.add(t); g.userData.spin = t; return g; },
  statue() { const g = new THREE.Group(); box(g, .7, .5, .7, M(0xcfc8bb), 0, .25, 0);
    const b = new THREE.Mesh(new THREE.CapsuleGeometry(.16, .4, 4, 8), M(0xd4a94e)); b.position.y = .85; b.castShadow = true; g.add(b);
    const h = new THREE.Mesh(new THREE.SphereGeometry(.15, 10, 8), M(0xd4a94e)); h.position.y = 1.25; g.add(h);
    const book = new THREE.Mesh(new THREE.BoxGeometry(.3, .04, .22), M(0xd4a94e)); book.position.set(.18, 1.0, .12); book.rotation.z = .4; g.add(book); return g; },
  tree() { const g = new THREE.Group(); roundTree(g, 0, 0, 1.3); return g; }
};
const HOUSEWIN = new THREE.MeshStandardMaterial({ color: 0xffe7a3, emissive: 0xffc46b, emissiveIntensity: 0 });
const BULB = new THREE.MeshStandardMaterial({ color: 0xfff3c4, emissive: 0xffd27a, emissiveIntensity: .2 });
const WINMATS = [];
/* ---------- people ---------- */
function makePerson() {
  const g = new THREE.Group(), shirt = pick(SHIRTS);
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(.12, .22, 4, 8), M(shirt)); body.position.y = .38; g.add(body);
  const legL = new THREE.Mesh(new THREE.BoxGeometry(.08, .2, .09), M(0x2f3f6b)), legR = legL.clone();
  legL.position.set(-.05, .12, 0); legR.position.set(.05, .12, 0); g.add(legL, legR);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.12, 12, 10), M(pick(SKIN))); head.position.y = .66; g.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(.125, 12, 10, 0, Math.PI * 2, 0, Math.PI / 2), M(pick(HAIR))); hair.position.y = .68; g.add(hair);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  g.userData = { legL, legR, body };
  g.scale.setScalar(1.25);
  return g;
}
function bubbleTex(kind) {
  const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d");
  x.fillStyle = "#ffffff"; x.beginPath(); x.roundRect(8, 10, 112, 84, 26); x.fill(); x.beginPath(); x.moveTo(44, 92); x.lineTo(40, 120); x.lineTo(66, 92); x.fill();
  if (kind === "chat") { x.fillStyle = "#3b4256"; for (const cx of [38, 64, 90]) { x.beginPath(); x.arc(cx, 52, 9, 0, 7); x.fill(); } }
  if (kind === "eat") { x.fillStyle = "#f2b25c"; x.beginPath(); x.ellipse(64, 50, 34, 14, 0, 0, Math.PI); x.fill(); x.fillStyle = "#ec6b62"; x.beginPath(); x.ellipse(64, 50, 30, 8, 0, Math.PI, 0); x.fill();
    x.strokeStyle = "#7a5233"; x.lineWidth = 5; x.beginPath(); x.moveTo(84, 22); x.lineTo(66, 46); x.moveTo(94, 26); x.lineTo(72, 48); x.stroke(); }
  if (kind === "love") { x.fillStyle = "#ec6b62"; x.beginPath(); x.moveTo(64, 78); x.bezierCurveTo(10, 40, 40, 10, 64, 36); x.bezierCurveTo(88, 10, 118, 40, 64, 78); x.fill(); }
  if (kind === "zzz") { x.fillStyle = "#5f8df5"; x.font = "bold 44px sans-serif"; x.textAlign = "center"; x.fillText("z z", 64, 68); }
  if (kind === "book") { x.fillStyle = "#5f8df5"; x.fillRect(30, 28, 32, 46); x.fillStyle = "#b56cf0"; x.fillRect(66, 28, 32, 46); x.fillStyle = "#fff"; x.fillRect(36, 36, 20, 4); x.fillRect(72, 36, 20, 4); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const BUB = {};
function bubble(kind) { BUB[kind] = BUB[kind] || new THREE.SpriteMaterial({ map: bubbleTex(kind), depthTest: false }); const s = new THREE.Sprite(BUB[kind]); s.scale.set(.55, .55, 1); s.position.y = 1.2; s.renderOrder = 10; return s; }
function coinMesh() {
  const g = new THREE.Group();
  const c = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .05, 20), new THREE.MeshStandardMaterial({ color: 0xffcf5a, metalness: .6, roughness: .3, emissive: 0x553300 }));
  c.rotation.x = Math.PI / 2; g.add(c); g.position.y = 1.35; g.userData.coin = true; return g;
}

/* ---------- walking network: sidewalks beside the roads ---------- */
const SW = 1.2; // sidewalk offset from road centre
function walkPoint(plot) { const ax = plot.arm[1], sg = plot.arm[0] === "+" ? 1 : -1, along = sg * plot.d;
  return ax === "x" ? new THREE.Vector3(along, 0, SW * plot.side) : new THREE.Vector3(SW * plot.side, 0, along); }
function cornerOf(plot) { const ax = plot.arm[1], sg = plot.arm[0] === "+" ? 1 : -1;
  return ax === "x" ? [sg, plot.side] : [plot.side, sg]; }
const RING = [[1, 1], [1, -1], [-1, -1], [-1, 1]];
function route(a, b) { // list of points from plot a's sidewalk to plot b's sidewalk
  const pts = [walkPoint(a)], ca = cornerOf(a), cb = cornerOf(b);
  if (!(a.arm === b.arm && a.side === b.side)) {
    let i = RING.findIndex(c => c[0] === ca[0] && c[1] === ca[1]), j = RING.findIndex(c => c[0] === cb[0] && c[1] === cb[1]);
    const fw = (j - i + 4) % 4, step = fw <= 2 ? 1 : -1;
    pts.push(new THREE.Vector3(RING[i][0] * SW, 0, RING[i][1] * SW));
    while (i !== j) { i = (i + step + 4) % 4; pts.push(new THREE.Vector3(RING[i][0] * SW, 0, RING[i][1] * SW)); }
  }
  pts.push(walkPoint(b)); return pts;
}

export function startCity(canvas, hooks = {}) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  r.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  const sc = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 300);
  let az = Math.PI / 4, zoom = 1, level = hooks.level || 0, HALF = HALFS[level];
  const placeCam = () => { const d = 40; cam.position.set(Math.sin(az) * d, 34, Math.cos(az) * d); cam.lookAt(0, 1, 0); cam.zoom = zoom; cam.updateProjectionMatrix(); };
  const resize = () => { const w = canvas.clientWidth || 300, h = canvas.clientHeight || 300; r.setSize(w, h, false); const a = w / h, v = 12.5 * HALF / 10; cam.left = -v * a; cam.right = v * a; cam.top = v; cam.bottom = -v; placeCam(); };
  const hemi = new THREE.HemisphereLight(0xcfe3ff, 0x6b5a4a, .95); sc.add(hemi);
  const sun = new THREE.DirectionalLight(0xffe2b8, 2.1); sun.position.set(12, 22, 6); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536);
  Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18 }); sc.add(sun);

  // island, roads, sidewalks, lamps and corner trees live in one group so the island can grow
  let ground = null; const lampBulbs = [];
  function buildGround() {
    if (ground) sc.remove(ground); ground = new THREE.Group(); sc.add(ground); lampBulbs.length = 0;
    const H = HALF;
    box(ground, H * 2, 1, H * 2, M(COL.grass), 0, -.5, 0); box(ground, H * 2, 1.4, H * 2, M(COL.dirt), 0, -1.7, 0);
    box(ground, H * 2, .06, 1.6, M(COL.road), 0, .03, 0); box(ground, 1.6, .06, H * 2, M(COL.road), 0, .031, 0);
    for (const s of [-1, 1]) { box(ground, H * 2, .05, .45, M(COL.walk), 0, .025, s * 1.05); box(ground, .45, .05, H * 2, M(COL.walk), s * 1.05, .026, 0); }
    for (let i = -H + 1; i <= H - 1; i += 1.6) { if (Math.abs(i) < 1.2) continue; box(ground, .55, .07, .08, M(COL.line), i, .04, 0); box(ground, .08, .07, .55, M(COL.line), 0, .041, i); }
    // street lamps along the sidewalks
    for (let d = 2.6; d < H - .5; d += 3.4) for (const [x, z] of [[d, 1.35], [-d, -1.35], [1.35, -d], [-1.35, d]]) { const l = DECOR.lamp(); l.position.set(x, 0, z); ground.add(l); }
    // trees around the edge of the corner squares, away from decor slots
    for (const [sx, sz] of RING) for (let k = 0; k < 4 + level * 2; k++) { const a = rnd(3.6, H - .6), b = H - rnd(.5, 1.4); const [x, z] = k % 2 ? [sx * a, sz * b] : [sx * b, sz * a];
      if (DECOR_SLOTS.some(s => Math.hypot(s.x - x, s.z - z) < 1.1)) continue; (k % 3 ? roundTree : tree)(ground, x, z, rnd(.8, 1.2)); }
    if (fest) buildBunting();
  }

  // plot tiles and decor slots
  const tiles = PLOTS.map((p, i) => { const m = box(sc, 1.9, .04, 1.9, new THREE.MeshStandardMaterial({ color: 0x9ccf8e, transparent: true, opacity: .55 }), p.x, .02, p.z); m.userData.plot = i; m.visible = p.lv <= level; return m; });
  const dtiles = DECOR_SLOTS.map((p, i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.75, .75, .04, 20), new THREE.MeshStandardMaterial({ color: 0x6ad48f, transparent: true, opacity: .7 })); m.position.set(p.x, .03, p.z); m.userData.dslot = i; m.visible = false; sc.add(m); return m; });

  // buildings + decorations
  let blds = {}, decs = {};
  const raise = [];
  function setBuildings(list, animateIdx) {
    const want = new Map(list.map(b => [b.plot, b]));
    for (const k of Object.keys(blds)) { const b = blds[k], w = want.get(+k); if (!w || w.type !== b.type || w.lvl !== b.lvl) { sc.remove(b.group); delete blds[k]; } }
    for (const b of list) if (!blds[b.plot]) {
      const p = PLOTS[b.plot], g = MODELS[b.type](b.lvl); g.position.set(p.x, 0, p.z); g.rotation.y = p.rot;
      g.traverse(o => { if (o.isMesh) o.userData.plot = b.plot; });
      sc.add(g); blds[b.plot] = { ...b, group: g };
      if (animateIdx === b.plot) { g.scale.y = .01; raise.push({ g, t: 0 }); dust(p.x, p.z); }
    }
    refreshTiles(); syncPeople(list); applyTime();
  }
  function setDecor(list, animateIdx) {
    const want = new Map(list.map(d => [d.slot, d]));
    for (const k of Object.keys(decs)) { const w = want.get(+k); if (!w || w.type !== decs[k].type) { sc.remove(decs[k].group); delete decs[k]; } }
    for (const d of list) if (!decs[d.slot]) { const p = DECOR_SLOTS[d.slot], g = DECOR[d.type](); g.position.set(p.x, 0, p.z); g.rotation.y = Math.atan2(-p.x, -p.z);
      g.traverse(o => { if (o.isMesh) { o.castShadow = true; } }); sc.add(g); decs[d.slot] = { ...d, group: g };
      if (animateIdx === d.slot) { g.scale.setScalar(.01); raise.push({ g, t: 0, all: true }); dust(p.x, p.z); } }
    refreshTiles();
  }
  function refreshTiles() {
    tiles.forEach((t, i) => { const ok = PLOTS[i].lv <= level; t.visible = ok && (!blds[i] || placing === "b"); t.material.color.set(placing === "b" && !blds[i] ? 0x6ad48f : 0x9ccf8e); t.material.opacity = placing === "b" && !blds[i] ? .85 : .55; });
    dtiles.forEach((t, i) => { t.visible = placing === "d" && !decs[i]; });
  }
  const puffs = [];
  function dust(x, z) { for (let i = 0; i < 14; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.18, 6, 5), new THREE.MeshStandardMaterial({ color: 0xe8dcc8, transparent: true, opacity: .9 }));
    s.position.set(x + rnd(-.8, .8), .2, z + rnd(-.8, .8)); sc.add(s); puffs.push({ s, v: new THREE.Vector3(rnd(-.6, .6), rnd(.6, 1.4), rnd(-.6, .6)), t: 0 }); } }

  // people
  const people = [];
  const POP = { house: 2, cafe: 1, bakery: 1, park: 0, office: 2, school: 2, tower: 4, stadium: 1 };
  function syncPeople(list) {
    let want = 0; for (const b of list) want += (POP[b.type] || 0) * (b.type === "house" ? b.lvl : 1);
    want = Math.min(want, 40);
    while (people.length < want) addPerson();
    while (people.length > want) { const p = people.pop(); sc.remove(p.g); }
  }
  const homes = () => Object.values(blds);
  function addPerson() {
    const g = makePerson(), all = homes(); if (!all.length) return;
    const start = PLOTS[pick(all).plot]; g.position.copy(walkPoint(start)); g.traverse(o => { if (o.isMesh) o.userData.person = people.length; }); sc.add(g);
    people.push({ g, at: start, path: [], state: "idle", t: rnd(0, 2), speed: rnd(.9, 1.3), bub: null, coin: null });
  }
  function chooseTrip(p) {
    const all = homes(); if (!all.length) return;
    const night = phase === "night";
    const weights = all.map(b => ({ b, w: { cafe: 3, bakery: 3, park: night ? .5 : 3, office: night ? .3 : 2, school: night ? .2 : 2, house: night ? 5 : 1.5, tower: 1.5, stadium: fest ? 6 : 2 }[b.type] || 1 }));
    let s = Math.random() * weights.reduce((a, x) => a + x.w, 0), dest = weights[0].b; for (const x of weights) { s -= x.w; if (s <= 0) { dest = x.b; break; } }
    const plot = PLOTS[dest.plot]; p.path = route(p.at, plot); p.at = plot; p.dest = dest; p.state = "walk";
    if (Math.random() < .3) { const w = walkPoint(plot); p.path.push(w.clone().add(new THREE.Vector3(rnd(-.6, .6), 0, rnd(-.6, .6)))); }
  }
  function setBub(p, kind) { if (p.bub) { p.g.remove(p.bub); p.bub = null; } if (kind) { p.bub = bubble(kind); p.bub.scale.set(.45, .45, 1); p.bub.position.y = 1.05; p.g.add(p.bub); } }
  function arrive(p) {
    const type = p.dest?.type, plot = PLOTS[p.dest.plot];
    if (type === "cafe" || type === "bakery") { p.state = "eat"; p.t = rnd(5, 8); setBub(p, "eat");
      const front = walkPoint(plot), dir = new THREE.Vector3(plot.x - front.x, 0, plot.z - front.z).normalize(); p.g.position.copy(front.clone().add(dir.multiplyScalar(.45)));
      p.g.lookAt(plot.x, 0, plot.z); return; }
    if (type === "park" || (type === "stadium" && fest)) { p.state = "chat"; p.t = rnd(6, 10);
      const friend = people.find(o => o !== p && o.state === "chat" && o.at === plot && !o.pair);
      p.g.position.set(plot.x + rnd(-.4, .4), 0, plot.z + rnd(-.4, .4));
      if (friend) { p.pair = friend; friend.pair = p; p.g.position.copy(friend.g.position.clone().add(new THREE.Vector3(.45, 0, .1))); p.g.lookAt(friend.g.position); friend.g.lookAt(p.g.position); setBub(p, "chat"); friend.t = Math.max(friend.t, p.t); }
      else setBub(p, Math.random() < .5 ? "chat" : "love");
      return; }
    if (type === "house" || type === "office" || type === "school" || type === "tower") { p.state = "inside"; p.t = type === "house" && phase === "night" ? rnd(10, 20) : rnd(3, 7); p.g.visible = false; return; }
    p.state = "idle"; p.t = rnd(1, 3);
  }
  function stepPerson(p, dt, time) {
    const { legL, legR, body } = p.g.userData;
    if (p.state === "talk") { p.t -= dt; body.position.y = .38 + Math.abs(Math.sin(time * 6)) * .03; if (p.t <= 0) { setBub(p, null); chooseTrip(p); } return; }
    if (p.state === "walk") {
      const tgt = p.path[0]; if (!tgt) { arrive(p); return; }
      const pos = p.g.position, d = tgt.clone().sub(pos); d.y = 0; const dist = d.length();
      if (dist < .05) { p.path.shift(); return; }
      const v = Math.min(dist, p.speed * dt); pos.add(d.normalize().multiplyScalar(v));
      p.g.rotation.y = Math.atan2(d.x, d.z);
      const sw = Math.sin(time * 9 * p.speed); legL.rotation.x = sw * .6; legR.rotation.x = -sw * .6; body.position.y = .38 + Math.abs(sw) * .03;
      return;
    }
    legL.rotation.x = legR.rotation.x = 0;
    p.t -= dt;
    if (p.state === "eat") body.position.y = .38 + Math.abs(Math.sin(time * 4)) * .02;
    if (p.state === "chat" && p.bub) p.bub.visible = Math.sin(time * 2 + p.speed * 3) > -.2;
    if (p.t <= 0) {
      if (p.pair) { p.pair.pair = null; p.pair = null; }
      setBub(p, null); p.g.visible = true;
      if (p.state === "inside") p.g.position.copy(walkPoint(p.at));
      chooseTrip(p);
    }
  }
  function npcSay(i, secs = 6) { const p = people[i]; if (!p) return; if (p.pair) { p.pair.pair = null; p.pair = null; } p.path = []; p.g.visible = true;
    p.state = "talk"; p.t = secs; setBub(p, "chat"); const cp = cam.position.clone(); p.g.lookAt(cp.x, 0, cp.z); }

  // cars
  const cars = [];
  function makeCar() {
    const g = new THREE.Group(), col = pick(CARS);
    box(g, .5, .28, .95, M(col), 0, .24, 0); box(g, .42, .22, .5, M(0xdde8f0), 0, .48, -.05);
    for (const [x, z] of [[-.22, .3], [.22, .3], [-.22, -.3], [.22, -.3]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .06, 10), M(0x222222)); w.rotation.z = Math.PI / 2; w.position.set(x, .1, z); g.add(w); }
    const hl = new THREE.Mesh(new THREE.BoxGeometry(.4, .06, .03), BULB); hl.position.set(0, .26, .48); g.add(hl);
    const axis = Math.random() < .5 ? "x" : "z", dir = Math.random() < .5 ? 1 : -1, lane = .4 * dir;
    sc.add(g); return { g, axis, dir, lane, s: rnd(-HALF, HALF), v: rnd(1.6, 2.6) };
  }
  function syncCars(n) { while (cars.length < n) cars.push(makeCar()); while (cars.length > n) sc.remove(cars.pop().g); }
  function stepCar(c, dt) {
    c.s += c.dir * c.v * dt; if (c.s > HALF + 1) c.s = -HALF - 1; if (c.s < -HALF - 1) c.s = HALF + 1;
    c.g.visible = Math.abs(c.s) < HALF - .3;
    if (c.axis === "x") { c.g.position.set(c.s, 0, -c.lane); c.g.rotation.y = c.dir > 0 ? Math.PI / 2 : -Math.PI / 2; }
    else { c.g.position.set(c.lane, 0, c.s); c.g.rotation.y = c.dir > 0 ? 0 : Math.PI; }
  }

  // tips
  function setTips(n) { let have = people.filter(p => p.coin).length;
    for (const p of people) { if (have >= n) break; if (!p.coin) { p.coin = coinMesh(); p.g.add(p.coin); have++; } }
    if (n === 0) people.forEach(p => { if (p.coin) { p.g.remove(p.coin); p.coin = null; } }); }

  // day / night from the real clock
  let phase = "day";
  function applyTime() {
    const h = new Date().getHours() + new Date().getMinutes() / 60;
    phase = h >= 7 && h < 17 ? "day" : (h >= 17 && h < 19) || (h >= 5 && h < 7) ? "dusk" : "night";
    const P = { day: [.95, 2.1, 0xffe2b8, 0, .2, 1.05], dusk: [.6, 1.3, 0xffa36b, .55, 1.2, .95], night: [.28, .35, 0x9db4ff, 1, 2.2, .9] }[phase];
    hemi.intensity = P[0]; sun.intensity = P[1]; sun.color.set(P[2]); r.toneMappingExposure = P[5];
    sun.position.set(phase === "night" ? -10 : 12, 22, phase === "dusk" ? -8 : 6);
    for (const m of WINMATS) { m.emissive.set(P[3] ? 0xffffff : 0x000000); m.emissiveIntensity = P[3]; }
    HOUSEWIN.emissiveIntensity = P[3] * 1.2; BULB.emissiveIntensity = P[4];
    hooks.onPhase && hooks.onPhase(phase);
  }

  // Saturday festival: bunting over the roads and fireworks
  let fest = false, bunt = null; const sparks = []; let nextFw = 0;
  function buildBunting() { if (bunt) ground.remove(bunt); bunt = new THREE.Group(); const cols = [0xec6b62, 0xf2b25c, 0x6ad48f, 0x5f8df5, 0xb56cf0];
    for (const d of [3, 6, 9].filter(d => d < HALF)) for (const sg of [1, -1]) for (const ax of ["x", "z"]) { const n = 8;
      for (let k = 0; k < n; k++) { const f = new THREE.Mesh(new THREE.ConeGeometry(.12, .3, 3), new THREE.MeshStandardMaterial({ color: cols[k % 5], side: THREE.DoubleSide })); f.rotation.x = Math.PI;
        const t = -1.3 + k * 2.6 / (n - 1), y = 2.2 - Math.cos(t / 1.3 * Math.PI / 2) * .3; ax === "x" ? f.position.set(sg * d, y, t) : f.position.set(t, y, sg * d); bunt.add(f); } }
    ground.add(bunt); }
  function setFestival(on) { fest = !!on; if (fest) buildBunting(); else if (bunt) { ground.remove(bunt); bunt = null; } }
  function firework() { const c = new THREE.Color().setHSL(Math.random(), .9, .6), o = new THREE.Vector3(rnd(-HALF * .6, HALF * .6), rnd(9, 13), rnd(-HALF * .6, HALF * .6));
    for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.09, 5, 4), new THREE.MeshBasicMaterial({ color: c, transparent: true })); m.position.copy(o); sc.add(m);
      const v = new THREE.Vector3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize().multiplyScalar(rnd(2.5, 4)); sparks.push({ m, v, t: 0 }); } }

  // grow the island
  function setLevel(lv) { if (lv === level) return; level = lv; HALF = HALFS[level]; buildGround(); refreshTiles(); resize(); applyTime(); }

  // input
  let placing = null, drag = null, pinch = null, moved = false;
  const pts = new Map();
  canvas.addEventListener("pointerdown", e => { canvas.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved = false;
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z: zoom }; } else drag = { x: e.clientX, az }; });
  canvas.addEventListener("pointermove", e => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && pts.size === 2) { const [a, b] = [...pts.values()]; zoom = Math.min(2.6, Math.max(.7, pinch.z * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d)); placeCam(); moved = true; return; }
    if (drag) { const dx = e.clientX - drag.x; if (Math.abs(dx) > 4) moved = true; az = drag.az - dx * .008; placeCam(); } });
  const up = e => { const was = pts.has(e.pointerId); pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (!pts.size) { if (was && !moved) tap(e); drag = null; } };
  canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", e => { pts.delete(e.pointerId); drag = pinch = null; });
  canvas.addEventListener("wheel", e => { e.preventDefault(); zoom = Math.min(2.6, Math.max(.7, zoom * (e.deltaY < 0 ? 1.1 : .9))); placeCam(); }, { passive: false });
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
  function tap(e) {
    const rc = canvas.getBoundingClientRect(); v2.set((e.clientX - rc.left) / rc.width * 2 - 1, -((e.clientY - rc.top) / rc.height) * 2 + 1); ray.setFromCamera(v2, cam);
    if (placing === "d") { const h = ray.intersectObjects(dtiles.filter(t => t.visible), false)[0]; if (h) hooks.onPlaceDecor && hooks.onPlaceDecor(h.object.userData.dslot); return; }
    const coins = people.filter(p => p.coin && p.g.visible).map(p => p.coin.children[0]);
    const hc = ray.intersectObjects(coins, false)[0];
    if (hc) { const p = people.find(q => q.coin && q.coin.children[0] === hc.object); p.g.remove(p.coin); p.coin = null; hooks.onTip && hooks.onTip(); return; }
    if (!placing) { const meshes = []; people.forEach((p, i) => { if (p.g.visible) p.g.traverse(o => { if (o.isMesh) { o.userData.pi = i; meshes.push(o); } }); });
      ray.params.Mesh = {}; const hp = ray.intersectObjects(meshes, false)[0]; if (hp) { hooks.onNpc && hooks.onNpc(hp.object.userData.pi); return; } }
    const objs = []; sc.traverse(o => { if (o.isMesh && o.userData.plot != null && o.visible) objs.push(o); });
    const h = ray.intersectObjects(objs, false)[0]; if (!h) return;
    const i = h.object.userData.plot;
    if (placing === "b") { if (!blds[i] && PLOTS[i].lv <= level) hooks.onPlace && hooks.onPlace(i); return; }
    if (blds[i]) hooks.onSelect && hooks.onSelect(i);
  }
  function setPlacing(kind) { placing = kind; refreshTiles(); }

  // loop
  let raf = 0, last = performance.now(), alive = true, pulse = 0, clock = 0;
  function frame(now) {
    if (!alive) return; raf = requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000); last = now; const time = now / 1000;
    for (const p of people) stepPerson(p, dt, time);
    for (const c of cars) stepCar(c, dt);
    for (let i = raise.length - 1; i >= 0; i--) { const a = raise[i]; a.t += dt / .9; const k = Math.min(1, a.t), s = .01 + (1 - Math.pow(1 - k, 3)) * .99 + Math.sin(k * Math.PI) * .08;
      if (a.all) a.g.scale.setScalar(s); else a.g.scale.y = s; if (k >= 1) { a.all ? a.g.scale.setScalar(1) : a.g.scale.y = 1; raise.splice(i, 1); } }
    for (let i = puffs.length - 1; i >= 0; i--) { const q = puffs[i]; q.t += dt; q.s.position.addScaledVector(q.v, dt); q.s.scale.setScalar(1 + q.t * 2); q.s.material.opacity = Math.max(0, .9 - q.t); if (q.t > .9) { sc.remove(q.s); puffs.splice(i, 1); } }
    people.forEach(p => { if (p.coin) { p.coin.rotation.y += dt * 3; p.coin.position.y = 1.35 + Math.sin(time * 3) * .05; } });
    Object.values(decs).forEach(d => { if (d.group.userData.spin) d.group.userData.spin.position.y = .9 + Math.sin(time * 3) * .05; });
    if (placing) { pulse += dt; const o = .55 + Math.sin(pulse * 5) * .3; tiles.forEach((t, i) => { if (placing === "b" && !blds[i]) t.material.opacity = o; }); dtiles.forEach(t => t.material.opacity = o); }
    if (fest && time > nextFw) { nextFw = time + rnd(.8, 2); firework(); }
    for (let i = sparks.length - 1; i >= 0; i--) { const q = sparks[i]; q.t += dt; q.v.y -= 2.2 * dt; q.m.position.addScaledVector(q.v, dt); q.m.material.opacity = Math.max(0, 1 - q.t / 1.4); if (q.t > 1.4) { sc.remove(q.m); sparks.splice(i, 1); } }
    clock += dt; if (clock > 30) { clock = 0; applyTime(); }
    r.render(sc, cam);
  }
  buildGround();
  const ro = new ResizeObserver(resize); ro.observe(canvas); resize(); applyTime();
  raf = requestAnimationFrame(frame);
  return {
    setBuildings, setDecor, setPlacing, syncCars, setTips, setLevel, setFestival, npcSay,
    phase: () => phase,
    pause() { alive = false; cancelAnimationFrame(raf); },
    resume() { if (alive) return; alive = true; last = performance.now(); applyTime(); raf = requestAnimationFrame(frame); },
    destroy() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); r.dispose(); }
  };
}
