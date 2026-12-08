'use strict';
/* Castaway Wilson - Wilson: poses, rig and drawing */
/* ------------------------------------------------------- Wilson: poses */
const BASE = { hip: 10, lean: 0, legL: 0, legR: 0, armL: 0.12, armR: -0.08, head: 0, dx: 0, lift: 0, eyes: 'open', mouth: 'flat' };
const SIT = { hip: 3, legL: 1.5, legR: 1.42 };
const ANIMS = {
  idle: t => ({ armL: 0.14 + 0.04 * Math.sin(t * 2.1), armR: -0.1 + 0.04 * Math.sin(t * 2.1 + 1) }),
  walk: (t, g) => { const s = Math.sin(g.walkPhase); return { legL: s * 0.55, legR: -s * 0.55, armL: -s * 0.45, armR: s * 0.45, lift: Math.abs(Math.cos(g.walkPhase)) * 0.9, lean: 0.07 }; },
  run: (t, g) => { const s = Math.sin(g.walkPhase); return { legL: s * 0.85, legR: -s * 0.85, armL: 0.6 - s * 0.9, armR: 0.6 + s * 0.9, lift: Math.abs(Math.cos(g.walkPhase)) * 2, lean: 0.3, mouth: 'smile' }; },
  panic: (t, g) => { const s = Math.sin(g.walkPhase); return { legL: s * 0.9, legR: -s * 0.9, armL: 2.6 + 0.4 * Math.sin(t * 25), armR: 2.4 - 0.4 * Math.sin(t * 25), lift: Math.abs(Math.cos(g.walkPhase)) * 2.2, lean: 0.12, eyes: 'closed', mouth: 'o', head: 0.2 * Math.sin(t * 18) }; },
  sleep: t => Object.assign({}, SIT, { lean: -0.28, armL: 0.35, armR: 0.45, head: -0.4 + 0.05 * Math.sin(t * 1.4), eyes: 'closed', mouth: 'o' }),
  wake: t => Object.assign({}, SIT, { lean: -0.2, armL: 0.35, armR: 0.45, head: 0.05, eyes: t < 0.25 ? 'closed' : 'open' }),
  standUp: t => { const k = ease(clamp(t / 0.5, 0, 1)); return { hip: lerp(3, 10, k), legL: lerp(1.5, 0, k), legR: lerp(1.42, 0, k), lean: lerp(0.5, 0, k), armL: 0.6, armR: 0.6 }; },
  sitDown: t => { const k = ease(clamp(t / 0.5, 0, 1)); return { hip: lerp(10, 3, k), legL: lerp(0, 1.5, k), legR: lerp(0, 1.42, k), lean: lerp(0.3, -0.28, k), armL: 0.4, armR: 0.5, head: lerp(0, -0.4, k), eyes: k > 0.8 ? 'closed' : 'open' }; },
  lookUp: () => ({ head: 0.65, armL: 0.08, armR: -0.04, lean: -0.06 }),
  shake: t => { const j = Math.sin(t * 38); return { armL: 1.45 + 0.12 * j, armR: 1.38 + 0.12 * j, lean: 0.16, dx: 0.7 * j, head: 0.35, eyes: 'wide', mouth: 'o' }; },
  kick: t => t < 0.16 ? { legR: -0.7, armL: 0.5, armR: -0.5, lean: -0.05 } : { legR: 1.15, armL: -0.7, armR: 0.8, lean: -0.12, mouth: 'o' },
  hop: t => ({ lift: Math.abs(Math.sin(t * 9)) * 3.2, legR: 1.25, legL: -0.08, armL: 0.95, armR: 1.05, lean: 0.65, eyes: 'closed', mouth: 'o', dx: Math.sin(t * 3.2) * 4 }),
  sigh: () => ({ lean: 0.25, head: -0.3, armL: 0.05, armR: 0, mouth: 'o' }),
  dazed: t => ({ lean: 0.14 * Math.sin(t * 3.4), dx: 1.6 * Math.sin(t * 3.4), head: 0.15 * Math.sin(t * 3.4 + 1), armL: 0.45 + 0.1 * Math.sin(t * 3), armR: -0.35, eyes: 'dazed', mouth: 'o' }),
  pickUp: t => { const k = Math.sin(clamp(t / 0.5, 0, 1) * Math.PI); return { lean: 1.1 * k, hip: 10 - 3 * k, legL: 0.35 * k, legR: -0.2 * k, armR: 0.15 * k + 0.05, armL: 0.3 * k }; },
  cheer: t => ({ armL: 2.85, armR: 2.95, lift: Math.abs(Math.sin(t * 7)) * 2.2, head: 0.3, mouth: 'smile' }),
  windUp: t => { const k = ease(clamp(t / 0.4, 0, 1)); return { armL: lerp(0.2, 3.0, k), armR: lerp(0.2, 3.05, k), lean: -0.18 * k, lift: (0.8 + 0.3 * Math.sin(t * 5)) * k, head: 0.15, mouth: 'smile' }; },
  slam: () => ({ armL: 1.15, armR: 1.2, lean: 0.55, hip: 8, eyes: 'wide', mouth: 'o' }),
  ouch: t => { const j = Math.sin(t * 30); return { armL: 0.9 + 0.5 * j, armR: 0.9 - 0.5 * j, lift: Math.abs(Math.sin(t * 8)) * 1.5, eyes: 'closed', mouth: 'o', lean: 0.05 }; },
  rubNose: t => ({ armR: 2.2 + 0.15 * Math.sin(t * 14), armL: 0.2, lean: 0.05, head: -0.1, eyes: 'closed', mouth: 'flat' }),
  startle: t => ({ lift: t < 0.2 ? t * 15 : 3 * Math.max(0, 1 - (t - 0.2) * 3), armL: 1.9, armR: 2.0, lean: -0.25, eyes: 'wide', mouth: 'o', head: 0.25 }),
  peek: t => ({ lean: 0.75, hip: 8.5, head: -0.25, armL: 0.5, armR: 0.4, eyes: 'open' }),
  dig: t => { const s = Math.sin(t * 13); return { hip: 6.5, legL: 0.55, legR: -0.45, lean: 1.0, armL: 0.5 + 0.55 * s, armR: 0.5 - 0.55 * s, head: -0.2, mouth: 'smile' }; },
  stare: t => ({ eyes: (t > 1.1 && t < 1.24) ? 'closed' : 'open', armL: 0.12, armR: 0.12 }),
  shrug: t => { const k = Math.sin(clamp(t / 1.2, 0, 1) * Math.PI); return { armL: 0.12 + 1.0 * k, armR: 0.12 + 1.0 * k, lift: 0.6 * k, head: 0.12 * k }; },
  nod: t => ({ head: -0.25 * Math.abs(Math.sin(t * 5)), armL: 0.12, armR: 0.1, mouth: 'flat' })
};

