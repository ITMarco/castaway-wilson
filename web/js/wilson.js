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

function rig(g) {
  const p = g.pose, d = g.dir, front = d === 0;
  const fx = g.x + p.dx, fy = g.y - p.lift;
  const hip = { x: fx, y: fy - p.hip };
  const lean = front ? 0 : p.lean;
  const up = front ? { x: 0, y: -1 } : { x: d * Math.sin(lean), y: -Math.cos(lean) };
  const fwd = front ? { x: 0, y: 0 } : { x: d * Math.cos(lean), y: Math.sin(lean) };
  const at = (o, v, k) => ({ x: o.x + v.x * k, y: o.y + v.y * k });
  const neck = at(hip, up, 9), sh = at(hip, up, 7.6), head = at(neck, up, 4.4);
  const limb = (o, ang, len, side) => { const sd = front ? side : d; return { o, e: { x: o.x + sd * Math.sin(ang) * len, y: o.y + Math.cos(ang) * len } }; };
  const legO = side => front ? { x: hip.x + side * 1.6, y: hip.y } : hip;
  const armO = side => front ? { x: sh.x + side * 3.2, y: sh.y } : sh;
  return {
    hip, neck, sh, head, up, fwd, front, d,
    legL: limb(legO(-1), p.legL + (front ? 0.06 : 0), 10, -1),
    legR: limb(legO(1), p.legR + (front ? 0.06 : 0), 10, 1),
    armL: limb(armO(-1), p.armL, 8, -1),
    armR: limb(armO(1), p.armR, 8, 1),
    nose: front ? { x: head.x, y: head.y + 1 } : { x: head.x + d * 4.6, y: head.y + 0.8 }
  };
}

