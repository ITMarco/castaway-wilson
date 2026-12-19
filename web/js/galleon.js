'use strict';
/* Castaway Wilson - the pirate galleon (ghost-galleon.js), drawn and rigged in code.

   A cartoon three-masted galleon seen broadside: a stepped hull (stern castle, quarterdeck, waist,
   forecastle) with planking, wales, a gold trim line, gunports with open lids and cannon, a stern
   gallery of windows, an anchor at the cathead, a beakhead and a bowsprit with two jibs.
   Fore and main masts carry a course and a topsail on swaying yards, the mizzen a topsail and a
   spanker. Every sail is a cloth patch hung from its yard: it bellies in the wind, the foot ripples,
   it flogs when the ship has no way on. Shrouds with ratlines, stays, backstays and braces hang
   from the mastheads and sag and sway as she pitches. A Jolly Roger flies from the main truck and
   long pennants from the fore and mizzen, each a strip of cloth with travelling folds and shading.
   A lookout in the main top sweeps the sea with a spyglass. She heaves and pitches on the swell,
   throws a bow wave and leaves a wake that lingers after she stops.

   galleon (a prop; "show" puts it on the horizon, state 'rest'). Numbers an episode can tweak:
     x       where she is (world units; her waterline follows the horizon). Tweak it over time for
             a gliding arrival; the wake and the bow wave follow how fast she really goes.
     speed   sails her on by itself (units a second, the way she faces); dir 1 sails right, -1 left
     ghost   0..1 the curse: hull and sails turn a drowned green, the sails tatter and go see-through,
             holes open in them, lanterns, stern windows and gunports burn green, the painted skull on
             the main course glows, wisps rise off her, green light runs down the water, fog creeps in
             (and a green flash as it takes hold). Her sails fill with a wind that is not there.
     gloom   0..1 the sky going dark and teal round the whole island (follows ghost if not set)
     lit     0..1 her ordinary lanterns lit (warm); they light by themselves at night
     fade    0..1 she melts away into the fog (0 solid, 1 gone)
     k       her size: world units per rig unit (default 1.45)
   bubbleAnchor 'galleon' is over her mizzen top, for a laugh from on board.

   Block { "do": "galleon", "x": "sea", "from": "L-75", "for": 15 } glides her (eased) from "from"
   (shows her there first; any resolveX spot) to "x": a number, "L+40"-style, or "sea" (the open
   water between the left edge and the beach, whatever the screen's shape). */

W.props.galleon = { kind: 'galleon', state: 'hidden', x: 0, y: 0, dir: 1, speed: 0, ghost: 0, gloom: null, lit: 0, fade: 0, k: 1.45, flash: 0, vx: 0, lx: null, wake: [], wakeT: 0, flashed: false };
function resetGalleon() {
  Object.assign(W.props.galleon, { state: 'hidden', dir: 1, speed: 0, ghost: 0, gloom: null, lit: 0, fade: 0, k: 1.45, flash: 0, vx: 0, lx: null, wake: [], wakeT: 0, flashed: false });
}

/* ------------------------------------------------------------ the frame */
// Her pose this frame: heave (world units), pitch (radians, bow up), the waterline and her size.
function galPose(p) {
  const t = W.t;
  const night = W.time === 'night', gh = clamp(p.ghost || 0, 0, 1);
  return {
    t, gh, night, d: p.dir || 1, k: p.k || 1.45,
    heave: 0.45 * Math.sin(t * 1.05) + 0.18 * Math.sin(t * 2.3 + 1),
    pitch: 0.022 * Math.sin(t * 1.05 + 0.9) + 0.007 * Math.sin(t * 2.7),
    wl: HORIZON + 2.4 + (p.dy || 0),
    // wind in her sails: how fast she goes, or the cursed wind that blows when she stands still
    wind: Math.max(clamp((p.vx || 0) / 6, 0, 1), gh * 0.95, 0.25),
    haze: night ? '#0c1840' : '#a9c2d8', hz: night ? 0.36 : 0.1
  };
}
// A point in her own frame (x towards the bow, y down, 0 the waterline) in world units.
function galPt(p, lx, ly, P = galPose(p)) {
  const c = Math.cos(-P.pitch), s = Math.sin(-P.pitch);
  const rx = lx * c - ly * s, ry = lx * s + ly * c;
  return { x: p.x + P.d * P.k * rx, y: P.wl + P.heave + P.k * ry };
}
// Her colours: hazed by distance (navy at night), then drowned towards the ghost colour.
const GAL_GHOST = { wood: '#1e5446', dark: '#08201c', cloth: '#bff5d8', gold: '#7cf0b0', red: '#2e7a5e', iron: '#2a5248', glass: '#b8ffcc' };
// (the ghost glows by its own light, so night and distance hardly dim it)
function galC(P, c, kind = 'wood') { return mixHex(mixHex(c, P.haze, P.hz * (1 - 0.8 * P.gh)), GAL_GHOST[kind], P.gh * 0.82); }
// Extra colours for the pixel look's palette while the curse is on, so the greens survive it.
const GAL_PALETTE = ['#b8ffcc', '#8dffc0', '#5cff9a', '#3cd67e', '#7cf0b0', '#bff5d8', '#9fd8bc', '#6fb89a', '#2e7a5e', '#1e5446', '#163e36', '#0e2c28',
  '#08201c', '#04161a', '#0a3a3c', '#14504a', '#246a5e', '#3c8a76', '#5aa890', '#d8ffe6'];
function galleonPaletteOn() { const p = W.props.galleon; return p.state !== 'hidden' && ((p.ghost || 0) > 0.01 || (p.gloom || 0) > 0.01); }
function galA(c, a) { const n = parseInt(c.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }

/* ------------------------------------------------------------- the rig */
// Masts: x on deck, deck height, length, top (fraction up where the fighting top sits), whip phase.
const GAL_MASTS = [
  { id: 'mizzen', x: -11.5, deck: -10.4, len: 21, top: 0.62, ph: 0.9 },
  { id: 'main', x: -1, deck: -7.2, len: 34, top: 0.64, ph: 0.4 },
  { id: 'fore', x: 9, deck: -7.2, len: 28, top: 0.63, ph: 0 }
];
const GAL_RAKE = -0.045;   // the masts lean back a little
// Where a mast is this frame: it whips a little against her pitching.
function galMast(m, P) {
  const a = GAL_RAKE + 0.5 * P.pitch * Math.sin(P.t * 1.05 + 0.9 - m.ph) / 1 + 0.006 * Math.sin(P.t * 1.9 + m.ph * 3);
  return { a, at: h => ({ x: m.x + Math.sin(a) * h, y: m.deck - Math.cos(a) * h }), m };
}
// A yard across mast M at height h: its two ends (half-length w), square to the mast.
function galYard(M, h, w) {
  const c = M.at(h), ca = Math.cos(M.a), sa = Math.sin(M.a);
  return { c, a: { x: c.x - ca * w, y: c.y - sa * w }, b: { x: c.x + ca * w, y: c.y + sa * w } };
}

// A rope from a to b that sags (local units, + is down) and sways.
function galRope(ctx, a, b, sag, w, col) {
  ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 + sag, b.x, b.y); ctx.stroke();
}
const galMid = (a, b, u, sag = 0) => ({ x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u) + sag * 4 * u * (1 - u) });