function setAnim(g, name, hard) {
  if (hard) { g.from = null; g.blend = 1; }
  else if (name !== g.anim && g.pose) { g.from = Object.assign({}, g.pose); g.blend = 0; }
  g.anim = name; g.at = 0;
}

function updateWilson(dt) {
  const g = W.wilson;
  g.at += dt; g.blend = Math.min(1, g.blend + dt / 0.16);
  const p = Object.assign({}, BASE, (ANIMS[g.anim] || ANIMS.idle)(g.at, g));
  if (g.from && g.blend < 1) {
    const k = ease(g.blend);
    for (const key in p) if (typeof p[key] === 'number' && typeof g.from[key] === 'number') p[key] = lerp(g.from[key], p[key], k);
  }
  g.pose = p; g.rig = rig(g);
}

// Joint positions in world units. All lengths scale with WILSON_SCALE around his feet.
function rig(g) {
  const p = g.pose, d = g.dir, front = d === 0, S = WILSON_SCALE;
  const fx = g.x + p.dx * S, fy = g.y - p.lift * S;
  const hip = { x: fx, y: fy - p.hip * S };
  const lean = front ? 0 : p.lean;
  const up = front ? { x: 0, y: -1 } : { x: d * Math.sin(lean), y: -Math.cos(lean) };
  const fwd = front ? { x: 0, y: 0 } : { x: d * Math.cos(lean), y: Math.sin(lean) };
  const at = (o, v, k) => ({ x: o.x + v.x * k * S, y: o.y + v.y * k * S });
  const neck = at(hip, up, 9), sh = at(hip, up, 7.6), head = at(neck, up, 4.4);
  const limb = (o, ang, len, side) => { const sd = front ? side : d; return { o, e: { x: o.x + sd * Math.sin(ang) * len * S, y: o.y + Math.cos(ang) * len * S } }; };
  const legO = side => front ? { x: hip.x + side * 1.6 * S, y: hip.y } : hip;
  const armO = side => front ? { x: sh.x + side * 3.2 * S, y: sh.y } : sh;
  const r = {
    hip, neck, sh, head, up, fwd, front, d, S,
    legL: limb(legO(-1), p.legL + (front ? 0.06 : 0), 10, -1),
    legR: limb(legO(1), p.legR + (front ? 0.06 : 0), 10, 1),
    armL: limb(armO(-1), p.armL, 8, -1),
    armR: limb(armO(1), p.armR, 8, 1),
    nose: front ? { x: head.x, y: head.y + 1 * S } : { x: head.x + d * 4.6 * S, y: head.y + 0.8 * S }
  };
  if (sheetWilson()) sheetRig(r, p);
  return r;
}

