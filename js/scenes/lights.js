// Second level, plan B: "点亮全家" (lights on). The flat is dark, everybody is waiting for midnight, and the chain carries
// the light: from a child's loft bed down its steps, over a piano mat, along a torch beam that bounces between mirrors and
// splits into a rainbow, past the cat on its robot vacuum and out to the balcony, where a wall of small lamps stays black
// until the last lever closes the circuit. One look throughout: midnight blue and lamplight, nothing from Spring Festival.
import * as P from '../paths.js';
import { yawQ } from '../build.js';
import { makeKit, tex, boards, ease, frame, fireworks } from './kit.js';
import { lampPicture } from './glyphs.js';

const PI = Math.PI, TAU = PI * 2;
// "Twinkle, Twinkle, Little Star" (traditional)
const C = [48, 55], F = [41, 48], Gs = [43, 50], line = a => a.map((n, i) => [n, i === 6 ? 4 : 2]);
const TW1 = line([60, 60, 67, 67, 69, 69, 67]), TW2 = line([65, 65, 64, 64, 62, 62, 60]), TW3 = line([67, 67, 65, 65, 64, 64, 62]);
const TWINKLE = { notes: [...TW1, ...TW2, ...TW3, ...TW3, ...TW1, ...TW2], chords: [C, F, F, C, C, Gs, C, Gs, C, F, F, C] };
const RAINBOW = ['#ff4d5e', '#ff9440', '#ffe04a', '#4be08a', '#3fd0ff', '#5f7dff', '#b46bff'];

export const lights = {
  id: 'lights', name: 'Plan B · Lights on', zh: '方案 B · 点亮全家', env: 'lightsout', style: 'ceramic', quiet: 0.4, melody: false, key: 60, last: true, noGround: true, noRewind: true, doneDelay: 2.4,
  cam: { pitch: 0.8, yaw: PI, yawGoal: PI, yawRate: 0.55, track: true, close: true, follow: 15.5, followPitch: 0.6, lead: 0.2, latRate: 1.2, latLimit: 2.4, ease: 2.4, spin: 0, finish: 'top', ymax: 4 },
  build(B, G) { return build(this, B, G); },
  onHit(e) { this.kit.chord(e); },
  onFall(e, G) { this.kit.fell(e); this.end.fell(e); if (!this.fin && e.field && G.fallen >= G.total - 8) { this.fin = true; G.after(2.4, () => this.lightsOn()); } },
  onDone() { this.lightsOn(); },
};