/* -------------------------------------------------------------- the sails */
// A square sail: corners tl tr (the head, on its yard) and bl br (the foot), bulge (forward belly),
// lift (how much the foot curves up in the middle). u runs aft -> fore, v head -> foot.
function sailAt(S, u, v) {
  const tx = lerp(S.tl.x, S.tr.x, u), ty = lerp(S.tl.y, S.tr.y, u), bx = lerp(S.bl.x, S.br.x, u), by = lerp(S.bl.y, S.br.y, u);
  const belly = Math.sin(Math.PI * Math.min(1, v * 1.08)) * (0.55 + 0.45 * Math.sin(Math.PI * u));
  return { x: lerp(tx, bx, v) + S.bulge * belly, y: lerp(ty, by, v) - S.lift * Math.sin(Math.PI * u) * v * v };
}
// Ragged edge for the cursed sails: how far up the foot is torn at u (0 none .. 1 a lot).
function galTear(u, seed) {
  const f = u * 9 + seed * 7;
  return 0.5 + 0.5 * Math.abs(Math.sin(f * 1.7)) * Math.abs(Math.cos(f * 0.63 + 1.3)) + 0.25 * Math.sin(f * 3.1);
}
function sailPath(c, S, P, holes) {
  const N = 12, t = P.t, tat = S.tat, rip = S.rip;
  const pt = (u, v) => sailAt(S, u, v);
  let q = pt(0, 0); c.moveTo(q.x, q.y);
  for (let i = 1; i <= N; i++) { q = pt(i / N, 0); c.lineTo(q.x, q.y); }
  for (let i = 1; i <= N; i++) { const v = i / N; q = pt(1 - tat * 0.06 * Math.sin(v * 13 + S.seed), v); c.lineTo(q.x, q.y); }
  // the foot: it ripples, flogs when slack, and on the cursed ship it hangs in torn tongues
  const M = 24;
  for (let i = M; i >= 0; i--) {
    const u = i / M, edge = u === 0 || u === 1;
    let v = 1 - (edge ? 0 : tat * 0.28 * galTear(u, S.seed));
    if (!edge && tat > 0 && i % 6 === 3) v += tat * 0.16 * (0.6 + 0.4 * Math.sin(t * 3 + i));   // a long tatter
    q = pt(u, v);
    c.lineTo(q.x + rip * 0.25 * Math.sin(t * 9 + u * 11), q.y + rip * Math.sin(t * 7.3 - u * 9 + S.seed) * Math.sin(Math.PI * u));
  }
  for (let i = N - 1; i > 0; i--) { const v = i / N; q = pt(tat * 0.05 * Math.sin(v * 11 + S.seed * 2), v); c.lineTo(q.x, q.y); }
  c.closePath();
  // holes, as extra rings (filled even-odd, so they show through)
  for (const h of holes) {
    const r = h.r * tat; if (r < 0.01) continue;
    for (let j = 0; j <= 7; j++) {
      const a = j / 7 * TAU, rr = r * (0.7 + 0.5 * seeded(h.s + j));
      const o = pt(h.u + Math.cos(a) * rr, h.v + Math.sin(a) * rr * 1.3);
      if (j === 0) c.moveTo(o.x, o.y); else c.lineTo(o.x, o.y);
    }
    c.closePath();
  }
}
function drawSail(ctx, S, P) {
  const cloth = galC(P, S.cloth || '#efe0b8', 'cloth');
  const holes = [0, 1, 2].map(i => ({ u: 0.22 + 0.56 * seeded(S.seed * 13 + i), v: 0.22 + 0.5 * seeded(S.seed * 7 + i * 3), r: 0.07 + 0.06 * seeded(S.seed + i * 5), s: S.seed * 31 + i * 9 }));
  const build = c => sailPath(c, S, P, holes);
  ctx.save();
  ctx.globalAlpha *= 1 - 0.3 * P.gh;
  const a = sailAt(S, 0, 0.5), b = sailAt(S, 1, 0.5);
  ctx.fillStyle = lin(ctx, a.x, a.y, b.x + S.bulge, b.y, [[0, dim(cloth, 0.28)], [0.45, cloth], [0.8, lit(cloth, 0.22)], [1, mixHex(cloth, '#000000', 0.08)]]);
  ctx.beginPath(); build(ctx); ctx.fill('evenodd');
  ctx.save(); ctx.beginPath(); build(ctx); ctx.clip('evenodd');
  // the belly's shadow under the yard and down the aft edge, the light on the bulge
  const h0 = sailAt(S, 0.5, 0), h1 = sailAt(S, 0.5, 1);
  ctx.fillStyle = lin(ctx, h0.x, h0.y, h0.x, h0.y + (h1.y - h0.y) * 0.3, [[0, 'rgba(60,40,20,0.35)'], [1, 'rgba(60,40,20,0)']]);
  ctx.fillRect(Math.min(S.tl.x, S.bl.x) - 3, h0.y - 1, Math.abs(S.tr.x - S.tl.x) + 8, (h1.y - h0.y) * 0.4 + 1);
  ctx.strokeStyle = 'rgba(255,255,240,0.28)'; ctx.lineWidth = 0.55; ctx.beginPath();
  for (let i = 0; i <= 10; i++) { const o = sailAt(S, 0.74, 0.1 + i * 0.08); if (i) ctx.lineTo(o.x, o.y); else ctx.moveTo(o.x, o.y); }
  ctx.stroke();
  // the cloths it is sewn from, and a row of reef points
  ctx.strokeStyle = galA(dim(cloth, 0.45), 0.35); ctx.lineWidth = 0.12;
  for (let k = 1; k < 6; k++) { ctx.beginPath(); for (let i = 0; i <= 10; i++) { const o = sailAt(S, k / 6, i / 10); if (i) ctx.lineTo(o.x, o.y); else ctx.moveTo(o.x, o.y); } ctx.stroke(); }
  ctx.beginPath(); for (let i = 0; i <= 10; i++) { const o = sailAt(S, i / 10, 0.16); if (i) ctx.lineTo(o.x, o.y); else ctx.moveTo(o.x, o.y); } ctx.stroke();
  ctx.fillStyle = galA(dim(cloth, 0.5), 0.6);
  for (let i = 1; i < 9; i++) { const o = sailAt(S, i / 9, 0.16); ctx.fillRect(o.x - 0.07, o.y, 0.14, 0.55 + 0.1 * Math.sin(P.t * 4 + i)); }
  // patches: an old sail, mended
  if (S.patch) for (let i = 0; i < 2; i++) {
    const u = 0.25 + 0.5 * seeded(S.seed * 3 + i), v = 0.35 + 0.4 * seeded(S.seed * 5 + i), o = sailAt(S, u, v), w = 1.4 + seeded(S.seed + i * 2), hh = 1.1 + seeded(S.seed * 9 + i);
    ctx.fillStyle = galC(P, i ? '#d9c08a' : '#e8d3a2', 'cloth'); ctx.fillRect(o.x - w / 2, o.y - hh / 2, w, hh);
    ctx.strokeStyle = galA(dim(cloth, 0.5), 0.6); ctx.lineWidth = 0.08; ctx.setLineDash([0.25, 0.2]); ctx.strokeRect(o.x - w / 2 + 0.15, o.y - hh / 2 + 0.15, w - 0.3, hh - 0.3); ctx.setLineDash([]);
  }
  // the painted skull and crossbones (faded paint; on the cursed ship it burns green)
  if (S.emblem) galEmblem(ctx, sailAt(S, 0.5, 0.52), (S.bl.y - S.tl.y) * 0.17, P);
  ctx.restore();
  // the bolt rope round the edge
  ctx.strokeStyle = galC(P, '#6e5232'); ctx.lineWidth = 0.2; ctx.lineJoin = 'round';
  ctx.beginPath(); sailPath(ctx, S, P, []); ctx.stroke();
  ctx.restore();
}
// Skull and crossbones, centred at o, r the skull's radius.
function galEmblem(ctx, o, r, P) {
  const paint = P.gh > 0 ? mixHex(galC(P, '#7a3a24'), '#b4ffd0', P.gh) : galC(P, '#7a3a24');
  ctx.save(); ctx.translate(o.x, o.y); ctx.globalAlpha *= 0.62 + 0.38 * P.gh;
  ctx.strokeStyle = paint; ctx.lineCap = 'round'; ctx.lineWidth = r * 0.42;
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(-r * 1.7 * s, r * 0.5); ctx.lineTo(r * 1.7 * s, r * 2.4); ctx.stroke();
    for (const e of [[-r * 1.7 * s, r * 0.5], [r * 1.7 * s, r * 2.4]]) { ctx.fillStyle = paint; ctx.beginPath(); ctx.arc(e[0] - 0.22 * r, e[1] + 0.1 * r, r * 0.3, 0, TAU); ctx.arc(e[0] + 0.22 * r, e[1] - 0.1 * r, r * 0.3, 0, TAU); ctx.fill(); }
  }
  ctx.fillStyle = paint; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
  ctx.fillRect(-r * 0.55, r * 0.5, r * 1.1, r * 0.75);
  ctx.fillStyle = P.gh > 0.3 ? galA('#062018', 0.85) : galA(galC(P, '#efe0b8', 'cloth'), 0.9);
  ctx.beginPath(); ctx.ellipse(-r * 0.38, -r * 0.05, r * 0.27, r * 0.32, 0, 0, TAU); ctx.ellipse(r * 0.38, -r * 0.05, r * 0.27, r * 0.32, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, r * 0.25); ctx.lineTo(-r * 0.12, r * 0.48); ctx.lineTo(r * 0.12, r * 0.48); ctx.fill();
  for (let i = -1; i <= 1; i++) ctx.fillRect(i * r * 0.3 - r * 0.05, r * 0.82, r * 0.1, r * 0.4);
  ctx.restore();
}
// A triangular sail: three corners (head, tack, clew), bellying sideways by bulge.
function drawJib(ctx, head, tack, clew, bulge, P, seed) {
  const cloth = galC(P, '#eadbb2', 'cloth'), t = P.t, tat = P.gh;
  const pts = [];
  for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push({ x: lerp(head.x, tack.x, u), y: lerp(head.y, tack.y, u) }); }   // the luff, on the stay
  for (let i = 1; i <= 10; i++) {
    const u = i / 10, x = lerp(tack.x, clew.x, u), y = lerp(tack.y, clew.y, u) - bulge * 0.5 * Math.sin(Math.PI * u);
    pts.push({ x, y: y - tat * 0.6 * galTear(u, seed) + 0.2 * (1 - P.wind) * Math.sin(t * 8 + u * 10) });
  }
  for (let i = 1; i < 10; i++) { const u = i / 10; pts.push({ x: lerp(clew.x, head.x, u) - bulge * Math.sin(Math.PI * u), y: lerp(clew.y, head.y, u) }); }
  ctx.save(); ctx.globalAlpha *= 1 - 0.42 * P.gh;
  ctx.fillStyle = lin(ctx, tack.x, tack.y, clew.x - bulge, head.y, [[0, lit(cloth, 0.18)], [0.6, cloth], [1, dim(cloth, 0.3)]]);
  ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = galA(dim(cloth, 0.45), 0.35); ctx.lineWidth = 0.12;
  for (let k = 1; k < 4; k++) { const a = galMid(head, tack, k / 4), b = galMid(head, clew, k / 4); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo((a.x + b.x) / 2 - bulge * 0.5, (a.y + b.y) / 2, b.x, b.y); ctx.stroke(); }
  ctx.strokeStyle = galC(P, '#6e5232'); ctx.lineWidth = 0.18; ctx.stroke();
  ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)); ctx.closePath(); ctx.stroke();
  ctx.restore();
}
// A spanker: the fore-and-aft sail behind the mizzen, between a gaff and a boom.
function drawSpanker(ctx, M, P) {
  const throat = M.at(13.5), peak = { x: throat.x - 7.5, y: throat.y - 3.8 }, tack = M.at(2.2), clew = { x: tack.x - 9.2, y: tack.y + 0.4 };
  const cloth = galC(P, '#e8d8ae', 'cloth'), b = 1.1 * P.wind + 0.3, t = P.t, tat = P.gh;
  const pts = [];
  for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push(galMid(throat, peak, u, 0.2)); }
  for (let i = 1; i <= 8; i++) { const u = i / 8, q = galMid(peak, clew, u); pts.push({ x: q.x + b * Math.sin(Math.PI * u) * -0.6 - tat * 0.9 * galTear(u, 4.2), y: q.y + 0.25 * (1 - P.wind) * Math.sin(t * 6 + u * 8) }); }
  for (let i = 1; i <= 8; i++) { const u = i / 8, q = galMid(clew, tack, u); pts.push({ x: q.x, y: q.y - tat * 0.5 * galTear(u, 2.1) }); }
  for (let i = 1; i < 8; i++) pts.push(galMid(tack, throat, i / 8));
  ctx.save(); ctx.globalAlpha *= 1 - 0.42 * P.gh;
  ctx.fillStyle = lin(ctx, peak.x, peak.y, tack.x, tack.y, [[0, dim(cloth, 0.25)], [0.5, cloth], [1, lit(cloth, 0.15)]]);
  ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = galC(P, '#6e5232'); ctx.lineWidth = 0.18; ctx.stroke();
  ctx.strokeStyle = galA(dim(cloth, 0.45), 0.35); ctx.lineWidth = 0.12;
  for (let k = 1; k < 5; k++) { const a = galMid(throat, peak, k / 5), c = galMid(tack, clew, k / 5); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(c.x, c.y); ctx.stroke(); }
  ctx.restore();
  // gaff and boom
  ctx.strokeStyle = galC(P, '#5a3a20'); ctx.lineCap = 'round';
  ctx.lineWidth = 0.45; ctx.beginPath(); ctx.moveTo(throat.x, throat.y); ctx.lineTo(peak.x - 0.6, peak.y - 0.3); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(tack.x, tack.y); ctx.lineTo(clew.x - 1.2, clew.y + 0.05); ctx.stroke();
  return { peak, clew };
}

