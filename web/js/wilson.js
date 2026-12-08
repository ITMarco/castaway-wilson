'use strict';
/* Castaway Wilson - Wilson: poses, rig and drawing */
/* ------------------------------------------------------- Wilson: poses */
const BASE = { hip: 10, lean: 0, legL: 0, legR: 0, armL: 0.12, armR: -0.08, head: 0, dx: 0, lift: 0, eyes: 'open', mouth: 'flat' };
const SIT = { hip: 3, legL: 1.5, legR: 1.42 };
const EAT_BITE = 0.9;   // seconds per mouthful (see eat and updateWilson)
const ANIMS = {
  idle: t => ({ armL: 0.14 + 0.04 * Math.sin(t * 2.1), armR: -0.1 + 0.04 * Math.sin(t * 2.1 + 1) }),
  walk: (t, g) => { const s = Math.sin(g.walkPhase); return { legL: s * 0.55, legR: -s * 0.55, armL: -s * 0.45, armR: s * 0.45, lift: Math.abs(Math.cos(g.walkPhase)) * 0.9, lean: 0.07 }; },
  run: (t, g) => { const s = Math.sin(g.walkPhase); return { legL: s * 0.85, legR: -s * 0.85, armL: 0.6 - s * 0.9, armR: 0.6 + s * 0.9, lift: Math.abs(Math.cos(g.walkPhase)) * 2, lean: 0.3, mouth: 'smile' }; },
  panic: (t, g) => { const s = Math.sin(g.walkPhase); return { legL: s * 0.9, legR: -s * 0.9, armL: 2.3 + 0.3 * Math.sin(t * 25), armR: 2.2 - 0.3 * Math.sin(t * 25), lift: Math.abs(Math.cos(g.walkPhase)) * 2.2, lean: 0.12, eyes: 'closed', mouth: 'o', head: 0.2 * Math.sin(t * 18) }; },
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
  cheer: t => ({ armL: 2.05, armR: 2.2, lift: Math.abs(Math.sin(t * 7)) * 2.2, head: 0.3, mouth: 'smile' }),
  windUp: t => { const k = ease(clamp(t / 0.4, 0, 1)); return { armL: lerp(0.2, 2.6, k), armR: lerp(0.2, 2.65, k), lean: -0.18 * k, lift: (0.8 + 0.3 * Math.sin(t * 5)) * k, head: 0.15, mouth: 'smile' }; },
  slam: () => ({ armL: 1.15, armR: 1.2, lean: 0.55, hip: 8, eyes: 'wide', mouth: 'o' }),
  ouch: t => { const j = Math.sin(t * 30); return { armL: 0.9 + 0.5 * j, armR: 0.9 - 0.5 * j, lift: Math.abs(Math.sin(t * 8)) * 1.5, eyes: 'closed', mouth: 'o', lean: 0.05 }; },
  rubNose: t => ({ armR: 2.2 + 0.15 * Math.sin(t * 14), armL: 0.2, lean: 0.05, head: -0.1, eyes: 'closed', mouth: 'flat' }),
  startle: t => ({ lift: t < 0.2 ? t * 15 : 3 * Math.max(0, 1 - (t - 0.2) * 3), armL: 1.9, armR: 2.0, lean: -0.25, eyes: 'wide', mouth: 'o', head: 0.25 }),
  peek: t => ({ lean: 0.75, hip: 8.5, head: -0.25, armL: 0.5, armR: 0.4, eyes: 'open' }),
  dig: t => { const s = Math.sin(t * 13); return { hip: 6.5, legL: 0.55, legR: -0.45, lean: 1.0, armL: 0.5 + 0.55 * s, armR: 0.5 - 0.55 * s, head: -0.2, mouth: 'smile' }; },
  stare: t => ({ eyes: (t > 1.1 && t < 1.24) ? 'closed' : 'open', armL: 0.12, armR: 0.12 }),
  shrug: t => { const k = Math.sin(clamp(t / 1.2, 0, 1) * Math.PI); return { armL: 0.12 + 1.0 * k, armR: 0.12 + 1.0 * k, lift: 0.6 * k, head: 0.12 * k }; },
  nod: t => ({ head: -0.25 * Math.abs(Math.sin(t * 5)), armL: 0.12, armR: 0.1, mouth: 'flat' }),
  // sitting and sobbing (tears come from world.js), and sitting happily rocking
  cry: t => Object.assign({}, SIT, { lean: 0.22 + 0.05 * Math.sin(t * 9), armL: 1.6, armR: 1.7 + 0.08 * Math.sin(t * 9), head: -0.35 + 0.06 * Math.sin(t * 9), eyes: 'closed', mouth: 'o' }),
  happy: t => Object.assign({}, SIT, { lean: -0.1 + 0.08 * Math.sin(t * 2.4), armL: 0.5, armR: 0.6, head: 0.15 + 0.05 * Math.sin(t * 2.4), mouth: 'smile' }),
  // everyday life
  wave: t => ({ armR: 2.45 + 0.25 * Math.sin(t * 12), armL: 0.15, lift: Math.abs(Math.sin(t * 6)) * 1.2, head: 0.2, mouth: 'smile' }),
  cast: t => t < 0.35 ? { armL: 2.4, armR: 2.6, lean: -0.15, mouth: 'flat' } : { armL: 1.0, armR: 1.15, lean: 0.18, mouth: 'smile' },
  fish: t => ({ armL: 0.95, armR: 1.05 + 0.03 * Math.sin(t * 2), lean: -0.04, head: 0.05 }),
  reel: t => { const j = Math.sin(t * 22); return { armL: 1.3 + 0.25 * j, armR: 1.5 - 0.25 * j, lean: -0.3, dx: -0.8 * j, eyes: 'wide', mouth: 'o' }; },
  read: t => Object.assign({}, SIT, { lean: 0.12, armL: 1.05, armR: 1.15, head: -0.35 + 0.03 * Math.sin(t * 0.9), eyes: (t % 6 > 5.85) ? 'closed' : 'open' }),
  // a bite every EAT_BITE seconds: the food up to his open mouth, a chomp, then chewing with it lowered
  eat: t => { const c = (t % EAT_BITE) / EAT_BITE, up = c < 0.3 ? ease(c / 0.3) : c < 0.5 ? 1 : 1 - ease((c - 0.5) / 0.5) * 0.75;
    return Object.assign({}, SIT, { lean: 0.08, armL: 0.5, armR: 1.1, reachR: 'mouth', awayR: 1 - up, head: 0.1 - 0.08 * up, mouth: c > 0.18 && c < 0.42 ? 'o' : c >= 0.5 ? (Math.sin(t * 16) > 0 ? 'flat' : 'smile') : 'flat', eyes: c > 0.3 && c < 0.5 ? 'closed' : 'open' }); },
  sitIdle: t => Object.assign({}, SIT, { lean: -0.1, armL: 0.35, armR: 0.45, head: 0.05 * Math.sin(t * 0.7) }),
  stretch: t => { const k = Math.sin(clamp(t / 1.6, 0, 1) * Math.PI); return { armL: 0.2 + 2.3 * k, armR: 0.2 + 2.4 * k, lean: -0.2 * k, lift: 0.8 * k, eyes: k > 0.5 ? 'closed' : 'open', mouth: 'o' }; },
  jumpingJack: t => { const k = Math.abs(Math.sin(t * 6)); return { armL: 0.2 + 2.2 * k, armR: 0.2 + 2.25 * k, legL: -0.35 * k, legR: 0.35 * k, lift: 2.2 * k, mouth: 'o' }; },
  // the feast
  growl: t => ({ armL: 1.05, armR: 1.15, lean: 0.25, hip: 9.5, head: -0.2, eyes: 'closed', mouth: 'o', dx: 0.25 * Math.sin(t * 40) }),
  growlSit: t => Object.assign({}, SIT, { armL: 1.05, armR: 1.15, lean: 0.2, head: -0.3, eyes: 'closed', mouth: 'o', dx: 0.25 * Math.sin(t * 40) }),
  sneak: (t, g) => { const s = Math.sin(g.walkPhase); return { legL: s * 0.5, legR: -s * 0.5, hip: 8, lean: 0.55, armL: 1.25, armR: 1.4 + 0.1 * s, head: -0.15, mouth: 'flat' }; },
  pounce: t => { const k = Math.sin(clamp(t / 0.6, 0, 1) * Math.PI); return { lift: 4 * k, lean: 0.9 * k, armL: 1.5 + 0.7 * k, armR: 1.6 + 0.7 * k, legL: -0.6 * k, legR: 0.8 * k, eyes: 'wide', mouth: 'o' }; },
  cutlery: t => { const k = ease(clamp(t / 0.6, 0, 1)); return { armL: lerp(0.2, 1.75, k), armR: lerp(0.2, 1.5, k) + 0.04 * Math.sin(t * 3), lean: 0.05, head: 0.1, mouth: 'smile' }; },
  cutlerySit: t => { const k = ease(clamp(t / 2.5, 0, 1)); return Object.assign({}, SIT, { lean: -0.2, armL: lerp(0.35, 1.75, k), armR: lerp(0.45, 1.5, k), head: 0.1 * k, eyes: 'open', mouth: k > 0.9 ? 'smile' : 'flat' }); },
  lounge: t => Object.assign({}, SIT, { lean: -0.35, armL: 0.25, armR: 0.5, head: -0.05 + 0.04 * Math.sin(t * 0.8), mouth: 'smile', eyes: (t % 5 > 4.8) ? 'closed' : 'open' }),
  waddle: (t, g) => { const s = Math.sin(g.walkPhase); return { legL: s * 0.35, legR: -s * 0.35, armL: 0.55 - s * 0.15, armR: 0.5 + s * 0.15, lift: Math.abs(Math.cos(g.walkPhase)) * 0.4, lean: -0.12 + s * 0.1, dx: s * 0.9 }; },
  wiggle: t => Object.assign({}, SIT, { dx: Math.sin(t * 9) * 0.9, lean: 0.12 * Math.sin(t * 9), armL: 0.7, armR: 0.7, mouth: 'flat' }),
  triumph: t => Object.assign({}, SIT, { armR: 2.65 + 0.06 * Math.sin(t * 4), armL: 0.5, lean: -0.1, head: 0.25, mouth: 'smile' }),
  // blowing up the dinghy through its tube: cheeks puffed out, then a gasp for breath
  blow: t => { const s = Math.sin(t * 2.6); return { armL: 1.0, armR: 1.4, reachR: 'mouth', awayR: 0.05, lean: 0.12 - 0.05 * s, head: 0.05, lift: Math.max(0, s) * 0.3, mouth: s > -0.4 ? 'puff' : 'o', eyes: s > -0.4 ? 'closed' : 'wide' }; },
  // dragging something behind him on a rope: bent forward, one arm straining back
  tow: (t, g) => { const s = Math.sin(g.walkPhase); return { legL: s * 0.5, legR: -s * 0.5, armL: 0.5 - s * 0.3, armR: -1.05 + s * 0.08, lift: Math.abs(Math.cos(g.walkPhase)) * 0.5, lean: 0.38, head: 0.1, mouth: 'flat' }; },
  pant: t => ({ lean: 0.75, hip: 8.5, legL: 0.3, legR: -0.2, armL: 0.95, armR: 1.05, head: 0.35 + 0.08 * Math.sin(t * 9), lift: 0.3 * Math.abs(Math.sin(t * 9)), mouth: 'o', eyes: (t % 1.4) < 0.7 ? 'closed' : 'open' }),
  flop: t => Object.assign({}, SIT, { lean: -0.6, armL: 0.05, armR: 0.15, head: -0.25 + 0.08 * Math.sin(t * 7), eyes: 'dazed', mouth: 'o' }),
  paddle: t => { const s = Math.sin(t * 5); return Object.assign({}, SIT, { lean: 0.25, armL: 1.4 + 0.7 * s, armR: 1.4 - 0.7 * s, head: 0.1, mouth: 'smile' }); },
  eek: t => Object.assign({}, SIT, { armL: 2.25 + 0.2 * Math.sin(t * 25), armR: 2.35 - 0.2 * Math.sin(t * 25), lean: -0.2, head: 0.3, dx: 0.4 * Math.sin(t * 30), eyes: 'wide', mouth: 'o' }),
  swim: t => { const s = Math.sin(t * 5); return { armL: 1.6 + 1.4 * s, armR: 1.6 - 1.4 * s, lean: 0.3, head: 0.2, legL: 0.4 * s, legR: -0.4 * s, mouth: Math.sin(t * 2.5) > 0 ? 'o' : 'flat' }; }
};

