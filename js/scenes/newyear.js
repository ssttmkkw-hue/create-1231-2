// The two levels of the New Year edition.
//   1. "新年好": one line of dominoes drawn as a flower (stem, two leaves, a five-petalled head). The song plays twice.
//   2. "你好 2027": a long chain through a home (study, dining room, living room) that ends in a pixel picture.
// Both are laid out for a tall phone screen: the chain travels up the screen (+x) and the camera slides along with it.
import * as P from '../paths.js';
import { buildHome } from './home.js';

const PI = Math.PI, TAU = PI * 2, PENTA = [0, 2, 4, 7, 9];

// ---------- songs (traditional). Notes are [midi, eighth-note steps]; 0 is a rest. ----------
const C = [48, 55], F = [41, 48], Gs = [43, 50], Am = [45, 52];
// "新年好" (the tune of "Oh My Darling, Clementine"), sung twice. 3/4 time with a two-step pickup.
const XNH1 = [[60, 1], [60, 1], [60, 2], [55, 2], [64, 1], [64, 1], [64, 2], [60, 2], [60, 1], [64, 1], [67, 2], [67, 2], [65, 1], [64, 1], [62, 4], [62, 1], [64, 1],
  [65, 2], [65, 2], [64, 1], [62, 1], [64, 2], [60, 2], [60, 1], [64, 1], [62, 2], [55, 2], [59, 1], [62, 1], [60, 4]];
const XNH = { notes: [...XNH1, ...XNH1], chords: [C, C, C, Gs, F, C, Gs, C, C, C, C, Gs, F, C, Gs, C] };
// "Auld Lang Syne": the verse, then the refrain twice
const ALS_T = [[67, 3], [64, 1], [64, 2], [60, 2], [62, 3], [60, 1], [62, 2], [64, 2], [60, 3], [57, 1], [57, 2], [55, 2]];
const ALS = {
  notes: [[0, 2], [55, 2], [60, 3], [60, 1], [60, 2], [64, 2], [62, 3], [60, 1], [62, 2], [64, 2], [60, 3], [60, 1], [64, 2], [67, 2], [69, 6], [69, 2], ...ALS_T, [60, 6], [69, 2], ...ALS_T, [60, 6], [69, 2], ...ALS_T, [60, 8]],
  chords: [C, C, C, Gs, Gs, C, C, F, F, C, C, Gs, Gs, Am, F, C, C, C, C, Gs, Gs, Am, F, C, C, C, Gs, Gs, Am, F, C, C, C],
};
const beats = mel => { const out = []; for (const [n, d] of mel.notes) { out.push(n || null); for (let i = 1; i < d; i++) out.push(null); } return out; };

function playChord(e, G) {
  if (!e.chord) return;
  e.chord.forEach((n, i) => G.audio.note(n, 'piano', 0.5 - i * 0.08, e.x, e.y, e.z));
  G.fx.ring(e.x, Math.max(0.02, e.y - 0.6), e.z, '#ffe2a0', 3.2);
}

// ---------- level 1: the flower ----------
// a five-petalled head drawn as one line that winds inward (outer end first)
function blossom(turns, { r0 = 1.5, gap = 1.7, k = 0.2, lobes = 5 } = {}) {
  const pts = [], n = Math.ceil(turns * 160);
  for (let i = 0; i <= n; i++) { const th = (1 - i / n) * turns * TAU, rb = r0 + gap * th / TAU, r = rb * (1 + k * Math.min(1, Math.max(0, (th - 4.4) / 4)) * Math.sin(lobes * th)); pts.push([Math.cos(th) * r, Math.sin(th) * r]); }
  return pts;
}
// One leaf, drawn out to its tip and back: two bowed edges and a rounded point. `a` and `b` are poses on the stem.
function leaf(a, tip, b, side) {
  const sg = -side, mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2, d = Math.atan2(tip[1] - mz, tip[0] - mx), be = 0.5, rt = 1.0;
  const c = [tip[0] - Math.cos(d) * rt, tip[1] - Math.sin(d) * rt], hs = d + sg * be, he = d + sg * (PI - be), f0 = hs - sg * PI / 2, f1 = he - sg * PI / 2;
  const t1 = [c[0] + Math.cos(f0) * rt, c[1] + Math.sin(f0) * rt], t2 = [c[0] + Math.cos(f1) * rt, c[1] + Math.sin(f1) * rt];
  return P.concat(P.bezier(a, P.pose(t1[0], t1[1], hs), 0.4), P.arc(c[0], c[1], rt, f0, f1).slice(1), P.bezier(P.pose(t2[0], t2[1], he), b, 0.42).slice(1));
}
// The whole flower as one path of the given length. Returns the points, how far along the head begins and its centre.
export function flowerPath(len) {
  const A = P.pose(3.7, -1.2, -1.15), B = P.pose(8.0, 0.1, 1.15), D = P.pose(13.0, -0.1, -0.95);
  const low = P.concat([[0, 0], [1.5, 0]], P.bezier(P.pose(1.5, 0, 0), A, 0.45).slice(1), leaf(A, [8.4, -4.9], B, -1).slice(1), leaf(B, [13.4, 4.9], D, 1).slice(1));
  const make = turns => {
    // turn the head so its outer end points down and to the left, where the stem arrives
    const raw = blossom(turns).map(([x, z]) => [x, -z]), a = Math.atan2(raw[0][1], raw[0][0]), rot = (-PI + 0.5) - a, r = Math.hypot(raw[0][0], raw[0][1]);
    const cx = 16.6 + r * 0.9, head = P.xform(raw, { rot, dx: cx, dz: 0.3 });
    const h0 = Math.atan2(head[3][1] - head[0][1], head[3][0] - head[0][0]), join = P.bezier(D, P.pose(head[0][0], head[0][1], h0), 0.42);
    return { pts: P.concat(low, join.slice(1), head.slice(1)), stem: P.length(low) + P.length(join), cx, cz: 0.3, turns };
  };
  let lo = 2, hi = 7;
  for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (P.length(make(mid).pts) < len) lo = mid; else hi = mid; }
  return make((lo + hi) / 2);
}

