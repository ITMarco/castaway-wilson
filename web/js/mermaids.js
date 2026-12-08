'use strict';
/* Castaway Wilson - mermaids, and the one who looks after them.
   Two mermaids sun themselves on a rock far out at sea ('mermaids', an animal: x, view, peek,
   dive). Through Wilson's binoculars we see them up close in a binocular view: two linked circles
   (view 0..1 opens it). Then the sea god rises up in front of them in that view (peek 0..1), and
   for real beside the island ('poseidon', an animal: x, rise 0..1, reach 0..1, wag, hold): he reaches
   over, plucks the binoculars off Wilson's face (hold) and sinks away with them. Our own designs. */

const POSEIDON_K = 0.62;

/* ------------------------------------------------------------ the mermaids */
// Painted, from Marco's mermaid (web/art/mermaids.js, made by tools/make-mermaids.ps1): copper hair
// with a violet tail, blonde with a sea-teal tail, dark hair with a gold tail. Each is a body and a
// raised forearm, so she can wave around her elbow.
const MERMAIDS = ['copper', 'blonde', 'dark'];
const MER_IMG = {};
if (typeof MERMAID_ART !== 'undefined') for (const n of MERMAIDS) {
  const load = src => { const im = new Image(); im.src = src; return im; };
  MER_IMG[n] = { body: load(MERMAID_ART[n].body), arm: load(MERMAID_ART[n].arm) };
}
// One mermaid, her waist (the pearl belt) at x, y, h units from the top of her head to the tip of
// her fin. dir -1 mirrors her. wave 0..1 waves the raised hand; she bobs gently on her own clock t.
function drawMermaid(ctx, which, x, y, h, dir, t, wave) {
  const im = MER_IMG[which], A = MERMAID_ART; if (!im || !im.body.complete || !im.body.naturalWidth) return;
  const s = h / A.size[1], night = W.time === 'night';
  const pic = src => night ? tinted(src, `brightness(${CHAR_NIGHT}) saturate(0.8)`) : src;
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 1.6) * h * 0.006); ctx.scale(dir * s, s);
  ctx.rotate(Math.sin(t * 1.1) * 0.025);
  ctx.translate(-A.waist[0], -A.waist[1]);
  ctx.drawImage(pic(im.body), 0, 0);
  // the forearm, waving from the elbow
  const a = (wave || 0) * Math.sin(t * 7) * 0.22 - (wave || 0) * 0.05;
  ctx.translate(A.elbow[0], A.elbow[1]); ctx.rotate(a); ctx.translate(-A.elbow[0], -A.elbow[1]);
  ctx.drawImage(pic(im.arm), 0, 0);
  ctx.restore();
}
// The rock they lounge on: a weathered, wet dark stone with a sunlit top, weed and barnacles, the
// sea washing round its foot. Origin at the waterline, about 30 units wide at k = 1.
function drawMerRock(ctx, x, y, k, t) {
  const night = W.time === 'night', T = t || 0;
  scaled(ctx, x, y, () => {
    const body = c => { c.moveTo(-15, 1); c.bezierCurveTo(-15.5, -3, -12, -5.5, -9, -6); c.bezierCurveTo(-7, -8.6, -3, -9.4, 0, -8.6); c.bezierCurveTo(3, -9.8, 7.5, -8.4, 9, -6.2); c.bezierCurveTo(12.5, -5.4, 15.5, -2.6, 15.5, 1); c.closePath(); };
    // the stone, lit from above left
    ctx.beginPath(); body(ctx);
    const g = ctx.createRadialGradient(-5, -9, 1, 0, -3, 17);
    g.addColorStop(0, nc('#b8b0a2')); g.addColorStop(0.35, nc('#8a8478')); g.addColorStop(0.75, nc('#5a5850')); g.addColorStop(1, nc('#34363a'));
    ctx.fillStyle = g; ctx.fill();
    ctx.save(); ctx.beginPath(); body(ctx); ctx.clip();
    // facets and cracks
    ctx.fillStyle = 'rgba(20,22,26,0.28)';
    ctx.beginPath(); ctx.moveTo(1, -8.8); ctx.bezierCurveTo(2.5, -5, 6, -3, 15, -1); ctx.lineTo(16, 2); ctx.lineTo(3, 2); ctx.bezierCurveTo(2, -2, 0, -5, 1, -8.8); ctx.fill();
    ctx.fillStyle = 'rgba(255,250,235,0.16)';
    ctx.beginPath(); ctx.moveTo(-9, -6); ctx.bezierCurveTo(-6, -8, -2, -8.6, 0, -8.4); ctx.bezierCurveTo(-3, -7, -6, -5.6, -9, -6); ctx.fill();
    ctx.strokeStyle = 'rgba(20,20,24,0.45)'; ctx.lineWidth = 0.25; ctx.lineCap = 'round';
    for (const [x0, y0, x1, y1] of [[-7, -5.5, -5, -2.2], [-5, -2.2, -6.2, 0.6], [5, -7.6, 6.4, -5], [10, -4.6, 11.6, -1.4], [-12, -3, -10.4, -1]]) { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2 + 0.6, (y0 + y1) / 2, x1, y1); ctx.stroke(); }
    // the wet band near the water, and weed hanging in it
    const wet = ctx.createLinearGradient(0, -2.5, 0, 1); wet.addColorStop(0, 'rgba(10,20,26,0)'); wet.addColorStop(1, 'rgba(10,20,26,0.55)');
    ctx.fillStyle = wet; ctx.fillRect(-16, -2.5, 32, 4);
    // weed hanging limp in the wash: thin dark fronds
    ctx.strokeStyle = nc('#2c4a22'); ctx.lineCap = 'round';
    for (let i = 0; i < 14; i++) { const xx = -14 + i * 2.1 + Math.sin(i * 7) * 0.7, l = 0.8 + (i * 37 % 5) * 0.25; ctx.lineWidth = 0.22 + (i % 3) * 0.08; ctx.beginPath(); ctx.moveTo(xx, -1.2 - (i * 13 % 3) * 0.3); ctx.quadraticCurveTo(xx + 0.3 + Math.sin(T * 1.5 + i) * 0.2, -0.2, xx + 0.1, 1 + l * 0.2); ctx.stroke(); }
    // speckles of lichen and barnacle on the dry stone
    for (let i = 0; i < 26; i++) { const xx = -12 + (i * 53 % 25), yy = -7.5 + (i * 29 % 13) * 0.5; ctx.fillStyle = i % 3 ? 'rgba(235,228,210,0.35)' : 'rgba(150,150,90,0.3)'; ctx.beginPath(); ctx.ellipse(xx, yy, 0.22, 0.15, 0, 0, TAU); ctx.fill(); }
    ctx.restore();
    // the sea washing round its foot
    for (let i = 0; i < 3; i++) {
      const u = (T * 0.5 + i / 3) % 1;
      ctx.globalAlpha = (1 - u) * (night ? 0.45 : 0.7); ctx.strokeStyle = '#f2fbff'; ctx.lineWidth = 0.45;
      ctx.beginPath(); ctx.ellipse(0, 0.8, 15.5 + u * 4, 1.2 + u * 0.6, 0, Math.PI * 0.05, Math.PI * 0.95); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }, k);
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
// The three of them on their rock, its waterline at x, y, sized by K (the rock is 46 K wide): copper
// and blonde lounging on its shoulders with their tails draped down its sides, the dark-haired one
// leaning over the top behind. dive 0..1 slips them all under. Clipped at the water.
function drawMerGroup(ctx, x, y, K, t, dive, waves) {
  const mh = K * 23, sink = ease(clamp(dive || 0, 0, 1)) * K * 26;
  const water = () => { ctx.save(); ctx.beginPath(); ctx.rect(x - K * 60, y - K * 80, K * 120, K * 80 + K * 0.4); ctx.clip(); };
  water(); drawMermaid(ctx, 'dark', x + K * 1.5, y - K * 14.5 + sink, mh * 0.85, 1, t + 2.1, waves ? +((t + 1) % 4 < 1.5) : 0); ctx.restore();
  drawMerRock(ctx, x, y, K * 1.5, t);
  water();
  drawMermaid(ctx, 'copper', x - K * 9, y - K * 11 + sink, mh, -1, t, waves ? 1 : 0);
  drawMermaid(ctx, 'blonde', x + K * 9, y - K * 11 + sink, mh, 1, t + 1.3, waves && (t % 3) < 1.6 ? 1 : 0);
  ctx.restore();
}
function drawMermaidsWorld(ctx) {
  const m = W.animals.mermaids; if (!m.visible) return;
  drawMerGroup(ctx, m.x, HORIZON + 4.3, 0.22, W.t, m.dive, false);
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
  const K = R / 22, t = W.t, dive = ease(clamp(m.dive || 0, 0, 1));
  // the painting itself, magnified round the rock (the far rock is 0.22 K-units a world unit), soft as
  // through glass; its horizon on the lens horizon
  const a = art(), im = a.backdropImg, Lx = cx - o - R, Wd = 2 * (o + R);
  ctx.fillStyle = lin(ctx, 0, top, 0, hz, night ? [[0, '#0f1a3a'], [1, '#3a5684']] : [[0, '#5aa6e8'], [1, '#bfe2f6']]); ctx.fillRect(Lx, top, Wd, hz - top);
  ctx.fillStyle = lin(ctx, 0, hz, 0, bot, [[0, nc('#2f7fb8')], [1, nc('#1a5a8c')]]); ctx.fillRect(Lx, hz, Wd, bot - hz);
  if (im && im.complete && im.naturalWidth) {
    const sc = a.k * 0.22 / K, sw = Wd * sc, sh = 2 * R * sc;
    // (at night, clear of the moon's glitter on the water, which goes blocky this close)
    const moonPx = a.moonX !== undefined ? a.island.cx + (a.moonX - ISLAND.x) * a.k : -1e9;
    const sx = clamp(Math.max(a.island.cx + (m.x - ISLAND.x) * a.k - (cx - Lx) * sc, moonPx + a.k * 25), 0, a.size[0] - sw - 1);
    const sy = clamp(a.horizon - (hz - top) * sc, 0, a.size[1] - sh - 1);
    ctx.drawImage(im, sx, sy, sw, sh, Lx, top, Wd, 2 * R);
  }
  ctx.globalAlpha = 0.35; for (let i = 0; i < 9; i++) { const yy = hz + (i + 1) * (bot - hz) / 10, xx = cx - o - R + ((i * 37 + t * 6) % (2 * (o + R))); line(ctx, xx, yy, xx + K * 4, yy, K * 0.3, '#e8f6ff'); } ctx.globalAlpha = 1;
  const ry = hz + R * 0.32;
  drawMerGroup(ctx, cx, ry, K, t, dive, true);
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
