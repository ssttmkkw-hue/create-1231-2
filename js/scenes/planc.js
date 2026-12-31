// Second level, plan C: "零点" (midnight). Plan B's dark flat and its lamplight, with the physical gadgets of the current
// second level in place of the programmed ones: from the loft bed down its lit steps and over the piano mat, a ball that
// hops up three toy drums, a rainbow run round the corner, a pendulum, the mirror ball on its line, the music bars and the
// curtain; then, on the balcony, a field of dominoes that falls into the picture: 20 over 27, nothing else written.
// The camera rises over the field as soon as the chain forks, and stays there while the picture falls.
import * as P from '../paths.js';
import { makeKit, tex, ease, frame, fireworks } from './kit.js';
import { scenery } from './lights.js';
import { picture } from './picture.js';
import { ALS } from './newyear.js';

const PI = Math.PI, TAU = PI * 2, PENTA = [0, 2, 4, 7, 9];
const RAINBOW = ['#ff4d5e', '#ff9440', '#ffe04a', '#4be08a', '#3fd0ff', '#5f7dff', '#b46bff'];

export const planc = {
  id: 'planc', name: 'Plan C · Midnight', zh: '方案 C · 零点', env: 'lightsout', style: 'ceramic', quiet: 0.4, melody: false, key: 65, last: true, noGround: true, noRewind: true, doneDelay: 2.4,
  cam: { pitch: 0.8, yaw: PI, yawGoal: PI, yawRate: 0.55, track: true, close: true, follow: 15.5, followPitch: 0.6, lead: 0.2, latRate: 1.2, latLimit: 2.4, ease: 2.4, spin: 0, finish: 'top', ymax: 4 },
  build(B, G) { return build(this, B, G); },
  onHit(e) { this.kit.chord(e); },
  onFall(e, G) { this.kit.fell(e); if (!this.fin && e.field && G.fallen >= G.total - 8) this.celebrate(G); },
  onDone(G) { if (!this.fin) this.celebrate(G); },
  // the picture is down: the lights of the flat come on, fireworks go up round the balcony
  celebrate(G) {
    this.fin = true; G.slowFx = 1; G.mark('celebrate');
    G.after(0.7, () => { G.env.set('lightson', { keepGround: true }); for (const L of this.pools) L.goal = 1; for (const q of this.bars) q.lit = true; });
    fireworks(G, this.field, { hues: [0.12, 0.55, 0.97, 0.72, 0.1], types: ['peony', 'ring', 'willow', 'peony', 'palm'], colors: ['#ffe2a0', '#9fd8ff', '#ffffff', '#ff9ab8'], from: 1.2 });
    [0, 4, 7, 12, 16, 19, 24].forEach((s, i) => G.after(0.12 + i * 0.13, () => G.audio.note(65 + s, 'bell', 0.42 - i * 0.03))); [-24, -17, -12].forEach(s => G.audio.note(65 + s, 'piano', 0.4));
    G.after(6.5, () => {}); G.after(1.1, () => G.emit('greet'));
  },
};

