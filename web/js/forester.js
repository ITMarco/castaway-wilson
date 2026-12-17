'use strict';
/* Castaway Wilson - the palm comes down, and the forester puts it back.
   Wilson's axe and blanket (gear), the felled palm (W.palm.fall, gone, grow: see palmAngle and
   drawPalmArt), smoke signals, the forester (an animal, 'ranger') and his little green boat
   (a prop, 'rangerboat'), and the sapling he plants. */

const CHOP_T = 0.85, SIGNAL_T = 2.4, RANGER_K = 1.15;   // RANGER_K: the forester's size (Wilson's height)

/* ------------------------------------------------------------ the palm */
// How far the palm has keeled over (radians, to the right) and dropped (world units).
function palmFall() { const f = ease(clamp(W.palm.fall || 0, 0, 1)); return { ang: f * f * Math.PI / 2 * 0.97, drop: f * f * f * 12 }; }
// A point on the palm sprite as drawn now: swayed or felled about the pivot, grown from it.
function palmXf(pt) {
  const a = art(), g = W.palm.grow ?? 1, f = palmFall(), p = rotAround(pt, a.pivot, palmAngle());
  return { x: a.pivot.x + (p.x - a.pivot.x) * g, y: a.pivot.y + (p.y - a.pivot.y) * g + f.drop };
}
// The top of the stump that is left (where the art's trunk was cut).
function stumpTop() { const a = art(); return { x: a.pivot.x, y: a.pivot.y }; }

