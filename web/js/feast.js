'use strict';
/* Castaway Wilson - the feast and the sea: a wild hog, knife and fork, a spit roast, a lifeboat
   that does not hold him, a captain's hat afloat, and Wilson wading and swimming. Painted like
   the rest (see sprites.js for the helpers). */

// The sea's surface along the front of the island: anything below it is under water.
const SEA_Y = GROUND + 1;

/* ------------------------------------------------------------ simulate */
// Wilson in the sea: walking off the sand he wades in deeper and deeper (depth, up to his chest),
// "under" (0..1) takes him right under, and riding a boat ("board" block) he sits in it.
function updateFeast(dt) {
  const g = W.wilson;
  if (g.ride) {
    const b = W.props[g.ride];
    g.x = b.x + (b.seat || 0); g.y = b.y - (b.deck ?? 1.6) + (b.sink || 0) * 9; g.depth = 0;
    g.size = b.kind === 'ark' ? b.scale : 1;   // the grand raft shrinks into the distance, and him with it
  } else {
    g.size = 1;
    const e = shoreEdge(), out = g.x < e ? e - g.x : g.x > SHORE.right ? g.x - SHORE.right : 0;
    const target = clamp(out / 14, 0, 1) * 22;
    g.depth = (g.depth || 0) + (target - (g.depth || 0)) * Math.min(1, dt * 5);
    if (g.depth > 4 && Math.random() < dt * 2) fx('splash', { x: g.x + (Math.random() - 0.5) * 6, y: SEA_Y });
  }
  const h = W.animals.hog;
  if (h.visible) {
    const moved = Math.abs(h.x - (h.lastX ?? h.x));
    h.phase += moved > 0.001 ? dt * 22 : 0; h.lastX = h.x;
    h.run = moved > 0.001;
    if (h.run && Math.random() < dt * 10) fx('dust', { x: h.x - h.dir * 4, y: GROUND });
  }
}
// Wilson is in the water (wading, swimming, under, or in a boat): drawn only above the surface.
function wilsonWet() { const g = W.wilson; return !!g.ride || (g.depth || 0) + (g.under || 0) * 34 > 0.3; }

/* ---------------------------------------------------------- knife and fork */
// A table knife and a fork, held upright the way you do when dinner is about to be served.
function drawKnife(ctx, x, y, s = 1) {
  inked(ctx, () => scaled(ctx, x, y, () => {
    shape(ctx, '#6b4a2a', c => { c.rect(-0.35, -0.2, 0.7, 2.2); });
    shape(ctx, lin(ctx, -0.5, 0, 0.5, 0, [[0, '#f4f6f8'], [1, '#9aa3ad']]), c => { c.moveTo(-0.35, -0.2); c.lineTo(-0.35, -4.4); c.quadraticCurveTo(0.5, -4.2, 0.45, -0.2); c.closePath(); });
  }, s * PROP_SCALE * 0.9));
}
function drawFork(ctx, x, y, s = 1) {
  inked(ctx, () => scaled(ctx, x, y, () => {
    shape(ctx, '#6b4a2a', c => { c.rect(-0.35, -0.2, 0.7, 2.2); });
    shape(ctx, lin(ctx, -0.6, 0, 0.6, 0, [[0, '#f4f6f8'], [1, '#9aa3ad']]), c => {
      c.moveTo(-0.25, -0.2); c.lineTo(-0.3, -2.2); c.lineTo(-0.75, -2.6);
      for (let i = 0; i < 4; i++) { const x0 = -0.75 + i * 0.5; c.lineTo(x0, -4.4); c.lineTo(x0 + 0.2, -4.4); c.lineTo(x0 + 0.25, -2.8); }
      c.lineTo(0.75, -2.6); c.lineTo(0.3, -2.2); c.lineTo(0.25, -0.2); c.closePath();
    });
  }, s * PROP_SCALE * 0.9));
}
function drawCutlery(ctx, C) {
  if (W.props.cutlery.state !== 'held') return;
  const r = W.wilson.rig;
  drawKnife(ctx, r.armL.e.x, r.armL.e.y + 1);
  drawFork(ctx, r.armR.e.x, r.armR.e.y + 1);
}