function build(def, B, G) {
  const T = G.THREE, K = G.K, V = (x, y, z) => ({ x, y, z }), grav = G.gravity || 40, pal = ['#6f9dff', '#7fe0ff', '#b6a2ff', '#ffd08a', '#6f9dff'].map(c => new T.Color(c));
  const color = k => { const u = (k / 54) % 1 * (pal.length - 1), i = Math.floor(u); return pal[i].clone().lerp(pal[i + 1], u - i); };
  const kit = def.kit = makeKit(B, G, { ...ALS, bar: 4, tr: 5, timbre: 'bell', color, ring: '#9fc4ff' }), { add, box, solid, run, ess, W } = kit;
  const last = a => a[a.length - 1], FA = kit.F;
  // ---- light: additive pools on the floor and beams in the air. A pool comes on when the chain passes it. ----
  const glowTex = tex(T, 'pool', 128, 128, (g, s) => { const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,255,255,0.42)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, s, s); });
  const pools = [], poolGeo = new T.PlaneGeometry(2, 2); poolGeo.rotateX(-PI / 2);
  const pool = (x, z, r, c, o = {}) => {
    const m = new T.Mesh(poolGeo, new T.MeshBasicMaterial({ map: glowTex, color: c, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, fog: false })), [wx, wz] = W(x, z);
    m.scale.set(r, 1, r); m.position.set(wx, o.y ?? 0.03, wz); m.renderOrder = 2; B.deco(m);
    const L = { m, x: wx, z: wz, on: 0, goal: 0, max: o.max ?? 0.5, near: o.near || 0, mat: o.mat, glow: o.glow || 1.4 }; pools.push(L); return L;
  };
  B.onFrame(dt => {
    const f = G.front, live = G.state === 'running' || G.state === 'done';
    for (const L of pools) {
      if (live && L.near && Math.hypot(f.x - L.x, f.z - L.z) < L.near) L.goal = 1;
      if (L.on !== L.goal) { L.on += Math.sign(L.goal - L.on) * Math.min(Math.abs(L.goal - L.on), dt * 2.4); L.m.material.opacity = L.on * L.max; L.m.visible = L.on > 0; if (L.mat) L.mat.emissiveIntensity = 0.03 + L.on * L.glow; }
    }
  });
  const lit = (c, base = c) => new T.MeshStandardMaterial({ color: base, emissive: c, emissiveIntensity: 0.03, roughness: 0.45 });
  const UP = new T.Vector3(0, 1, 0);
  const beam = (a, b, r, c, op = 0.55) => {   // points in world space; grow(u) draws it out from a towards b
    const d = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), len = d.length(), g = new T.Group(); d.normalize();
    for (const [k, o] of [[1, op], [2.6, op * 0.3]]) { const m = new T.Mesh(new T.CylinderGeometry(r * k, r * k, 1, 10, 1, true), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, blending: T.AdditiveBlending, fog: false, side: T.DoubleSide })); m.position.y = 0.5; g.add(m); }
    g.quaternion.setFromUnitVectors(UP, d); g.position.set(...a); g.visible = false; B.deco(g);
    return { len, at: u => [a[0] + d.x * len * u, a[1] + d.y * len * u, a[2] + d.z * len * u], grow: u => { g.visible = u > 0; g.scale.set(1, Math.max(0.001, len * u), 1); } };
  };

  def.pools = pools;
  const rodW = (a, b, r, c, o = {}) => { const d = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), len = d.length(), m = B.mesh('cyl', r, len, r, c, { p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], cast: false, ...o }); m.quaternion.setFromUnitVectors(UP, d.normalize()); return B.deco(m); };

  // ===== leg 1: the child's room =====
  // 1. from the loft bed down its storage steps; every step has a strip of light under its edge
  const yB = 4.2, sX = 7.5, sl = 0.62, dn = 0.35;
  solid((sX - 2.4) / 2, yB - 0.15, 0, sX + 2.4, 0.3, 6.6, { color: '#7d93c9' });
  run(P.line(0, 0, 7.2, 0), { y: yB, starter: true });
  const warm = pool(2.5, 2.2, 3.4, '#ffb45a', { y: yB + 0.03, max: 0.55 }); warm.goal = 1;
  for (let i = 0; i < 12; i++) {
    const x = sX + (i + 0.5) * sl, y = yB - dn * (i + 1), e = kit.lay({ x, z: 0, h: 0 }, { y: Math.max(0, y) });
    if (y < 0.05) continue;
    solid(x, y / 2, 0, sl + 0.01, y, 3.4, { color: i % 2 ? '#5e74ad' : '#6a80ba' });
    const m = lit('#ffc46a', '#cfd8f4'); add('box', 0.07, 0.09, 3.3, null, [x + sl / 2 + 0.02, y - 0.09, 0], { mat: m, cast: false });
    const L = pool(x + sl * 0.7, 0, 1.9, '#ffb65c', { y: Math.max(0.03, y - dn + 0.02), max: 0.24, mat: m, glow: 2 }); e.act = () => { L.goal = 1; G.audio.note(60 + [24, 21, 19, 16, 14, 12, 9, 7, 4, 2, 0, 0][i], 'kalimba', 0.32, e.x, e.y, e.z); };
  }
  // 2. the piano mat: each key lights under the dominoes that fall on it
  const x2 = sX + 12.5 * sl, r2 = run(P.line(x2, 0, x2 + 17.4, 0));
  for (let k = 0; k < 14; k++) {
    const a = r2[k * 2 + 1], c = RAINBOW[k % 7], m = lit(c, '#dfe6ff'), kx = (a.lx + r2[k * 2 + 2].lx) / 2; m.color.multiplyScalar(0.75);
    add('box', 1.12, 0.05, 5.2, null, [kx, 0.026, 0], { mat: m, cast: false }); if (![2, 6].includes(k % 7)) add('box', 0.6, 0.05, 2.7, '#10162f', [kx + 0.6, 0.06, -1.5], { cast: false, rough: 0.3 });
    const L = pool(kx, 0, 3.2, c, { max: 0.34, mat: m, glow: 1.1, y: 0.07 }); a.act = () => { L.goal = 1; G.fx.burst(a.x, 0.4, a.z, { n: 6, colors: [c, '#ffffff'], speed: 2, up: 3, size: 0.14, life: 0.9, grav: 3, kind: 4 }); };
  }
  box(x2 + 9.2, 0.012, 0, 18.4, 0.024, 6, '#1a2250');
  // 3. a ball pops out of its tub and hops up three toy drums, then drops to the floor and rolls into the next domino
  const xe2 = last(r2).lx, r3 = run(ess(xe2 + 0.6, 0, xe2 + 9.6, 0, 1.3)), xb = last(r3).lx + 0.75, xl = xb + 2.1, rB = 0.38;
  const pads = [[xl + 3.8, 0.8], [xl + 7.2, 1.5], [xl + 10.6, 2.2], [xl + 14.4, 0]], drumC = ['#e2485a', '#4a7df0', '#2fb89c'], heads = [], drumL = [];
  const bb = B.ball(xl, 0.4 + rB, 0, rB, { color: '#fff3dc', linDamp: 0, angDamp: 0.3, track: true, density: 2, restitution: 0 });
  B.slab(xl, 0.2, 0, 0.8, 0.4, 0.8, { invisible: true });
  B.deco(B.mesh('cyl', 0.56, 0.95, 0.56, '#3a4fa8', { p: [xl, 0.4, 0], rough: 0.45 }));
  for (const [y, r] of [[0.06, 0.62], [0.47, 0.585], [0.86, 0.63]]) B.deco(B.mesh('cyl', r, y === 0.47 ? 0.05 : 0.1, r, '#e9b949', { p: [xl, y, 0], metal: 0.6, rough: 0.35 }));
  const tubL = pool(xl, 0, 3, '#ffd08a', { max: 0.5 });
  pads.slice(0, 3).forEach(([px, top], i) => {
    B.slab(px, top / 2, 0, 1.5, top, 1.5, { invisible: true });
    B.deco(B.mesh('cyl', 0.84, top - 0.1, 0.84, drumC[i], { p: [px, (top - 0.1) / 2, 0], rough: 0.5 }));
    const yLo = 0.1, yHi = top - 0.17, nz = 7 + i * 2;
    for (const y of [yLo, yHi]) B.deco(B.mesh('cyl', 0.89, 0.13, 0.89, '#e9b949', { p: [px, y, 0], metal: 0.65, rough: 0.3 }));
    for (let k = 0; k < nz * 2; k++) { const a0 = k / (nz * 2) * TAU, a1 = (k + 1) / (nz * 2) * TAU, up = k % 2 === 0, R = 0.86; rodW([px + Math.cos(a0) * R, up ? yLo + 0.06 : yHi - 0.06, Math.sin(a0) * R], [px + Math.cos(a1) * R, up ? yHi - 0.06 : yLo + 0.06, Math.sin(a1) * R], 0.02, '#fbf6ea'); }
    const hm = lit(drumC[i], '#f8ecd4'); heads.push(B.deco(B.mesh('cyl', 0.8, 0.09, 0.8, null, { mat: hm, p: [px, top - 0.045, 0] })));
    drumL.push(pool(px, 0, 3.4, drumC[i], { max: 0.5, mat: hm, glow: 1.2 }));
  });
  const hopTo = (p, k, Tf) => V((pads[k][0] - p.x) / Tf, (pads[k][1] + rB - p.y) / Tf + 0.5 * grav * Tf, (0 - p.z) / Tf);
  let hop = -1, hopT = 0; const pulse = [0, 0, 0];
  kit.button(xb, 0, 0.6, () => {
    G.mark('bounce'); hop = 0; hopT = G.simT; tubL.goal = 1; bb.rb.wakeUp(); bb.rb.setLinvel(hopTo(bb.rb.translation(), 0, 0.72), true);
    G.fx.confetti(xl, 1.0, 0, { n: 14, speed: 6, spread: 0.5 }); G.audio.one('pop', 0.8, 0.9, xl, 1, 0); G.audio.buzz(16);
  });
  B.onStep(() => {
    if (hop < 0 || hop >= pads.length || G.simT - hopT < 0.3) return;
    const p = bb.rb.translation(), [px, top] = pads[hop];
    if (p.y - rB > top + 0.07 || Math.abs(p.x - px) > 1.6) return;
    bb.rb.setTranslation(V(p.x, top + rB + 0.005, p.z), true); hopT = G.simT;
    if (hop < 3) {
      bb.rb.setLinvel(hopTo(V(p.x, top + rB, p.z), hop + 1, 0.74), true); bb.rb.setAngvel(V(0, 0, -6), true);
      pulse[hop] = 1; drumL[hop].goal = 1; G.audio.note(55 + [0, 4, 7][hop], 'drum', 0.95, px, top, 0); G.audio.one('thud', 0.35, 1.5, px, top, 0); G.audio.buzz(14);
      G.fx.ring(px, top + 0.05, 0, drumC[hop], 1.5); G.fx.burst(px, top + 0.1, 0, { n: 12, colors: [drumC[hop], '#ffffff'], speed: 3.2, up: 3.5, size: 0.14, life: 0.7, grav: 6, kind: 4 });
    } else {   // on the floor: roll into the first domino of the rainbow
      bb.rb.setLinvel(V(5.2, 0, 0), true); bb.rb.setAngvel(V(0, 0, -5.2 / rB), true); bb.rb.setLinearDamping(0.5);
      G.audio.one('tick', 0.8, 0.8, px, top, 0); G.mark('floor'); G.after(1.4, () => { bb.track = false; });
    }
    hop++;
  });
  B.onFrame(dt => { for (let i = 0; i < 3; i++) if (pulse[i] > 0) { pulse[i] = Math.max(0, pulse[i] - dt * 4); const k = Math.sin(pulse[i] * 9) * pulse[i]; heads[i].position.y = pads[i][1] - 0.045 - k * 0.07; heads[i].scale.set(0.8, 0.09 * (1 + k * 0.5), 0.8); } });
  // 4. a rainbow run takes the corner; the view turns with it
  const X1 = pads[3][0] + 1.5, Rm = 7.7, ox = X1 + 6 + Rm, FB = frame(ox, 0, PI / 2), pz = xb + 26;
  const bow = P.resample(P.concat([[X1, 0], [X1 + 6, 0]], P.arc(X1 + 6, Rm, Rm, -PI / 2, 0).slice(1), [[X1 + 6 + Rm, Rm + 1.6]]), 0.6, { fit: true }).map((p, i) => kit.lay(p, { color: RAINBOW[Math.floor(i / 3) % 7] }));
  bow.forEach((e, i) => { if (i % 3 === 1) { const c = RAINBOW[Math.floor(i / 3) % 7], L = pool(e.lx, e.lz, 2.4, c, { max: 0.3, y: 0.035 }); e.act = () => { L.goal = 1; if (i === 10) G.cam.cfg.yawGoal = PI * 1.5; }; } });
  bow[0].act = () => G.mark('rainbow');

  // ===== leg 2: the living room and the balcony =====
  kit.F = FB;
  // 5. a pendulum: the button lets the brass bob go and it knocks the next lane down
  const r5 = run(ess(Rm + 2.2, 0, Rm + 9.6, -1.5)), l5 = last(r5), pxl = l5.lx + 1.7, pw = W(pxl, 0);
  const pend = B.pendulum(pw[0], 4.3, pw[1], { len: 3.35, h: FB.th, angle: -1.15, r: 0.5, frameW: 2.3, color: '#e9b949', frameColor: '#7f90cc' });
  const pendL = pool(pxl, 0, 4.2, '#ffd08a', { max: 0.5 });
  kit.button(l5.lx + 0.7, -1.5, 0.45, () => { G.mark('pendulum'); pendL.goal = 1; pend.release(); });
  const lane = run(P.line(pxl + 0.5, 0, pxl + 6.5, 0));
  // 6. the mirror ball slides down its line (the midnight ball drop) and taps the next domino
  const zb = last(lane).lx + 0.7, zx0 = zb + 2.6, zx1 = zx0 + 11, zS = W(zx0, 0), zE = W(zx1, 0), zdir = FB.v(1, 0, 0), yS = 5.3, yE = 1.75, hang = 0.95;
  const zip = (() => {
    const len = Math.hypot(11, yS - yE), d3 = new T.Vector3(zE[0] - zS[0], yE - yS, zE[1] - zS[1]).normalize(), side = [-zdir.z, zdir.x];
    rodW([zS[0], yS, zS[1]], [zE[0], yE, zE[1]], 0.028, '#d9c9a8', { rough: 0.8 });
    for (const [p, y] of [[zS, yS], [zE, yE]]) {
      for (const sg of [-1, 1]) { const qx = p[0] + side[0] * 1.15 * sg, qz = p[1] + side[1] * 1.15 * sg; B.deco(B.mesh('cyl', 0.085, y + 0.25, 0.085, '#7f90cc', { p: [qx, (y + 0.25) / 2, qz], rough: 0.6 })); B.deco(B.mesh('cyl', 0.3, 0.12, 0.3, '#7f90cc', { p: [qx, 0.06, qz], rough: 0.6 })); B.deco(B.mesh('ball', 0.15, 0.15, 0.15, '#e9b949', { p: [qx, y + 0.38, qz], metal: 0.7, rough: 0.3 })); }
      rodW([p[0] - side[0] * 1.25, y + 0.14, p[1] - side[1] * 1.25], [p[0] + side[0] * 1.25, y + 0.14, p[1] + side[1] * 1.25], 0.06, '#7f90cc', { cast: true });
    }
    const mat = new T.MeshStandardMaterial({ color: '#f4f7ff', emissive: '#9fbcff', emissiveIntensity: 0.6, roughness: 0.16, metalness: 0.45, flatShading: true });
    const body = new T.Mesh(new T.IcosahedronGeometry(1, 2), mat); body.scale.setScalar(0.44); body.position.y = -hang; body.castShadow = true;
    const car = B.group(body, B.mesh('cyl', 0.47, 0.035, 0.47, '#e9b949', { p: [0, -hang, 0], metal: 0.6, rough: 0.35, cast: false }), B.mesh('cyl', 0.16, 0.1, 0.16, '#e9b949', { p: [0, -hang + 0.45, 0], metal: 0.6, rough: 0.35 }),
      B.mesh('cyl', 0.016, hang - 0.45, 0.016, '#e9d8b0', { p: [0, -(hang - 0.45) / 2, 0], cast: false }), B.mesh('cone', 0.09, 0.3, 0.09, '#e9b949', { p: [0, -hang - 0.58, 0], rot: [PI, 0, 0], cast: false, metal: 0.6, rough: 0.35 }));
    B.deco(car);
    const Z = { s: 0, v: 0, run: false, done: false, sw: 0, swv: 0, target: null }, axis = new T.Vector3(side[0], 0, side[1]), glow = pool(zx0, 0, 3.2, '#cfe0ff', { max: 0.5, y: 0.04 }), endL = pool(zx1, 0, 3.6, '#cfe0ff', { max: 0.5 });
    const put = () => { const u = Z.s / len; car.position.set(zS[0] + (zE[0] - zS[0]) * u, yS + (yE - yS) * u, zS[1] + (zE[1] - zS[1]) * u); car.quaternion.setFromAxisAngle(axis, Z.sw); glow.m.position.set(car.position.x, 0.04, car.position.z); };
    put();
    B.onStep(h => {
      if (!Z.run) return;
      Z.v = Math.min(11.5, Z.v + 6.5 * h); Z.s += Z.v * h; G.lastAct = G.simT;
      if (Z.s >= len) {
        Z.s = len; Z.run = false; Z.done = true; Z.swv = 5; endL.goal = 1;
        if (Z.target) G.pushEnt(Z.target, V(zdir.x, 0, zdir.z), 1.15);
        G.audio.one('tick', 0.9, 0.6, zE[0], 1, zE[1]); G.audio.note(77, 'bell', 0.4, zE[0], 1, zE[1]); G.fx.ring(zE[0], 0.05, zE[1], '#cfe0ff', 1.6); G.mark('zipEnd');
      }
      G.trackAt(car.position.x, car.position.y - hang, car.position.z);
    });
    B.onFrame(dt => {
      if (!Z.run && !Z.done) return;
      const goal = Z.run ? 0.3 : 0; Z.swv += ((goal - Z.sw) * 30 - Z.swv * 2.2) * dt; Z.sw += Z.swv * dt; put(); body.rotation.y += dt * (Z.run ? 5 : 1.2);
      if (Z.run && Math.random() < dt * 14) G.fx.emit(car.position.x, car.position.y - hang - 0.5, car.position.z, (Math.random() - 0.5), 0.4, (Math.random() - 0.5), Math.random() < 0.5 ? '#ffffff' : '#cfe0ff', 0.09, 0.7, 2, 1, 4);
    });
    Z.go = () => { if (Z.run || Z.done) return; Z.run = true; glow.goal = 1; G.mark('zip'); G.audio.one('whoosh', 0.3, 1.4, zS[0], 4, zS[1]); };
    return Z;
  })();
  kit.button(zb, 0, 0.5, () => zip.go());
  // 7. music bars: two rows of lights jump beside the run, like the front of a loudspeaker
  const x6 = zx1 + 0.8, r6 = run(ess(x6, 0, x6 + 15.6, 0, 1.0)), bars = [];
  for (let i = 0; i < 12; i++) for (const sg of [-1, 1]) {
    const lx = x6 + 1.4 + i * 1.15, c = new T.Color().setHSL(0.52 + i * 0.035, 0.85, 0.6), m = lit(c), b = add('box', 0.7, 1, 0.7, null, [lx, 0.15, sg * 3.7], { mat: m }); b.scale.y = 0.3; bars.push({ b, m, v: 0, i }); box(lx, 0.06, sg * 3.7, 1.0, 0.12, 1.0, '#1c2656');
  }
  r6.forEach((e, k) => { e.act = () => { const at = k / r6.length * 12; for (const q of bars) q.v = Math.max(q.v, 1.15 - Math.abs(q.i - at) * 0.24 + (((k * 7 + q.i * 5) % 10) - 5) * 0.05); if (k === 0) G.mark('bars'); if (k === r6.length - 5) openCurtain(); }; });
  B.onFrame(dt => { for (const q of bars) { q.v = Math.max(q.lit ? 0.35 : 0, q.v - dt * 1.3); const hgt = 0.3 + Math.max(0, q.v) * 3; q.b.scale.y += (hgt - q.b.scale.y) * Math.min(1, dt * 16); q.b.position.y = 0.12 + q.b.scale.y / 2; q.m.emissiveIntensity = 0.05 + q.v * 1.3; } });
  // 8. the curtain draws back and there is the balcony and the city
  const xc = last(r6).lx + 5, half = 6.2, folds = [], cloth = kit.mat('curtain', { color: '#5668a8', roughness: 0.95 });
  for (const sg of [-1, 1]) for (let i = 0; i < 9; i++) { const m = add('cyl', 0.34, 4.7, 0.42, null, [xc, 2.4, sg * (0.35 + i * 0.7)], { mat: cloth }); folds.push({ m, sg, i }); }
  const openCurtain = () => { G.mark('curtain'); G.audio.one('whoosh', 0.45, 0.6, ...W(xc, 0)); kit.tween(1.5, u => { const e = ease(u); for (const f of folds) { const z = f.sg * ((0.35 + f.i * 0.7) * (1 - e) + (half - 1.9 + f.i * 0.21) * e), p = W(xc, z); f.m.position.set(p[0], 2.4, p[1]); } }); };
  zip.target = r6[0]; def.bars = bars;
  // 9. out on the balcony: a fork, two arms that race up both sides of the field, and the picture.
  // The field falls back towards the viewer from its far edge, so the faces that carry the picture stay hidden until then.
  const r8 = run(ess(last(r6).lx + 0.6, 0, xc + 5.4, 0, 0.9)), Sx = last(r8).lx + 0.6 + 5 * 0.6, lead2 = run(P.line(last(r8).lx + 0.6, 0, Sx, 0));
  const Wf = 29, Hf = 39, dz = 0.56, dx = 0.5, z0 = (Wf - 1) * dz / 2, q = 0.354, ang = 0.66, ca = Math.cos(ang), sa = Math.sin(ang), Rr = 1.5, R2 = 1.2, Rb = 1.3, zs = z0 + 1.2;
  const A1 = [Sx + 0.5 * ca, 0.5 * sa], A2 = [Sx + 1.2 * ca, 1.2 * sa], Cc = [A2[0] - Rr * sa, A2[1] + Rr * ca], xL = Cc[0] + Rr, x0 = xL + 2.0, xF = x0 + (Hf - 1) * dx + 0.52, xc2 = xF + q - 0.707 * Rb, zc2 = z0 + q + 0.707 * Rb;
  const arm = P.concat([A1, A2], P.arc(Cc[0], Cc[1], Rr, ang - PI / 2, 0), [[xL, zs - R2]], P.arc(xL + R2, zs - R2, R2, PI, PI / 2), [[xc2 - 3.8, zs]],
    P.bezier(P.pose(xc2 - 3.8, zs, 0), P.pose(xc2, zc2 + Rb, 0), 0.45).slice(1), P.arc(xc2, zc2, Rb, PI / 2, -PI / 4).slice(1));
  run(arm); kit.plain(arm.map(([ax, az]) => [ax, -az]), u => color(kit.n + u * 40));
  const pic = picture(T, Wf, Hf, { heart: true });
  for (let col = 0; col < Wf; col++) for (let row = 0; row < Hf; row++) kit.domino(x0 + row * dx, z0 - col * dz, PI, { color: '#dfe6f5', color2: pic[Hf - 1 - row][Wf - 1 - col] }).field = true;
  const bell = d => 53 + 12 * Math.floor(d / 5) + PENTA[d % 5];
  const whole = FB.box({ x0: Sx - 2.4, x1: xF + 1.6, z0: -z0 - 3.0, z1: z0 + 3.0, ymax: 1 }), tight = FB.box({ x0: x0 - 1.9, x1: xF + 0.9, z0: -z0 - 1.55, z1: z0 + 1.55, ymax: 1 }), fc = W((x0 + xF) / 2, 0);
  def.field = { cx: fc[0], cz: fc[1], hx: Wf * dz / 2, hz: Hf * dx / 2 }; def.fin = false;
  // Two rows of feeders run in from the far corners and meet at the middle column, which has no feeder of its own
  for (let k = 0; k < (Wf - 1) / 2; k++) {
    const a = kit.domino(xF, z0 - k * dz, -PI * 0.75, { color: '#ffcf6b' }), b = kit.domino(xF, -z0 + k * dz, PI * 0.75, { color: '#ffcf6b' });
    if (k % 3 === 0) { a.note = bell(k / 3 + 2); b.note = bell(k / 3); a.timbre = b.timbre = 'bell'; }
    if (k === 0) a.act = () => { G.slowFx = 0.66; G.mark('reveal'); G.cam.over.box = tight; G.cam.over.t.set((tight.x0 + tight.x1) / 2, 0, (tight.z0 + tight.z1) / 2); };
  }
  // at the fork the camera rises to look straight down on the whole field, and waits there
  lead2[0].act = () => {
    const c = G.cam, port = G.vw < G.vh * 0.8, short = G.vh < 560;
    c.cfg.follow = false; c.cfg.runPitch = c.cfg.topPitch = 1.47; c.cfg.vfrac = short ? 0.84 : port ? 0.64 : 0.62; G.liftGoal = short ? 0.02 : port ? 0.045 : 0.1;
    c.over.box = whole; c.over.t.set((whole.x0 + whole.x1) / 2, 0, (whole.z0 + whole.z1) / 2); c.gyaw = c.cfg.yaw = c.cfg.yawGoal; G.mark('rise');
  };
  scenery(kit, B, G, { FA, FB, ox, sX, yB, xb, pz, xc, half, xF, zr: z0, pool, lit, x2 });
  kit.F = FB;
  const bz1 = xF + 8, bx1 = ox + 12; return { bounds: { cx: bx1 / 2, cz: bz1 / 2, r: Math.hypot(bx1, bz1) / 2, x0: -6, x1: bx1, z0: -9, z1: bz1, ymax: 4 } };
}
