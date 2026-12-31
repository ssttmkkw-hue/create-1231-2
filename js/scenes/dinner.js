// Second level, plan A: "一桌年夜饭" (the reunion dinner). The whole chain happens at the scale of a table top: it leaves the
// pastry board on the kitchen counter, helps cook the dinner, serves it down a long family table and, after a round of
// mahjong, unrolls a red paper scroll that reads 新年 / 2027 / 快乐. One look throughout: Spring Festival, warm wood,
// blue-and-white china, red and gold. The view never turns; the chain simply travels from the stove to the end of the table.
import * as P from '../paths.js';
import { hpQ, yawQ } from '../build.js';
import { patchMaterial } from '../batches.js';
import { makeKit, tex, boards, ease, fireworks } from './kit.js';
import { scrollPicture } from './glyphs.js';

const PI = Math.PI, TAU = PI * 2;
// "茉莉花" (Jasmine Flower, traditional): [midi in C, eighth notes]
const C = [48, 55], Am = [45, 52], F = [41, 48], Gs = [43, 50];
const JASMINE = {
  notes: [[64, 2], [64, 1], [67, 1], [69, 1], [72, 1], [72, 1], [69, 1], [67, 2], [67, 1], [69, 1], [67, 4], [64, 2], [64, 1], [67, 1], [69, 1], [72, 1], [72, 1], [69, 1], [67, 2], [67, 1], [69, 1], [67, 4],
    [67, 2], [67, 2], [67, 2], [64, 1], [67, 1], [69, 2], [69, 2], [67, 4], [64, 2], [62, 1], [64, 1], [67, 2], [64, 1], [62, 1], [60, 2], [60, 1], [62, 1], [60, 4],
    [64, 1], [62, 1], [60, 1], [64, 1], [62, 3], [64, 1], [67, 2], [69, 1], [72, 1], [67, 4], [62, 2], [64, 1], [67, 1], [62, 1], [64, 1], [60, 1], [57, 1], [55, 4], [57, 2], [60, 2],
    [62, 3], [64, 1], [60, 1], [62, 1], [60, 1], [57, 1], [55, 8]],
  chords: [C, C, C, C, C, F, C, C, Gs, C, Gs, Gs, Gs, C],
};

// ---- mahjong tiles: ivory in front, jade behind, and a face that only shows once the tile has fallen ----
function mahjong(T) {
  const atlas = tex(T, 'mahjong', 1024, 256, (g, w, h) => {
    const faces = [['中', '#c8202c'], ['發', '#1f8a4a'], ['一萬', '#c8202c'], ['東', '#1f3f8a'], ['五萬', '#1f3f8a'], ['筒', ''], ['索', ''], ['福', '#c8202c']], cw = w / 8;
    faces.forEach(([t, col], i) => {
      const x = i * cw; g.fillStyle = '#fbf5e4'; g.fillRect(x, 0, cw, h);
      if (t === '筒') for (const [dx, dy, c] of [[0.3, 0.24, '#1f8a4a'], [0.7, 0.24, '#1f3f8a'], [0.5, 0.5, '#c8202c'], [0.3, 0.76, '#1f3f8a'], [0.7, 0.76, '#1f8a4a']]) { g.strokeStyle = c; g.lineWidth = 9; g.beginPath(); g.arc(x + cw * dx, h * dy, 17, 0, 7); g.stroke(); g.fillStyle = c; g.beginPath(); g.arc(x + cw * dx, h * dy, 6, 0, 7); g.fill(); }
      else if (t === '索') for (const [dx, dy, c] of [[0.5, 0.26, '#c8202c'], [0.3, 0.7, '#1f8a4a'], [0.7, 0.7, '#1f8a4a']]) { g.fillStyle = c; g.fillRect(x + cw * dx - 7, h * dy - 38, 14, 76); g.fillStyle = '#fbf5e4'; g.fillRect(x + cw * dx - 9, h * dy - 3, 18, 6); }
      else { g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; const n = [...t].length; g.font = `800 ${n > 1 ? 92 : 112}px "Songti SC", "Noto Serif CJK SC", "Noto Serif SC", serif`; [...t].forEach((ch, k) => g.fillText(ch, x + cw / 2, h * (n > 1 ? 0.28 + k * 0.45 : 0.52))); }
    });
  });
  const mat = patchMaterial(new T.MeshPhysicalMaterial({ roughness: 0.25, clearcoat: 0.8, clearcoatRoughness: 0.12 }), 'mahjong', { groove: 0, face2: false }), base = mat.onBeforeCompile;
  mat.onBeforeCompile = sh => {
    base(sh); sh.uniforms.uAtlas = { value: atlas };
    // the second colour of a tile carries the number of its face in its red channel
    sh.fragmentShader = sh.fragmentShader.replace('uniform float uGlow', 'uniform sampler2D uAtlas;\nuniform float uGlow')
      .replace('vec3 glowCol = diffuseColor.rgb;', `diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.05, 0.36, 0.2), step(0.015, vObjP.x));
        if (vObjN.x < -0.6) { float cell = floor(vColor2.r * 8.0); vec2 fuv = clamp(vec2(vObjP.z / 0.5 + 0.5, vObjP.y + 0.5), 0.02, 0.98); diffuseColor.rgb = texture2D(uAtlas, vec2((cell + fuv.x) / 8.0, fuv.y)).rgb; }
        vec3 glowCol = diffuseColor.rgb;`);
  };
  return { id: 'mahjong', name: 'Mahjong', sound: 'ceramic', note: 'marimba', mat, pal: () => new T.Color('#fbf5e4') };
}

export const dinner = {
  id: 'dinner', name: 'Plan A · Reunion dinner', zh: '方案 A · 一桌年夜饭', env: 'feast', style: 'ceramic', quiet: 0.45, melody: false, key: 65, last: true, noGround: true, noRewind: true, doneDelay: 2.4, sunDir: [0.2, 1, -0.5],
  cam: { pitch: 0.8, yaw: PI, yawGoal: PI, track: true, close: true, follow: 15.5, followPitch: 0.62, lead: 0.2, latRate: 1.2, latLimit: 2.2, ease: 2.4, spin: 0, finish: 'top' },
  build(B, G) { return build(this, B, G); },
  onHit(e) { this.kit.chord(e); },
  onFall(e, G) { this.kit.fell(e); this.end.fell(e); if (!this.fin && e.field && G.fallen >= G.total - 8) this.celebrate(G); },
  onDone(G) { if (!this.fin) this.celebrate(G); },
  celebrate(G) {
    this.fin = true; G.mark('celebrate');
    fireworks(G, this.field, { hues: [0.12, 0.0, 0.1, 0.02, 0.13], types: ['willow', 'peony', 'palm', 'peony', 'ring'], colors: ['#ffd27a', '#ff5a4a', '#fff0c8', '#ffb347', '#e8323a'] });
    [0, 2, 4, 7, 9, 12, 16, 19].forEach((s, i) => G.after(0.1 + i * 0.12, () => G.audio.note(65 + s, 'pluck', 0.42 - i * 0.02)));
    [-24, -17, -12].forEach(s => G.audio.note(65 + s, 'piano', 0.4));
    G.after(1.1, () => G.emit('greet'));
  },
};

