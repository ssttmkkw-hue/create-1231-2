// Playing cards laid flat in overlapping ribbons, the way card-domino builders do it: every card rests on the next
// one, and when the first is flipped the turn runs down the ribbon, each card rolling over onto its back.
//
// This is a model of that cascade, not a rigid-body simulation: a card has a place, a heading and the moment the turn
// reaches it (its distance along the ribbons from the trigger), and it rolls over about its own middle when that moment
// comes. Where it starts and what it knocks over at the far end are real dominoes.
const cache = {};

function texture(T, key, draw) {
  if (!cache[key]) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 160; draw(c.getContext('2d'), 256, 160);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; cache[key] = t;
  }
  return cache[key];
}
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };

function drawBack(g, w, h) {
  g.fillStyle = '#fbf8f0'; g.fillRect(0, 0, w, h);
  g.save(); rr(g, 12, 12, w - 24, h - 24, 10); g.clip();
  g.fillStyle = '#2456a6'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#7fa6e6'; g.lineWidth = 2.2;
  for (let i = -h; i < w + h; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.moveTo(i, h); g.lineTo(i + h, 0); g.stroke(); }
  g.restore();
  g.strokeStyle = '#f5e6b8'; g.lineWidth = 3; rr(g, 20, 20, w - 40, h - 40, 6); g.stroke();
  g.fillStyle = '#f5e6b8'; g.beginPath(); g.ellipse(w / 2, h / 2, 34, 24, 0, 0, 7); g.fill();
  g.fillStyle = '#2456a6'; g.beginPath(); g.ellipse(w / 2, h / 2, 24, 16, 0, 0, 7); g.fill();
}
// the face is near white, so the colour of each card shows through as its tint
function drawFace(g, w, h) {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(0,0,0,0.16)'; g.lineWidth = 5; rr(g, 4, 4, w - 8, h - 8, 12); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 2; rr(g, 12, 12, w - 24, h - 24, 8); g.stroke();
  const pip = (x, y, s) => { g.beginPath(); g.moveTo(x, y - s); g.lineTo(x + s * 0.72, y); g.lineTo(x, y + s); g.lineTo(x - s * 0.72, y); g.closePath(); g.fill(); };
  g.fillStyle = 'rgba(0,0,0,0.13)'; pip(30, 30, 11); pip(w - 30, h - 30, 11);
  g.fillStyle = 'rgba(0,0,0,0.07)'; pip(w / 2, h / 2, 26);
}

export function makeDeck(B, G, o = {}) {
  const T = G.THREE, cap = o.cap || 1500, L = o.len || 1.0, Wd = o.wid || 0.64, dur = o.dur || 0.3, y0 = o.y || 0.016;
  const gb = new T.PlaneGeometry(L, Wd), gf = new T.PlaneGeometry(L, Wd);
  gb.rotateX(-Math.PI / 2); gf.rotateX(Math.PI / 2);
  const mk = (geo, map) => {
    const m = new T.InstancedMesh(geo, new T.MeshStandardMaterial({ map, roughness: 0.5, metalness: 0 }), cap);
    m.count = 0; m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true; G.sceneGroup.add(m); return m;
  };
  const back = mk(gb, texture(T, 'back', drawBack)), face = mk(gf, texture(T, 'face', drawFace));
  const cards = [], calls = [], M = new T.Matrix4(), q = new T.Quaternion(), qy = new T.Quaternion(), qz = new T.Quaternion(), pos = new T.Vector3(), one = new T.Vector3(1, 1, 1), col = new T.Color();
  const Y = new T.Vector3(0, 1, 0), Z = new T.Vector3(0, 0, 1);
  const D = { cards, t0: -1, end: 0, lo: 0, snd: 0, done: false };
  const pose = (c, u) => {
    const e = u <= 0 ? 0 : u >= 1 ? 1 : u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u), th = c.tilt + e * (Math.PI - 2 * c.tilt);
    qy.setFromAxisAngle(Y, -c.h); qz.setFromAxisAngle(Z, th); q.copy(qy).multiply(qz);
    c.y = y0 + c.lift + L / 2 * Math.abs(Math.sin(th)); pos.set(c.x, c.y, c.z);
    M.compose(pos, q, one); back.setMatrixAt(c.i, M); face.setMatrixAt(c.i, M);
  };
  // one card at (x, z) whose turn travels along heading h and arrives at time t
  D.add = (x, z, h, t, color, tilt = 0.05, lift = 0) => {
    if (cards.length >= cap) return null;
    const c = { i: cards.length, x, z, h, t, tilt, lift, y: 0, st: 0 };
    cards.push(c); back.count = face.count = cards.length;
    col.set(color); face.setColorAt(c.i, col); col.set('#ffffff'); back.setColorAt(c.i, col);
    pose(c, 0); D.end = Math.max(D.end, t + dur);
    return c;
  };
  // a ribbon of cards along a path: poses are {x, z, h}; face(i, n) gives each card's colour
  D.ribbon = (poses, t, dt, faceOf, tilt) => { poses.forEach((p, i) => D.add(p.x, p.z, p.h, t + i * dt, faceOf(i, poses.length), tilt)); return t + poses.length * dt; };
  D.at = (t, fn) => calls.push([t, fn]);
  D.ready = () => {
    D.order = cards.slice().sort((a, b) => a.t - b.t);
    back.instanceMatrix.needsUpdate = face.instanceMatrix.needsUpdate = true;
    if (face.instanceColor) face.instanceColor.needsUpdate = true; if (back.instanceColor) back.instanceColor.needsUpdate = true;
  };
  D.start = () => {
    if (D.t0 >= 0) return; D.t0 = G.simT; G.mark('cards');
    for (const [t, fn] of calls) G.after(t, fn);
    G.after(D.end + 0.05, () => { D.done = true; });
  };
  B.onFrame(() => {
    if (D.t0 < 0 || !D.order || D.lo >= D.order.length) return;
    const now = G.simT - D.t0, ord = D.order; let started = 0, sx = 0, sz = 0, lead = null;
    for (let k = D.lo; k < ord.length; k++) {
      const c = ord[k]; if (c.t > now) break;
      const u = (now - c.t) / dur;
      if (c.st === 0) { c.st = 1; started++; sx += c.x; sz += c.z; }
      if (u >= 1) { if (c.st !== 2) { c.st = 2; pose(c, 1); } if (k === D.lo) D.lo++; }
      else { pose(c, u); if (u < 0.6) { G.trackAt(c.x, 0.3, c.z); lead = c; } }
    }
    back.instanceMatrix.needsUpdate = face.instanceMatrix.needsUpdate = true;
    G.lastAct = G.simT;
    if (started && now - D.snd > 0.03) { D.snd = now; G.audio.one('card', 0.2 + Math.min(0.25, started * 0.05), 0.85 + Math.random() * 0.5, sx / started, 0.3, sz / started); }
    if (lead && o.onLead) o.onLead(lead);
  });
  return D;
}