const flower = {
  id: 'flower', name: 'Happy New Year Song', zh: '新年好', env: 'lunar', style: 'ceramic', quiet: 0.35, melody: false, key: 62, noRewind: true, linger: 3.4, doneDelay: 1.6,
  cam: { pitch: 1.02, yaw: PI, track: true, follow: 16.5, followPitch: 0.66, lead: 0.1, latRate: 2.2, latLimit: 2.2, ease: 2.6, finish: 'top', topPitch: 1.22, spin: 0, zoom: 0.97 },
  build(B, G) {
    const def = this, T = G.THREE, per = 3, tr = 2, bt = beats(XNH), n = bt.length * per, L = (n - 1) * 0.6, fl = flowerPath(L);
    const sam = P.resample(fl.pts, 0.6, { fit: true }), nStem = Math.round(fl.stem / 0.6);
    let rMax = 1; for (const p of sam.slice(nStem)) rMax = Math.max(rMax, Math.hypot(p.x - fl.cx, p.z - fl.cz));
    const g0 = new T.Color('#2f9e5f'), g1 = new T.Color('#8fd18a'), pet = ['#ffd24a', '#ffc2a8', '#ff8fab', '#f0577f', '#d62f5e'].map(c => new T.Color(c));
    const petal = u => { const f = Math.min(0.999, Math.max(0, u)) * (pet.length - 1), i = Math.floor(f); return pet[i].clone().lerp(pet[i + 1], f - i); };
    sam.forEach((p, i) => {
      const b = Math.floor(i / per), on = i % per === 0, note = on ? bt[b % bt.length] : null, cb = b - 2;
      const chord = on && cb >= 0 && cb % 6 === 0 ? XNH.chords[(cb / 6) % XNH.chords.length] : null;
      const base = i < nStem ? g0.clone().lerp(g1, 0.5 + 0.5 * Math.sin(i * 0.35)) : petal(Math.hypot(p.x - fl.cx, p.z - fl.cz) / rMax);
      const e = B.domino(p.x, p.z, p.h, { s: chord ? 1.28 : note ? 1.08 : 0.92, note: note ? note + tr : undefined, color: note ? base.clone().lerp(new T.Color('#fff6dc'), 0.62) : base, starter: i === 0 });
      if (note) e.timbre = 'kalimba';
      if (chord) e.chord = chord.map(v => v + tr);
    });
    this.centre = [fl.cx, fl.cz];
    // Inside the head the view stops travelling: it sits halfway between the centre and the falling front, and closes in
    // as the line winds inward. (rb is the ring the front is on.)
    def.cam.stage = (G2, f) => {
      if (G2.state !== 'running' || G2.fallen < nStem - 10) return null;
      const u = Math.min(1, Math.max(0, (G2.fallen - nStem) / (n - nStem))), rb = 1.5 + 1.7 * (1 - u) * fl.turns, dx = f.x - fl.cx, dz = f.z - fl.cz, r = Math.hypot(dx, dz) || 1, m = rb * 0.5;
      return { x: fl.cx + dx / r * m, z: fl.cz + dz / r * m, r: rb * 0.62 + 2.6, pitch: 1.12 };
    };
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (const p of sam) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); }
    x0 -= 1.6; x1 += 1.4; z0 -= 1.2; z1 += 1.2;
    return { bounds: { cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, r: Math.hypot(x1 - x0, z1 - z0) / 2, x0, x1, z0, z1, ymax: 1.2 } };
  },
  onHit: playChord,
  onDone(G) {
    const [cx, cz] = this.centre, cols = ['#ffd24a', '#ff8fab', '#fff3d0', '#f0577f'];
    for (let i = 0; i < 5; i++) G.after(i * 0.16, () => { const a = i / 5 * TAU; G.fx.burst(cx + Math.cos(a) * 5, 1.2, cz + Math.sin(a) * 5, { n: 22, colors: cols, speed: 3.5, up: 4, size: 0.16, life: 1.7, grav: 2.2 }); });
    [0, 4, 7, 12].forEach((s, i) => G.after(i * 0.13, () => G.audio.note(62 + 12 + s, 'bell', 0.3 - i * 0.03)));
  },
};

