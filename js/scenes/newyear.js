// The two levels of the New Year edition.
//   1. "新年好": one line of dominoes drawn as a flower (stem, two leaves, a five-petalled head). The song plays twice.
//   2. "你好 2027": a long chain round a home (study, dining table, kitchen, hall, living room) that ends in a pixel
//      picture. The route turns two corners; the camera turns a quarter with it each time.
// Both are laid out for a tall phone screen: the chain travels up the screen and the camera slides along with it.
import * as P from '../paths.js';
import { buildHome } from './home.js';
import { picture } from './picture.js';
import { makeDeck } from './cards.js';

const PI = Math.PI, TAU = PI * 2, PENTA = [0, 2, 4, 7, 9];

// ---------- songs (traditional). Notes are [midi, eighth-note steps]; 0 is a rest. ----------
const C = [48, 55], F = [41, 48], Gs = [43, 50], Am = [45, 52];
// "新年好" (the tune of "Oh My Darling, Clementine"), sung twice. 3/4 time with a two-step pickup.
const XNH1 = [[60, 1], [60, 1], [60, 2], [55, 2], [64, 1], [64, 1], [64, 2], [60, 2], [60, 1], [64, 1], [67, 2], [67, 2], [65, 1], [64, 1], [62, 4], [62, 1], [64, 1],
  [65, 2], [65, 2], [64, 1], [62, 1], [64, 2], [60, 2], [60, 1], [64, 1], [62, 2], [55, 2], [59, 1], [62, 1], [60, 4]];