/* --------------------------------------------------------------- flags */
// A strip of cloth flying from (ax, ay) aft: n columns with travelling folds, each shaded by its
// slope. pennant: it tapers to a point. emblem: a skull and crossbones in the middle.
function galFlag(ctx, P, ax, ay, len, h, base, o = {}) {
  const n = o.pennant ? 14 : 10, t = P.t, amp = h * (0.22 + 0.25 * P.wind), ph = o.ph || 0;
  const cols = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, w = Math.sin(t * (5 + P.wind * 2.5) - i * (o.pennant ? 0.7 : 0.95) + ph) * amp * Math.pow(u, 0.8);
    const droop = (1 - P.wind) * u * u * len * 0.45;   // no wind: it hangs down
    const hh = o.pennant ? h * (1 - 0.94 * u) : h;
    cols.push({ x: ax - len * u * (1 - (1 - P.wind) * 0.35), top: ay + w + droop + (o.pennant ? (h - hh) / 2 : 0), h: hh });
  }
  const col = galC(P, base, o.kind || 'red');
  for (let i = 0; i < n; i++) {
    const a = cols[i], b = cols[i + 1], sl = clamp((b.top - a.top) / Math.max(0.1, a.x - b.x) * 1.4, -1, 1);
    ctx.fillStyle = sl > 0 ? dim(col, 0.4 * sl) : lit(col, -0.3 * sl);
    ctx.beginPath(); ctx.moveTo(a.x + 0.03, a.top); ctx.lineTo(b.x - 0.03, b.top); ctx.lineTo(b.x - 0.03, b.top + b.h); ctx.lineTo(a.x + 0.03, a.top + a.h); ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = galA(galC(P, '#1a1010', 'dark'), 0.7); ctx.lineWidth = 0.12; ctx.beginPath();
  cols.forEach((c, i) => i ? ctx.lineTo(c.x, c.top) : ctx.moveTo(c.x, c.top));
  for (let i = n; i >= 0; i--) ctx.lineTo(cols[i].x, cols[i].top + cols[i].h);
  ctx.closePath(); ctx.stroke();
  if (o.emblem) {
    const i = Math.round(n * 0.45), c = cols[i], r = h * 0.17, x = c.x, y = c.top + c.h * 0.45;
    const bone = P.gh > 0 ? mixHex(galC(P, '#f4efe0', 'cloth'), '#c8ffd8', P.gh) : galC(P, '#f4efe0', 'cloth');
    ctx.strokeStyle = bone; ctx.lineWidth = r * 0.45; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - r * 1.6, y + r * 0.6); ctx.lineTo(x + r * 1.6, y + r * 2.1); ctx.moveTo(x + r * 1.6, y + r * 0.6); ctx.lineTo(x - r * 1.6, y + r * 2.1); ctx.stroke();
    ctx.fillStyle = bone; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.fillRect(x - r * 0.5, y + r * 0.5, r, r * 0.6);
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x - r * 0.38, y, r * 0.26, 0, TAU); ctx.arc(x + r * 0.38, y, r * 0.26, 0, TAU); ctx.fill();
  }
}