// ---------- level 2: through the home to 2027 ----------
const DIG = {
  2: ['011110', '111111', '110011', '000011', '000110', '001100', '011000', '110000', '111111', '111111'],
  0: ['011110', '111111', '110011', '110011', '110011', '110011', '110011', '110011', '111111', '011110'],
  7: ['111111', '111111', '000011', '000110', '000110', '001100', '001100', '011000', '011000', '011000'],
};
// 11 x 11 characters, after the WenQuanYi bitmap font
const HAN = {
  新: ['00010000011', '11111101100', '01000101000', '00101001000', '11111101111', '00010001010', '11111101010', '00010001010', '01010101010', '10010010010', '00110100010'],
  年: ['00100000000', '00111111111', '01000010000', '10000010000', '00111111110', '00100010000', '00100010000', '11111111111', '00000010000', '00000010000', '00000010000'],
  快: ['00100010000', '00100010000', '00110111110', '10101010010', '10100010010', '10111111111', '00100010000', '00100011000', '00100100100', '00101000010', '00110000001'],
  乐: ['00000001110', '00111110000', '00100000000', '00100010000', '00100010000', '00111111111', '00000010000', '00010010100', '00100010010', '01000010001', '00000110000'],
};
// the picture as seen on screen: px[row from the top][column from the left]
function picture(T, W, H, rng) {
  const px = [], bg0 = new T.Color('#a01d33'), bg1 = new T.Color('#62123f');
  for (let r = 0; r < H; r++) { px.push([]); for (let c = 0; c < W; c++) { const k = bg0.clone().lerp(bg1, r / (H - 1)); k.offsetHSL(0, 0, (rng() - 0.5) * 0.03); px[r].push(k); } }
  const put = (rows, r0, c0, a, b) => rows.forEach((row, j) => [...row].forEach((v, i) => { if (v === '1') px[r0 + j][c0 + i] = new T.Color(a).lerp(new T.Color(b), j / (rows.length - 1)); }));
  [2, 0, 2, 7].forEach((d, i) => put(DIG[d], 2, 1 + i * 7, '#ffe9a8', '#ffbf4a'));
  put(HAN.新, 14, 2, '#fff6de', '#ffe2a2'); put(HAN.年, 14, 16, '#fff6de', '#ffe2a2');
  put(HAN.快, 27, 2, '#fff6de', '#ffe2a2'); put(HAN.乐, 27, 16, '#fff6de', '#ffe2a2');
  return px;
}
// A gently winding path from a to b (both travelling +x) whose length is exactly `len`.
function sLen(a, b, len, cycles = 1.5, sign = 1) {
  const make = amp => { const pts = [], n = 96; for (let i = 0; i <= n; i++) { const u = i / n, w = Math.sin(PI * u); pts.push([a.x + (b.x - a.x) * u, a.z + (b.z - a.z) * u * u * (3 - 2 * u) + sign * amp * Math.sin(TAU * cycles * u) * w * w]); } return pts; };
  let lo = 0, hi = 6;
  if (P.length(make(0)) > len) return make(0);
  for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (P.length(make(mid)) < len) lo = mid; else hi = mid; }
  return make((lo + hi) / 2);
}

// A plain S from pose a (travelling +x) to the line z = zb, exactly `len` long: returns the points and where it ends.
function sFit(a, zb, len) {
  const make = dx => { const pts = [], n = 64; for (let i = 0; i <= n; i++) { const u = i / n; pts.push([a.x + dx * u, a.z + (zb - a.z) * u * u * (3 - 2 * u)]); } return pts; };
  let lo = 0.5, hi = len;
  for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (P.length(make(mid)) < len) lo = mid; else hi = mid; }
  return { pts: make((lo + hi) / 2), x: a.x + (lo + hi) / 2 };
}
// A double spiral on a round rug: in one way, an S through the middle, and out the other. Enters at (cx, +4.4) and
// leaves at (cx, -4.4), both travelling +x.
function rugSpiral(cx) {
  const Ro = 4.4, g = 2.4, pts = [], N = 90;
  for (let i = 0; i <= N; i++) { const th = i / N * TAU, r = Ro - g * th / TAU, a = -PI / 2 + th; pts.push([cx + r * Math.cos(a), r * Math.sin(a)]); }
  pts.push(...P.arc(cx, -1, 1, -PI / 2, PI / 2).slice(1), ...P.arc(cx, 1, 1, -PI / 2, -PI * 1.5).slice(1));
  for (let i = 1; i <= N; i++) { const ps = i / N * TAU, r = 2 + g * ps / TAU, b = PI / 2 - ps; pts.push([cx + r * Math.cos(b), r * Math.sin(b)]); }
  return pts.map(([x, z]) => [x, -z]);
}

