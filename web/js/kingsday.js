'use strict';
/* Castaway Wilson - King's Day (kingsday.js, used by kings-day): the Dutch flag with an orange
   pennant on a pole sticking out of the palm the way Dutch houses fly theirs, a crate of beer, a
   paper crown.

   nlflag (a prop; state 'rest' shows it). Numbers an episode can tweak:
     pole    0..1  the pole going up from Wilson's hand to its place, lashed to the trunk at an angle,
                   out over the sand on the left. Drawn in the palm's frame, so it sways with it.
     unfurl  0..1  the flag (red, white, blue) and the long orange pennant ("wimpel") unrolling
     wind    0..1  how hard they flap (default 0.5)
   beercrate (a prop): a yellow crate of beer, 24 brown bottles with caps. It floats (move with
     "float") and sits on the sand. 'taken' 0..24 bottles gone from it.
   beer (a prop): one bottle. 'open' true has its cap off (a little foam), 'level' 0..1 how much is
     left. Held, it goes to his mouth with the drink anim and tips up as he drinks.
   Anims: drink (standing: the bottle to his mouth, head back), drinkSit (the same, sitting),
     sway (a happy, slightly unsteady stand: one beer too many), hoist (both arms up, reaching for
     something high on the palm).
   Headwear: "crown", an orange paper crown (use it in a change outfit:
     { "into": { "coat": "#f08a1a", "hat": "crown" } }).
   Think icon: "nlflag" (the flag on a little pole). */

W.props.nlflag = { kind: 'nlflag', state: 'hidden', x: 0, y: 0, pole: 0, unfurl: 0, wind: 0.5 };
W.props.beercrate = { kind: 'beercrate', state: 'hidden', x: 0, y: GROUND, rot: 0, taken: 0, water: null };
W.props.beer = { kind: 'beer', state: 'hidden', x: 0, y: GROUND, rot: 0, open: false, level: 1 };
Object.assign(REST_HEIGHT, { nlflag: 0, beercrate: 0, beer: 0.8 });
const NL = { red: '#c8202e', white: '#f6f4ee', blue: '#21468b', orange: '#f68a1e' };

function resetKingsday() {
  Object.assign(W.props.nlflag, { state: 'hidden', pole: 0, unfurl: 0, wind: 0.5 });
  Object.assign(W.props.beercrate, { state: 'hidden', rot: 0, taken: 0, water: null });
  Object.assign(W.props.beer, { state: 'hidden', rot: 0, open: false, level: 1 });
}

Object.assign(ANIMS, {
  drink: t => { const c = (t % 2.2) / 2.2, up = c < 0.25 ? ease(c / 0.25) : c < 0.7 ? 1 : 1 - ease((c - 0.7) / 0.3);
    return { armL: 0.15, armR: 1.1, reachR: 'mouth', awayR: 1 - up, head: 0.05 + 0.32 * up, lean: -0.08 * up, eyes: up > 0.8 ? 'closed' : 'open', mouth: up > 0.5 ? 'o' : 'smile' }; },
  drinkSit: t => { const c = (t % 2.2) / 2.2, up = c < 0.25 ? ease(c / 0.25) : c < 0.7 ? 1 : 1 - ease((c - 0.7) / 0.3);
    return Object.assign({}, SIT, { lean: -0.05 - 0.08 * up, armL: 0.4, armR: 1.1, reachR: 'mouth', awayR: 1 - up, head: 0.05 + 0.3 * up, eyes: up > 0.8 ? 'closed' : 'open', mouth: up > 0.5 ? 'o' : 'smile' }); },
  sway: t => ({ lean: 0.12 * Math.sin(t * 2.2), dx: Math.sin(t * 2.2) * 1.2, head: 0.12 * Math.sin(t * 2.2 + 0.8), armL: 0.5 + 0.2 * Math.sin(t * 2.2), armR: 0.6 - 0.2 * Math.sin(t * 2.2), mouth: 'smile', eyes: Math.sin(t * 1.3) > 0.7 ? 'closed' : 'open' }),
  hoist: t => ({ armL: 2.9 + 0.05 * Math.sin(t * 9), armR: 3.05 + 0.05 * Math.sin(t * 9 + 1), bendL: 0.2, bendR: 0.2, lean: -0.12, lift: 0.6, head: 0.35, mouth: 'flat' })
});

SITTING.push('drinkSit');   // so rise and the stash know he is sitting