function setAnim(g, name, hard) {
  if (hard) { g.from = null; g.blend = 1; }
  else if (name !== g.anim && g.pose) { g.from = Object.assign({}, g.pose); g.blend = 0; }
  g.anim = name; g.at = 0; g.biteN = -1;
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
  // each time the food reaches his mouth a bite comes out of whatever he holds
  if (g.anim === 'eat') {
    const n = Math.floor((g.at - EAT_BITE * 0.4) / EAT_BITE);
    if (n >= 0 && n !== g.biteN) {
      g.biteN = n;
      for (const k in W.props) { const q = W.props[k]; if (q.state === 'held' && EDIBLE.includes(q.kind)) q.bites = Math.min(5, (q.bites || 0) + 1); }
    }
  } else g.biteN = -1;
}
const EDIBLE = ['fish', 'bird', 'sandwich'];

// Joint positions in world units. All lengths scale with WILSON_SCALE around his feet.
// Wilson is drawn in profile only, so a pose that faces the viewer keeps the way he last faced.
function rig(g) {
  if (g.dir) g.face = g.dir;
  const p = g.pose, d = g.dir || g.face || -1, front = false, S = WILSON_SCALE;
  // in the sea he is lower by however far he has waded in, or right under
  const fx = g.x + p.dx * S, fy = g.y - p.lift * S + (g.depth || 0) + (g.under || 0) * 34;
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
  if (sheetWilson()) sheetRig(r, p, g.fat || 0);
  // his stomach: further forward the more he has eaten
  const fat = g.fat || 0, bh = 4.6 + fat * 0.6;
  r.belly = { x: r.hip.x + up.x * bh * S + fwd.x * (1.4 + fat * 3.6) * S, y: r.hip.y + up.y * bh * S + fwd.y * (1.4 + fat * 3.6) * S };
  return r;
}

