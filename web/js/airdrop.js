'use strict';
/* Castaway Wilson - the air drop: an old red biplane, a crate and a bundle coming down on parachutes,
   a tin of beans, an inflatable dinghy that has to be blown up by mouth, and the shark that bites it.
   Painted like the rest (see sprites.js for the helpers). */

/* ------------------------------------------------------------ simulate */
function updateAirdrop(dt) {
  const pl = W.animals.plane;
  if (pl.visible) {
    pl.phase += dt * 40;
    // a puff of oily smoke from the engine now and then
    if (Math.random() < dt * 7) fx('smoke', { x: pl.x - pl.dir * 2 * PROP_SCALE, y: pl.y + 1.5 });
  }
  const sh = W.animals.shark; if (sh.visible) sh.phase += dt * 9;
  // the bitten dinghy whizzes about like a let-go balloon, hissing air
  const d = W.props.dinghy;
  if (d.state !== 'hidden' && d.bitten && d.inflate > 0.05 && Math.random() < dt * 30) {
    fx('smoke', { x: d.x + (Math.random() - 0.5) * 4, y: d.y - 2 });
  }
}

/* -------------------------------------------------------------- the plane */
// A red biplane from a long time ago, side on: a fabric fuselage, two wings seen edge on with struts
// and bracing wires between them, a wooden propeller turning to a blur, spoked wheels, and a pilot in
// a leather helmet and goggles with a long white scarf streaming back.
function drawPlane(ctx, C, a) {
  const night = W.time === 'night', red = night ? '#7a1c18' : '#c8241c', dark = dim(red, 0.45);
  const cream = night ? '#a89e88' : '#f1e6cc', wood = night ? '#5a4030' : '#8a5a2e', metal = night ? '#5a5f68' : '#9aa1aa';
  const bob = Math.sin(W.t * 2.1) * 0.25;
  inked(ctx, () => scaled(ctx, a.x, a.y + bob, () => {
    ctx.scale(a.dir || 1, 1); ctx.rotate(Math.sin(W.t * 1.3) * 0.03);
    // the scarf, behind everything
    if (!INK) {
      const w = a.phase * 0.35;
      shape(ctx, cream, c => {
        c.moveTo(-0.4, -3.6);
        for (let i = 0; i <= 6; i++) c.lineTo(-0.4 - i * 1.4, -3.6 + Math.sin(w - i * 0.9) * 0.45 * (i / 6) - i * 0.05);
        for (let i = 6; i >= 0; i--) c.lineTo(-0.4 - i * 1.4, -2.8 + Math.sin(w - i * 0.9) * 0.45 * (i / 6) - i * 0.05);
        c.closePath();
      });
    }
    // the far half of the lower wing and the landing gear
    line(ctx, 2.4, 2, 3.6, 5.4, 0.35, dim(metal, 0.3)); line(ctx, 5, 2, 3.6, 5.4, 0.35, dim(metal, 0.3));
    const wheel = (x, y, r) => { ell(ctx, x, y, r, r, '#2a2320'); if (!INK) { ell(ctx, x, y, r * 0.55, r * 0.55, metal); ell(ctx, x - r * 0.25, y - r * 0.25, r * 0.2, r * 0.2, 'rgba(255,255,255,0.5)'); } };
    wheel(3.6, 5.6, 1.45);
    line(ctx, -11, 0.4, -12, 1.8, 0.3, wood);                                                    // tail skid
    // the tail: a fin and rudder, a stabiliser
    shape(ctx, lin(ctx, 0, -5, 0, 0, [[0, lit(red, 0.15)], [1, dark]]), c => { c.moveTo(-9, -0.8); c.lineTo(-10.4, -4.6); c.quadraticCurveTo(-12.6, -5.4, -13, -2.6); c.lineTo(-12.4, 0.2); c.closePath(); });
    shape(ctx, dim(red, 0.2), c => { c.moveTo(-8.4, -0.2); c.lineTo(-12.8, -0.6); c.quadraticCurveTo(-13.4, 0.2, -12.6, 0.5); c.lineTo(-8.4, 0.6); c.closePath(); });
    // the fuselage, fat at the engine and tapering to the tail
    const body = c => { c.moveTo(8.6, -2.2); c.quadraticCurveTo(2, -3.4, -4, -2.2); c.lineTo(-12.4, -0.6); c.lineTo(-12.2, 0.4); c.lineTo(-4, 1.4); c.quadraticCurveTo(2, 2.6, 8.6, 1.8); c.closePath(); };
    shape(ctx, lin(ctx, 0, -3.4, 0, 2.6, [[0, lit(red, 0.3)], [0.45, red], [1, dark]]), body);
    // the engine cowling and the propeller hub
    shape(ctx, lin(ctx, 0, -2.6, 0, 2.2, [[0, lit(metal, 0.4)], [0.5, metal], [1, dim(metal, 0.4)]]), c => { c.moveTo(8, -2.4); c.lineTo(10.2, -2.1); c.quadraticCurveTo(10.8, -0.2, 10.2, 1.8); c.lineTo(8, 2); c.closePath(); });
    ell(ctx, 11, -0.15, 0.7, 0.7, dim(metal, 0.2));
    // the lower wing, edge on, with its near struts down to the wheel
    const wingL = c => { c.moveTo(-3.6, 1.6); c.quadraticCurveTo(-3.4, 0.6, 0.4, 0.7); c.lineTo(5.6, 1); c.quadraticCurveTo(6.2, 1.5, 5.6, 1.9); c.lineTo(-3.2, 2.1); c.closePath(); };
    shape(ctx, lin(ctx, 0, 0.6, 0, 2.2, [[0, lit(red, 0.25)], [1, dark]]), wingL);
    line(ctx, 2, 2.1, 3.6, 5.6, 0.45, metal); line(ctx, 5.4, 1.9, 3.6, 5.6, 0.45, metal); line(ctx, 2.4, 5.6, 4.8, 5.6, 0.3, metal);
    wheel(3.6, 5.6, 1.6);
    // struts between the wings, and the bracing wires
    for (const sx of [-2.6, 3.8]) line(ctx, sx, 1, sx + 0.8, -7.2, 0.45, wood);
    line(ctx, 3.4, -2.4, 4.6, -7.1, 0.4, wood); line(ctx, 1.4, -2.6, 2.2, -7.1, 0.4, wood);  // cabane struts
    if (!INK) { ctx.strokeStyle = 'rgba(40,30,30,0.6)'; ctx.lineWidth = 0.12; ctx.beginPath(); ctx.moveTo(-2.6, 1); ctx.lineTo(4.6, -7.2); ctx.moveTo(3.8, 1); ctx.lineTo(-1.8, -7.2); ctx.stroke(); }
    // the upper wing
    const wingU = c => { c.moveTo(-4.6, -7.2); c.quadraticCurveTo(-4.2, -8.6, 0, -8.5); c.lineTo(6.2, -8.1); c.quadraticCurveTo(7, -7.5, 6.2, -7); c.lineTo(-4.2, -6.7); c.closePath(); };
    shape(ctx, lin(ctx, 0, -8.6, 0, -6.6, [[0, lit(red, 0.35)], [1, dark]]), wingU);
    // the pilot: leather helmet, goggles, a grin, a gloved hand on the rim
    ell(ctx, 1.2, -3.6, 1.45, 1.55, night ? '#a07a62' : '#e2b08c');
    shape(ctx, night ? '#3a2416' : '#6a3e1e', c => { c.moveTo(-0.3, -3.4); c.quadraticCurveTo(-0.4, -5.6, 1.3, -5.5); c.quadraticCurveTo(2.9, -5.4, 2.7, -3.8); c.lineTo(2, -3.9); c.quadraticCurveTo(1.2, -4.6, 0.4, -3.2); c.closePath(); });
    if (!INK) {
      line(ctx, -0.1, -4.4, 2.6, -4.3, 0.35, '#3a2a1a');
      ell(ctx, 2.2, -4.25, 0.55, 0.45, '#2a2a2a'); ell(ctx, 2.25, -4.25, 0.38, 0.3, night ? '#6a88a8' : '#a8d4f0'); ell(ctx, 2.1, -4.35, 0.12, 0.1, '#ffffff');
      curve(ctx, 0.18, '#5a2a1a', c => { c.moveTo(1.9, -2.9); c.quadraticCurveTo(2.4, -2.6, 2.7, -3); });
    }
    // cockpit rim over his chest
    shape(ctx, dim(red, 0.55), c => { c.moveTo(-0.8, -2.6); c.quadraticCurveTo(1.2, -3.1, 3.2, -2.7); c.lineTo(3.2, -2.2); c.quadraticCurveTo(1.2, -2.6, -0.8, -2.1); c.closePath(); });
    if (INK) return;
    // the painted detail: a cream band, rib lines in the fabric, a number, exhaust stubs, highlights
    within(ctx, body, () => {
      ctx.fillStyle = cream; ctx.fillRect(-6.6, -4, 1.1, 7);
      ctx.strokeStyle = 'rgba(60,10,10,0.25)'; ctx.lineWidth = 0.12;
      for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-10 + i * 1.4, -2); ctx.lineTo(-10 + i * 1.4, 1.2); ctx.stroke(); }
      ell(ctx, 1, -2.4, 7, 0.45, 'rgba(255,255,255,0.3)');
    });
    text(ctx, '7', -2.6, -0.3, 2.2, cream, 'Georgia, serif');
    for (let i = 0; i < 3; i++) line(ctx, 7.4 - i * 0.9, 1.4, 6.8 - i * 0.9, 2.2, 0.3, '#3a3030');
    within(ctx, wingU, () => { ctx.strokeStyle = 'rgba(60,10,10,0.3)'; ctx.lineWidth = 0.1; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(-3.6 + i * 1.2, -8.6); ctx.lineTo(-3.6 + i * 1.2, -6.6); ctx.stroke(); } ell(ctx, 1, -8.1, 5, 0.25, 'rgba(255,255,255,0.4)'); });
    // the propeller: a turning blur with a glint of wood
    ctx.globalAlpha = 0.28; ell(ctx, 11.3, -0.15, 0.55, 5.4, wood); ctx.globalAlpha = 1;
    const sp = Math.cos(a.phase) * 5.2;
    line(ctx, 11.3, -0.15 - sp, 11.3, -0.15 + sp, 0.7, wood);
    ell(ctx, 11.6, -0.15, 0.45, 0.45, '#3a3030');
  }, PROP_SCALE * 1.15));
}