/* ------------------------------------------------------------ Wilson's gear */
// The felling swing, 0 (wound up behind his back shoulder) .. 1 (the blade in the trunk), at time
// t into the chop anim: he pulls the axe out and draws it back, holds, and swings it round.
const CHOP_HIT = 0.6;   // when in each stroke the blade bites
function chopSwing(t) {
  const c = (t % CHOP_T) / CHOP_T;
  if (c < 0.1) return 1;
  if (c < 0.46) return 1 - ease((c - 0.1) / 0.36);
  if (c < 0.5) return 0;
  if (c < CHOP_HIT) { const u = (c - 0.5) / (CHOP_HIT - 0.5); return u * u; }   // speeding up into the hit
  return 1;
}
// The axe's haft as he holds it, in 3D: swung round level (a horizontal arc), seen from the side
// and a little above, so the far side of the arc is higher up the picture. ang: round the arc,
// pi pointing behind him, 3pi/2 at us, 2pi straight ahead; lift: how far it points up.
function axePose() {
  const g = W.wilson, s = g.anim === 'chop' ? chopSwing(g.at) : 1;
  const ang = lerp(Math.PI - 0.35, TAU - 0.75, s), lift = lerp(0.4, -0.08, s);
  const x = Math.cos(ang), z = Math.sin(ang), n = Math.hypot(x, lift, z);
  return { s, ang, x: x / n, y: lift / n, z: z / n };
}
// An axe in both hands, swung level: a wooden haft through his fists, the head at the far end with
// its edge leading the swing (so the blade goes into the trunk). Drawn behind him (with the far arm)
// while the head is round the back of the arc, in front of him otherwise.
function drawAxe(ctx, far, near, dark) {
  const S = WILSON_SCALE, d = W.wilson.rig.d || 1, q = axePose();
  if ((q.z > 0.12) !== !!dark) return;
  const a = far.hand.P, b = near.hand.P, grip = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  const L = 7.6 * S, v = { x: d * q.x, y: -q.y - q.z * 0.35 };
  const w = { x: d * -Math.sin(q.ang), y: -Math.cos(q.ang) * 0.45 - 0.1 };
  // on the way in, the swing homes in on the notch so the blade lands in it every time
  if (q.s > 0.5 && W.wilson.anim === 'chop' && !POSE_SHEET) {
    const e = trunkEdges(), st = stumpTop(), k = Math.pow((q.s - 0.5) / 0.5, 2);
    const T = { x: st.x + (d > 0 ? e.l + 0.5 : e.r - 0.5) - w.x * 2.2 * S, y: st.y - NOTCH_Y - w.y * 2.2 * S };
    v.x = lerp(v.x, (T.x - grip.x) / L, k); v.y = lerp(v.y, (T.y - grip.y) / L, k);
  }
  const end = { x: grip.x + v.x * L, y: grip.y + v.y * L }, tail = { x: grip.x - v.x * 1.6 * S, y: grip.y - v.y * 1.6 * S };
  woodStroke(ctx, tail, end, 0.6);
  // the head, in the plane of the swing: u along the haft, w the way the edge faces (leading)
  const ul = Math.hypot(v.x, v.y) || 1, u = { x: v.x / ul, y: v.y / ul };
  const n = nc('#3a3f45');
  ctx.save(); ctx.transform(u.x * S, u.y * S, w.x * S, w.y * S, end.x, end.y);
  ctx.beginPath(); ctx.moveTo(-0.9, 0); ctx.lineTo(0.9, 0); ctx.lineTo(1.7, 2.8); ctx.quadraticCurveTo(0, 3.3, -1.7, 2.8); ctx.closePath();
  ctx.restore();
  const tip = { x: end.x + w.x * 3 * S, y: end.y + w.y * 3 * S };
  ctx.fillStyle = lin(ctx, end.x, end.y, tip.x, tip.y, [[0, nc('#5e6870')], [0.7, nc('#aab3ba')], [1, nc('#eef2f4')]]); ctx.fill();
  ctx.strokeStyle = '#1a0e08'; ctx.lineWidth = 0.3; ctx.stroke();
  // the eye of the head (the steel block round the end of the haft) and the poll behind it
  ctx.save(); ctx.transform(u.x * S, u.y * S, w.x * S, w.y * S, end.x, end.y);
  ctx.beginPath(); ctx.moveTo(-0.9, -1.1); ctx.lineTo(0.9, -1.1); ctx.lineTo(0.9, 0.3); ctx.lineTo(-0.9, 0.3); ctx.closePath();
  ctx.restore();
  ctx.fillStyle = n; ctx.fill(); ctx.stroke();
  W.wilson.axeHead = { x: end.x + w.x * 2.4 * S, y: end.y + w.y * 2.4 * S };
}
/* ------------------------------------------------------------ the notch */
// Where the palm's trunk is (left and right edges, world units from the pivot) a little above the
// cut, read once from the palm art.
let trunkAt = null;
function trunkEdges() {
  if (trunkAt) return trunkAt;
  const a = art(), p = a.palm, sp = p.img;
  if (!sp.complete || !sp.naturalWidth) return { l: -2, r: 2 };
  const c = document.createElement('canvas'); c.width = p.w; c.height = p.h;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(sp, 0, 0, p.w, p.h);
  const row = Math.round(p.py - p.y - NOTCH_Y * a.k), px = Math.round(p.px - p.x);
  const d = g.getImageData(0, clamp(row, 0, p.h - 1), p.w, 1).data, solid = x => d[x * 4 + 3] > 100;
  let l = px, r = px;
  while (l > 0 && solid(l - 1)) l--;
  while (r < p.w - 1 && solid(r + 1)) r++;
  return (trunkAt = { l: (l - px) / a.k, r: (r - px) / a.k });
}
const NOTCH_Y = 2.2;   // how far above the cut the notch is chopped (world units)
// The notch the axe cuts, in the palm's own frame (origin at the pivot): a wedge of pale fresh wood
// on the side Wilson is chopping from, deeper with every stroke (W.palm.notch 0..1).
function drawNotch(ctx) {
  if (INK) return;
  const e = trunkEdges(), k = clamp(W.palm.notch, 0, 1), side = W.palm.notchSide || -1;
  const x0 = side < 0 ? e.l + 0.15 : e.r - 0.15, depth = k * (e.r - e.l) * 0.6, h = 0.5 + k * 1.3, y = -NOTCH_Y;
  const tipX = x0 - side * depth;
  ctx.beginPath(); ctx.moveTo(x0, y - h); ctx.lineTo(tipX, y + h * 0.15); ctx.lineTo(x0, y + h * 0.7); ctx.closePath();
  ctx.fillStyle = lin(ctx, x0, y - h, tipX, y, [[0, nc('#e9cf98')], [1, nc('#9a6a38')]]); ctx.fill();
  ctx.strokeStyle = 'rgba(40,20,8,0.85)'; ctx.lineWidth = 0.3; ctx.stroke();
  // the shadow inside the lower face
  ctx.beginPath(); ctx.moveTo(tipX, y + h * 0.15); ctx.lineTo(x0, y + h * 0.7); ctx.lineTo(x0, y + h * 0.35); ctx.closePath();
  ctx.fillStyle = 'rgba(70,40,15,0.45)'; ctx.fill();
}
// A tartan blanket hanging from both hands (over the fire, for smoke signals).
function drawBlanket(ctx, far, near) {
  const a = far.hand.P, b = near.hand.P, S = WILSON_SCALE, d = W.wilson.rig.d || 1;
  const L = 7.5 * S, sway = Math.sin(W.t * 3) * 0.6;
  const p0 = { x: Math.min(a.x, b.x) - 0.6, y: (a.x < b.x ? a.y : b.y) }, p1 = { x: Math.max(a.x, b.x) + 0.6, y: (a.x < b.x ? b.y : a.y) };
  if (p1.x - p0.x < 7 * S) { const m = (p0.x + p1.x) / 2; p0.x = m - 3.5 * S; p1.x = m + 3.5 * S; }
  const body = c => { c.moveTo(p0.x, p0.y); c.lineTo(p1.x, p1.y); c.quadraticCurveTo(p1.x + sway, p1.y + L * 0.6, p1.x + sway * 1.5 + d * 0.5, p1.y + L); c.lineTo(p0.x + sway * 1.5 - d * 0.5, p0.y + L); c.quadraticCurveTo(p0.x + sway, p0.y + L * 0.5, p0.x, p0.y); c.closePath(); };
  ctx.save();
  ctx.beginPath(); body(ctx); ctx.fillStyle = nc('#b8322a'); ctx.fill();
  ctx.clip();
  ctx.globalAlpha = 0.5;
  for (let i = 0; i < 6; i++) { const x = p0.x + (i + 0.5) * (p1.x - p0.x) / 6 + sway * 0.8; ctx.fillStyle = i % 2 ? nc('#1f3e6e') : nc('#2d5a2a'); ctx.fillRect(x - 0.6, p0.y - 2, 1.2, L + 4); }
  for (let i = 0; i < 5; i++) { const y = p0.y + (i + 0.5) * L / 5; ctx.fillStyle = i % 2 ? nc('#1f3e6e') : nc('#e8c04a'); ctx.fillRect(p0.x - 2, y - 0.4, p1.x - p0.x + 4, 0.8); }
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(p0.x - 2, p0.y + L * 0.55, p1.x - p0.x + 6, L);
  ctx.restore();
  ctx.beginPath(); body(ctx); ctx.strokeStyle = '#1a0e08'; ctx.lineWidth = 0.35; ctx.stroke();
}