/* -------------------------------------------------------- draw: Wilson */
// Wilson is a cut-out puppet: head, shirt and shorts, arms, legs and feet cut from Marco's walking
// castaway (tools/ArtTool, art/art.json) and pinned to the skeleton by their anchor points.
// The parts face left; facing right mirrors them.
const CHAR_NIGHT = 0.66;   // how much darker the cut-out art is drawn at night
function sheetWilson() { return CHAR && CHAR.head.img && CHAR.head.img.complete && CHAR.head.img.naturalWidth > 0; }
const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);

// A part placed so that its anchor a lands on P and anchor b points at Q (or turned by rot).
function partXf(part, a, P, mirror, b, Q, rot, sx = 1, sy = 1) {
  const mx = mirror ? -sx : sx, A = part[a];
  let ang = rot || 0;
  if (b) { const B = part[b]; ang = Math.atan2(Q.y - P.y, Q.x - P.x) - Math.atan2((B[1] - A[1]) * sy, (B[0] - A[0]) * mx); }
  return { part, A, P, ang, mx, my: sy };
}
function xfPoint(xf, name) {
  const v = Array.isArray(name) ? name : xf.part[name], u = CHAR.u;
  const lx = (v[0] - xf.A[0]) * u * xf.mx, ly = (v[1] - xf.A[1]) * u * (xf.my || 1), c = Math.cos(xf.ang), s = Math.sin(xf.ang);
  return { x: xf.P.x + lx * c - ly * s, y: xf.P.y + lx * s + ly * c };
}
function drawXf(ctx, xf, extra, img) {
  ctx.save(); ctx.translate(xf.P.x, xf.P.y); ctx.rotate(xf.ang); ctx.scale(CHAR.u * xf.mx, CHAR.u * (xf.my || 1));
  ctx.translate(-xf.A[0], -xf.A[1]);
  ctx.drawImage(img || xf.part.img, 0, 0);
  if (extra) extra();
  ctx.restore();
}

