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
  return {
    hip, neck, sh, head, up, fwd, front, d, S,
    legL: limb(legO(-1), p.legL + (front ? 0.06 : 0), 10, -1),
    legR: limb(legO(1), p.legR + (front ? 0.06 : 0), 10, 1),
    armL: limb(armO(-1), p.armL, 8, -1),
    armR: limb(armO(1), p.armR, 8, 1),
    nose: front ? { x: head.x, y: head.y + 1 * S } : { x: head.x + d * 4.6 * S, y: head.y + 0.8 * S }
  };
}

/* -------------------------------------------------------- draw: Wilson */
// Two looks share the rig. Each body part is its own outlined group, drawn back to front.
function drawWilson(ctx, C) {
  const g = W.wilson, r = g.rig, p = g.pose, t = W.t, S = r.S;
  const goofy = W.look === 'goofy';
  const at = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) });
  const leg = (l, far) => inked(ctx, () => {
    const foot = { x: l.e.x + (r.front ? 0 : r.d * 1.3 * S), y: l.e.y - 0.3 * S };
    if (goofy) {
      line(ctx, l.o.x, l.o.y, l.e.x, l.e.y, 2.1 * S, far ? C.gSkinDark : C.gSkin);
      ell(ctx, foot.x, foot.y, 2.4 * S, 1.1 * S, far ? C.gSkinDark : C.gSkin);
      const k = at(l.o, l.e, 0.48);
      line(ctx, l.o.x, l.o.y, k.x, k.y, 3.6 * S, far ? C.denimDark : C.denim);
      // frayed hem
      for (let i = -1; i <= 1; i++) ell(ctx, k.x + i * 0.9 * S, k.y + 0.4 * S + Math.abs(i) * -0.3 * S, 0.7 * S, 0.9 * S, far ? C.denimDark : C.denim);
    } else {
      line(ctx, l.o.x, l.o.y, l.e.x, l.e.y, 3 * S, far ? C.pantsDark : C.pants);
      ell(ctx, foot.x, foot.y, 1.9 * S, 1 * S, C.skin);
    }
  });
  const arm = (a, far) => inked(ctx, () => {
    const sk = goofy ? (far ? C.gSkinDark : C.gSkin) : C.skin;
    line(ctx, a.o.x, a.o.y, a.e.x, a.e.y, 1.8 * S, sk);
    if (!goofy) { const k = at(a.o, a.e, 0.4); line(ctx, a.o.x, a.o.y, k.x, k.y, 2.8 * S, far ? C.shirtShade : C.shirt); }
    ell(ctx, a.e.x, a.e.y, 1.25 * S, 1.25 * S, sk);
  });
  const torso = () => inked(ctx, () => {
    const a = { x: r.hip.x + r.up.x * 1.5 * S, y: r.hip.y + r.up.y * 1.5 * S }, b = { x: r.neck.x - r.up.x * S, y: r.neck.y - r.up.y * S };
    if (goofy) {
      line(ctx, a.x, a.y, b.x, b.y, 5.6 * S, C.gSkin);
      ell(ctx, r.hip.x, r.hip.y, 3.3 * S, 2.4 * S, C.denim);
      if (r.front) {
        for (const s of [-1, 1]) line(ctx, b.x + s * 2.3 * S, b.y + 0.3 * S, a.x + s * 2.5 * S, a.y - 1.2 * S, 1.7 * S, C.vest);
      } else {
        const off = (pt, k) => ({ x: pt.x - r.fwd.x * k * S, y: pt.y - r.fwd.y * k * S });
        const v1 = off(b, 1.4), v2 = off(a, 1.5);
        line(ctx, v1.x, v1.y + 0.2 * S, v2.x, v2.y - 1.2 * S, 3.2 * S, C.vest);
        const f1 = off(b, -2.3), f2 = off(a, -2.3);
        line(ctx, f1.x, f1.y + 0.5 * S, f2.x, f2.y - 1.6 * S, 1.1 * S, C.vestDark);
        // ragged hem of the vest
        for (let i = 0; i < 3; i++) { const q = off(a, 2.4 - i * 1.5); ell(ctx, q.x, q.y - 0.7 * S, 0.7 * S, 1 * S, C.vest); }
      }
      if (!INK) line(ctx, r.hip.x - 3 * S, r.hip.y - 1.2 * S, r.hip.x + 3 * S, r.hip.y - 1.2 * S, 0.7 * S, C.rope);
    } else {
      line(ctx, a.x, a.y, b.x, b.y, 6 * S, C.shirt);
      ell(ctx, r.hip.x, r.hip.y, 3.2 * S, 2.3 * S, C.pants);
      if (r.front) line(ctx, r.neck.x, r.neck.y + 0.5 * S, r.neck.x + 0.3 * S, r.neck.y + 6 * S, 1.5 * S, C.tie);
      else {
        const s = { x: r.neck.x + r.fwd.x * 2.1 * S - r.up.x * 0.5 * S, y: r.neck.y + r.fwd.y * 2.1 * S - r.up.y * 0.5 * S };
        const swing = (Math.sin(t * 3) * 0.4 + (g.anim === 'run' || g.anim === 'panic' ? -r.d * 1.5 : 0)) * S;
        line(ctx, s.x, s.y, s.x - r.up.x * 5 * S + r.fwd.x * 0.4 * S + swing, s.y - r.up.y * 5 * S, 1.4 * S, C.tie);
      }
    }
  });
  const head = () => inked(ctx, () => {
    ctx.save(); ctx.translate(r.head.x, r.head.y); ctx.scale(S, S);
    if (INK) INK.w /= S; // outlines keep their world width inside the scaled head
    if (!r.front) { ctx.scale(r.d, 1); ctx.rotate(p.lean * 0.5 - p.head); (goofy ? goofyHeadSide : headSide)(ctx, p, C, t); }
    else (goofy ? goofyHeadFront : headFront)(ctx, p, C, t);
    if (INK) INK.w *= S;
    ctx.restore();
  });

  if (r.front) { leg(r.legL); leg(r.legR); torso(); arm(r.armL); arm(r.armR); head(); }
  else { leg(r.legL, true); arm(r.armL, true); torso(); leg(r.legR); head(); arm(r.armR); }
  if (p.eyes === 'dazed') for (let i = 0; i < 3; i++) {
    const ang = t * 4 + i * TAU / 3;
    inked(ctx, () => star(ctx, r.head.x + Math.cos(ang) * 6.5 * S, r.head.y - 6 * S + Math.sin(ang) * 1.8 * S, 1.6 * S, C.star));
  }
}