/* ---------------------------------------------------------------- hull */
// The side of the hull: deck edge from the stern castle down to the waist and up to the bow,
// round the stem, along the bilge (under water) and up the transom.
function galHull(c) {
  c.moveTo(-21.8, -13.6); c.lineTo(-13.4, -13.6); c.quadraticCurveTo(-13, -12, -12.6, -10.8); c.lineTo(-8.8, -10.8);
  c.quadraticCurveTo(-8.4, -8.6, -7.8, -7.4); c.lineTo(9.8, -7.4); c.quadraticCurveTo(10.6, -8.8, 11.4, -9.6); c.lineTo(17.6, -10);
  c.quadraticCurveTo(19.6, -10.4, 20.2, -11.2); c.quadraticCurveTo(20.6, -5, 18.6, -1.2); c.quadraticCurveTo(17.4, 1.6, 15.4, 3);
  c.quadraticCurveTo(0, 4.6, -16.5, 3); c.quadraticCurveTo(-19.4, 1.6, -20, -0.5); c.quadraticCurveTo(-20.4, -6, -21.8, -13.6); c.closePath();
}
// The deck edge, aft to fore, for the trim and the rails.
const GAL_SHEER = [[-21.8, -13.6], [-13.4, -13.6], [-12.6, -10.8], [-8.8, -10.8], [-7.8, -7.4], [9.8, -7.4], [11.4, -9.6], [17.6, -10], [20.2, -11.2]];
function sheerY(x) {
  for (let i = 0; i < GAL_SHEER.length - 1; i++) { const a = GAL_SHEER[i], b = GAL_SHEER[i + 1]; if (x >= a[0] && x <= b[0]) return lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0] || 1)); }
  return -7.4;
}
function drawGalHull(ctx, P) {
  const wood = galC(P, '#7c4a26'), dark = galC(P, '#3a1e0e', 'dark'), gold = galC(P, '#d8a23a', 'gold'), t = P.t;
  // rails above the deck edge: a cap rail on posts (balusters)
  ctx.strokeStyle = galC(P, '#5c3418'); ctx.lineWidth = 0.32;
  ctx.beginPath(); GAL_SHEER.forEach(([x, y], i) => i ? ctx.lineTo(x, y - 1.3) : ctx.moveTo(x, y - 1.3)); ctx.stroke();
  ctx.lineWidth = 0.16;
  for (let x = -21.4; x < 20; x += 0.9) { const y = sheerY(x); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 1.3); ctx.stroke(); }
  // the hull side, lit from above, darker towards the water
  ctx.fillStyle = lin(ctx, 0, -13.6, 0, 3, [[0, lit(wood, 0.12)], [0.35, wood], [0.8, dim(wood, 0.35)], [1, dim(wood, 0.6)]]);
  ctx.beginPath(); galHull(ctx); ctx.fill();
  ctx.save(); ctx.beginPath(); galHull(ctx); ctx.clip();
  // planking: strakes running with the sheer, and butt joints
  ctx.strokeStyle = galA(dark, 0.45); ctx.lineWidth = 0.1;
  for (let y = -13; y < 3; y += 0.85) {
    ctx.beginPath();
    for (let x = -22; x <= 21; x += 1) { const yy = y + Math.pow(x / 21, 2) * -1.1; if (x === -22) ctx.moveTo(x, yy); else ctx.lineTo(x, yy); }
    ctx.stroke();
    for (let k = 0; k < 6; k++) { const x = -20 + ((k * 7.3 + y * 3.1) % 39 + 39) % 39, yy = y + Math.pow(x / 21, 2) * -1.1; ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x, yy + 0.85); ctx.stroke(); }
  }
  // the wales: two heavy bands of timber
  for (const [y, w] of [[-6.2, 0.75], [-2.6, 0.65]]) {
    ctx.strokeStyle = dim(wood, 0.45); ctx.lineWidth = w; ctx.beginPath();
    for (let x = -22; x <= 21; x += 1) { const yy = y + Math.pow(x / 21, 2) * -1.6; if (x === -22) ctx.moveTo(x, yy); else ctx.lineTo(x, yy); }
    ctx.stroke();
    ctx.strokeStyle = galA(lit(wood, 0.3), 0.5); ctx.lineWidth = 0.12; ctx.stroke();
  }
  // the cursed ship: sprung planks and holes
  if (P.gh > 0.02) {
    const a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * P.gh;
    for (let i = 0; i < 6; i++) {
      const x = -17 + seeded(i * 4 + 1) * 32, y = -8.5 + seeded(i * 4 + 2) * 9, w = 1.2 + seeded(i * 4 + 3) * 1.6;
      ctx.fillStyle = '#04120f'; ctx.beginPath(); ctx.moveTo(x - w, y); ctx.lineTo(x - w * 0.3, y - 0.5); ctx.lineTo(x + w * 0.2, y - 0.2); ctx.lineTo(x + w, y + 0.1); ctx.lineTo(x + w * 0.4, y + 0.55); ctx.lineTo(x - w * 0.5, y + 0.35); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(140,255,190,0.55)'; ctx.lineWidth = 0.1; ctx.stroke();
    }
    ctx.globalAlpha = a0;
  }
  ctx.restore();
  // gold trim under the deck edge
  ctx.strokeStyle = gold; ctx.lineWidth = 0.28;
  ctx.beginPath(); GAL_SHEER.forEach(([x, y], i) => i ? ctx.lineTo(x, y + 0.75) : ctx.moveTo(x + 0.3, y + 0.75)); ctx.stroke();
  // stern gallery: three windows with gold frames
  for (let i = 0; i < 3; i++) {
    const x = -20.6 + i * 2.35, y = -12.2;
    ctx.fillStyle = gold; ctx.fillRect(x - 0.15, y - 0.15, 1.75, 1.95);
    ctx.fillStyle = galLight(P, 0.25); ctx.fillRect(x, y, 1.45, 1.65);
    ctx.fillStyle = galA(dark, 0.6); ctx.fillRect(x + 0.68, y, 0.1, 1.65); ctx.fillRect(x, y + 0.78, 1.45, 0.1);
  }
  // gunports: open lids, red insides, the cannon run out
  for (let i = 0; i < 6; i++) {
    const x = -6.4 + i * 3, y = -5.2 + Math.pow(x / 21, 2) * -1.6;
    ctx.save(); ctx.translate(x, y - 0.55); ctx.rotate(-0.9 - 0.04 * Math.sin(t * 1.3 + i)); ctx.fillStyle = galC(P, '#6a3a1c'); ctx.fillRect(-0.65, -1.1, 1.3, 1.1); ctx.strokeStyle = galA(dark, 0.8); ctx.lineWidth = 0.08; ctx.strokeRect(-0.65, -1.1, 1.3, 1.1); ctx.restore();
    ctx.fillStyle = galC(P, '#8c2418', 'red'); ctx.fillRect(x - 0.65, y - 0.55, 1.3, 1.1);
    { const a0 = ctx.globalAlpha; ctx.fillStyle = galLight(P, 0.6); ctx.globalAlpha = a0 * P.gh; ctx.fillRect(x - 0.65, y - 0.55, 1.3, 1.1); ctx.globalAlpha = a0; }
    ctx.fillStyle = galC(P, '#1c1c20', 'iron'); ctx.fillRect(x - 0.32, y - 0.2, 0.64, 0.55);
    ctx.fillStyle = galC(P, '#2c2c30', 'iron'); ctx.beginPath(); ctx.ellipse(x, y + 0.08, 0.36, 0.33, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#050505'; ctx.beginPath(); ctx.arc(x, y + 0.08, 0.17, 0, TAU); ctx.fill();
  }
  // the anchor hanging at the cathead
  const ax = 14.2, ay = -8.2 + 0.08 * Math.sin(t * 1.05);
  ctx.strokeStyle = galC(P, '#2a2a2e', 'iron'); ctx.lineCap = 'round'; ctx.lineWidth = 0.32;
  ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + 0.1, ay + 4.2); ctx.moveTo(ax - 0.9, ay + 0.6); ctx.lineTo(ax + 0.9, ay + 0.6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax - 1.3, ay + 3.1); ctx.quadraticCurveTo(ax - 0.9, ay + 4.6, ax + 0.1, ay + 4.3); ctx.quadraticCurveTo(ax + 1.1, ay + 4.6, ax + 1.5, ay + 3.1); ctx.stroke();
  ctx.lineWidth = 0.12; ctx.beginPath(); ctx.arc(ax, ay - 0.25, 0.3, 0, TAU); ctx.stroke();
  // beakhead and a carved scroll at the bow
  ctx.fillStyle = galC(P, '#6a3c1e'); ctx.beginPath(); ctx.moveTo(19.6, -9.8); ctx.lineTo(23.2, -9.4); ctx.quadraticCurveTo(22.4, -7.6, 19.4, -6.4); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = gold; ctx.lineWidth = 0.22; ctx.beginPath(); ctx.arc(22.4, -8.9, 0.55, 0.3, 5.6); ctx.stroke();
  // outline, and on the cursed ship a cold rim light
  ctx.strokeStyle = galA(galC(P, '#1c0e06', 'dark'), 0.9); ctx.lineWidth = 0.22; ctx.lineJoin = 'round';
  ctx.beginPath(); galHull(ctx); ctx.stroke();
  if (P.gh > 0.02) { ctx.strokeStyle = `rgba(130,255,180,${0.55 * P.gh})`; ctx.lineWidth = 0.3; ctx.beginPath(); GAL_SHEER.forEach(([x, y], i) => i ? ctx.lineTo(x, y + 0.2) : ctx.moveTo(x, y + 0.2)); ctx.stroke(); }
}
// The colour of a light on board: dark glass by day, warm when lit, green when cursed.
function galLight(P, base, flick = 0) {
  const lit0 = Math.max(P.lit || 0, P.night ? 1 : 0);
  const warm = mixHex(galC(P, '#2a3448', 'dark'), '#ffcf70', clamp(lit0 * (0.85 + 0.15 * flick), 0, 1));
  return mixHex(warm, '#9dffb4', P.gh);
}
// A stern lantern on its bracket: cap, a six-sided glass, a base and a finial.
function drawLantern(ctx, P, x, y, s, i) {
  const fl = 0.5 + 0.5 * Math.sin(P.t * 11 + i * 3) * Math.sin(P.t * 7.3 + i);
  const metal = galC(P, '#c89a3a', 'gold'), glass = galLight(P, 1, fl);
  ctx.save(); ctx.translate(x, y + 0.06 * Math.sin(P.t * 2 + i)); ctx.scale(s, s);
  ctx.strokeStyle = metal; ctx.lineWidth = 0.22; ctx.beginPath(); ctx.moveTo(0, 1.9); ctx.lineTo(0, 3.1); ctx.stroke();
  ctx.fillStyle = metal; ctx.beginPath(); ctx.moveTo(-0.9, -1.1); ctx.lineTo(0, -2.1); ctx.lineTo(0.9, -1.1); ctx.closePath(); ctx.fill();
  ctx.fillRect(-0.12, -2.6, 0.24, 0.6);
  ctx.fillStyle = glass; ctx.beginPath(); ctx.moveTo(-0.75, -1.1); ctx.lineTo(0.75, -1.1); ctx.lineTo(0.95, 0.4); ctx.lineTo(0.6, 1.5); ctx.lineTo(-0.6, 1.5); ctx.lineTo(-0.95, 0.4); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = galA(galC(P, '#3a2a10', 'dark'), 0.85); ctx.lineWidth = 0.12; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -1.1); ctx.lineTo(0, 1.5); ctx.moveTo(-0.95, 0.4); ctx.lineTo(0.95, 0.4); ctx.stroke();
  ctx.fillStyle = metal; ctx.fillRect(-0.7, 1.5, 1.4, 0.45);
  ctx.restore();
}
// A lookout in the main top: tricorne, a striped shirt, a spyglass he sweeps across the sea.
// On the cursed ship he is a skeleton.
function drawLookout(ctx, P, top) {
  const t = P.t, gh = P.gh, sweep = Math.sin(t * 0.6) * 0.35;
  const skin = P.gh > 0.5 ? galC(P, '#e8e4d0', 'cloth') : galC(P, '#f0b88a', 'cloth');
  ctx.save(); ctx.translate(top.x + 0.3, top.y - 1.2 + 0.12 * Math.sin(t * 1.6));
  ctx.fillStyle = galC(P, '#e8e8e8', 'cloth'); ctx.fillRect(-0.85, -0.6, 1.7, 1.2);
  ctx.fillStyle = galC(P, '#b02a22', 'red'); ctx.fillRect(-0.85, -0.25, 1.7, 0.28); ctx.fillRect(-0.85, 0.3, 1.7, 0.25);
  ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(0, -1.35, 0.78, 0, TAU); ctx.fill();
  if (gh > 0.5) { ctx.fillStyle = '#062018'; ctx.beginPath(); ctx.arc(0.12, -1.45, 0.2, 0, TAU); ctx.arc(0.55, -1.45, 0.2, 0, TAU); ctx.fill(); ctx.fillRect(0.1, -0.95, 0.5, 0.1); }
  else { ctx.fillStyle = '#1a1010'; ctx.beginPath(); ctx.arc(0.5, -1.45, 0.12, 0, TAU); ctx.fill(); ctx.fillRect(0.2, -1.66, 0.55, 0.1); ctx.fillStyle = galC(P, '#3a2214', 'dark'); ctx.beginPath(); ctx.arc(0.2, -0.95, 0.45, 0, Math.PI); ctx.fill(); }
  ctx.fillStyle = galC(P, '#1d1a22', 'dark'); ctx.beginPath(); ctx.moveTo(-1.25, -1.75); ctx.quadraticCurveTo(0, -3.3, 1.25, -1.75); ctx.quadraticCurveTo(0, -2.2, -1.25, -1.75); ctx.fill();
  ctx.fillStyle = galC(P, '#d8a23a', 'gold'); ctx.fillRect(-0.15, -2.6, 0.3, 0.3);
  // the spyglass, at his eye, sweeping
  ctx.save(); ctx.translate(0.55, -1.4); ctx.rotate(sweep * 0.3 - 0.05);
  ctx.fillStyle = galC(P, '#c89a3a', 'gold'); ctx.fillRect(0, -0.22, 2.2, 0.44); ctx.fillStyle = galC(P, '#6a3c1e'); ctx.fillRect(0.6, -0.26, 0.6, 0.52);
  ctx.restore();
  ctx.strokeStyle = skin; ctx.lineWidth = 0.35; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0.4, -0.4); ctx.lineTo(1.4, -1.3 + sweep * 0.1); ctx.stroke();
  ctx.restore();
}

