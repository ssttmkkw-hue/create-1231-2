// The house around the long chain: three rooms in a row (study, dining room, living room) seen from above with the
// ceiling off. Everything here is scenery: nothing collides with the dominoes, and nothing is placed within reach of them.
// `A` holds the anchors the course recorded while it was laid out (see buildCourse in newyear.js).
const PI = Math.PI, FONT = '"PingFang SC", "HarmonyOS Sans SC", "MiSans", "Noto Sans SC", "Microsoft YaHei", "Songti SC", sans-serif';
const cache = {};   // canvas textures are made once and kept between replays

function tex(T, key, w, h, draw, rep) {
  if (!cache[key]) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    if (rep) t.wrapS = t.wrapT = T.RepeatWrapping;
    cache[key] = t;
  }
  return cache[key];
}
const rnd = (() => { let s = 20270101; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); })();

// ---- floor and paper textures ----
function planks(g, s, tones, line) {
  const rows = 8, ph = s / rows;
  for (let r = 0; r < rows; r++) {
    let x = -rnd() * s * 0.5;
    while (x < s) {
      const w = s * (0.3 + rnd() * 0.3); g.fillStyle = tones[(rnd() * tones.length) | 0]; g.fillRect(x, r * ph, w, ph);
      g.globalAlpha = 0.06; for (let k = 0; k < 5; k++) { g.fillStyle = rnd() < 0.5 ? '#000' : '#fff'; g.fillRect(x, r * ph + rnd() * ph, w, 1 + rnd() * 2); } g.globalAlpha = 1;
      g.fillStyle = line; g.fillRect(x, r * ph, 2, ph); x += w;
    }
    g.fillStyle = line; g.fillRect(0, r * ph, s, 2);
  }
}
function tiles(g, s) {
  const n = 4, c = s / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    g.fillStyle = (i + j) % 2 ? '#efe4d2' : '#e2d2bb'; g.fillRect(i * c, j * c, c, c);
    g.globalAlpha = 0.05; for (let k = 0; k < 14; k++) { g.fillStyle = rnd() < 0.5 ? '#7a5a40' : '#fff'; g.beginPath(); g.arc(i * c + rnd() * c, j * c + rnd() * c, 2 + rnd() * 10, 0, 7); g.fill(); } g.globalAlpha = 1;
  }
  g.strokeStyle = '#c9b79d'; g.lineWidth = 4; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * c, 0); g.lineTo(i * c, s); g.moveTo(0, i * c); g.lineTo(s, i * c); g.stroke(); }
}
function roundRug(g, s) {
  const c = s / 2;
  const ring = (r, col) => { g.fillStyle = col; g.beginPath(); g.arc(c, c, r * c, 0, 7); g.fill(); };
  g.clearRect(0, 0, s, s); ring(0.99, '#e9c46a'); ring(0.95, '#a8232f'); ring(0.86, '#e9c46a'); ring(0.84, '#b92a36');
  g.fillStyle = '#e9c46a'; for (let i = 0; i < 24; i++) { const a = i / 24 * PI * 2; g.beginPath(); g.arc(c + Math.cos(a) * c * 0.9, c + Math.sin(a) * c * 0.9, s * 0.012, 0, 7); g.fill(); }
  g.globalAlpha = 0.5; ring(0.2, '#e9c46a'); g.globalAlpha = 1; ring(0.17, '#b92a36');
}
function rectRug(g, w, h, a, b, c2) {
  g.fillStyle = a; g.fillRect(0, 0, w, h); g.strokeStyle = b; g.lineWidth = w * 0.03; g.strokeRect(w * 0.05, w * 0.05, w - w * 0.1, h - w * 0.1);
  g.strokeStyle = c2; g.lineWidth = w * 0.008; g.strokeRect(w * 0.09, w * 0.09, w - w * 0.18, h - w * 0.18);
  g.globalAlpha = 0.07; for (let i = 0; i < 400; i++) { g.fillStyle = rnd() < 0.5 ? '#000' : '#fff'; g.fillRect(rnd() * w, rnd() * h, 3, 3); } g.globalAlpha = 1;
}
// a vertical couplet: gold characters on red paper
function couplet(g, w, h, text) {
  g.fillStyle = '#c8202c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f2c14e'; g.lineWidth = w * 0.05; g.strokeRect(w * 0.07, w * 0.07, w * 0.86, h - w * 0.14);
  g.fillStyle = '#ffd978'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${Math.round(w * 0.62)}px ${FONT}`;
  [...text].forEach((ch, i) => g.fillText(ch, w / 2, h * (i + 0.5) / text.length * 0.9 + h * 0.05));
}
// the diamond with one big character
function diamond(g, s, ch) {
  g.clearRect(0, 0, s, s); g.save(); g.translate(s / 2, s / 2); g.rotate(PI / 4);
  const r = s * 0.34; g.fillStyle = '#c8202c'; g.fillRect(-r, -r, r * 2, r * 2); g.strokeStyle = '#f2c14e'; g.lineWidth = s * 0.02; g.strokeRect(-r * 0.88, -r * 0.88, r * 1.76, r * 1.76); g.restore();
  g.fillStyle = '#ffd978'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${Math.round(s * 0.42)}px ${FONT}`; g.fillText(ch, s / 2, s * 0.52);
}