/* ----------------------------------------------------------- parachutes */
// A striped canopy with its shroud lines down to the load at (x, y). open 0..1: it fills as it opens,
// and sags sideways into a heap when the load has landed and it is let go.
function drawChute(ctx, x, y, open, col) {
  if (open <= 0.02) return;
  const k = PROP_SCALE, sway = Math.sin(W.t * 1.7) * 0.8 * open, lean = (1 - open) * 4;
  inked(ctx, () => scaled(ctx, x, y, () => {
    const top = -9 - 6 * open, w = 3 + 5 * open, cx = sway + lean;
    if (!INK) { ctx.strokeStyle = 'rgba(60,50,40,0.75)'; ctx.lineWidth = 0.12; for (const f of [-1, -0.45, 0.45, 1]) { ctx.beginPath(); ctx.moveTo(f * 1.2, -0.2); ctx.lineTo(cx + f * w, top + 3 * open); ctx.stroke(); } }
    const dome = c => { c.moveTo(cx - w, top + 3 * open); c.bezierCurveTo(cx - w, top - 2.6 * open, cx + w, top - 2.6 * open, cx + w, top + 3 * open); c.quadraticCurveTo(cx + w * 0.5, top + 2.2 * open, cx, top + 3 * open); c.quadraticCurveTo(cx - w * 0.5, top + 2.2 * open, cx - w, top + 3 * open); c.closePath(); };
    shape(ctx, lin(ctx, cx - w, 0, cx + w, 0, [[0, lit(col, 0.25)], [0.55, col], [1, dim(col, 0.3)]]), dome);
    if (INK) return;
    within(ctx, dome, () => {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      for (const f of [-0.5, 0.5]) { ctx.beginPath(); ctx.moveTo(cx + f * w * 0.4, top - 3); ctx.lineTo(cx + f * w * 1.1 - w * 0.12, top + 4); ctx.lineTo(cx + f * w * 1.1 + w * 0.12, top + 4); ctx.lineTo(cx + f * w * 0.4 + 0.6, top - 3); ctx.fill(); }
      ell(ctx, cx - w * 0.35, top - 0.4 * open, w * 0.35, 0.6, 'rgba(255,255,255,0.35)', -0.2);
    });
  }, k));
}