/* -------------------------------------------------------- draw: Wilson */
// Wilson is a cut-out puppet: head, torso, legs and arms cut from Marco's character sheet
// (tools/ArtTool, art/art.json) and pinned to the skeleton by their anchor points.
const CHAR_NIGHT = 0.66;   // how much darker the sheet art is drawn at night
function sheetWilson() { return CHAR && CHAR.head.img && CHAR.head.img.complete && CHAR.head.img.naturalWidth > 0; }

// Head placement: the neck anchor sits on the rig's neck; side views mirror and tilt it.
function headXf(r, p) {
  const o = { x: r.neck.x - r.up.x * 1.4 * r.S, y: r.neck.y - r.up.y * 1.4 * r.S };
  return { o, mx: r.front ? 1 : r.d, rot: r.front ? -p.head * 0.25 : p.lean * 0.5 - p.head };
}
function headPoint(r, p, name) {
  const h = CHAR.head, x = headXf(r, p), u = CHAR.u, a = h[name];
  const lx = (a[0] - h.neck[0]) * u, ly = (a[1] - h.neck[1]) * u, c = Math.cos(x.rot), s = Math.sin(x.rot);
  return { x: x.o.x + x.mx * (lx * c - ly * s), y: x.o.y + lx * s + ly * c };
}
// Two-bone arms: the rig's arm says where the hand goes, the elbow bends to reach it.
function sheetArm(r, a, side) {
  const u = CHAR.u, ua = CHAR.upperArm, fa = CHAR.forearm;
  const L1 = Math.hypot(ua.elbow[0] - ua.shoulder[0], ua.elbow[1] - ua.shoulder[1]) * u;
  const L2 = Math.hypot(fa.hand[0] - fa.elbow[0], fa.hand[1] - fa.elbow[1]) * u;
  const o = r.front ? { x: r.sh.x + side * 2.6 * r.S, y: r.sh.y + 0.6 * r.S } : { x: r.sh.x, y: r.sh.y + 0.4 * r.S };
  let vx = a.e.x - a.o.x, vy = a.e.y - a.o.y; const len = Math.hypot(vx, vy) || 1; vx /= len; vy /= len;
  const D = (L1 + L2) * 0.94, k = (L1 * L1 - L2 * L2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, L1 * L1 - k * k));
  const bend = r.front ? -side : r.d;
  a.o = o;
  a.elbow = { x: o.x + vx * k - vy * h * bend, y: o.y + vy * k + vx * h * bend };
  a.e = { x: o.x + vx * D, y: o.y + vy * D };
}
function sheetRig(r, p) {
  sheetArm(r, r.armL, -1); sheetArm(r, r.armR, 1);
  r.head = headPoint(r, p, 'center');
  r.nose = headPoint(r, p, 'nose');
}

// Draw one sprite so that its anchor a lands on P and anchor b points at Q.
function sheetPart(ctx, part, a, b, P, Q, mirror, squash) {
  const mx = mirror ? -1 : 1, A = part[a], B = part[b];
  const ang = Math.atan2(Q.y - P.y, Q.x - P.x) - Math.atan2(B[1] - A[1], (B[0] - A[0]) * mx);
  ctx.save(); ctx.translate(P.x, P.y); ctx.rotate(ang); ctx.scale(CHAR.u * mx * (squash || 1), CHAR.u);
  ctx.drawImage(part.img, -A[0], -A[1]); ctx.restore();
}

// Colours picked from the head sprite, for patches that cover the eyes or the grin.
const charCols = {};
function charColour(key, dx, dy, k, part = 'head') {
  if (charCols[key]) return charCols[key];
  const h = CHAR[part], c = document.createElement('canvas'); c.width = h.w; c.height = h.h;
  const x = c.getContext('2d'); x.drawImage(h.img, 0, 0);
  const d = x.getImageData(Math.round(dx - 2), Math.round(dy - 2), 5, 5).data;
  let rr = 0, gg = 0, bb = 0; for (let i = 0; i < 100; i += 4) { rr += d[i]; gg += d[i + 1]; bb += d[i + 2]; }
  return (charCols[key] = `rgb(${rr / 25 * k | 0},${gg / 25 * k | 0},${bb / 25 * k | 0})`);
}