// The art's shirt has the near sleeve baked in, sticking out behind his back where the walking
// arm swung from. Cut it off the torso and hang it on the arm instead, so the arm turns at a real
// shoulder inside the torso and can reach forwards without leaving a stump behind him.
const SHOULDER_PIVOT = [80, 40], SLEEVE_CUT = [95, 96], ARM_STRETCH = 1.3;   // body-sprite pixels
let ARMCUT = null;
function armCut() {
  if (ARMCUT) return ARMCUT;
  const b = CHAR.body, mk = () => { const c = document.createElement('canvas'); c.width = b.w; c.height = b.h; return c; };
  const torso = mk(), tx = torso.getContext('2d');
  tx.drawImage(b.img, 0, 0);
  tx.globalCompositeOperation = 'destination-out'; tx.fillRect(SLEEVE_CUT[0], 0, b.w, SLEEVE_CUT[1]);
  // ink the new edge of his back, on the shirt only
  tx.globalCompositeOperation = 'source-atop'; tx.strokeStyle = '#1a0e08'; tx.lineWidth = 3.5;
  tx.beginPath(); tx.moveTo(SLEEVE_CUT[0] - 1, 0); tx.lineTo(SLEEVE_CUT[0] - 1, SLEEVE_CUT[1]); tx.stroke();
  const sleeve = mk(), sx = sleeve.getContext('2d');
  sx.drawImage(b.img, 0, 0);
  sx.globalCompositeOperation = 'destination-in'; sx.fillRect(SLEEVE_CUT[0] - 2, 0, b.w, SLEEVE_CUT[1]);
  return (ARMCUT = { torso: Object.assign({}, b, { img: torso }), sleeve: { w: b.w, h: b.h, img: sleeve, pivot: SHOULDER_PIVOT } });
}

// Skeleton -> part placements. Also moves the rig's neck, head and nose to where the art puts them.
function sheetRig(r, p, fat = 0) {
  const C = CHAR, u = C.u, mirror = r.d > 0, cut = armCut();
  // a fat Wilson is a wider one
  const body = partXf(cut.torso, 'hip', r.hip, mirror, 'neck', r.neck, null, 1 + fat * 0.5);
  // The art's body is longer than the old rig's: the neck is wherever the art's collar is.
  body.ang = Math.atan2(r.up.y, r.up.x) - Math.atan2(C.body.neck[1] - C.body.hip[1], (C.body.neck[0] - C.body.hip[0]) * body.mx);
  const neck = xfPoint(body, 'neck'), sh = xfPoint(body, SHOULDER_PIVOT);
  const tilt = -r.d * p.head * 0.8 + body.ang * 0.4;
  const head = partXf(C.head, 'neck', neck, mirror, null, null, body.ang * 0.6 + tilt);
  r.neck = neck; r.sh = sh;
  r.head = xfPoint(head, [C.head.w * 0.5, C.head.h * 0.42]);
  r.nose = xfPoint(head, 'nose');
  r.mouth = xfPoint(head, 'mouth');
  // Legs: thigh and shin to the ankle, then a foot that stays flat until the leg swings far.
  const Lha = dist(C.leg.hip, C.leg.ankle) * u;
  const leg = l => {
    const dx = l.e.x - l.o.x, dy = l.e.y - l.o.y, len = Math.hypot(dx, dy) || 1;
    const ankle = { x: l.o.x + dx / len * Lha, y: l.o.y + dy / len * Lha };
    const a = Math.atan2(dx * r.d, dy), k = clamp((Math.abs(a) - 0.5) / 0.8, 0, 1);
    return { leg: partXf(C.leg, 'hip', l.o, mirror, 'ankle', ankle), foot: partXf(C.foot, 'ankle', ankle, mirror, null, null, -r.d * a * k * k) };
  };
  // Arms: the rig's arm says where the hand goes; the elbow bends to reach it. The upper arm and
  // its sleeve turn together about the shoulder pivot: at rest they hang where the art drew them.
  const Sb = C.body.shoulder, ua = C.upperArm;
  // (the art's arms are short next to his big cartoon head: drawn ARM_STRETCH longer he can wave
  // clear of his face)
  const elbowRest = [Sb[0] + ua.elbow[0] - ua.shoulder[0], Sb[1] + (ua.elbow[1] - ua.shoulder[1]) * ARM_STRETCH];
  const L1 = dist(SHOULDER_PIVOT, elbowRest) * u, L2 = dist(C.forearm.elbow, C.forearm.hand) * u * ARM_STRETCH;
  const restW = xfPoint(body, elbowRest), tipW = xfPoint(body, Sb);
  const restAng = Math.atan2(restW.y - sh.y, restW.x - sh.x);
  // "reachR": "mouth" puts his hand to his mouth; "awayR" (0..1) lowers it back towards the arm's angle.
  const reach = (a, to, away) => {
    let tx = a.e.x - a.o.x, ty = a.e.y - a.o.y; const tl = Math.hypot(tx, ty) || 1;
    let T = { x: sh.x + tx / tl * (L1 + L2), y: sh.y + ty / tl * (L1 + L2) };
    if (to === 'mouth') { const m = { x: r.mouth.x + r.d * 1.4 * WILSON_SCALE, y: r.mouth.y + 0.5 }; T = { x: lerp(m.x, T.x, away || 0), y: lerp(m.y, T.y, away || 0) }; }
    return T;
  };
  const arm = (a, to, away) => {
    const T = reach(a, to, away);
    let vx = T.x - sh.x, vy = T.y - sh.y; const len = Math.hypot(vx, vy) || 1; vx /= len; vy /= len;
    const D = Math.max(Math.abs(L1 - L2) + 0.5, Math.min(len, (L1 + L2) * 0.94));
    const k = (L1 * L1 - L2 * L2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, L1 * L1 - k * k));
    const elbow = { x: sh.x + vx * k - vy * h * r.d, y: sh.y + vy * k + vx * h * r.d };
    a.o = sh; a.e = { x: sh.x + vx * D, y: sh.y + vy * D };
    const turn = Math.atan2(elbow.y - sh.y, elbow.x - sh.x) - restAng, c = Math.cos(turn), sn = Math.sin(turn);
    const top = { x: sh.x + (tipW.x - sh.x) * c - (tipW.y - sh.y) * sn, y: sh.y + (tipW.x - sh.x) * sn + (tipW.y - sh.y) * c };
    return {
      sleeve: { part: cut.sleeve, A: SHOULDER_PIVOT, P: sh, ang: body.ang + turn, mx: body.mx },
      upper: partXf(C.upperArm, 'shoulder', top, mirror, 'elbow', elbow, null, 1, ARM_STRETCH), fore: partXf(C.forearm, 'elbow', elbow, mirror, 'hand', a.e, null, 1, ARM_STRETCH)
    };
  };
  r.parts = { body, head, legFar: leg(r.legL), legNear: leg(r.legR), armFar: arm(r.armL, p.reachL, p.awayL), armNear: arm(r.armR, p.reachR, p.awayR), tie: xfPoint(body, 'tie') };
}