const home = {
  id: 'home', name: 'Hello 2027', zh: '你好 2027', env: 'home', style: 'ceramic', quiet: 0.45, melody: false, key: 65, last: true, noGround: true, noRewind: true, doneDelay: 2.4,
  cam: { pitch: 0.8, yaw: PI, track: true, close: true, follow: 15.5, followPitch: 0.6, lead: 0.2, latRate: 1.1, latLimit: 2.3, ease: 2.4, spin: 0, finish: 'top' },
  build(B, G, rng) { return buildCourse(this, B, G, rng); },
  onHit(e, G) { playChord(e, G); if (e.act) { const f = e.act; e.act = null; f(e); } },
  onFall(e, G) { if (!this.fin && e.field && G.fallen >= G.total - 8) this.celebrate(G); },
  onDone(G) { if (!this.fin) this.celebrate(G); },
  celebrate(G) {
    this.fin = true; G.slowFx = 1; G.mark('celebrate');
    const f = this.field, R = Math.random, key = 65, T = G.THREE;
    const cols = ['#ffd27a', '#ff8fa3', '#fff3d0', '#ffb347', '#ff6b81'];
    for (let i = 0; i < 10; i++) G.after(0.2 + i * 0.42, () => {
      const hue = [0.11, 0.97, 0.06, 0.13, 0.94, 0.52][i % 6], c1 = new T.Color().setHSL(hue, 0.95, 0.62), c2 = new T.Color().setHSL((hue + 0.07) % 1, 0.9, 0.75);
      const x = f.cx + (R() - 0.5) * f.hx * 2.1, y = 5 + R() * 4, z = f.cz + (i % 2 ? -1 : 1) * f.hz * (0.25 + R() * 0.85);
      G.fx.burst(x, y, z, { n: 150, speed: 15, colors: ['#' + c1.getHexString(), '#' + c1.getHexString(), '#' + c2.getHexString(), '#fff4d8'], size: 0.8, life: 2.1, grav: 3, drag: 1.5 });
      G.audio.one('pop', 0.5, 0.7 + R() * 0.5, x, y, z); G.audio.one('sparkle', 0.22, 0.9 + R() * 0.3, x, y, z);
    });
    for (let i = 0; i < 80; i++) G.after(R() * 3.6, () => G.fx.emit(f.cx + (R() - 0.5) * f.hx * 2.4, 8 + R() * 3, f.cz + (R() - 0.5) * f.hz * 2.4, (R() - 0.5) * 1.2, -0.6, (R() - 0.5) * 1.2, cols[(R() * cols.length) | 0], 0.36, 4.2, 1.1, 0.5));
    [0, 4, 7, 12, 16, 19, 24].forEach((s, i) => G.after(0.12 + i * 0.13, () => G.audio.note(key + s, 'bell', 0.42 - i * 0.03)));
    [-24, -17, -12].forEach(s => G.audio.note(key + s, 'piano', 0.4));
    G.after(4.6, () => {});
    G.emit('greet');
  },
};