/* -------------------------------------------------------- draw: Wilson */
function drawWilson(ctx, C) {
  const g = W.wilson, r = g.rig, p = g.pose, t = W.t;
  const leg = (l, col) => {
    line(ctx, l.o.x, l.o.y, l.e.x, l.e.y, 3, col);
    ell(ctx, l.e.x + (r.front ? 0 : r.d * 1.2), l.e.y - 0.3, 1.8, 1, C.skin);
  };
  const arm = (a, col) => {
    line(ctx, a.o.x, a.o.y, a.e.x, a.e.y, 1.8, C.skin);
    line(ctx, a.o.x, a.o.y, lerp(a.o.x, a.e.x, 0.38), lerp(a.o.y, a.e.y, 0.38), 2.8, col);
    ell(ctx, a.e.x, a.e.y, 1.2, 1.2, C.skin);
  };
  if (!r.front) { leg(r.legL, C.pantsDark); arm(r.armL, C.shirtShade); }
  else { leg(r.legL, C.pants); leg(r.legR, C.pants); }
  // torso + trousers
  const a = { x: r.hip.x + r.up.x * 1.5, y: r.hip.y + r.up.y * 1.5 }, b = { x: r.neck.x - r.up.x, y: r.neck.y - r.up.y };
  line(ctx, a.x, a.y, b.x, b.y, 6, C.shirt);
  ell(ctx, r.hip.x, r.hip.y, 3.2, 2.3, C.pants);
  // tie
  if (r.front) line(ctx, r.neck.x, r.neck.y + 0.5, r.neck.x + 0.3, r.neck.y + 6, 1.5, C.tie);
  else {
    const s = { x: r.neck.x + r.fwd.x * 2.1 - r.up.x * 0.5, y: r.neck.y + r.fwd.y * 2.1 - r.up.y * 0.5 };
    const swing = Math.sin(t * 3) * 0.4 + (g.anim === 'run' || g.anim === 'panic' ? -r.d * 1.5 : 0);
    line(ctx, s.x, s.y, s.x - r.up.x * 5 + r.fwd.x * 0.4 + swing, s.y - r.up.y * 5, 1.4, C.tie);
  }
  if (!r.front) { leg(r.legR, C.pants); arm(r.armR, C.shirt); }
  else { arm(r.armL, C.shirt); arm(r.armR, C.shirt); }
  // head
  ctx.save(); ctx.translate(r.head.x, r.head.y);
  if (!r.front) { ctx.scale(r.d, 1); ctx.rotate(p.lean * 0.5 - p.head); drawHeadSide(ctx, p, C); }
  else drawHeadFront(ctx, p, C);
  ctx.restore();
  if (p.eyes === 'dazed') for (let i = 0; i < 3; i++) {
    const ang = t * 4 + i * TAU / 3;
    star(ctx, r.head.x + Math.cos(ang) * 6.5, r.head.y - 6 + Math.sin(ang) * 1.8, 1.6, C.star);
  }
}
function eye(ctx, x, y, kind, C) {
  if (kind === 'closed') line(ctx, x - 0.9, y + 0.2, x + 0.9, y + 0.2, 0.6, C.ink);
  else if (kind === 'dazed') { line(ctx, x - 0.8, y - 0.8, x + 0.8, y + 0.8, 0.5, C.ink); line(ctx, x - 0.8, y + 0.8, x + 0.8, y - 0.8, 0.5, C.ink); }
  else if (kind === 'wide') ell(ctx, x, y, 0.9, 1.0, C.ink);
  else ell(ctx, x + 0.25, y, 0.55, 0.75, C.ink);
}
function mouth(ctx, x, y, kind, C) {
  if (kind === 'o') ell(ctx, x, y, 0.7, 0.8, C.ink);
  else if (kind === 'smile') { ctx.strokeStyle = C.ink; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.arc(x, y - 0.6, 1.1, 0.2, Math.PI - 0.2); ctx.stroke(); }
}
function drawHeadSide(ctx, p, C) {
  ell(ctx, 0, 0, 4.2, 4.4, C.skin);
  ell(ctx, -2.3, -3.0, 2.5, 1.5, C.hair);
  ell(ctx, -3.4, -0.4, 1.3, 2.3, C.hair);
  ell(ctx, -0.6, 0.4, 0.9, 1.3, C.skinDark);
  ell(ctx, 4.1, 0.7, 1.4, 1.1, C.skinDark);
  ell(ctx, 2.2, -0.6, 1.6, 1.6, C.lens);
  ctx.strokeStyle = C.ink; ctx.lineWidth = 0.55; ctx.beginPath(); ctx.arc(2.2, -0.6, 1.6, 0, TAU); ctx.stroke();
  line(ctx, 0.6, -0.6, -0.5, -0.1, 0.5, C.ink);
  eye(ctx, 2.2, -0.6, p.eyes, C);
  ell(ctx, 2.9, 2.0, 2.1, 0.95, C.hair);
  mouth(ctx, 2.5, 3.4, p.mouth, C);
}
function drawHeadFront(ctx, p, C) {
  ell(ctx, -4.3, 0.4, 0.9, 1.3, C.skinDark); ell(ctx, 4.3, 0.4, 0.9, 1.3, C.skinDark);
  ell(ctx, 0, 0, 4.4, 4.5, C.skin);
  ell(ctx, 0, -3.8, 2.6, 1.2, C.hair);
  for (const sx of [-1.9, 1.9]) {
    ell(ctx, sx, -0.6, 1.45, 1.45, C.lens);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 0.55; ctx.beginPath(); ctx.arc(sx, -0.6, 1.45, 0, TAU); ctx.stroke();
    eye(ctx, sx - 0.25, -0.6, p.eyes, C);
  }
  ell(ctx, 0, 0.9, 0.8, 0.9, C.skinDark);
  ell(ctx, -1.3, 2.2, 1.6, 0.85, C.hair); ell(ctx, 1.3, 2.2, 1.6, 0.85, C.hair);
  mouth(ctx, 0, 3.5, p.mouth, C);
}