// Colours picked from the art, for patches over the eye.
const charCols = {};
function charColour(key, part, x, y, k = 1) {
  if (charCols[key]) return charCols[key];
  const h = CHAR[part], c = document.createElement('canvas'); c.width = h.w; c.height = h.h;
  const g = c.getContext('2d'); g.drawImage(h.img, 0, 0);
  const d = g.getImageData(Math.round(x - 1), Math.round(y - 1), 3, 3).data;
  let rr = 0, gg = 0, bb = 0; for (let i = 0; i < 36; i += 4) { rr += d[i]; gg += d[i + 1]; bb += d[i + 2]; }
  return (charCols[key] = `rgb(${rr / 9 * k | 0},${gg / 9 * k | 0},${bb / 9 * k | 0})`);
}

// Faces over the art's head (head-sprite pixels): closed eye, dazed eye, open mouth. He blinks.
function sheetFace(ctx, p, t) {
  const h = CHAR.head, ink = '#1a0e08', e = h.eye, m = h.mouth;
  let eyes = p.eyes;
  if (eyes === 'open' && (t % 4.3) < 0.13) eyes = 'closed';
  if (eyes === 'closed') {
    ell(ctx, e[0], e[1], 10, 11, charColour('lid', 'head', e[0] + 14, e[1] + 4, 0.92));
    curve(ctx, 2.2, ink, c => c.arc(e[0] - 1, e[1] - 3, 8, 0.4, Math.PI - 0.4));
  } else if (eyes === 'dazed') {
    ell(ctx, e[0], e[1], 9, 10, '#fbf6ea');
    line(ctx, e[0] - 5, e[1] - 5, e[0] + 5, e[1] + 5, 2.2, ink); line(ctx, e[0] - 5, e[1] + 5, e[0] + 5, e[1] - 5, 2.2, ink);
  }
  if (p.mouth === 'puff') {
    // cheeks blown out round, lips pursed
    const sk = mixHex('#f2a670', '#e0402c', (W.wilson.flush || 0) * 0.6);
    ell(ctx, m[0] + 9, m[1] - 8, 19, 16, ink); ell(ctx, m[0] + 9, m[1] - 8, 17.4, 14.4, sk);
    ell(ctx, m[0] + 3, m[1] - 14, 6, 4, 'rgba(255,255,255,0.35)', -0.4);
    ell(ctx, m[0] - 4, m[1] + 1, 4.5, 4.5, ink); ell(ctx, m[0] - 4, m[1] + 1, 3.2, 3.2, '#b2463a');
  }
  if (p.mouth === 'o') { ell(ctx, m[0], m[1] + 2, 7, 9, ink); ell(ctx, m[0], m[1] + 3, 5, 6.5, '#5a1d14'); ell(ctx, m[0], m[1] + 6.5, 3.4, 2.4, '#b2463a'); }
}

