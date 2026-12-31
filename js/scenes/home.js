// The home around the long chain, seen from above with the ceiling off: study, dining room and kitchen along the first
// leg, the hall (with a bedroom off it) along the second, the living room along the third. Rooms are narrow enough that
// the furniture stands right beside the route. Everything here is scenery: nothing collides with the dominoes.
// `A` holds the anchors the course recorded while it was laid out (see buildCourse in newyear.js): the three frames
// FA, FB, FC and, for each leg, positions in that leg's own frame (x along the route, +z to the right of the screen).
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

// white-based grain and weave, so a material's colour tints them
function grainTex(g, s) {
  g.fillStyle = '#fff'; g.fillRect(0, 0, s, s);
  for (let i = 0; i < 90; i++) {
    const y = rnd() * s, a = 0.05 + rnd() * 0.13; g.strokeStyle = `rgba(70,40,15,${a})`; g.lineWidth = 0.6 + rnd() * 2.2; g.beginPath(); g.moveTo(0, y);
    for (let x = 0; x <= s; x += s / 8) g.lineTo(x, y + Math.sin(x * 0.02 + i) * 3 + (rnd() - 0.5) * 2); g.stroke();
  }
  for (let i = 0; i < 3; i++) { g.strokeStyle = 'rgba(60,30,10,0.18)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(rnd() * s, rnd() * s, 10 + rnd() * 8, 4 + rnd() * 3, 0, 0, 7); g.stroke(); }
}
function weaveTex(g, s) {
  g.fillStyle = '#fff'; g.fillRect(0, 0, s, s);
  for (let i = 0; i < 2600; i++) { g.fillStyle = rnd() < 0.5 ? 'rgba(0,0,0,0.07)' : 'rgba(255,255,255,0.5)'; g.fillRect(rnd() * s, rnd() * s, 2, 2); }
  g.strokeStyle = 'rgba(0,0,0,0.05)'; g.lineWidth = 1; for (let i = 0; i < s; i += 4) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, s); g.moveTo(0, i); g.lineTo(s, i); g.stroke(); }
}
function ktiles(g, s) {
  const n = 4, c = s / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    g.fillStyle = (i + j) % 2 ? '#e9eef0' : '#b9cbd2'; g.fillRect(i * c, j * c, c, c);
    g.globalAlpha = 0.05; for (let k = 0; k < 10; k++) { g.fillStyle = rnd() < 0.5 ? '#3a5560' : '#fff'; g.beginPath(); g.arc(i * c + rnd() * c, j * c + rnd() * c, 2 + rnd() * 9, 0, 7); g.fill(); } g.globalAlpha = 1;
  }
  g.strokeStyle = '#8fa3ab'; g.lineWidth = 3; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * c, 0); g.lineTo(i * c, s); g.moveTo(0, i * c); g.lineTo(s, i * c); g.stroke(); }
}
function felt(g, w, h) {
  g.fillStyle = '#1e5a48'; g.fillRect(0, 0, w, h);
  g.globalAlpha = 0.08; for (let i = 0; i < 1800; i++) { g.fillStyle = rnd() < 0.5 ? '#000' : '#9fe0c0'; g.fillRect(rnd() * w, rnd() * h, 2, 2); } g.globalAlpha = 1;
  g.strokeStyle = '#e9c46a'; g.lineWidth = 5; g.strokeRect(10, 10, w - 20, h - 20); g.lineWidth = 1.5; g.strokeRect(20, 20, w - 40, h - 40);
}
// the television: the countdown show, a minute before midnight
function screen(g, w, h) {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0b1030'); gr.addColorStop(1, '#3a1650'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (const [cx, cy, col] of [[52, 34, '#ffd27a'], [206, 30, '#ff7ba6'], [128, 22, '#8fd0ff']]) for (let i = 0; i < 30; i++) { const a = i / 30 * PI * 2, r = 8 + (i % 3) * 7; g.fillStyle = col; g.fillRect(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 2.5, 2.5); }
  g.fillStyle = '#ffe9a8'; g.font = '700 54px ui-monospace, Menlo, Consolas, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('23:59', w / 2, h * 0.66);
}
function bannerTex(g, w, h) {
  g.fillStyle = '#141a46'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e9b949'; g.lineWidth = 6; g.strokeRect(7, 7, w - 14, h - 14);
  g.fillStyle = '#ffd978'; g.font = '800 ' + Math.round(h * 0.5) + 'px Georgia, "Times New Roman", serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('HAPPY NEW YEAR', w / 2, h * 0.54);
  g.fillStyle = '#fff6d8'; for (const [x, y] of [[0.045, 0.3], [0.955, 0.3], [0.06, 0.74], [0.94, 0.74]]) { g.beginPath(); g.arc(w * x, h * y, h * 0.045, 0, PI * 2); g.fill(); }
}
function clockTex(g, s) {
  const c = s / 2; g.clearRect(0, 0, s, s);
  g.fillStyle = '#d9a63a'; g.beginPath(); g.arc(c, c, c - 2, 0, PI * 2); g.fill();
  g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(c, c, c * 0.84, 0, PI * 2); g.fill();
  g.strokeStyle = '#1a1f4d'; g.lineCap = 'round';
  for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2, r0 = c * (i % 3 ? 0.7 : 0.62), r1 = c * 0.77; g.lineWidth = i % 3 ? s * 0.02 : s * 0.035; g.beginPath(); g.moveTo(c + Math.sin(a) * r0, c - Math.cos(a) * r0); g.lineTo(c + Math.sin(a) * r1, c - Math.cos(a) * r1); g.stroke(); }
  const hand = (a, len, wd) => { g.lineWidth = wd; g.beginPath(); g.moveTo(c, c); g.lineTo(c + Math.sin(a) * len, c - Math.cos(a) * len); g.stroke(); };
  hand(-PI / 6, c * 0.62, s * 0.035); hand(-0.045, c * 0.42, s * 0.05);
  g.fillStyle = '#e23a2c'; g.beginPath(); g.arc(c, c, s * 0.045, 0, PI * 2); g.fill();
}
function nightSky(g, w, h) {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#101a3c'); gr.addColorStop(1, '#2a2f5c'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) { g.fillStyle = rnd() < 0.3 ? '#ffd98a' : '#fff'; g.globalAlpha = 0.4 + rnd() * 0.6; g.fillRect(rnd() * w, rnd() * h * 0.7, 2, 2); } g.globalAlpha = 1;
  g.fillStyle = '#1a1f3a'; for (let x = 0; x < w; x += 22) { const bh = 18 + rnd() * 34; g.fillRect(x, h - bh, 20, bh); g.fillStyle = '#ffd98a'; for (let k = 0; k < 3; k++) g.fillRect(x + 4 + (k % 2) * 8, h - bh + 5 + k * 9, 4, 4); g.fillStyle = '#1a1f3a'; }
  g.strokeStyle = '#f4ead6'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke();
}

