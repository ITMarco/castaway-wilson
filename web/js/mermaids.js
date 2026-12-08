'use strict';
/* Castaway Wilson - mermaids, and the one who looks after them.
   Two mermaids sun themselves on a rock far out at sea ('mermaids', an animal: x, view, peek,
   dive). Through Wilson's binoculars we see them up close in a binocular view: two linked circles
   (view 0..1 opens it). Then the sea god rises up in front of them in that view (peek 0..1), and
   for real beside the island ('poseidon', an animal: x, rise 0..1, reach 0..1, wag, hold): he reaches
   over, plucks the binoculars off Wilson's face (hold) and sinks away with them. Our own designs. */

const MERMAID_HAIR = ['#d8452a', '#f0c040'], POSEIDON_K = 0.62;

/* ------------------------------------------------------------ a mermaid */
// Sitting on a rock, side on, facing +x, origin where she sits; about 20 units tall at k = 1.
// wave: her near arm waves above her head (0..1); hair: colour.
function drawMermaid(ctx, x, y, k, dir, hair, t, wave) {
  const skin = nc('#f3c3a0'), tail = nc('#2fa58e'), tailDk = nc('#1d7466'), shell = nc('#f08aa8');
  const fl = Math.sin(t * 2.6) * 0.18, sw = Math.sin(t * 1.7) * 0.6;
  inked(ctx, () => scaled(ctx, x, y, () => {
    ctx.scale(dir, 1);
    // hair falling down her back (behind her)
    shape(ctx, nc(hair), c => { c.moveTo(1, -18.5); c.quadraticCurveTo(-5 + sw, -15, -4.5 + sw, -6); c.quadraticCurveTo(-3.5 + sw * 1.4, -1.5, -1.2, -3); c.quadraticCurveTo(-1.5, -9, -0.5, -12); c.quadraticCurveTo(0.5, -14, 2.2, -14.5); c.closePath(); });
    // the tail: down over the edge of the rock, curling up to a fin
    shape(ctx, lin(ctx, 0, -2, 0, 9, [[0, lit(tail, 0.15)], [1, tailDk]]), c => { c.moveTo(-2.4, -1.2); c.quadraticCurveTo(-1, 7, 7, 6.5); c.quadraticCurveTo(10.5, 6, 12, 3.2); c.lineTo(12.8, 4.2); c.quadraticCurveTo(11, 8, 7, 8.6); c.quadraticCurveTo(-3.2, 9, -3.4, 0); c.closePath(); });
    ctx.save(); ctx.translate(12.3, 3.6); ctx.rotate(-0.5 + fl);
    shape(ctx, nc('#5cc8b0'), c => { c.moveTo(0, 0); c.quadraticCurveTo(2.5, -4.5, 5.2, -4.2); c.quadraticCurveTo(3.2, -1.5, 3.6, 0.6); c.quadraticCurveTo(4.6, 3.6, 2.6, 4.6); c.quadraticCurveTo(1.5, 1.8, 0, 0.8); c.closePath(); });
    ctx.restore();
    if (!INK) { ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 0.25; for (let i = 0; i < 6; i++) { const u = i / 6; ctx.beginPath(); ctx.arc(-1.8 + u * 9, 2.5 + u * 3.6 - u * u * 2.5, 0.9, 0.2, Math.PI - 0.2); ctx.stroke(); } }
    // torso, hips into the tail
    shape(ctx, lin(ctx, -2, -12, 3, -1, [[0, lit(skin, 0.1)], [1, dim(skin, 0.12)]]), c => { c.moveTo(-2.4, -0.6); c.quadraticCurveTo(-1.6, -6, -1.6, -8); c.quadraticCurveTo(-1.6, -12, 0.2, -12.4); c.lineTo(2.2, -12.4); c.quadraticCurveTo(3.4, -11, 2.8, -8.6); c.quadraticCurveTo(1.4, -5.5, 2.4, -1); c.closePath(); });
    // the seashell top
    for (const [sx, sy, s] of [[2.6, -9.2, 1], [1.2, -9.4, 0.85]]) shape(ctx, s < 1 ? dim(shell, 0.15) : shell, c => { c.moveTo(sx - 1.4 * s, sy + 0.4); c.quadraticCurveTo(sx - 1.2 * s, sy - 1.6 * s, sx, sy - 1.7 * s); c.quadraticCurveTo(sx + 1.4 * s, sy - 1.5 * s, sx + 1.4 * s, sy + 0.4); c.quadraticCurveTo(sx, sy + 1 * s, sx - 1.4 * s, sy + 0.4); c.closePath(); });
    if (!INK) for (let i = -1; i <= 1; i++) line(ctx, 2.6, -8.6, 2.6 + i * 0.7, -10.6, 0.15, dim(shell, 0.35));
    // neck and head
    rect(ctx, 0.4, -13.8, 1.4, 1.8, skin);
    ell(ctx, 1.4, -16, 3, 3.2, skin);
    ell(ctx, 4.1, -15.6, 0.7, 0.55, skin);
    if (!INK) { ell(ctx, 2.9, -16.6, 0.45, 0.6, '#1a0e08'); ell(ctx, 3.05, -16.8, 0.15, 0.18, '#ffffff'); curve(ctx, 0.3, '#1a0e08', c => { c.moveTo(2.2, -17.6); c.lineTo(3.3, -17.9); }); ell(ctx, 2.2, -15, 0.8, 0.5, 'rgba(240,110,110,0.45)'); curve(ctx, 0.3, '#b23a3a', c => c.arc(3.1, -14.9, 0.8, 0.3, 1.6)); }
    // the hair on top: a fringe and long waves over the shoulder
    shape(ctx, nc(hair), c => { c.moveTo(-1.6, -15); c.quadraticCurveTo(-1.6, -19.6, 2, -19.4); c.quadraticCurveTo(4.6, -19, 4.3, -17.2); c.quadraticCurveTo(2.6, -18.2, 1.4, -17.4); c.quadraticCurveTo(0.6, -15.4, 0.4, -12.8); c.quadraticCurveTo(-0.8, -11, -1.2, -12.6); c.closePath(); });
    if (!INK) { ell(ctx, 4.3, -17.2, 0.9, 0.7, nc('#ffffff')); ell(ctx, 4.3, -17.2, 0.45, 0.35, nc('#f07aa0')); }
    // her arm: resting on the rock, or waving
    const a = wave ? 2.6 + 0.35 * Math.sin(t * 9) : 0.35, e = { x: 1 + Math.sin(a) * 4, y: -11.5 + Math.cos(a) * 4 }, h = { x: e.x + Math.sin(a + (wave ? 0.3 : 0.6)) * 3.6, y: e.y + Math.cos(a + (wave ? 0.3 : 0.6)) * 3.6 };
    line(ctx, 1, -11.5, e.x, e.y, 1.2, skin); line(ctx, e.x, e.y, h.x, h.y, 1.05, skin); ell(ctx, h.x, h.y, 0.75, 0.75, skin);
  }, k));
}
// The rock they sit on.
function drawMerRock(ctx, x, y, k) {
  inked(ctx, () => scaled(ctx, x, y, () => {
    shape(ctx, lin(ctx, 0, -2, 0, 8, [[0, nc('#9aa0a4')], [1, nc('#4e5458')]]), c => { c.moveTo(-14, 8); c.quadraticCurveTo(-13, -1, -6, -1.6); c.quadraticCurveTo(0, -3.4, 6, -1.4); c.quadraticCurveTo(13, -0.4, 15, 8); c.closePath(); });
    if (!INK) { ell(ctx, -3, -0.6, 5, 0.9, 'rgba(255,255,255,0.25)'); ell(ctx, 8, 3, 2, 1.2, nc('#5f8a3a')); }
  }, k));
}