/* --------------------------------------------------------------- the hog */
// A wild hog: a barrel of bristly brown, a long snout with a pink disc and two tusks, a curly tail.
// pose 'beg' sits it up on its haunches (with its own knife and fork when cutlery is set);
// eyes 'wide' is the moment it understands who is for dinner.
function drawHog(ctx, C, h) {
  const night = W.time === 'night', fur = night ? '#4a3a34' : '#7a5236', dark = night ? '#2c2220' : '#4a2f1c', snout = night ? '#8a6a66' : '#d29a86';
  const beg = h.pose === 'beg', s = Math.sin(h.phase), d = h.dir || 1;
  const body = c => blob(c, [[-6, -3.2], [-5.2, -6.2], [-1.6, -7.6], [2.6, -7.4], [5.6, -5.8], [6.4, -3.4], [4.6, -1.6], [-4.6, -1.6]]);
  inked(ctx, () => scaled(ctx, h.x, h.y, () => {
    ctx.scale(d, 1);
    if (beg) { ctx.translate(-3.8, 0); ctx.rotate(-1.05); ctx.translate(3.8, 0); }
    const legs = beg ? [[-4.2, 0], [-2.6, 0]] : [[-4.4, s], [-2.8, -s], [3.2, -s], [4.6, s]];
    for (const [lx, sw] of legs) line(ctx, lx, -2.4, lx + sw * 1.2, 0, 1.1, dark);
    if (!beg && !INK) for (const [lx, sw] of legs) ell(ctx, lx + sw * 1.2, 0, 0.6, 0.35, '#2a1a10');
    // the tail, a little corkscrew
    curve(ctx, 0.35, dark, c => { c.moveTo(-6, -4.6); c.bezierCurveTo(-7.6, -5.6, -8, -3.6, -7, -3.8); c.bezierCurveTo(-6.2, -4, -6.8, -5.4, -7.8, -5); });
    shape(ctx, lin(ctx, 0, -7.6, 0, -1.6, [[0, lit(fur, 0.12)], [0.6, fur], [1, dim(fur, 0.35)]]), body);
    // the head: a wedge with a snout, an ear, a tusk
    const head = c => blob(c, [[4.6, -6.6], [7.6, -6.8], [10.2, -4.8], [10.4, -3.4], [8.4, -2.2], [5, -2.6]]);
    shape(ctx, lin(ctx, 0, -7, 0, -2, [[0, lit(fur, 0.1)], [1, dim(fur, 0.3)]]), head);
    ell(ctx, 10.4, -4.1, 0.75, 1.05, snout);
    shape(ctx, dark, c => { c.moveTo(5.4, -6.4); c.lineTo(5.2, -8.6); c.lineTo(6.8, -6.8); c.closePath(); });
    if (beg) { // front trotters, held out in front for the knife and fork
      line(ctx, 3.4, -3, 5.6, -0.4, 1, dark); line(ctx, 1.6, -2.6, 3.6, 0.2, 1, dark);
    }
    if (INK) return;
    within(ctx, body, () => {
      for (let i = 0; i < 26; i++) { const x = -5.5 + seeded(i + 900) * 11, y = -7.4 + seeded(i + 950) * 5; curve(ctx, 0.12, dim(fur, 0.45), c => { c.moveTo(x, y); c.lineTo(x - 0.5, y - 0.7); }); }
      ell(ctx, 0, -1.2, 7, 1.4, 'rgba(30,15,5,0.3)');
    });
    // the bristly mane along the back
    for (let i = 0; i < 9; i++) { const x = -4 + i * 1.1, y = -7.3 - Math.sin((i / 8) * Math.PI) * 0.4; line(ctx, x, y, x - 0.6, y - 1.3 - (i % 2) * 0.5, 0.35, dark); }
    ell(ctx, 10.4, -4.3, 0.2, 0.3, '#3a1a14'); ell(ctx, 10.5, -3.6, 0.2, 0.3, '#3a1a14');
    curve(ctx, 0.35, '#f6efe0', c => { c.moveTo(9.4, -2.8); c.quadraticCurveTo(10.2, -2.6, 10, -4); });
    if (h.eyes === 'wide') {
      ell(ctx, 8, -5.2, 0.9, 1, '#ffffff'); ell(ctx, 8.2, -5.1, 0.4, 0.45, '#1a0e08');
      shape(ctx, 'rgba(140,200,255,0.9)', c => { c.moveTo(6.6, -8.4); c.quadraticCurveTo(7.4, -7.4, 6.6, -6.9); c.quadraticCurveTo(5.8, -7.4, 6.6, -8.4); });
    } else { ell(ctx, 8, -5.1, 0.42, 0.42, '#1a0e08'); ell(ctx, 7.9, -5.25, 0.13, 0.13, '#ffffff'); }
    ell(ctx, -1.6, -6.6, 3, 0.6, 'rgba(255,255,255,0.22)', -0.1);
  }));
  if (beg && h.cutlery) {
    const k = PROP_SCALE, a = -1.05, px = (x, y) => { const xx = x + 3.8, c = Math.cos(a), sn = Math.sin(a); return { x: h.x + d * k * ((xx * c - y * sn) - 3.8), y: h.y + k * (xx * sn + y * c) }; };
    const kn = px(5.6, -0.4), fo = px(3.6, 0.2);
    drawKnife(ctx, kn.x, kn.y + 1, 0.8); drawFork(ctx, fo.x, fo.y + 1, 0.8);
  }
}