/* ------------------------------------------------------ heads (local units) */
function eye(ctx, x, y, kind, C) {
  if (kind === 'closed') line(ctx, x - 0.9, y + 0.2, x + 0.9, y + 0.2, 0.6, C.ink);
  else if (kind === 'dazed') { line(ctx, x - 0.8, y - 0.8, x + 0.8, y + 0.8, 0.5, C.ink); line(ctx, x - 0.8, y + 0.8, x + 0.8, y - 0.8, 0.5, C.ink); }
  else if (kind === 'wide') ell(ctx, x, y, 0.9, 1.0, C.ink);
  else ell(ctx, x + 0.25, y, 0.55, 0.75, C.ink);
}
function mouth(ctx, x, y, kind, C) {
  if (kind === 'o') ell(ctx, x, y, 0.7, 0.8, C.ink);
  else if (kind === 'smile') curve(ctx, 0.5, C.ink, c => c.arc(x, y - 0.6, 1.1, 0.2, Math.PI - 0.2));
}
function headSide(ctx, p, C) {
  ell(ctx, 0, 0, 4.2, 4.4, C.skin);
  ell(ctx, -2.3, -3.0, 2.5, 1.5, C.hair);
  ell(ctx, -3.4, -0.4, 1.3, 2.3, C.hair);
  ell(ctx, -0.6, 0.4, 0.9, 1.3, C.skinDark);
  ell(ctx, 4.1, 0.7, 1.4, 1.1, C.skinDark);
  ell(ctx, 2.9, 2.0, 2.1, 0.95, C.hair);
  if (INK) return;
  ell(ctx, 2.2, -0.6, 1.6, 1.6, C.lens);
  curve(ctx, 0.55, C.ink, c => c.arc(2.2, -0.6, 1.6, 0, TAU));
  line(ctx, 0.6, -0.6, -0.5, -0.1, 0.5, C.ink);
  eye(ctx, 2.2, -0.6, p.eyes, C);
  mouth(ctx, 2.5, 3.4, p.mouth, C);
  ell(ctx, 1.2, -2.6, 1.2, 0.5, 'rgba(255,255,255,0.35)');
}
function headFront(ctx, p, C) {
  ell(ctx, -4.3, 0.4, 0.9, 1.3, C.skinDark); ell(ctx, 4.3, 0.4, 0.9, 1.3, C.skinDark);
  ell(ctx, 0, 0, 4.4, 4.5, C.skin);
  ell(ctx, 0, -3.8, 2.6, 1.2, C.hair);
  if (INK) return;
  for (const sx of [-1.9, 1.9]) {
    ell(ctx, sx, -0.6, 1.45, 1.45, C.lens);
    curve(ctx, 0.55, C.ink, c => c.arc(sx, -0.6, 1.45, 0, TAU));
    eye(ctx, sx - 0.25, -0.6, p.eyes, C);
  }
  ell(ctx, 0, 0.9, 0.8, 0.9, C.skinDark);
  ell(ctx, -1.3, 2.2, 1.6, 0.85, C.hair); ell(ctx, 1.3, 2.2, 1.6, 0.85, C.hair);
  mouth(ctx, 0, 3.5, p.mouth, C);
}