/* --------------------------------------------------- the crate, the sandwich */
// A wooden crate of food on its own parachute: planks, a stencilled FOOD, and a lid that comes off.
function drawCrate(ctx, C) {
  const p = W.props.crate;
  if (p.state === 'hidden') return;
  const night = W.time === 'night', wood = night ? '#6a5236' : '#b98a50';
  drawChute(ctx, p.x, p.y - 6 * PROP_SCALE, p.chute || 0, night ? '#8a4a3a' : '#e24e3a');
  inked(ctx, () => scaled(ctx, p.x, p.y, () => {
    const box = c => { c.rect(-4, -6, 8, 6); };
    shape(ctx, lin(ctx, 0, -6, 0, 0, [[0, lit(wood, 0.15)], [1, dim(wood, 0.25)]]), box);
    if (p.open) shape(ctx, dim(wood, 0.1), c => { c.moveTo(4, -0.2); c.lineTo(5.4, -6.6); c.lineTo(6.6, -6.4); c.lineTo(5.2, 0); c.closePath(); });
    else shape(ctx, lit(wood, 0.05), c => { c.rect(-4.4, -6.8, 8.8, 1.1); });
    if (INK) return;
    within(ctx, box, () => {
      ctx.strokeStyle = dim(wood, 0.45); ctx.lineWidth = 0.15;
      for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-4, -6 + i * 1.5); ctx.lineTo(4, -6 + i * 1.5); ctx.stroke(); }
      for (let i = 0; i < 14; i++) { const x = -3.8 + seeded(i + 1400) * 7.6, y = -5.8 + seeded(i + 1450) * 5.6; curve(ctx, 0.08, dim(wood, 0.35), c => { c.moveTo(x, y); c.lineTo(x + 0.9, y + 0.05); }); }
      ctx.fillStyle = dim(wood, 0.3); ctx.fillRect(-4, -6, 0.7, 6); ctx.fillRect(3.3, -6, 0.7, 6);
      if (p.open) { ctx.fillStyle = 'rgba(30,18,8,0.55)'; ctx.fillRect(-4, -6, 8, 0.9); }
    });
    text(ctx, 'FOOD', 0, -2.9, 1.7, 'rgba(40,28,20,0.75)', 'Impact, sans-serif');
    for (const [x, y] of [[-3.6, -5.6], [3.6, -5.6], [-3.6, -0.4], [3.6, -0.4]]) ell(ctx, x, y, 0.2, 0.2, '#3a3030');
  }));
}
// A thick sandwich from the crate: two slices of bread, lettuce, tomato and cheese. In his hand it
// loses a bite each time it reaches his mouth (bites 0..5), down to a last crust.
function drawSandwich(ctx, C) {
  const p = W.props.sandwich;
  if (p.state === 'hidden' || !drawNow(p)) return;
  const held = p.state === 'held', a = held ? heldFood(p) : p, n = p.bites || 0;
  const bread = '#e9c48a', crust = '#b07a3a';
  inked(ctx, () => scaled(ctx, a.x, a.y, () => {
    if (held && a.eating) ctx.scale(a.d, 1);
    if (n >= 5) { shape(ctx, crust, c => blob(c, [[1.6, -1.2], [3, -1.1], [3.1, 1], [1.7, 1.1]])); return; }
    bitten(ctx, biteRow(n, -3.2, 1.25, 0, 0.4), 1.15, () => {
      const slice = y => shape(ctx, lin(ctx, 0, y - 0.8, 0, y + 0.8, [[0, lit(bread, 0.2)], [1, dim(bread, 0.15)]]), c => blob(c, [[-3, y - 0.7], [3, y - 0.8], [3.2, y + 0.6], [-3.1, y + 0.7]]));
      slice(1);
      shape(ctx, '#5fae3c', c => { c.moveTo(-3.3, 0.1); for (let i = 0; i <= 8; i++) c.lineTo(-3.3 + i * 0.83, i % 2 ? -0.5 : 0.1); c.lineTo(3.3, 0.3); c.lineTo(-3.3, 0.3); c.closePath(); });
      shape(ctx, '#f2c64a', c => c.rect(-2.8, -0.75, 5.8, 0.5));
      shape(ctx, '#d8402e', c => c.rect(-2.6, -1.1, 5.4, 0.4));
      slice(-1.7);
      if (INK) return;
      ell(ctx, -0.6, -2.1, 2, 0.25, 'rgba(255,255,255,0.45)');
      for (let i = 0; i < 6; i++) ell(ctx, -2.2 + seeded(i + 1600) * 4.6, -1.9 + seeded(i + 1650) * 0.5, 0.1, 0.06, 'rgba(120,80,40,0.5)');
    });
  }, held ? PROP_SCALE * 0.65 : PROP_SCALE * 0.8));
}