/* ------------------------------------------------------------ headwear */
// Swapped per episode: plain hair (most often), a red headband, half a coconut, a white sun hat,
// or a navy captain's hat. All drawn in head-sprite pixels around the 'top' anchor (where the art's
// own hat was cut off), with x growing towards the back of his head.
const HATS = ['hair', 'headband', 'coconut', 'sunhat', 'captain'];
const HAT_ODDS = [0.4, 0.18, 0.16, 0.14, 0.12];
function pickHat() {
  const forced = params.get('hat'); if (HATS.includes(forced)) return forced;
  let x = rnd(); for (let i = 0; i < HATS.length; i++) { x -= HAT_ODDS[i]; if (x < 0) return HATS[i]; }
  return 'hair';
}
// The scalp: the art is cut straight across the forehead (where its own hat was), so every look
// starts with a mop of black hair on top: a dome, then locks swept back over it.
const HAIR_LOCKS = Array.from({ length: 22 }, (_, i) => {
  const w = Math.abs(Math.sin(i * 91.7) * 43758.5453 % 1);
  return { u: 0.06 + (i / 21) * 0.9, len: 14 + w * 16, curl: 0.6 + w * 0.9, shade: i % 3 };
});
function scalp(ctx, t, wind) {
  const T = CHAR.head.top, cx = T[0] + 4, cy = T[1] - 1, rx = 67, ry = 38;
  // u = 0 at the forehead, 1 at the back of the head
  const dome = u => { const a = Math.PI + u * Math.PI; return { x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry * (u < 0.15 ? 0.8 + u / 0.75 : 1) }; };
  const dark = '#0b0705', cols = ['#1d1511', '#271c15', '#151009'];
  ctx.lineJoin = 'round';
  // long locks hanging at the back, blending into the art's own back hair
  for (let i = 0; i < 5; i++) {
    const q = dome(0.8 + i * 0.05), sw = Math.sin(t * 1.8 + i) * 1.5 * (1 + wind);
    ctx.beginPath(); ctx.moveTo(q.x - 8, q.y + 4);
    ctx.quadraticCurveTo(q.x + 14 + sw, q.y + 16, q.x + 8 + i * 3 + sw, q.y + 34 + i * 4);
    ctx.quadraticCurveTo(q.x + 6, q.y + 14, q.x - 2, q.y + 10); ctx.closePath();
    ctx.fillStyle = cols[i % 3]; ctx.fill(); ctx.strokeStyle = dark; ctx.lineWidth = 1.2; ctx.stroke();
  }
  // the mop's outline is shaggy: spikes swept towards the back
  ctx.beginPath(); ctx.moveTo(dome(0).x, cy + 4);
  for (let i = 0; i <= 40; i++) {
    const u = i / 40, q = dome(u);
    if (i % 2 === 0 || u < 0.08) { ctx.lineTo(q.x, q.y); continue; }
    const w = Math.abs(Math.sin(i * 37.1) * 9871.3 % 1), a = Math.PI + u * Math.PI + 0.12;
    const len = 6 + w * 9 + Math.sin(t * 2 + i) * (0.6 + wind);
    ctx.lineTo(q.x + Math.cos(a) * len + 3, q.y + Math.sin(a) * len * 0.9);
  }
  ctx.lineTo(cx + rx, cy + 14);
  // ragged bangs along the hairline instead of a straight edge
  for (let k = 1; k <= 14; k++) {
    const x = lerp(cx + rx, dome(0).x, k / 14), w = Math.abs(Math.sin(k * 53.7) * 4375.5 % 1);
    ctx.lineTo(x + 3, cy + (k % 2 ? 9 + w * 6 : 2) - (k > 10 ? 3 : 0));
  }
  ctx.closePath();
  ctx.fillStyle = cols[0]; ctx.fill(); ctx.strokeStyle = dark; ctx.lineWidth = 1.6; ctx.stroke();
  // locks swept back over the dome, their tips sticking out
  HAIR_LOCKS.forEach((f, i) => {
    const q = dome(f.u), q2 = dome(Math.min(1.02, f.u + 0.1 + f.len / 260));
    const nx = q2.x - q.x, ny = q2.y - q.y, nl = Math.hypot(nx, ny) || 1;
    const out = { x: -(ny / nl), y: nx / nl };   // away from the scalp
    const sw = Math.sin(t * 2.2 + i * 1.7) * 1.2 * (1 + wind);
    const tip = { x: q.x + nx / nl * f.len + out.x * f.curl * 9 + sw, y: q.y + ny / nl * f.len + out.y * f.curl * 9 };
    ctx.beginPath(); ctx.moveTo(q.x - out.x * 3 - nx / nl * 3, q.y - out.y * 3 - ny / nl * 3);
    ctx.quadraticCurveTo(q.x + out.x * 5 + nx / nl * f.len * 0.5, q.y + out.y * 5 + ny / nl * f.len * 0.5, tip.x, tip.y);
    ctx.quadraticCurveTo(q.x + nx / nl * f.len * 0.5 - out.x * 2, q.y + ny / nl * f.len * 0.5 - out.y * 2, q.x - out.x * 4 + nx / nl * 4, q.y - out.y * 4 + ny / nl * 4);
    ctx.closePath(); ctx.fillStyle = cols[f.shade]; ctx.fill(); ctx.strokeStyle = dark; ctx.lineWidth = 1.1; ctx.stroke();
  });
  // a fringe falling over the forehead
  for (let i = 0; i < 3; i++) {
    const q = dome(0.03 + i * 0.05);
    ctx.beginPath(); ctx.moveTo(q.x + 2, q.y - 2); ctx.quadraticCurveTo(q.x - 6, q.y + 6, q.x - 3 + i * 2, q.y + 13 - i * 2);
    ctx.quadraticCurveTo(q.x + 3, q.y + 6, q.x + 9, q.y); ctx.closePath();
    ctx.fillStyle = cols[i % 2]; ctx.fill(); ctx.strokeStyle = dark; ctx.lineWidth = 1; ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(140,115,95,0.5)'; ctx.lineWidth = 1.3;
  for (let i = 0; i < 5; i++) { const q = dome(0.25 + i * 0.12); ctx.beginPath(); ctx.moveTo(q.x - 5, q.y + 8); ctx.quadraticCurveTo(q.x + 2, q.y + 3, q.x + 9, q.y + 7); ctx.stroke(); }
  return { dome, cx, cy, rx, ry };
}
function headwear(ctx, kind, t) {
  if (kind === 'captain') return;   // a cut-out sprite, drawn with the head
  const s = scalp(ctx, t, kind === 'headband' ? 0 : 0.3), h = CHAR.head;
  const outline = (fill, w = 2) => { ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = '#140c08'; ctx.lineWidth = w; ctx.stroke(); };
  if (kind === 'headband') {
    // Rambo: a red band round the forehead, knotted at the back, tails flapping.
    const f = { x: s.cx - s.rx - 1, y: s.cy - 2 }, bk = { x: s.cx + s.rx + 1, y: s.cy - 6 };
    ctx.beginPath(); ctx.moveTo(f.x, f.y - 6); ctx.quadraticCurveTo(s.cx, s.cy - 22, bk.x, bk.y - 6);
    ctx.lineTo(bk.x, bk.y + 5); ctx.quadraticCurveTo(s.cx, s.cy - 10, f.x, f.y + 5); ctx.closePath(); outline('#cf2a22');
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(f.x + 4, f.y - 3); ctx.quadraticCurveTo(s.cx, s.cy - 18, bk.x - 6, bk.y - 3); ctx.stroke();
    for (let j = 0; j < 2; j++) {
      const fl = Math.sin(t * 7 + j * 1.3) * 4;
      ctx.beginPath(); ctx.moveTo(bk.x - 2, bk.y - 2);
      ctx.quadraticCurveTo(bk.x + 14, bk.y + 2 + j * 6 + fl, bk.x + 28, bk.y + 8 + j * 10 + fl * 1.5);
      ctx.lineTo(bk.x + 24, bk.y + 15 + j * 10 + fl * 1.5); ctx.quadraticCurveTo(bk.x + 10, bk.y + 9 + j * 6 + fl, bk.x - 2, bk.y + 6); ctx.closePath();
      outline(j ? '#a81e18' : '#cf2a22', 1.6);
    }
    ell(ctx, bk.x, bk.y, 5.5, 5.5, '#b52219');
  } else if (kind === 'coconut') {
    // Half a coconut shell, a little too small, worn like a helmet.
    const cx = s.cx - 2, cy = s.cy - 6;
    ctx.beginPath(); ctx.ellipse(cx, cy, 70, 46, -0.1, Math.PI, TAU); ctx.closePath(); outline('#7a4320');
    ctx.save(); ctx.clip();
    ctx.strokeStyle = 'rgba(40,20,8,0.55)'; ctx.lineWidth = 1.2;
    for (let i = 0; i < 30; i++) { const a = Math.PI + (i / 30) * Math.PI, rr = 40 + (i * 13 % 22); ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.77); ctx.lineTo(cx + Math.cos(a + 0.12) * (rr + 9), cy + Math.sin(a + 0.12) * (rr + 9) * 0.77); ctx.stroke(); }
    ell(ctx, cx - 18, cy - 30, 20, 8, 'rgba(255,220,170,0.25)', -0.2);
    ctx.restore();
    ctx.beginPath(); ctx.ellipse(cx, cy, 70, 8, -0.1, 0, TAU); outline('#efe3c8', 1.8);    // the white rim
    for (const [dx, dy] of [[-12, -34], [8, -38], [-2, -25]]) ell(ctx, cx + dx, cy + dy, 3.2, 3.6, '#3a1c0a');  // the three eyes of the shell
  } else if (kind === 'sunhat') {
    // A floppy white sun hat.
    const cx = s.cx + 2, cy = s.cy - 4;
    ctx.beginPath(); ctx.ellipse(cx, cy + 2, 104, 17, -0.06, 0, TAU); outline('#f3efe4');
    ctx.beginPath(); ctx.moveTo(cx - 66, cy + 2); ctx.bezierCurveTo(cx - 68, cy - 58, cx + 70, cy - 62, cx + 68, cy + 2); ctx.closePath(); outline('#fbf8f0');
    ctx.beginPath(); ctx.moveTo(cx - 67, cy - 8); ctx.bezierCurveTo(cx - 20, cy - 3, cx + 20, cy - 3, cx + 68, cy - 9); ctx.lineTo(cx + 68, cy + 2); ctx.bezierCurveTo(cx + 20, cy + 7, cx - 20, cy + 7, cx - 66, cy + 2); ctx.closePath(); outline('#d9c9a4', 1.4);
    ell(ctx, cx - 22, cy - 38, 24, 8, 'rgba(255,255,255,0.7)', -0.15);
    ctx.strokeStyle = 'rgba(120,110,90,0.35)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.ellipse(cx, cy + 4, 86, 11, -0.06, 0.2, Math.PI - 0.2); ctx.stroke();
  }
}