/* ------------------------------------------------------------ Poseidon */
// The sea god, risen from the water to his waist, facing +x: sea-green skin, a great white beard
// and mane, a gold crown and trident, and a face like thunder. Origin at the waterline; about 110
// units tall at k = 1. hand: where his near hand is, in his own units (null: on his hip).
function drawPoseidon(ctx, x, y, k, dir, p, part, handAt) {
  const skin = nc('#5fae9e'), skinDk = nc('#3d7f72'), white = nc('#f4f4f0'), gold = nc('#e8b830'), t = W.t;
  const rise = ease(clamp(p.rise ?? 1, 0, 1)), dy = (1 - rise) * 120;
  scaled(ctx, x, y, () => {
    ctx.scale(dir, 1); ctx.translate(0, dy);
    if (part === 'arm') { inked(ctx, () => poseidonArm(ctx, p, handAt, skin)); return; }
    inked(ctx, () => {
      // the trident in his far hand, then the far arm holding it
      line(ctx, -30, 20, -30, -112, 2.4, nc('#c98f1e'));
      shape(ctx, gold, c => { c.moveTo(-40, -112); c.lineTo(-40, -124); c.lineTo(-38, -120); c.quadraticCurveTo(-36, -110, -31.2, -110); c.lineTo(-31.2, -130); c.lineTo(-30, -126); c.lineTo(-28.8, -130); c.lineTo(-28.8, -110); c.quadraticCurveTo(-24, -110, -22, -120); c.lineTo(-20, -124); c.lineTo(-20, -112); c.quadraticCurveTo(-24, -105, -30, -104); c.quadraticCurveTo(-36, -105, -40, -112); c.closePath(); });
      line(ctx, -18, -50, -26, -34, 9, skinDk); line(ctx, -26, -34, -30, -52, 8, skinDk); ell(ctx, -30, -53, 5, 4.5, skinDk);
      // the mane behind his head
      shape(ctx, dim(white, 0.08), c => { c.moveTo(-6, -92); for (let i = 0; i < 6; i++) { const yy = -88 + i * 9, sw = Math.sin(t * 2 + i) * 1.5; c.quadraticCurveTo(-22 + sw, yy + 2, -14 + sw, yy + 6); } c.lineTo(-4, -40); c.closePath(); });
      // the torso, chest and belly, rising out of the water
      shape(ctx, lin(ctx, -24, -60, 24, 0, [[0, lit(skin, 0.15)], [0.6, skin], [1, skinDk]]), c => { c.moveTo(-17, 4); c.quadraticCurveTo(-21, -22, -24, -48); c.quadraticCurveTo(-22, -60, -6, -62); c.lineTo(10, -62); c.quadraticCurveTo(26, -58, 24, -44); c.quadraticCurveTo(20, -22, 18, 4); c.closePath(); });
      if (!INK) { curve(ctx, 0.8, skinDk, c => { c.moveTo(2, -44); c.quadraticCurveTo(10, -38, 20, -42); }); curve(ctx, 0.8, skinDk, c => { c.moveTo(-14, -44); c.quadraticCurveTo(-6, -38, 0, -42); }); for (let i = 0; i < 3; i++) curve(ctx, 0.6, skinDk, c => { c.moveTo(-2, -30 + i * 8); c.lineTo(8, -30 + i * 8); }); }
      // neck and head
      rect(ctx, -4, -72, 12, 12, skin);
      ell(ctx, 2, -80, 13, 14, skin);
      ell(ctx, 15, -78, 4.5, 3.2, skin);               // a big nose
      // the beard: a great white wavy fall over his chest
      shape(ctx, white, c => { c.moveTo(-6, -76); c.quadraticCurveTo(-8, -60, -4, -46); for (let i = 0; i < 4; i++) { const xx = -2 + i * 5, sw = Math.sin(t * 2.4 + i) * 0.8; c.quadraticCurveTo(xx + 1 + sw, -38 + (i % 2) * 3, xx + 4, -44); } c.quadraticCurveTo(20, -56, 15, -72); c.quadraticCurveTo(8, -68, 2, -70); c.closePath(); });
      // the crown
      shape(ctx, lin(ctx, 0, -104, 0, -90, [[0, lit(gold, 0.3)], [1, dim(gold, 0.2)]]), c => { c.moveTo(-10, -90); c.lineTo(-11, -100); c.lineTo(-7, -95); c.lineTo(-4, -106); c.lineTo(0, -96); c.lineTo(4, -108); c.lineTo(8, -96); c.lineTo(12, -104); c.lineTo(13, -94); c.lineTo(14, -90); c.closePath(); });
    });
    if (!INK) {
      // the angry face: a brow like a thundercloud, a glaring eye, a scowl in the beard
      ell(ctx, 4, -101, 1.6, 1.6, nc('#3aa0e0')); ell(ctx, 10, -98.5, 1.2, 1.2, nc('#e04040'));
      ell(ctx, 8.5, -82, 3, 2.6, '#ffffff'); ell(ctx, 10, -81.4, 1.3, 1.5, '#1a0e08'); ell(ctx, 10.4, -81.9, 0.4, 0.4, '#ffffff');
      line(ctx, 2.5, -88.5, 14, -84, 3, nc('#e6e6e0')); line(ctx, 2.5, -88.5, 14, -84, 1, '#3a3a36');
      curve(ctx, 1.2, '#5a2018', c => { c.moveTo(8, -67); c.quadraticCurveTo(12, -70, 16, -67); });
      ell(ctx, -3, -79, 3, 3.6, dim(skin, 0.1));     // his ear, in the mane
    }
    // the water he rises from: streams running off him while he comes up
    if (!INK && rise < 0.999 && rise > 0.02) { ctx.globalAlpha = 0.7; for (let i = 0; i < 5; i++) { const xx = -16 + i * 8; line(ctx, xx, -50 + ((t * 40 + i * 13) % 40), xx + 0.5, -40 + ((t * 40 + i * 13) % 40), 1.2, '#e8f6ff'); } ctx.globalAlpha = 1; }
  }, k);
}
// His near arm, drawn after Wilson so it can reach across him: on his hip, wagging a finger, or
// reaching for the binoculars; and what he holds.
function poseidonArm(ctx, p, H, skin) {
  const S = { x: 16, y: -54 };
  let h = H;
  if (!h) { const w = p.wag || 0; h = w > 0.01 ? { x: 30, y: -86 + Math.sin(W.t * 14) * 2 * w } : { x: 22, y: -22 }; }
  const mx = (S.x + h.x) / 2, my = (S.y + h.y) / 2, dx = h.x - S.x, dy = h.y - S.y, l = Math.hypot(dx, dy) || 1;
  const bend = Math.max(0, 40 - l) * 0.5, e = { x: mx + dy / l * bend, y: my - dx / l * bend * -1 };
  line(ctx, S.x, S.y, e.x, e.y, 9, skin); line(ctx, e.x, e.y, h.x, h.y, 8, skin);
  ell(ctx, h.x, h.y, 5, 4.5, skin);
  if (p.wag > 0.01 && !H) line(ctx, h.x + 1, h.y - 3, h.x + 2 + Math.sin(W.t * 14) * 1.5, h.y - 10, 2.2, skin);   // the finger
  if (p.hold && !INK) drawBinocs(ctx, h.x + 2, h.y - 2, 3.2);
}
// A pair of binoculars on their own (in his hand).
function drawBinocs(ctx, x, y, k) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  for (const yy of [-0.9, 0.9]) { ctx.fillStyle = '#2b2f35'; ctx.fillRect(-1.6, yy - 0.8, 3.4, 1.6); ctx.strokeStyle = '#08090b'; ctx.lineWidth = 0.25; ctx.strokeRect(-1.6, yy - 0.8, 3.4, 1.6); ctx.fillStyle = '#5d86a8'; ctx.beginPath(); ctx.ellipse(1.8, yy, 0.3, 0.8, 0, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#1b1d21'; ctx.fillRect(-0.3, -0.3, 1, 0.6);
  ctx.restore();
}

/* ------------------------------------------------------------ in the world */
function poseidonBase() { const p = W.animals.poseidon; return { x: p.x, y: GROUND + 3 }; }
// Where his near hand reaches to: the binoculars at Wilson's eyes, in his own units.
function poseidonReach(p) {
  const r = p.reach || 0; if (r <= 0.001) return null;
  const b = poseidonBase(), k = POSEIDON_K, d = p.dir || 1, g = W.wilson.rig;
  const T = { x: g.eye.x + g.d * 2.6 * WILSON_SCALE, y: g.eye.y + 0.4 };
  const rest = p.wag > 0.01 ? { x: 30, y: -86 } : { x: 22, y: -22 };
  const rise = ease(clamp(p.rise ?? 1, 0, 1)), tl = { x: (T.x - b.x) / (k * d), y: (T.y - b.y) / k - (1 - rise) * 120 };
  const u = ease(clamp(r, 0, 1));
  return { x: lerp(rest.x, tl.x, u), y: lerp(rest.y, tl.y, u) };
}
function drawPoseidonWorld(ctx, part) {
  const p = W.animals.poseidon; if (!p.visible) return;
  const b = poseidonBase();
  ctx.save(); if (part !== 'arm') { ctx.beginPath(); ctx.rect(view.left, view.top, view.vw, b.y - view.top); ctx.clip(); }
  drawPoseidon(ctx, b.x, b.y, POSEIDON_K, p.dir || 1, p, part, poseidonReach(p));
  ctx.restore();
  if (part !== 'arm' && !INK && (p.rise ?? 1) > 0.02) { ctx.globalAlpha = 0.75; ell(ctx, b.x, b.y, 18, 1.6, '#f4fbff'); ctx.globalAlpha = 1; }
}
function drawMermaidsWorld(ctx) {
  const m = W.animals.mermaids; if (!m.visible) return;
  const y = HORIZON + 4, k = 0.32, dive = ease(clamp(m.dive || 0, 0, 1));
  drawMerRock(ctx, m.x, y + 1, k);
  ctx.save(); ctx.beginPath(); ctx.rect(view.left, view.top, view.vw, y + 1 - view.top); ctx.clip();
  drawMermaid(ctx, m.x - 2, y + dive * 9, k, 1, MERMAID_HAIR[0], W.t, false);
  drawMermaid(ctx, m.x + 2.5, y + dive * 9, k, -1, MERMAID_HAIR[1], W.t + 1.3, false);
  ctx.restore();
}

/* ------------------------------------------------------------ the binocular view */
// Two linked circles up in the sky: the mermaids close up on their rock, waving; then the sea god
// rises in front of them, glaring straight back.
function drawBinoView(ctx) {
  const m = W.animals.mermaids, v = m.view || 0; if (!m.visible || v < 0.01) return;
  const s = ease(clamp(v, 0, 1)), R = view.vh * 0.2 * s, cx = view.left + view.vw * 0.36, cy = view.top + view.vh * 0.3, o = R * 0.78;
  const lens = c => { c.moveTo(cx - o + R, cy); c.arc(cx - o, cy, R, 0, TAU); c.moveTo(cx + o + R, cy); c.arc(cx + o, cy, R, 0, TAU); };
  ctx.save();
  ctx.beginPath(); lens(ctx); ctx.lineWidth = Math.max(1, R * 0.1); ctx.strokeStyle = '#0d0f12'; ctx.stroke();
  ctx.beginPath(); lens(ctx); ctx.clip();
  // the scene: sky, the far sea, the rock and the mermaids, big
  const top = cy - R, hz = cy + R * 0.15, bot = cy + R;
  const night = W.time === 'night';
  ctx.fillStyle = lin(ctx, 0, top, 0, hz, night ? [[0, '#0f1a3a'], [1, '#3a5684']] : [[0, '#5aa6e8'], [1, '#bfe2f6']]); ctx.fillRect(cx - o - R, top, 2 * (o + R), hz - top);
  ctx.fillStyle = lin(ctx, 0, hz, 0, bot, [[0, nc('#2f7fb8')], [1, nc('#1a5a8c')]]); ctx.fillRect(cx - o - R, hz, 2 * (o + R), bot - hz);
  const K = R / 22, t = W.t, dive = ease(clamp(m.dive || 0, 0, 1));
  ctx.globalAlpha = 0.35; for (let i = 0; i < 9; i++) { const yy = hz + (i + 1) * (bot - hz) / 10, xx = cx - o - R + ((i * 37 + t * 6) % (2 * (o + R))); line(ctx, xx, yy, xx + K * 4, yy, K * 0.3, '#e8f6ff'); } ctx.globalAlpha = 1;
  const ry = hz + R * 0.32;
  drawMerRock(ctx, cx, ry, K * 1.5);
  ctx.save(); ctx.beginPath(); ctx.rect(cx - o - R, top, 2 * (o + R), ry + K * 9 - top); ctx.clip();
  drawMermaid(ctx, cx - K * 11, ry - K * 1.4 + dive * K * 30, K, 1, MERMAID_HAIR[0], t, true);
  drawMermaid(ctx, cx + K * 11, ry - K * 1.4 + dive * K * 30, K, -1, MERMAID_HAIR[1], t + 1.3, (t % 3) < 1.6);
  ctx.restore();
  // hearts drift up while all is well
  if ((m.peek || 0) < 0.05) for (let i = 0; i < 3; i++) { const u = ((t * 0.4 + i / 3) % 1); ctx.globalAlpha = 1 - u; heartAt(ctx, cx + (i - 1) * K * 8, ry - K * 22 - u * K * 14, K * 1.6); ctx.globalAlpha = 1; }
  // the sea god rising in front, glaring and wagging his finger
  const pk = m.peek || 0;
  if (pk > 0.01) { ctx.save(); drawPoseidon(ctx, cx + K * 2, bot + K * 4, K * 0.34, 1, { rise: pk, wag: 1 }, 'body'); drawPoseidon(ctx, cx + K * 2, bot + K * 4, K * 0.34, 1, { rise: pk, wag: 1 }, 'arm'); ctx.restore(); }
  // the glass: a soft dark edge
  const vg = ctx.createRadialGradient(cx, cy, R * 0.6, cx, cy, R * 1.9); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.55)'); ctx.fillStyle = vg; ctx.fillRect(cx - o - R, top, 2 * (o + R), 2 * R);
  ctx.restore();
  ctx.beginPath(); lens(ctx); ctx.lineWidth = Math.max(0.6, R * 0.05); ctx.strokeStyle = '#2b2f35'; ctx.stroke();
}
function heartAt(ctx, x, y, s) {
  ctx.fillStyle = '#e8405a'; ctx.beginPath(); ctx.moveTo(x, y + s * 0.9);
  ctx.bezierCurveTo(x - s * 1.4, y, x - s * 0.7, y - s * 1, x, y - s * 0.35); ctx.bezierCurveTo(x + s * 0.7, y - s * 1, x + s * 1.4, y, x, y + s * 0.9); ctx.fill();
}

/* ------------------------------------------------------------ simulate */
function updateMermaids(dt) {
  const p = W.animals.poseidon, g = W.wilson;
  if (!p.visible) return;
  // he takes the binoculars the moment his hand gets there
  if ((p.reach || 0) > 0.97 && !p.hold) {
    p.hold = true;
    if (g.anim === 'binoculars') setAnim(g, 'peerEmpty');
  }
  if ((p.rise ?? 1) > 0.05 && (p.rise ?? 1) < 0.97 && rnd() < dt * 6) fx('splash', { x: p.x + (rnd() - 0.5) * 20, y: GROUND + 3 });
}