export function buildHome(B, G, A) {
  const T = G.THREE, yA = A.study[0], yB = A.door1, yC = A.door2, yD = A.end, HW = 12.5, WH = 3.3;
  G.homeA = A;
  // ---- clearances: the route, the gadgets and whatever has been placed so far ----
  const keep = [...A.keep.map(k => [k[0], k[1], k[2] || 0.55])];
  const free = (x, z, r) => { for (const k of keep) if (Math.hypot(k[0] - x, k[1] - z) < r + k[2]) return false; return true; };
  const claim = (x, z, r) => keep.push([x, z, r]);
  // try a spot; if it is taken, slide away from the route until it is free
  const spot = (x, z, r) => { const sg = z >= pathZ(x) ? 1 : -1; for (let i = 0; i < 14; i++) { const zz = z + sg * i * 0.4; if (Math.abs(zz) < HW - r - 0.4 && free(x, zz, r)) { claim(x, zz, r); return zz; } } return null; };
  const pathZ = x => { let best = 1e9, z = 0; for (const p of A.path) { const d = Math.abs(p[0] - x); if (d < best) { best = d; z = p[1]; } } return z; };

  // ---- small builders ----
  const box = (x, y, z, sx, sy, sz, color, h = 0) => B.slab(x, y, z, sx, sy, sz, { color, ghost: true, noBounds: true, h });
  const add = (kind, sx, sy, sz, color, p, o = {}) => B.deco(B.mesh(kind, sx, sy, sz, color, { p, ...o }));
  const plane = (x, z, w, d, map, o = {}) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshStandardMaterial({ map, roughness: o.rough ?? 0.75, metalness: 0, transparent: !!o.alpha, alphaTest: o.alpha ? 0.5 : 0 }));
    m.rotation.x = -PI / 2; m.rotation.z = o.rot || 0; m.position.set(x, o.y ?? 0.012, z); m.receiveShadow = true; G.sceneGroup.add(m); return m;
  };
  const floor = (x0, x1, map, tile, rough) => {
    const g = new T.PlaneGeometry(x1 - x0, HW * 2), uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (x1 - x0) / tile, uv.getY(i) * HW * 2 / tile);
    const m = new T.Mesh(g, new T.MeshStandardMaterial({ map, roughness: rough, metalness: 0 }));
    m.rotation.x = -PI / 2; m.position.set((x0 + x1) / 2, 0, 0); m.receiveShadow = true; G.sceneGroup.add(m);
  };
  // paper on a wall that faces the camera (the -x side of a cross wall)
  const paper = (x, y, z, w, h, map) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map, roughness: 0.8, transparent: true, alphaTest: 0.4 }));
    m.rotation.y = -PI / 2; m.position.set(x, y, z); G.sceneGroup.add(m);
  };

  // ---- floors ----
  const oak = tex(T, 'oak', 1024, 1024, (g, s) => planks(g, s, ['#c9935a', '#d6a26a', '#bf8750', '#cf9c63', '#c38e58', '#dbab74'], 'rgba(90,55,25,0.45)'), true);
  const walnut = tex(T, 'walnut', 1024, 1024, (g, s) => planks(g, s, ['#8a5a3c', '#946242', '#7f5236', '#9a6a48', '#855638'], 'rgba(40,22,10,0.5)'), true);
  const tile = tex(T, 'tile', 512, 512, tiles, true);
  floor(yA, yB, oak, 12, 0.6); floor(yB, yC, tile, 8, 0.42); floor(yC, yD, walnut, 12, 0.55);
  // ---- walls: two long ones, two with doorways, and the two ends ----
  const WALL = '#f1e6d3', SKIRT = '#b98a5e', POST = '#a8693c', DW = 3.0;
  for (const z of [-HW, HW]) { box((yA + yD) / 2, WH / 2, z + Math.sign(z) * 0.15, yD - yA + 0.6, WH, 0.3, WALL); box((yA + yD) / 2, 0.18, z - Math.sign(z) * 0.03, yD - yA, 0.36, 0.08, SKIRT); }
  box(yA - 0.15, WH / 2, 0, 0.3, WH, HW * 2, WALL); box(yD + 0.15, WH / 2, 0, 0.3, WH, HW * 2, WALL);
  const bulbs = [];
  const doorway = (x, left, right) => {
    for (const sg of [-1, 1]) {
      box(x, WH / 2, sg * (HW + DW) / 2, 0.3, WH, HW - DW, WALL); box(x - 0.17, 0.18, sg * (HW + DW) / 2, 0.06, 0.36, HW - DW, SKIRT);
      box(x, WH / 2 + 0.1, sg * DW, 0.5, WH + 0.2, 0.34, POST);
      claim(x, sg * (DW + 0.2), 0.5); for (let z = DW + 1; z < HW; z += 1) claim(x, sg * z, 0.6);
    }
    box(x, 0.03, 0, 0.5, 0.06, DW * 2, POST);   // the sill
    paper(x - 0.17, 1.9, -DW - 1.0, 0.8, 2.9, tex(T, 'cp' + left, 128, 464, (g, w, h) => couplet(g, w, h, left)));
    paper(x - 0.17, 1.9, DW + 1.0, 0.8, 2.9, tex(T, 'cp' + right, 128, 464, (g, w, h) => couplet(g, w, h, right)));
    for (const sg of [-1, 1]) paper(x - 0.17, 1.9, sg * (DW + 4.2), 2.3, 2.3, tex(T, 'fu', 256, 256, (g, s) => diamond(g, s, '福')));
    // a string of little lanterns across the opening
    const n = 9;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1), z = (u * 2 - 1) * (DW - 0.25), y = WH + 0.15 - Math.sin(u * PI) * 0.75;
      const m = new T.MeshStandardMaterial({ color: '#c8202c', emissive: '#ff5a2a', emissiveIntensity: 0.05, roughness: 0.5 });
      const b = new T.Mesh(B.mesh('ball', 1, 1, 1, '#fff').geometry, m); b.scale.set(0.2, 0.25, 0.2); b.position.set(x - 0.3, y, z); b.userData.shared = true; G.sceneGroup.add(b);
      bulbs.push({ x: x - 4 + i * 0.25, m, on: 0, max: 1.5 });
    }
  };
  doorway(yB, '岁岁平安', '年年有余'); doorway(yC, '喜迎新春', '福满人间');
  // the far wall of the living room
  paper(yD - 0.02, 1.9, 0, 2.6, 2.6, tex(T, 'chun', 256, 256, (g, s) => diamond(g, s, '春')));
  paper(yD - 0.02, 1.9, -3.2, 0.8, 2.9, tex(T, 'cp万事如意', 128, 464, (g, w, h) => couplet(g, w, h, '万事如意')));
  paper(yD - 0.02, 1.9, 3.2, 0.8, 2.9, tex(T, 'cp恭喜发财', 128, 464, (g, w, h) => couplet(g, w, h, '恭喜发财')));

  // ---- things ----
  const WOOD = '#b9814f', DARK = '#7a4f30';
  const table = (x, z, w, d, hgt, color, leg = 0.28) => {
    box(x, hgt - 0.11, z, w, 0.22, d, color);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(x + sx * (w / 2 - 0.3), (hgt - 0.22) / 2, z + sz * (d / 2 - 0.3), leg, hgt - 0.22, leg, color);
  };
  const chair = (x, z, h, color = WOOD) => {   // h: the way the sitter faces
    const c = Math.cos(h), s = Math.sin(h);
    box(x, 1.5, z, 1.5, 0.14, 1.5, color, h);
    for (const a of [-1, 1]) for (const b of [-1, 1]) box(x + (a * c - b * s) * 0.62, 0.72, z + (a * s + b * c) * 0.62, 0.14, 1.44, 0.14, color, h);
    box(x - c * 0.68, 2.35, z - s * 0.68, 0.14, 1.6, 1.5, color, h);
    box(x, 1.6, z, 1.2, 0.1, 1.2, '#c8202c', h);
  };
  const lanterns = [];
  const lantern = (x, z, s = 1) => {
    const m = new T.MeshStandardMaterial({ color: '#c8202c', emissive: '#ff4a22', emissiveIntensity: 0.04, roughness: 0.45 });
    const body = new T.Mesh(B.mesh('ball', 1, 1, 1, '#fff').geometry, m); body.userData.shared = true; body.scale.set(0.52 * s, 0.44 * s, 0.52 * s); body.position.set(x, 0.62 * s, z); body.castShadow = true; G.sceneGroup.add(body);
    add('cyl', 0.24 * s, 0.1 * s, 0.24 * s, '#e9b949', [x, 1.06 * s, z], { metal: 0.6, rough: 0.35 }); add('cyl', 0.24 * s, 0.18 * s, 0.24 * s, '#e9b949', [x, 0.09 * s, z], { metal: 0.6, rough: 0.35 });
    lanterns.push({ x, m, on: 0, max: 1.25 });
  };
  const kumquat = (x, z, s = 1) => {
    add('cyl', 0.5 * s, 0.7 * s, 0.5 * s, '#b5523a', [x, 0.35 * s, z]); add('cyl', 0.08 * s, 0.9 * s, 0.08 * s, '#6b4a2a', [x, 1.1 * s, z]);
    add('ball', 0.85 * s, 0.95 * s, 0.85 * s, '#2f7d46', [x, 2.1 * s, z], { rough: 0.9 }); add('ball', 0.6 * s, 0.6 * s, 0.6 * s, '#3a8f52', [x, 2.9 * s, z], { rough: 0.9 });
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = (0.72 + (i % 3) * 0.08) * s, y = (1.6 + (i % 5) * 0.3) * s; add('ball', 0.12 * s, 0.12 * s, 0.12 * s, '#ffa51f', [x + Math.cos(a) * r, y, z + Math.sin(a) * r], { cast: false }); }
    for (let i = 0; i < 3; i++) { const a = 1 + i * 2.1; box(x + Math.cos(a) * 0.9 * s, (2.2 - i * 0.25) * s, z + Math.sin(a) * 0.9 * s, 0.03, 0.34 * s, 0.2 * s, '#d8232f', a); }
  };
  const gift = (x, z, s, color, ribbon = '#ffd66b', h = 0.3) => { box(x, s / 2, z, s, s, s, color, h); box(x, s / 2, z, s * 1.02, s * 1.02, s * 0.16, ribbon, h); box(x, s / 2, z, s * 0.16, s * 1.02, s * 1.02, ribbon, h); add('ball', s * 0.16, s * 0.1, s * 0.16, ribbon, [x, s + 0.04, z]); };
  const books = (x, y, z, n, h0 = 0) => { const cs = ['#2f6fb7', '#d8433f', '#e0a526', '#2f9e6f', '#7a5ab8', '#f4ead6']; for (let i = 0; i < n; i++) box(x + (rnd() - 0.5) * 0.12, y + 0.11 + i * 0.22, z + (rnd() - 0.5) * 0.12, 1.25, 0.21, 0.9, cs[(i * 3 + (x | 0)) % cs.length], h0 + (rnd() - 0.5) * 0.5); };
  const cushion = (x, z, color) => { add('cyl', 1.0, 0.3, 1.0, color, [x, 0.15, z], { rough: 0.95 }); add('cyl', 0.2, 0.32, 0.2, '#ffd66b', [x, 0.16, z], { rough: 0.9 }); };
  const slippers = (x, z, h) => { for (const a of [-0.28, 0.28]) box(x - Math.sin(h) * a, 0.07, z + Math.cos(h) * a, 0.85, 0.14, 0.36, '#e86a7a', h); };
  const blocks = (x, z) => { const cs = ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#f78c6b']; for (let i = 0; i < 6; i++) box(x + (rnd() - 0.5) * 1.6, 0.2 + (i === 5 ? 0.4 : 0), z + (rnd() - 0.5) * 1.6, 0.4, 0.4, 0.4, cs[i % 5], rnd() * 3); };
  const at = (x, z, r, fn) => { const zz = spot(x, z, r); if (zz != null) fn(x, zz); };

  // ===== the study =====
  {
    const d = A.desk, cx = (d.x0 + d.x1) / 2;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(cx + sx * (d.x1 - d.x0) / 2 * 0.93, (d.y - 0.2) / 2, d.z + sz * 1.75, 0.3, d.y - 0.2, 0.3, WOOD);
    box(cx, d.y - 0.75, d.z - 1.9, d.x1 - d.x0 - 0.6, 0.9, 0.12, DARK);   // modesty panel
    claim(cx, d.z, 5.6);
    // on the desk: a lamp, a pile of books, a mug of pencils, an open notebook
    const lx = d.x0 + 0.9, lz = d.z - 1.45;
    add('cyl', 0.36, 0.08, 0.36, '#3a3f4b', [lx, d.y + 0.04, lz]); add('cyl', 0.05, 1.5, 0.05, '#3a3f4b', [lx, d.y + 0.8, lz]);
    add('cone', 0.6, 0.55, 0.6, '#ffd98a', [lx, d.y + 1.6, lz], { extra: { emissive: '#ffb347', emissiveIntensity: 0.9 }, cast: false });
    books(d.x0 + 3.0, d.y, d.z - 1.4, 3, 0.2);
    add('cyl', 0.26, 0.5, 0.26, '#e8f0f4', [d.x0 + 5.2, d.y + 0.25, d.z + 1.45]);
    for (let i = 0; i < 3; i++) add('cyl', 0.035, 0.7, 0.035, ['#f2b134', '#ef476f', '#118ab2'][i], [d.x0 + 5.12 + i * 0.08, d.y + 0.6, d.z + 1.4 + (i % 2) * 0.1], { rot: [0.25 - i * 0.2, 0, 0.2 * (i - 1)] });
    box(d.x0 + 7.2, d.y + 0.03, d.z + 1.35, 1.3, 0.05, 0.95, '#fbf7ee', 0.15); box(d.x0 + 1.6, d.y + 0.03, d.z + 1.5, 0.9, 0.05, 0.6, '#d8232f', -0.3);
    chair(cx - 0.6, d.z + 3.6, -PI / 2);
    claim(cx - 0.6, d.z + 3.6, 1.6);
    // a bookcase against the wall
    for (const bx of [cx + 9, cx + 15]) {
      box(bx, 1.7, -HW + 0.75, 4.6, 3.4, 1.1, DARK);
      for (let s2 = 0; s2 < 3; s2++) for (let i = 0; i < 9; i++) box(bx - 1.9 + i * 0.47, 0.75 + s2 * 1.05, -HW + 1.33, 0.36, 0.7 + rnd() * 0.2, 0.1, ['#2f6fb7', '#d8433f', '#e0a526', '#2f9e6f', '#7a5ab8', '#f4ead6'][(i * 5 + s2 * 2) % 6], PI / 2 * 0);
    }
    // rug under the first floor run
    const rx = (A.run1[0] + A.run1[1]) / 2;
    plane(rx - 1, 1.4, A.run1[1] - A.run1[0] - 4, 11.5, tex(T, 'rugA', 768, 384, (g, w, h) => rectRug(g, w, h, '#3f6f8f', '#e9d8b0', '#e9d8b0')));
    at(A.run1[0] + 2.5, -3.6, 1.2, (x, z) => cushion(x, z, '#d8433f'));
    at(A.run1[0] + 7, 6.8, 1.0, (x, z) => slippers(x, z, 0.5));
    at(A.run1[0] + 12, -4.6, 1.3, (x, z) => blocks(x, z));
    at(A.run1[0] + 17, 5.6, 1.3, (x, z) => kumquat(x, z, 0.9));
    at(A.run1[0] + 21.5, -4.4, 1.2, (x, z) => books(x, 0, z, 4));
    at(A.books[0] + 1.5, 3.4, 1.2, (x, z) => books(x, 0, z, 3, 0.6));
    at(A.books[0] + 2.5, -3.6, 1.2, (x, z) => cushion(x, z, '#e0a526'));
    at(A.cannon - 0.4, -3.4, 1.0, (x, z) => blocks(x, z));
  }
  // ===== the dining room =====
  {
    const [t0, t1] = A.train, tx = (t0 + t1) / 2 - 1.2, tz = 5.3;
    table(tx, tz, 8.6, 4.6, 2.9, '#a86a3c', 0.34); claim(tx - 3, tz, 2.6); claim(tx, tz, 2.6); claim(tx + 3, tz, 2.6);
    plane(tx, tz, 7.4, 1.5, tex(T, 'runner', 256, 64, (g, w, h) => rectRug(g, w, h, '#c8202c', '#f2c14e', '#f2c14e')), { y: 2.915 });
    // the New Year's Eve dinner
    add('cyl', 0.95, 0.5, 0.95, '#c9a227', [tx, 3.15, tz], { metal: 0.7, rough: 0.3 }); add('cyl', 0.82, 0.06, 0.82, '#d8432f', [tx, 3.41, tz], { rough: 0.4 });
    const dish = (x, z, r, food) => { add('cyl', r, 0.07, r, '#fbf7ee', [x, 2.94, z], { rough: 0.3 }); add('cyl', r * 0.68, 0.14, r * 0.68, food, [x, 3.02, z], { rough: 0.7 }); };
    dish(tx - 2.6, tz - 0.9, 0.62, '#e98a3c'); dish(tx - 2.4, tz + 1.0, 0.62, '#6fae4f'); dish(tx + 2.5, tz - 1.0, 0.62, '#f2e2b0'); dish(tx + 2.7, tz + 0.9, 0.62, '#c8553c');
    dish(tx - 1.1, tz + 1.5, 0.45, '#f6efe0'); dish(tx + 1.1, tz - 1.6, 0.45, '#f6efe0'); dish(tx - 3.7, tz, 0.4, '#ffd166'); dish(tx + 3.8, tz, 0.4, '#f6efe0');
    for (const [dx, dz, h] of [[-2.2, 3.1, -PI / 2], [2.2, 3.1, -PI / 2], [-5.3, 0, 0], [5.3, 0, PI]]) { chair(tx + dx, tz + dz, h, '#8a5a3c'); claim(tx + dx, tz + dz, 1.3); }
    // a sideboard on the other wall, with a rice cooker and oranges
    box(tx + 2, 1.2, -HW + 0.9, 7, 2.4, 1.4, '#8a5a3c'); add('cyl', 0.6, 0.8, 0.6, '#f4f1ea', [tx + 0.5, 2.8, -HW + 0.95], { rough: 0.3 });
    for (let i = 0; i < 5; i++) add('ball', 0.2, 0.2, 0.2, '#ffa51f', [tx + 3.4 + (i % 3) * 0.4 - (i > 2 ? -0.2 : 0), 2.6 + (i > 2 ? 0.32 : 0), -HW + 0.95], { cast: false });
    at(A.funnel + 0.5, -5.2, 1.3, (x, z) => kumquat(x, z, 1));
    at(t0 + 3, -3.6, 1.1, (x, z) => gift(x, z, 1.1, '#d8232f'));
    at(t0 + 8.5, -5.0, 1.0, (x, z) => slippers(x, z, 2.2));
    const r0 = A.run2[0], r1 = A.run2[1];
    plane((r0 + r1) / 2, -1.2, r1 - r0 - 3, 9.5, tex(T, 'rugB', 768, 384, (g, w, h) => rectRug(g, w, h, '#b9482f', '#f0dcae', '#f0dcae')));
    at(r0 + 3, 4.2, 1.2, (x, z) => blocks(x, z));
    at(r0 + 8, -5.6, 1.2, (x, z) => cushion(x, z, '#2f9e6f'));
    at(r0 + 12.5, 4.6, 1.3, (x, z) => { gift(x, z, 1.2, '#2f6fb7'); gift(x + 0.2, z + 1.3, 0.8, '#e0a526', '#d8232f', 0.9); });
    at(r0 + 18, -5.2, 1.3, (x, z) => kumquat(x, z, 0.85));
  }
  // ===== the living room =====
  {
    at(A.gift - 2.5, 5.4, 1.2, (x, z) => gift(x, z, 1.3, '#2f9e6f'));
    at(A.gift + 1.5, -5.6, 1.1, (x, z) => gift(x, z, 1.0, '#7a5ab8'));
    at(A.gift + 5.5, 4.6, 1.3, (x, z) => kumquat(x, z, 1));
    const [a0, a1] = A.alley;
    plane((a0 + a1) / 2 + 0.6, 0, a1 - a0 + 4.6, 8.6, tex(T, 'rugC', 768, 512, (g, w, h) => rectRug(g, w, h, '#efe2c6', '#c8202c', '#e9b949')));
    plane(A.rug, 0, 11.6, 11.6, tex(T, 'rugR', 512, 512, roundRug), { alpha: true, y: 0.014 });
    claim(A.rug, 0, 5.9);
    // sofa and tea table on one side of the rug, the television on the other
    const sx = A.rug, sz = -HW + 1.5;
    box(sx, 0.55, sz, 8.4, 1.1, 2.4, '#c96f4a'); box(sx, 1.5, sz - 0.9, 8.4, 1.6, 0.6, '#b9603f'); for (const s2 of [-1, 1]) box(sx + s2 * 4.5, 0.95, sz, 0.7, 1.9, 2.4, '#b9603f');
    for (const s2 of [-1, 0, 1]) box(sx + s2 * 2.6, 1.3, sz + 0.2, 1.3, 0.36, 1.3, ['#ffd166', '#d8232f', '#ffd166'][s2 + 1], 0.4);
    box(sx, 0.9, HW - 0.8, 9, 1.8, 1.2, DARK); box(sx, 3.3, HW - 0.5, 6.4, 3.0, 0.25, '#1b1d24'); box(sx, 3.3, HW - 0.66, 6.0, 2.6, 0.06, '#30405c');
    // pots and presents beside the last stretch
    const s0 = A.slalom[0], s1 = A.slalom[1], n = Math.max(1, Math.round((s1 - s0) / 4.5));
    for (let i = 0; i < n; i++) {
      const x = s0 + (i + 0.5) * (s1 - s0) / n, z = pathZ(x), side = i % 2 ? 1 : -1;
      at(x, z + side * 2.6, 1.2, (px, pz) => (i % 2 === 0 ? kumquat(px, pz, 0.9) : gift(px, pz, 1.25, '#2f6fb7')));
    }
    // the picture falls onto a dark mat with a gold line round it
    const p = A.panel, mx0 = p.x0 - 1.5, mx1 = p.x1 - 0.15, mz = p.z0 + 0.62;
    plane((mx0 + mx1) / 2, 0, mx1 - mx0, mz * 2, tex(T, 'mat', 512, 512, (g, w, h) => { g.fillStyle = '#1d2238'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e9b949'; g.lineWidth = 5; g.strokeRect(5, 5, w - 10, h - 10); }), { rough: 0.9 });
    for (const sg of [-1, 1]) for (const u of [0.2, 0.5, 0.8]) { const x = p.x0 + (p.x1 - p.x0) * u; lantern(x, sg * (p.z0 + 2.5), 1.15); lanterns[lanterns.length - 1].x = p.x0 - 6 + u * 14; }
    for (const sg of [-1, 1]) kumquat(p.x1 + 4.4, sg * 7, 1.25);
  }
  // ---- floor lanterns along the whole route: each one lights as the chain reaches it ----
  for (let x = A.run1[0] - 1, i = 0; x < A.panel.Sx - 3; x += 8.5, i++) {
    const side = i % 2 ? 1 : -1, z = spot(x, pathZ(x) + side * 2.3, 0.75);
    if (z != null) lantern(x, z);
  }
  B.onFrame(dt => {
    const fx = G.front.x, run = G.state === 'running' || G.state === 'done';
    for (const L of lanterns) { const goal = run && fx > L.x - 1.5 ? 1 : 0; if (L.on !== goal) { L.on += Math.sign(goal - L.on) * Math.min(Math.abs(goal - L.on), dt * 2.5); L.m.emissiveIntensity = 0.04 + L.on * L.max; } }
    for (const L of bulbs) { const goal = run && fx > L.x ? 1 : 0; if (L.on !== goal) { L.on += Math.sign(goal - L.on) * Math.min(Math.abs(goal - L.on), dt * 4); L.m.emissiveIntensity = 0.05 + L.on * L.max; } }
  });
}