export function buildHome(B, G, A) {
  const T = G.THREE, WH = 3.3, HW = 7.5, HC = 12.5, FA = A.FA, FB = A.FB, FC = A.FC;
  G.homeA = A;
  // ---- frames, clearances ----
  let F = FA, loc = [];
  const use = f => { F = f; loc = A.path.map(p => f.inv(p[0], p[1])); };
  const Wp = (x, z) => F.p(x, z);
  const keep = A.keep.map(k => [k[0], k[1], k[2] || 0.55]);
  const free = (x, z, r) => { const [wx, wz] = Wp(x, z); for (const k of keep) if (Math.hypot(k[0] - wx, k[1] - wz) < r + k[2]) return false; return true; };
  const claim = (x, z, r) => keep.push([...Wp(x, z), r]);
  const pathZ = x => { let best = 4, z = 0; for (const p of loc) { const d = Math.abs(p[0] - x); if (d < best) { best = d; z = p[1]; } } return z; };
  // try a spot; if it is taken, slide away from the route until it is free
  const spot = (x, z, r, lim = HW) => { const sg = z >= pathZ(x) ? 1 : -1; for (let i = 0; i < 12; i++) { const zz = z + sg * i * 0.4; if (Math.abs(zz) < lim - r - 0.3 && free(x, zz, r)) { claim(x, zz, r); return zz; } } return null; };
  const at = (x, z, r, fn, lim) => { const zz = spot(x, z, r, lim); if (zz != null) fn(x, zz); };

  // ---- materials and small builders (all in the current leg's frame) ----
  const grain = tex(T, 'grain', 256, 256, grainTex, true), weave = tex(T, 'weave', 256, 256, weaveTex, true), mats = {};
  const wood = c => (mats['w' + c] ||= new T.MeshStandardMaterial({ map: grain, color: c, roughness: 0.58 }));
  const cloth = c => (mats['c' + c] ||= new T.MeshStandardMaterial({ map: weave, color: c, roughness: 0.96 }));
  const box = (x, y, z, sx, sy, sz, color, h = 0) => { const [wx, wz] = Wp(x, z); return B.slab(wx, y, wz, sx, sy, sz, { color, ghost: true, noBounds: true, h: h + F.th }); };
  const add = (kind, sx, sy, sz, color, p, o = {}) => { const [wx, wz] = Wp(p[0], p[2]), m = B.mesh(kind, sx, sy, sz, color, { ...o, p: [wx, p[1], wz] }); m.rotation.y -= F.th; return B.deco(m); };
  const tbox = (x, y, z, sx, sy, sz, mat, h = 0) => add('box', sx, sy, sz, null, [x, y, z], { mat, rot: [0, -h, 0] });
  const plane = (x, z, w, d, map, o = {}) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshStandardMaterial({ map, color: o.color || '#ffffff', roughness: o.rough ?? 0.75, metalness: 0, transparent: !!o.alpha, alphaTest: o.alpha ? 0.5 : 0, emissive: o.glow ? '#ffffff' : '#000000', emissiveMap: o.glow ? map : null, emissiveIntensity: o.glow || 0 }));
    const [wx, wz] = Wp(x, z); m.rotation.x = -PI / 2; m.rotation.z = (o.rot || 0) - F.th; m.position.set(wx, o.y ?? 0.012, wz); m.receiveShadow = true; G.sceneGroup.add(m); return m;
  };
  const floor = (x0, x1, z0, z1, map, tile, rough, y = 0, color) => {   // a rectangle given by two corners in the current frame
    const [ax, az] = Wp(x0, z0), [bx, bz] = Wp(x1, z1), w = Math.abs(bx - ax), d = Math.abs(bz - az), g = new T.PlaneGeometry(w, d), uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / tile, uv.getY(i) * d / tile);
    const m = new T.Mesh(g, new T.MeshStandardMaterial({ map, color: color || '#ffffff', roughness: rough, metalness: 0 }));
    m.rotation.x = -PI / 2; m.position.set((ax + bx) / 2, y, (az + bz) / 2); m.receiveShadow = true; G.sceneGroup.add(m);
  };
  // paper on a wall; n is the heading its face looks along (PI: back towards a camera that follows the route)
  const paper = (x, y, z, w, h, map, n = PI, o = {}) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map, roughness: 0.8, transparent: true, alphaTest: 0.4, emissive: o.glow ? '#ffffff' : '#000000', emissiveMap: o.glow ? map : null, emissiveIntensity: o.glow || 0 }));
    const [wx, wz] = Wp(x, z); m.rotation.y = PI / 2 - (n + F.th); m.position.set(wx, y, wz); G.sceneGroup.add(m);
  };
  const cp = t => tex(T, 'cp' + t, 128, 464, (g, w, h) => couplet(g, w, h, t)), dia = ch => tex(T, 'dia' + ch, 256, 256, (g, s) => diamond(g, s, ch));
  // instanced leaves, fruit and blossom for the plants
  const leaves = [], dots = [];
  const WALL = '#f1e6d3', SKIRT = '#b98a5e', POST = '#a8693c', WOOD = '#b9814f', DARK = '#7a4f30';
  const wall = (x0, z0, x1, z1) => {
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, lx = Math.abs(x1 - x0), lz = Math.abs(z1 - z0);
    box(cx, WH / 2, cz, lx + 0.3, WH, lz + 0.3, WALL); box(cx, 0.18, cz, lx + 0.42, 0.36, lz + 0.42, SKIRT);
  };
  const lamps = [];   // things that light up when the chain comes near: [world x, world z, material, level, max, range]
  // a wall across the route with an opening, couplets either side and a string of small lanterns over the gap
  const cross = (x, za, zb, c, half, left, right) => {
    wall(x, za, x, c - half); wall(x, c + half, x, zb);
    for (const sg of [-1, 1]) { box(x, WH / 2 + 0.1, c + sg * half, 0.5, WH + 0.2, 0.34, POST); claim(x, c + sg * (half + 0.2), 0.6); }
    box(x, 0.03, c, 0.5, 0.06, half * 2, POST);
    const party = !left;
    if (!party) { paper(x - 0.18, 1.9, c - half - 1.0, 0.8, 2.9, cp(left)); paper(x - 0.18, 1.9, c + half + 1.0, 0.8, 2.9, cp(right)); }
    if (right !== false) for (const sg of [-1, 1]) if (Math.abs((sg < 0 ? za : zb) - c) > half + 3.4) paper(x - 0.18, 1.9, c + sg * (half + (party ? 2.2 : 2.9)), 1.9, 1.9, dia('福'));
    const n = 9, [lx, lz] = Wp(x - 3, c);
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1), z = c + (u * 2 - 1) * (half - 0.25), y = WH + 0.15 - Math.sin(u * PI) * 0.75;
      const pc = party ? ['#ffd978', '#fff6e0', '#ff8fb0', '#8fd0ff'][i % 4] : '#c8202c';
      const m = new T.MeshStandardMaterial({ color: pc, emissive: party ? pc : '#ff5a2a', emissiveIntensity: 0.05, roughness: 0.5 });
      const b = new T.Mesh(B.mesh('ball', 1, 1, 1, '#fff').geometry, m), [wx, wz] = Wp(x - 0.3, z); b.scale.set(party ? 0.16 : 0.2, party ? 0.16 : 0.25, party ? 0.16 : 0.2); b.position.set(wx, y, wz); b.userData.shared = true; G.sceneGroup.add(b);
      lamps.push({ x: lx, z: lz, m, on: 0, max: 1.5, base: 0.05, r: 5 + i * 0.25 });
    }
  };

  // ---- furniture ----
  const table = (x, z, w, d, hgt, color, o = {}) => {
    if (!o.noTop) tbox(x, hgt - 0.11, z, w, 0.22, d, wood(color));
    tbox(x, hgt - 0.4, z, w - 0.7, 0.3, d - 0.7, wood(o.apron || color));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) add('cyl', 0.17, hgt - 0.22, 0.17, o.leg || color, [x + sx * (w / 2 - 0.45), (hgt - 0.22) / 2, z + sz * (d / 2 - 0.45)], { rough: 0.6 });
  };
  const chair = (x, z, h, color = WOOD, seat = '#c8443a') => {   // h: the way the sitter faces
    const c = Math.cos(h), s = Math.sin(h), w = wood(color);
    tbox(x, 1.5, z, 1.5, 0.14, 1.5, w, h);
    for (const a of [-1, 1]) for (const b of [-1, 1]) add('cyl', 0.075, b < 0 ? 3.1 : 1.44, 0.075, color, [x + (b * c - a * s) * 0.62, b < 0 ? 1.55 : 0.72, z + (b * s + a * c) * 0.62], { rough: 0.6 });
    tbox(x - c * 0.62, 2.75, z - s * 0.62, 0.1, 0.62, 1.36, w, h); tbox(x - c * 0.62, 2.0, z - s * 0.62, 0.08, 0.2, 1.36, w, h);
    tbox(x + c * 0.03, 1.62, z + s * 0.03, 1.22, 0.12, 1.22, cloth(seat), h);
  };
  const stool = (x, z, h) => { tbox(x, 1.55, z, 1.45, 0.12, 1.45, wood('#c99a62'), h); tbox(x, 1.66, z, 1.2, 0.1, 1.2, cloth('#d8433f'), h); for (const a of [-1, 1]) for (const b of [-1, 1]) add('cyl', 0.07, 1.5, 0.07, '#a8693c', [x + (a * Math.cos(h) - b * Math.sin(h)) * 0.62, 0.75, z + (a * Math.sin(h) + b * Math.cos(h)) * 0.62]); };
  const lantern = (x, z, s = 1, range = 8) => {
    const m = new T.MeshStandardMaterial({ color: '#c8202c', emissive: '#ff4a22', emissiveIntensity: 0.04, roughness: 0.45 }), [wx, wz] = Wp(x, z);
    const body = new T.Mesh(B.mesh('ball', 1, 1, 1, '#fff').geometry, m); body.userData.shared = true; body.scale.set(0.52 * s, 0.44 * s, 0.52 * s); body.position.set(wx, 0.62 * s, wz); body.castShadow = true; G.sceneGroup.add(body);
    add('cyl', 0.24 * s, 0.1 * s, 0.24 * s, '#e9b949', [x, 1.06 * s, z], { metal: 0.6, rough: 0.35 }); add('cyl', 0.24 * s, 0.18 * s, 0.24 * s, '#e9b949', [x, 0.09 * s, z], { metal: 0.6, rough: 0.35 });
    for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; add('cyl', 0.012 * s, 0.8 * s, 0.012 * s, '#e9b949', [x + Math.cos(a) * 0.5 * s, 0.62 * s, z + Math.sin(a) * 0.5 * s], { cast: false, metal: 0.5, rough: 0.4 }); }
    lamps.push({ x: wx, z: wz, m, on: 0, max: 1.25, base: 0.04, r: range });
  };
  // a glass globe on a brass foot: it lights as the chain reaches it
  const globe = (x, z, s = 1, range = 8, tint = '#ffb648') => {
    const m = new T.MeshStandardMaterial({ color: '#ffe3ad', emissive: tint, emissiveIntensity: 0.05, roughness: 0.3 }), [wx, wz] = Wp(x, z);
    const body = new T.Mesh(B.mesh('ball', 1, 1, 1, '#fff').geometry, m); body.userData.shared = true; body.scale.setScalar(0.34 * s); body.position.set(wx, 0.46 * s, wz); body.castShadow = true; G.sceneGroup.add(body);
    add('cyl', 0.27 * s, 0.14 * s, 0.27 * s, '#c9a24a', [x, 0.07 * s, z], { metal: 0.7, rough: 0.3 });
    lamps.push({ x: wx, z: wz, m, on: 0, max: 1.1, base: 0.05, r: range });
  };
  // a thin rod between two points given in the current frame
  const UP = new T.Vector3(0, 1, 0);
  const rod = (a, b, r, color) => {
    const [ax, az] = Wp(a[0], a[2]), [bx, bz] = Wp(b[0], b[2]), d = new T.Vector3(bx - ax, b[1] - a[1], bz - az), len = d.length();
    const m = B.mesh('cyl', r, len, r, color, { p: [(ax + bx) / 2, (a[1] + b[1]) / 2, (az + bz) / 2], cast: false }); m.quaternion.setFromUnitVectors(UP, d.normalize()); return B.deco(m);
  };
  // a bunch of balloons on ribbons, tied to a small weight
  const PARTY = ['#e9b949', '#f8f3e6', '#24306e', '#e9b949', '#d8475f', '#f8f3e6'];
  const balloons = (x, z, n = 5, hgt = 3.1, cols = PARTY) => {
    add('cyl', 0.24, 0.22, 0.24, '#c9a24a', [x, 0.11, z], { metal: 0.6, rough: 0.35 });
    for (let i = 0; i < n; i++) {
      const a = i / Math.max(1, n - 1) * PI * 2 + rnd(), r = i === 0 ? 0.05 : 0.5 + rnd() * 0.25, y = hgt + (i === 0 ? 0.65 : (rnd() - 0.5) * 0.8), bx = x + Math.cos(a) * r, bz = z + Math.sin(a) * r, c = cols[i % cols.length];
      const m = add('ball', 0.44, 0.54, 0.44, c, [bx, y, bz], { rough: c === '#e9b949' ? 0.28 : 0.2, metal: c === '#e9b949' ? 0.55 : 0.05 }); m.castShadow = true;
      add('cone', 0.07, 0.1, 0.07, c, [bx, y - 0.57, bz], { cast: false });
      rod([x, 0.2, z], [bx, y - 0.6, bz], 0.011, '#efe6d2');
    }
  };
  // pennants on a line between two points (current frame), sagging in the middle
  const penGeo = new T.BufferGeometry(); penGeo.setAttribute('position', new T.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0, -1, 0], 3)); penGeo.computeVertexNormals();
  const penMat = {};
  const bunting = (a, b, n, sag = 0.5, size = 0.42) => {
    const pt = u => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * PI) * sag, a[2] + (b[2] - a[2]) * u];
    const [ax, az] = Wp(a[0], a[2]), [bx, bz] = Wp(b[0], b[2]), ang = Math.atan2(bz - az, bx - ax);
    for (let i = 0; i < n; i++) {
      const u0 = i / n, u1 = (i + 1) / n, p = pt((u0 + u1) / 2), c = PARTY[i % PARTY.length], [wx, wz] = Wp(p[0], p[2]);
      const m = new T.Mesh(penGeo, penMat[c] ||= new T.MeshStandardMaterial({ color: c, roughness: 0.8, side: T.DoubleSide }));
      m.scale.set(size * 0.9, size * 1.15, 1); m.rotation.y = -ang; m.position.set(wx, p[1], wz); m.userData.shared = true; G.sceneGroup.add(m);
      rod(pt(u0), pt(u1), 0.012, '#efe6d2');
    }
  };
  const hat = (x, y, z, c, tilt = 0) => { add('cone', 0.24, 0.6, 0.24, c, [x, y + 0.3, z], { rot: [tilt, 0, tilt * 0.6], rough: 0.6 }); add('ball', 0.07, 0.07, 0.07, '#fff6e0', [x - tilt * 0.12, y + 0.62, z + tilt * 0.3], { cast: false }); };
  const champagne = (x, y, z) => {
    add('cyl', 0.13, 0.5, 0.13, '#1f4a36', [x, y + 0.25, z], { rough: 0.2 }); add('cyl', 0.05, 0.3, 0.05, '#1f4a36', [x, y + 0.62, z], { rough: 0.2 }); add('cyl', 0.06, 0.14, 0.06, '#e9b949', [x, y + 0.76, z], { metal: 0.7, rough: 0.3 });
    for (const [dx, dz] of [[0.42, 0.12], [0.3, -0.3]]) { add('cyl', 0.1, 0.02, 0.1, '#f4f1ea', [x + dx, y + 0.01, z + dz], { cast: false }); add('cyl', 0.012, 0.22, 0.012, '#f4f1ea', [x + dx, y + 0.12, z + dz], { cast: false }); add('cone', 0.08, 0.26, 0.08, '#f6d98a', [x + dx, y + 0.35, z + dz], { rot: [PI, 0, 0], rough: 0.15, cast: false }); }
  };
  // a potted kumquat: a porcelain pot, a thin trunk, loose clumps of leaves you can see between, small fruit
  const kumquat = (x, z, s = 1) => {
    add('cyl', 0.62 * s, 0.75 * s, 0.62 * s, '#e9eef2', [x, 0.375 * s, z], { rough: 0.25 }); add('cyl', 0.67 * s, 0.1 * s, 0.67 * s, '#3d6fa8', [x, 0.72 * s, z], { rough: 0.3 }); add('cyl', 0.63 * s, 0.09 * s, 0.63 * s, '#3d6fa8', [x, 0.12 * s, z], { rough: 0.3 });
    add('cyl', 0.56 * s, 0.04 * s, 0.56 * s, '#4a3626', [x, 0.76 * s, z], { rough: 1, cast: false });
    add('cyl', 0.07 * s, 1.3 * s, 0.07 * s, '#6b4a2a', [x, 1.4 * s, z], { rough: 0.9 });
    for (let i = 0; i < 3; i++) { const a = i * 2.1 + 0.4; add('cyl', 0.035 * s, 0.9 * s, 0.035 * s, '#6b4a2a', [x + Math.cos(a) * 0.25 * s, 2.15 * s, z + Math.sin(a) * 0.25 * s], { rot: [Math.sin(a) * 0.55, 0, -Math.cos(a) * 0.55], rough: 0.9, cast: false }); }
    const [wx, wz] = Wp(x, z);
    for (let i = 0; i < 22; i++) {
      const u = rnd(), a = rnd() * PI * 2, yy = 1.75 + u * 1.75, rr = (0.25 + 0.75 * Math.sin(PI * Math.min(1, u * 1.15))) * (0.55 + rnd() * 0.45);
      leaves.push([wx + Math.cos(a) * rr * s, yy * s, wz + Math.sin(a) * rr * s, (0.22 + rnd() * 0.16) * s, ['#2f7d46', '#3a8f52', '#286b3c', '#4a9a56', '#327a40'][(rnd() * 5) | 0]]);
    }
    for (let i = 0; i < 13; i++) { const u = rnd(), a = rnd() * PI * 2, rr = (0.45 + 0.6 * Math.sin(PI * u)); dots.push([wx + Math.cos(a) * rr * s, (1.7 + u * 1.6) * s, wz + Math.sin(a) * rr * s, 0.085 * s, rnd() < 0.8 ? '#ffa51f' : '#ffbd3a']); }
    tbox(x, 1.02 * s, z, 0.5 * s, 0.14 * s, 0.5 * s, cloth('#d8232f'), 0.6);
  };
  // a vase of plum blossom
  const plum = (x, z, s = 1, y = 0) => {
    add('cyl', 0.34 * s, 0.9 * s, 0.34 * s, '#f4f1ea', [x, y + 0.45 * s, z], { rough: 0.22 }); add('cyl', 0.2 * s, 0.3 * s, 0.2 * s, '#f4f1ea', [x, y + 1.0 * s, z], { rough: 0.22 }); add('cyl', 0.36 * s, 0.1 * s, 0.36 * s, '#c8202c', [x, y + 0.5 * s, z], { rough: 0.3, cast: false });
    const [wx, wz] = Wp(x, z);
    for (let b = 0; b < 4; b++) {
      const a = b * 1.7 + 0.3, tilt = 0.25 + (b % 2) * 0.22, len = (1.5 + (b % 3) * 0.35) * s;
      add('cyl', 0.022 * s, len, 0.022 * s, '#5a3a2a', [x + Math.cos(a) * Math.sin(tilt) * len / 2, y + 1.1 * s + Math.cos(tilt) * len / 2, z + Math.sin(a) * Math.sin(tilt) * len / 2], { rot: [Math.sin(a) * tilt, 0, -Math.cos(a) * tilt], cast: false, rough: 0.9 });
      for (let k = 0; k < 6; k++) { const u = 0.3 + k * 0.13; dots.push([wx + Math.cos(a) * Math.sin(tilt) * len * u + (rnd() - 0.5) * 0.12, y + 1.1 * s + Math.cos(tilt) * len * u, wz + Math.sin(a) * Math.sin(tilt) * len * u + (rnd() - 0.5) * 0.12, (0.06 + rnd() * 0.03) * s, ['#ff8fb0', '#ffc2d2', '#ff6f96'][k % 3]]); }
    }
  };
  const gift = (x, z, s, color, ribbon = '#ffd66b', h = 0.3) => { tbox(x, s / 2, z, s, s, s, cloth(color), h); box(x, s / 2, z, s * 1.02, s * 1.02, s * 0.14, ribbon, h); box(x, s / 2, z, s * 0.14, s * 1.02, s * 1.02, ribbon, h); add('ball', s * 0.17, s * 0.1, s * 0.17, ribbon, [x - 0.1 * s, s + 0.04, z], { cast: false }); add('ball', s * 0.17, s * 0.1, s * 0.17, ribbon, [x + 0.1 * s, s + 0.04, z], { cast: false }); };
  const books = (x, y, z, n, h0 = 0) => { const cs = ['#2f6fb7', '#d8433f', '#e0a526', '#2f9e6f', '#7a5ab8', '#f4ead6']; for (let i = 0; i < n; i++) { const hh = h0 + (rnd() - 0.5) * 0.5, bx = x + (rnd() - 0.5) * 0.12, bz = z + (rnd() - 0.5) * 0.12; box(bx, y + 0.11 + i * 0.22, bz, 1.25, 0.21, 0.9, cs[(i * 3 + (x | 0)) % cs.length], hh); box(bx + Math.cos(hh) * 0.02, y + 0.11 + i * 0.22, bz + Math.sin(hh) * 0.02, 1.2, 0.15, 0.92, '#fbf7ee', hh); } };
  const cushion = (x, z, color) => { const m = add('cyl', 1.0, 0.3, 1.0, null, [x, 0.15, z], { mat: cloth(color) }); m.castShadow = true; add('cyl', 0.16, 0.32, 0.16, '#ffd66b', [x, 0.16, z], { rough: 0.9, cast: false }); };
  const slippers = (x, z, h) => { for (const a of [-0.28, 0.28]) { tbox(x - Math.sin(h) * a, 0.07, z + Math.cos(h) * a, 0.85, 0.14, 0.36, cloth('#e86a7a'), h); tbox(x - Math.sin(h) * a + Math.cos(h) * 0.2, 0.15, z + Math.cos(h) * a + Math.sin(h) * 0.2, 0.42, 0.14, 0.38, cloth('#d8556a'), h); } };
  const blocks = (x, z) => { const cs = ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#f78c6b']; for (let i = 0; i < 6; i++) tbox(x + (rnd() - 0.5) * 1.6, 0.2 + (i === 5 ? 0.4 : 0), z + (rnd() - 0.5) * 1.6, 0.4, 0.4, 0.4, wood(cs[i % 5]), rnd() * 3); };
  const floorLamp = (x, z) => { add('cyl', 0.4, 0.08, 0.4, '#3a3f4b', [x, 0.04, z]); add('cyl', 0.045, 3.6, 0.045, '#3a3f4b', [x, 1.8, z]); add('cyl', 0.62, 0.8, 0.62, '#ffe2a8', [x, 3.8, z], { extra: { emissive: '#ffb347', emissiveIntensity: 0.85 }, cast: false }); };
  const windowAt = (x, z, n) => { paper(x, 2.0, z, 4.4, 2.3, tex(T, 'sky', 256, 128, nightSky), n, { glow: 0.5 }); };
  const steamers = [];
  const dish = (x, y, z, r, food) => { add('cyl', r, 0.06, r, '#fbf7ee', [x, y + 0.03, z], { rough: 0.25, cast: false }); if (food) add('cyl', r * 0.66, 0.1, r * 0.66, food, [x, y + 0.09, z], { rough: 0.75, cast: false }); };

  const oak = tex(T, 'oak', 1024, 1024, (g, s) => planks(g, s, ['#c9935a', '#d6a26a', '#bf8750', '#cf9c63', '#c38e58', '#dbab74'], 'rgba(90,55,25,0.45)'), true);
  const walnut = tex(T, 'walnut', 1024, 1024, (g, s) => planks(g, s, ['#8a5a3c', '#946242', '#7f5236', '#9a6a48', '#855638'], 'rgba(40,22,10,0.5)'), true);
  const tile = tex(T, 'tile', 512, 512, tiles, true), ktile = tex(T, 'ktile', 512, 512, ktiles, true);
  // the rest of the flat, between the three legs: plain boards, for whatever shows over a wall
  { const x0 = -8, x1 = FB.ox + HW, z0 = -HW, z1 = FC.oz + HC, g = new T.PlaneGeometry(x1 - x0, z1 - z0), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (x1 - x0) / 12, uv.getY(i) * (z1 - z0) / 12);
    const m = new T.Mesh(g, new T.MeshStandardMaterial({ map: oak, color: '#b9a48c', roughness: 0.7 })); m.rotation.x = -PI / 2; m.position.set((x0 + x1) / 2, -0.02, (z0 + z1) / 2); m.receiveShadow = true; G.sceneGroup.add(m); }

  // ======================================== LEG A: study, dining room ========================================
  use(FA);
  const xEnd = FB.ox, d1 = A.door1, kx0 = A.train.x0 - 1.6, yA = -8;
  floor(yA, d1, -HW, HW, oak, 12, 0.6); floor(d1, kx0, -HW, HW, tile, 8, 0.42); floor(kx0, xEnd + HW, -HW, 22, ktile, 6, 0.35);
  wall(yA, -HW, xEnd + HW, -HW); wall(yA, HW, xEnd - HW, HW); wall(yA, -HW, yA, HW);
  cross(d1, -HW, HW, 0, 3.0, null, true);
  {  // the study
    const d = A.desk, cx = (d.x0 + d.x1) / 2, len = d.x1 - d.x0;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) add('cyl', 0.16, d.y - 0.2, 0.16, WOOD, [cx + sx * len / 2 * 0.93, (d.y - 0.2) / 2, d.z + sz * 1.75]);
    tbox(cx, d.y - 0.75, d.z - 1.9, len - 0.6, 0.9, 0.1, wood(DARK)); tbox(cx + len / 2 - 1.2, d.y - 0.75, d.z, 1.9, 1.0, 3.4, wood('#a8693c'));
    plane(cx, d.z, len, 4, grain, { y: d.y + 0.004, color: '#c08a55', rough: 0.5 });
    claim(cx, d.z, 5.4);
    const lx = d.x0 + 0.9, lz = d.z - 1.45;
    add('cyl', 0.36, 0.08, 0.36, '#3a3f4b', [lx, d.y + 0.04, lz]); add('cyl', 0.05, 1.5, 0.05, '#3a3f4b', [lx, d.y + 0.8, lz]);
    add('cone', 0.6, 0.55, 0.6, '#ffd98a', [lx, d.y + 1.6, lz], { extra: { emissive: '#ffb347', emissiveIntensity: 0.9 }, cast: false });
    books(d.x0 + 3.0, d.y, d.z - 1.4, 3, 0.2);
    add('cyl', 0.26, 0.5, 0.26, '#e8f0f4', [d.x0 + 5.2, d.y + 0.25, d.z + 1.45], { rough: 0.25 });
    for (let i = 0; i < 3; i++) add('cyl', 0.035, 0.7, 0.035, ['#f2b134', '#ef476f', '#118ab2'][i], [d.x0 + 5.12 + i * 0.08, d.y + 0.6, d.z + 1.4 + (i % 2) * 0.1], { rot: [0.25 - i * 0.2, 0, 0.2 * (i - 1)], cast: false });
    box(d.x0 + 7.2, d.y + 0.03, d.z + 1.35, 1.3, 0.05, 0.95, '#fbf7ee', 0.15); box(d.x0 + 1.6, d.y + 0.03, d.z + 1.5, 0.9, 0.05, 0.6, '#d8232f', -0.3);
    plum(d.x0 + 6.6, d.z - 1.45, 0.55, d.y);
    chair(cx - 0.6, d.z + 3.5, -PI / 2); claim(cx - 0.6, d.z + 3.5, 1.5);
    windowAt(cx + 1, -HW + 0.17, PI / 2);
    // bookcases against the wall, a reading lamp, a rug under the first floor run
    for (const bx of [22, 27, 37.5]) {
      tbox(bx, 1.7, -HW + 0.75, 4.6, 3.4, 1.1, wood(DARK));
      for (let s2 = 0; s2 < 3; s2++) { box(bx, 0.42 + s2 * 1.05, -HW + 1.34, 4.3, 0.08, 0.1, '#5e3b22'); for (let i = 0; i < 9; i++) { const hgt = 0.62 + rnd() * 0.26; box(bx - 1.9 + i * 0.47, 0.46 + hgt / 2 + s2 * 1.05, -HW + 1.33, 0.36, hgt, 0.12, ['#2f6fb7', '#d8433f', '#e0a526', '#2f9e6f', '#7a5ab8', '#f4ead6'][(i * 5 + s2 * 2 + (bx | 0)) % 6]); } }
      claim(bx, -HW + 0.8, 2.6);
    }
    floorLamp(32.2, -HW + 1.0); claim(32.2, -HW + 1.0, 0.8);
    const r0 = A.run1[0], r1 = A.run1[1];
    plane((r0 + r1) / 2 + 0.5, 1.2, r1 - r0 - 1, 9.6, tex(T, 'rugA', 768, 384, (g, w, h) => rectRug(g, w, h, '#3f6f8f', '#e9d8b0', '#e9d8b0')), { rough: 0.95 });
    at(r0 + 2.0, -1.2, 1.2, (x, z) => cushion(x, z, '#d8433f'));
    at(r0 + 5.5, 6.2, 1.0, (x, z) => slippers(x, z, 0.5));
    at(r0 + 8.5, -2.6, 1.3, (x, z) => blocks(x, z));
    at(r0 + 11, 5.2, 1.0, (x, z) => books(x, 0, z, 4));
    at(r1 - 0.5, -3.6, 1.0, (x, z) => books(x, 0, z, 3, 0.6));
    at(r1 + 1.5, 3.6, 1.2, (x, z) => cushion(x, z, '#e0a526'));
    at(A.cup - 0.5, -4.2, 1.0, (x, z) => plum(x, z, 1.1));
    at(A.cup - 1.6, 4.8, 1.1, (x, z) => gift(x, z, 1.1, '#2f6fb7'));
    // an armchair by the track
    tbox(19, 0.65, 6.1, 2.6, 1.3, 2.3, cloth('#6f8fa8')); tbox(19, 1.7, 7.0, 2.6, 1.6, 0.5, cloth('#617f97')); for (const s2 of [-1, 1]) tbox(19 + s2 * 1.45, 1.1, 6.1, 0.45, 2.0, 2.3, cloth('#617f97')); tbox(19, 1.42, 5.9, 1.1, 0.3, 1.1, cloth('#ffd166'), 0.5);
  }
  {  // the dining room: drums on the floor, the table the chain crosses, chairs, a sideboard
    const t = A.table, cx = (t.x0 + t.x1) / 2, len = t.x1 - t.x0;
    table(cx, 0, len, t.hw * 2, t.y, '#a86a3c', { noTop: true, apron: '#8f5a34', leg: '#8f5a34' });
    plane(cx, 0, len, t.hw * 2, grain, { y: t.y + 0.004, color: '#b87644', rough: 0.45 });
    plane(cx + 0.4, 0, len - 3.6, 1.7, tex(T, 'runner', 256, 64, (g, w, h) => rectRug(g, w, h, '#c8202c', '#f2c14e', '#f2c14e')), { y: t.y + 0.008, rough: 0.9 });
    const clear = (x, z, r) => t.pts.every(p => Math.hypot(p[0] - x, p[1] - z) > r + 0.5);
    const foods = ['#e98a3c', '#6fae4f', '#f2e2b0', '#c8553c', '#f6efe0', '#ffd166'];
    let k = 0;
    for (let x = t.x0 + 2.2; x < t.x1 - 2.2; x += 1.55) for (const sg of [-1, 1]) {
      const z = sg * 1.9, r = 0.52;
      if (!clear(x, z, r)) continue;
      const kind = k++ % 5;
      if (kind === 3) { add('cyl', 0.5, 0.42, 0.5, '#c9a36a', [x, t.y + 0.21, z], { rough: 0.8 }); add('cyl', 0.53, 0.07, 0.53, '#a8824a', [x, t.y + 0.44, z], { rough: 0.8, cast: false }); steamers.push([...Wp(x, z), t.y + 0.6]); }
      else if (kind === 1) { add('ball', 0.36, 0.3, 0.36, '#f4f1ea', [x, t.y + 0.3, z], { rough: 0.2 }); add('cyl', 0.05, 0.4, 0.05, '#f4f1ea', [x + 0.42, t.y + 0.36, z], { rot: [0, 0, -0.9], rough: 0.2, cast: false }); add('ball', 0.09, 0.06, 0.09, '#c8202c', [x, t.y + 0.6, z], { cast: false }); steamers.push([...Wp(x + 0.6, z), t.y + 0.55]); }
      else { dish(x, t.y, z, r, foods[k % foods.length]); if (kind === 4) for (let j = 0; j < 5; j++) dots.push([...((p) => [p[0], t.y + 0.2, p[1]])(Wp(x + Math.cos(j * 1.26) * 0.2, z + Math.sin(j * 1.26) * 0.2)), 0.11, '#fbf3e2']); }
    }
    for (const dx of [-3.3, 3.3]) for (const sg of [-1, 1]) { chair(cx + dx, sg * 4.25, -sg * PI / 2, '#8f5a34'); claim(cx + dx, sg * 4.25, 1.3); }
    for (let x = t.x0 + 1; x <= t.x1; x += 2.2) claim(x, 0, 3.0);
    tbox(cx, 1.2, -HW + 0.85, 7, 2.4, 1.3, wood('#8a5a3c')); box(cx, 2.43, -HW + 0.85, 7.2, 0.08, 1.4, '#6b432a'); claim(cx - 2, -HW + 0.9, 2); claim(cx + 2, -HW + 0.9, 2);
    add('cyl', 0.6, 0.8, 0.6, '#f4f1ea', [cx - 2.2, 2.87, -HW + 0.9], { rough: 0.3 }); add('cyl', 0.45, 0.08, 0.45, '#d8433f', [cx - 2.2, 3.3, -HW + 0.9], { cast: false });
    dish(cx + 1.4, 2.47, -HW + 0.9, 0.7); for (let i = 0; i < 6; i++) dots.push([...((p) => [p[0], 2.7 + (i > 3 ? 0.3 : 0), p[1]])(Wp(cx + 1.4 + Math.cos(i * 1.57) * (i > 3 ? 0.1 : 0.3), -HW + 0.9 + Math.sin(i * 1.57) * (i > 3 ? 0.1 : 0.3))), 0.2, '#ffa51f']);
    paper(cx, 2.3, -HW + 0.17, 2.2, 2.2, dia('福'), PI / 2);
    windowAt(cx, HW - 0.17, -PI / 2);
    const dr = A.drums;
    at(dr[0][0] + 1.7, -4.6, 1.1, (x, z) => gift(x, z, 1.2, '#2f9e6f'));
    at(dr[1][0] + 1.7, 4.4, 1.0, (x, z) => { gift(x, z, 1.0, '#d8232f'); gift(x + 0.3, z + 1.2, 0.7, '#e0a526', '#d8232f', 0.9); });
    at(dr[0][0], 4.6, 0.8, (x, z) => lantern(x, z));
    at(dr[2][0] - 0.2, -4.2, 0.8, (x, z) => lantern(x, z));
    at(A.basket + 0.6, 5.2, 1.0, (x, z) => slippers(x, z, 2.2));
  }
  {  // the kitchen corner: a counter along both outer walls, the fridge, something on the stove
    const c0 = kx0 + 3.6, c1 = xEnd + HW - 0.2, zc = -HW + 1.25, top = 2.6;
    tbox(kx0 + 1.5, 2.6, -HW + 1.3, 2.4, 5.2, 2.3, wood('#e8ecee')); box(kx0 + 1.5, 3.2, -HW + 2.47, 2.3, 0.06, 0.05, '#9aa3ab'); box(kx0 + 0.55, 2.2, -HW + 2.5, 0.1, 1.2, 0.08, '#9aa3ab'); claim(kx0 + 1.5, -HW + 1.3, 1.8);
    tbox((c0 + c1) / 2, top / 2 - 0.08, zc, c1 - c0, top - 0.16, 2.2, wood('#f1ede4')); box((c0 + c1) / 2, top - 0.07, zc, c1 - c0 + 0.1, 0.14, 2.4, '#5b6770');
    for (let x = c0 + 1.2; x < c1 - 1; x += 2.3) { box(x, 1.4, zc + 1.12, 0.06, 1.9, 0.04, '#cfc8ba'); box(x + 0.35, 1.9, zc + 1.14, 0.06, 0.4, 0.06, '#9aa3ab'); }
    box(c0 + 3, top + 0.01, zc, 2.0, 0.04, 1.4, '#aeb7bd'); box(c0 + 3, top - 0.02, zc, 1.7, 0.06, 1.1, '#77828a'); add('cyl', 0.05, 0.7, 0.05, '#c9d1d6', [c0 + 3, top + 0.35, zc - 0.75], { metal: 0.8, rough: 0.25, cast: false });
    add('cyl', 0.42, 0.75, 0.42, '#f4f1ea', [c0 + 6.4, top + 0.38, zc], { rough: 0.3 }); add('cyl', 0.3, 0.08, 0.3, '#d8433f', [c0 + 6.4, top + 0.8, zc], { cast: false });
    box(c0 + 9, top + 0.05, zc + 0.1, 1.6, 0.1, 1.0, '#d9b17c'); for (let i = 0; i < 4; i++) dots.push([...((p) => [p[0], top + 0.22, p[1]])(Wp(c0 + 8.6 + i * 0.28, zc + 0.1 + (i % 2) * 0.2)), 0.14, ['#e4572e', '#6fae4f', '#ffa51f', '#6fae4f'][i]]);
    for (let x = c0; x < c1; x += 2) claim(x, zc, 1.6);
    use(FB);
    const b0 = -HW + 2.3, b1 = 19.5, zb = -HW + 1.25;
    tbox((b0 + b1) / 2, top / 2 - 0.08, zb, b1 - b0, top - 0.16, 2.2, wood('#f1ede4')); box((b0 + b1) / 2, top - 0.07, zb, b1 - b0 + 0.1, 0.14, 2.4, '#5b6770');
    for (let x = b0 + 1.2; x < b1 - 1; x += 2.3) { box(x, 1.4, zb + 1.12, 0.06, 1.9, 0.04, '#cfc8ba'); box(x + 0.35, 1.9, zb + 1.14, 0.06, 0.4, 0.06, '#9aa3ab'); }
    box(4, top + 0.02, zb, 2.6, 0.05, 1.7, '#23262d'); for (const [sx, sz] of [[-0.6, -0.4], [0.6, -0.4], [-0.6, 0.4], [0.6, 0.4]]) add('cyl', 0.3, 0.03, 0.3, '#3d424c', [4 + sx, top + 0.05, zb + sz], { cast: false });
    add('cyl', 0.5, 0.55, 0.5, '#c9a227', [3.4, top + 0.33, zb - 0.4], { metal: 0.7, rough: 0.3 }); add('cyl', 0.53, 0.05, 0.53, '#e9d28a', [3.4, top + 0.63, zb - 0.4], { metal: 0.6, rough: 0.3, cast: false }); steamers.push([...Wp(3.4, zb - 0.4), top + 0.8]);
    add('cyl', 0.32, 0.5, 0.32, '#d8433f', [9, top + 0.25, zb], { rough: 0.35 }); add('cyl', 0.05, 0.3, 0.05, '#d8433f', [9.36, top + 0.36, zb], { rot: [0, 0, -0.8], cast: false });
    for (let i = 0; i < 3; i++) add('cyl', 0.2, 0.5 + i * 0.12, 0.2, ['#e9eef2', '#b9cbd2', '#f2c14e'][i], [13 + i * 0.6, top + 0.25 + i * 0.06, zb - 0.3], { rough: 0.35 });
    plum(17.6, zb, 0.6, top);
    for (let x = b0; x < b1; x += 2) claim(x, zb, 1.6);
    // inside the bend: a kumquat and a few presents
    kumquat(5.4, 5.6, 1.05); claim(5.4, 5.6, 1.4); gift(2.6, 5.9, 1.0, '#7a5ab8'); claim(2.6, 5.9, 1.0);
  }

  // ======================================== LEG B: kitchen floor, hall, bedroom ========================================
  use(FB);
  const zJ = 22, zEnd = FB.inv(0, FC.oz - HC)[0];   // where the hall meets the living room
  floor(zJ, zEnd, -HW, HW, oak, 12, 0.6); floor(zJ + 2, zEnd - 3, HW, HW + 17, weave, 3, 0.95, 0, '#d9c7a8');
  wall(-HW, -HW, zEnd + 2 * HC, -HW);
  {
    const dc = A.gift - 5.5, dh = 2.7;   // the bedroom door
    wall(HW, HW, dc - dh, HW); wall(dc + dh, HW, zEnd, HW);
    for (const sg of [-1, 1]) box(dc + sg * dh, WH / 2 + 0.1, HW, 0.34, WH + 0.2, 0.5, POST);
    paper(dc - dh - 1.0, 1.9, HW - 0.18, 0.8, 2.9, cp('花开富贵'), -PI / 2); paper(dc + dh + 1.0, 1.9, HW - 0.18, 0.8, 2.9, cp('竹报平安'), -PI / 2);
    // the bedroom seen through it
    const bx = dc + 0.5, bz = HW + 7.5;
    tbox(bx, 0.55, bz, 6.4, 1.1, 8.6, wood('#9a6a48')); tbox(bx, 1.25, bz - 0.2, 6.1, 0.5, 8.0, cloth('#f4efe6')); tbox(bx, 1.55, bz - 1.4, 6.2, 0.22, 5.4, cloth('#c9584a')); tbox(bx, 1.68, bz - 3.6, 6.2, 0.1, 0.9, cloth('#f2c14e'));
    tbox(bx, 1.9, bz + 4.5, 6.6, 2.6, 0.4, wood('#7a4f30')); for (const s2 of [-1, 1]) tbox(bx + s2 * 1.5, 1.72, bz + 3.2, 2.2, 0.36, 1.3, cloth('#fbf7ee'));
    tbox(bx - 4.6, 0.75, bz + 3.8, 1.6, 1.5, 1.5, wood('#9a6a48')); add('cyl', 0.5, 0.6, 0.5, '#ffe2a8', [bx - 4.6, 2.2, bz + 3.8], { extra: { emissive: '#ffb347', emissiveIntensity: 0.8 }, cast: false }); add('cyl', 0.06, 0.5, 0.06, '#3a3f4b', [bx - 4.6, 1.7, bz + 3.8]);
    plane(bx, bz - 5.5, 5, 3, tex(T, 'rugBed', 256, 160, (g, w, h) => rectRug(g, w, h, '#8a5ab0', '#f0dcae', '#f0dcae')), { rough: 0.95 });
  }
  cross(zJ, -HW, HW, pathZ(zJ), 3.1, null, false);
  {
    const r0 = A.run2[0], r1 = A.run2[1];
    // a stool the chain runs under
    const sx = r0 + 5.2, sz = pathZ(sx), sh = Math.atan2(pathZ(sx + 0.6) - pathZ(sx - 0.6), 1.2); stool(sx, sz, sh); claim(sx, sz, 1.0);
    plane((zJ + r1) / 2 + 1.5, -0.6, r1 - zJ + 2.5, 7.4, tex(T, 'rugB', 768, 384, (g, w, h) => rectRug(g, w, h, '#b9482f', '#f0dcae', '#f0dcae')), { rough: 0.95 });
    at(r0 + 1.5, 4.4, 1.2, (x, z) => { add('cyl', 0.8, 0.9, 0.8, '#c9a36a', [x, 0.45, z], { rough: 0.9 }); for (let i = 0; i < 7; i++) dots.push([...((p) => [p[0], 0.95 + (i % 2) * 0.12, p[1]])(Wp(x + Math.cos(i * 0.9) * 0.4, z + Math.sin(i * 0.9) * 0.4)), 0.2, ['#6fae4f', '#e4572e', '#ffa51f', '#f2e2b0'][i % 4]]); });
    at(r0 + 8.5, 4.0, 0.8, (x, z) => lantern(x, z));
    at(zJ + 3.5, 5.0, 1.0, (x, z) => slippers(x, z, 1.2));
    at(zJ + 5.5, -4.6, 0.8, (x, z) => lantern(x, z));
    // hall furniture: a console with a vase, a shoe cabinet, a coat stand
    tbox(zJ + 5, 1.05, -HW + 0.75, 4.2, 0.16, 1.1, wood('#8a5a3c')); for (const s2 of [-1, 1]) add('cyl', 0.07, 1.0, 0.07, '#6b432a', [zJ + 5 + s2 * 1.8, 0.5, -HW + 0.75]); plum(zJ + 5.6, -HW + 0.75, 0.75, 1.13); box(zJ + 3.9, 1.2, -HW + 0.75, 0.9, 0.14, 0.7, '#d8232f', 0.2); claim(zJ + 5, -HW + 0.8, 2.3);
    paper(zJ + 5, 2.45, -HW + 0.18, 1.7, 1.7, tex(T, 'clock', 256, 256, clockTex), PI / 2);
    const px = A.pend;
    at(px - 1.2, -5.2, 1.0, (x, z) => gift(x, z, 1.0, '#e0a526', '#d8232f'));
    tbox(px + 3.5, 1.0, -HW + 0.8, 4.4, 2.0, 1.2, wood('#a8693c')); box(px + 3.5, 1.0, -HW + 1.42, 0.05, 1.8, 0.04, '#7a4f30'); for (const s2 of [-1, 1]) add('ball', 0.07, 0.07, 0.07, '#e9b949', [px + 3.5 + s2 * 0.3, 1.1, -HW + 1.45], { metal: 0.7, rough: 0.3, cast: false }); claim(px + 3.5, -HW + 0.8, 2.4);
    slippers(px + 2.6, -HW + 2.2, PI / 2); slippers(px + 4.4, -HW + 2.3, PI / 2 + 0.2);
    at(A.gift - 2.6, -5.0, 1.2, (x, z) => gift(x, z, 1.3, '#2f9e6f'));
    at(A.gift + 2.4, 5.2, 1.1, (x, z) => gift(x, z, 1.0, '#7a5ab8'));
    at(A.gift + 6.5, -4.4, 0.8, (x, z) => lantern(x, z));
    at(A.gift + 7.5, 4.6, 1.0, (x, z) => plum(x, z, 1.15));
    const cs = zEnd - 1.2; add('cyl', 0.5, 0.1, 0.5, '#3a3f4b', [cs, 0.05, -HW + 1.1]); add('cyl', 0.05, 4.2, 0.05, '#5a4636', [cs, 2.1, -HW + 1.1]); for (let i = 0; i < 4; i++) add('cyl', 0.025, 0.5, 0.025, '#5a4636', [cs + Math.cos(i * 1.57) * 0.2, 4.0, -HW + 1.1 + Math.sin(i * 1.57) * 0.2], { rot: [Math.sin(i * 1.57) * 0.9, 0, -Math.cos(i * 1.57) * 0.9], cast: false });
    tbox(cs + 0.15, 3.0, -HW + 1.25, 0.5, 1.6, 0.35, cloth('#c8443a'));
  }

  // ======================================== LEG C: living room ========================================
  use(FC);
  const cE = A.end, cS = FC.inv(FB.ox + HW, 0)[0];
  floor(cS, cE, -HC, HC, walnut, 12, 0.55);
  wall(cS, -HC, cE, -HC); wall(FC.inv(FB.ox - HW, 0)[0], HC, cE, HC); wall(cE, -HC, cE, HC);
  {
    // a terrace outside the long wall: during the last stretch the camera looks in over it
    const t0 = -HC - 0.2, t1 = -HC - 10.5, deck = tex(T, 'deck', 1024, 1024, (g, s2) => planks(g, s2, ['#5b4a44', '#66544c', '#544540', '#6c5a52', '#5f4e47'], 'rgba(20,14,12,0.55)'), true);
    floor(cS, cE, t1, t0, deck, 9, 0.8, -0.03);
    box((cS + cE) / 2, 0.55, t1, cE - cS, 1.1, 0.3, '#e7dccb'); box((cS + cE) / 2, 1.14, t1, cE - cS + 0.2, 0.1, 0.46, '#b98a5e');
    for (const xx of [cS, cE]) box(xx, 0.55, (t0 + t1) / 2, 0.3, 1.1, t0 - t1, '#e7dccb');
    for (let xx = cS + 5, i = 0; xx < cE - 2; xx += 7.5, i++) {
      if (i % 2) {   // a planter with a clipped bush
        tbox(xx, 0.4, t0 - 1.5, 1.5, 0.8, 1.5, wood('#6b4a35')); leaves.push([...Wp(xx, t0 - 1.5).reduce((a, v, k) => (k ? [a[0], 1.55, v] : [v]), []), 0.95, '#2f6b45']); leaves.push([...Wp(xx + 0.3, t0 - 1.3).reduce((a, v, k) => (k ? [a[0], 2.3, v] : [v]), []), 0.6, '#3a7d50']);
      } else globe(xx, t0 - 1.3, 1.3, 16, '#ffb648');
    }
    // a string of small lights along the top of the wall, on the terrace side
    const sm = new T.MeshBasicMaterial({ color: '#ffd98a', toneMapped: false }), sg = new T.SphereGeometry(0.09, 8, 6), nB = Math.floor((cE - cS) / 1.1), bulbs = new T.InstancedMesh(sg, sm, nB), M4 = new T.Matrix4();
    for (let i = 0; i < nB; i++) { const [wx, wz] = Wp(cS + 0.6 + i * 1.1, t0 - 0.12); M4.makeTranslation(wx, WH - 0.25 - 0.22 * Math.abs(Math.sin(i * 0.6)), wz); bulbs.setMatrixAt(i, M4); }
    bulbs.frustumCulled = false; G.sceneGroup.add(bulbs);
  }
  paper(cE - 0.18, 1.75, 0, 11.5, 1.7, tex(T, 'banner', 1024, 152, bannerTex), PI, { glow: 0.35 });
  bunting([cE - 0.3, WH + 0.1, -HC + 0.6], [cE - 0.3, WH + 0.1, -0.2], 13, 0.7, 0.5); bunting([cE - 0.3, WH + 0.1, 0.2], [cE - 0.3, WH + 0.1, HC - 0.6], 13, 0.7, 0.5);
  {
    // where the lantern lands: a door mat, a shoe bench
    plane(-1.5, 2.2, 5.5, 3.6, tex(T, 'matIn', 256, 160, (g, w, h) => rectRug(g, w, h, '#a8232f', '#f2c14e', '#f2c14e')), { rough: 0.95, rot: -0.72 });
    at(1.2, -4.6, 0.8, (x, z) => globe(x, z), HC);
    at(5.5, 4.4, 1.1, (x, z) => gift(x, z, 1.1, '#2f6fb7'), HC);
    // the card table cloth on the floor, sofa one side, television the other
    const k = A.cards, mx = (k.xm + k.x1) / 2 - 0.2;
    plane(mx, 0, k.x1 - k.xm + 2.4, k.hw * 2 + 1.6, tex(T, 'felt', 512, 512, felt), { rough: 1 });
    plane((k.x0 + k.xm) / 2 - 0.3, 0, k.xm - k.x0 + 0.2, 4.6, tex(T, 'felt2', 512, 256, felt), { rough: 1, y: 0.008 });
    const sz = -HC + 1.6;
    tbox(mx, 0.6, sz, 9.4, 1.2, 2.6, cloth('#c9744e')); tbox(mx, 1.7, sz - 1.0, 9.4, 1.8, 0.6, cloth('#b9623f')); for (const s2 of [-1, 1]) tbox(mx + s2 * 5.0, 1.0, sz, 0.7, 2.0, 2.6, cloth('#b9623f'));
    for (const s2 of [-1, 0, 1]) tbox(mx + s2 * 3.0, 1.32, sz + 0.1, 2.8, 0.3, 2.2, cloth('#d38a62'));
    for (const s2 of [-1, 1]) tbox(mx + s2 * 3.6, 1.75, sz - 0.2, 1.3, 1.0, 0.4, cloth(s2 < 0 ? '#ffd166' : '#d8232f'), 0.25 * s2);
    floorLamp(mx - 6.4, sz + 0.2);
    tbox(mx, 0.75, HC - 0.9, 9.6, 1.5, 1.3, wood(DARK)); tbox(mx, 3.2, HC - 0.55, 6.6, 3.2, 0.22, wood('#1b1d24')); paper(mx, 3.2, HC - 0.67, 6.2, 2.8, tex(T, 'tv', 256, 128, screen), -PI / 2, { glow: 0.9 });
    plum(mx - 3.9, HC - 0.9, 0.7, 1.5); add('cyl', 0.5, 0.5, 0.5, '#3a3f4b', [mx + 4.0, 1.75, HC - 0.9], { rough: 0.4 });
    bunting([mx - 5.2, WH + 0.2, -HC + 0.25], [mx + 5.2, WH + 0.2, -HC + 0.25], 14, 0.6, 0.46);
    at(mx + 7.2, -HC + 2.0, 0.9, (x, z) => balloons(x, z, 5, 3.3), HC); at(mx + 6.6, HC - 2.2, 0.9, (x, z) => balloons(x, z, 4, 3.0), HC);
    hat(mx - 3.0, 1.47, sz + 0.2, '#24306e', 0.5); hat(mx + 1.4, 1.47, sz + 0.5, '#e9b949', -0.4);
    // a low tea table beside the ribbon
    const tx = k.x0 + 2.6, tz = -6.2;
    add('cyl', 1.7, 0.14, 1.7, null, [tx, 1.05, tz], { mat: wood('#a86a3c') }); add('cyl', 0.16, 1.0, 0.16, '#8f5a34', [tx, 0.5, tz]); add('cyl', 0.9, 0.08, 0.9, '#8f5a34', [tx, 0.04, tz]);
    dish(tx - 0.5, 1.12, tz + 0.3, 0.55); for (let i = 0; i < 5; i++) dots.push([...((p) => [p[0], 1.32 + (i > 3 ? 0.28 : 0), p[1]])(Wp(tx - 0.5 + Math.cos(i * 1.57) * (i > 3 ? 0 : 0.26), tz + 0.3 + Math.sin(i * 1.57) * (i > 3 ? 0 : 0.26))), 0.19, '#ffa51f']);
    add('ball', 0.3, 0.26, 0.3, '#8a4a3a', [tx + 0.6, 1.36, tz - 0.4], { rough: 0.5 }); for (let i = 0; i < 3; i++) add('cyl', 0.11, 0.14, 0.11, '#8a4a3a', [tx + 0.2 + i * 0.3, 1.19, tz + 0.75 - i * 0.12], { rough: 0.5, cast: false });
    steamers.push([...Wp(tx + 0.9, tz - 0.4), 1.6]);
    champagne(tx - 0.2, 1.12, tz - 0.75);
    cushion(tx + 0.4, tz + 2.9, '#d8433f'); cushion(tx - 2.2, tz + 0.6, '#e0a526');
    // the popper alley on a pale mat
    const [a0, a1] = A.alley;
    plane((a0 + a1) / 2 + 0.6, 0, a1 - a0 + 4.6, 8.6, tex(T, 'rugC', 768, 512, (g, w, h) => rectRug(g, w, h, '#efe2c6', '#c8202c', '#e9b949')), { rough: 0.95 });
    for (const sg of [-1, 1]) { at((a0 + a1) / 2 - 2, sg * 6.2, 1.2, (x, z) => gift(x, z, 1.25, sg < 0 ? '#2f9e6f' : '#d8232f'), HC); at((a0 + a1) / 2 + 3, sg * 6.4, 0.8, (x, z) => (sg < 0 ? balloons(x, z, 4, 2.9) : globe(x, z)), HC); }
    at(a1 + 2.5, -5.4, 1.0, (x, z) => plum(x, z, 1.1), HC);
    // the picture falls onto a dark mat with a gold line round it
    const p = A.panel, mx0 = p.x0 - 1.5, mx1 = p.x1 - 0.15, mz = p.z0 + 0.62;
    plane((mx0 + mx1) / 2, 0, mx1 - mx0, mz * 2, tex(T, 'mat', 512, 512, (g, w, h) => { g.fillStyle = '#1d2238'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e9b949'; g.lineWidth = 5; g.strokeRect(5, 5, w - 10, h - 10); }), { rough: 0.9 });
    for (const sg of [-1, 1]) for (const u of [0.2, 0.5, 0.8]) globe(p.x0 + (p.x1 - p.x0) * u, sg * (p.z0 + 2.7), 1.1, 13, u === 0.5 ? '#ff9ab8' : '#ffb648');
    for (const sg of [-1, 1]) { balloons(p.x1 + 3.4, sg * 6.8, 6, 3.2); gift(p.x1 + 4.6, sg * 3.6, 1.1, sg < 0 ? '#24306e' : '#d8475f', '#ffd66b', 0.3 * sg); gift(p.x1 + 3.3, sg * 2.2, 0.8, '#f8f3e6', '#e9b949', -0.4 * sg); }
  }
  // ---- floor lanterns along the route: each one lights as the chain reaches it ----
  for (const [f, x0, x1, lim] of [[FA, A.run1[0] + 3, A.books[0], HW], [FB, A.run2[0] + 13, A.gift - 4, HW], [FC, A.c1[1] - 2, A.cards.x0 + 5, HC], [FC, A.back[0] + 1, A.back[1], HC]]) {
    use(f);
    for (let x = x0, i = 0; x < x1; x += 8.5, i++) { const side = i % 2 ? 1 : -1, z = spot(x, pathZ(x) + side * 2.4, 0.75, lim); if (z != null) (i % 3 === 1 ? lantern : globe)(x, z); }
  }
  // ---- the city at night, far below the windows: whatever shows beyond the walls is lit streets, not a void ----
  {
    const cx = (FB.ox - 8) / 2, cz = (FC.oz + HC - HW) / 2, yC = -75, cell = 15, half = 16, per = G.lowQ ? 6 : 10, n = (half * 2) * (half * 2) * per, roads = half * 4 + 2;
    const base = new T.Mesh(new T.PlaneGeometry(cell * half * 2.6, cell * half * 2.6), new T.MeshBasicMaterial({ color: '#0b0e26', fog: false })); base.rotation.x = -PI / 2; base.position.set(cx, yC - 0.5, cz); G.sceneGroup.add(base);
    const lights = new T.InstancedMesh(new T.BoxGeometry(1, 0.1, 1), new T.MeshBasicMaterial({ fog: false, toneMapped: false }), n + roads), M = new T.Matrix4(), c = new T.Color();
    const cols = ['#ffcf7a', '#ffb45a', '#fff0c8', '#ffd98a', '#ffd98a', '#9fc4ff', '#ff8f6b'];
    let k = 0;
    for (let bx = -half; bx < half; bx++) for (let bz = -half; bz < half; bz++) {
      const busy = 0.35 + 0.65 * rnd();   // some blocks are brighter than others
      for (let i = 0; i < per; i++) {
        const sz = 0.3 + rnd() * 0.5;
        M.makeScale(sz * (1 + rnd()), 1, sz * (1 + rnd())); M.setPosition(cx + (bx + 0.14 + rnd() * 0.72) * cell, yC, cz + (bz + 0.14 + rnd() * 0.72) * cell); lights.setMatrixAt(k, M);
        lights.setColorAt(k++, c.set(cols[(rnd() * cols.length) | 0]).multiplyScalar(busy * (0.45 + rnd() * 0.75)));
      }
    }
    for (let i = 0; i <= half * 2; i++) for (const along of [0, 1]) {   // streets between the blocks
      const o = (i - half) * cell;
      M.makeScale(along ? cell * half * 2 : 0.5, 1, along ? 0.5 : cell * half * 2); M.setPosition(cx + (along ? 0 : o), yC - 0.1, cz + (along ? o : 0)); lights.setMatrixAt(k, M);
      lights.setColorAt(k++, c.set('#ffb45a').multiplyScalar(i % 3 === 0 ? 0.3 : 0.12));
    }
    lights.count = k; lights.frustumCulled = false; G.sceneGroup.add(lights);
  }
  // ---- the instanced bits ----
  const inst = (geo, mat, list) => {
    if (!list.length) return; const m = new T.InstancedMesh(geo, mat, list.length), M = new T.Matrix4(), c = new T.Color();
    list.forEach((d, i) => { M.makeScale(d[3], d[3], d[3]); M.setPosition(d[0], d[1], d[2]); m.setMatrixAt(i, M); m.setColorAt(i, c.set(d[4])); });
    m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; G.sceneGroup.add(m);
  };
  inst(new T.IcosahedronGeometry(1, 0), new T.MeshStandardMaterial({ roughness: 0.9, flatShading: true }), leaves);
  inst(new T.SphereGeometry(1, 10, 8), new T.MeshStandardMaterial({ roughness: 0.55 }), dots);

  let steamT = 0;
  B.onFrame(dt => {
    const f = G.front, run = G.state === 'running' || G.state === 'done';
    for (const L of lamps) {
      if (run && !L.lit && Math.hypot(f.x - L.x, f.z - L.z) < L.r) L.lit = true;
      const goal = run && L.lit ? 1 : 0; if (!run) L.lit = false;
      if (L.on !== goal) { L.on += Math.sign(goal - L.on) * Math.min(Math.abs(goal - L.on), dt * 2.5); L.m.emissiveIntensity = L.base + L.on * L.max; }
    }
    steamT += dt; if (steamT > 0.22) { steamT = 0; for (const s of steamers) if (Math.hypot(f.x - s[0], f.z - s[1]) < 24) G.fx.emit(s[0] + (Math.random() - 0.5) * 0.2, s[2], s[1] + (Math.random() - 0.5) * 0.2, (Math.random() - 0.5) * 0.25, 0.7 + Math.random() * 0.4, (Math.random() - 0.5) * 0.25, '#f6f1e8', 0.12, 1.5, -0.25, 1.2, 3); }
  });
}