function build(def, B, G) {
  const T = G.THREE, K = G.K, pal = ['#6f9dff', '#7fe0ff', '#b6a2ff', '#ffd08a', '#6f9dff'].map(c => new T.Color(c));
  const color = k => { const u = (k / 54) % 1 * (pal.length - 1), i = Math.floor(u); return pal[i].clone().lerp(pal[i + 1], u - i); };
  const kit = def.kit = makeKit(B, G, { ...TWINKLE, bar: 8, tr: 5, timbre: 'bell', color, ring: '#9fc4ff' }), { add, box, solid, run, ess, W } = kit;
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
  // 3. a torch, three mirrors and a prism: for a while nothing falls, the light itself runs ahead
  const xe2 = last(r2).lx, r3 = run(ess(xe2 + 0.6, 0, xe2 + 9.6, 0, 1.3)), xb = last(r3).lx + 0.75, by = 1.25;
  for (let i = 0; i < 3; i++) box(xb + 2.1, 0.17 + i * 0.32, 0, 2.6 - i * 0.2, 0.3, 1.7 - i * 0.1, ['#4a62a8', '#8a6fc0', '#3f8aa8'][i], 0.08 * (i - 1));
  add('cyl', 0.26, 1.6, 0.26, '#dfe6f5', [xb + 1.9, by, 0], { rot: [0, 0, PI / 2], metal: 0.5, rough: 0.3 }); add('cone', 0.44, 0.7, 0.44, '#ffb347', [xb + 2.7, by, 0], { rot: [0, 0, PI / 2], rough: 0.4 });
  const torchM = lit('#fff0c0', '#ffffff'); add('cyl', 0.38, 0.08, 0.38, null, [xb + 3.07, by, 0], { mat: torchM, rot: [0, 0, PI / 2], cast: false }); const torchL = pool(xb + 3.6, 0, 3, '#ffe9b0', { mat: torchM, glow: 3 });
  const pz = xb + 26, node = [[xb + 3.1, 0], [xb + 9, -5], [xb + 15.5, 5], [xb + 21, -4], [pz, 0]].map(([x, z]) => [x, by, z]), beams = [], mirrors = [];
  for (let i = 1; i < node.length; i++) beams.push(beam(node[i - 1], node[i], 0.09, '#fff0c4'));
  for (let i = 1; i < 4; i++) {
    const n = node[i], u = new T.Vector3(...node[i - 1]).sub(new T.Vector3(...n)).normalize(), v = new T.Vector3(...node[i + 1]).sub(new T.Vector3(...n)).normalize(), a = Math.atan2(u.z + v.z, u.x + v.x), [cx, cz] = [Math.cos(a), Math.sin(a)];
    add('cyl', 0.6, 0.12, 0.6, '#3a4a86', [n[0] - cx * 0.12, 0.06, n[2] - cz * 0.12]); add('cyl', 0.06, 0.8, 0.06, '#c7d2f2', [n[0] - cx * 0.12, 0.4, n[2] - cz * 0.12], { metal: 0.6, rough: 0.3 });
    const g = B.group(B.mesh('cyl', 0.86, 0.1, 0.86, '#8a9ad0', { rot: [0, 0, PI / 2], metal: 0.4 }), B.mesh('cyl', 0.76, 0.12, 0.76, '#e6efff', { p: [0.03, 0, 0], rot: [0, 0, PI / 2], metal: 1, rough: 0.06, cast: false })); g.position.set(n[0] - cx * 0.1, n[1], n[2] - cz * 0.1); g.rotation.y = -a; B.deco(g);
    mirrors.push(pool(n[0], n[2], 3.4, '#cfe0ff', { max: 0.5 }));
  }
  const glass = new T.MeshPhysicalMaterial({ color: '#dff0ff', roughness: 0.03, transparent: true, opacity: 0.55, clearcoat: 1, emissive: '#9fc4ff', emissiveIntensity: 0.15 });
  { const m = new T.Mesh(new T.CylinderGeometry(0.95, 0.95, 1.5, 3), glass); m.position.set(pz, by - 0.05, 0); m.rotation.y = PI / 6; m.castShadow = true; B.deco(m); add('cyl', 1.2, 0.4, 1.2, '#3a4a86', [pz, 0.2, 0]); }
  // 4. the rainbow: seven lanes set off together and take the corner side by side
  const X1 = pz + 7, Rm = 7.7, ox = X1 + 3 + Rm, FB = frame(ox, 0, PI / 2), rays = [], first = [], ends = [];
  RAINBOW.forEach((c, i) => {
    const z = (i - 3) * 1.5, r = Rm - z, pts = P.concat([[X1, z], [X1 + 3, z]], P.arc(X1 + 3, Rm, r, -PI / 2, 0).slice(1), [[X1 + 3 + r, Rm + 1.6]]);
    rays.push(beam(node[4], [X1 - 1.1, 0.55, z], 0.055, c, 0.8));
    box(X1 - 0.95, 0.3, z, 0.5, 0.6, 0.8, '#26336e'); const m = lit(c); add('box', 0.06, 0.34, 0.6, null, [X1 - 1.22, 0.42, z], { mat: m, cast: false });
    const plunger = kit.kin(B.mesh('box', 0.5, 0.16, 0.3, '#dfe6f5', { metal: 0.4, rough: 0.3 }), [{ box: [0.25, 0.08, 0.15] }], X1 - 0.75, 0.72, z);
    const doms = i === 3 ? run(pts, { color: c }) : kit.plain(pts, c); first.push({ plunger, m, z, x: X1 });
    if (i !== 3) { const lx = X1 + 3 + r, lz = Rm + 2.9, sm = lit(c); add('cyl', 0.4, 0.14, 0.4, '#3a4a86', [lx, 0.07, lz]); const st = add('ball', 0.42, 0.42, 0.42, null, [lx, 0.56, lz], { mat: sm }); st.userData.star = 1; const L = pool(lx, lz, 2.6, c, { max: 0.6, mat: sm, glow: 2 }); last(doms).act = () => { L.goal = 1; G.audio.note(77 + [0, 2, 4, 5, 7, 9, 11][i], 'bell', 0.4, lx, 0, lz); G.fx.burst(lx, 0.8, lz, { n: 10, colors: [c, '#ffffff'], speed: 2.4, up: 2.5, size: 0.16, life: 1, grav: 2, kind: 4 }); }; }
    doms[0].act = () => { if (i === 3) G.mark('rainbow'); };
  });
  kit.button(xb, 0, 0.5, () => {
    G.mark('torch'); torchL.goal = 1; let i = 0;
    const go = () => {
      const b = beams[i];
      kit.tween(b.len / 15, u => { b.grow(u); G.trackAt(...b.at(u)); }, () => {
        if (++i < beams.length) { mirrors[i - 1].goal = 1; const p = node[i]; G.audio.note(72 + [0, 4, 7][i - 1], 'bell', 0.55, ...p); G.fx.burst(...p, { n: 14, colors: ['#ffffff', '#cfe0ff'], speed: 2.6, size: 0.15, life: 0.8, grav: 0.5, kind: 4 }); go(); return; }
        G.mark('prism'); glass.emissiveIntensity = 0.9; [0, 2, 4, 5, 7, 9, 11].forEach((s, k) => G.after(k * 0.05, () => G.audio.note(77 + s, 'kalimba', 0.36, pz, 1, 0))); G.fx.burst(pz, by, 0, { n: 28, colors: RAINBOW, speed: 4, size: 0.16, life: 1, grav: 1, kind: 4 });
        kit.tween(0.5, u => { rays.forEach(q => q.grow(u)); G.trackAt(pz + 6 * u, 1, 0); }, () => {
          G.cam.cfg.yawGoal = PI * 1.5; for (const f of first) f.m.emissiveIntensity = 1.8;
          kit.tween(0.22, u => first.forEach(f => f.plunger.to(f.x - 0.75 + 0.62 * u, 0.72, f.z)), () => kit.tween(0.4, u => first.forEach(f => f.plunger.to(f.x - 0.13 - 0.62 * u, 0.72, f.z))));
        });
      });
    };
    go();
  });

  // ===== leg 2: the living room and the balcony =====
  kit.F = FB;
  // 5. the robot vacuum with the cat on it: it sweeps an S across the floor and leaves a clean, shining trail
  const r5 = run(ess(Rm + 2.2, 0, Rm + 9.6, 0)), xv = last(r5).lx + 0.75, vs = xv + 2.0, ve = vs + 15.5;
  const vp = P.resample(ess(vs, 0, ve, 0, 4.0, 1), 0.1, { fit: true }), fur = '#f0a050', vac = new T.Group(), eyeM = new T.MeshBasicMaterial({ color: '#bff5a0' }), ledM = lit('#5fe0ff');
  const furX = { extra: { emissive: '#8a4414', emissiveIntensity: 0.55 } };
  const cat = B.group(B.mesh('ball', 0.72, 0.5, 0.46, fur, { ...furX, p: [-0.1, 1.0, 0], rough: 0.9 }), B.mesh('ball', 0.4, 0.37, 0.4, fur, { ...furX, p: [0.6, 1.5, 0], rough: 0.9 }), B.mesh('ball', 0.17, 0.12, 0.2, '#fff2e0', { p: [0.93, 1.42, 0], rough: 0.9 }), B.mesh('ball', 0.28, 0.3, 0.3, '#fff2e0', { p: [0.42, 1.0, 0], rough: 0.9 }));
  for (const s of [-1, 1]) { cat.add(B.mesh('cone', 0.14, 0.3, 0.14, fur, { ...furX, p: [0.55, 1.88, s * 0.23], rough: 0.9 }), B.mesh('ball', 0.12, 0.3, 0.12, '#fff2e0', { p: [0.5, 0.75, s * 0.2], rough: 0.9 })); const e = new T.Mesh(poolGeo.clone(), eyeM); e.geometry = new T.SphereGeometry(0.06, 8, 6); e.position.set(0.94, 1.57, s * 0.16); cat.add(e); }
  for (let i = 0; i < 3; i++) cat.add(B.mesh('ball', 0.1, 0.35, 0.44, '#a8541c', { ...furX, p: [-0.42 + i * 0.26, 1.18, 0], rough: 0.9 }));
  const tail = new T.Group(); tail.add(B.mesh('cyl', 0.09, 1.0, 0.09, fur, { ...furX, p: [0, 0.5, 0], rough: 0.9 }), B.mesh('ball', 0.11, 0.14, 0.11, '#fff2e0', { p: [0, 1.02, 0], rough: 0.9 })); tail.position.set(-0.72, 1.0, 0); tail.rotation.z = 0.5; cat.add(tail);
  vac.add(B.mesh('cyl', 1.2, 0.42, 1.2, '#eef2fb', { p: [0, 0.3, 0], rough: 0.25 }), B.mesh('cyl', 0.95, 0.03, 0.95, '#c5d0ea', { p: [0, 0.52, 0], rough: 0.3 }), B.mesh('box', 0.06, 0.1, 0.9, null, { mat: ledM, p: [1.18, 0.34, 0] }), cat);
  const vq = p => yawQ(-(p.h + FB.th)), v0 = W(vs, 0), robot = kit.kin(vac, [{ cyl: [0.24, 1.2], p: [0, 0.38, 0] }], v0[0], 0, v0[1], vq(vp[0]));
  const trail = []; for (let i = 0; i < vp.length; i += 9) trail.push(pool(vp[i].x, vp[i].z, 1.7, '#58c8ff', { max: 0.3, y: 0.035 }));
  const spotL = pool(vs + 2, 0, 2.6, '#cfeeff', { max: 0.6, y: 0.04 });
  kit.button(xv, 0, 0.5, () => {
    G.mark('vacuum'); ledM.emissiveIntensity = 2.4; spotL.goal = 1; G.audio.one('whoosh', 0.25, 0.8, ...W(vs, 0)); G.audio.note(84, 'pluck', 0.4); G.after(0.12, () => G.audio.note(89, 'pluck', 0.4)); let s = 0, v = 0; const L = vp.length - 1;
    kit.tween(5.0, (u, h) => {
      v = Math.min(6.2, v + 9 * h); s = Math.min(L, s + v * h * 10); const p = vp[Math.floor(s)], [x, z] = W(p.x, p.z), a = p.h + FB.th; robot.to(x, 0, z, vq(p)); G.trackAt(x, 0.4, z);
      spotL.m.position.set(x + Math.cos(a) * 2.4, 0.04, z + Math.sin(a) * 2.4); tail.rotation.x = Math.sin(G.simT * 7) * 0.45; for (let i = 0; i * 9 < s; i++) trail[i].goal = 1;
    });
  });
  // 6. music bars: two rows of lights jump beside the run, like the front of a loudspeaker
  const x6 = ve + 1.2 + 0.08 - 0.3, r6 = run(ess(x6, 0, x6 + 15.6, 0, 1.0)), bars = [];
  for (let i = 0; i < 12; i++) for (const sg of [-1, 1]) {
    const lx = x6 + 1.4 + i * 1.15, c = new T.Color().setHSL(0.52 + i * 0.035, 0.85, 0.6), m = lit(c), b = add('box', 0.7, 1, 0.7, null, [lx, 0.15, sg * 3.7], { mat: m }); b.scale.y = 0.3; bars.push({ b, m, v: 0, i }); box(lx, 0.06, sg * 3.7, 1.0, 0.12, 1.0, '#1c2656');
  }
  r6.forEach((e, k) => { e.act = () => { const at = k / r6.length * 12; for (const q of bars) q.v = Math.max(q.v, 1.15 - Math.abs(q.i - at) * 0.24 + (((k * 7 + q.i * 5) % 10) - 5) * 0.05); if (k === 0) G.mark('bars'); if (k === r6.length - 5) openCurtain(); }; });
  B.onFrame(dt => { for (const q of bars) { q.v = Math.max(q.lit ? 0.35 : 0, q.v - dt * 1.3); const hgt = 0.3 + Math.max(0, q.v) * 3; q.b.scale.y += (hgt - q.b.scale.y) * Math.min(1, dt * 16); q.b.position.y = 0.12 + q.b.scale.y / 2; q.m.emissiveIntensity = 0.05 + q.v * 1.3; } });
  // 7. the curtain draws back and there is the balcony, the city and the black wall of lamps
  const xc = last(r6).lx + 5, half = 6.2, folds = [], cloth = kit.mat('curtain', { color: '#5668a8', roughness: 0.95 });
  for (const sg of [-1, 1]) for (let i = 0; i < 9; i++) { const m = add('cyl', 0.34, 4.7, 0.42, null, [xc, 2.4, sg * (0.35 + i * 0.7)], { mat: cloth }); folds.push({ m, sg, i }); }
  const openCurtain = () => { G.mark('curtain'); G.audio.one('whoosh', 0.45, 0.6, ...W(xc, 0)); kit.tween(1.5, u => { const e = ease(u); for (const f of folds) { const z = f.sg * ((0.35 + f.i * 0.7) * (1 - e) + (half - 1.9 + f.i * 0.21) * e), p = W(xc, z); f.m.position.set(p[0], 2.4, p[1]); } }); };
  // 8. a jar of fireflies: the lid lifts, they stream out and wake the next domino
  const r8 = run(ess(last(r6).lx + 0.6, 0, xc + 6.5, -1.2)), xj = last(r8).lx + 0.75, jx = xj + 2.0, fx = jx + 9, N = 26, flies = [];
  const jarM = new T.MeshPhysicalMaterial({ color: '#bfe0ff', roughness: 0.05, transparent: true, opacity: 0.28, clearcoat: 1, side: T.DoubleSide, depthWrite: false });
  kit.lathe('jar', [[0, 0.05], [0.95, 0.05], [1.05, 0.2], [1.05, 1.5], [0.8, 1.85], [0.8, 2.05]], jarM, [jx, 0, -1.2]).castShadow = false; const lid = add('cyl', 0.88, 0.2, 0.88, '#e9b45a', [jx, 2.15, -1.2], { metal: 0.6, rough: 0.35 }), jarL = pool(jx, -1.2, 3.2, '#d8ff8a', { max: 0.6, near: 16 });
  const flyM = new T.MeshBasicMaterial({ color: new T.Color(1.7, 2.0, 0.8), fog: false }), flyG = new T.SphereGeometry(0.075, 8, 6);
  for (let i = 0; i < N; i++) { const m = new T.Mesh(flyG, flyM); B.deco(m); flies.push({ m, a: i * 2.4, r: 0.25 + (i * 0.37) % 0.5, d: (i % 13) / 13 * 0.3, y: 0.4 + (i * 0.53) % 1.2 }); }
  let fly = 0, home = 0; const r9 = run(ess(fx, -1.2, fx + 9.6, 0, 0.6)), flyL = pool(jx, -1.2, 2.6, '#d8ff8a', { max: 0.5, y: 0.05 });
  const placeFlies = () => { const t = G.simT; let mx = 0, mz = 0; for (const f of flies) { const u = ease((fly - f.d) / 0.7), lift = Math.sin(PI * u), a = f.a + t * (1.3 + f.r), rr = f.r * (1 + lift * 1.4), lx = jx + (fx - jx) * u + Math.cos(a) * rr, lz = -1.2 + Math.sin(u * TAU) * 2.4 + Math.sin(a) * rr, [x, z] = W(lx, lz); f.m.position.set(x, f.y + lift * 2.0 + Math.sin(t * 3 + f.a) * 0.12, z); mx += x / N; mz += z / N; f.m.visible = home < 1; } flyL.m.position.set(mx, 0.05, mz); return [mx, mz]; };
  B.onFrame(() => { placeFlies(); }); placeFlies();
  kit.button(xj, -1.2, 0.5, () => {
    G.mark('fireflies'); flyL.goal = 1; G.audio.one('pop', 0.35, 1.7, ...W(jx, 0)); G.audio.one('sparkle', 0.3, 0.9, ...W(jx, 0)); const l0 = W(jx, -1.2), l1 = W(jx, 1.1);
    kit.tween(0.6, u => { const e = ease(u); lid.position.set(l0[0] + (l1[0] - l0[0]) * e, 2.15 + Math.sin(PI * u) * 1.1 - 2.05 * e * e, l0[1] + (l1[1] - l0[1]) * e); lid.rotation.x = e * 0.0; });
    G.after(0.35, () => kit.tween(2.7, u => { fly = u; const [x, z] = placeFlies(); G.trackAt(x, 0.6, z); if (Math.random() < 0.25) G.fx.emit(x, 1.2, z, 0, 0.3, 0, '#d8ff8a', 0.14, 0.8, 0, 1, 4); }, () => { G.pushEnt(r9[0], FB.v(1, 0, 0), 1.1); G.after(0.6, () => { jarL.goal = 0.4; }); G.audio.note(89, 'bell', 0.4); }));
  });

  // 9. the lamp wall: the wave spreads from the middle of the near edge, everything stays dark, and the lever at the far end
  // closes the circuit
  const pic = lampPicture(T), dx = 0.5, dz = 0.56, zr = (pic.W - 1) * dz / 2, xb9 = last(r9).lx + 0.86, xf = xb9 + 1.12, x0 = xf + 0.52, xF = x0 + (pic.H - 1) * dx, groups = Array.from({ length: 9 }, () => []);
  kit.domino(xb9, 0, 0, { s: 1.7, color: '#ffd08a' }).act = () => G.mark('wall');
  for (let k = 0; k < (pic.W + 1) / 2; k++) for (const sg of k ? [-1, 1] : [1]) { const f = kit.domino(xf, sg * k * dz, sg * k ? sg * PI / 4 : 0, { color: '#7fa0ff' }); if (k % 2 === 0) { f.note = 53 + 12 * Math.floor(k / 10) + [0, 2, 4, 7, 9][(k / 2) % 5]; f.timbre = 'bell'; } }
  for (let r = 0; r < pic.H; r++) for (let c = 0; c < pic.W; c++) {
    const p = pic.px[r][c], e = kit.domino(x0 + (pic.H - 1 - r) * dx, (c - (pic.W - 1) / 2) * dz, 0, { style: 'pastel', color: '#5468b4', color2: new T.Color('#31418c').offsetHSL(0, 0, ((r * 7 + c * 13) % 5 - 2) * 0.004) }); e.field = true; e.lamp = p;
    if (p.g >= 0) groups[p.g].push(e);
  }
  const r10 = run(P.line(xF + 0.55, 0, xF + 0.55 + 1.8, 0)), hx = last(r10).lx + 0.72, hw = W(hx, 0);
  B.hammer(hw[0], hw[1], FB.th, { len: 2.3, color: '#ff5a4a' }); box(hx + 0.9, 0.05, 0, 4.4, 0.1, 2.4, '#26336e');
  kit.button(hx + 2.3, 0, 0.55, () => def.lightsOn(), e => e.kind === K.PART, '#ffc25a');
  const x1 = xF + 0.9, box9 = FB.box({ x0: x0 - 0.7, x1, z0: -zr - 1.0, z1: zr + 1.0, ymax: 1 }), fc = W((x0 + xF) / 2, 0);
  def.field = { cx: fc[0], cz: fc[1], hx: zr, hz: (xF - x0) / 2 }; def.fin = false; def.on = false;
  def.end = kit.finale({ box: box9, count: pic.W * pic.H, share: 0.4, yaw: PI * 1.5 }); def.cam.stage = def.end.stage;
  const lampsOut = [];
  def.lightsOn = () => {
    if (def.on) return; def.on = def.fin = true; G.mark('switch'); G.audio.one('thud', 0.6, 1.5); G.audio.one('tick', 1, 0.6); G.audio.buzz(20);
    const light = (g, peak, rest) => { for (const e of groups[g]) { if (e.dead) continue; e.color2 = e.lamp.on; G.recolor(e); G.glow(e, peak, rest, 2.4); } };
    const N2 = [60, 67, 69, 72, 72, 76, 79, 84];
    for (let i = 0; i < 8; i++) G.after(0.75 + i * 0.4 + (i > 3 ? 0.25 : 0), () => { light(i, 1.5, i < 4 ? 0.62 : 0.55); G.mark('lamp' + i); G.audio.note(N2[i] + 5, 'bell', 0.6); G.audio.note(N2[i] - 7, 'piano', 0.3); G.audio.one('tick', 0.5, 0.8); });
    G.after(4.5, () => {
      G.mark('celebrate'); light(8, 1.3, 0.4); for (const e of G.ents) if (e.field && !e.dead && e.lamp.g < 0) { e.color2 = e.lamp.on; G.recolor(e); }
      G.env.set('lightson', { keepGround: true }); for (const L of pools) L.goal = 1; for (const q of bars) q.lit = true;
      fireworks(G, def.field, { hues: [0.12, 0.55, 0.1, 0.72, 0.5], types: ['peony', 'ring', 'willow', 'peony', 'palm'], colors: ['#ffe2a0', '#9fd8ff', '#ffffff', '#b9a8ff'], from: 0.5 });
      [0, 4, 7, 12, 16, 19, 24].forEach((s, i) => G.after(i * 0.12, () => G.audio.note(65 + s, 'bell', 0.42 - i * 0.03))); [-24, -17, -12].forEach(s => G.audio.note(65 + s, 'piano', 0.4)); G.after(0.9, () => G.emit('greet'));
    });
  };
  scenery(kit, B, G, { FA, FB, ox, sX, yB, xb, pz, xc, half, xF, zr, pool, lit, x2 });
  kit.F = FB;   // everything that still moves while the level runs belongs to the second leg
  const bz1 = xF + 8, bx1 = ox + 12; return { bounds: { cx: bx1 / 2, cz: bz1 / 2, r: Math.hypot(bx1, bz1) / 2, x0: -6, x1: bx1, z0: -9, z1: bz1, ymax: 4 } };
}