const XNH = { notes: [...XNH1, ...XNH1], chords: [C, C, C, Gs, F, C, Gs, C, C, C, C, Gs, F, C, Gs, C] };
// "Auld Lang Syne": the verse, then the refrain
const ALS_T = [[67, 3], [64, 1], [64, 2], [60, 2], [62, 3], [60, 1], [62, 2], [64, 2], [60, 3], [57, 1], [57, 2], [55, 2]];
export const ALS = {
  notes: [[0, 2], [55, 2], [60, 3], [60, 1], [60, 2], [64, 2], [62, 3], [60, 1], [62, 2], [64, 2], [60, 3], [60, 1], [64, 2], [67, 2], [69, 6], [69, 2], ...ALS_T, [60, 6], [69, 2], ...ALS_T, [60, 8]],
  chords: [C, C, C, Gs, Gs, C, C, F, F, C, C, Gs, Gs, Am, F, C, C, C, C, Gs, Gs, Am, F, C, C],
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

// ---------- level 2: round the home to 2027 ----------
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
// A stretch of the route is laid out in its own frame (travelling +x, +z to the right of the screen) and turned into
// the house: the three legs of the route are a quarter turn apart.
const frame = (ox, oz, th) => {
  const c = Math.round(Math.cos(th)), s = Math.round(Math.sin(th));
  return {
    ox, oz, th,
    p: (x, z) => [ox + x * c - z * s, oz + x * s + z * c],
    inv: (wx, wz) => [(wx - ox) * c + (wz - oz) * s, -(wx - ox) * s + (wz - oz) * c],
    pts: a => a.map(q => (q.length > 2 ? [ox + q[0] * c - q[2] * s, q[1], oz + q[0] * s + q[2] * c] : [ox + q[0] * c - q[1] * s, oz + q[0] * s + q[1] * c])),
    v: (vx, vy, vz) => ({ x: vx * c - vz * s, y: vy, z: vx * s + vz * c }),
    box: b => { const [xa, za] = [ox + b.x0 * c - b.z0 * s, oz + b.x0 * s + b.z0 * c], [xb, zb] = [ox + b.x1 * c - b.z1 * s, oz + b.x1 * s + b.z1 * c]; return { x0: Math.min(xa, xb), x1: Math.max(xa, xb), z0: Math.min(za, zb), z1: Math.max(za, zb), ymax: b.ymax }; },
  };
};

const HOME_CAM = { pitch: 0.8, yaw: PI, yawGoal: PI, yawRate: 0.5, track: true, close: true, follow: 15.5, followPitch: 0.6, lead: 0.2, latRate: 1.2, latLimit: 2.2, ease: 2.4, spin: 0, finish: 'top' };
const home = {
  id: 'home', name: "New Year's Eve", zh: '跨年夜', env: 'home', style: 'ceramic', quiet: 0.45, melody: false, key: 65, last: true, noGround: true, noRewind: true, doneDelay: 2.4,
  cam: { ...HOME_CAM },
  build(B, G, rng) { return buildCourse(this, B, G, rng); },
  onHit(e, G) { playChord(e, G); if (e.act) { const f = e.act; e.act = null; f(e); } },
  onFall(e, G) { if (this.finale) this.finale.fell(e); if (!this.fin && e.field && G.fallen >= G.total - 8) this.celebrate(G); },
  onDone(G) { if (!this.fin) this.celebrate(G); },
  // fireworks round the picture (not over it), then paper confetti drifting down
  celebrate(G) {
    this.fin = true; G.slowFx = 1; G.mark('celebrate');
    const f = this.field, R = Math.random, key = 65, fx = G.fx;
    const types = ['peony', 'ring', 'willow', 'peony', 'palm', 'peony', 'ring', 'willow'], hues = [0.11, 0.97, 0.13, 0.55, 0.06, 0.94, 0.33, 0.12];
    // most shells burst beyond the two ends of the picture (top and bottom of a tall screen), some at its sides, a few small ones over it
    for (let i = 0; i < 15; i++) G.after(1.25 + i * 0.36 + R() * 0.12, () => {
      const k = i % 4, sg = i % 2 ? -1 : 1, over = k === 3;
      const x = over ? f.cx + (R() - 0.5) * f.hx * 1.5 : k === 2 ? f.cx + (R() - 0.5) * f.hx * 1.8 : f.cx + sg * (f.hx + 2.5 + R() * 4.5);
      const z = over ? f.cz + (R() - 0.5) * f.hz * 1.4 : k === 2 ? f.cz + sg * (f.hz + 1.5 + R() * 3) : f.cz + (R() - 0.5) * f.hz * 2.2;
      fx.rocket(x, z, 5.5 + R() * 3.5, { type: types[i % types.length], hue: hues[i % hues.length] + (R() - 0.5) * 0.04, scale: over ? 0.85 : 1.2 + R() * 0.45, size: over ? 2.2 : 2.9 });
    });
    const cols = ['#ffd27a', '#ff8fa3', '#fff3d0', '#ffb347', '#ff6b81', '#7fd6ff'];
    for (let i = 0; i < 110; i++) G.after(1.4 + R() * 4.2, () => fx.emit(f.cx + (R() - 0.5) * f.hx * 2.6, 9 + R() * 3, f.cz + (R() - 0.5) * f.hz * 2.8, (R() - 0.5) * 1.6, -1, (R() - 0.5) * 1.6, cols[(R() * cols.length) | 0], 0.2 + R() * 0.12, 4.5, 1.2, 0.9, 2));
    [0, 4, 7, 12, 16, 19, 24].forEach((s, i) => G.after(0.12 + i * 0.13, () => G.audio.note(key + s, 'bell', 0.42 - i * 0.03)));
    [-24, -17, -12].forEach(s => G.audio.note(key + s, 'piano', 0.4));
    G.after(6.5, () => {});
    G.after(1.1, () => G.emit('greet'));
  },
};

function buildCourse(def, B, G, rng) {
  const T = G.THREE, K = G.K, V = (x, y, z) => ({ x, y, z }), tr = 5, bt = beats(ALS), NT = bt.length * 3, grav = G.gravity || 40;
  const FA = frame(0, 0, 0), A = { path: [], keep: [], FA };   // A collects anchors for the furniture
  let F = FA, dom = 0;
  const cam = def.cam;
  // ---- helpers that work in the current leg's frame ----
  const W = (x, z) => F.p(x, z);
  const keepL = (x, z, r) => A.keep.push([...W(x, z), r]);
  const keepLine = (xa, za, xb, zb, r) => { const n = Math.ceil(Math.hypot(xb - xa, zb - za) / r) + 1; for (let i = 0; i <= n; i++) keepL(xa + (xb - xa) * i / n, za + (zb - za) * i / n, r); };
  const dominoL = (x, z, h, o) => { const [wx, wz] = W(x, z), e = B.domino(wx, wz, h + F.th, o); e.lx = x; e.lz = z; return e; };
  const slabL = (x, y, z, sx, sy, sz, o = {}) => { const [wx, wz] = W(x, z); return B.slab(wx, y, wz, sx, sy, sz, { ...o, h: (o.h || 0) + F.th }); };
  const meshL = (kind, sx, sy, sz, color, p, o = {}) => { const [wx, wz] = W(p[0], p[2]), m = B.mesh(kind, sx, sy, sz, color, { ...o, p: [wx, p[1], wz] }); m.rotation.y -= F.th; return B.deco(m); };
  const buttonL = (x, z, o) => { const [wx, wz] = W(x, z); return B.button(wx, o.y || 0, wz, o); };
  // every domino of the route carries the tune on; gadgets are the rests between phrases
  const hueAt = k => (0.985 + k / NT * 1.03) % 1;
  const lay = (p, o = {}) => {
    const k = dom++, b = Math.floor(k / 3), on = k % 3 === 0 && b < bt.length, note = on ? bt[b] : null, chord = on && b % 4 === 0 ? ALS.chords[(b / 4) % ALS.chords.length] : null;
    const c = new T.Color().setHSL(hueAt(k), note ? 0.85 : 0.72, note ? 0.78 : 0.56);
    const e = dominoL(p.x, p.z, p.h, { y: o.y, s: chord ? 1.28 : note ? 1.08 : 0.92, note: note ? note + tr : undefined, color: c, starter: o.starter });
    if (note) e.timbre = 'bell';
    if (chord) e.chord = chord.map(v => v + tr);
    if (!o.y) { A.path.push(W(p.x, p.z)); keepL(p.x, p.z, 0.75); }
    return e;
  };
  const mrun = (pts, o = {}) => P.resample(pts, 0.6, { fit: true }).map((p, i) => lay(p, { ...o, starter: o.starter && i === 0 }));
  const plain = (pts, col) => { for (const p of P.resample(pts, 0.6, { fit: true })) keepL(p.x, p.z, 0.75); return B.run(F.pts(pts), { spacing: 0.6, color: col }); };
  const last = a => a[a.length - 1];
  const UPV = new T.Vector3(0, 1, 0);
  const rodW = (a, b, r, color, o = {}) => { const d = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), len = d.length(), m = B.mesh('cyl', r, len, r, color, { p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], cast: false, ...o }); m.quaternion.setFromUnitVectors(UPV, d.normalize()); return B.deco(m); };

  // =====================================================================================================
  // LEG A (travelling +x): the study desk, the floor, a ball over three drums and along the dinner table
  // =====================================================================================================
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
  A.desk = { x0: -1.5, x1: 7.8, z: zD, y: dy };
  for (let i = 1; i < trk.length; i++) keepLine(trk[i - 1][0], trk[i - 1][2], trk[i][0], trk[i][2], 1.0);

  // ---- 2. across the study floor to a row of books that grow ----
  const r1 = mrun(P.concat([[27.9, zT]], sLen(P.pose(28.5, zT, 0), P.pose(43.4, 0, 0), 28 * 0.6).slice(1)));
  let l = last(r1), x = l.lx, s = 1;
  const bookCols = ['#2f6fb7', '#e0a526', '#2f9e6f', '#d8433f'];
  for (let i = 0; i < 4; i++) { const ns = s * 1.27; x += 0.56 * (s + ns) / 2; s = ns; B.domino(x, 0, 0, { s, color: bookCols[i], color2: '#f4ead6' }); }
  A.run1 = [27.9, l.lx]; A.books = [l.lx, x]; keepLine(l.lx, 0, x + 1, 0, 1.6);

  // ---- 3. the biggest book lands on a button: a ball pops out of a cup and bounces up three drums onto the table ----
  const xb = x + s * 0.82, xc = xb + 2.1, rB = 0.38, tableY = 3.0, tx0 = xc + 12.8, tx1 = tx0 + 13;
  const pads = [[xc + 3.8, 0.8], [xc + 7.2, 1.5], [xc + 10.6, 2.2], [tx0 + 1.2, tableY]];   // where it lands: three drums, then the table
  const bb = B.ball(xc, 0.4 + rB, 0, rB, { color: '#fff3dc', linDamp: 0, angDamp: 0.3, track: true, density: 2, restitution: 0 });
  B.slab(xc, 0.2, 0, 0.8, 0.4, 0.8, { invisible: true });
  // the launcher: a navy tub with gold hoops and a ring of stars
  B.deco(B.mesh('cyl', 0.56, 0.95, 0.56, '#24306e', { p: [xc, 0.4, 0], rough: 0.45 }));
  for (const [y, r] of [[0.06, 0.62], [0.47, 0.585], [0.86, 0.63]]) B.deco(B.mesh('cyl', r, y === 0.47 ? 0.05 : 0.1, r, '#e9b949', { p: [xc, y, 0], metal: 0.6, rough: 0.35 }));
  for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; B.deco(B.mesh('ball', 0.055, 0.055, 0.03, '#fff3c4', { p: [xc + Math.cos(a) * 0.565, 0.67, Math.sin(a) * 0.565], rot: [0, -a + PI / 2, 0], cast: false })); }
  const heads = [];
  pads.slice(0, 3).forEach(([px, top], i) => {
    B.slab(px, top / 2, 0, 1.5, top, 1.5, { invisible: true });
    // a toy drum: coloured shell, gold hoops, white cord laced in a zig-zag between them
    B.deco(B.mesh('cyl', 0.84, top - 0.1, 0.84, ['#c8323a', '#2a4a9a', '#1f8a7a'][i], { p: [px, (top - 0.1) / 2, 0], rough: 0.5 }));
    const yLo = 0.1, yHi = top - 0.17, nz = 7 + i * 2;
    for (const y of [yLo, yHi]) B.deco(B.mesh('cyl', 0.89, 0.13, 0.89, '#e9b949', { p: [px, y, 0], metal: 0.65, rough: 0.3 }));
    for (let k = 0; k < nz * 2; k++) {
      const a0 = k / (nz * 2) * TAU, a1 = (k + 1) / (nz * 2) * TAU, up = k % 2 === 0, R = 0.86;
      rodW([px + Math.cos(a0) * R, up ? yLo + 0.06 : yHi - 0.06, Math.sin(a0) * R], [px + Math.cos(a1) * R, up ? yHi - 0.06 : yLo + 0.06, Math.sin(a1) * R], 0.02, '#fbf6ea');
      if (up) B.deco(B.mesh('ball', 0.045, 0.045, 0.045, '#ffe2a0', { p: [px + Math.cos(a0) * 0.9, yLo + 0.06, Math.sin(a0) * 0.9], metal: 0.7, rough: 0.3, cast: false }));
    }
    heads.push(B.deco(B.mesh('cyl', 0.8, 0.09, 0.8, '#f8ecd4', { p: [px, top - 0.045, 0], rough: 0.7 })));
    keepL(px, 0, 1.3);
  });
  const hopTo = (p, k, Tf) => V((pads[k][0] - p.x) / Tf, (pads[k][1] + rB - p.y) / Tf + 0.5 * grav * Tf, (0 - p.z) / Tf);
  let hop = -1, hopT = 0; const pulse = [0, 0, 0];
  B.button(xb, 0, 0, { r: 0.6, filter: e => e.kind === K.DOMINO, onPress: () => {
    G.mark('bounce'); hop = 0; hopT = G.simT; bb.rb.wakeUp(); bb.rb.setLinvel(hopTo(bb.rb.translation(), 0, 0.72), true);
    G.fx.confetti(xc, 1.0, 0, { n: 14, speed: 6, spread: 0.5 }); G.audio.one('pop', 0.8, 0.9, xc, 1, 0); G.audio.buzz(16);
  } });
  B.onStep(() => {
    if (hop < 0 || hop >= pads.length || G.simT - hopT < 0.3) return;
    const p = bb.rb.translation(), [px, top] = pads[hop];
    if (p.y - rB > top + 0.07 || Math.abs(p.x - px) > 1.6) return;
    bb.rb.setTranslation(V(p.x, top + rB + 0.005, p.z), true); hopT = G.simT;
    if (hop < 3) {
      bb.rb.setLinvel(hopTo(V(p.x, top + rB, p.z), hop + 1, 0.74), true); bb.rb.setAngvel(V(0, 0, -6), true);
      pulse[hop] = 1; G.audio.note(55 + [0, 4, 7][hop], 'drum', 0.95, px, top, 0); G.audio.one('thud', 0.35, 1.5, px, top, 0); G.audio.buzz(14);
      G.fx.ring(px, top + 0.05, 0, '#ffe2a0', 1.5); G.fx.burst(px, top + 0.1, 0, { n: 12, color: '#ffe2a0', speed: 3.2, up: 3.5, size: 0.06, life: 0.5, grav: 9, kind: 1 });
    } else {   // on the table: roll into the first domino
      bb.rb.setLinvel(V(5.2, 0, 0), true); bb.rb.setAngvel(V(0, 0, -5.2 / rB), true); bb.rb.setLinearDamping(0.5);
      G.audio.one('tick', 0.8, 0.8, px, top, 0); G.mark('table'); G.after(1.4, () => { bb.track = false; });
    }
    hop++;
  });
  B.onFrame(dt => { for (let i = 0; i < 3; i++) if (pulse[i] > 0) { pulse[i] = Math.max(0, pulse[i] - dt * 4); const k = Math.sin(pulse[i] * 9) * pulse[i]; heads[i].position.y = pads[i][1] - 0.045 - k * 0.07; heads[i].scale.set(0.8, 0.09 * (1 + k * 0.5), 0.8); } });
  A.cup = xc; A.door1 = xc + 2.0; A.drums = pads.slice(0, 3); keepLine(xb, 0, xc, 0, 1.0);

  // ---- 4. along the dinner table between the dishes; the last domino tips a tangerine off the end into a basket ----
  B.slab((tx0 + tx1) / 2, tableY - 0.1, 0, tx1 - tx0, 0.2, 5.2, { color: '#a86a3c' });
  const tb = mrun(sLen(P.pose(tx0 + 2.4, 0, 0), P.pose(tx1 - 2.0, 0, 0), 19 * 0.6, 1), { y: tableY });
  // the tangerine waits asleep at the top of a little chute; a touch wakes it and it rolls off the end of the table
  B.track([[tx1 - 1.45, tableY + 0.3, 0], [tx1 + 0.3, tableY, 0]], { w: 0.95, railH: 0.3, color: '#f0d9a8', railColor: '#c98a4b' });
  B.ball(tx1 - 1.0, tableY + 0.3 - 0.45 * 0.3 / 1.75 + 0.39, 0, 0.38, { color: '#ff9a1f', linDamp: 0.1, angDamp: 0.3, track: true, density: 2 });
  const xf = tx1 + 1.15;
  B.funnel(xf, 1.5, 0, { rTop: 2.2, rBot: 0.58, hgt: 1.15, color: '#d9a05a', color2: '#f3e3c2' });
  A.table = { x0: tx0, x1: tx1, hw: 2.6, y: tableY, pts: tb.map(e => [e.lx, e.lz]) }; A.basket = xf; keepL(xf, 0, 3.0);
  let train;
  B.button(xf, 0, 0, { r: 0.7, filter: e => e.kind === K.BALL, onPress: e => { G.mark('train'); train.go(); G.cam.cfg.yawGoal = PI * 1.5; e.track = false; e.rb.setLinearDamping(2.5); e.rb.setAngularDamping(2.5); } });

  // ---- 5. the toy train takes the corner into the kitchen and bumps three big dominoes ----
  const xt = xf + 3.4, zR = 0.6, Rc = 6, xq = xt + 2.9 + Rc;   // the track ends travelling +z along x = xq
  const rail = P.concat(P.line(xt, zR, xt + 2.9, zR), P.arc(xt + 2.9, zR + Rc, Rc, -PI / 2, 0).slice(1), [[xq, zR + Rc + 3.6]]);
  train = B.train(rail, { speed: 4.4, cars: 2 });
  for (let i = 1; i < rail.length; i++) keepLine(rail[i - 1][0], rail[i - 1][1], rail[i][0], rail[i][1], 1.1);
  A.train = { x0: xt, rail };

  // =====================================================================================================
  // LEG B (travelling +z in the house): kitchen floor, pendulum, the gift box of balloons, the lantern on a line
  // =====================================================================================================
  const FB = frame(xq, 0, PI / 2); A.FB = FB; F = FB;
  x = zR + Rc + 4.2; s = 1.5; dominoL(x, 0, 0, { s, color: '#e4572e' });
  for (const ns of [1.25, 1.0]) { x += 0.56 * (s + ns) / 2; s = ns; dominoL(x, 0, 0, { s, color: ns > 1.1 ? '#f3a712' : '#70c1b3' }); }
  keepLine(zR + Rc + 3, 0, x + 0.5, 0, 1.5); A.big = x;
  const zL = -1.5, x2 = x + 0.55;
  const r2 = mrun(P.concat([[x2, 0]], sLen(P.pose(x2 + 0.6, 0, 0), P.pose(x2 + 18, zL, 0), 34 * 0.6).slice(1)));
  l = last(r2);
  // ---- 6. the pendulum ----
  const pxl = l.lx + 1.7, [pwx, pwz] = W(pxl, 0), pend = B.pendulum(pwx, 4.3, pwz, { len: 3.35, h: F.th, angle: -1.15, r: 0.5, frameW: 2.3, color: '#e9b949', frameColor: '#8a5a3a' });
  buttonL(l.lx + 0.7, zL, { r: 0.45, filter: e => e.kind === K.DOMINO, onPress: () => { G.mark('pendulum'); pend.release(); } });
  A.run2 = [x2, l.lx]; A.pend = pxl; keepL(pxl, 0, 2.9); keepL(l.lx + 0.7, zL, 0.9);
  // ---- 7. the bob knocks a lane that splits round a gift box of balloons and joins again ----
  const lane = mrun(P.line(pxl + 0.5, 0, pxl + 7.1, 0)), e0 = last(lane), Rg = 2.7, gx = e0.lx + 4.4;
  const [fa, fb] = P.fork(0, 0, -PI / 2), arms = [];
  for (const [f, sg] of [[fa, -1], [fb, 1]]) {
    const th = sg > 0 ? -PI / 2 + 0.55 : PI * 1.5 - 0.55, cz = -4.4;
    const ap = P.pose(Math.cos(th) * Rg, cz + Math.sin(th) * Rg, sg > 0 ? Math.atan2(-Math.cos(th), Math.sin(th)) : Math.atan2(Math.cos(th), -Math.sin(th)));
    const pts = P.concat(P.bezier(f, P.pose(sg * Rg, cz, -PI / 2), 0.5), P.arc(0, cz, Rg, sg > 0 ? 0 : PI, th).slice(1), P.bezier(ap, P.pose(sg * 0.3, cz - Rg - 1.0, -PI / 2 - sg * 0.35), 0.4).slice(1));
    arms.push(P.xform(pts, { rot: PI / 2, dx: e0.lx, dz: 0 }));
  }
  const armA = mrun(arms[0]); plain(arms[1], u => new T.Color().setHSL(hueAt(dom - 8 + u * 8), 0.72, 0.56));
  const big = dominoL(e0.lx + Rg + 4.4 + 1.5, 0, 0, { s: 1.3, color: '#ffd27a' });
  {
    const cw = 1.5, ch = 1.5, cols = ['#ff5d8f', '#ffd23f', '#7bdc4c', '#35c6ff', '#b57bff', '#ff9a3c'], balloons = [], [gwx, gwz] = W(gx, 0);
    for (const [ax, az, sx, sz] of [[-cw, 0, 0.12, cw * 2], [cw, 0, 0.12, cw * 2], [0, -cw, cw * 2, 0.12], [0, cw, cw * 2, 0.12]]) { B.slab(gwx + ax, ch / 2, gwz + az, sx, ch, sz, { color: '#24306e' }); B.deco(B.mesh('box', sx > 1 ? 0.5 : sx + 0.04, ch + 0.02, sz > 1 ? 0.5 : sz + 0.04, '#e9b949', { p: [gwx + ax, ch / 2, gwz + az], metal: 0.4, rough: 0.4, cast: false })); }
    const lw = cw * 2 + 0.2, gm = { metal: 0.4, rough: 0.4 };
    const lidObj = B.group(B.mesh('box', lw, 0.12, lw, '#2b3a80'), B.mesh('box', lw + 0.02, 0.14, 0.5, '#e9b949', gm), B.mesh('box', 0.5, 0.14, lw + 0.02, '#e9b949', gm),
      B.mesh('ball', 0.2, 0.16, 0.2, '#ffd978', { p: [0, 0.2, 0], ...gm }),
      ...[0, 1, 2, 3].map(k => B.mesh('ball', 0.36, 0.13, 0.2, '#f2c14e', { p: [Math.cos(k * PI / 2 + PI / 4) * 0.42, 0.2, Math.sin(k * PI / 2 + PI / 4) * 0.42], rot: [0, -(k * PI / 2 + PI / 4), 0], ...gm })));
    const mv = F.v(0, 0, 3.6), lid = B.gate(gwx, ch + 0.06, gwz, lw, 0.12, lw, { obj: lidObj, move: [mv.x, 0, mv.z], dur: 0.7 });
    for (let i = 0; i < 12; i++) balloons.push(B.balloon(gwx - 0.75 + (i % 3) * 0.75, 0.45 + Math.floor(i / 9) * 0.8, gwz - 0.9 + (Math.floor(i / 3) % 3) * 0.9 + (i > 8 ? 0.4 : 0), { color: cols[i % 6], r: 0.36 }));
    big.act = () => { G.mark('balloons'); lid.open(); for (const b of balloons) if (!b.dead) b.rb.wakeUp(); G.audio.one('sparkle', 0.3, 1, gwx, 2, gwz); };
  }
  A.gift = gx; keepL(gx, 0, 2.6); keepL(gx, 2.2, 2.2); keepL(gx, 4.2, 2.0); keepL(big.lx, 0, 1.4);
  const x3 = big.lx + 0.66, tailN = Math.max(4, 48 - lane.length - armA.length);
  const r3 = mrun(P.line(x3, 0, x3 + (tailN - 1) * 0.6, 0));
  l = last(r3);
  // ---- 8. a button lets go of a lantern that slides down a line across the corner and taps the next domino ----
  const zb = l.lx + 0.7, zS = F.p(zb + 2.6, 0), zE = [zS[0] - 8, zS[1] + 9], FC = frame(zE[0] - 4, zE[1] + 3.5, PI); A.FC = FC;
  const zdir = [(zE[0] - zS[0]) / Math.hypot(8, 9), (zE[1] - zS[1]) / Math.hypot(8, 9)], yS = 5.3, yE = 1.75, hang = 0.95;
  const zip = (() => {
    const len = Math.hypot(8, 9, yS - yE), d3 = new T.Vector3(zE[0] - zS[0], yE - yS, zE[1] - zS[1]).normalize(), side = [-zdir[1], zdir[0]];
    const rope = B.mesh('cyl', 0.028, len + 0.6, 0.028, '#d9c9a8', { p: [(zS[0] + zE[0]) / 2, (yS + yE) / 2, (zS[1] + zE[1]) / 2], rough: 0.8, cast: false });
    rope.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d3); B.deco(rope);
    for (const [p, y] of [[zS, yS], [zE, yE]]) {
      for (const sg of [-1, 1]) {
        const qx = p[0] + side[0] * 1.15 * sg, qz = p[1] + side[1] * 1.15 * sg;
        B.deco(B.mesh('cyl', 0.085, y + 0.25, 0.085, '#8a5a3a', { p: [qx, (y + 0.25) / 2, qz], rough: 0.6 })); B.deco(B.mesh('cyl', 0.3, 0.12, 0.3, '#8a5a3a', { p: [qx, 0.06, qz], rough: 0.6 }));
        B.deco(B.mesh('ball', 0.15, 0.15, 0.15, '#e9b949', { p: [qx, y + 0.38, qz], metal: 0.7, rough: 0.3 }));
      }
      const bar = B.mesh('cyl', 0.06, 2.5, 0.06, '#8a5a3a', { p: [p[0], y + 0.14, p[1]] }); bar.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(side[0], 0, side[1])); B.deco(bar);
      A.keep.push([p[0] + side[0] * 1.15, p[1] + side[1] * 1.15, 0.5], [p[0] - side[0] * 1.15, p[1] - side[1] * 1.15, 0.5]);
    }
    // the carrier is the New Year's Eve ball: a faceted mirror ball with a brass cap and a tassel
    const mat = new T.MeshStandardMaterial({ color: '#f4f7ff', emissive: '#9fbcff', emissiveIntensity: 0.32, roughness: 0.16, metalness: 0.45, flatShading: true });
    const body = new T.Mesh(new T.IcosahedronGeometry(1, 2), mat); body.scale.setScalar(0.44); body.position.y = -hang; body.castShadow = true;
    const car = B.group(body, B.mesh('cyl', 0.47, 0.035, 0.47, '#e9b949', { p: [0, -hang, 0], metal: 0.6, rough: 0.35, cast: false }), B.mesh('cyl', 0.16, 0.1, 0.16, '#e9b949', { p: [0, -hang + 0.45, 0], metal: 0.6, rough: 0.35 }),
      B.mesh('cyl', 0.016, hang - 0.45, 0.016, '#e9d8b0', { p: [0, -(hang - 0.45) / 2, 0], cast: false }), B.mesh('cone', 0.09, 0.3, 0.09, '#e9b949', { p: [0, -hang - 0.58, 0], rot: [PI, 0, 0], cast: false, metal: 0.6, rough: 0.35 }), B.mesh('cyl', 0.09, 0.07, 0.09, '#8a8f99', { p: [0, 0.02, 0], metal: 0.7, rough: 0.3 }));
    B.deco(car);
    const Z = { s: 0, v: 0, run: false, done: false, sw: 0, swv: 0, target: null }, axis = new T.Vector3(side[0], 0, side[1]);
    const put = () => { const u = Z.s / len; car.position.set(zS[0] + (zE[0] - zS[0]) * u, yS + (yE - yS) * u, zS[1] + (zE[1] - zS[1]) * u); car.quaternion.setFromAxisAngle(axis, Z.sw); };
    put();
    B.onStep(h => {
      if (!Z.run) return;
      Z.v = Math.min(11.5, Z.v + 6.5 * h); Z.s += Z.v * h; G.lastAct = G.simT;
      if (Z.s >= len) {
        Z.s = len; Z.run = false; Z.done = true; Z.swv = 5;
        if (Z.target) G.pushEnt(Z.target, V(zdir[0], 0, zdir[1]), 1.15);
        G.audio.one('tick', 0.9, 0.6, zE[0], 1, zE[1]); G.audio.note(77, 'bell', 0.4, zE[0], 1, zE[1]); G.fx.ring(zE[0], 0.05, zE[1], '#ffe2a0', 1.6); G.mark('zipEnd');
      }
      G.trackAt(car.position.x, car.position.y - hang, car.position.z);
    });
    B.onFrame(dt => {
      if (!Z.run && !Z.done) return;
      const goal = Z.run ? 0.3 : 0; Z.swv += ((goal - Z.sw) * 30 - Z.swv * 2.2) * dt; Z.sw += Z.swv * dt; put(); body.rotation.y += dt * (Z.run ? 5 : 1.2);
      if (Z.run && Math.random() < dt * 14) G.fx.emit(car.position.x, car.position.y - hang - 0.5, car.position.z, (Math.random() - 0.5), 0.4, (Math.random() - 0.5), Math.random() < 0.5 ? '#ffffff' : '#cfe0ff', 0.09, 0.7, 2, 1, 4);
    });
    Z.go = () => { if (Z.run || Z.done) return; Z.run = true; G.mark('zip'); G.cam.cfg.yawGoal = PI * 2; G.audio.one('whoosh', 0.3, 1.4, zS[0], 4, zS[1]); };
    return Z;
  })();
  buttonL(zb, 0, { r: 0.5, filter: e => e.kind === K.DOMINO, onPress: () => zip.go() });
  keepL(zb, 0, 0.9); A.zip = { S: zS, E: zE, yS, yE };

  // =====================================================================================================
  // LEG C (travelling -x in the house): the hall, a card cascade, party poppers, and the picture
  // =====================================================================================================
  F = FC;
  const zh = Math.atan2(-9, 8), c0 = P.pose(-4 + Math.cos(zh) * 0.8, 3.5 + Math.sin(zh) * 0.8, zh);
  const c1b = P.bezier(c0, P.pose(1.9, 0, 0), 0.45), c1 = mrun(P.concat(c1b, [[1.9 + 19 * 0.6 - P.length(c1b), 0]]));
  zip.target = c1[0]; l = last(c1); A.c1 = [-4, l.lx];

  // ---- 9. playing cards: a ribbon that turns over card by card, then a mosaic that opens out from its spine ----
  const deck = makeDeck(B, G, { cap: 820 });
  const card = (lx, lz, lh, t, color, tilt) => { const [wx, wz] = W(lx, lz); return deck.add(wx, wz, lh + F.th, t, color, tilt); };
  const xk = l.lx + 1.56, ribL = 7.8, rib = [];
  for (let i = 0; i <= 60; i++) { const u = i / 60, w = Math.sin(PI * u); rib.push([xk + ribL * u, 1.5 * Math.sin(TAU * u) * w * w]); }
  const ribP = P.resample(rib, 0.3, { fit: true }), dtR = 0.042;
  ribP.forEach((p, i) => card(p.x, p.z, p.h, i * dtR, new T.Color().setHSL(0.63 - 0.5 * i / ribP.length, 0.8, 0.6 + 0.08 * Math.sin(i * 0.9))));
  const tM = ribP.length * dtR, xm = xk + ribL + 0.3, rowsM = 18, pitchS = 0.645, dtS = 0.1, nLat = 18, dtL = 0.042;
  // The mosaic is a clock at five to midnight: a gold bezel, a midnight-blue face, cream hands. Every card is one strip of the picture:
  // its colour is the average of the picture over the strip it shows (y runs up the spine, z across it).
  const yOf = i => (i - (rowsM - 1) / 2) * pitchS, RC = 4.95, cK = h => new T.Color(h);
  const clockAt = (z, y) => {
    const r = Math.hypot(z, y), a = Math.atan2(z, y);                       // a = 0 at twelve, clockwise positive
    const hand = (ang, len, wid, back = 0.5) => { const u = Math.cos(ang) * y + Math.sin(ang) * z, v = -Math.sin(ang) * y + Math.cos(ang) * z; return u > -back && u < len && Math.abs(v) < wid / 2 * (1 - 0.35 * Math.max(0, u / len)); };
    if (r > RC) return cK('#6a1436').lerp(cK('#2a0a26'), Math.min(1, (r - RC) / 2.4));   // wine red outside
    if (r > 4.2) return cK('#fff0b0').lerp(cK('#e09a22'), 0.5 - 0.5 * Math.cos(a - 5.5)).offsetHSL(0, 0, r > 4.7 ? -0.07 : 0);   // the bezel, lit from the upper left
    if (r < 0.5) return cK('#e23a2c');                                      // the cap
    if (hand(-PI / 6, 3.5, 0.8, 0.7) || hand(-0.045, 2.3, 1.05, 0.7)) return cK('#fff6dc');   // five to twelve
    const h12 = ((a / TAU * 12) % 12 + 12) % 12, near = Math.abs(h12 - Math.round(h12)) * TAU / 12 * r, major = Math.round(h12) % 3 === 0;
    if (r > (major ? 2.85 : 3.3) && r < 3.9 && near < (major ? 0.36 : 0.24)) return cK(major ? '#ffd978' : '#e0a83a');
    return cK('#27307a').lerp(cK('#121742'), (r / 4.2) ** 1.5);             // a midnight-blue face
  };
  const cellAt = (z, y, w, hgt) => {
    const k = new T.Color(0, 0, 0), nz = 3, ny = 5;
    for (let a = 0; a < nz; a++) for (let b = 0; b < ny; b++) { const q = clockAt(z + ((a + 0.5) / nz - 0.5) * w, y + ((b + 0.5) / ny - 0.5) * hgt); k.r += q.r; k.g += q.g; k.b += q.b; }
    return k.multiplyScalar(1 / (nz * ny));
  };
  const frameCol = k => new T.Color(k % 4 < 2 ? '#f2c14e' : '#d6962a'), star = (i, k, sg) => (i * 7 + k * 13 + (sg > 0 ? 5 : 0)) % 23 === 0;
  for (let i = 0; i < rowsM; i++) {
    const xs = xm + 0.36 + i * pitchS, tS = tM + i * dtS, edge = i === 0 || i === rowsM - 1, y = yOf(i);
    card(xs, 0, 0, tS, edge ? frameCol(0) : cellAt(0, y, 0.64, pitchS), 0.03);
    for (const sg of [-1, 1]) for (let k = 0; k < nLat; k++) {
      const frameC = edge || k === nLat - 1, z = sg * (0.47 + k * 0.3), far = Math.hypot(z, y) > RC + 0.5;
      card(xs - 0.17, sg * (0.82 + k * 0.3), sg * PI / 2, tS + 0.07 + k * dtL, frameC ? frameCol(edge ? k : i * 2) : far && star(i, k, sg) ? cK('#ffd978') : cellAt(z, y, 0.3, pitchS), 0.05);
    }
  }
  // a fan of rays beyond the far edge; the middle one runs on to the next domino
  const xh = xm + 0.36 + (rowsM - 1) * pitchS + 0.55, tH = tM + (rowsM - 1) * dtS + 0.12, rayN = 9;
  for (let a = -3; a <= 3; a++) {
    const ang = a * 0.42, n = a === 0 ? rayN : 6 - Math.abs(a) % 2;
    for (let j = 0; j < n; j++) card(xh + Math.cos(ang) * (0.5 + j * 0.3), Math.sin(ang) * (0.5 + j * 0.3) + (a === 0 ? 0 : Math.sign(a) * 0.25), ang, tH + j * 0.045, new T.Color().setHSL(0.11 + 0.02 * Math.abs(a), 0.95, 0.62 + 0.03 * j), 0.05);
  }
  const xe = xh + 0.5 + (rayN - 1) * 0.3 + 0.72, tE = tH + rayN * 0.045 + 0.1;
  deck.ready();
  l.act = () => G.after(0.2, () => deck.start());
  let onCards = false;
  deck.at(Math.max(0, tM - 1.1), () => { onCards = true; });
  const mosC = W(xm + 0.36 + (rowsM - 1) * pitchS / 2 + 0.6, 0);
  const cardStage = () => (onCards && G.state === 'running' ? { x: mosC[0], z: mosC[1], r: 6.9, pitch: 1.14 } : null);
  A.cards = { x0: xk - 0.6, xm, x1: xh + 3.2, hw: 6.4 }; keepLine(xk - 0.6, 0, xm, 0, 2.0); for (let cx = xm; cx <= xh + 3.4; cx += 2) for (let cz = -6; cz <= 6; cz += 2) keepL(cx, cz, 1.5);

  // ---- 10. party-popper alley: rows across the room, a popper goes off at every tube ----
  const gap = 2.1, Rr = gap / 2, wA = 2.75, rows = 4;
  const toAl = []; for (let i = 0; i <= 40; i++) { const u = i / 40; toAl.push([xe + 5.4 * u, -wA * u * u * (3 - 2 * u)]); }
  const s2a = mrun(toAl);
  // a beat on the finished clock, then the chain goes on
  deck.at(tE + 0.75, () => { G.pushEnt(s2a[0], F.v(1, 0, 0), 1.1); G.after(0.55, () => { onCards = false; }); });
  l = last(s2a);
  const xa = l.lx + 0.6, alley = [[xa, -wA]];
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
    if (i % 5 !== 2 || Math.abs(Math.cos(e.h - F.th)) > 0.25) return;
    const k = tube++, lx = e.lx - 0.95, lz = e.lz, [tx, tz] = W(lx, lz); keepL(lx, lz, 0.5);
    const tc = ['#d8334a', '#ffc857', '#2f9e6f', '#3d8bbf'][k % 4];
    B.deco(B.mesh('cone', 0.34, 0.9, 0.34, tc, { p: [tx, 0.45, tz], rot: [PI, 0, 0] })); B.deco(B.mesh('cyl', 0.35, 0.07, 0.35, '#fff3d0', { p: [tx, 0.88, tz], cast: false }));
    e.act = () => { G.fx.confetti(tx, 1.0, tz, { n: 38, speed: 10.5, spread: 0.42, life: 2.4 }); G.audio.one('pop', 0.42, 1.1 + Math.random() * 0.6, tx, 1, tz); G.audio.one('sparkle', 0.1, 1.3, tx, 2, tz); };
  });
  l = last(al);
  A.alley = [xa, l.lx];

  // ---- 11. the last stretch: a fork, two arms that race up both sides of the field, and the picture ----
  // The field falls back towards the viewer from its far edge, so the faces that carry the picture stay hidden until then.
  // The camera keeps the secret a little longer: it runs up the left arm, turns a quarter at the far corner to watch the
  // wave roll across from the side, and only turns back and rises over the picture as the last rows go down.
  const Wf = 29, Hf = 39, dz = 0.56, dx = 0.5, z0 = (Wf - 1) * dz / 2, q = 0.354, ang = 0.66, ca = Math.cos(ang), sa = Math.sin(ang), Rm = 1.5, R2 = 1.2, Rb = 1.3, zs = z0 + 1.2, gold = '#ffcf6b';
  const armOf = Sx => {
    const A1 = [Sx + 0.5 * ca, 0.5 * sa], A2 = [Sx + 1.2 * ca, 1.2 * sa], Cc = [A2[0] - Rm * sa, A2[1] + Rm * ca], xL = Cc[0] + Rm;
    const x0 = xL + 2.0, xF = x0 + (Hf - 1) * dx + 0.52, xc2 = xF + q - 0.707 * Rb, zc = z0 + q + 0.707 * Rb;
    const arm = P.concat([A1, A2], P.arc(Cc[0], Cc[1], Rm, ang - PI / 2, 0), [[xL, zs - R2]], P.arc(xL + R2, zs - R2, R2, PI, PI / 2), [[xc2 - 3.8, zs]],
      P.bezier(P.pose(xc2 - 3.8, zs, 0), P.pose(xc2, zc + Rb, 0), 0.45).slice(1), P.arc(xc2, zc, Rb, PI / 2, -PI / 4).slice(1));
    return { arm, x0, xF };
  };
  // whatever is left of the tune is shared between the lead (an S back to the centre line, then straight) and the arm
  const armN = P.resample(armOf(0).arm, 0.6, { fit: true }).length, straightN = 6, sN = NT - dom - armN - straightN;
  def.budget = { dom, armN, sN };
  const backS = sFit(P.pose(l.lx + 0.6, l.lz, 0), 0, (Math.max(4, sN) - 1) * 0.6), Sx = backS.x + straightN * 0.6;
  mrun(backS.pts);
  const lead2 = mrun(P.line(backS.x + 0.6, 0, Sx, 0));
  const { arm, x0, xF } = armOf(Sx);
  mrun(arm);
  const armL = plain(arm.map(([ax2, az2]) => [ax2, -az2]), u => new T.Color().setHSL(hueAt(NT - armN + u * armN), 0.72, 0.56));
  armL.forEach((e, i) => { e.armL = i + 1; });
  def.count = [dom, NT];
  // the field: ivory dominoes whose hidden backs hold the picture. Row 0 is nearest (bottom of the screen); columns run right to left.
  const pic = picture(T, Wf, Hf);
  for (let col = 0; col < Wf; col++) for (let row = 0; row < Hf; row++) dominoL(x0 + row * dx, z0 - col * dz, PI, { color: '#f1ebdf', color2: pic[Hf - 1 - row][Wf - 1 - col] }).field = true;
  const bell = d => 48 + tr + 12 * Math.floor(d / 5) + PENTA[d % 5];
  const whole = F.box({ x0: Sx - 2.4, x1: xF + 1.6, z0: -z0 - 3.0, z1: z0 + 3.0, ymax: 1 }), tight = F.box({ x0: x0 - 1.9, x1: xF + 0.9, z0: -z0 - 1.55, z1: z0 + 1.55, ymax: 1 });
  const fc = W((x0 + xF) / 2, 0);
  def.field = { cx: fc[0], cz: fc[1], hx: Hf * dx / 2, hz: Wf * dz / 2 }; def.fin = false;
  // Two rows of feeders run in from the far corners and meet at the middle column, which has no feeder of its own: the
  // last feeder of each side tips onto it from either side, so it falls straight.
  for (let k = 0; k < (Wf - 1) / 2; k++) {
    const a = dominoL(xF, z0 - k * dz, -PI * 0.75, { color: gold }), b = dominoL(xF, -z0 + k * dz, PI * 0.75, { color: gold });
    if (k % 3 === 0) { a.note = bell(k / 3 + 2); b.note = bell(k / 3); a.timbre = b.timbre = 'bell'; }
    b.feedL = true;
    if (k === 0) a.act = () => { G.slowFx = 0.66; G.mark('reveal'); };
  }
  // ---- the camera for the last stretch ----
  const tc = [(tight.x0 + tight.x1) / 2, (tight.z0 + tight.z1) / 2], ahead = F.v(1, 0, 0), nField = Wf * Hf, yaw0 = PI * 2;
  const fz = def.finale = { phase: 0, x: 0, z: 0, n: 0, wx: null, t3: 0, from: null };
  const smooth = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  fz.fell = e => {
    if (!fz.phase || fz.phase > 2) return;
    if (e.armL) { fz.x = e.x; fz.z = e.z; if (fz.phase === 1 && e.armL > armL.length - 11) { fz.phase = 2; G.cam.cfg.yawRate = 0.8; G.cam.cfg.yawGoal = yaw0 + PI / 2; G.mark('turn'); } }
    else if (e.feedL && fz.n < 30) { fz.x = e.x; fz.z = e.z; }
    else if (e.field) {
      fz.n++; fz.wx = fz.wx == null ? e.lx : fz.wx + (e.lx - fz.wx) * 0.05;
      if (fz.n >= 30) [fz.x, fz.z] = FC.p(fz.wx - 1.4, -9.0);
      if (fz.n >= nField * 0.6) {   // the last rows: turn back and rise over the whole picture
        const c = G.cam, port = G.vw < G.vh * 0.8, short = G.vh < 560;
        fz.phase = 3; fz.t3 = G.simT; fz.from = { x: c.gt.x, z: c.gt.z, pitch: c.gpitch, dist: c.gdist };
        c.cfg.yawRate = 1.05; c.cfg.yawGoal = yaw0; c.cfg.topPitch = 1.47; c.cfg.vfrac = short ? 0.84 : port ? 0.64 : 0.62; G.liftGoal = short ? 0.02 : port ? 0.045 : 0.1;
        c.over.box = tight; c.over.t.set(tc[0], 0, tc[1]); G.mark('rise');
      }
    }
  };
  lead2[0].act = e => { fz.phase = 1; fz.x = e.x; fz.z = e.z; G.mark('fork'); };
  cam.stage = () => {
    if (G.state !== 'running') return null;
    const cs = cardStage(); if (cs) return cs;
    if (!fz.phase) return null;
    const c = G.cam, port = G.vw < G.vh * 0.8;
    if (fz.phase === 1) return { x: fz.x + ahead.x * 3.4, z: fz.z + ahead.z * 3.4, pitch: 0.6 + (port ? 0.2 : 0), dist: 15.5 * (port ? 1.3 : 1) };
    if (fz.phase === 2) return { x: fz.x, z: fz.z, pitch: port ? 0.8 : 0.66, r: port ? 4.7 : 7 };
    const u = smooth((G.simT - fz.t3) / 2.3), a = fz.from, dEnd = c.fitBox(tight, c.over.t, yaw0, 1.47) * (c.cfg.zoom || 1);
    return { x: a.x + (tc[0] - a.x) * u, z: a.z + (tc[1] - a.z) * u, pitch: a.pitch + (1.47 - a.pitch) * u, dist: a.dist + (dEnd - a.dist) * u };
  };
  A.panel = { x0, x1: xF, z0, Sx }; A.back = [l.lx, Sx]; A.end = xF + 7;
  for (let fx2 = x0 - 1; fx2 <= xF + 1; fx2 += 2.5) for (const fz of [0, 5, -5, 9, -9]) keepL(fx2, fz, 3.2);
  buildHome(B, G, A);
  // the house in the world: leg A along +x from the study, leg B along +z, leg C back along -x
  const wEnd = W(A.end, 0), bx0 = Math.min(-9, wEnd[0] - 1), bx1 = xq + 9, bz0 = -9, bz1 = FC.oz + 13;
  return { bounds: { cx: (bx0 + bx1) / 2, cz: (bz0 + bz1) / 2, r: Math.hypot(bx1 - bx0, bz1 - bz0) / 2, x0: bx0, x1: bx1, z0: bz0, z1: bz1, ymax: 4 } };
}

export const LEVELS = [flower, home];