/* ------------------------------------------------------------ the flag on the palm */
// In the palm frame (as xmas.js): where the pole is lashed to the trunk, and its angle and length.
const NLFLAG = { y: -22, ang: -2.62, len: 38, hoistAt: 0.4, drop: 14 };
function nlPole() {
  const tr = trunkAtRow(NLFLAG.y), base = { x: tr.x - tr.w * 0.6, y: NLFLAG.y };
  const dir = { x: Math.cos(NLFLAG.ang), y: Math.sin(NLFLAG.ang) };
  return { base, dir, at: u => ({ x: base.x + dir.x * NLFLAG.len * u, y: base.y + dir.y * NLFLAG.len * u }) };
}
function drawNlFlag(ctx, C) {
  const p = W.props.nlflag;
  if (p.state === 'hidden' || W.palm.gone || (W.palm.grow ?? 1) < 0.99) return;
  const a = art(), night = W.time === 'night', N = c => night ? mixHex(c, '#0c1840', 0.32) : c, hand = W.wilson.rig.armR.e;
  const pole = clamp(p.pole || 0, 0, 1), un = ease(clamp(p.unfurl || 0, 0, 1)), wind = p.wind ?? 0.5;
  ctx.save(); ctx.translate(a.pivot.x, a.pivot.y + palmFall().drop); ctx.rotate(palmAngle());
  const P = nlPole();
  // on its way up from his hand: the pole flies to its place along an arc
  let off = { x: 0, y: 0 }, spin = 0;
  if (pole < 1) {
    const h = palmToLocal(hand), mid = P.at(0.5), e = ease(pole);
    off = { x: (h.x - mid.x) * (1 - e), y: (h.y - mid.y) * (1 - e) - Math.sin(pole * Math.PI) * 10 };
    spin = (1 - e) * 0.9;
  }
  ctx.translate(off.x, off.y);
  if (spin) { const m = P.at(0.5); ctx.translate(m.x, m.y); ctx.rotate(spin); ctx.translate(-m.x, -m.y); }
  const tip = P.at(1), s0 = P.at(NLFLAG.hoistAt);
  // the flag: its hoist edge along the outer part of the pole, hanging down, rippling in the wind
  if (un > 0.02) {
    const len = Math.hypot(tip.x - s0.x, tip.y - s0.y), H = NLFLAG.drop * un;
    const pt = (u, v) => {   // u along the pole (0 at the hoist start, 1 at the tip), v down the flag 0..1
      const q = { x: lerp(s0.x, tip.x, u), y: lerp(s0.y, tip.y, u) };
      const wv = Math.sin(W.t * (4 + wind * 5) - u * 5 - v * 3) * (0.6 + wind * 1.6) * v;
      return { x: q.x + wv + v * (1 - u) * 1.5 * wind, y: q.y + v * H + Math.cos(W.t * 3 + u * 4) * 0.3 * v };
    };
    const band = (v0, v1, col) => {
      ctx.beginPath();
      for (let i = 0; i <= 12; i++) { const q = pt(i / 12, v0); ctx[i ? 'lineTo' : 'moveTo'](q.x, q.y); }
      for (let i = 12; i >= 0; i--) { const q = pt(i / 12, v1); ctx.lineTo(q.x, q.y); }
      ctx.closePath(); ctx.fillStyle = col; ctx.fill();
    };
    if (INK_W > 0) { ctx.save(); ctx.lineJoin = 'round'; ctx.strokeStyle = INK_COL; ctx.lineWidth = INK_W * 2; ctx.beginPath(); for (let i = 0; i <= 12; i++) { const q = pt(i / 12, 0); ctx[i ? 'lineTo' : 'moveTo'](q.x, q.y); } for (let i = 12; i >= 0; i--) { const q = pt(i / 12, 1); ctx.lineTo(q.x, q.y); } ctx.closePath(); ctx.stroke(); ctx.restore(); }
    band(0, 1 / 3 + 0.01, N(NL.red)); band(1 / 3, 2 / 3 + 0.01, N(NL.white)); band(2 / 3, 1, N(NL.blue));
    // a little shade in the folds
    ctx.globalAlpha = 0.18; for (let i = 0; i < 4; i++) { const u = 0.15 + i * 0.25, q0 = pt(u, 0), q1 = pt(u, 1); curve(ctx, 1.1, '#000000', c => { c.moveTo(q0.x, q0.y); c.lineTo(q1.x, q1.y); }); } ctx.globalAlpha = 1;
    // the wimpel: a long orange pennant from the tip, streaming out and down (not on 5 May: "wimpel": false)
    if (p.wimpel !== false) {
    const W2 = 30 * un;
    const wp = (u, side) => {
      const w = Math.sin(W.t * (5 + wind * 4) - u * 6) * (0.5 + 2.4 * u) * (0.4 + wind);
      return { x: tip.x - u * W2 * 0.45 + w * 0.6 + side * (1 - u * 0.85) * 2, y: tip.y + u * W2 };
    };
    ctx.beginPath();
    for (let i = 0; i <= 14; i++) { const q = wp(i / 14, -1); ctx[i ? 'lineTo' : 'moveTo'](q.x, q.y); }
    for (let i = 14; i >= 0; i--) { const q = wp(i / 14, 1); ctx.lineTo(q.x, q.y); }
    ctx.closePath();
    if (INK_W > 0) { ctx.strokeStyle = INK_COL; ctx.lineWidth = INK_W * 2; ctx.stroke(); }
    ctx.fillStyle = N(NL.orange); ctx.fill();
    }
  }
  // the pole, a white-and-red striped flagpole with a gold knob, and the rope lashing it to the trunk
  line(ctx, P.base.x, P.base.y, tip.x, tip.y, 1.1, INK_W > 0 ? INK_COL : '#000');
  line(ctx, P.base.x, P.base.y, tip.x, tip.y, 0.8, N('#f4f0e4'));
  for (let i = 0; i < 6; i++) { const q0 = P.at(i / 6), q1 = P.at(i / 6 + 0.06); line(ctx, q0.x, q0.y, q1.x, q1.y, 0.8, N('#c8202e')); }
  ell(ctx, tip.x, tip.y, 0.9, 0.9, N('#e8b838'));
  if (pole > 0.98) {
    const b = P.base;
    curve(ctx, 0.35, N('#a88a5a'), c => { for (let i = 0; i < 3; i++) { c.moveTo(b.x - 0.6, b.y - 1 + i * 0.8); c.lineTo(b.x + 5, b.y - 0.6 + i * 0.8); } });
  }
  ctx.restore();
}