/* ------------------------------------------------------------ the forester */
// A forest ranger seen side on, about Wilson's size: campaign hat, khaki shirt with a badge,
// olive trousers, boots, a big moustache. pose: stand, walk (while he moves), wave, scold,
// plant (reaching up), water (with a watering can), tip (his hat).
function drawRanger(ctx, C, r) {
  const night = W.time === 'night', n = c => night ? mixHex(c, '#040818', 0.36) : c;
  const walking = r.moving, ph = r.phase || 0, t = W.t;
  const pose = walking ? 'walk' : r.pose || 'stand';
  const sw = walking ? Math.sin(ph) * 0.45 : 0, bob = walking ? Math.abs(Math.cos(ph)) * 0.5 : 0;
  const skin = n('#e6b088'), khaki = n('#c2ab6c'), olive = n('#5c6a36'), boot = n('#3b2416'), hat = n('#b4884a');
  // arm angles (0 down, + forward), near and far
  let near = -sw * 0.8, far = sw * 0.8, nearBend = 0.3, farBend = 0.3, head = 0;
  if (pose === 'wave') { near = 2.9 + 0.25 * Math.sin(t * 10); nearBend = 0.3; }
  if (pose === 'scold') { near = 1.5; nearBend = 1.0 + 0.25 * Math.sin(t * 14); far = -0.3; head = 0.05 * Math.sin(t * 7); }
  if (pose === 'plant') { near = 2.0; far = 1.9; nearBend = 0.25; farBend = 0.25; head = 0.15; }
  if (pose === 'water') { near = 1.45; nearBend = 0.2; far = 0.2; }
  if (pose === 'tip') { near = 2.6; nearBend = 1.9; }
  inked(ctx, () => scaled(ctx, r.x, r.y, () => {
    ctx.scale(r.dir || 1, 1); ctx.translate(0, -bob);
    const leg = (a, col) => { const k = { x: Math.sin(a) * 7.5, y: -15 + Math.cos(a) * 7.5 }, f = { x: k.x + Math.sin(a * 0.4) * 7, y: k.y + 7.2 };
      if (INK) { line(ctx, 0, -15, k.x, k.y, 3.9, col); line(ctx, k.x, k.y, f.x, f.y, 3.4, col); }
      else paintLimb(ctx, [{ x: 0, y: -15 }, k, f], 3.7, col, dim(col, 0.3));
      shape(ctx, boot, c => blob(c, [[f.x - 1.6, f.y - 1.4], [f.x + 1.4, f.y - 1.4], [f.x + 3, f.y - 0.2], [f.x + 3, f.y + 0.7], [f.x - 1.7, f.y + 0.7]])); };
    const arm = (a, bend, col, front) => { const s = { x: 0.6, y: -26 }, e = { x: s.x + Math.sin(a) * 5.4, y: s.y + Math.cos(a) * 5.4 }, h = { x: e.x + Math.sin(a + bend) * 5, y: e.y + Math.cos(a + bend) * 5 };
      if (INK) { line(ctx, s.x, s.y, e.x, e.y, 2.6, col); line(ctx, e.x, e.y, h.x, h.y, 2.3, col); }
      else paintLimb(ctx, [s, e, h], 2.5, col, dim(col, 0.3));
      if (INK) ell(ctx, h.x, h.y, 1.3, 1.3, skin);
      else { const g = ctx.createRadialGradient(h.x - 0.4, h.y - 0.4, 0.1, h.x, h.y, 1.4); g.addColorStop(0, lit(skin, 0.15)); g.addColorStop(1, dim(skin, 0.25)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(h.x, h.y, 1.3, 0, TAU); ctx.fill(); }
      return h; };
    leg(-sw, dim(olive, 0.15));
    const farHand = arm(far, farBend, dim(khaki, 0.12));
    leg(sw, olive);
    // body: shirt, belt, badge, pocket
    shape(ctx, lin(ctx, -4, -28, 4, -15, [[0, lit(khaki, 0.15)], [1, dim(khaki, 0.15)]]), c => blob(c, [[-3.4, -15], [-3.8, -24], [-2.6, -28.4], [2.4, -28.4], [3.8, -25], [3.6, -15]]));
    if (!INK) { ctx.save(); ctx.beginPath(); blob(ctx, [[-3.4, -15], [-3.8, -24], [-2.6, -28.4], [2.4, -28.4], [3.8, -25], [3.6, -15]]); ctx.clip();
      glow(ctx, -2.2, -25, 2.6, 3.5, lit(khaki, 0.3), 0.6); glow(ctx, 3.4, -20, 2.4, 6, dim(khaki, 0.4), 0.6);
      ctx.strokeStyle = 'rgba(60,45,20,0.4)'; ctx.lineWidth = 0.2; ctx.beginPath(); ctx.moveTo(0.4, -28); ctx.lineTo(0.2, -16.4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-3.2, -20.5); ctx.quadraticCurveTo(-1, -19.6, 1.5, -21); ctx.stroke(); ctx.restore(); }
    rect(ctx, -3.7, -16.4, 7.4, 1.5, n('#4a3020'));
    if (!INK) { rect(ctx, 0.8, -16.2, 1.2, 1.1, '#d8b040'); star(ctx, 1.6, -23.5, 0.9, '#f0c840'); curve(ctx, 0.25, dim(khaki, 0.3), c => { c.moveTo(-2, -24); c.lineTo(-0.2, -24); c.lineTo(-0.2, -21.6); c.lineTo(-2, -21.6); }); }
    // head: neck, face, ear, nose, moustache, eye
    rect(ctx, -0.9, -30, 2, 2.2, skin);
    shape(ctx, rad(ctx, 1, -33, 0.5, 0.4, -32, 4.4, [[0, lit(skin, 0.15)], [1, dim(skin, 0.12)]]), c => blob(c, [[-2.8, -30.2], [-3.2, -33.4], [-1.2, -35.6], [2.4, -35.2], [3.4, -33], [4.1, -32.2], [3.3, -31.4], [2.6, -29.6]]));
    ell(ctx, -1.4, -32.6, 0.8, 1.1, dim(skin, 0.1));
    if (!INK) { ell(ctx, 1.9, -33.6, 0.42, 0.42, '#1a0e08'); ell(ctx, 2.6, -31.2, 1.9, 0.75, n('#6a4428'), 0.15); ell(ctx, 4.1, -32.4, 0.9, 0.7, lit(skin, 0.05)); }
    // the campaign hat, tipped when he tips it
    ctx.save(); if (pose === 'tip') { ctx.translate(0, -1.2); ctx.rotate(-0.25); }
    ell(ctx, 0.3 + head, -35.2, 6.2, 1.1, hat);
    shape(ctx, lin(ctx, 0, -39.5, 0, -35, [[0, lit(hat, 0.2)], [1, dim(hat, 0.1)]]), c => { c.moveTo(-2.9, -35.3); c.lineTo(-2.2, -39); c.lineTo(-0.5, -38.2); c.lineTo(0.5, -39.6); c.lineTo(1.7, -38.2); c.lineTo(3.1, -39); c.lineTo(3.6, -35.3); c.closePath(); });
    if (!INK) rect(ctx, -2.8, -36.4, 6.4, 0.9, n('#5a3a1e'));
    ctx.restore();
    // the near arm, and whatever he holds in it
    const h = arm(near, nearBend, khaki);
    if (!INK && r.carry === 'can') drawCan(ctx, h, pose === 'water');
    if (!INK && r.carry === 'sapling') drawSaplingAt(ctx, h.x, h.y - 0.5, 0.8);
    r.hand = { x: r.x + (r.dir || 1) * h.x * RANGER_K, y: r.y + (h.y - bob) * RANGER_K };
  }, RANGER_K));
}
// The ranger's hand, in world units (set as he is drawn; a guess before then).
function rangerHand(r) { return r.hand || { x: r.x + (r.dir || 1) * 8, y: r.y - 26 }; }
function drawCan(ctx, h, pouring) {
  ctx.save(); ctx.translate(h.x, h.y + 0.6); ctx.rotate(pouring ? 0.7 : 0);
  ctx.fillStyle = lin(ctx, -2, -2, 2, 3, [[0, '#7fb24a'], [1, '#3f6a22']]); ctx.strokeStyle = '#1a0e08'; ctx.lineWidth = 0.3;
  ctx.beginPath(); ctx.rect(-1.8, 0, 3.6, 3.4); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1.8, 2.6); ctx.lineTo(5, -0.4); ctx.lineTo(5.4, 0); ctx.lineTo(1.8, 3.2); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 1.6, Math.PI, 0); ctx.stroke();
  ctx.restore();
}
// A little potted-out coconut palm: a brown nut with two green leaves.
function drawSaplingAt(ctx, x, y, k) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ell(ctx, 0, 0, 1.4, 1.1, nc('#7a4a22')); ell(ctx, -0.4, -0.3, 0.5, 0.35, 'rgba(255,255,255,0.25)');
  line(ctx, 0, -0.6, 0.2, -3.2, 0.35, nc('#6b8a2a'));
  ell(ctx, -1.2, -3.3, 1.6, 0.5, nc('#4f9a3c'), -0.5); ell(ctx, 1.5, -3.5, 1.6, 0.5, nc('#5fb04a'), 0.5);
  ctx.restore();
}
function drawSapling(ctx, C) {
  const p = W.props.sapling;
  if (p.state === 'hidden') return;
  drawSaplingAt(ctx, p.x, p.y, 1.4);
}
// His boat: a small green launch with an outboard motor and a flag with a tree on it.
function drawRangerBoat(ctx, C) {
  const p = W.props.rangerboat;
  if (p.state === 'hidden') return;
  const night = W.time === 'night', n = c => night ? mixHex(c, '#040818', 0.36) : c;
  ctx.save(); ctx.beginPath(); ctx.rect(view.left, view.top, view.vw, SEA_Y + 0.6 - view.top); ctx.clip();
  inked(ctx, () => scaled(ctx, p.x, p.y + Math.sin(W.t * 2.2) * 0.3, () => {
    ctx.scale(p.dir || 1, 1);
    const hull = n('#3f7a3a');
    const hullPath = c => { c.moveTo(-12, -4.4); c.lineTo(11, -4.8); c.quadraticCurveTo(14.5, -4.6, 12.5, -1); c.quadraticCurveTo(10, 2.6, 5, 3); c.lineTo(-11, 3); c.closePath(); };
    shape(ctx, lin(ctx, 0, -5, 0, 3, [[0, lit(hull, 0.25)], [0.5, hull], [1, dim(hull, 0.45)]]), hullPath);
    if (!INK) {
      // planks, a sheen along the side, wet dark waterline, a few scuffs
      ctx.save(); ctx.beginPath(); hullPath(ctx); ctx.clip();
      ctx.strokeStyle = 'rgba(15,35,15,0.35)'; ctx.lineWidth = 0.18;
      for (const yy of [-2.6, -0.8, 1]) { ctx.beginPath(); ctx.moveTo(-12, yy); ctx.quadraticCurveTo(4, yy + 0.4, 14, yy - 1 + (yy + 3) * 0.2); ctx.stroke(); }
      glow(ctx, 0, -3.4, 12, 0.9, '#ffffff', 0.35);
      ctx.fillStyle = 'rgba(10,25,20,0.45)'; ctx.fillRect(-13, 1.6, 30, 2);
      ctx.fillStyle = 'rgba(240,235,210,0.35)'; for (const [sx, sy] of [[-7, -2], [2, -1.2], [7.5, -2.4]]) { ctx.beginPath(); ctx.ellipse(sx, sy, 0.5, 0.18, 0.2, 0, TAU); ctx.fill(); }
      ctx.restore();
    }
    shape(ctx, lin(ctx, 0, -5.4, 0, -4.2, [[0, n('#fffaf0')], [1, n('#cfc6ae')]]), c => { c.rect(-12, -5.3, 23.5, 1.05); });
    // the outboard motor at the back: a cowling with a sheen, the leg into the water
    shape(ctx, lin(ctx, -15.6, -7.6, -12.2, -3.6, [[0, n('#5a5f6a')], [0.5, n('#2c2f36')], [1, n('#121418')]]), c => blob(c, [[-15.6, -7.4], [-12.4, -7.6], [-12.2, -3.6], [-15.4, -3.6]]));
    if (!INK) { ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-15.1, -7.1, 0.5, 2.6); ctx.fillStyle = n('#d84a2a'); ctx.fillRect(-15.5, -5.4, 3.2, 0.45); }
    line(ctx, -14, -3.6, -14, 2.6, 0.8, n('#2c2f36'));
    // flag on a pole at the bow, with a little tree
    line(ctx, 9.5, -5, 9.5, -15, 0.45, n('#6b4a2a'));
    const fl = Math.sin(W.t * 6) * 0.4;
    shape(ctx, lin(ctx, 9.7, -15, 15, -12, [[0, n('#fbf6e8')], [1, n('#d9d0b8')]]), c => { c.moveTo(9.7, -15); c.quadraticCurveTo(12.4, -14.6 + fl, 15, -13.4 + fl); c.quadraticCurveTo(12.4, -12.6 + fl, 9.7, -11.6); c.closePath(); });
    if (!INK) { ell(ctx, 11.8, -13.6 + fl * 0.5, 1, 1, n('#3f8a3a')); line(ctx, 11.8, -13 + fl * 0.5, 11.8, -12.1 + fl * 0.5, 0.35, n('#6b4a2a')); }
  }));
  ctx.restore();
  if (!INK) { ctx.globalAlpha = 0.7; ell(ctx, p.x, SEA_Y + 0.4, 18 * PROP_SCALE * 0.75, 1.1, C.foam); ctx.globalAlpha = 1; }
}

