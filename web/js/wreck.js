'use strict';
/* Castaway Wilson - the wreck and the grand raft (episode wrong-way-wilson.js).
   Two ships run into each other on the horizon (the second ship is W.ship2, see drawShip), and
   what is left of them washes up on his beach. He builds the raft of his dreams out of it.

   The flotsam (flotsam): doors, planks, barrels, a lifebuoy, a crate and a ship's steering wheel.
   show it (anywhere; the pieces know where they are going), then tweak
     wash   0..1  the pieces drifting in from the wreck site and up onto the sand, one after another
     take   0..1  the pieces vanishing into the building cloud, one after another
   The grand raft (ark): doors for a deck, a barrel under each end, a plank bowsprit, a striped
   sail made of a ship's awning, and the steering wheel on a post at the stern. Wilson can board it
   (he stands at the wheel) and it carries him along a "move" path. Numbers to tweak:
     cloud  the cartoon building cloud over it (see the raft in raft.js: set "building": true,
            show it, hide Wilson with "away", wait, then set building false)
     wheel  how far the wheel is turned (radians; it spins when he steers)
     steer  1: Wilson faces the way the raft goes (at the wheel); 0: he can turn round and wave
     chair  1: he sits up front, leaning back on the mast, instead of at the wheel (a beach chair)
   It faces the way it moves, and it gets smaller the further out it goes (towards the horizon),
   and Wilson with it. Bobbing in the sea it sits lower, its barrels half under. */

W.props.flotsam = { kind: 'flotsam', state: 'hidden', x: 0, y: GROUND, wash: 0, take: 0 };
W.props.ark = { kind: 'ark', state: 'hidden', x: 0, y: GROUND, dir: -1, scale: 1, wheel: 0, steer: 1, building: false, cloud: 0, seat: 0, deck: 6.5 };
function resetWreck() {
  Object.assign(W.props.flotsam, { state: 'hidden', wash: 0, take: 0 });
  Object.assign(W.props.ark, { state: 'hidden', dir: -1, scale: 1, wheel: 0, steer: 1, building: false, cloud: 0, water: null, rot: 0 });
}

// The pieces: what, where it starts out at sea (near the wreck, on the horizon), where it ends up on
// the sand, its angle there, and when it sets off (0..1 of wash).
const FLOTSAM = [
  ['plank', 30, 94, 128, 0.15, 0], ['door', 40, 95, 104, -0.1, 0.03], ['barrel', 22, 96, 116, 0, 0.07],
  ['plank', 44, 94, 142, -0.2, 0.1], ['wheel', 34, 95, 136, 0.4, 0.14], ['door', 26, 95, 152, 0.12, 0.18],
  ['plank', 36, 94, 98, 0.3, 0.21], ['buoy', 20, 95, 165, 0, 0.24], ['barrel', 48, 96, 122, 0, 0.28],
  ['plank', 24, 94, 158, -0.05, 0.31], ['crate', 42, 95, 146, 0.05, 0.34], ['door', 32, 95, 112, 0.2, 0.38],
  ['plank', 28, 94, 172, 0.1, 0.41], ['barrel', 38, 96, 134, 0, 0.44], ['plank', 46, 94, 108, -0.3, 0.47],
  ['door', 22, 95, 178, -0.15, 0.5], ['plank', 34, 94, 150, 0.25, 0.53], ['crate', 26, 95, 101, -0.1, 0.56],
  ['plank', 40, 94, 120, -0.12, 0.58], ['barrel', 30, 96, 186, 0, 0.6]
].map(([kind, sx, sy, lx, rot, delay], i) => ({ kind, sx, sy: sy - 96, lx, rot, delay, ly: GROUND - 0.4 + seeded(i + 40) * 3.2 }));

// How big something is out at sea: full size on the beach, smaller towards the horizon.
const ARK_K = 1.3;   // the grand raft's drawing scale (its numbers below are in its own units)
function seaScale(y) { return clamp(0.32 + 0.68 * (y - HORIZON) / (GROUND - HORIZON), 0.32, 1.15); }