/* ------------------------------------------------------------ the beer */
function drawBeerBottle(ctx, x, y, rot, p, k) {
  const night = W.time === 'night', glass = night ? '#3a2410' : '#6a3a12';
  inked(ctx, () => scaled(ctx, x, y, () => {
    ctx.rotate(rot);
    // along +x from the base to the neck, about 5 long
    const b = c => { c.moveTo(-2.6, -0.8); c.lineTo(0.6, -0.8); c.quadraticCurveTo(1.4, -0.8, 1.7, -0.36); c.lineTo(2.5, -0.33); c.lineTo(2.5, 0.33); c.lineTo(1.7, 0.36); c.quadraticCurveTo(1.4, 0.8, 0.6, 0.8); c.lineTo(-2.6, 0.8); c.closePath(); };
    shape(ctx, glass, b);
    if (INK) return;
    rect(ctx, -1.8, -0.8, 1.9, 1.6, '#f4e4b0'); ell(ctx, -0.85, 0, 0.5, 0.55, '#c8202e');
    if (!p.open) rect(ctx, 2.5, -0.42, 0.35, 0.84, '#e8b838');
    else if ((p.level ?? 1) > 0.05) ell(ctx, 2.75, 0, 0.35, 0.45, 'rgba(255,255,255,0.85)');
    curve(ctx, 0.18, 'rgba(255,255,255,0.45)', c => { c.moveTo(-2.4, -0.5); c.lineTo(0.5, -0.5); });
  }, k));
}
// Upright in his fist; tipped up, neck to his lips, as his hand comes to his mouth (drink).
function beerRot(p) {
  if (p.state !== 'held') return p.rot ?? -Math.PI / 2;
  const r = W.wilson.rig, m = r.mouth || r.nose, h = r.armR.e, d = r.d || 1;
  const close = clamp(1 - (Math.hypot(h.x - m.x, h.y - m.y) - 2) / 8, 0, 1);
  return lerp(-Math.PI / 2, d > 0 ? -Math.PI - 0.4 : 0.4, ease(close));
}
function drawBeer(ctx, C) {
  const p = W.props.beer;
  if (p.state === 'hidden' || !drawNow(p)) return;
  const h = W.wilson.rig.armR.e, q = p.state === 'held' ? { x: h.x, y: h.y - 0.4 } : { x: p.x, y: p.y };
  drawBeerBottle(ctx, q.x, q.y, beerRot(p), p, PROP_SCALE * 0.9);
}
function drawBeerCrate(ctx, C) {
  const p = W.props.beercrate;
  if (p.state === 'hidden') return;
  const night = W.time === 'night', N = c => night ? mixHex(c, '#0c1840', 0.3) : c, wet = p.state === 'float' || p.water;
  const y = p.y + (wet ? Math.sin(W.t * 2) * 0.3 : 0);
  ctx.save();
  if (wet) { ctx.beginPath(); ctx.rect(view.left, view.top, view.vw, y + 0.6 - view.top); ctx.clip(); }
  inked(ctx, () => scaled(ctx, p.x, y, () => {
    // the bottles standing in it, caps showing, then the crate's front
    const left = 24 - Math.floor(clamp(p.taken || 0, 0, 24));
    for (let i = 0; i < 6; i++) if (i < left / 4) { shape(ctx, N('#5a3210'), c => { c.rect(-4.6 + i * 1.8, -6.2, 1.1, 2.4); }); if (!INK) rect(ctx, -4.6 + i * 1.8, -6.6, 1.1, 0.5, N('#e8b838')); }
    shape(ctx, N('#f2c62a'), c => { c.rect(-5.6, -4.4, 11.2, 4.4); });
    if (INK) return;
    rect(ctx, -5.6, -4.4, 11.2, 0.7, N('#d8a818'));
    for (const sx of [-3.8, 3]) rect(ctx, sx, -3.3, 0.8, 2.2, N('#c89818'));
    text(ctx, 'BIER', -0.2, -2.1, 1.7, N('#8a1a14'), 'Impact, sans-serif');
  }, PROP_SCALE));
  ctx.restore();
  if (wet && !INK) { ctx.globalAlpha = 0.7; ell(ctx, p.x, p.y + 0.5, 10, 0.9, C.foam); ctx.globalAlpha = 1; }
}