// His head gone red with effort (flush 0..1): the head art multiplied with red, kept to its own shape.
const FLUSHED = {};
function flushedHead(f) {
  const q = Math.round(clamp(f, 0, 1) * 8) / 8, h = CHAR.head;
  if (FLUSHED[q]) return FLUSHED[q];
  const c = document.createElement('canvas'); c.width = h.w; c.height = h.h;
  const x = c.getContext('2d');
  x.drawImage(h.img, 0, 0);
  x.globalCompositeOperation = 'multiply'; x.fillStyle = mixHex('#ffffff', '#ff3a2a', q * 0.8); x.fillRect(0, 0, h.w, h.h);
  x.globalCompositeOperation = 'destination-in'; x.drawImage(h.img, 0, 0);
  return (FLUSHED[q] = c);
}
function drawWilson(ctx, C) {
  if (!sheetWilson() || !W.wilson.rig.parts) return;  // the art is still loading
  const g = W.wilson, r = g.rig, p = g.pose, t = W.t, P = r.parts;
  const night = W.time === 'night', base = night ? `brightness(${CHAR_NIGHT}) saturate(0.8)` : 'none';
  const far = night ? `brightness(${(CHAR_NIGHT * 0.78).toFixed(2)}) saturate(0.8)` : 'brightness(0.78)';
  ctx.save(); ctx.filter = base;
  const shade = (dark, fn) => { ctx.filter = dark ? far : base; fn(); ctx.filter = base; };
  const leg = (l, dark) => shade(dark, () => { drawXf(ctx, l.leg); drawXf(ctx, l.foot); });
  const hat = W.hat || 'hair';

  shade(true, () => { drawXf(ctx, P.armFar.upper); drawXf(ctx, P.armFar.sleeve); drawXf(ctx, P.armFar.fore); });
  leg(P.legFar, true);
  leg(P.legNear);
  drawXf(ctx, P.body);
  if ((g.fat || 0) > 0.03) drawBelly(ctx, r, g.fat, g.popped);
  drawTie(ctx, r, t);
  drawXf(ctx, P.armNear.upper);
  drawXf(ctx, P.armNear.sleeve);
  drawXf(ctx, P.head, () => { headwear(ctx, hat, t); sheetFace(ctx, p, t); }, (g.flush || 0) > 0.03 ? flushedHead(g.flush) : null);
  if (hat === 'captain') {
    const hx = partXf(CHAR.captainHat, 'neck', P.head.P, P.head.mx < 0, null, null, P.head.ang);
    drawXf(ctx, hx);
  }
  drawXf(ctx, P.armNear.fore);
  ctx.restore();
  if (p.eyes === 'dazed') for (let i = 0; i < 3; i++) {
    const ang = t * 4 + i * TAU / 3, S = r.S;
    inked(ctx, () => star(ctx, r.head.x + Math.cos(ang) * 7 * S, r.head.y - 7 * S + Math.sin(ang) * 1.8 * S, 1.6 * S, C.star));
  }
}