/* ------------------------------------------------------- inflatable life raft */
// A round inflatable life raft, side on and seen a little from above (Marco's reference, 12-18): one
// fat tube in a ring, orange with white bands, a dark floor inside. Drawn in local units with the
// waterline at y = 0. o: len (half the length), r (tube radius: how blown up it is), wob (0..1
// crumple while it is still flat), part ('back': the far half of the ring and the floor, drawn
// before Wilson so he sits in it; 'front': the near half, over his legs; 'all'), bitten, valve.
function inflatable(ctx, o) {
  const night = o.night, r = Math.max(0.2, o.r), wob = o.wob || 0, A = o.len - r, B = 0.5 + r * 0.42, cy = -r;
  const tube = night ? '#a8502a' : '#f2722a', band = night ? '#c8c0b0' : '#fbf6ea', floor = night ? '#3a2a26' : '#6a4a3a';
  // the centre line of the tube: an ellipse, crumpled while it is flat
  const at = th => ({ x: A * Math.cos(th), y: cy + B * Math.sin(th) + Math.sin(th * 7 + 1) * wob * 0.7 });
  const path = (c, a0, a1) => { const n = 40; for (let i = 0; i <= n; i++) { const q = at(lerp(a0, a1, i / n)); c[i ? 'lineTo' : 'moveTo'](q.x, q.y); } };
  const stroke = (a0, a1, w, col, dy = 0, cap = 'round') => {
    ctx.save(); ctx.translate(0, dy); ctx.lineCap = cap; ctx.lineJoin = 'round';
    ctx.strokeStyle = INK ? INK.col : col; ctx.lineWidth = w + (INK ? 2 * INK.w : 0);
    ctx.beginPath(); path(ctx, a0, a1); ctx.stroke(); ctx.restore();
  };
  const ring = () => {
    stroke(0, TAU, 2 * r, tube);
    if (INK) return;
    // round shading: a dark underside and a sheen along the top of the tube
    stroke(0, TAU, r * 0.55, dim(tube, 0.3), r * 0.55);
    stroke(0, TAU, r * 0.3, lit(tube, 0.4), -r * 0.5);
    // white bands round the tube
    for (const th of [0.5, 1.25, 1.9, 2.64, 3.75, 4.45, 4.98, 5.68]) {
      ctx.save(); ctx.lineCap = 'butt'; ctx.strokeStyle = band; ctx.lineWidth = 2 * r * 0.96;
      ctx.beginPath(); path(ctx, th - 0.05, th + 0.05); ctx.stroke(); ctx.restore();
    }
    stroke(0, TAU, r * 0.2, 'rgba(255,255,255,0.35)', -r * 0.6);
  };
  if (o.part !== 'front') {
    // the floor, then the whole ring (the front half is drawn again over him)
    if (!INK) { ctx.fillStyle = floor; ctx.beginPath(); ctx.ellipse(0, cy + r * 0.2, Math.max(0.1, A), Math.max(0.1, B), 0, 0, TAU); ctx.fill(); }
    ring();
  }
  if (o.part !== 'back') {
    ctx.save(); ctx.beginPath(); ctx.rect(-o.len - 3, cy + 0.01, 2 * o.len + 6, 20); ctx.clip();
    ring();
    if (!INK && o.bitten) {
      // a mouthful out of the side
      ctx.fillStyle = 'rgba(20,10,5,0.85)';
      for (let i = 0; i < 6; i++) { const x = 1.6 + i * 0.9, y = cy + B; ctx.beginPath(); ctx.moveTo(x, y - r * 0.8); ctx.lineTo(x + 0.4, y + r * 0.2); ctx.lineTo(x + 0.8, y - r * 0.8); ctx.fill(); }
    }
    if (!INK) {
      // the grab line round the side, in loops
      curve(ctx, 0.18, night ? '#bcb4a4' : '#f4efe2', c => { for (let i = 0; i < 3; i++) { const t0 = 0.6 + i * 0.7, q0 = at(t0), q1 = at(t0 + 0.5), m = at(t0 + 0.25); c.moveTo(q0.x, q0.y + r * 0.2); c.quadraticCurveTo(m.x, m.y + r * 1.3, q1.x, q1.y + r * 0.2); } });
    }
    ctx.restore();
    // the valve at the stern
    if (o.valve) shape(ctx, '#e8e2d0', c => { c.rect(-o.len - 0.4, cy - r * 0.4, 0.8, 0.9); });
  }
}