// Goofy Wilson: a haystack of sun-bleached hair, a scruffy beard, big eyes and a gap-toothed grin.
// Strands of hair: angle around the scalp (radians, 0 = forward), length, droop. Fixed so it never flickers.
const HAIR = Array.from({ length: 19 }, (_, i) => {
  const u = i / 18, wob = Math.sin(i * 12.9898) * 43758.5453 % 1;
  return [-3.55 + u * 3.3, 4.6 + Math.abs(wob) * 2.8 + Math.sin(u * Math.PI) * 1.4, 0.5 + Math.abs(wob) * 0.9];
});
function hairSpikes(ctx, C, t, cx, cy, list, mirror) {
  list.forEach(([ang, len, droop], i) => {
    const a = (mirror ? Math.PI - ang : ang) + Math.sin(t * 2.2 + i * 1.7) * 0.05;
    const ca = Math.cos(a), sa = Math.sin(a), w = 0.95 - (i % 3) * 0.15, nx = -sa * w, ny = ca * w;
    const r0 = 2.2; // strands start under the scalp
    const o = { x: cx + ca * r0, y: cy + sa * r0 };
    const tip = { x: cx + ca * (r0 + len), y: cy + sa * (r0 + len) + droop * 1.6 };
    const mid = { x: cx + ca * (r0 + len * 0.55), y: cy + sa * (r0 + len * 0.55) + droop * 0.3 };
    const col = i % 4 === 1 ? C.gHairDark : i % 5 === 3 ? '#f7cf78' : C.gHair;
    shape(ctx, col, c => {
      c.moveTo(o.x + nx, o.y + ny); c.quadraticCurveTo(mid.x + nx * 0.7, mid.y + ny * 0.7, tip.x, tip.y);
      c.quadraticCurveTo(mid.x - nx * 0.7, mid.y - ny * 0.7, o.x - nx, o.y - ny); c.closePath();
    });
  });
}
function goofyEye(ctx, x, y, kind, C, r = 1.35) {
  if (kind === 'closed') { if (!INK) curve(ctx, 0.5, C.ink, c => c.arc(x, y - 0.3, 1.1, 0.3, Math.PI - 0.3)); return; }
  if (INK) return;
  ell(ctx, x, y, r * 0.9 + 0.28, r + 0.28, C.ink);
  ell(ctx, x, y, r * 0.9, r, C.eyeWhite);
  if (kind === 'dazed') { line(ctx, x - 0.7, y - 0.7, x + 0.7, y + 0.7, 0.45, C.ink); line(ctx, x - 0.7, y + 0.7, x + 0.7, y - 0.7, 0.45, C.ink); }
  else ell(ctx, x + 0.3, y + 0.1, kind === 'wide' ? 0.35 : 0.55, kind === 'wide' ? 0.35 : 0.6, C.ink);
}
function grin(ctx, x, y, kind, C) {
  if (INK) return;
  if (kind === 'o') { ell(ctx, x, y + 0.2, 0.9, 1.1, C.ink); return; }
  // An open grin with a missing front tooth: always slightly too pleased with himself.
  const w = kind === 'smile' ? 1.9 : 1.4, h = kind === 'smile' ? 1.4 : 0.8;
  shape(ctx, '#5a1d14', c => { c.moveTo(x - w, y - 0.3); c.quadraticCurveTo(x, y + h * 1.6, x + w, y - 0.3); c.closePath(); });
  rect(ctx, x - w * 0.75, y - 0.25, w * 0.55, 0.55, C.tooth);
  rect(ctx, x + w * 0.05, y - 0.25, w * 0.6, 0.55, C.tooth);
}
function goofyHeadSide(ctx, p, C, t) {
  hairSpikes(ctx, C, t, -0.8, -1.2, HAIR, false);
  ell(ctx, -0.5, 1.2, 1.0, 1.4, C.gSkinDark);
  ell(ctx, 0.3, 0, 4.1, 4.4, C.gSkin);
  ell(ctx, 2.2, 3.1, 2.9, 2.0, C.gBeard);
  for (let i = 0; i < 4; i++) ell(ctx, 0.9 + i * 1.0, 4.7 + (i % 2) * 0.5, 0.6, 1.1, C.gBeard);
  ell(ctx, -0.2, -3.6, 3.2, 1.6, C.gHair); // fringe
  ell(ctx, 4.5, 0.6, 1.6, 1.35, C.gSkinDark);
  if (INK) return;
  ell(ctx, -0.6, 0.9, 0.6, 0.9, C.gSkinDark);
  goofyEye(ctx, 2.3, -0.9, p.eyes, C);
  curve(ctx, 0.35, C.gHairDark, c => { c.moveTo(1.4, -2.6); c.quadraticCurveTo(2.4, -3.1, 3.3, -2.5); });
  grin(ctx, 2.6, 2.6, p.mouth, C);
  ell(ctx, 4.3, 0.1, 0.5, 0.35, 'rgba(255,255,255,0.4)');
}
function goofyHeadFront(ctx, p, C, t) {
  const half = HAIR.slice(0, 11).map(([a, l, d]) => [(a + 3.55) * 0.5 - Math.PI, l, d]);
  hairSpikes(ctx, C, t, 0, -1.2, half, false);
  hairSpikes(ctx, C, t, 0, -1.2, half, true);
  ell(ctx, -4.3, 0.6, 0.9, 1.3, C.gSkinDark); ell(ctx, 4.3, 0.6, 0.9, 1.3, C.gSkinDark);
  ell(ctx, 0, 0, 4.3, 4.5, C.gSkin);
  ell(ctx, 0, 3.0, 3.6, 2.2, C.gBeard);
  for (let i = -2; i <= 2; i++) ell(ctx, i * 1.1, 4.8 + (i % 2 ? 0.4 : 0), 0.6, 1.1, C.gBeard);
  ell(ctx, 0, -3.6, 3.6, 1.5, C.gHair);
  if (INK) return;
  for (const sx of [-1.7, 1.7]) goofyEye(ctx, sx, -0.8, p.eyes, C, 1.3);
  ell(ctx, 0, 0.9, 1.0, 0.9, C.gSkinDark);
  grin(ctx, 0, 2.6, p.mouth, C);
}