function build(def, B, G) {
  const T = G.THREE, K = G.K, pal = ['#d8342f', '#f0752c', '#ffc93c', '#fff0cf', '#3fa67a', '#fff0cf', '#ffc93c', '#f0752c', '#d8342f'].map(c => new T.Color(c));
  const color = k => { const u = (k / 66) % 1 * (pal.length - 1), i = Math.floor(u); return pal[i].clone().lerp(pal[i + 1], u - i); };
  const kit = def.kit = makeKit(B, G, { ...JASMINE, bar: 8, tr: 5, timbre: 'pluck', color }), { add, box, solid, run, ess } = kit;
  const last = a => a[a.length - 1], china = kit.mat('china', { color: '#f7f6f0', roughness: 0.2, side: T.DoubleSide }), blue = '#2c5fa8', wood = '#b9824e';
  const chinaBlue = kit.mat('chinaB', { map: tex(T, 'porcelain', 512, 128, (g, w, h) => {
    g.fillStyle = '#f8f7f1'; g.fillRect(0, 0, w, h); g.strokeStyle = g.fillStyle = '#2c5fa8'; g.lineWidth = 7; g.strokeRect(-9, 14, w + 18, h - 30);
    for (let i = 0; i < 8; i++) { const x = (i + 0.5) * w / 8; g.lineWidth = 4; g.beginPath(); g.arc(x, h / 2, 17, 0, 7); g.stroke(); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; g.beginPath(); g.arc(x + Math.cos(a) * 9, h / 2 + Math.sin(a) * 9, 5, 0, 7); g.fill(); } g.beginPath(); g.moveTo(x + 22, h / 2 + 12); g.quadraticCurveTo(x + 32, h / 2 - 20, x + 42, h / 2 + 12); g.stroke(); }
  }), roughness: 0.2, side: T.DoubleSide });
  const BOWL = [[0, 0.06], [0.42, 0.06], [0.42, 0], [0.48, 0], [0.5, 0.1], [0.8, 0.35], [0.98, 0.75], [1.0, 0.8], [0.95, 0.8], [0.75, 0.38], [0.42, 0.14], [0, 0.12]];
  const PLATE = [[0, 0.05], [0.9, 0.05], [1.35, 0.2], [1.7, 0.27], [1.72, 0.23], [1.36, 0.13], [0.95, 0], [0, 0]], CUP = [[0, 0.05], [0.26, 0.05], [0.42, 0.42], [0.45, 0.5], [0.41, 0.5], [0.25, 0.1], [0, 0.1]];
  const bowl = (x, z, s = 1, y = 0) => kit.lathe('bowl', BOWL, chinaBlue, [x, y, z], s), plate = (x, z, s = 1, y = 0) => { kit.lathe('plate', PLATE, china, [x, y, z], s); add('torus', 1.55 * s, 1.55 * s, 0.4 * s, blue, [x, y + 0.24 * s, z], { rot: [PI / 2, 0, 0], cast: false, rough: 0.3 }); };
  const steam = [];

  // ===== the kitchen counter =====
  // 1. the pastry board: a floury start, and a rolling pin waiting at the top of its slope
  const by = 0.5, xs = 11.4, xf = 18.4;
  solid((xs - 2) / 2, by / 2, 0, xs + 2, by, 8, { color: '#d9ab74' });
  run(ess(0, 0, 10.7, 0, 1.1), { y: by, starter: true });
  const sl = Math.atan2(by, xf - xs), len = Math.hypot(by, xf - xs), nx = Math.sin(sl), ny = Math.cos(sl), r = 0.45;
  B.slab((xs + xf) / 2 - nx * 0.1, by / 2 - ny * 0.1, 0, len, 0.2, 8, { q: hpQ(0, -sl), color: '#d9ab74' });
  const px = xs + 0.5, pin = B.part(px + nx * r, by - (px - xs) * Math.tan(sl) + ny * r + 0.004, 0, {
    q: [Math.SQRT1_2, 0, 0, Math.SQRT1_2], shapes: [{ cyl: [1.9, r] }], density: 0.5, friction: 0.8, angDamp: 0.1, sound: 'wood', rad: 2, track: true,
    obj: B.group(B.mesh('cyl', r, 3.8, r, '#e3b67c', { rough: 0.45 }), B.mesh('cyl', 0.17, 5.4, 0.17, '#b9824e'), B.mesh('ball', 0.23, 0.23, 0.23, '#b9824e', { p: [0, 2.7, 0] }), B.mesh('ball', 0.23, 0.23, 0.23, '#b9824e', { p: [0, -2.7, 0] })),
  });
  const x2 = 19.7;
  for (const sg of [-1, 1]) { solid(x2 + 0.62, 0.4, sg * 1.45, 0.6, 0.8, 0.6, { invisible: true }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; add('ball', 0.24, 0.36, 0.24, i % 2 ? '#fbf3e6' : '#efe2ee', [x2 + 0.62 + Math.cos(a) * 0.2, 0.34, sg * 1.45 + Math.sin(a) * 0.2]); } add('cyl', 0.05, 0.5, 0.05, '#d9cba6', [x2 + 0.62, 0.8, sg * 1.45]); }   // two heads of garlic stop the pin

  // 2. dumplings into the pot: a tray tips, they slide in, the pot boils and its steam turns a paper windmill
  const run2 = run(ess(x2, 0, 29.2, 0, 1.4)), xb = last(run2).lx + 0.75, pv = [xb + 5.3, 2.5];
  run2[1].act = () => { pin.track = false; pin.rb.setLinearDamping(6); pin.rb.setAngularDamping(8); };   // the view leaves the pin behind
  const tray = kit.kin(B.group(B.mesh('box', 4.4, 0.16, 3.6, '#c99a62', { p: [-2.2, 0, 0] }), B.mesh('box', 4.4, 0.4, 0.14, '#a8733f', { p: [-2.2, 0.2, 1.85] }), B.mesh('box', 4.4, 0.4, 0.14, '#a8733f', { p: [-2.2, 0.2, -1.85] })),
    [{ box: [2.2, 0.08, 1.8], p: [-2.2, 0, 0], friction: 0.05 }, { box: [2.2, 0.4, 0.07], p: [-2.2, 0.3, 1.85], friction: 0.05 }, { box: [2.2, 0.4, 0.07], p: [-2.2, 0.3, -1.85], friction: 0.05 }], pv[0], pv[1], 0);
  for (const sx of [-3.6, -1.0]) for (const sg of [-1, 1]) add('cyl', 0.12, 2.4, 0.12, '#8a5a36', [pv[0] + sx, 1.2, sg * 1.5]);
  const dough = kit.mat('dough', { color: '#fdf4e0', roughness: 0.55 }), dgeo = new T.SphereGeometry(1, 18, 12), hull = [];
  { const a = dgeo.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), fold = Math.max(0, y); a.setXYZ(i, x * 0.56 * (1 - 0.1 * fold), Math.max(-0.2, y * 0.3 + (y > 0.5 ? 0.13 : 0)), z * 0.36 * (1 - 0.72 * fold) + 0.1 * (1 - x * x)); } dgeo.computeVertexNormals(); for (let i = 0; i < a.count; i += 5) hull.push(a.getX(i), a.getY(i), a.getZ(i)); }
  const dumplings = [];
  for (let i = 0; i < 9; i++) { const m = new T.Mesh(dgeo, dough); m.castShadow = true; dumplings.push(B.part(pv[0] - 0.75 - Math.floor(i / 3) * 1.35, pv[1] + 0.29, (i % 3 - 1) * 1.05, { q: yawQ((i * 0.7) % 0.5 - 0.25), obj: m, shapes: [{ hull }], density: 0.7, friction: 0.05, restitution: 0.02, sound: 'floor', rad: 0.6, mover: false })); }
  const pot = [pv[0] + 3.2, 3.0], water = 1.12;
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; B.slab(pot[0] + Math.cos(a) * pot[1], 0.95, Math.sin(a) * pot[1], 0.16, 1.5, 1.25, { h: a, invisible: true, friction: 0.1 }); }
  B.slab(pot[0], 0.55, 0, 6, 0.3, 6, { invisible: true });
  kit.lathe('pot', [[0, 0.2], [2.7, 0.2], [3.05, 0.5], [3.08, 1.7], [3.25, 1.74], [3.25, 1.66], [2.98, 1.6], [2.94, 0.6], [2.6, 0.35], [0, 0.35]], kit.mat('pot', { color: '#c9362f', roughness: 0.28, side: T.DoubleSide }), [pot[0], 0, 0]);
  for (const sg of [-1, 1]) add('torus', 0.55, 0.45, 1, '#c9362f', [pot[0], 1.45, sg * 3.35], { rot: [PI / 2, 0, 0], rough: 0.3 });
  add('cyl', 2.95, 0.06, 2.95, '#e9d6ae', [pot[0], water, 0], { rough: 0.12, cast: false, extra: { transparent: true, opacity: 0.86 } });
  for (let i = 0; i < 14; i++) { const a = i * 2.4, q = 0.6 + (i * 0.37) % 1 * 2; add('cyl', 0.1, 0.02, 0.1, i % 3 ? '#5fae4f' : '#d8342f', [pot[0] + Math.cos(a) * q, water + 0.04, Math.sin(a) * q], { cast: false }); }
  add('cyl', 3.4, 0.16, 3.4, '#25282e', [pot[0], 0.08, 0], { rough: 0.4 }); const flame = add('torus', 2.5, 2.5, 0.8, '#3f7bff', [pot[0], 0.2, 0], { rot: [PI / 2, 0, 0], extra: { emissive: '#3f7bff', emissiveIntensity: 1.2 }, cast: false }); flame.scale.y = 2.5;
  let landed = 0, boiled = false, boil = 0;
  const windX = pot[0] + 5.6, windY = 2.35, windR = 1.75;
  const boilOver = () => {
    if (boiled) return; boiled = true; boil = 1; G.mark('boil'); G.audio.one('whoosh', 0.4, 0.8, pot[0], 2, 0);
    let ang = 0; kit.tween(4.6, (u, h) => { const w = u < 0.25 ? u * 4 : u > 0.7 ? Math.max(0, (1 - u) / 0.3) : 1; ang += h * 5.2 * w; mill.to(windX, windY, 0, [0, 0, Math.sin(ang / 2), Math.cos(ang / 2)]); if (u > 0.55) boil = Math.max(0.12, 1 - (u - 0.55) * 2); });
  };
  B.sensor(pot[0], water, 0, 2.6, 0.15, 2.6, { once: false, filter: e => e.kind === K.PART && e.dynamic, onEnter: e => {
    if (e.wet) return; e.wet = true; landed++; G.trackAt(pot[0], 1, 0);
    e.rb.setLinearDamping(6); e.rb.setAngularDamping(5);
    G.fx.burst(e.x, water + 0.1, e.z, { n: 12, colors: ['#fff6e0', '#e9d6ae'], speed: 2.4, up: 3.4, size: 0.1, life: 0.6, grav: 11 }); G.fx.ring(e.x, water, e.z, '#ffffff', 1.1); G.audio.one('pop', 0.35, 1.5 + landed * 0.08, e.x, 1, e.z); G.audio.note(65 + [0, 2, 4, 7, 9, 12, 14, 16, 19][landed - 1], 'kalimba', 0.4);
    if (landed >= 7) G.after(0.35, boilOver);
  } });
  kit.button(xb, 0, 0.5, () => {
    G.mark('dumplings'); for (const d of dumplings) d.rb.wakeUp();
    kit.tween(1.0, u => { const a = -0.62 * ease(u); tray.to(pv[0], pv[1], 0, [0, 0, Math.sin(a / 2), Math.cos(a / 2)]); G.trackAt(pv[0], 1.5, 0); }); G.after(3.2, boilOver);
  });
  const paperRed = kit.mat('paperR', { color: '#e0303a', roughness: 0.8, side: T.DoubleSide }), paperGold = kit.mat('paperG', { color: '#ffc93c', roughness: 0.8, side: T.DoubleSide }), sails = new T.Group(), sshapes = [];
  { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, windR, 0, 0.25, windR * 0.55, windR * 0.55, -0.05], 3)); g.computeVertexNormals();
    for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2, m = new T.Mesh(g, i % 2 ? paperGold : paperRed); m.rotation.z = a; m.castShadow = true; sails.add(m); sshapes.push({ box: [windR / 2, 0.05, 0.3], p: [Math.cos(a) * windR / 2, Math.sin(a) * windR / 2, 0], q: [0, 0, Math.sin(a / 2), Math.cos(a / 2)] }); }
    sails.add(B.mesh('ball', 0.16, 0.16, 0.16, '#fff0cf', { p: [0, 0, 0.16] })); }
  const mill = kit.kin(sails, sshapes, windX, windY, 0);
  add('cyl', 0.09, windY + 0.1, 0.09, '#8a5a36', [windX, windY / 2, -0.62]); add('cyl', 0.6, 0.2, 0.6, '#c9362f', [windX, 0.1, -0.75]); add('cyl', 0.05, 0.7, 0.05, '#8a5a36', [windX, windY, -0.3], { rot: [PI / 2, 0, 0] });

  // ===== the family table =====
  // 3. bowls that ring: the run winds between them and a chopstick taps each one as it passes
  const run3 = run(ess(windX + 0.55, 0, windX + 25, 0, 3.1, 1.5)), scale = [0, 2, 4, 7, 9, 12, 14, 16], bowls = [];
  for (let i = 0; i < 8; i++) {
    const e = run3[4 + i * 6], sg = i % 2 ? 1 : -1, nxz = [-Math.sin(e.h) * sg, Math.cos(e.h) * sg], bx = e.lx + nxz[0] * 1.75, bz = e.lz + nxz[1] * 1.75, s = 1.12 - i * 0.04;
    const m = bowl(bx, bz, s); add('cyl', 0.8 * s, 0.03, 0.8 * s, ['#e9a03c', '#f7e6b8', '#c9553a', '#8fbf6a'][i % 4], [bx, 0.5 * s, bz], { rough: 0.3, cast: false });
    const a = Math.atan2(nxz[1], nxz[0]), stick = B.group(B.mesh('box', 2.6, 0.09, 0.09, '#a8262c', { p: [1.3, 0, 0] }), B.mesh('box', 0.5, 0.1, 0.1, '#ffcf52', { p: [2.5, 0, 0] })); stick.position.set(bx + Math.cos(a) * 3.1, 0.95, bz + Math.sin(a) * 3.1); stick.rotation.order = 'YZX'; stick.rotation.y = PI - a; stick.rotation.z = 0.35; B.deco(stick);
    add('cyl', 0.1, 0.9, 0.1, blue, [bx + Math.cos(a) * 3.1, 0.45, bz + Math.sin(a) * 3.1]); bowls.push([bx, bz]);
    e.act = () => {
      G.audio.note(77 + scale[i], 'bell', 0.5, bx, 1, bz); G.audio.one('ceramic', 0.35, 1.4, bx, 1, bz); G.fx.ring(bx, 0.85 * s, bz, '#fff3c4', 1.7);
      G.fx.burst(bx, 0.9, bz, { n: 9, colors: ['#ffe9a8', '#ffffff'], speed: 1.6, up: 2.6, size: 0.12, life: 0.8, grav: 4, kind: 4 });
      kit.tween(0.5, u => { stick.rotation.z = 0.35 - 0.42 * Math.exp(-u * 7) * Math.cos(u * 22); m.rotation.z = 0.09 * Math.sin(u * 26) * (1 - u); });
    };
  }

  // 4. tea: a pot glides past five cups, fills each one, and nudges the chain on as it is put down
  const xt = last(run3).lx + 0.75, tz = -1.75, t0 = xt + 2.2, cupX = i => t0 + 1.3 + i * 1.35, clay = kit.mat('clay', { color: '#8a3f2c', roughness: 0.45 });
  const body = new T.Group();
  body.add(new T.Mesh(new T.LatheGeometry([[0, 0], [0.62, 0], [0.98, 0.35], [1.0, 0.7], [0.72, 1.08], [0.4, 1.2], [0, 1.2]].map(q => new T.Vector2(...q)), 32), clay), B.mesh('ball', 0.14, 0.14, 0.14, '#8a3f2c', { p: [0, 1.36, 0] }), B.mesh('cyl', 0.44, 0.07, 0.44, '#a85a40', { p: [0, 1.22, 0] }));
  { const sp = B.mesh('cyl', 0.12, 1.0, 0.12, '#8a3f2c', { p: [0, 0.82, 1.2], rot: [0.85, 0, 0] }), hd = B.mesh('torus', 0.46, 0.5, 1.1, '#8a3f2c', { p: [0, 0.66, -1.05], rot: [0, PI / 2, 0] }); body.add(sp, hd); body.children[0].castShadow = true; }
  const potY = 0.62, tea = kit.kin(body, [{ box: [0.9, 0.55, 0.75], p: [0, 0.55, 0] }], t0, 0.06, tz);
  const stream = add('cyl', 0.05, 1, 0.05, '#d98a2c', [t0, 1, 0], { extra: { emissive: '#b8641a', emissiveIntensity: 0.4 }, cast: false }); stream.visible = false;
  const teas = []; for (let i = 0; i < 5; i++) { kit.lathe('cup', CUP, china, [cupX(i), 0.12, 0.35]); teas.push(add('cyl', 0.27, 0.03, 0.27, '#c9781f', [cupX(i), 0.2, 0.35], { rough: 0.15, cast: false })); teas[i].visible = false; }
  box((cupX(0) + cupX(4)) / 2, 0.06, 0.35, 7.6, 0.12, 1.7, '#6e4229');
  const xo = cupX(4) + 3.4;
  kit.button(xt, 0, 0.5, () => {
    G.mark('tea'); let at = t0, i = 0;
    const tilt = a => [Math.sin(a / 2), 0, 0, Math.cos(a / 2)];
    const hop = () => {
      const from = at, to = i < 5 ? cupX(i) : xo - 1.55;
      kit.tween(i ? 0.26 : 0.5, u => { at = from + (to - from) * ease(u); tea.to(at, i ? potY : 0.06 + (potY - 0.06) * ease(u), tz, tilt(i ? 0.3 : 0.3 * u)); G.trackAt(at, 0.5, 0); }, () => {
        if (i >= 5) { kit.tween(0.35, u => tea.to(at, potY + (0.06 - potY) * ease(u), tz, tilt(0.3 * (1 - u))), () => { G.audio.one('thud', 0.35, 1.6, at, 0, tz); kit.tween(0.4, u => tea.to(at + 1.15 * ease(u), 0.06, tz)); }); return; }
        const k = i++; stream.visible = teas[k].visible = true; stream.position.set(cupX(k), 0.95, 0.33); G.audio.note(77 + [0, 2, 4, 7, 9][k], 'kalimba', 0.5, at, 1, 0); G.audio.one('sparkle', 0.12, 0.6, at, 1, 0);
        kit.tween(0.34, u => { tea.to(at, potY, tz, tilt(0.3 + 0.28 * Math.sin(u * PI))); teas[k].position.y = 0.2 + 0.32 * u; teas[k].scale.set(0.27 + 0.13 * u, 0.03, 0.27 + 0.13 * u); stream.scale.y = 1.15 - 0.3 * u; G.trackAt(at, 0.5, 0); if (Math.random() < 0.3) G.fx.puff(cupX(k), 0.7, 0.35, { n: 1, size: 0.16 }); }, () => { stream.visible = false; hop(); });
      });
    };
    hop();
  });

  // 5. the lazy Susan: the whole dinner goes round, and the serving spoon that sticks out over its rim starts the next run
  const Rt = 5.2, run5 = run(ess(xo, tz, xo + 11, 0, 0.8)), xr = last(run5).lx + 0.75, cx = xr + 1.0 + Rt, a0 = -2.45, aOut = -0.5, Ro = Rt + 0.85;
  const top = new T.Group(), dish = (x, z, s, fill) => { const g = new T.Group(), m = new T.Mesh(new T.LatheGeometry(PLATE.map(q => new T.Vector2(...q)), 36), china); m.castShadow = m.receiveShadow = true; g.add(m, B.mesh('torus', 1.55, 1.55, 0.4, blue, { p: [0, 0.24, 0], rot: [PI / 2, 0, 0], cast: false })); fill(g); g.position.set(x, 0.42, z); g.scale.setScalar(s); top.add(g); };
  top.add(B.mesh('cyl', Rt, 0.16, Rt, '#9c5a34', { p: [0, 0.34, 0], rough: 0.35 }), B.mesh('cyl', Rt * 0.94, 0.02, Rt * 0.94, '#c98a56', { p: [0, 0.43, 0], rough: 0.3, cast: false }), B.mesh('cyl', 1.6, 0.26, 1.6, '#5e3520', { p: [0, 0.13, 0] }));
  const many = (g, n, R, fn) => { for (let i = 0; i < n; i++) { const a = i / n * TAU; g.add(fn(Math.cos(a) * R, Math.sin(a) * R, a, i)); } };
  const foods = [
    g => { g.add(B.mesh('ball', 1.25, 0.32, 0.45, '#e08a4a', { p: [0, 0.35, 0], rough: 0.35 }), B.mesh('cone', 0.4, 0.6, 0.12, '#d0703a', { p: [-1.35, 0.35, 0], rot: [0, 0, -PI / 2] }), B.mesh('ball', 0.07, 0.07, 0.07, '#22160e', { p: [0.95, 0.5, 0.2] })); for (let i = 0; i < 6; i++) g.add(B.mesh('box', 0.7, 0.05, 0.07, i % 2 ? '#5fae4f' : '#d8342f', { p: [-0.6 + i * 0.24, 0.68, (i % 3 - 1) * 0.12], rot: [0, i * 1.1, 0] })); },   // a whole fish: 年年有余
    g => many(g, 8, 0.75, (x, z, a) => { const m = new T.Mesh(dgeo, dough); m.position.set(x, 0.3, z); m.rotation.y = -a; m.castShadow = true; return m; }),
    g => many(g, 7, 0.55, (x, z, a, i) => B.mesh('ball', 0.42, 0.42, 0.42, i % 2 ? '#ff9a1f' : '#ffab38', { p: [x * (i === 6 ? 0 : 1), 0.45 + (i === 6 ? 0.6 : 0), z * (i === 6 ? 0 : 1)] })),
    g => { for (let i = 0; i < 6; i++) g.add(B.mesh('cyl', 0.17, 1.5, 0.17, '#dba04a', { p: [0, 0.32 + (i > 3 ? 0.3 : 0), (i > 3 ? i - 4.5 : i - 1.5) * 0.38], rot: [0, 0, PI / 2], rough: 0.5 })); },
    g => many(g, 9, 0.7, (x, z, a, i) => B.mesh('ball', 0.3, 0.22, 0.3, ['#3f9a4a', '#6fbf5a', '#2f7d3a'][i % 3], { p: [x, 0.32, z] })),
    g => many(g, 6, 0.62, (x, z, a, i) => B.mesh('box', 0.5, 0.42, 0.5, i % 2 ? '#8a2f22' : '#a8432c', { p: [x, 0.35, z], rot: [0, a, 0], rough: 0.25 })),
  ];
  foods.forEach((f, i) => { const a = i / 6 * TAU + 0.5; dish(Math.cos(a) * 3.3, Math.sin(a) * 3.3, 0.86, f); });
  top.add(new T.Mesh(new T.LatheGeometry([[0, 0], [0.9, 0], [1.15, 0.5], [1.1, 0.95], [1.02, 0.95], [1.0, 0.5], [0, 0.4]].map(q => new T.Vector2(...q)), 32), kit.mat('copper', { color: '#d9964a', metalness: 0.7, roughness: 0.28, side: T.DoubleSide }))); last(top.children).position.y = 0.43;
  top.add(B.mesh('cyl', 1.0, 0.04, 1.0, '#c93a24', { p: [0, 1.2, 0], rough: 0.2, cast: false }), B.mesh('cyl', 0.22, 0.9, 0.22, '#d9964a', { p: [0, 1.5, 0], metal: 0.7, rough: 0.28 }));   // a copper hotpot in the middle
  top.add(B.mesh('box', 3.1, 0.13, 0.2, '#e9b949', { p: [Rt - 0.35, 0.86, 0], metal: 0.6, rough: 0.3 }), B.mesh('ball', 0.42, 0.16, 0.32, '#e9b949', { p: [Rt + 1.15, 0.84, 0], metal: 0.6, rough: 0.3 }), B.mesh('box', 0.3, 0.4, 0.4, '#9c5a34', { p: [Rt - 0.3, 0.62, 0] }));
  const susan = kit.kin(top, [{ cyl: [0.12, Rt], p: [0, 0.3, 0] }, { box: [0.8, 0.13, 0.2], p: [Rt + 0.7, 0.84, 0] }], cx, 0, 0, yawQ(-a0));
  let spinning = 0;
  kit.button(xr, 0, 0.5, () => { G.mark('susan'); spinning = 1; G.audio.one('whoosh', 0.35, 0.7, cx, 1, 0); kit.tween(5.6, (u, h) => { const a = a0 + 5.0 * ease(u); susan.to(cx, 0, 0, yawQ(-a)); if (spinning) G.trackAt(cx, 0.4, 0); }); });

  // 6. a round of mahjong: the tiles wind into a double spiral and out again, showing their faces as they fall
  G.styles.mahjong ||= mahjong(T);
  const p0 = [cx + Math.cos(aOut) * Ro, Math.sin(aOut) * Ro], Rs = 5.7, g0 = 1.3 / PI, th1 = Rs / g0, th0 = 2.35 / g0, sx = p0[0] + 4.4 + Rs;
  const arm = (th, s) => { const a = PI - th1 + th; return [sx + s * Math.cos(a) * g0 * th, s * Math.sin(a) * g0 * th]; }, inn = [], out = [];
  for (let i = 0; i <= 160; i++) { inn.push(arm(th1 + (th0 - th1) * i / 160, 1)); out.push(arm(th0 + (th1 - th0) * i / 160, -1)); }
  const head = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]), hi = head(inn[159], inn[160]), ho = head(out[0], out[1]);
  const lead6 = run(P.bezier(P.pose(p0[0], p0[1], aOut + PI / 2), P.pose(inn[0][0], inn[0][1], head(inn[0], inn[1])), 0.42));
  lead6[0].act = () => { spinning = 0; G.mark('mahjong'); };
  const mid = P.bezier(P.pose(...inn[160], hi), P.pose(...out[0], ho), 0.62), coil = P.concat(inn, mid.slice(1), out.slice(1)), seq = P.resample(coil, 0.6, { fit: true }).slice(1);
  const tiles = seq.map(p => kit.lay(p, { style: 'mahjong', color: '#fbf5e4', color2: k => new T.Color(((k * 5 + Math.floor(k / 7)) % 8 + 0.5) / 8, 0, 0) }));
  let onTiles = false; tiles[5].act = () => { onTiles = true; }; tiles[tiles.length - 7].act = () => { onTiles = false; };

  // 7. the scroll: feeders run up its right edge and it opens from right to left, the way a hand scroll is unrolled
  const pic = scrollPicture(T), dx = 0.56, dz = 0.5, zr = (pic.W - 1) * dz / 2, x0 = sx + Rs + 6.2, zf = zr + 0.52, q = 0.354, eo = last(tiles);
  run(P.bezier(P.pose(eo.lx + Math.cos(eo.h) * 0.6, eo.lz + Math.sin(eo.h) * 0.6, eo.h), P.pose(x0 - q, zf + q, -PI / 4), 0.55));
  for (let i = 0; i < pic.H; i++) {
    const f = kit.domino(x0 + i * dx, zf, -PI / 4, { color: '#ffcf52' }); if (i === 0) f.act = () => { G.mark('scroll'); };
    if (i % 4 === 0) { f.note = 53 + 12 * Math.floor(i / 20) + [0, 2, 4, 7, 9][(i / 4) % 5]; f.timbre = 'pluck'; }
    for (let c = 0; c < pic.W; c++) kit.domino(x0 + i * dx, zr - c * dz, -PI / 2, { style: 'pastel', color: '#f3e6cb', color2: pic.px[pic.H - 1 - i][pic.W - 1 - c] }).field = true;
  }
  const x1 = x0 + (pic.H - 1) * dx, tight = { x0: x0 - 1.0, x1: x1 + 1.0, z0: -zr - 1.9, z1: zr + 0.9, ymax: 1 };
  def.field = { cx: (x0 + x1) / 2, cz: -0.4, hx: (x1 - x0) / 2, hz: zr }; def.fin = false;
  def.end = kit.finale({ box: tight, count: pic.W * pic.H, share: 0.42, yaw: PI, stage: () => (spinning ? { x: cx + 0.6, z: 0, r: 6.6, pitch: 1.0 } : onTiles ? { x: sx, z: 0, r: 6.6, pitch: 1.12 } : null) });
  def.cam.stage = def.end.stage;
  // the wooden rods of the scroll and the paper under it
  box((x0 + x1) / 2, 0.012, -0.35, x1 - x0 + 1.5, 0.024, zr * 2 + 2.1, '#8e1620');
  for (const z of [-zr - 2.0, zf + 1.35]) { add('cyl', 0.24, x1 - x0 + 2.6, 0.24, '#7a3f22', [(x0 + x1) / 2 + (z > 0 ? 1.2 : 0), 0.24, z], { rot: [0, 0, PI / 2] }); for (const u of [-1, 1]) add('ball', 0.34, 0.34, 0.34, '#e9b949', [(x0 + x1) / 2 + (z > 0 ? 1.2 : 0) + u * ((x1 - x0) / 2 + 1.35), 0.28, z], { metal: 0.6, rough: 0.3 }); }

  scenery(kit, B, G, { counter: windX + 0.0, end: x1 + 6, bowl, plate, china, dough, dgeo, pot, xb, steam, x1, x0 });
  let st = 0; B.onFrame(dt => {
    if (!G.fx || G.paused) return; st += dt; if (st < 0.12) return; st = 0; const R = Math.random;
    if (boil) for (let i = 0; i < 1 + boil * 3; i++) { const a = R() * TAU, r2 = R() * 2.4; G.fx.emit(pot[0] + Math.cos(a) * r2, water + 0.3, Math.sin(a) * r2, boil * 2.4, 1.6 + R(), 0, '#fff8ea', 0.3 + 0.3 * boil, 1.1, -0.8, 1.1, 3); }
    for (const s of steam) if (Math.abs(G.front.x - s[0]) < 18 && R() < 0.3) G.fx.emit(s[0], s[1], s[2], 0, 0.8, 0, '#fff8ea', 0.14, 1.4, -0.2, 1.2, 3);
  });
  const bx1 = x1 + 8; return { bounds: { cx: bx1 / 2, cz: 0, r: bx1 / 2, x0: -4, x1: bx1, z0: -12, z1: 12, ymax: 3 } };
}