// The dark flat: one long child's room and study, a corner, the living room, the balcony over the city.
export function scenery(kit, B, G, A) {
  const { T, add, box, plane } = kit, HW = 9.2, WH = 2.9, { FA, FB, ox, pool, lit } = A, R = Math.random;
  const doms = G.ents.filter(e => e.kind === G.K.DOMINO || e.ptype === 'kinematic'), taken = [];
  // the beam and the robot need clear air too
  const lane = []; for (const [a, b] of [[[A.xb, 0], [A.xb + 9, -5]], [[A.xb + 9, -5], [A.xb + 15.5, 5]], [[A.xb + 15.5, 5], [A.xb + 21, -4]], [[A.xb + 21, -4], [A.pz, 0]]]) for (let i = 0; i <= 8; i++) lane.push([a[0] + (b[0] - a[0]) * i / 8, a[1] + (b[1] - a[1]) * i / 8]);
  const free = (x, z, r) => { const [wx, wz] = kit.W(x, z); return doms.every(e => Math.hypot(e.x - wx, e.z - wz) > r + 0.8) && lane.every(p => Math.hypot(p[0] - wx, p[1] - wz) > r + 0.9) && taken.every(t => Math.hypot(t[0] - wx, t[1] - wz) > r + t[2]); };
  const put = (x, z, r, fn) => { if (free(x, z, r)) { taken.push([...kit.W(x, z), r]); fn(x, z); return true; } return false; };
  const oak = tex(T, 'nightOak', 1024, 1024, boards(['#5a6288', '#646d96', '#525a80', '#5e6790'], 'rgba(14,18,44,0.6)', 7), true), WALL = '#46548f', CAP = '#7f90cc', NAVY = '#33407a', WOOD = '#6a6f9c';
  const wall = (x0, z0, x1, z1) => { const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, lx = Math.abs(x1 - x0) + 0.3, lz = Math.abs(z1 - z0) + 0.3; box(cx, WH / 2, cz, lx, WH, lz, WALL); box(cx, WH + 0.05, cz, lx + 0.1, 0.12, lz + 0.1, CAP); };
  const lamp = (x, z, s = 1, c = '#ffb65c', near = 9) => { const m = lit(c, '#ffe6c0'); add('cyl', 0.34 * s, 0.1, 0.34 * s, NAVY, [x, 0.05, z]); add('cyl', 0.05 * s, 1.5 * s, 0.05 * s, '#c7d2f2', [x, 0.75 * s, z]); add('cyl', 0.5 * s, 0.7 * s, 0.5 * s, null, [x, 1.75 * s, z], { mat: m, cast: false }); pool(x, z, 5 * s, c, { near, mat: m, max: 0.5, glow: 1.5 }); };
  const globe = (x, z, c = '#ffb65c', near = 7) => { const m = lit(c, '#fff0d8'); add('ball', 0.36, 0.36, 0.36, null, [x, 0.38, z], { mat: m }); pool(x, z, 3, c, { near, mat: m, max: 0.5 }); };
  const plant = (x, z, s = 1) => { add('cyl', 0.6 * s, 0.9 * s, 0.6 * s, '#8a94c4', [x, 0.45 * s, z]); for (let i = 0; i < 9; i++) { const a = i * 2.4, q = 0.3 + (i % 3) * 0.18; add('ball', 0.16 * s, 0.75 * s, 0.32 * s, ['#3f8a78', '#4a9a80', '#357868'][i % 3], [x + Math.cos(a) * q * s, 1.45 * s, z + Math.sin(a) * q * s], { rot: [Math.sin(a) * 0.5, -a, -Math.cos(a) * 0.5], rough: 0.8 }); } };
  const frames = (x, z, n) => { for (let i = 0; i < n; i++) box(x + i * 2.2, 1.7, z, 1.6, 1.3, 0.1, ['#ffcf8a', '#8fd0ff', '#c0a8ff'][i % 3]); };

  // ---- leg 1 ----
  kit.F = FA; const xR = ox + HW;
  plane((xR - 7) / 2, 0, 0, xR + 7, HW * 2, oak, { tile: 14, rough: 0.55 });
  wall(-7, -HW, xR, -HW); wall(-7, HW, ox - HW, HW); wall(-7, -HW, -7, HW);
  // the loft bed: posts, a mattress edge, pillow, blanket, a rail; a play corner below
  for (const x of [-2.1, A.sX - 0.3]) for (const z of [-3.1, 3.1]) add('cyl', 0.17, A.yB + 1.1, 0.17, '#8fa2da', [x, (A.yB + 1.1) / 2, z]);
  for (const z of [-3.2, 3.2]) { box((A.sX - 2.4) / 2, A.yB + 0.95, z, A.sX + 2.2, 0.14, 0.14, '#8fa2da'); }
  plane((A.sX - 2.4) / 2, A.yB + 0.012, 0, A.sX + 2.2, 6.2, tex(T, 'quilt', 512, 320, (g, w, h) => { g.fillStyle = '#4d62ac'; g.fillRect(0, 0, w, h); for (let i = 0; i < 46; i++) { const x = R() * w, y = R() * h, q = 4 + R() * 9; g.fillStyle = i % 3 ? '#cdd9ff' : '#ffd98a'; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU, r = k % 2 ? q * 0.45 : q; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.fill(); } }), { rough: 0.95 });
  box(-1.4, A.yB + 0.25, -1.9, 1.3, 0.42, 2.0, '#dfe6ff', 0.1); add('ball', 0.45, 0.55, 0.4, '#c08a5a', [-1.2, A.yB + 0.55, 1.6], { rough: 0.95 }); add('ball', 0.34, 0.32, 0.32, '#c08a5a', [-1.2, A.yB + 1.25, 1.6], { rough: 0.95 }); for (const s of [-1, 1]) add('ball', 0.12, 0.13, 0.1, '#c08a5a', [-1.2, A.yB + 1.55, 1.6 + s * 0.23], { rough: 0.95 });
  { const m = lit('#ffc46a', '#fff0d0'); m.emissiveIntensity = 1.3; add('ball', 0.34, 0.34, 0.34, null, [2.5, A.yB + 0.36, 2.4], { mat: m }); }
  const table = (x, z, w, d, h, c) => { box(x, h, z, w, 0.18, d, c); for (const a of [-1, 1]) for (const b of [-1, 1]) add('cyl', 0.12, h, 0.12, c, [x + a * (w / 2 - 0.3), h / 2, z + b * (d / 2 - 0.3)]); };
  put(17, -7, 2.0, (x, z) => { for (const u of [-1.1, 1.1]) table(x + u, z, 2.1, 2.6, 2.1, WOOD); add('ball', 0.62, 0.62, 0.62, '#4f8ad0', [x - 1.2, 3.0, z], { rough: 0.35 }); add('torus', 0.72, 0.72, 0.5, '#e9b45a', [x - 1.2, 3.0, z], { rot: [0.3, 0.5, 0], metal: 0.5 }); box(x + 1, 2.3, z, 1.3, 0.14, 0.9, '#ff9a7a', 0.2); });
  put(24, -6.9, 1.4, (x, z) => { for (let i = 0; i < 6; i++) box(x - 0.8 + (i % 3) * 0.8, 0.35 + (i > 2 ? 0.7 : 0), z, 0.68, 0.68, 0.68, ['#ff8a7a', '#ffd06a', '#6fd0b0', '#7fa8ff', '#c79bff', '#ffb0c8'][i], i * 0.3); });
  put(20, 6.6, 1.5, (x, z) => { box(x, 0.5, z, 2.4, 1.0, 1.7, '#7a86c0'); for (let i = 0; i < 5; i++) add('ball', 0.4, 0.4, 0.4, ['#ff8a7a', '#ffd06a', '#6fd0b0', '#7fa8ff'][i % 4], [x - 0.7 + (i % 3) * 0.65, 1.15, z - 0.35 + (i % 2) * 0.7]); });
  put(13, 6.2, 1.3, (x, z) => { for (const q of [[1.1, '#ff8a7a', 0.25], [0.9, '#ffd06a', 0.7], [0.7, '#6fd0b0', 1.12], [0.48, '#7fa8ff', 1.5]]) add('torus', q[0] * 0.8, q[0] * 0.8, 2.6, q[1], [x, q[2], z], { rot: [PI / 2, 0, 0], rough: 0.4 }); });
  put(28, 6.6, 1.4, (x, z) => { add('ball', 1.3, 0.75, 1.3, '#6a7cc4', [x, 0.6, z], { rough: 0.95 }); });
  for (const [x, z] of [[12, -6.4], [33.5, -6.6], [34, 6.8], [49, 7.0], [58, -7.2]]) put(x, z, 0.8, (a, b) => lamp(a, b));
  for (const [x, z] of [[21, 4.4], [27, -4.6], [40, -5.4], [44, 3.6], [55, 7.2]]) put(x, z, 0.6, (a, b) => globe(a, b, '#ffc27a'));
  for (const x of [30.5, 45, 52]) put(x, -8, 1.3, (a, z) => { box(a, 1.25, z, 4, 2.5, 1.4, WOOD); for (let s = 0; s < 2; s++) for (let i = 0; i < 8; i++) box(a - 1.65 + i * 0.47, 0.7 + s * 1.15, z + 0.68, 0.36, 0.9 - (i * 3 % 4) * 0.08, 0.14, ['#ff9a8a', '#ffd48a', '#8fd6c0', '#8fb0ff', '#c9b0ff'][(i * 2 + s) % 5]); });
  for (const [x, z] of [[41.5, 7.4], [62, 7.4], [xR - 2, -7.2]]) put(x, z, 1.2, plant);
  frames(36, -HW + 0.25, 3); frames(58, -HW + 0.25, 4);
  plane(A.xb - 5, 0.008, 0, 9.5, 9, tex(T, 'rugB', 512, 512, (g, s) => { g.clearRect(0, 0, s, s); [['#7f90d8', 0.98], ['#3d4c92', 0.93], ['#55b0c8', 0.66], ['#3d4c92', 0.62], ['#ffcf8a', 0.3], ['#3d4c92', 0.26]].forEach(([c, r]) => { g.fillStyle = c; g.beginPath(); g.arc(s / 2, s / 2, s / 2 * r, 0, 7); g.fill(); }); }), { alpha: true, rough: 0.95 });

  // ---- leg 2 ----
  kit.F = FB; const zc = A.xc, end = A.xF + 7;
  plane((HW + zc) / 2, 0, 0, zc - HW, HW * 2, oak, { tile: 14, rough: 0.55 });
  wall(-HW, -HW, zc, -HW); wall(HW, HW, zc, HW);
  for (const sg of [-1, 1]) wall(zc, sg * A.half, zc, sg * HW); box(zc, 4.85, 0, 0.2, 0.2, A.half * 2 + 0.8, '#c7d2f2');
  const cloth = kit.mat('sofaB', { color: '#5f74bd', roughness: 0.95 });
  const sofa = (x, z, sg) => { for (const [y, dz, h, d] of [[0.7, 0, 1.4, 2.8], [1.5, sg * 1.3, 2.2, 0.7]]) add('box', 7, h, d, null, [x, y, z + dz], { mat: cloth }); for (const s of [-1, 1]) add('box', 0.7, 1.9, 3.1, null, [x + s * 3.6, 0.95, z + sg * 0.1], { mat: cloth }); for (const [u, c] of [[-2, '#ffc27a'], [2.1, '#8fd6e8']]) add('box', 1.2, 1.1, 0.4, c, [x + u, 1.8, z + sg * 0.7], { rot: [sg * 0.3, 0.2 * u, 0], rough: 0.95 }); };
  const v = Rng(A); put(v + 6, 7.0, 0.5, (x, z) => sofa(x, z, 1)); put(v + 6.5, -8.2, 0.5, (x, z) => { box(x, 0.6, z, 7.5, 1.2, 1.4, WOOD); box(x, 2.5, z - 0.2, 5.8, 2.8, 0.2, '#0c1230'); const m = lit('#6fb4ff', '#1a2a5a'); add('box', 5.5, 2.5, 0.06, null, [x, 2.5, z - 0.07], { mat: m, cast: false }); pool(x, z + 2, 5, '#6fb4ff', { near: 9, mat: m, max: 0.35, glow: 0.7 }); });
  for (const [x, z] of [[v + 0.3, 7.4], [v + 13.5, -7.2], [v + 21, 7.2], [zc - 3, -7.4]]) put(x, z, 0.8, (a, b) => lamp(a, b, 1.15));
  for (const [x, z] of [[v - 5, -6.6], [v - 2, 5.6], [v + 17.5, -6.4], [v + 26, -6.4]]) put(x, z, 0.7, (a, b) => globe(a, b)); for (const [x, z] of [[v - 6, 6.6], [v + 28, 6.6], [v + 0, -7.4]]) put(x, z, 1.2, plant);
  // the balcony
  const deck = tex(T, 'deckB', 512, 512, (g, s) => { g.fillStyle = '#46507c'; g.fillRect(0, 0, s, s); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#566294' : '#4e598a'; g.fillRect(i * s / 4 + 2, j * s / 4 + 2, s / 4 - 4, s / 4 - 4); } }, true), BW = 11.5;
  plane((zc + end) / 2, 0, 0, end - zc, BW * 2, deck, { tile: 8, rough: 0.5 }); box((zc + end) / 2, -0.8, 0, end - zc, 1.5, BW * 2, '#2a3468');
  for (const z of [-BW, BW]) { box((zc + end) / 2, 2.2, z, end - zc, 0.16, 0.2, CAP); for (let x = zc + 0.5; x < end; x += 1.3) box(x, 1.1, z, 0.09, 2.2, 0.09, '#5c6db0'); }
  box(end, 2.2, 0, 0.2, 0.16, BW * 2, CAP); for (let z = -BW; z <= BW; z += 1.3) box(end, 1.1, z, 0.09, 2.2, 0.09, '#5c6db0');
  plane((A.xF * 2 - 23) / 2 + 0.1, 0.01, 0, 25.6, A.zr * 2 + 2, null, { mat: kit.mat('board', { color: '#10173e', roughness: 0.8 }) });
  for (let i = 0; i < 5; i++) for (const sg of [-1, 1]) put(A.xF - 21 + i * 5.2, sg * (A.zr + 2), 0.5, (x, z) => globe(x, z, i % 2 ? '#9fc4ff' : '#ffc27a', 0));
  for (const [x, z] of [[zc + 3.5, 7.5], [zc + 4, -8], [zc + 14, 8], [zc + 13, -8.4]]) put(x, z, 1.2, (a, b) => plant(a, b, 1.1)); put(zc + 9, 7.6, 1.6, (x, z) => { table(x, z, 2.2, 2.2, 1.5, '#8a94c4'); for (const u of [-0.5, 0.4]) add('cyl', 0.2, 0.36, 0.2, '#ffcf8a', [x + u, 1.78, z]); });
  for (const sg of [-1, 1]) { const x = end - 2.4; lamp(x, sg * 8.5, 1.3, '#ffb65c', 0); }
  // the city far below
  kit.F = FA; const cx = ox * 0.7, cz = end * 0.6, n = G.lowQ ? 2600 : 5200, m = new T.InstancedMesh(new T.BoxGeometry(1, 0.1, 1), new T.MeshBasicMaterial({ fog: false, toneMapped: false }), n), M = new T.Matrix4(), c = new T.Color(), cols = ['#ffcf7a', '#ffe2b0', '#9fc4ff', '#ffb45a', '#6f9dff'];
  const base = new T.Mesh(new T.PlaneGeometry(900, 900), new T.MeshBasicMaterial({ color: '#070b20', fog: false })); base.rotation.x = -PI / 2; base.position.set(cx, -71, cz); B.deco(base);
  for (let i = 0; i < n; i++) { const street = i % 4 === 0, gx = (R() - 0.5) * 420, gz = (R() - 0.5) * 420, s = 0.35 + R() * 0.6; M.makeScale(s, 1, s); M.setPosition(cx + (street && i % 8 ? Math.round(gx / 15) * 15 : gx), -70, cz + (street && !(i % 8) ? Math.round(gz / 15) * 15 : gz)); m.setMatrixAt(i, M); m.setColorAt(i, c.set(cols[(R() * 5) | 0]).multiplyScalar(0.25 + R() * 0.7)); }
  m.frustumCulled = false; B.deco(m);
}
const Rng = A => A.xc - 38;   // where the living room's furniture starts, along leg 2