// A full stomach: a round belly pushing out between the flaps of his shirt, the shirt straining
// over it (and a button about to give, until "popped").
function drawBelly(ctx, r, fat, popped) {
  const S = r.S, b = r.belly, rx = (1.3 + fat * 3.8) * S, ry = (2.3 + fat * 2.8) * S;
  const ang = Math.atan2(r.up.y, r.up.x) + Math.PI / 2, d = r.d;
  const skin = '#d9a07a', shirt = '#b7c6d2';
  ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(ang); ctx.scale(d, 1);
  const outline = '#1a0e08';
  // the shirt, stretched round the back of the belly
  ctx.beginPath(); ctx.ellipse(-rx * 0.35, 0, rx * 0.95, ry * 1.04, 0, 0, TAU); ctx.fillStyle = shirt; ctx.fill(); ctx.strokeStyle = outline; ctx.lineWidth = 0.35; ctx.stroke();
  // bare skin where the shirt no longer closes
  ctx.beginPath(); ctx.ellipse(rx * 0.12, ry * 0.12, rx * 0.88, ry * 0.86, 0, 0, TAU);
  ctx.fillStyle = rad(ctx, -rx * 0.2, -ry * 0.35, 0.2, rx * 0.1, ry * 0.1, Math.max(rx, ry) * 1.1, [[0, lit(skin, 0.25)], [0.6, skin], [1, dim(skin, 0.35)]]);
  ctx.fill(); ctx.strokeStyle = outline; ctx.lineWidth = 0.3; ctx.stroke();
  ell(ctx, rx * 0.45, ry * 0.35, 0.35 * S * 0.6, 0.25 * S * 0.6, '#8a5a3a');                       // navel
  ctx.strokeStyle = 'rgba(60,30,15,0.5)'; ctx.lineWidth = 0.18;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-rx * 0.1 + i * rx * 0.25, -ry * 0.3); ctx.lineTo(rx * 0.05 + i * rx * 0.25, -ry * 0.15); ctx.stroke(); }  // a few hairs
  // the shirt's edge across the top, with strain lines when it is tight
  ctx.beginPath(); ctx.moveTo(-rx * 0.8, -ry * 0.95); ctx.quadraticCurveTo(rx * 0.4, -ry * 1.05, rx * 0.95, -ry * 0.45); ctx.lineTo(rx * 0.7, -ry * 0.25); ctx.quadraticCurveTo(rx * 0.2, -ry * 0.75, -rx * 0.6, -ry * 0.62); ctx.closePath();
  ctx.fillStyle = shirt; ctx.fill(); ctx.strokeStyle = outline; ctx.lineWidth = 0.3; ctx.stroke();
  if (fat > 0.55) { ctx.strokeStyle = 'rgba(40,25,15,0.45)'; ctx.lineWidth = 0.2; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-rx * 0.5 + i * rx * 0.3, -ry * 0.72 + i * 0.1); ctx.lineTo(-rx * 0.3 + i * rx * 0.3, -ry * 0.92 + i * 0.12); ctx.stroke(); } }
  if (fat > 0.45 && !popped) { ell(ctx, rx * 0.68, -ry * 0.42, 0.55, 0.55, outline); ell(ctx, rx * 0.68, -ry * 0.42, 0.42, 0.42, '#e9dcc0'); }
  ctx.restore();
}

// The loose red tie he still wears from the office: knot at the collar, swinging a little.
function drawTie(ctx, r, t) {
  const k = r.parts.tie, S = r.S, swing = Math.sin(t * 2.6) * 0.5 * S + r.d * 0.6 * S;
  const tip = { x: k.x + swing - r.up.x * 5.5 * S, y: k.y - r.up.y * 5.5 * S };
  const mid = { x: (k.x + tip.x) / 2 + r.d * 0.5 * S, y: (k.y + tip.y) / 2 };
  const w = 0.6 * S;
  const ink = [INK_W, INK_COL]; INK_W = Math.min(INK_W, 0.22); INK_COL = '#1a0e08';
  inked(ctx, () => {
    shape(ctx, '#c8302a', c => {
      c.moveTo(k.x - w * 0.5, k.y); c.quadraticCurveTo(mid.x - w * 0.8, mid.y, tip.x - w, tip.y - w * 0.6);
      c.lineTo(tip.x, tip.y + w * 0.6); c.lineTo(tip.x + w, tip.y - w * 0.6);
      c.quadraticCurveTo(mid.x + w * 0.8, mid.y, k.x + w * 0.5, k.y); c.closePath();
    });
    ell(ctx, k.x, k.y, w * 0.8, w * 0.7, '#a82420');
    if (!INK) { ctx.globalAlpha = 0.35; line(ctx, k.x + w * 0.2, k.y + w, mid.x + w * 0.3, mid.y, 0.25 * S, '#ffffff'); ctx.globalAlpha = 1; }
  });
  [INK_W, INK_COL] = ink;
}