/* ------------------------------------------------------------ the dinghy */
// A yellow inflatable dinghy, side on. "packed": a strapped-up bundle (as dropped). "inflate" 0..1
// takes it from a crumpled flat skin to a fat round tube; "hose": a tube from its valve to Wilson's
// mouth while he blows it up; "bitten": tooth marks and a hiss of air, and it flies about turning
// ("rot") until it is a rag again.
function drawDinghy(ctx, C, part = 'front') {
  const p = W.props.dinghy;
  if (p.state === 'hidden') return;
  // the back of the ring and the floor go behind Wilson (so he sits in it), the rest in front
  if (part === 'back' && (p.packed || p.drape)) return;
  const night = W.time === 'night', yel = night ? '#a8502a' : '#f2722a', trim = night ? '#c8c0b0' : '#fbf6ea';
  const k = PROP_SCALE, inf = clamp(p.inflate || 0, 0, 1), wet = p.water && !p.bitten;
  if (part === 'front') drawChute(ctx, p.x, p.y - 4 * k, p.chute || 0, night ? '#4a6a8a' : '#3a8ad8');
  if (wet) { ctx.save(); ctx.beginPath(); ctx.rect(view.left, view.top, view.vw, SEA_Y + 0.6 - view.top); ctx.clip(); }
  const valve = { x: p.x - 9.6 * k * (p.dir || 1), y: p.y - (0.5 + inf * 1.9) * k };
  inked(ctx, () => scaled(ctx, p.x, p.y, () => {
    ctx.scale(p.dir || 1, 1);
    if (p.bitten && p.state === 'moving' && inf > 0.15) ctx.rotate(p.rot || 0);   // whizzing about
    if (p.packed) {
      // a rolled bundle with two straps
      shape(ctx, lin(ctx, 0, -4, 0, 0, [[0, lit(yel, 0.2)], [1, dim(yel, 0.3)]]), c => blob(c, [[-3.6, 0], [-3.8, -3.4], [0, -4.2], [3.8, -3.4], [3.6, 0]]));
      if (INK) return;
      for (const sx of [-1.8, 1.8]) { ctx.fillStyle = '#4a3a2a'; ctx.fillRect(sx - 0.35, -4.1, 0.7, 4.1); }
      ell(ctx, -1, -3.3, 2, 0.4, 'rgba(255,255,255,0.4)', -0.1);
      return;
    }
    if (p.drape) {
      // what is left of it, hanging over whatever it landed on like a wet sock
      const rag = c => { c.moveTo(-7.5, 5.5); c.quadraticCurveTo(-7, -1.6, 0, -2.4); c.quadraticCurveTo(7, -1.6, 8, 6.5); c.lineTo(6.6, 6.8); c.quadraticCurveTo(5.4, -0.4, 0, -1.2); c.quadraticCurveTo(-5.4, -0.4, -6, 5.8); c.closePath(); };
      shape(ctx, lin(ctx, 0, -2.4, 0, 6.8, [[0, lit(yel, 0.2)], [0.6, yel], [1, dim(yel, 0.35)]]), rag);
      shape(ctx, '#e8e2d0', c => c.rect(7, 6.4, 0.8, 0.9));
      if (INK) return;
      within(ctx, rag, () => { ctx.fillStyle = trim; ctx.beginPath(); ctx.moveTo(-7.4, 3.6); ctx.quadraticCurveTo(-6.8, -0.4, 0, -1); ctx.quadraticCurveTo(6.8, -0.4, 7.8, 4.4); ctx.lineTo(7.6, 5.2); ctx.quadraticCurveTo(6.4, 0.4, 0, -0.2); ctx.quadraticCurveTo(-6.4, 0.4, -7.2, 4.4); ctx.closePath(); ctx.fill(); });
      ctx.fillStyle = 'rgba(20,10,5,0.85)';
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(2 + i * 0.9, -1.8); ctx.lineTo(2.4 + i * 0.9, -0.9); ctx.lineTo(2.8 + i * 0.9, -1.7); ctx.fill(); }
      return;
    }
    const r = 0.5 + inf * 1.9, wob = (1 - inf);
    inflatable(ctx, { len: 9.6, r, wob, part, bitten: p.bitten, night, valve: true });
  }, k));
  if (wet) ctx.restore();
  if (part === 'back') return;
  if (wet) { ctx.globalAlpha = 0.7; ell(ctx, p.x, SEA_Y, 15, 0.9, C.foam); ctx.globalAlpha = 1; }
  if (p.tow && !INK) {
    // the tow rope, from the dinghy's nearer end to his hand
    const hd = W.wilson.rig.armR.e, end = { x: p.x + Math.sign(hd.x - p.x) * 10.6 * k, y: p.y - (0.4 + inf * 2.2) * k };
    ctx.lineCap = 'round';
    for (const [w, col] of [[0.75, C.ink], [0.4, '#e9dcbc']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(end.x, end.y); ctx.quadraticCurveTo((end.x + hd.x) / 2, Math.max(end.y, hd.y) + 1.2, hd.x, hd.y); ctx.stroke(); }
  }
  if (p.hose && !INK) {
    // a ribbed tube from the valve, sagging over the sand, up through his hand to his mouth
    const r = W.wilson.rig, m = r.mouth || r.nose, hd = r.armR.e;
    const path = c => { c.moveTo(valve.x, valve.y); c.bezierCurveTo(valve.x - 3, GROUND + 1, hd.x + 2, GROUND + 1, hd.x, hd.y); c.quadraticCurveTo(hd.x + (m.x - hd.x) * 0.2, m.y + 1.5, m.x, m.y + 0.3); };
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const [w, col] of [[1.3, C.ink], [0.85, '#7fb6d8']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); path(ctx); ctx.stroke(); }
    ctx.setLineDash([0.25, 0.55]); ctx.strokeStyle = 'rgba(30,60,90,0.6)'; ctx.lineWidth = 0.85; ctx.beginPath(); path(ctx); ctx.stroke(); ctx.setLineDash([]);
  }

}