/* -------------------------------------------------- the bird, the spit roast */
// A plucked bird ready for the fire: pale, goose-pimpled, little drumsticks in the air; it turns
// golden as it cooks (cooked 0..1).
function drawBird(ctx, C, fromSpit) {
  const p = W.props.bird;
  if (p.state === 'hidden') return;
  // on the spit it roasts behind Wilson: drawSpit draws it, the front pass leaves it out
  const sp = W.props.spit, onSpit = p.state === 'rest' && sp.state !== 'hidden' && Math.abs(p.x - sp.x) < 12 * PROP_SCALE && p.y < sp.y - 4;
  if (onSpit !== !!fromSpit) return;
  if (!drawNow(p)) return;
  const held = p.state === 'held', a = held ? heldFood(p) : p, n = p.bites || 0;
  const skin = mixHex('#f3d7c4', '#c8792e', p.cooked || 0);
  inked(ctx, () => scaled(ctx, a.x, a.y, () => {
    if (held && a.eating) ctx.scale(a.d, 1);
    if (n >= 5) {   // picked clean
      for (const [x0, y0, x1, y1] of [[-2, 0.6, 2, -0.6], [-1.6, -0.8, 1.8, 0.4], [-0.4, -1, 0.4, 1.2]]) line(ctx, x0, y0, x1, y1, 0.4, '#efe6d4');
      return;
    }
    bitten(ctx, biteRow(n, -3.6, 1.4, -0.3, 0.6), 1.2, () => {
    const leg = (x0, y0, x1, y1) => { line(ctx, x0, y0, x1, y1, 1.3, dim(skin, 0.1)); line(ctx, x1, y1, x1 + (x1 - x0) * 0.35, y1 + (y1 - y0) * 0.35, 0.45, '#f6eee0'); };
    if (!p.torn) leg(1.4, 0.6, 3.2, 1.8);   // torn: that drumstick has been pulled off (the goldfish's share)
    leg(-1.2, 0.9, -2.6, 2.2);
    shape(ctx, lin(ctx, 0, -2.4, 0, 1.6, [[0, lit(skin, 0.3)], [0.55, skin], [1, dim(skin, 0.25)]]), c => blob(c, [[-3.4, 0.4], [-3, -1.4], [-0.6, -2.4], [2.4, -2.1], [3.6, -0.4], [2.2, 1.4], [-1.6, 1.6]]));
    if (INK) return;
    curve(ctx, 0.2, dim(skin, 0.3), c => { c.moveTo(-1.6, -0.6); c.quadraticCurveTo(0.2, 0.4, 1.8, -0.4); });
    for (let i = 0; i < 8; i++) ell(ctx, -2.4 + seeded(i + 1200) * 5, -1.6 + seeded(i + 1300) * 2.4, 0.12, 0.12, 'rgba(120,70,40,0.35)');
    ell(ctx, -0.6, -1.5, 1.6, 0.45, 'rgba(255,255,255,0.45)', -0.15);
    });
  }, held ? PROP_SCALE * 0.7 : PROP_SCALE));
}
// Two forked sticks either side of the fire with a pole between them, and on it a whole roast hog
// with an apple in its mouth (cooked 0..1 from pink to crackling brown; eaten 0..1 down to the bones).
function drawSpit(ctx, C) {
  const p = W.props.spit;
  if (p.state === 'hidden') return;
  const x = p.x, y = p.y, k = PROP_SCALE, wood = W.time === 'night' ? '#5a4632' : '#8a6238';
  const top = y - 9.5 * k;
  inked(ctx, () => {
    for (const sx of [-10, 10]) { line(ctx, x + sx * k, y, x + sx * k, top, 0.9, wood); line(ctx, x + sx * k, top + 1.2, x + (sx - 1.4) * k, top - 1.4, 0.7, wood); line(ctx, x + sx * k, top + 1.2, x + (sx + 1.4) * k, top - 1.4, 0.7, wood); }
  });
  const eaten = p.eaten || 0, meat = mixHex('#e7a48e', '#8a4418', p.cooked || 0), turn = Math.sin(W.t * 1.6) * 0.15;
  // "bare": true is the spit without the hog, for something else to roast on it
  if (p.bare) { /* nothing on it but the pole */ }
  else if (eaten < 1) inked(ctx, () => scaled(ctx, x, top + 1.6 * k, () => {
    const sc = 1 - eaten * 0.75; ctx.scale(sc, sc);
    shape(ctx, lin(ctx, 0, -3.5 + turn, 0, 3.5, [[0, lit(meat, 0.3)], [0.5, meat], [1, dim(meat, 0.3)]]), c => blob(c, [[-7, 0.4], [-6, -2.6], [-1, -3.6], [4.4, -3], [7.2, -1], [7.4, 1.2], [4, 2.8], [-4.6, 2.6]]));
    line(ctx, -3.4, 2.2, -4.2, 4, 0.9, dim(meat, 0.15)); line(ctx, 3.2, 2.4, 4, 4.2, 0.9, dim(meat, 0.15));
    ell(ctx, 8.3, 0, 1.3, 1.3, '#d8322a');
    if (INK) return;
    ell(ctx, 8.1, -0.5, 0.4, 0.3, 'rgba(255,255,255,0.6)'); line(ctx, 8.3, -1.3, 8.6, -2.1, 0.25, '#5a3a1a');
    for (let i = 0; i < 5; i++) curve(ctx, 0.2, 'rgba(90,40,10,0.4)', c => { const sx = -4.5 + i * 2; c.moveTo(sx, -2.6); c.quadraticCurveTo(sx + 0.6, 0, sx, 2.2); });
    ell(ctx, -1, -2.2, 3.4, 0.7, 'rgba(255,240,200,0.45)', -0.05);
  }));
  else { // only the bones are left
    inked(ctx, () => scaled(ctx, x, top + 1.6 * k, () => { for (let i = 0; i < 4; i++) curve(ctx, 0.35, '#efe6d4', c => { const sx = -2.4 + i * 1.6; c.moveTo(sx, -1.6); c.quadraticCurveTo(sx + 0.8, 0, sx, 1.6); }); }));
  }
  line(ctx, x - 12 * k, top + 1.2, x + 12 * k, top + 1.2, 0.45, '#5a4632');
  drawBird(ctx, C, true);   // anything roasting on it
}