/* ------------------------------------------------------------ simulate */
function updateForester(dt) {
  const g = W.wilson, r = W.animals.ranger, b = W.props.rangerboat;
  // chopping: every stroke the palm shakes and chips fly
  if (g.anim === 'chop') {
    const n = Math.floor((g.at - CHOP_T * CHOP_HIT) / CHOP_T);
    if (n >= 0 && n !== g.chopN) {
      g.chopN = n; W.palm.amt = 0.9;
      const d = g.dir || 1, s = stumpTop(), e = trunkEdges();
      W.palm.notchSide = -d; W.palm.notch = Math.min(1, (W.palm.notch || 0) + 0.12);
      const x = s.x + (d > 0 ? e.l : e.r), y = s.y - NOTCH_Y;
      for (let i = 0; i < 6; i++) W.parts.push({ k: 'chip', x, y: y - 0.5 + rnd(), vx: -d * (12 + rnd() * 28), vy: -14 - rnd() * 26, g: G * 0.5, life: 1, max: 1, rot: rnd() * 6 });
    }
  } else g.chopN = -1;
  // smoke signals: each time he whips the blanket away, a big puff goes up
  if (g.anim === 'signal') {
    const n = Math.floor((g.at - SIGNAL_T * 0.6) / SIGNAL_T), f = W.props.fire;
    if (n >= 0 && n !== g.signalN && f.state !== 'hidden') { g.signalN = n; W.parts.push({ k: 'signal', x: f.x, y: f.y - 8 - 5 * (f.big || 1), vx: 1.5, vy: -11, g: 0, life: 6, max: 6 }); }
  } else g.signalN = -1;
  // the forester stands in his boat, and walks when he is moved
  if (r.visible) {
    if (r.boat && b.state !== 'hidden') { r.x = b.x + (b.dir || 1) * 3; r.y = b.y - 1; }
    const moved = Math.abs(r.x - (r.lastX ?? r.x));
    r.moving = !r.boat && moved > 0.001; r.phase = (r.phase || 0) + (r.moving ? moved * 0.45 : 0); r.lastX = r.x;
    if (r.pose === 'water' && r.carry === 'can' && rnd() < dt * 25) {
      const h = rangerHand(r), d = r.dir || 1;
      W.parts.push({ k: 'pour', x: h.x + d * 6, y: h.y - 1, vx: d * 2, vy: 18, g: 80, life: 1, max: 1, floor: stumpTop().y + 1 });
    }
  }
}