/* ------------------------------------------------------------ simulate */
function updateWreck(dt) {
  const a = W.props.ark, g = W.wilson;
  if (a.state === 'hidden') return;
  a.water = !onLand(a.x, a.y - 0.5);   // afloat or aground: it works that out for itself
  const dx = a.x - (a.lastX ?? a.x); a.lastX = a.x;
  if (Math.abs(dx) > 0.004 && a.state === 'moving' && a.water) a.dir = dx > 0 ? 1 : -1;
  a.scale = a.water ? seaScale(a.y) : 1;
  a.deck = (a.water ? 4.6 : 6.5) * a.scale * ARK_K;
  a.seat = a.dir * (a.chair ? 8 : -12.5) * a.scale * ARK_K;   // at the wheel, or (chair) leaning on the mast
  if (g.ride === 'ark' && a.steer) g.dir = a.dir;
  if (a.water && a.state === 'moving' && Math.random() < dt * 3) fx('splash', { x: a.x + a.dir * 16 * a.scale * ARK_K, y: a.y });
}

/* ---------------------------------------------------------- the pieces */
// One piece of wreckage, drawn about (0,0) lying on its side; s is its size.
function drawPiece(ctx, kind, s, night) {
  const nc = c => night ? mixHex(c, '#0c1840', 0.42) : c;
  ctx.save(); ctx.scale(s, s);
  inked(ctx, () => {
    if (kind === 'plank') {
      shape(ctx, INK ? nc('#b08050') : lin(ctx, 0, -1.4, 0, 0, [[0, nc('#c99a62')], [1, nc('#8a5e34')]]), c => c.rect(-7, -1.4, 14, 1.4));
      if (!INK) { line(ctx, -6.5, -0.7, 6.5, -0.75, 0.1, nc('#6e4826')); ell(ctx, -3, -0.7, 0.35, 0.25, nc('#5a3a1e')); }
    } else if (kind === 'door') {
      // a cabin door lying flat-ish: panels and a brass knob
      shape(ctx, INK ? nc('#8a5230') : lin(ctx, 0, -2.4, 0, 0, [[0, nc('#a86a3e')], [1, nc('#6a3a1c')]]), c => { c.moveTo(-6, -2.4); c.lineTo(6, -2.4); c.lineTo(6.5, 0); c.lineTo(-6.5, 0); c.closePath(); });
      if (!INK) {
        rect(ctx, -5, -2, 4.2, 1.4, nc('#7a4626')); rect(ctx, 0.8, -2, 4.2, 1.4, nc('#7a4626'));
        ell(ctx, 4.9, -1.1, 0.45, 0.4, nc('#e8c040'));
      }
    } else if (kind === 'barrel') {
      shape(ctx, INK ? nc('#9a6a3a') : lin(ctx, 0, -5, 0, 0, [[0, nc('#b8834a')], [0.5, nc('#9a6a3a')], [1, nc('#5e3e1e')]]), c => { c.moveTo(-3.2, -4.8); c.quadraticCurveTo(-4.4, -2.4, -3.2, 0); c.lineTo(3.2, 0); c.quadraticCurveTo(4.4, -2.4, 3.2, -4.8); c.closePath(); });
      if (!INK) for (const hx of [-2.3, 2.3]) line(ctx, hx, -4.9, hx, 0.1, 0.4, nc('#4a4a52'));
      ell(ctx, 3.3, -2.4, 0.9, 2.4, nc('#c9a06a'));
    } else if (kind === 'wheel') {
      drawShipWheel(ctx, 0, -3.2, 3, 0, night, true);
    } else if (kind === 'buoy') {
      ell(ctx, 0, -1.4, 3.4, 1.6, nc('#f4f2ea')); ell(ctx, 0, -1.4, 1.6, 0.7, nc('#2a5a8a'));
      if (!INK) { ctx.save(); ctx.beginPath(); ctx.ellipse(0, -1.4, 3.4, 1.6, 0, 0, TAU); ctx.clip(); for (const bx of [-2.6, 0, 2.6]) rect(ctx, bx - 0.5, -3.2, 1, 3.6, nc('#d8342a')); ctx.restore(); ell(ctx, 0, -1.4, 1.6, 0.7, nc('#2a5a8a')); }
    } else if (kind === 'crate') {
      shape(ctx, nc('#c49a5a'), c => c.rect(-3, -5, 6, 5));
      if (!INK) { line(ctx, -3, -5, 3, 0, 0.35, nc('#8a6234')); line(ctx, -3, -2.5, 3, -2.5, 0.25, nc('#8a6234')); }
    }
  });
  ctx.restore();
}
// A ship's steering wheel: a rim, a hub and eight spokes poking out as handles. r its radius, a its turn.
function drawShipWheel(ctx, x, y, r, a, night, flat) {
  const wood = night ? '#5a4030' : '#8a5a2e', light = night ? '#7a5a40' : '#b8834a';
  inked(ctx, () => {
    ctx.save(); ctx.translate(x, y); if (flat) ctx.scale(1, 0.45);
    for (let i = 0; i < 8; i++) { const u = a + i * TAU / 8, c = Math.cos(u), s = Math.sin(u); line(ctx, c * 0.6, s * 0.6, c * r * 1.38, s * r * 1.38, r * 0.14, wood); ell(ctx, c * r * 1.38, s * r * 1.38, r * 0.13, r * 0.13, light); }
    ctx.lineWidth = r * 0.24; ctx.strokeStyle = wood; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
    if (!INK) { ctx.lineWidth = r * 0.07; ctx.strokeStyle = light; ctx.beginPath(); ctx.arc(0, 0, r - r * 0.06, Math.PI * 1.1, Math.PI * 1.7); ctx.stroke(); }
    ell(ctx, 0, 0, r * 0.3, r * 0.3, '#e8c040');
    ctx.restore();
  });
}