/* ------------------------------------------------------------ the lifeboat */
// An orange lifeboat with a white stripe, drawn side on at its waterline (y). "sink" (0..1+) lets the
// sea in: it settles lower and lower until it is gone. "far" draws a small one out on the horizon.
function drawLifeboat(ctx, C) {
  const p = W.props.lifeboat;
  if (p.state === 'hidden') return;
  const night = W.time === 'night', far = p.far || 0, k = far ? 0.22 : 1;
  const y = (far ? HORIZON + 1 : p.y) + (p.sink || 0) * 9, water = far ? HORIZON + 1.3 : SEA_Y;
  const hull = night ? '#a04a24' : '#e8642a', rim = night ? '#c8c0b0' : '#fbf6ea';
  ctx.save(); ctx.beginPath(); ctx.rect(view.left, view.top, view.vw, water + 0.6 - view.top); ctx.clip();
  inked(ctx, () => scaled(ctx, p.x, y, () => {
    ctx.scale(p.dir || 1, 1);
    const shapeHull = c => { c.moveTo(-14, -5); c.lineTo(14, -5.6); c.quadraticCurveTo(13, 1, 8, 3); c.lineTo(-9, 3); c.quadraticCurveTo(-13.5, 1, -14, -5); c.closePath(); };
    shape(ctx, lin(ctx, 0, -6, 0, 3, [[0, lit(hull, 0.2)], [0.5, hull], [1, dim(hull, 0.35)]]), shapeHull);
    if (INK) return;
    shape(ctx, rim, c => { c.moveTo(-13.8, -3.9); c.lineTo(13.8, -4.4); c.lineTo(13.6, -3.2); c.lineTo(-13.4, -2.8); c.closePath(); });
    shape(ctx, night ? '#5a4632' : '#9a6a3a', c => { c.moveTo(-13.6, -5); c.lineTo(13.8, -5.6); c.lineTo(13.4, -6.3); c.lineTo(-13.4, -5.7); c.closePath(); });
    for (const sx of [-8, 0, 8]) ell(ctx, sx, -1, 0.5, 0.5, '#3a2a1a');
    curve(ctx, 0.25, '#e8e2d0', c => { for (let i = 0; i < 5; i++) { c.moveTo(-10 + i * 5, -2.8); c.quadraticCurveTo(-7.5 + i * 5, -1.2, -5 + i * 5, -2.8); } });
    ell(ctx, -3, -4.6, 8, 0.4, 'rgba(255,255,255,0.35)');
  }, k * 1.05));
  ctx.restore();
  if (!far && !INK) { ctx.globalAlpha = 0.7; ell(ctx, p.x, water, 16 * (1 - Math.min(1, p.sink || 0) * 0.3), 1, C.foam); ctx.globalAlpha = 1; }
}
// Wilson's captain's hat, afloat on the water where the boat went down.
function drawFloatingHat(ctx, C) {
  const p = W.props.hat;
  if (p.state === 'hidden' || !CHAR || !CHAR.captainHat || !CHAR.captainHat.img) return;
  const H = CHAR.captainHat, u = CHAR.u * 1.05, y = SEA_Y + 0.6 + Math.sin(W.t * 2.2) * 0.4;
  ctx.save(); ctx.beginPath(); ctx.rect(view.left, view.top, view.vw, SEA_Y + 0.4 - view.top); ctx.clip();
  ctx.translate(p.x, y); ctx.rotate(Math.sin(W.t * 1.3) * 0.12); ctx.scale(u, u);
  ctx.drawImage(W.time === 'night' ? tinted(H.img, `brightness(${CHAR_NIGHT})`) : H.img, -H.w / 2, -H.h * 0.75);
  ctx.restore();
  ctx.globalAlpha = 0.7; ell(ctx, p.x, SEA_Y + 0.5, 6, 0.8, C.foam); ctx.globalAlpha = 1;
}
// A shirt button, flying.
function drawButton(ctx, C) {
  const p = W.props.button;
  if (p.state === 'hidden') return;
  inked(ctx, () => { ell(ctx, p.x, p.y, 1.1, 1.1, '#e9dcc0'); if (!INK) { ell(ctx, p.x - 0.3, p.y, 0.2, 0.2, '#6b5a40'); ell(ctx, p.x + 0.3, p.y, 0.2, 0.2, '#6b5a40'); } });
}