/* ------------------------------------------------------------ the crown, the icon */
// Drawn in head-sprite pixels (see headwear in wilson.js), like the outfit hats.
function crownHat(ctx, s) {
  const cx = s.cx, cy = s.cy, outline = (fill, w = 2) => { ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = '#140c08'; ctx.lineWidth = w; ctx.stroke(); };
  ctx.beginPath(); ctx.moveTo(cx - 64, cy - 2); ctx.lineTo(cx - 70, cy - 66); ctx.lineTo(cx - 40, cy - 36); ctx.lineTo(cx - 18, cy - 80); ctx.lineTo(cx + 4, cy - 38);
  ctx.lineTo(cx + 26, cy - 82); ctx.lineTo(cx + 44, cy - 36); ctx.lineTo(cx + 72, cy - 66); ctx.lineTo(cx + 64, cy - 2); ctx.closePath(); outline(NL.orange);
  ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(cx - 60, cy - 26, 120, 8);
  for (const [x, y, col] of [[-70, -66, '#f6f4ee'], [-18, -80, '#f6f4ee'], [26, -82, '#f6f4ee'], [72, -66, '#f6f4ee']]) { ctx.beginPath(); ctx.arc(cx + x, cy + y, 7, 0, TAU); outline(col, 1.6); }
  for (const [x, col] of [[-36, NL.red], [4, NL.white], [42, NL.blue]]) { ctx.beginPath(); ctx.ellipse(cx + x, cy - 14, 8, 6, 0, 0, TAU); outline(col, 1.6); }
}
function drawKingsdayIcon(ctx, b, t) {
  if (b.icon !== 'nlflag') return false;
  line(ctx, -3.6, 4.4, -3.6, -4.6, 0.45, '#6b4a2a');
  const wv = i => Math.sin(t * 5 - i) * 0.35;
  const band = (y0, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-3.4, y0 + wv(0)); ctx.lineTo(3.8, y0 + wv(3)); ctx.lineTo(3.8, y0 + 1.6 + wv(3)); ctx.lineTo(-3.4, y0 + 1.6 + wv(0)); ctx.closePath(); ctx.fill(); };
  band(-4.4, NL.red); band(-2.8, NL.white); band(-1.2, NL.blue);
  ctx.strokeStyle = NL.orange; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(-3.4, -4.6); ctx.quadraticCurveTo(0, -5.4 + wv(1), 4.6, -4.8 + wv(4)); ctx.stroke();
  return true;
}

/* ------------------------------------------------------------ hooks */
function drawKingsdayPalm(ctx, C) { drawNlFlag(ctx, C); }
function drawKingsdayProps(ctx, C) { drawBeerCrate(ctx, C); drawBeer(ctx, C); }
function drawKingsdayHeld(ctx, C) { drawBeer(ctx, C); }