// Where a piece is at a given wash: out by the wreck, drifting in on a curve, then up the beach.
function piecePos(pc, wash) {
  const u = clamp((wash - pc.delay) / 0.4, 0, 1);
  if (u <= 0) return null;
  const e = ease(u), sy = HORIZON + 1 + pc.sy * 0.5;
  const mx = Math.min(pc.lx, 92) - 40, my = GROUND + 10;
  const x = (1 - e) * (1 - e) * pc.sx + 2 * e * (1 - e) * mx + e * e * pc.lx;
  const y = (1 - e) * (1 - e) * sy + 2 * e * (1 - e) * my + e * e * pc.ly;
  return { x, y, u, s: u >= 1 ? 1 : seaScale(y), wet: u < 1 && !onLand(x, y - 1) };
}
function drawFlotsam(ctx, C) {
  const f = W.props.flotsam;
  if (f.state === 'hidden') return;
  const night = W.time === 'night', n = FLOTSAM.length;
  FLOTSAM.forEach((pc, i) => {
    if (i < f.take * n) return;   // gone into the building cloud
    const q = piecePos(pc, f.wash);
    if (!q) return;
    const bob = q.wet ? Math.sin(W.t * 2.2 + i * 1.7) * 0.5 : 0;
    ctx.save();
    if (q.wet) { ctx.beginPath(); ctx.rect(view.left, view.top, view.vw, q.y + 0.2 - view.top); ctx.clip(); }
    ctx.translate(q.x, q.y + (q.wet ? 1.2 * q.s : 0) + bob); ctx.rotate(lerp(Math.sin(W.t + i) * 0.15, pc.rot, q.u));
    drawPiece(ctx, pc.kind, q.s * 1.35, night);
    ctx.restore();
    if (q.wet && !INK) { ctx.globalAlpha = 0.6; ell(ctx, q.x, q.y + 0.3, 9 * q.s, 1.1 * q.s, C.foam); ctx.globalAlpha = 1; }
  });
}