/* ------------------------------------------------------------ where the palm stood */
// The painting behind the palm was only roughly filled in (the palm always covered it). With the
// palm down, the hole is painted over once per scene: each row blends the sky, sea or sand found
// well to the left and right of the palm across the gap, a little texture is added, and it is
// softened. Drawn over the backdrop whenever the palm is not standing where it was.
const palmHoles = {};
function palmHole() {
  const a = art(), key = W.time;
  if (palmHoles[key] !== undefined) return palmHoles[key];
  const im = a.backdropImg, sp = a.palm.img;
  if (!im.complete || !im.naturalWidth || !sp.complete || !sp.naturalWidth) return null;
  const p = a.palm, M = Math.round(p.w * 1.15), x0 = Math.max(0, p.x - M), y0 = Math.max(0, p.y), x1 = Math.min(a.size[0], p.x + p.w + M), y1 = Math.min(a.size[1], p.y + p.h);
  const w = x1 - x0, h = y1 - y0;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(im, x0, y0, w, h, 0, 0, w, h);
  const img = g.getImageData(0, 0, w, h), d = img.data;
  // the mask: where the palm sprite has paint (grown a few pixels), above its pivot
  const mc = document.createElement('canvas'); mc.width = w; mc.height = h;
  const mg = mc.getContext('2d', { willReadFrequently: true }); mg.drawImage(sp, p.x - x0, p.y - y0, p.w, p.h);
  const ma = mg.getImageData(0, 0, w, h).data, mask = new Uint8Array(w * h), G = Math.round(7 * a.size[0] / 1536);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (ma[(y * w + x) * 4 + 3] > 2) {
    for (let dy = -G; dy <= G; dy++) for (let dx = -G; dx <= G; dx++) { const yy = y + dy, xx = x + dx; if (yy >= 0 && yy < h && xx >= 0 && xx < w) mask[yy * w + xx] = 1; }
  }
  // and stray tips of fronds left in the sky (too thin and faint to make it into the sprite): any
  // greenish or brownish pixel in the palm's box above the horizon
  const hz = a.horizon - y0 - 2;
  for (let y = 0; y < Math.min(h, hz); y++) for (let x = Math.max(0, p.x - x0 - 8); x < Math.min(w, p.x - x0 + p.w + 8); x++) {
    const i = (y * w + x) * 4;
    if (Math.max(d[i], d[i + 1]) - d[i + 2] > -6 && d[i + 2] < 215) {
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const yy = y + dy, xx = x + dx; if (yy >= 0 && yy < h && xx >= 0 && xx < w) mask[yy * w + xx] = 1; }
    }
  }
  const pyCut = p.py - y0;   // below the pivot the trunk foot stays: it is the stump
  for (let y = Math.max(0, pyCut - 2); y < h; y++) for (let x = 0; x < w; x++) mask[y * w + x] = 0;
  const avg = (y, xa, xb) => { let r = 0, gg = 0, b = 0, n = 0;
    for (let yy = Math.max(0, y - 3); yy <= Math.min(h - 1, y + 3); yy++) for (let x = Math.max(0, xa); x < Math.min(w, xb); x++) { const i = yy * w + x; if (mask[i]) continue; r += d[i * 4]; gg += d[i * 4 + 1]; b += d[i * 4 + 2]; n++; }
    return n ? [r / n, gg / n, b / n] : null; };
  // per row: carry on the painting from the left across the gap, as one patch shifted along (so the
  // sky keeps its clouds and the sea its waves, with no smearing), and nudged in colour so it meets the
  // painting on both sides of the gap without a seam. In the sky the whole span is replaced, which
  // also takes out stray frond tips too faint for the sprite.
  let fMin = w, lMax = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (mask[y * w + x]) { if (x < fMin) fMin = x; if (x > lMax) lMax = x; }
  const Sg = Math.min(lMax - fMin + 12, fMin - 4), src0 = new Uint8ClampedArray(d);
  const at = (x, y, ch) => src0[(y * w + clamp(x, 0, w - 1)) * 4 + ch];
  const spans = [], dL = [], dR = [];
  for (let y = 0; y < h; y++) {
    let first = -1, last = -1;
    for (let x = 0; x < w; x++) if (mask[y * w + x]) { if (first < 0) first = x; last = x; }
    spans.push([first, last]);
    const l = [0, 0, 0], r = [0, 0, 0];
    if (first >= 0) for (let ch = 0; ch < 3; ch++) for (let q = 1; q <= 4; q++) {
      l[ch] += (at(first - q, y, ch) - at(first - q - Sg, y, ch)) / 4;
      r[ch] += (at(last + q, y, ch) - at(last + q - Sg, y, ch)) / 4;
    }
    const cap = v => clamp(v, -18, 18); dL.push(l.map(cap)); dR.push(r.map(cap));
  }
  // smooth the colour nudges up and down, so a cloud edge on one row does not stripe the fill
  const sm = arr => arr.map((v, y) => { const o = [0, 0, 0]; let n = 0; for (let q = -12; q <= 12; q++) { const yy = y + q; if (yy < 0 || yy >= h || spans[yy][0] < 0) continue; for (let ch = 0; ch < 3; ch++) o[ch] += arr[yy][ch]; n++; } return n ? o.map(v => v / n) : v; });
  const DL = sm(dL), DR = sm(dR);
  for (let y = 0; y < h; y++) {
    const [first, last] = spans[y]; if (first < 0) continue;
    const sky = y + y0 < a.horizon - 3, span = last - first + 2;
    for (let x = first; x <= last; x++) {
      const i = y * w + x; if (!sky && !mask[i]) continue;
      const u = (x - first + 1) / span;
      for (let ch = 0; ch < 3; ch++) d[i * 4 + ch] = at(x - Sg, y, ch) + DL[y][ch] * (1 - u) + DR[y][ch] * u;
    }
  }
  // soften the filled part (a few box blur passes inside the mask)
  for (let pass = 0; pass < 2; pass++) {
    const src = new Uint8ClampedArray(d);
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x; if (!mask[i]) continue;
      for (let ch = 0; ch < 3; ch++) { let s = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) s += src[((y + dy) * w + x + dx) * 4 + ch]; d[i * 4 + ch] = s / 9; }
    }
  }
  g.putImageData(img, 0, 0);
  const o = a.toWorld(x0, y0);
  return (palmHoles[key] = { c, x: o.x, y: o.y, w: w / a.k, h: h / a.k });
}
function drawPalmHole(ctx) {
  const pm = W.palm;
  if (!((pm.fall || 0) > 0.001 || pm.gone || (pm.grow ?? 1) < 0.999)) return;
  const hole = palmHole(); if (!hole) return;
  ctx.drawImage(hole.c, hole.x, hole.y, hole.w, hole.h);
}