function buildCourse(def, B, G, rng) {
  const T = G.THREE, K = G.K, V = (x, y, z) => ({ x, y, z }), tr = 5, bt = beats(ALS), NT = bt.length * 3, A = { path: [], keep: [] };   // A collects anchors for the furniture
  // every domino of the route carries the tune on; gadgets are the rests between phrases
  let dom = 0;
  const hueAt = k => (0.985 + k / NT * 1.03) % 1;
  const lay = (p, o = {}) => {
    const k = dom++, b = Math.floor(k / 3), on = k % 3 === 0 && b < bt.length, note = on ? bt[b] : null, chord = on && b % 4 === 0 ? ALS.chords[(b / 4) % ALS.chords.length] : null;
    const c = new T.Color().setHSL(hueAt(k), note ? 0.85 : 0.72, note ? 0.78 : 0.56);
    const e = B.domino(p.x, p.z, p.h, { y: o.y, s: chord ? 1.28 : note ? 1.08 : 0.92, note: note ? note + tr : undefined, color: c, starter: o.starter });
    if (note) e.timbre = 'bell';
    if (chord) e.chord = chord.map(v => v + tr);
    if (!o.y) { A.path.push([p.x, p.z]); A.keep.push([p.x, p.z, 0.75]); }
    return e;
  };
  // n dominoes along a path (the path is cut or its spacing nudged so the count is exact)
  const mrun = (pts, o = {}) => P.resample(pts, 0.6, { fit: true }).map((p, i) => lay(p, { ...o, starter: o.starter && i === 0 }));
  const plain = (pts, col) => { for (const p of P.resample(pts, 0.6, { fit: true })) A.keep.push([p.x, p.z, 0.75]); return B.run(pts, { spacing: 0.6, color: col }); };
  const keepLine = (xa, za, xb, zb, r) => { const n = Math.ceil(Math.hypot(xb - xa, zb - za) / r) + 1; for (let i = 0; i <= n; i++) A.keep.push([xa + (xb - xa) * i / n, za + (zb - za) * i / n, r]); };

  // ---- 1. the study desk: a short run, a marble and a ruler track down to the floor ----
  const zD = -3, dy = 3.2;
  B.slab(3.15, dy - 0.1, zD, 9.3, 0.2, 4, { color: '#b9814f' });
  mrun(P.line(0.45, zD, 7.05, zD), { y: dy, starter: true });
  B.ball(7.93, dy + 0.375, zD, 0.4, { color: '#3d8bbf', linDamp: 0.55, track: true, density: 2.4 });
  const trk = [[7.63, dy, zD], [13.35, 2.55, zD]];
  for (let i = 1; i <= 6; i++) { const a = -PI / 2 + i / 6 * PI / 2; trk.push([13.35 + Math.cos(a) * 2.5, 2.55 - i * 0.05, zD + 2.5 + Math.sin(a) * 2.5]); }
  trk.push([15.85, 2.07, zD + 4]);
  for (let i = 1; i <= 6; i++) { const a = i / 6 * PI / 2; trk.push([18.35 - Math.cos(a) * 2.5, 2.07 - i * 0.05, zD + 4 + Math.sin(a) * 2.5]); }
  const zT = zD + 6.5;
  trk.push([25.2, 0.55, zT], [26.6, 0.5, zT]);
  B.track(trk, { w: 1.0, railH: 0.62, color: '#f0d9a8', railColor: '#c98a4b' });
  for (const p of [trk[1], trk[7], trk[8], trk[14], trk[15]]) B.deco(B.mesh('cyl', 0.08, p[1], 0.08, '#8a6a4c', { p: [p[0], p[1] / 2 - 0.1, p[2]] }));
  A.desk = { x0: -1.5, x1: 7.8, z: zD, y: dy }; A.study = [-7.5];
  for (let i = 1; i < trk.length; i++) keepLine(trk[i - 1][0], trk[i - 1][2], trk[i][0], trk[i][2], 1.0);

  // ---- 2. across the study floor to a row of books that grow ----
  const r1 = mrun(P.concat([[27.9, zT]], sLen(P.pose(28.5, zT, 0), P.pose(52.2, 0, 0), 46.4 * 0.6).slice(1)));
  let l = r1[r1.length - 1], x = l.x, s = 1;
  const bookCols = ['#2f6fb7', '#e0a526', '#2f9e6f', '#d8433f'];
  for (let i = 0; i < 4; i++) { const ns = s * 1.27; x += 0.56 * (s + ns) / 2; s = ns; B.domino(x, 0, 0, { s, color: bookCols[i], color2: '#f4ead6' }); }
  A.run1 = [27.9, l.x]; A.books = [l.x, x]; keepLine(l.x, 0, x + 1, 0, 1.6);
  // ---- 3. the biggest book lands on a button: a toy cannon lobs a ball through the doorway into a funnel ----
  const xb = x + s * 0.82, xc = xb + 2.1, xf = xc + 7.9;
  const shot = B.ball(xc, 0.75, 0, 0.36, { color: '#ef476f', linDamp: 0, track: true, density: 2 });
  B.deco(B.mesh('cyl', 0.5, 1.0, 0.5, '#2f3440', { p: [xc, 0.42, 0], metal: 0.6, rough: 0.4 }));
  B.slab(xc, 0.2, 0, 0.8, 0.4, 0.8, { color: '#2f3440', invisible: true });
  B.button(xb, 0, 0, { r: 0.6, filter: e => e.kind === K.DOMINO, onPress: () => {
    G.mark('cannon'); shot.rb.wakeUp(); shot.rb.setLinvel(V(7.9, 22.2, 0), true);
    G.fx.burst(xc, 1.1, 0, { n: 18, color: '#ffe2a0', speed: 3, up: 5, size: 0.14, life: 0.7 }); G.audio.one('pop', 0.8, 0.8, xc, 1, 0); G.audio.buzz(16);
  } });
  A.cannon = xc; A.door1 = xc + 2.6; keepLine(xb, 0, xc, 0, 1.0); A.keep.push([xf, 0, 3.0]);
  B.funnel(xf, 1.5, 0, { rTop: 2.2, rBot: 0.58, hgt: 1.15, color: '#e8b04a', color2: '#f6efe0' });
  let train;
  B.button(xf, 0, 0, { r: 0.7, filter: e => e.kind === K.BALL, onPress: e => { G.mark('train'); train.go(); e.track = false; e.rb.setLinearDamping(2.5); e.rb.setAngularDamping(2.5); } });
  // ---- 4. the toy train runs past the dinner table and bumps three big dominoes ----
  const xt = xf + 3.5, zR = 0.6, zE = -1.2;
  train = B.train(P.concat(P.line(xt, zR, xt + 6, zR), P.bezier(P.pose(xt + 6, zR, 0), P.pose(xt + 11.5, zE, 0), 0.45).slice(1), [[xt + 12.6, zE]]), { speed: 4.2, cars: 2 });
  x = xt + 13.2; s = 1.5; B.domino(x, zE, 0, { s, color: '#e4572e' });
  for (const ns of [1.25, 1.0]) { x += 0.56 * (s + ns) / 2; s = ns; B.domino(x, zE, 0, { s, color: ns > 1.1 ? '#f3a712' : '#70c1b3' }); }
  A.funnel = xf; A.train = [xt, xt + 12.6]; keepLine(xt - 0.5, zR, xt + 6, zR, 1.1); keepLine(xt + 6, zR, xt + 11.5, zE, 1.1); keepLine(xt + 11.5, zE, x + 0.5, zE, 1.5);
  // ---- 5. through the dining room to the pendulum ----
  const zL = -1.5, x2 = x + 0.55;
  const r2 = mrun(P.concat([[x2, zE]], sLen(P.pose(x2 + 0.6, zE, 0), P.pose(x2 + 23, zL, 0), 46.4 * 0.6).slice(1)));
  l = r2[r2.length - 1];
  const px = l.x + 1.7, pend = B.pendulum(px, 4.3, 0, { len: 3.35, h: 0, angle: -1.15, r: 0.5, frameW: 2.3, color: '#e9b949' });
  B.button(l.x + 0.7, 0, zL, { r: 0.45, filter: e => e.kind === K.DOMINO, onPress: () => { G.mark('pendulum'); pend.release(); } });
  A.run2 = [x2, l.x]; A.pend = px; A.door2 = px + 5.2; A.keep.push([px, 0, 2.9], [l.x + 0.7, zL, 0.9]);
  // ---- 6. the bob knocks a lane that splits round a gift box of balloons and joins again ----
  const lane = mrun(P.line(px + 0.5, 0, px + 7.1, 0)), e0 = lane[lane.length - 1], R = 2.7, gx = e0.x + 4.4;
  const [fa, fb] = P.fork(0, 0, -PI / 2), arms = [];
  for (const [f, sg] of [[fa, -1], [fb, 1]]) {
    const th = sg > 0 ? -PI / 2 + 0.55 : PI * 1.5 - 0.55, cz = -4.4;
    const ap = P.pose(Math.cos(th) * R, cz + Math.sin(th) * R, sg > 0 ? Math.atan2(-Math.cos(th), Math.sin(th)) : Math.atan2(Math.cos(th), -Math.sin(th)));
    const pts = P.concat(P.bezier(f, P.pose(sg * R, cz, -PI / 2), 0.5), P.arc(0, cz, R, sg > 0 ? 0 : PI, th).slice(1), P.bezier(ap, P.pose(sg * 0.3, cz - R - 1.0, -PI / 2 - sg * 0.35), 0.4).slice(1));
    arms.push(P.xform(pts, { rot: PI / 2, dx: e0.x, dz: 0 }));
  }
  mrun(arms[0]); plain(arms[1], u => new T.Color().setHSL(hueAt(dom - 8 + u * 8), 0.72, 0.56));
  const big = B.domino(e0.x + R + 4.4 + 1.5, 0, 0, { s: 1.3, color: '#ffd27a' });
  const cw = 1.5, ch = 1.5, cols = ['#ff5d8f', '#ffd23f', '#7bdc4c', '#35c6ff', '#b57bff', '#ff9a3c'], balloons = [];
  for (const [ax, az, sx, sz] of [[-cw, 0, 0.12, cw * 2], [cw, 0, 0.12, cw * 2], [0, -cw, cw * 2, 0.12], [0, cw, cw * 2, 0.12]]) B.slab(gx + ax, ch / 2, az, sx, ch, sz, { color: '#d8334a' });
  const lid = B.gate(gx, ch + 0.06, 0, cw * 2 + 0.2, 0.12, cw * 2 + 0.2, { color: '#ffcf6b', move: [0, 0, 3.6], dur: 0.7 });
  for (let i = 0; i < 12; i++) balloons.push(B.balloon(gx - 0.75 + (i % 3) * 0.75, 0.45 + Math.floor(i / 9) * 0.8, -0.9 + (Math.floor(i / 3) % 3) * 0.9 + (i > 8 ? 0.4 : 0), { color: cols[i % 6], r: 0.36 }));
  big.act = () => { G.mark('balloons'); lid.open(); for (const b of balloons) if (!b.dead) b.rb.wakeUp(); G.audio.one('sparkle', 0.3, 1, gx, 2, 0); };
  A.gift = gx; A.keep.push([gx, 0, 2.6], [gx, 2.2, 2.2], [gx, 4.2, 2.0], [big.x, 0, 1.4]);
  const x3 = big.x + 0.66, tailN = 48 - lane.length - P.resample(arms[0], 0.6, { fit: true }).length;
  const r3 = mrun(sLen(P.pose(x3, 0, 0), P.pose(x3 + (tailN - 1) * 0.6 - 1.2, -3.1, 0), (tailN - 1) * 0.6));
  l = r3[r3.length - 1];
  // ---- 7. party-popper alley: rows across the room, a popper goes off at every tube ----
  const gap = 2.1, Rr = gap / 2, wA = 2.75, rows = 5, xa = l.x + 0.6, alley = [[xa, -wA]];
  // quarter turn in, then rows joined by half circles
  alley.push(...P.arc(xa, -wA + Rr, Rr, -PI / 2, 0).slice(1));
  let ax = xa + Rr, dir = 1;
  for (let i = 0; i < rows; i++) {
    alley.push([ax, dir * (wA - Rr)]);
    if (i < rows - 1) alley.push(...P.arc(ax + Rr, dir * (wA - Rr), Rr, PI, PI - dir * PI).slice(1));
    else alley.push(...P.arc(ax + Rr, dir * (wA - Rr), Rr, PI, PI - dir * PI / 2).slice(1));
    ax += gap; dir = -dir;
  }
  const al = mrun(alley);
  let tube = 0;
  al.forEach((e, i) => {
    if (i % 5 !== 2 || Math.abs(Math.cos(e.h)) > 0.25) return;
    const k = tube++, tx = e.x0 - 0.95, tz = e.z0; A.keep.push([tx, tz, 0.5]);
    B.deco(B.mesh('cone', 0.34, 0.9, 0.34, ['#d8334a', '#ffc857', '#2f9e6f', '#3d8bbf'][k % 4], { p: [tx, 0.45, tz], rot: [PI, 0, 0] }));
    e.act = () => {
      const hue = (k * 0.19) % 1, c1 = new T.Color().setHSL(hue, 0.95, 0.6), c2 = new T.Color().setHSL((hue + 0.07) % 1, 0.9, 0.72), top = 2.9 + (k % 3) * 0.7;
      for (let j = 0; j < 6; j++) G.after(j * 0.04, () => G.fx.emit(tx, 0.9 + j * top / 6.5, tz, 0, 2.5, 0, '#ffe2a0', 0.16, 0.35, 1, 1));
      G.audio.one('whoosh', 0.16, 1.6, tx, 1, tz);
      G.after(0.3, () => { G.fx.burst(tx, top, tz, { n: 70, speed: 6, colors: ['#' + c1.getHexString(), '#' + c2.getHexString(), '#fff4d8'], size: 0.4, life: 1.9, grav: 3.2, drag: 1.7 }); G.audio.one('pop', 0.36, 0.8 + Math.random() * 0.5, tx, top, tz); });
    };
  });
  l = al[al.length - 1];
  A.alley = [xa, l.x];
  // ---- 8. the living-room rug: a double spiral, watched from above ----
  const xs = l.x + 0.6, toRug = sFit(P.pose(xs, l.z, 0), 4.4, 9 * 0.6), cxs = toRug.x + 0.6;
  const rugIn = mrun(toRug.pts), rug = mrun(rugSpiral(cxs));
  let onRug = false;
  rugIn[Math.max(0, rugIn.length - 7)].act = () => { onRug = true; G.mark('rug'); };
  rug[rug.length - 9].act = () => { onRug = false; };
  def.cam.stage = () => (onRug && G.state === 'running' ? { x: cxs, z: 0, r: 5.5, pitch: 1.08 } : null);
  A.rug = cxs;
  l = rug[rug.length - 1];
  // ---- 9. the last stretch: a fork, two arms that race up both sides of the field, and the picture ----
  // The field falls back towards the viewer from its far edge, so the faces that carry the picture stay hidden until then
  // and "2027" is the first thing to appear.
  const W = 29, H = 39, dz = 0.56, dx = 0.5, z0 = (W - 1) * dz / 2, q = 0.354, ang = 0.66, ca = Math.cos(ang), sa = Math.sin(ang), Rm = 1.5, R2 = 1.2, Rb = 1.3, zs = z0 + 1.2, gold = '#ffcf6b';
  const armOf = Sx => {
    const A1 = [Sx + 0.5 * ca, 0.5 * sa], A2 = [Sx + 1.2 * ca, 1.2 * sa], Cc = [A2[0] - Rm * sa, A2[1] + Rm * ca], xL = Cc[0] + Rm;
    const x0 = xL + 2.0, xF = x0 + (H - 1) * dx + 0.52, xc = xF + q - 0.707 * Rb, zc = z0 + q + 0.707 * Rb;
    const arm = P.concat([A1, A2], P.arc(Cc[0], Cc[1], Rm, ang - PI / 2, 0), [[xL, zs - R2]], P.arc(xL + R2, zs - R2, R2, PI, PI / 2), [[xc - 3.8, zs]],
      P.bezier(P.pose(xc - 3.8, zs, 0), P.pose(xc, zc + Rb, 0), 0.45).slice(1), P.arc(xc, zc, Rb, PI / 2, -PI / 4).slice(1));
    return { arm, x0, xF };
  };
  // whatever is left of the tune is shared between the lead (an S back to the centre line, then straight) and the arm
  const armN = P.resample(armOf(0).arm, 0.6, { fit: true }).length, straightN = 6, sN = NT - dom - armN - straightN;
  const back = sFit(P.pose(l.x + 0.6, l.z, 0), 0, (sN - 1) * 0.6), Sx = back.x + straightN * 0.6;
  mrun(back.pts);
  const lead2 = mrun(P.line(back.x + 0.6, 0, Sx, 0));
  const { arm, x0, xF } = armOf(Sx);
  mrun(arm); plain(arm.map(([ax2, az2]) => [ax2, -az2]), u => new T.Color().setHSL(hueAt(NT - armN + u * armN), 0.72, 0.56));
  def.count = [dom, NT];
  // the field: ivory dominoes whose hidden backs hold the picture. Row 0 is nearest (bottom of the screen); columns run right to left.
  const pic = picture(T, W, H, rng);
  for (let col = 0; col < W; col++) for (let row = 0; row < H; row++) B.domino(x0 + row * dx, z0 - col * dz, PI, { color: '#f1ebdf', color2: pic[H - 1 - row][W - 1 - col] }).field = true;
  const bell = d => 48 + tr + 12 * Math.floor(d / 5) + PENTA[d % 5];
  const whole = { x0: Sx - 2.4, x1: xF + 1.6, z0: -z0 - 3.0, z1: z0 + 3.0, ymax: 1 }, tight = { x0: x0 - 1.9, x1: xF + 0.9, z0: -z0 - 1.55, z1: z0 + 1.55, ymax: 1 };
  def.field = { cx: (x0 + xF) / 2, cz: 0, hx: H * dx / 2, hz: W * dz / 2 }; def.fin = false;
  // Two rows of feeders run in from the far corners and meet at the middle column, which has no feeder of its own: the
  // last feeder of each side tips onto it from either side, so it falls straight.
  for (let k = 0; k < (W - 1) / 2; k++) {
    const a = B.domino(xF, z0 - k * dz, -PI * 0.75, { color: gold }), b = B.domino(xF, -z0 + k * dz, PI * 0.75, { color: gold });
    if (k % 3 === 0) { a.note = bell(k / 3 + 2); b.note = bell(k / 3); a.timbre = b.timbre = 'bell'; }
    if (k === 0) a.act = () => { G.slowFx = 0.66; G.mark('reveal'); G.cam.over.box = tight; G.cam.over.t.set((tight.x0 + tight.x1) / 2, 0, 0); };
  }
  // at the fork the camera rises to look straight down on the whole field
  lead2[0].act = () => {
    const cam = G.cam, port = G.vw < G.vh * 0.8, short = G.vh < 560;
    cam.cfg.follow = false; cam.cfg.runPitch = cam.cfg.topPitch = 1.47; cam.cfg.vfrac = short ? 0.84 : port ? 0.64 : 0.62; G.liftGoal = short ? 0.02 : port ? 0.045 : 0.1;
    cam.over.box = whole; cam.over.t.set((whole.x0 + whole.x1) / 2, 0, 0); G.mark('rise');
  };
  A.panel = { x0, x1: xF, z0, Sx }; A.slalom = [l.x + 2, back.x - 1]; A.end = xF + 11;
  for (let x = x0 - 1; x <= xF + 1; x += 2.5) A.keep.push([x, 0, 4.6], [x, 5, 3.6], [x, -5, 3.6]);
  buildHome(B, G, A);
  const xe = A.end;
  return { bounds: { cx: xe / 2, cz: 0, r: xe / 2 + 8, x0: -7, x1: xe, z0: -12.5, z1: 12.5, ymax: 4 } };
}

export const LEVELS = [flower, home];