/* ---------------------------------------------------------------- draw */
function drawGalleon(ctx, C) {
  const p = W.props.galleon; if (p.state === 'hidden') return;
  const P = galPose(p), k = P.k;
  if (p.x < view.left - 40 * k || p.x > view.right + 40 * k) return;
  const ink = galA(galC(P, '#2a1a0e', 'dark'), 0.95), rope = galA(galC(P, '#3a2a18', 'dark'), 0.85);
  const solid = 1 - clamp(p.fade || 0, 0, 1); if (solid <= 0) return;
  ctx.save(); ctx.globalAlpha = solid;
  // the wake she leaves (world units): foam streaks that spread and fade
  for (const w of p.wake) {
    const u = w.age / 9, a = w.v * (1 - u) * (P.night ? 0.35 : 0.6);
    if (a <= 0.01) continue;
    ctx.fillStyle = P.gh > 0.2 ? `rgba(150,255,200,${a})` : `rgba(255,255,255,${a})`;
    ctx.beginPath(); ctx.ellipse(w.x - P.d * w.age * 0.8, P.wl + 0.6 + w.age * 0.32, 1.6 + w.age * 1.4, 0.22 + w.age * 0.05, 0, 0, TAU); ctx.fill();
    ctx.globalAlpha = 0.6 * solid; ctx.beginPath(); ctx.ellipse(w.x - P.d * w.age * 0.5, P.wl + 0.2 - w.age * 0.05, 1 + w.age * 0.9, 0.15, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = solid;
  }
  // a dark reflection under her
  const c0 = galPt(p, -1, 0, P);
  ctx.fillStyle = P.gh > 0.1 ? `rgba(20,90,70,${0.25 + 0.15 * P.gh})` : (P.night ? 'rgba(4,8,24,0.3)' : 'rgba(20,40,60,0.18)');
  ctx.beginPath(); ctx.ellipse(c0.x, P.wl + 2.2 * k, 21 * k, 2.2 * k, 0, 0, TAU); ctx.fill();
  // below the waterline she is under the sea
  ctx.beginPath(); ctx.rect(view.left, view.top, view.vw, P.wl + 0.35 - view.top); ctx.clip();
  ctx.translate(p.x, P.wl + P.heave); ctx.scale(P.d * k, k); ctx.rotate(-P.pitch);
  ctx.globalAlpha = solid * (1 - 0.22 * P.gh);
  const masts = GAL_MASTS.map(m => galMast(m, P)), [miz, main, fore] = masts;
  const sway = i => 0.25 + 0.2 * Math.sin(P.t * 1.3 + i * 1.7);
  // the bowsprit and its jibboom
  const bsA = { x: 16.5, y: -9.2 }, bsB = { x: 30.5, y: -15.6 - 0.15 * Math.sin(P.t * 1.05) };
  ctx.strokeStyle = galC(P, '#5a3a20'); ctx.lineCap = 'round'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(bsA.x, bsA.y); ctx.lineTo(bsB.x, bsB.y); ctx.stroke();
  ctx.strokeStyle = ink; ctx.lineWidth = 0.12; ctx.stroke();
  // stays and backstays (behind the sails)
  const mh = M => M.at(M.m.len), tp = M => M.at(M.m.len * M.m.top);
  galRope(ctx, mh(fore), bsB, sway(1), 0.16, rope);
  galRope(ctx, tp(fore), { x: 24, y: -12.3 }, sway(2), 0.18, rope);
  galRope(ctx, tp(main), fore.at(2), sway(3), 0.2, rope);
  galRope(ctx, mh(main), tp(fore), sway(4), 0.14, rope);
  galRope(ctx, tp(miz), main.at(6), sway(5), 0.16, rope);
  galRope(ctx, mh(miz), main.at(main.m.len * 0.82), sway(6), 0.12, rope);
  for (const M of masts) galRope(ctx, mh(M), { x: M.m.x - 7.5, y: sheerY(M.m.x - 7.5) - 1 }, sway(M.m.ph * 7) * 0.6, 0.12, rope);
  // jibs on the fore stays
  drawJib(ctx, galMid(mh(fore), bsB, 0.28), galMid(mh(fore), bsB, 0.92), { x: 19, y: -12 }, 1.4 * P.wind + 0.3, P, 1.7);
  drawJib(ctx, galMid(tp(fore), { x: 24, y: -12.3 }, 0.15), galMid(tp(fore), { x: 24, y: -12.3 }, 0.9), { x: 14.5, y: -10.5 }, 1.2 * P.wind + 0.3, P, 3.1);
  // masts: tapered, lit down one side, iron hoops, a fighting top on each
  for (const M of masts) {
    const b = M.at(-1), h = M.at(M.m.len), w0 = M.m.id === 'mizzen' ? 0.55 : 0.75;
    const ca = Math.cos(M.a), sa = Math.sin(M.a), wood = galC(P, '#7a5030');
    ctx.fillStyle = lin(ctx, b.x - w0, b.y, b.x + w0, b.y, [[0, lit(wood, 0.25)], [0.5, wood], [1, dim(wood, 0.35)]]);
    ctx.beginPath(); ctx.moveTo(b.x - ca * w0, b.y - sa * w0); ctx.lineTo(h.x - ca * w0 * 0.45, h.y - sa * w0 * 0.45); ctx.lineTo(h.x + ca * w0 * 0.45, h.y + sa * w0 * 0.45); ctx.lineTo(b.x + ca * w0, b.y + sa * w0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 0.1; ctx.stroke();
    ctx.strokeStyle = galC(P, '#26262a', 'iron'); ctx.lineWidth = 0.18;
    for (let i = 1; i < 6; i++) { const q = M.at(M.m.len * M.m.top * i / 6), ww = w0 * (1 - 0.4 * i / 6); ctx.beginPath(); ctx.moveTo(q.x - ca * ww, q.y - sa * ww); ctx.lineTo(q.x + ca * ww, q.y + sa * ww); ctx.stroke(); }
    // the truck at the top
    ctx.fillStyle = galC(P, '#d8a23a', 'gold'); ctx.beginPath(); ctx.arc(h.x, h.y - 0.2, 0.32, 0, TAU); ctx.fill();
  }
  // square sails, aft to fore, on their yards
  const sails = [];
  const sq = (M, h0, h1, w0, w1, o) => {
    const y0 = galYard(M, h0, w0), y1 = galYard(M, h1, w1);
    return Object.assign({ tl: { x: y0.a.x, y: y0.a.y + 0.25 }, tr: { x: y0.b.x, y: y0.b.y + 0.25 }, bl: y1.a, br: y1.b, y0, y1 }, o);
  };
  const bul = (i, a) => (a * (0.3 + 0.7 * P.wind)) * (0.88 + 0.12 * Math.sin(P.t * 1.7 + i));
  const rip = 0.12 + 0.5 * (1 - P.wind);
  const L = m => m.m.len;
  sails.push(sq(miz, L(miz) * 0.92, L(miz) * 0.58, 3.6, 4.6, { bulge: bul(0, 1.3), lift: 0.6, seed: 1.1, rip, M: miz }));
  sails.push(sq(main, L(main) * 0.88, L(main) * 0.6, 5.2, 6.8, { bulge: bul(1, 1.8), lift: 0.8, seed: 2.3, rip, patch: true, M: main }));
  sails.push(sq(main, L(main) * 0.56, L(main) * 0.22, 7.4, 8.2, { bulge: bul(2, 2.4), lift: 1.4, seed: 3.7, rip, emblem: true, free: true, M: main }));
  sails.push(sq(fore, L(fore) * 0.88, L(fore) * 0.6, 4.6, 6, { bulge: bul(3, 1.6), lift: 0.7, seed: 4.9, rip, M: fore }));
  sails.push(sq(fore, L(fore) * 0.56, L(fore) * 0.2, 6.4, 7.2, { bulge: bul(4, 2.2), lift: 1.2, seed: 6.1, rip, patch: true, free: true, M: fore }));
  const sp = drawSpanker(ctx, miz, P);
  for (const S of sails) {
    S.tat = P.gh;
    if (S.free) { S.bl = { x: S.bl.x + 0.6, y: S.bl.y }; S.br = { x: S.br.x - 0.2, y: S.br.y }; }   // a course's foot is free
    drawSail(ctx, S, P);
  }
  // yards over the sails, with lifts to the masthead and braces down to the deck
  const yardsDone = new Set();
  for (const S of sails) for (const Y of [S.y0, S.free ? null : S.y1]) {
    if (!Y) continue; const key = Math.round(Y.c.y * 10) + ':' + Math.round(Y.c.x); if (yardsDone.has(key)) continue; yardsDone.add(key);
    ctx.strokeStyle = galC(P, '#5a3a20'); ctx.lineCap = 'round'; ctx.lineWidth = 0.42;
    ctx.beginPath(); ctx.moveTo(Y.a.x - 0.4, Y.a.y); ctx.lineTo(Y.b.x + 0.4, Y.b.y); ctx.stroke();
    const top = mh(S.M);
    galRope(ctx, top, Y.a, 0.15, 0.08, rope); galRope(ctx, top, Y.b, 0.15, 0.08, rope);
  }
  for (const S of sails) if (S.free) {
    // braces and sheets from the course corners down to the rail
    galRope(ctx, S.y0.a, { x: S.y0.a.x - 4, y: sheerY(S.y0.a.x - 4) - 1.2 }, 0.5 + 0.3 * Math.sin(P.t * 1.4 + S.seed), 0.08, rope);
    const cl = sailAt(S, 0, 1), cr = sailAt(S, 1, 1);
    galRope(ctx, cl, { x: cl.x - 2.5, y: sheerY(cl.x - 2.5) - 1.2 }, 0.3 * (1 - P.wind) + 0.1, 0.09, rope);
    galRope(ctx, cr, { x: cr.x + 2, y: sheerY(cr.x + 2) - 1.2 }, 0.3 * (1 - P.wind) + 0.1, 0.09, rope);
  }
  galRope(ctx, sp.peak, mh(miz), 0.2, 0.08, rope);
  // fighting tops and the lookout in the main top
  for (const M of masts) {
    const q = tp(M), w = M.m.id === 'main' ? 2.2 : 1.8;
    if (M.m.id === 'main') drawLookout(ctx, P, q);
    ctx.fillStyle = galC(P, '#6a4224'); ctx.beginPath(); ctx.moveTo(q.x - w, q.y - 1.2); ctx.lineTo(q.x + w, q.y - 1.2); ctx.lineTo(q.x + w * 0.7, q.y + 0.4); ctx.lineTo(q.x - w * 0.7, q.y + 0.4); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 0.1; ctx.stroke();
    ctx.strokeStyle = galA(galC(P, '#3a2010', 'dark'), 0.6); ctx.lineWidth = 0.08; for (let i = 1; i < 5; i++) { const x = q.x - w + i * w / 2.5; ctx.beginPath(); ctx.moveTo(x, q.y - 1.2); ctx.lineTo(x * 0.85 + q.x * 0.15, q.y + 0.4); ctx.stroke(); }
    ctx.fillStyle = galC(P, '#8a5a30'); ctx.fillRect(q.x - w, q.y - 1.45, 2 * w, 0.32);
  }
  // flags: the Jolly Roger at the main truck, long pennants at the fore and mizzen
  { const h = mh(main); galFlag(ctx, P, h.x - 0.2, h.y - 3.6, 7.5, 4.2, '#161418', { kind: 'dark', emblem: true, ph: 0 }); ctx.strokeStyle = galC(P, '#5a3a20'); ctx.lineWidth = 0.22; ctx.beginPath(); ctx.moveTo(h.x, h.y); ctx.lineTo(h.x - 0.1, h.y - 3.8); ctx.stroke(); }
  { const h = mh(fore); galFlag(ctx, P, h.x, h.y - 0.4, 9, 1.6, '#c8282a', { pennant: true, ph: 1.3 }); }
  { const h = mh(miz); galFlag(ctx, P, h.x, h.y - 0.4, 7, 1.3, '#c8282a', { pennant: true, ph: 2.6 }); }
  // the hull
  drawGalHull(ctx, P);
  // shrouds with ratlines, from the channels outside the hull up to each top
  for (const M of masts) {
    const q = tp(M), n = M.m.id === 'mizzen' ? 3 : 4, lines = [];
    for (let i = 0; i < n; i++) {
      const x = M.m.x - 3.4 + i * 1.5, a = { x, y: sheerY(x) + 0.5 }, b = { x: q.x - 1.4 + i * (2.8 / (n - 1)), y: q.y + 0.3 };
      lines.push([a, b]); galRope(ctx, a, b, 0.05, 0.12, rope);
    }
    ctx.strokeStyle = galA(galC(P, '#3a2a18', 'dark'), 0.6); ctx.lineWidth = 0.07;
    for (let s = 0.12; s < 0.95; s += 0.085) {
      ctx.beginPath();
      lines.forEach(([a, b], i) => { const o = galMid(a, b, s); if (i) ctx.lineTo(o.x, o.y + 0.04 * Math.sin(i * 2 + s * 9)); else ctx.moveTo(o.x, o.y); });
      ctx.stroke();
    }
    // topmast shrouds
    const h = M.at(L(M) * 0.86);
    galRope(ctx, { x: q.x - 1.6, y: q.y - 1.2 }, h, 0.05, 0.08, rope); galRope(ctx, { x: q.x + 1.6, y: q.y - 1.2 }, h, 0.05, 0.08, rope);
  }
  // lanterns: two big ones on the stern castle, one at the bow
  drawLantern(ctx, P, -21.6, -16.6, 1.05, 0); drawLantern(ctx, P, -14.2, -16.6, 1.05, 1); drawLantern(ctx, P, 18.6, -13.6, 0.75, 2);
  // the sea laps along her waterline, and a bow wave when she has way on
  ctx.globalAlpha = solid;
  const foam = P.gh > 0.2 ? mixHex('#ffffff', '#9dffc0', P.gh) : (P.night ? '#c8d4ee' : '#ffffff');
  ctx.fillStyle = galA(foam, P.night ? 0.5 : 0.8);
  ctx.beginPath(); ctx.moveTo(-20.2, 0.3);
  for (let x = -20; x <= 18.4; x += 0.8) ctx.lineTo(x, -0.25 - 0.18 * Math.abs(Math.sin(P.t * 3 + x * 0.9)));
  ctx.lineTo(18.4, 0.4); ctx.closePath(); ctx.fill();
  const v = clamp((p.vx || 0) / 7, 0, 1);
  if (v > 0.02) {
    ctx.fillStyle = galA(foam, 0.85 * v + 0.1);
    ctx.beginPath(); ctx.moveTo(15.5, 0.3); ctx.quadraticCurveTo(18.5, -1.6 * v - 0.3, 20.4 + 1.4 * v, -0.2 - 0.7 * v);
    ctx.quadraticCurveTo(21.6 + 2 * v, 0.2, 22.4 + 3 * v, 0.4); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 7; i++) {
      const u = mod(P.t * 1.6 + i / 7, 1), x = 19 + u * (2.5 + 3 * v) + seeded(i) * 1.2, y = -0.8 - Math.sin(u * Math.PI) * (1.2 + 1.4 * v);
      ctx.globalAlpha = solid * (1 - u) * v; ctx.beginPath(); ctx.arc(x, y, 0.22 + 0.15 * seeded(i + 4), 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = solid;
  }
  ctx.restore();
}

/* ----------------------------------------------- the curse: glow, fog, gloom */
// Drawn over the whole scene (after the weather tint), so the green burns through the gloom.
function drawGalleonGlow(ctx) {
  const p = W.props.galleon; if (p.state === 'hidden') return;
  const P = galPose(p), gh = P.gh, gl = clamp(p.gloom ?? gh, 0, 1), v = view, t = P.t, k = P.k;
  if (gl > 0.005) {
    ctx.fillStyle = `rgba(4,34,26,${0.52 * gl})`; ctx.fillRect(v.left, v.top, v.vw, v.vh);
    const c = galPt(p, 0, -14, P);
    const vg = ctx.createRadialGradient(c.x, c.y, 10, c.x, c.y, v.vw * 0.9);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,14,10,${0.5 * gl})`);
    ctx.fillStyle = vg; ctx.fillRect(v.left, v.top, v.vw, v.vh);
  }
  const lit0 = Math.max(p.lit || 0, P.night ? 1 : 0), solid = 1 - clamp(p.fade || 0, 0, 1);
  if ((gh < 0.01 && lit0 < 0.01) || solid <= 0) { if (p.flash > 0) galFlash(ctx, p); return; }
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = solid;
  const glow = (x, y, r, col, a) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, galA(col, a)); g.addColorStop(0.35, galA(col, a * 0.45)); g.addColorStop(1, galA(col, 0)); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); };
  const lightCol = mixHex('#ffb050', '#5cff9a', gh), lights = [[-21.6, -16.6, 1], [-14.2, -16.6, 1], [18.6, -13.6, 0.7]];
  // a sickly halo round the whole ship
  if (gh > 0.01) { const c = galPt(p, -1, -14, P); glow(c.x, c.y, 34 * k, '#3cff90', 0.16 * gh); }
  lights.forEach(([lx, ly, s], i) => {
    const fl = 0.8 + 0.2 * Math.sin(t * 11 + i * 3) * Math.sin(t * 7.3 + i), q = galPt(p, lx, ly, P);
    const a = (0.35 * lit0 * (1 - gh) + 0.8 * gh) * fl;
    glow(q.x, q.y, (5 + 6 * gh) * s * k, lightCol, a);
    // its light running down the water in broken ripples
    for (let j = 0; j < 9; j++) {
      const y = P.wl + 1 + j * 1.9, x = q.x + Math.sin(t * 2.2 + j * 1.3 + i) * (0.6 + j * 0.2);
      const w = (2.4 - j * 0.12) * s * k * 0.6 * (0.6 + 0.4 * Math.sin(t * 3.1 + j * 1.9 + i));
      ctx.fillStyle = galA(lightCol, a * 0.5 * (1 - j / 9));
      ctx.fillRect(x - w, y, w * 2, 0.22); ctx.fillRect(x - w * 0.4 + Math.sin(t * 4 + j) * 0.8, y + 0.9, w * 0.8, 0.18);
    }
  });
  if (gh > 0.01) {
    // stern windows and gunports burning, the skull on the main course
    for (let i = 0; i < 3; i++) { const q = galPt(p, -19.9 + i * 2.35, -11.4, P); glow(q.x, q.y, 3.2 * k, '#5cff9a', 0.4 * gh); }
    for (let i = 0; i < 6; i++) { const x = -6.4 + i * 3, q = galPt(p, x, -5.2 + Math.pow(x / 21, 2) * -1.6, P); glow(q.x, q.y, 2.2 * k, '#5cff9a', 0.35 * gh * (0.8 + 0.2 * Math.sin(t * 5 + i))); }
    { const q = galPt(p, -0.4, -21.5, P); glow(q.x, q.y, 7 * k, '#7dffb0', 0.3 * gh * (0.85 + 0.15 * Math.sin(t * 2.4))); }
    // green light on the water under her
    const c = galPt(p, -1, 0, P);
    { const cy = P.wl + 2.5 * k, g = ctx.createRadialGradient(c.x, cy, 0, c.x, cy, 26 * k);
      g.addColorStop(0, `rgba(60,255,150,${0.16 * gh})`); g.addColorStop(0.6, `rgba(60,255,150,${0.06 * gh})`); g.addColorStop(1, 'rgba(60,255,150,0)');
      ctx.save(); ctx.translate(c.x, cy); ctx.scale(1, 0.13); ctx.translate(-c.x, -cy); ctx.fillStyle = g; ctx.fillRect(c.x - 26 * k, cy - 26 * k, 52 * k, 52 * k); ctx.restore(); }
    // her hull mirrored in the water as broken green glints
    for (let j = 0; j < 14; j++) {
      const y = P.wl + 0.8 + j * 0.9, w = (18 - j * 0.9) * k * (0.6 + 0.4 * Math.sin(t * 1.7 + j * 2.3));
      ctx.fillStyle = `rgba(110,255,170,${0.1 * gh * (1 - j / 14)})`;
      for (let m = -1; m <= 1; m++) { const x = c.x + m * w * 0.7 + Math.sin(t * 2.1 + j + m) * 2; ctx.fillRect(x - w * 0.25, y, w * 0.5, 0.25); }
    }
    // wisps rising off her
    for (let i = 0; i < 16; i++) {
      const u = mod(t * 0.11 + i / 16, 1), lx = -20 + seeded(i * 3) * 40 + Math.sin(t * 0.8 + i) * 1.5, ly = -6 - u * 34;
      const q = galPt(p, lx, ly, P), a = Math.sin(u * Math.PI) * gh * 0.55;
      glow(q.x, q.y, (0.8 + u * 1.6) * k, '#8dffc0', a);
    }
  }
  ctx.restore();
  if (gh > 0.01) {
    // fog banks (they stay while she melts into them) creeping over the water
    for (let i = 0; i < 9; i++) {
      const x = v.left + mod(i * 61 + t * (2 + seeded(i) * 2), v.vw + 80) - 40, y = P.wl + 1 + seeded(i + 9) * 10;
      const g = ctx.createRadialGradient(x, y, 0, x, y, 26 + seeded(i + 3) * 16);
      g.addColorStop(0, `rgba(120,200,170,${gh * (0.18 + 0.3 * clamp(p.fade || 0, 0, 1))})`); g.addColorStop(1, 'rgba(120,200,170,0)');
      ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.22); ctx.translate(-x, -y); ctx.fillStyle = g; ctx.fillRect(x - 45, y - 45, 90, 90); ctx.restore();
    }
  }
  galFlash(ctx, p);
}
function galFlash(ctx, p) { if (p.flash > 0) { const v = view; ctx.fillStyle = `rgba(150,255,190,${0.5 * p.flash * p.flash})`; ctx.fillRect(v.left, v.top, v.vw, v.vh); } }

/* -------------------------------------------------------------- update */
function updateGalleon(dt) {
  const p = W.props.galleon;
  if (p.state === 'hidden') { p.lx = null; if (p.wake.length) p.wake.length = 0; return; }
  p.x += (p.dir || 1) * (p.speed || 0) * dt;
  if (p.lx != null && dt > 0) p.vx = lerp(p.vx || 0, Math.abs(p.x - p.lx) / dt, Math.min(1, dt * 2.5));
  p.lx = p.x;
  p.wakeT += dt;
  if (p.vx > 0.4 && p.wakeT > 0.15) { p.wakeT = 0; const st = galPt(p, -19.8, 0); p.wake.push({ x: st.x, age: 0, v: clamp(p.vx / 7, 0, 1) }); }
  for (const w of p.wake) w.age += dt;
  while (p.wake.length && p.wake[0].age > 9) p.wake.shift();
  // the moment the curse takes hold: a green flash
  if (p.ghost > 0.4 && !p.flashed) { p.flashed = true; p.flash = 1; }
  if (p.ghost < 0.05) p.flashed = false;
  p.flash = Math.max(0, p.flash - dt * 1.8);
  // no dolphins or whales wandering through the scene while she is here
  visitorTimer = Math.max(visitorTimer, 3);
}

/* --------------------------------------------------------------- block */
// Where "sea" is: the open water between the left edge of the screen and the beach, with her whole
// length clear of both (on a narrow screen or a close zoom she is a little further out, so smaller).
const GAL_SHORE = 104;
function galleonFit(p) { p.k = clamp((GAL_SHORE - view.left) / 92, 0.85, 1.45); }
function galleonX(x, p) {
  if (x !== 'sea') return resolveX(x);
  const k = p.k, lo = view.left + 33 * k, hi = GAL_SHORE - 47 * k;
  return clamp((view.left + GAL_SHORE) / 2 + 4, lo, Math.max(lo, hi));
}
EXTRA_BLOCKS.galleon = s => {
  const p = W.props.galleon, T = s.for || 0;
  let t = 0, x0 = null, x1 = null;
  return { update(dt) {
    if (x0 == null) {
      if (s.from != null || p.state === 'hidden') { p.state = 'rest'; galleonFit(p); p.x = galleonX(s.from ?? 'L-75', p) - 30 * p.k; p.lx = null; p.vx = 0; p.wake.length = 0; }
      x0 = p.x; x1 = s.x != null ? galleonX(s.x, p) : p.x;
    }
    t += dt; p.x = lerp(x0, x1, T ? ease(clamp(t / T, 0, 1)) : 1);
    return t >= T;
  } };
};