// The kitchen and the dining room around the route: seen from above, so mostly what stands on the counter and the table.
function scenery(kit, B, G, A) {
  const { T, add, box, plane } = kit, HW = 11.5, HC = 8.8, FLOOR = -15, R = Math.random;
  const doms = G.ents.filter(e => e.kind === G.K.DOMINO), taken = [];
  const free = (x, z, r) => doms.every(e => Math.hypot(e.x - x, e.z - z) > r + 0.6) && taken.every(t => Math.hypot(t[0] - x, t[1] - z) > r + t[2]);
  const put = (x, z, r, fn) => { if (free(x, z, r)) { taken.push([x, z, r]); fn(x, z); } };
  const wall = -HC - 0.6;
  // floor far below
  plane((A.end - 10) / 2, FLOOR, 0, A.end + 90, 110, tex(T, 'feastFloor', 1024, 1024, boards(['#9a6238', '#a86d40', '#8f5a32', '#a3683c'], 'rgba(40,18,6,0.5)'), true), { tile: 34, rough: 0.6, color: '#b98a68' });
  // counter: a pale stone top, a red cabinet front, a tiled wall with a window and a rail of tools
  const stone = tex(T, 'stone', 512, 512, (g, s) => { g.fillStyle = '#b9ab98'; g.fillRect(0, 0, s, s); for (let i = 0; i < 2600; i++) { g.fillStyle = ['rgba(120,100,80,0.16)', 'rgba(255,255,255,0.3)', 'rgba(150,90,50,0.16)'][i % 3]; g.fillRect(R() * s, R() * s, 1 + R() * 3, 1 + R() * 3); } }, true);
  const c0 = -8, c1 = A.counter;
  plane((c0 + c1) / 2, 0.004, 0, c1 - c0, HC * 2, stone, { tile: 9, rough: 0.35 });
  box((c0 + c1) / 2, -0.4, 0, c1 - c0, 0.78, HC * 2, '#d8cfc0'); box((c0 + c1) / 2, -8, 0, c1 - c0 - 0.6, 14.4, HC * 2 - 0.8, '#a8553a');
  const tile = tex(T, 'kTile', 512, 512, (g, s) => { g.fillStyle = '#d9cfbd'; g.fillRect(0, 0, s, s); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 5 === 0 ? '#f1d9b0' : '#f6efe2'; g.fillRect(i * s / 4 + 3, j * s / 4 + 3, s / 4 - 6, s / 4 - 6); } }, true);
  { const w = c1 - c0, g = new T.PlaneGeometry(w, 7), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / 7, uv.getY(i)); const m = new T.Mesh(g, new T.MeshStandardMaterial({ map: tile, roughness: 0.35 })); m.position.set((c0 + c1) / 2, 3.5, wall); m.receiveShadow = true; B.deco(m); box((c0 + c1) / 2, 7.1, wall - 0.3, w, 0.3, 0.9, '#a8553a'); }
  add('cyl', 0.08, 26, 0.08, '#c9a24a', [20, 4.6, wall + 0.3], { rot: [0, 0, PI / 2], metal: 0.7, rough: 0.3 });
  for (let i = 0; i < 8; i++) { const x = 9.5 + i * 3; add('cyl', 0.07, 2.2, 0.07, i % 2 ? '#8a5a36' : '#aab0b8', [x, 3.4, wall + 0.4]); add(i % 3 ? 'ball' : 'box', 0.5, i % 3 ? 0.5 : 0.7, 0.16, i % 2 ? '#8a5a36' : '#aab0b8', [x, 2.1, wall + 0.4], { metal: i % 2 ? 0 : 0.6, rough: 0.35 }); }
  // the pastry board: wood grain, a dusting of flour, rounds of dough and a few finished dumplings
  const grainB = tex(T, 'pastry', 1024, 512, (g, w, h) => {
    g.fillStyle = '#d6a468'; g.fillRect(0, 0, w, h); for (let i = 0; i < 150; i++) { const y = R() * h; g.strokeStyle = `rgba(110,60,20,${0.04 + R() * 0.12})`; g.lineWidth = 1 + R() * 3; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + R() * 24 - 12, w * 0.6, y + R() * 24 - 12, w, y); g.stroke(); }
    for (let i = 0; i < 26; i++) { const x = R() * w, y = R() * h, q = 30 + R() * 90, gr = g.createRadialGradient(x, y, 0, x, y, q); gr.addColorStop(0, 'rgba(255,252,244,0.34)'); gr.addColorStop(1, 'rgba(255,252,244,0)'); g.fillStyle = gr; g.fillRect(x - q, y - q, q * 2, q * 2); }
  });
  plane(4.7, 0.505, 0, 13.4, 8, grainB, { rough: 0.6 });
  for (const [x, z, q] of [[1.5, 3, 0.7], [3.4, 3.1, 0.66], [5.3, 2.9, 0.7], [2.2, -3, 0.7], [8.6, -2.9, 0.72]]) put(x, z, q, () => add('cyl', q, 0.05, q, '#fdf6e6', [x, 0.54, z], { rough: 0.9 }));
  for (const [x, z] of [[4.4, -3], [5.6, -2.6], [6.8, -3.1], [7.4, 3], [8.7, 2.7], [10, 3.1]]) put(x, z, 0.55, () => { const m = new T.Mesh(A.dgeo, A.dough); m.position.set(x, 0.72, z); m.rotation.y = x; m.castShadow = true; B.deco(m); });
  // things on the counter
  const jar = (x, z, c, s = 1) => { add('cyl', 0.75 * s, 1.7 * s, 0.75 * s, c, [x, 0.85 * s, z], { rough: 0.3 }); add('cyl', 0.8 * s, 0.25 * s, 0.8 * s, '#8a5a36', [x, 1.8 * s, z]); };
  put(-1, -6.8, 1.2, (x, z) => jar(x, z, '#f3ead8', 1.2)); put(2, -7, 1, (x, z) => jar(x, z, '#2c5fa8')); put(4.6, -7, 0.9, (x, z) => jar(x, z, '#c9362f', 0.85));
  put(24, -5.4, 2.5, (x, z) => { box(x, 0.12, z, 5, 0.24, 3.2, '#c99a62', 0.2); for (let i = 0; i < 7; i++) add('cyl', 0.42, 0.14, 0.42, '#ff8a2a', [x - 1.5 + i * 0.33, 0.34, z + 0.2], { rot: [0, 0, 0.35] }); add('cone', 0.42, 2, 0.42, '#ff8a2a', [x + 1.7, 0.6, z + 0.2], { rot: [0, 0, -PI / 2] }); add('box', 2.4, 0.06, 0.8, '#cfd5dc', [x, 0.3, z - 1], { rot: [0, 0.3, 0], metal: 0.8, rough: 0.25 }); add('box', 1.2, 0.2, 0.28, '#5e3520', [x + 1.8, 0.32, z - 1.5], { rot: [0, 0.3, 0] }); });
  put(22, 6, 2.3, (x, z) => { for (let k = 0; k < 3; k++) { add('cyl', 2.1, 0.8, 2.1, k % 2 ? '#d3a468' : '#c8955a', [x, 0.42 + k * 0.84, z], { rough: 0.8 }); add('torus', 2.12, 2.12, 0.8, '#9a6a38', [x, 0.8 + k * 0.84, z], { rot: [PI / 2, 0, 0] }); } add('cyl', 1.95, 0.1, 1.95, '#e6c48c', [x, 2.58, z], { rough: 0.9 }); A.steam.push([x, 2.8, z]); });
  put(13, 6.2, 1.7, (x, z) => { A.bowl(x, z, 1.6); add('ball', 1.3, 0.6, 1.3, '#fdfaf2', [x, 1.0, z], { rough: 1 }); }); put(7.5, 6, 1.4, (x, z) => { add('ball', 0.55, 0.7, 0.55, '#f3dcc0', [x, 0.6, z]); add('ball', 0.55, 0.7, 0.55, '#ead0b0', [x + 1.1, 0.6, z + 0.3]); });
  put(31, 6, 1.6, (x, z) => { A.bowl(x, z, 1.5); for (let i = 0; i < 12; i++) add('ball', 0.3, 0.3, 0.3, i % 2 ? '#5fae4f' : '#88c768', [x + Math.cos(i * 2.4) * 0.8 * (i / 12), 1.1, z + Math.sin(i * 2.4) * 0.8 * (i / 12)]); });
  put(A.pot[0], -7, 1.1, (x, z) => jar(x, z, '#3fa67a')); put(A.pot[0] + 3, -7, 0.9, (x, z) => jar(x, z, '#f3ead8', 0.9)); put(A.pot[0], 6.8, 1.3, (x, z) => { A.plate(x, z, 0.8); for (let i = 0; i < 4; i++) add('box', 0.5, 0.3, 0.3, '#5fae4f', [x - 0.5 + i * 0.33, 0.35, z], { rot: [0, i, 0] }); });
  // the family table: two tables pushed together, a red runner down the middle, places laid along both sides
  const grain = tex(T, 'feastTable', 1024, 1024, boards(['#a86638', '#b27042', '#a0602f', '#b97a4a'], 'rgba(50,22,8,0.45)', 5), true), t0 = c1, t1 = A.end, tm = t0 + (t1 - t0) * 0.5;
  for (const [a, b, c] of [[t0, tm - 0.06, '#ffffff'], [tm + 0.06, t1, '#eac9a4']]) {
    plane((a + b) / 2, 0.004, 0, b - a, HW * 2, grain, { tile: 15, rough: 0.42, color: c }); box((a + b) / 2, -0.4, 0, b - a, 0.78, HW * 2, '#8a4f2a'); box((a + b) / 2, -1.6, 0, b - a - 3, 1.8, HW * 2 - 3, '#6e3c1e');
    for (const x of [a + 1.6, b - 1.6]) for (const sg of [-1, 1]) add('cyl', 0.7, 14, 0.7, '#6e3c1e', [x, -8, sg * (HW - 1.8)]);
  }
  const runner = tex(T, 'runnerA', 512, 512, (g, s) => { g.fillStyle = '#b81c28'; g.fillRect(0, 0, s, s); g.fillStyle = '#e9b949'; g.fillRect(0, 16, s, 9); g.fillRect(0, s - 25, s, 9); g.strokeStyle = 'rgba(255,205,100,0.42)'; g.lineWidth = 5; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const x = (i + 0.5) * s / 4, y = 60 + (j + 0.5) * (s - 120) / 3; g.beginPath(); for (let k = 0; k <= 40; k++) { const a = k / 40 * TAU, r = 34 + 9 * Math.cos(a * 5); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.stroke(); g.beginPath(); g.arc(x, y, 9, 0, 7); g.stroke(); } }, true);
  plane((t0 + A.x0) / 2 - 1, 0.012, 0, A.x0 - t0 - 4, 11.4, runner, { tile: 11.4, rough: 0.9 });
  const chair = (x, sg) => { const z = sg * (HW + 3.4); box(x, -6.2, z, 7, 0.8, 6.4, '#8a4f2a'); box(x, -5.6, z, 6, 0.6, 5.6, '#c9362f'); box(x, -0.6, z + sg * 3.4, 7, 5, 0.6, '#9a5a30'); for (const s of [-1, 1]) box(x + s * 3.1, -4, z + sg * 3.3, 0.7, 12, 0.8, '#7a4424'); };
  for (let x = t0 + 7, i = 0; x < t1 - 4; x += 10.5, i++) for (const sg of [-1, 1]) {
    chair(x, sg);
    put(x, sg * 9.1, 1.9, (px, pz) => { A.plate(px, pz, 0.98); A.bowl(px, pz, 0.78, 0.14); for (const d of [0, 0.22]) add('box', 0.09, 0.09, 3.3, '#a8262c', [px + 2.2 + d, 0.2, pz], { rot: [0, 0.05 * sg, 0] }); add('box', 0.7, 0.16, 0.24, '#f7f6f0', [px + 2.3, 0.09, pz - sg * 1.0]); });
    put(x - 2.8, sg * 7.9, 0.6, (px, pz) => { add('cyl', 0.36, 0.95, 0.36, '#ffd98a', [px, 0.48, pz], { rough: 0.1, extra: { transparent: true, opacity: 0.8 } }); });
    if (i % 3 === 1) put(x + 5.2, sg * 9, 1.4, (px, pz) => { for (const [a, b, c] of [[0, 0, 0.6], [0.95, 0.2, 0.6], [0.4, -0.8, 0.6], [0.45, -0.15, 1.45]]) add('ball', 0.55, 0.52, 0.55, '#ff9a1f', [px + a - 0.4, c, pz + b + 0.2], { rough: 0.5 }); add('ball', 0.16, 0.05, 0.3, '#3f9a4a', [px, 2.0, pz + 0.05]); });
    if (i % 3 === 0) put(x + 5.2, sg * 9.2, 1.4, (px, pz) => { const env = tex(T, 'hongbao', 256, 384, (g, w, h) => { g.fillStyle = '#d3202c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f2c14e'; g.lineWidth = 8; g.strokeRect(14, 14, w - 28, h - 28); g.fillStyle = '#f2c14e'; g.beginPath(); g.arc(w / 2, h * 0.42, 62, 0, 7); g.fill(); g.fillStyle = '#c8202c'; g.font = '800 84px "Songti SC", "Noto Serif CJK SC", serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('福', w / 2, h * 0.43); }); kit.card(px, 0.03, pz, 1.7, 2.6, env, { h: 0.25 * sg, rough: 0.8 }); kit.card(px + 0.7, 0.05, pz + 0.2, 1.7, 2.6, env, { h: -0.2 * sg, rough: 0.8 }); });
    if (i % 3 === 2) put(x + 5.2, sg * 9, 1.3, (px, pz) => { add('cyl', 0.9, 0.9, 0.9, '#d3a468', [px, 0.45, pz], { rough: 0.8 }); add('torus', 0.92, 0.92, 0.8, '#9a6a38', [px, 0.85, pz], { rot: [PI / 2, 0, 0] }); for (let k = 0; k < 4; k++) add('ball', 0.34, 0.3, 0.34, '#fffaf0', [px + Math.cos(k * PI / 2) * 0.42, 0.98, pz + Math.sin(k * PI / 2) * 0.42]); A.steam.push([px, 1.4, pz]); });
  }
  // two red lanterns stand at the far end
  for (const sg of [-1, 1]) { const x = A.x1 + 3.6, z = sg * 6; add('ball', 1.3, 1.1, 1.3, '#d3202c', [x, 1.35, z], { extra: { emissive: '#ff3a1a', emissiveIntensity: 0.7 }, rough: 0.5 }); for (const y of [0.25, 2.45]) add('cyl', 0.6, 0.3, 0.6, '#e9b949', [x, y, z], { metal: 0.6, rough: 0.3 }); }
}