/* ------------------------------------------------------------- the shark */
// A big grey shark, side on and pointing along its path (a.ang): dark back, white belly, a tall
// dorsal fin (all that shows while it cruises just under the surface), gill slits, a cold little eye
// and, when "bite" opens its jaws, a lot of teeth. Hidden below its waterline.
function drawShark(ctx, C, a) {
  const night = W.time === 'night', back = night ? '#2e3a48' : '#56697a', belly = night ? '#9aa6b4' : '#eef0ec';
  const bite = a.bite || 0, sw = Math.sin(a.phase) * 0.35;
  ctx.save();
  if (a.water != null) { ctx.beginPath(); ctx.rect(view.left, view.top, view.vw, a.water - view.top); ctx.clip(); }
  const body = c => {
    c.moveTo(11, -0.4); c.quadraticCurveTo(9, -3.2, 3, -3.4); c.quadraticCurveTo(-4, -3.2, -9.5, -0.8); c.lineTo(-10, 0.2);
    c.quadraticCurveTo(-4, 2.8, 3, 2.8); c.quadraticCurveTo(7.4, 2.6, 9.2, 1.2); c.closePath();
  };
  inked(ctx, () => scaled(ctx, a.x, a.y, () => {
    ctx.scale(a.dir || 1, 1); ctx.rotate(a.ang || 0);
    // the tail, swishing
    shape(ctx, dim(back, 0.1), c => { c.moveTo(-9.4, -0.2); c.quadraticCurveTo(-12, -2, -14, -6 + sw * 3); c.quadraticCurveTo(-12.6, -1, -13, 3.4 + sw * 3); c.quadraticCurveTo(-11, 1, -9.4, 0.6); c.closePath(); });
    // the dorsal fin
    shape(ctx, lin(ctx, 0, -10, 0, -3, [[0, dim(back, 0.25)], [1, back]]), c => { c.moveTo(-1.6, -3.1); c.quadraticCurveTo(-1.2, -7, -3.4, -10.2); c.quadraticCurveTo(2.8, -7.6, 4.4, -3.3); c.closePath(); });
    shape(ctx, lin(ctx, 0, -3.4, 0, 2.8, [[0, dim(back, 0.15)], [0.45, back], [0.58, lit(back, 0.3)], [0.66, belly], [1, mixHex(belly, back, 0.25)]]), body);
    // the lower jaw drops open when it bites
    if (bite > 0.02) {
      ctx.save(); ctx.translate(5, 1.2); ctx.rotate(bite * 0.55);
      shape(ctx, belly, c => { c.moveTo(0, 0); c.lineTo(5.4, -0.4); c.quadraticCurveTo(5.6, 0.6, 4.6, 1); c.lineTo(0, 1.4); c.closePath(); });
      if (!INK) { ctx.fillStyle = '#ffffff'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(1 + i * 0.9, -0.2); ctx.lineTo(1.4 + i * 0.9, -1.2); ctx.lineTo(1.8 + i * 0.9, -0.2); ctx.fill(); } }
      ctx.restore();
    }
    // the near pectoral fin
    shape(ctx, dim(back, 0.15), c => { c.moveTo(3.6, 1.4); c.quadraticCurveTo(1.6, 3.6, -1.2, 4.6); c.quadraticCurveTo(0.6, 2.4, 1, 1.2); c.closePath(); });
    if (INK) return;
    within(ctx, body, () => {
      if (bite > 0.02) {
        ctx.fillStyle = '#5a1418'; ctx.beginPath(); ctx.moveTo(5, 1.2); ctx.lineTo(11, -0.2); ctx.lineTo(11, 3.6); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffffff'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(5.6 + i * 0.85, 0.9 - i * 0.2); ctx.lineTo(6 + i * 0.85, 2 - i * 0.2); ctx.lineTo(6.4 + i * 0.85, 0.8 - i * 0.2); ctx.fill(); }
      }
      curve(ctx, 0.4, 'rgba(255,255,255,0.3)', c => { c.moveTo(8, -2.4); c.quadraticCurveTo(2, -3.4, -5, -1.8); });
      ell(ctx, 0, 3, 9, 0.9, 'rgba(30,40,60,0.2)');
    });
    for (let i = 0; i < 4; i++) curve(ctx, 0.15, dim(back, 0.45), c => { const x = 3.6 - i * 0.7; c.moveTo(x, -1.2); c.quadraticCurveTo(x - 0.4, 0, x, 1); });
    if (bite <= 0.02) curve(ctx, 0.2, dim(back, 0.5), c => { c.moveTo(6.4, 1.3); c.quadraticCurveTo(8.4, 1.7, 9.6, 0.9); });
    ell(ctx, 7.6, -1, 0.42, 0.42, '#0c0c10'); ell(ctx, 7.5, -1.12, 0.12, 0.12, '#ffffff');
    curve(ctx, 0.2, dim(back, 0.5), c => { c.moveTo(6.8, -1.7); c.lineTo(8.4, -1.4); });   // a mean brow
  }, PROP_SCALE * 1.05));
  ctx.restore();
}