/* ------------------------------------------------------------ the grand raft */
// Drawn facing right (bow at +x) about its waterline; dir and scale flip and shrink it.
function drawArk(ctx, C) {
  const p = W.props.ark;
  if (p.state === 'hidden' || p.building) return;
  const night = W.time === 'night', nc = c => night ? mixHex(c, '#0c1840', 0.42) : c, t = W.t, k = p.scale || 1;
  const sink = p.water ? 2 : 0, bob = p.water ? Math.sin(t * 2.4) * 0.35 : 0, roll = p.water ? Math.sin(t * 1.7) * 0.025 : 0;
  ctx.save();
  if (p.water) { ctx.beginPath(); ctx.rect(view.left, view.top, view.vw, p.y + 0.3 * k - view.top); ctx.clip(); }
  ctx.translate(p.x, p.y + (sink + bob) * k * ARK_K); ctx.scale(k * p.dir * ARK_K, k * ARK_K); ctx.rotate(roll);
  inked(ctx, () => {
    // a barrel under each end, lying on its side
    for (const bx of [-11, 10.5]) {
      shape(ctx, INK ? nc('#9a6a3a') : lin(ctx, 0, -5, 0, 0, [[0, nc('#b8834a')], [0.5, nc('#9a6a3a')], [1, nc('#5e3e1e')]]), c => { c.moveTo(bx - 4.5, -4.6); c.quadraticCurveTo(bx - 5.4, -2.3, bx - 4.5, 0); c.lineTo(bx + 4.5, 0); c.quadraticCurveTo(bx + 5.4, -2.3, bx + 4.5, -4.6); c.closePath(); });
      if (!INK) for (const hx of [-3, 3]) line(ctx, bx + hx, -4.7, bx + hx, 0.1, 0.45, nc('#4a4a52'));
    }
    // a plank bowsprit poking out ahead, and a lifebuoy hung on the stern
    line(ctx, 12, -6.2, 22, -9.5, 1.1, nc('#a8794a'));
    // the deck: three cabin doors laid side by side, seen a little from above, with their knobs
    shape(ctx, nc('#6a3a1c'), c => { c.moveTo(-16.5, -6); c.lineTo(16.5, -6); c.lineTo(17.5, -8.6); c.lineTo(-15.5, -8.6); c.closePath(); });
    for (let i = 0; i < 3; i++) {
      const x0 = -16 + i * 11;
      shape(ctx, INK ? nc('#a86a3e') : lin(ctx, 0, -8.6, 0, -6, [[0, nc('#c08050')], [1, nc('#9a5e34')]]), c => { c.moveTo(x0 + 0.4, -6.1); c.lineTo(x0 + 10.6, -6.1); c.lineTo(x0 + 11.4, -8.5); c.lineTo(x0 + 1.2, -8.5); c.closePath(); });
      if (!INK) { shape(ctx, nc('#8a5230'), c => { c.moveTo(x0 + 2, -6.6); c.lineTo(x0 + 5, -6.6); c.lineTo(x0 + 5.4, -8); c.lineTo(x0 + 2.4, -8); c.closePath(); }); shape(ctx, nc('#8a5230'), c => { c.moveTo(x0 + 6, -6.6); c.lineTo(x0 + 9, -6.6); c.lineTo(x0 + 9.4, -8); c.lineTo(x0 + 6.4, -8); c.closePath(); }); ell(ctx, x0 + 10, -7.2, 0.4, 0.3, nc('#e8c040')); }
    }
    // the front edge of the deck: a plank
    shape(ctx, INK ? nc('#a8794a') : lin(ctx, 0, -6, 0, -4.4, [[0, nc('#c99a62')], [1, nc('#7a5030')]]), c => c.rect(-16.8, -6, 33.6, 1.6));
    if (!INK) { for (const bx of [-11, 10.5]) { line(ctx, bx - 1, -6.2, bx - 1, -3.2, 0.5, nc('#d8c48a')); line(ctx, bx + 1, -6.2, bx + 1, -3.2, 0.5, nc('#d8c48a')); } }
    // the lifebuoy hung on the stern
    ell(ctx, -16.6, -6.6, 2, 2, nc('#f4f2ea')); if (!INK) { ell(ctx, -16.6, -6.6, 1, 1, nc('#5a3a1e')); for (const a of [0.4, 2, 3.6, 5.2]) line(ctx, -16.6 + Math.cos(a) * 1.5, -6.6 + Math.sin(a) * 1.5, -16.6 + Math.cos(a + 0.6) * 1.5, -6.6 + Math.sin(a + 0.6) * 1.5, 0.9, nc('#d8342a')); }
    // the mast, the yard and a sail made of a ship's striped awning, bellying in the wind
    const H = 40, mx = 3;
    line(ctx, mx, -7.5, mx, -7.5 - H, 1, nc('#6e4826'));
    line(ctx, mx - 10, -7.5 - H + 3, mx + 10, -7.5 - H + 3, 0.7, nc('#6e4826'));
    line(ctx, mx - 9, -12, mx + 11, -12, 0.6, nc('#6e4826'));
    const top = -7.5 - H + 3.4, bot = -12.6, belly = 2.6 + Math.sin(t * 1.3) * 0.7 + (p.water ? 1.2 : 0);
    const sail = c => { c.moveTo(mx - 9.6, top); c.lineTo(mx + 9.6, top); c.quadraticCurveTo(mx + 10.5 + belly, (top + bot) / 2, mx + 10.6, bot); c.lineTo(mx - 8.6, bot); c.quadraticCurveTo(mx - 8.8 + belly, (top + bot) / 2, mx - 9.6, top); c.closePath(); };
    shape(ctx, nc('#f4f0e4'), sail);
    if (!INK) {
      within(ctx, sail, () => { for (let i = 0; i < 5; i++) rect(ctx, mx - 12 + i * 5.2, top - 1, 2.6, bot - top + 2, nc('#d8443a')); ell(ctx, mx + 6, (top + bot) / 2, 7, 18, 'rgba(0,0,0,0.08)'); });
      // a scalloped edge along the yard, the way an awning has one
      for (let i = 0; i < 7; i++) ell(ctx, mx - 8.4 + i * 2.8, top + 0.4, 1.4, 1.1, i % 2 ? nc('#f4f0e4') : nc('#d8443a'));
    }
    // a pennant at the masthead, streaming aft
    const fl = Math.sin(t * 4) * 0.8;
    shape(ctx, nc('#2a5a8a'), c => { c.moveTo(mx, -7.5 - H - 0.6); c.lineTo(mx - 7, -7.5 - H + 0.4 + fl); c.lineTo(mx, -7.5 - H + 1.6); c.closePath(); });
    // the wheel's post at the stern (the wheel itself goes on in front of Wilson: drawArkFront)
    line(ctx, -8, -8, -8, -16.5, 1.1, nc('#6e4826'));
  });
  ctx.restore();
  if (p.water && !INK) { ctx.globalAlpha = 0.7; ell(ctx, p.x, p.y + 0.6 * k, 20 * k * ARK_K, 1.3 * k, C.foam); ctx.globalAlpha = 1; }
  else if (!p.water) { ctx.globalAlpha = 0.25; ell(ctx, p.x, GROUND + 0.5, 20 * ARK_K, 2, '#6e4a22'); ctx.globalAlpha = 1; }
}
// The steering wheel, in front of him (he stands behind it at the stern).
function drawArkFront(ctx, C) {
  const p = W.props.ark;
  if (p.state === 'hidden' || p.building) return;
  const k = p.scale || 1, sink = p.water ? 2 : 0, bob = p.water ? Math.sin(W.t * 2.4) * 0.35 : 0;
  ctx.save(); ctx.translate(p.x, p.y + (sink + bob) * k * ARK_K); ctx.scale(k * p.dir * ARK_K, k * ARK_K); ctx.rotate(p.water ? Math.sin(W.t * 1.7) * 0.025 : 0);
  drawShipWheel(ctx, -8, -18.5, 3.6, p.wheel || 0, W.time === 'night');
  ctx.restore();
}
