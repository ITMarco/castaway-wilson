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
// Painted rather than outlined: soft light from the upper left, shaded muscle, strands in the hair.

// A soft round patch of light or shade.
function glow(ctx, x, y, rx, ry, col, a) {
  ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = a; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, TAU); ctx.fill(); ctx.restore();
}
// A tapered limb from a to b, width wa to wb, lit on one side.
function limb(ctx, a, b, wa, wb, col, dk) {
  const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  ctx.beginPath();
  ctx.moveTo(a.x + nx * wa / 2, a.y + ny * wa / 2); ctx.lineTo(b.x + nx * wb / 2, b.y + ny * wb / 2);
  ctx.arc(b.x, b.y, wb / 2, Math.atan2(ny, nx), Math.atan2(ny, nx) + Math.PI);
  ctx.lineTo(a.x - nx * wa / 2, a.y - ny * wa / 2);
  ctx.arc(a.x, a.y, wa / 2, Math.atan2(-ny, -nx), Math.atan2(-ny, -nx) + Math.PI);
  const g = ctx.createLinearGradient(a.x + nx * wa / 2, a.y + ny * wa / 2, a.x - nx * wa / 2, a.y - ny * wa / 2);
  g.addColorStop(0, dk); g.addColorStop(0.55, col); g.addColorStop(0.85, lit(col, 0.18)); g.addColorStop(1, col);
  ctx.fillStyle = g; ctx.fill();
}
// A bent arm along points pts, w thick: one seamless stroke in shadow, a lit stroke over it offset
// towards the light (upper left), and a thin highlight.
function paintLimb(ctx, pts, w, col, dk) {
  const path = (ox, oy) => { ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(q.x + ox, q.y + oy) : ctx.moveTo(q.x + ox, q.y + oy)); };
  ctx.lineCap = ctx.lineJoin = 'round';
  path(0, 0); ctx.strokeStyle = 'rgba(10,20,20,0.45)'; ctx.lineWidth = w + Math.min(0.8, w * 0.14); ctx.stroke();
  path(0, 0); ctx.strokeStyle = dk; ctx.lineWidth = w; ctx.stroke();
  path(-w * 0.12, -w * 0.12); ctx.strokeStyle = col; ctx.lineWidth = w * 0.72; ctx.stroke();
  path(-w * 0.26, -w * 0.26); ctx.strokeStyle = lit(col, 0.28); ctx.globalAlpha = 0.55; ctx.lineWidth = w * 0.18; ctx.stroke(); ctx.globalAlpha = 1;
}
// Hair: a soft mass, then strands over it.
function hairMass(ctx, build, top, bot) {
  ctx.beginPath(); build(ctx);
  ctx.fillStyle = lin(ctx, 0, top, 0, bot, [[0, nc('#fbfbf6')], [0.6, nc('#e4e6e2')], [1, nc('#b9c0c2')]]); ctx.fill();
  ctx.strokeStyle = 'rgba(80,90,95,0.35)'; ctx.lineWidth = 0.5; ctx.stroke();
}
function strands(ctx, list, t) {
  ctx.lineCap = 'round';
  list.forEach(([x0, y0, cx, cy, x1, y1, w], i) => {
    const sw = Math.sin(t * 2.2 + i * 1.7) * 0.8;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(150,160,165,0.55)' : i % 3 === 1 ? 'rgba(255,255,255,0.8)' : 'rgba(200,206,206,0.6)';
    ctx.lineWidth = w || 0.7; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx + sw, cy, x1 + sw * 1.4, y1); ctx.stroke();
  });
}
function drawTrident(ctx, x, top, bot) {
  const gold = nc('#e2b23a');
  // the shaft: a round gold rod
  const g = ctx.createLinearGradient(x - 1.4, 0, x + 1.4, 0); g.addColorStop(0, nc('#7a5512')); g.addColorStop(0.45, nc('#f3d27a')); g.addColorStop(1, nc('#8c6418'));
  ctx.fillStyle = g; ctx.fillRect(x - 1.3, top, 2.6, bot - top);
  // the head: three barbed prongs on a crossbar
  const head = c => {
    c.moveTo(x - 10, top + 2); c.lineTo(x - 10.6, top - 12); c.lineTo(x - 13, top - 9); c.lineTo(x - 10.4, top - 17); c.lineTo(x - 8, top - 9.5); c.lineTo(x - 8.4, top - 2);
    c.quadraticCurveTo(x - 4, top + 1, x - 1.4, top - 1); c.lineTo(x - 1.4, top - 18); c.lineTo(x - 3.6, top - 15); c.lineTo(x, top - 25); c.lineTo(x + 3.6, top - 15); c.lineTo(x + 1.4, top - 18); c.lineTo(x + 1.4, top - 1);
    c.quadraticCurveTo(x + 4, top + 1, x + 8.4, top - 2); c.lineTo(x + 8, top - 9.5); c.lineTo(x + 10.4, top - 17); c.lineTo(x + 13, top - 9); c.lineTo(x + 10.6, top - 12); c.lineTo(x + 10, top + 2);
    c.quadraticCurveTo(x, top + 7, x - 10, top + 2); c.closePath();
  };
  ctx.beginPath(); head(ctx);
  ctx.fillStyle = lin(ctx, x - 12, top - 24, x + 12, top + 6, [[0, lit(gold, 0.35)], [0.45, gold], [1, dim(gold, 0.45)]]); ctx.fill();
  ctx.strokeStyle = nc('#6b4a10'); ctx.lineWidth = 0.6; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,250,220,0.7)'; ctx.lineWidth = 0.5;
  ctx.beginPath(); ctx.moveTo(x - 0.5, top - 20); ctx.lineTo(x - 0.5, top - 3); ctx.moveTo(x - 9.6, top - 13); ctx.lineTo(x - 9.2, top - 2); ctx.stroke();
  ctx.fillStyle = nc('#3aa6c8'); ctx.beginPath(); ctx.ellipse(x, top + 2.4, 1.6, 1.3, 0, 0, TAU); ctx.fill();
  glow(ctx, x - 0.4, top + 2, 0.8, 0.6, '#ffffff', 0.9);
}
function drawPoseidon(ctx, x, y, k, dir, p, part, handAt) {
  const skin = nc('#62b3a2'), skinDk = nc('#2f6e63'), skinLt = nc('#a6e0cf'), t = W.t;
  const rise = ease(clamp(p.rise ?? 1, 0, 1)), dy = (1 - rise) * 120;
  scaled(ctx, x, y, () => {
    ctx.scale(dir, 1); ctx.translate(0, dy);
    if (part === 'arm') { poseidonArm(ctx, p, handAt, skin, skinDk); return; }
    // the mane, flowing back behind his head and shoulders
    const sway = Math.sin(t * 1.6) * 1.2;
    hairMass(ctx, c => { c.moveTo(4, -96); c.bezierCurveTo(-14, -100, -24 + sway, -88, -22 + sway, -70); c.bezierCurveTo(-26 + sway, -58, -20 + sway, -48, -26 + sway * 1.3, -38); c.bezierCurveTo(-16, -42, -10, -50, -6, -56); c.lineTo(2, -70); c.closePath(); }, -100, -38);
    strands(ctx, [[0, -95, -16, -94, -20, -76], [-4, -92, -20, -84, -22, -64], [-6, -86, -18, -70, -24, -46], [-8, -80, -16, -64, -20, -42], [-2, -90, -12, -80, -16, -60, 1], [-10, -74, -22, -60, -25, -40], [-4, -84, -14, -70, -12, -54]], t);
    // the trident in his far hand, and the far arm holding it, hanging down beside him
    drawTrident(ctx, -31, -110, 22);
    const farS = dim(skin, 0.16), farD = dim(skinDk, 0.15);
    paintLimb(ctx, [{ x: -21, y: -55 }, { x: -27.5, y: -37 }, { x: -31, y: -23 }], 9, farS, farD);
    ctx.beginPath(); ctx.ellipse(-31, -21, 4.4, 3.8, 0.2, 0, TAU);
    ctx.fillStyle = lin(ctx, -35, -24, -27, -18, [[0, farS], [1, farD]]); ctx.fill();
    ctx.strokeStyle = 'rgba(20,40,40,0.35)'; ctx.lineWidth = 0.4; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(-29.2, -22.6 + i * 1.5, 1.1, -1.3, 1.3); ctx.stroke(); }
    // the torso: a trapezius sloping to big round shoulders, a V down to the waist
    const torso = c => {
      c.moveTo(-15, 6); c.bezierCurveTo(-16, -6, -18, -16, -20, -26); c.bezierCurveTo(-22, -34, -23, -40, -24, -45);
      c.bezierCurveTo(-29, -47, -30, -56, -25, -60); c.bezierCurveTo(-21, -63, -15, -63, -10, -64); c.quadraticCurveTo(-4, -66, 0, -68);
      c.lineTo(9, -68); c.quadraticCurveTo(14, -65, 20, -63); c.bezierCurveTo(26, -62, 31, -58, 30.5, -52); c.bezierCurveTo(30, -47, 28, -45, 26, -44);
      c.bezierCurveTo(24, -36, 22, -26, 20, -16); c.bezierCurveTo(19, -8, 17, -2, 16, 6); c.closePath();
    };
    ctx.beginPath(); torso(ctx);
    ctx.fillStyle = lin(ctx, -26, -64, 28, 6, [[0, lit(skin, 0.14)], [0.5, skin], [1, skinDk]]); ctx.fill();
    ctx.save(); ctx.beginPath(); torso(ctx); ctx.clip();
    // the shoulders, round and lit; the chest in two broad planes with a shadow beneath
    glow(ctx, -22, -56, 7, 6, skinLt, 0.6); glow(ctx, 24, -55, 6.5, 6, lit(skin, 0.1), 0.45);
    glow(ctx, -6, -51, 12, 7, skinLt, 0.5); glow(ctx, 13, -51, 11, 6.5, skinLt, 0.3);
    ctx.strokeStyle = 'rgba(25,70,62,0.35)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-17, -45); ctx.quadraticCurveTo(-7, -39, 2.5, -43); ctx.moveTo(5, -43); ctx.quadraticCurveTo(14, -39, 24, -45); ctx.stroke();
    ctx.strokeStyle = 'rgba(25,70,62,0.18)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(4, -44); ctx.lineTo(4, -6); ctx.stroke();                         // the line down his middle
    ctx.beginPath(); ctx.moveTo(-6, -30); ctx.quadraticCurveTo(4, -28, 14, -30); ctx.moveTo(-5, -19); ctx.quadraticCurveTo(4, -17, 13, -19); ctx.stroke();
    glow(ctx, -24, -24, 4, 22, skinLt, 0.45);                                                        // light down his side
    glow(ctx, 24, -18, 7, 28, skinDk, 0.55);                                                         // shade on the far side
    ctx.restore();
    ctx.strokeStyle = 'rgba(15,45,40,0.4)'; ctx.lineWidth = 0.5; ctx.beginPath(); torso(ctx); ctx.stroke();
    // neck and head
    ctx.fillStyle = lin(ctx, -4, -74, 10, -60, [[0, skin], [1, skinDk]]); ctx.fillRect(-4, -74, 13, 13);
    ctx.beginPath(); ctx.ellipse(3, -81, 12.5, 14, 0, 0, TAU);
    const hg = ctx.createRadialGradient(-1, -88, 2, 3, -81, 16); hg.addColorStop(0, skinLt); hg.addColorStop(0.5, skin); hg.addColorStop(1, skinDk);
    ctx.fillStyle = hg; ctx.fill();
    // the big nose, the cheek flushed with rage
    ctx.beginPath(); ctx.moveTo(12, -84); ctx.quadraticCurveTo(20.5, -80, 18.5, -75.5); ctx.quadraticCurveTo(15, -74, 12.5, -76); ctx.closePath();
    ctx.fillStyle = lin(ctx, 12, -84, 19, -75, [[0, skin], [1, skinDk]]); ctx.fill();
    glow(ctx, 16.5, -79.5, 1.5, 1, '#ffffff', 0.4);
    glow(ctx, 9, -76, 4.5, 3, '#c0504a', 0.45);
    // the mane over his crown and his ear, then the beard: a great white fall over his chest
    hairMass(ctx, c => { c.moveTo(-9, -84); c.bezierCurveTo(-9, -96, 2, -98, 12, -93); c.quadraticCurveTo(6, -92, 1, -88); c.quadraticCurveTo(-3, -80, -3, -72); c.quadraticCurveTo(-8, -74, -9, -84); c.closePath(); }, -98, -72);
    const bs = t * 2.4;
    hairMass(ctx, c => {
      c.moveTo(-4, -75); c.bezierCurveTo(-8, -62, -6, -50, -2, -42);
      for (let i = 0; i < 4; i++) { const xx = -2 + i * 5.5, sw = Math.sin(bs + i) * 0.8; c.quadraticCurveTo(xx + 1.5 + sw, -34 + (i % 2) * 3, xx + 5 + sw * 0.5, -41 - (i % 2)); }
      c.bezierCurveTo(22, -52, 20, -64, 17, -72); c.quadraticCurveTo(13, -69, 9, -70); c.quadraticCurveTo(4, -73, -4, -75); c.closePath();
    }, -75, -34);
    strands(ctx, [[0, -72, -2, -58, 1, -42], [4, -71, 4, -56, 6, -40], [8, -70, 9, -55, 11, -41], [12, -70, 14, -56, 15, -42], [15, -70, 19, -58, 19, -46], [2, -66, 2, -54, 3.5, -44, 1], [10, -66, 11, -54, 13, -44, 1]], t);
    // the moustache, the scowl beneath it
    ctx.fillStyle = nc('#f6f6f2'); ctx.beginPath(); ctx.moveTo(6, -72.5); ctx.quadraticCurveTo(12, -76, 18, -72); ctx.quadraticCurveTo(20, -68, 17, -66.5); ctx.quadraticCurveTo(13, -70, 9, -68.5); ctx.quadraticCurveTo(6, -68, 6, -72.5); ctx.fill();
    ctx.strokeStyle = 'rgba(90,100,104,0.5)'; ctx.lineWidth = 0.4; ctx.stroke();
    ctx.fillStyle = nc('#3a1410'); ctx.beginPath(); ctx.moveTo(10, -66.5); ctx.quadraticCurveTo(13.5, -68.6, 17, -66.2); ctx.quadraticCurveTo(13.5, -66.8, 10, -66.5); ctx.fill();
    // the glaring eye under a brow like a thundercloud
    ctx.fillStyle = '#fbfbf7'; ctx.beginPath(); ctx.moveTo(5.5, -82); ctx.quadraticCurveTo(9, -85, 13, -82.5); ctx.quadraticCurveTo(9, -79.5, 5.5, -82); ctx.fill();
    ctx.fillStyle = nc('#1d6f8c'); ctx.beginPath(); ctx.arc(10.2, -82.3, 1.5, 0, TAU); ctx.fill();
    ctx.fillStyle = '#0b0b0b'; ctx.beginPath(); ctx.arc(10.4, -82.3, 0.75, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(10.8, -82.9, 0.35, 0, TAU); ctx.fill();
    ctx.strokeStyle = nc('#22403b'); ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(5.2, -82); ctx.quadraticCurveTo(9, -85.6, 13.4, -82.6); ctx.stroke();
    ctx.fillStyle = nc('#eef0ec'); ctx.beginPath(); ctx.moveTo(2, -89); ctx.quadraticCurveTo(8, -90, 15, -84.5); ctx.quadraticCurveTo(10, -85.5, 4, -86); ctx.quadraticCurveTo(1, -86.5, 2, -89); ctx.fill();
    ctx.strokeStyle = 'rgba(90,100,104,0.6)'; ctx.lineWidth = 0.4; ctx.stroke();
    glow(ctx, 9, -87.5, 4, 1.4, skinDk, 0.5);   // the furrow
    // the crown: a gold band with five points and a sea-blue stone
    const gold = nc('#e2b23a');
    const crown = c => { c.moveTo(-9, -91); c.lineTo(-10.5, -101); c.lineTo(-6, -95.5); c.lineTo(-3.5, -107); c.lineTo(0.5, -96.5); c.lineTo(4.5, -109); c.lineTo(8, -96.5); c.lineTo(12, -105); c.lineTo(13, -95); c.lineTo(14.5, -90); c.quadraticCurveTo(3, -88, -9, -91); c.closePath(); };
    ctx.beginPath(); crown(ctx);
    ctx.fillStyle = lin(ctx, -10, -108, 14, -89, [[0, lit(gold, 0.4)], [0.5, gold], [1, dim(gold, 0.4)]]); ctx.fill();
    ctx.strokeStyle = nc('#6b4a10'); ctx.lineWidth = 0.5; ctx.stroke();
    ctx.fillStyle = dim(gold, 0.25); ctx.beginPath(); ctx.moveTo(-9, -91); ctx.quadraticCurveTo(3, -88, 14.5, -90); ctx.lineTo(14, -93); ctx.quadraticCurveTo(3, -91, -9.4, -93.5); ctx.closePath(); ctx.fill();
    for (const [px, py] of [[-10.5, -101], [-3.5, -107], [4.5, -109], [12, -105]]) { ctx.fillStyle = lit(gold, 0.3); ctx.beginPath(); ctx.arc(px, py, 0.9, 0, TAU); ctx.fill(); }
    ctx.fillStyle = nc('#3aa6c8'); ctx.beginPath(); ctx.ellipse(3, -94.5, 1.8, 1.4, 0, 0, TAU); ctx.fill(); glow(ctx, 2.5, -95, 0.9, 0.7, '#ffffff', 0.9);
    ctx.strokeStyle = 'rgba(255,250,220,0.75)'; ctx.lineWidth = 0.4; ctx.beginPath(); ctx.moveTo(-3.5, -105); ctx.lineTo(-4.5, -97); ctx.moveTo(4.5, -107); ctx.lineTo(4, -97.5); ctx.stroke();
    // the water he rises from: streams running off him while he comes up
    if (rise < 0.999 && rise > 0.02) { ctx.globalAlpha = 0.7; for (let i = 0; i < 5; i++) { const xx = -16 + i * 8; line(ctx, xx, -50 + ((t * 40 + i * 13) % 40), xx + 0.5, -40 + ((t * 40 + i * 13) % 40), 1.2, '#e8f6ff'); } ctx.globalAlpha = 1; }
    // a soft wet sheen where the water meets him
    glow(ctx, 0, 4, 26, 4, '#e8f6ff', 0.35);
  }, k);
}
// His near arm, drawn after Wilson so it can reach across him: on his hip, wagging a finger, or
// reaching for the binoculars; and what he holds.
function poseidonArm(ctx, p, H, skin, skinDk) {
  const S = { x: 21, y: -55 };
  skinDk = skinDk || dim(skin, 0.35);
  let h = H;
  const wag = p.wag || 0;
  if (!h) h = wag > 0.01 ? { x: 30, y: -86 + Math.sin(W.t * 14) * 2 * wag } : { x: 22, y: -22 };
  const mx = (S.x + h.x) / 2, my = (S.y + h.y) / 2, dx = h.x - S.x, dy = h.y - S.y, l = Math.hypot(dx, dy) || 1;
  const bend = Math.max(0, 40 - l) * 0.5, e = { x: mx + dy / l * bend, y: my + dx / l * bend };
  paintLimb(ctx, [S, e, h], 9, skin, skinDk);
  // the hand: a fist, with a finger up when he wags it
  ctx.beginPath(); ctx.ellipse(h.x, h.y, 4.6, 4, Math.atan2(dy, dx), 0, TAU);
  const hg = ctx.createRadialGradient(h.x - 1.5, h.y - 1.5, 0.5, h.x, h.y, 5); hg.addColorStop(0, lit(skin, 0.2)); hg.addColorStop(1, skinDk);
  ctx.fillStyle = hg; ctx.fill(); ctx.strokeStyle = 'rgba(10,30,30,0.4)'; ctx.lineWidth = 0.5; ctx.stroke();
  if (wag > 0.01 && !H) paintLimb(ctx, [{ x: h.x + 1, y: h.y - 2.5 }, { x: h.x + 2 + Math.sin(W.t * 14) * 1.5, y: h.y - 10 }], 2.3, skin, skinDk);
  else { ctx.strokeStyle = 'rgba(10,30,30,0.45)'; ctx.lineWidth = 0.4; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(h.x + 1.5, h.y - 1.8 + i * 1.6, 1.1, -1.2, 1.2); ctx.stroke(); } }
  if (p.hold) drawBinocs(ctx, h.x + 2, h.y - 2, 3.2);
}
// A pair of binoculars on their own (in his hand): two black barrels with a sheen, blue lenses.
function drawBinocs(ctx, x, y, k) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  for (const yy of [-0.9, 0.9]) {
    const g = ctx.createLinearGradient(0, yy - 0.8, 0, yy + 0.8); g.addColorStop(0, '#5a6068'); g.addColorStop(0.35, '#2b2f35'); g.addColorStop(1, '#0d0f12');
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-1.6, yy - 0.8, 3.4, 1.6, 0.35); ctx.fill();
    ctx.fillStyle = '#16181c'; ctx.fillRect(1.2, yy - 0.85, 0.5, 1.7);
    const lg = ctx.createRadialGradient(1.75, yy - 0.3, 0.05, 1.8, yy, 0.8); lg.addColorStop(0, '#cfe8ff'); lg.addColorStop(0.4, '#5d86a8'); lg.addColorStop(1, '#1a2a3a');
    ctx.fillStyle = lg; ctx.beginPath(); ctx.ellipse(1.8, yy, 0.3, 0.75, 0, 0, TAU); ctx.fill();
  }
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