// Faces drawn over the sheet's grinning head, in head-sprite pixels.
function sheetFace(ctx, p, t) {
  const h = CHAR.head, ink = '#2a1608';
  let eyes = p.eyes;
  if (eyes === 'open' && (t % 4.3) < 0.13) eyes = 'closed';   // he blinks
  const eye = (pt, r) => {
    if (eyes === 'closed') {
      ell(ctx, pt[0], pt[1], r + 3, r + 2, charColour('lid', h.eyeL[0] + 2, h.eyeL[1] + 15, 0.88));
      curve(ctx, 2.6, ink, c => c.arc(pt[0], pt[1] - r * 0.4, r + 1, 0.35, Math.PI - 0.35));
    } else if (eyes === 'dazed') {
      ell(ctx, pt[0], pt[1], r + 1, r + 1, '#fbf6ea');
      line(ctx, pt[0] - r * 0.7, pt[1] - r * 0.7, pt[0] + r * 0.7, pt[1] + r * 0.7, 2.6, ink);
      line(ctx, pt[0] - r * 0.7, pt[1] + r * 0.7, pt[0] + r * 0.7, pt[1] - r * 0.7, 2.6, ink);
    }
  };
  eye(h.eyeL, 9); eye(h.eyeR, 8);
  if (p.mouth === 'o') {
    const m = h.mouth;
    ell(ctx, m[0] - 9, m[1] + 1, 25, 9, charColour('beard', m[0] - 4, m[1] + 20, 1));
    ell(ctx, m[0] - 2, m[1] + 3, 10, 12, ink);
    ell(ctx, m[0] - 2, m[1] + 5, 7.5, 9, '#5a1d14');
    ell(ctx, m[0] - 2, m[1] + 10, 5, 3.5, '#b2463a');
  }
}

function drawWilson(ctx, C) {
  if (!sheetWilson()) return;  // the sheet's images are still loading
  const g = W.wilson, r = g.rig, p = g.pose, t = W.t, d = r.d;
  const night = W.time === 'night', base = night ? `brightness(${CHAR_NIGHT}) saturate(0.8)` : 'none';
  const far = night ? `brightness(${(CHAR_NIGHT * 0.8).toFixed(2)}) saturate(0.8)` : 'brightness(0.8)';
  ctx.save(); ctx.filter = base;
  const shade = (dark, fn) => { ctx.filter = dark ? far : base; fn(); ctx.filter = base; };
  const leg = (l, sprite, mirror, dark) => shade(dark, () => sheetPart(ctx, sprite, 'hip', 'foot', l.o, l.e, mirror));
  const arm = (a, mirror, dark) => shade(dark, () => {
    // The sheet has no clean upper arm (it hides behind his hip), so it is painted to match the forearm.
    const skin = charColour('arm', CHAR.forearm.elbow[0] + 4, CHAR.forearm.elbow[1] - 40, 1, 'forearm');
    const ink = [INK_W, INK_COL]; INK_W = Math.min(INK_W, 0.25); INK_COL = '#2a1608';
    inked(ctx, () => {
      line(ctx, a.o.x, a.o.y, a.elbow.x, a.elbow.y, 2.0, skin);
      if (INK) return;
      const dx = a.elbow.x - a.o.x, dy = a.elbow.y - a.o.y, l = Math.hypot(dx, dy) || 1, nx = -dy / l * 0.45, ny = dx / l * 0.45;
      ctx.globalAlpha = 0.35; line(ctx, a.o.x + nx, a.o.y + ny, a.elbow.x + nx, a.elbow.y + ny, 0.9, '#8a3a12');
      ctx.globalAlpha = 0.3; line(ctx, a.o.x - nx, a.o.y - ny, a.elbow.x - nx, a.elbow.y - ny, 0.6, '#ffd0a0'); ctx.globalAlpha = 1;
    });
    [INK_W, INK_COL] = ink;
    sheetPart(ctx, CHAR.forearm, 'elbow', 'hand', a.elbow, a.e, mirror);
  });
  const torso = () => sheetPart(ctx, CHAR.torso, 'hip', 'neck', r.hip, r.neck, false, r.front ? 1 : 0.74);
  const head = () => {
    const x = headXf(r, p);
    ctx.save(); ctx.translate(x.o.x, x.o.y); ctx.scale(x.mx, 1); ctx.rotate(x.rot); ctx.scale(CHAR.u, CHAR.u);
    ctx.translate(-CHAR.head.neck[0], -CHAR.head.neck[1]);
    ctx.drawImage(CHAR.head.img, 0, 0);
    sheetFace(ctx, p, t);
    ctx.restore();
  };
  if (r.front) {
    leg(r.legL, CHAR.legL, false); leg(r.legR, CHAR.leg, false);
    torso(); arm(r.armL, true); arm(r.armR, false); head();
  } else {
    const m = d < 0;
    arm(r.armL, m, true); leg(r.legL, CHAR.leg, m, true); leg(r.legR, CHAR.leg, m);
    torso(); head(); arm(r.armR, m);
  }
  ctx.restore();
  if (p.eyes === 'dazed') for (let i = 0; i < 3; i++) {
    const ang = t * 4 + i * TAU / 3, S = r.S;
    inked(ctx, () => star(ctx, r.head.x + Math.cos(ang) * 6.5 * S, r.head.y - 7 * S + Math.sin(ang) * 1.8 * S, 1.6 * S, C.star));
  }
}
