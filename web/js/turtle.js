'use strict';
/* Castaway Wilson - the sea turtle, rigged.

   A side-on green turtle built like a skeleton: a carapace with its scutes, a plastron, a neck and
   a head (hooked beak, jaw that opens, eye that blinks and cries), two front flippers (upper arm and
   a long blade, each jointed at the elbow and curling along the blade), two rear flippers (thigh and
   a rounded paddle that cups) and a tail. Every part has its own angle, and a pose function sets
   them for what she is doing, so the parts move against each other the way a real turtle's do.

   What she does (W.animals.turtle; also used for the "seaturtle" ride):
     swim     in the sea (y below her "water" line): long slow wingbeats of the front flippers, the
              rear ones steering
     crawl    on land while she moves: both front flippers reach, plant and heave her forward
              together, the body lifts off the sand and slumps down again, she gasps at each heave
     rest     on land, still: flippers braced, breathing, blinking
     pit      tweak "pose": "pit" (or "dig" > 0): the body pit, both front flippers sweep forward and
              then back, flinging sand over her shell while she settles in ("sink")
     chamber  "pose": "chamber": front flippers braced, the rear flippers take turns to reach down into
              the egg chamber, curl round a scoop of sand, lift it out and flick it aside
     lay      "pose": "lay": rear flippers spread over the hole, tail down, slow deep breaths, eyes half
              shut ("tear": true for the tears)
     cover    "pose": "cover": rear flippers sweep sand back in and pat it down, then a few flings of
              the front flippers to hide the spot
   drawTurtle(ctx, C, a) draws her; updateTurtleRig(a, dt) keeps her stride and throws the sand. */

const TURTLE_K = 1.8;                 // world units per rig unit
const TURTLE_SHOULDER = { x: 3.0, y: -1.45 }, TURTLE_HIP = { x: -3.8, y: -1.05 };
const TURTLE_ARM = 1.5, TURTLE_BLADE = 4.9, TURTLE_THIGH = 1.0, TURTLE_PADDLE = 2.5;

/* ---------------------------------------------------------------- the pose */
const tlerp = (a, b, u) => a + (b - a) * u;
const smooth = u => u * u * (3 - 2 * u);
// Keyframes [u, value...] over one cycle: the values at u, eased between keys, wrapping round.
function keyed(keys, u) {
  u = mod(u, 1);
  let i = 0; while (i < keys.length - 1 && keys[i + 1][0] <= u) i++;
  const a = keys[i], b = keys[(i + 1) % keys.length], span = (b[0] > a[0] ? b[0] : b[0] + 1) - a[0];
  const f = smooth(clamp((u - a[0]) / (span || 1), 0, 1));
  return a.slice(1).map((v, j) => tlerp(v, b[j + 1], f));
}
// Front flipper strokes: [u, arm angle, blade angle (absolute), curl]. Angle 0 points forward,
// PI/2 straight down, PI straight back (y grows downward).
const CRAWL_FRONT = [[0, 0.85, 0.45, -0.25], [0.5, 2.05, 2.95, 0.1], [0.62, 1.8, 3.15, 0.2], [0.85, 0.45, 0.25, 0.25]];
const PIT_FRONT = [[0, 0.4, 0.35, 0.3], [0.3, 0.95, 0.6, 0.0], [0.62, 2.1, 3.05, -0.2], [0.78, 1.85, 3.25, 0.25]];
const SWIM_FRONT = [[0, -0.55, -0.1, 0.35], [0.45, 1.25, 1.85, -0.25], [0.7, 1.05, 2.6, 0.1], [0.9, -0.1, 1.2, 0.4]];
// Rear flippers: [u, thigh angle, paddle angle (absolute), cup]
const CHAMBER_REAR = [[0, 2.7, 3.0, 0], [0.18, 2.55, 2.35, 0.3], [0.38, 2.6, 2.05, 1], [0.55, 2.45, 2.75, 1], [0.66, 2.9, 3.55, 0.4], [0.78, 2.75, 3.1, 0]];
const COVER_REAR = [[0, 2.95, 3.3, 0.1], [0.4, 1.95, 2.2, 0.5], [0.55, 2.0, 2.45, 0.2], [0.75, 2.6, 2.95, 0]];

function blinkLid(a) { const b = mod(W.t * 0.31 + (a.seed || 0), 1); return b < 0.035 ? 1 : 0; }
function turtlePose(a) {
  const t = W.t, inSea = a.water != null && a.y > a.water + 0.6;
  const mode = inSea ? 'swim' : a.pose || (a.dig > 0 ? 'pit' : a.walking ? 'crawl' : 'rest');
  const P = {
    mode, lift: 0, surge: 0, tilt: 0, neck: 0.55, headA: 0, mouth: 0, lid: blinkLid(a), tailA: 0.35,
    fN: { a1: 0.75, a2: 2.95, curl: 0.1 }, fF: { a1: 0.65, a2: 2.8, curl: 0.1 },
    rN: { a1: 2.55, a2: 2.95, cup: 0 }, rF: { a1: 2.45, a2: 2.85, cup: 0 }
  };
  const breath = Math.sin(t * 1.7);
  if (mode === 'rest') { P.lift = 0.05 + 0.05 * breath; P.headA = -0.05 + 0.04 * breath; }
  if (mode === 'crawl') {
    // both front flippers together: reach, plant, heave; she rises off the sand and slumps
    const u = a.stride || 0, push = clamp(u / 0.5, 0, 1);
    const [a1, a2, curl] = keyed(CRAWL_FRONT, u), [b1, b2, bc] = keyed(CRAWL_FRONT, u - 0.04);
    P.fN = { a1, a2, curl }; P.fF = { a1: b1 - 0.1, a2: b2 - 0.1, curl: bc };
    P.lift = u < 0.55 ? 0.85 * Math.sin(Math.PI * Math.min(1, u / 0.55)) : 0;
    P.surge = u < 0.5 ? tlerp(-0.5, 0.5, smooth(push)) : tlerp(0.5, -0.5, smooth((u - 0.5) / 0.5));
    P.tilt = u < 0.5 ? -0.06 * Math.sin(Math.PI * push) : 0.02;
    P.headA = u < 0.5 ? -0.28 * Math.sin(Math.PI * push) : 0.08;
    P.neck = u < 0.5 ? 0.75 : 0.5;
    P.mouth = u > 0.45 && u < 0.7 ? Math.sin(Math.PI * (u - 0.45) / 0.25) : 0;   // a gasp after each heave
    // rear flippers shove in turn
    const r = Math.sin(TAU * u);
    P.rN = { a1: 2.55 + 0.25 * r, a2: 2.95 + 0.3 * r, cup: 0 }; P.rF = { a1: 2.5 - 0.25 * r, a2: 2.9 - 0.3 * r, cup: 0 };
  }
  if (mode === 'pit' || (mode === 'cover' && mod(t * 0.45, 1) > 0.7)) {
    // sweeping the body pit: both front flippers, the far one a beat behind; she rocks with it
    const u = mod(t * 0.95, 1), [a1, a2, curl] = keyed(PIT_FRONT, u), [b1, b2, bc] = keyed(PIT_FRONT, u - 0.08);
    P.fN = { a1, a2, curl }; P.fF = { a1: b1, a2: b2, curl: bc };
    P.tilt = 0.05 * Math.sin(TAU * u); P.headA = -0.1 + 0.08 * Math.sin(TAU * u + 1); P.neck = 0.45;
    if (mode === 'pit') { const r = Math.sin(TAU * u * 2); P.rN = { a1: 2.6 + 0.3 * r, a2: 3.0 + 0.35 * r, cup: 0 }; P.rF = { a1: 2.6 - 0.3 * r, a2: 3.0 - 0.35 * r, cup: 0 }; }
  }
  if (mode === 'chamber') {
    // front flippers braced wide, rear flippers taking turns in the hole
    const u = t * 0.42;
    const [a1, a2, cup] = keyed(CHAMBER_REAR, u), [b1, b2, cb] = keyed(CHAMBER_REAR, u + 0.5);
    P.rN = { a1, a2, cup }; P.rF = { a1: b1, a2: b2, cup: cb };
    P.fN = { a1: 0.7, a2: 3.0, curl: 0.12 }; P.fF = { a1: 0.6, a2: 2.85, curl: 0.12 };
    P.tilt = -0.07 + 0.02 * Math.sin(TAU * u * 2); P.headA = 0.05; P.neck = 0.4; P.tailA = 0.9;
  }
  if (mode === 'lay') {
    // still, spread over the hole, breathing slowly and deeply; eyes half shut
    const s = Math.sin(t * 0.9);
    P.rN = { a1: 2.05, a2: 2.25, cup: 0.15 }; P.rF = { a1: 2.2, a2: 2.5, cup: 0.15 };
    P.fN = { a1: 0.7, a2: 3.0, curl: 0.12 }; P.fF = { a1: 0.6, a2: 2.85, curl: 0.12 };
    P.tilt = -0.08; P.tailA = 1.35; P.lift = 0.12 * s; P.headA = -0.12 * s - 0.05; P.neck = 0.6 + 0.15 * s;
    P.mouth = Math.max(0, s) * 0.35; P.lid = Math.max(P.lid, 0.55);
  }
  if (mode === 'cover' && mod(t * 0.45, 1) <= 0.7) {
    const u = t * 0.5, [a1, a2, cup] = keyed(COVER_REAR, u), [b1, b2, cb] = keyed(COVER_REAR, u + 0.5);
    P.rN = { a1, a2, cup }; P.rF = { a1: b1, a2: b2, cup: cb };
    P.fN = { a1: 0.7, a2: 3.0, curl: 0.12 }; P.fF = { a1: 0.6, a2: 2.85, curl: 0.12 };
    P.tilt = -0.05; P.tailA = 0.7;
  }
  if (mode === 'swim') {
    const u = mod(t * 0.45 + (a.seed || 0), 1), [a1, a2, curl] = keyed(SWIM_FRONT, u), [b1, b2, bc] = keyed(SWIM_FRONT, u - 0.06);
    P.fN = { a1, a2, curl }; P.fF = { a1: b1, a2: b2, curl: bc };
    const r = Math.sin(TAU * u);
    P.rN = { a1: 2.85 + 0.12 * r, a2: 3.15 + 0.2 * r, cup: 0 }; P.rF = { a1: 2.8 - 0.12 * r, a2: 3.1 - 0.2 * r, cup: 0 };
    P.lift = 0.3 * Math.sin(TAU * u + 0.6); P.tilt = 0.04 * Math.sin(TAU * u); P.neck = 0.85; P.headA = -0.08; P.tailA = 0.15;
  }
  return P;
}

/* ---------------------------------------------------------------- forward kinematics */
function fk(base, a1, l1, a2, l2, curl, n = 6) {
  // shoulder -> elbow -> a blade of n points that bends by "curl" along its length
  const e = { x: base.x + Math.cos(a1) * l1, y: base.y + Math.sin(a1) * l1 };
  const pts = [base, e]; let ang = a2 - curl * 0.5, x = e.x, y = e.y;
  for (let i = 1; i <= n; i++) { ang += curl / n; x += Math.cos(ang) * l2 / n; y += Math.sin(ang) * l2 / n; pts.push({ x, y }); }
  return pts;
}
// A tapered, rounded tube along points, widths per point (half widths). Leading/trailing edge
// asymmetry ("lead" < 1 makes the edge on the left of travel straighter, like a flipper's).
function tubePath(c, pts, ws, lead = 1) {
  const L = [], R = [];
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], q = pts[Math.min(pts.length - 1, i + 1)], o = pts[Math.max(0, i - 1)];
    let dx = q.x - o.x, dy = q.y - o.y; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    L.push({ x: p.x - dy * ws[i] * lead, y: p.y + dx * ws[i] * lead }); R.push({ x: p.x + dy * ws[i], y: p.y - dx * ws[i] });
  }
  const through = arr => { for (let i = 1; i < arr.length - 1; i++) { const m = { x: (arr[i].x + arr[i + 1].x) / 2, y: (arr[i].y + arr[i + 1].y) / 2 }; c.quadraticCurveTo(arr[i].x, arr[i].y, m.x, m.y); } c.lineTo(arr[arr.length - 1].x, arr[arr.length - 1].y); };
  c.moveTo(L[0].x, L[0].y); through(L);
  const tip = pts[pts.length - 1]; c.quadraticCurveTo(tip.x + (tip.x - pts[pts.length - 2].x) * 0.6, tip.y + (tip.y - pts[pts.length - 2].y) * 0.6, R[R.length - 1].x, R[R.length - 1].y);
  const rr = R.slice().reverse(); through(rr); c.closePath();
}

// On land a flipper can't go through the sand: points below the ground (local, allowing for the
// body's tilt) are pressed flat onto it, so a planted flipper spreads along the beach.
let TURTLE_GROUND = null;
function onGround(pts, inHole) {
  if (TURTLE_GROUND == null || inHole) return pts;   // a flipper digging the egg chamber goes down into it
  const { g, tilt } = TURTLE_GROUND, s = Math.sin(tilt), c = Math.cos(tilt);
  return pts.map(p => (p.x * s + p.y * c > g ? { x: p.x, y: (g - p.x * s) / c } : p));
}

/* ---------------------------------------------------------------- colours */
function turtleCols() {
  const n = night(), N = c => n ? mixHex(c, '#0c1840', 0.45) : c;
  return { shell: N('#6f7a3c'), shellLo: N('#4c5627'), shellHi: N('#9aa65a'), scute: N('#3c4520'), scuteMid: N('#8a8a44'), rim: N('#5e6830'),
    plastron: N('#d6cc96'), skin: N('#a9b58a'), skinLo: N('#7e8c62'), skinHi: N('#cbd4ae'), plate: N('#6a7850'), beak: N('#8a7a52'), sand: N('#e4cc94') };
}

/* ---------------------------------------------------------------- parts */
function drawFrontFlipper(ctx, P, f, far, col) {
  const s = far ? { x: TURTLE_SHOULDER.x + 0.5, y: TURTLE_SHOULDER.y - 0.4 } : TURTLE_SHOULDER;
  const pts = onGround(fk(s, f.a1, TURTLE_ARM, f.a2, TURTLE_BLADE * (far ? 0.92 : 1), f.curl));
  const ws = [0.55, 0.52, 0.66, 0.78, 0.76, 0.64, 0.44, 0.1].slice(0, pts.length);
  inked(ctx, () => shape(ctx, far ? col.skinLo : col.skin, c => tubePath(c, pts, ws, 0.7)));
  {
    // scale plates along the blade, the leading-edge claw, and a highlight on the near flipper
    for (let i = 2; i < pts.length - 1; i++) {
      const p = pts[i], q = pts[i + 1], ang = Math.atan2(q.y - p.y, q.x - p.x);
      ell(ctx, (p.x + q.x) / 2, (p.y + q.y) / 2, 0.36, 0.24 * (1 - i / pts.length) + 0.1, far ? col.scute : col.plate, ang);
    }
    const c1 = pts[3], c2 = pts[4], ca = Math.atan2(c2.y - c1.y, c2.x - c1.x);
    shape(ctx, col.beak, c => { const x = c1.x - Math.sin(ca) * 0.75 * 0.7, y = c1.y + Math.cos(ca) * 0.75 * 0.7; c.moveTo(x, y); c.lineTo(x + Math.cos(ca + 0.9) * 0.5, y + Math.sin(ca + 0.9) * 0.5); c.lineTo(x + Math.cos(ca) * 0.35, y + Math.sin(ca) * 0.35); c.closePath(); });
    if (!far) curve(ctx, 0.16, col.skinHi, c => { c.moveTo(pts[2].x, pts[2].y - 0.25); c.quadraticCurveTo(pts[4].x, pts[4].y - 0.4, pts[6].x, pts[6].y - 0.2); });
  }
  return pts;
}
function drawRearFlipper(ctx, P, r, far, col) {
  const h = far ? { x: TURTLE_HIP.x + 0.4, y: TURTLE_HIP.y - 0.35 } : TURTLE_HIP;
  const pts = onGround(fk(h, r.a1, TURTLE_THIGH, r.a2, TURTLE_PADDLE, r.cup * 1.4, 4), r.cup > 0.3);
  const ws = [0.55, 0.6, 0.85, 1.0, 0.9, 0.5].slice(0, pts.length);
  inked(ctx, () => shape(ctx, far ? col.skinLo : col.skin, c => tubePath(c, pts, ws, 0.9)));
  for (let i = 2; i < pts.length - 1; i++) ell(ctx, (pts[i].x + pts[i + 1].x) / 2, (pts[i].y + pts[i + 1].y) / 2, 0.32, 0.22, far ? col.scute : col.plate, Math.atan2(pts[i + 1].y - pts[i].y, pts[i + 1].x - pts[i].x));
  return pts;
}
function drawTurtleTail(ctx, P, col) {
  const b = { x: -5.1, y: -1.15 }, a = Math.PI - P.tailA * 0.6 - 0.1, tip = { x: b.x + Math.cos(a) * 1.5, y: b.y + Math.sin(a) * 1.5 + P.tailA * 0.5 };
  inked(ctx, () => shape(ctx, col.skinLo, c => { c.moveTo(b.x + 0.3, b.y - 0.45); c.quadraticCurveTo((b.x + tip.x) / 2, (b.y + tip.y) / 2 - 0.3, tip.x, tip.y); c.quadraticCurveTo((b.x + tip.x) / 2, (b.y + tip.y) / 2 + 0.35, b.x + 0.4, b.y + 0.45); c.closePath(); }));
}
function drawTurtleHead(ctx, P, a, col) {
  // the neck comes out from under the front of the shell, the head on the end of it
  const base = { x: 4.3, y: -1.9 }, ext = 1.2 + P.neck * 1.8, na = -0.15 + P.headA * 0.6;
  const hx = base.x + Math.cos(na) * ext, hy = base.y + Math.sin(na) * ext;
  inked(ctx, () => shape(ctx, col.skinLo, c => { c.moveTo(base.x - 0.6, base.y - 1.0); c.quadraticCurveTo(hx - 0.6, hy - 1.05, hx + 0.2, hy - 0.8); c.lineTo(hx + 0.3, hy + 0.75); c.quadraticCurveTo(hx - 0.8, hy + 1.0, base.x - 0.6, base.y + 1.0); c.closePath(); }));
  curve(ctx, 0.12, col.plate, c => { for (let i = 0; i < 3; i++) { const x = base.x + 0.2 + i * ext * 0.28; c.moveTo(x, base.y - 0.6 + na * x * 0.1); c.quadraticCurveTo(x + 0.25, base.y, x, base.y + 0.6); } });
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(P.headA);
  const jaw = P.mouth * 0.35;
  // lower jaw (opens by turning down at the hinge)
  ctx.save(); ctx.translate(0.4, 0.35); ctx.rotate(jaw);
  inked(ctx, () => shape(ctx, col.skin, c => { c.moveTo(-0.4, 0); c.quadraticCurveTo(1.0, 0.55, 2.0, 0.1); c.lineTo(2.1, -0.05); c.quadraticCurveTo(1.0, 0.1, -0.4, -0.15); c.closePath(); }));
  shape(ctx, col.beak, c => { c.moveTo(1.4, 0.0); c.lineTo(2.1, -0.05); c.lineTo(1.95, 0.22); c.closePath(); });
  ctx.restore();
  // skull with the hooked upper beak
  inked(ctx, () => shape(ctx, col.skin, c => { c.moveTo(-0.3, -0.9); c.quadraticCurveTo(0.9, -1.45, 1.9, -0.85); c.quadraticCurveTo(2.55, -0.45, 2.6, 0.1); c.quadraticCurveTo(2.5, 0.45, 2.25, 0.35); c.quadraticCurveTo(1.2, 0.5, 0.2, 0.55); c.quadraticCurveTo(-0.45, 0.2, -0.3, -0.9); c.closePath(); }));
  shape(ctx, col.beak, c => { c.moveTo(1.75, 0.38); c.quadraticCurveTo(2.45, 0.35, 2.6, 0.1); c.quadraticCurveTo(2.62, 0.55, 2.25, 0.62); c.quadraticCurveTo(2.0, 0.5, 1.75, 0.38); c.closePath(); });
  if (!INK) {
    // head scales (prefrontals and the big plate behind the eye)
    for (const [x, y, rx, ry, r] of [[1.55, -0.95, 0.42, 0.22, -0.3], [1.0, -1.08, 0.38, 0.22, -0.1], [0.45, -1.0, 0.34, 0.24, 0.15], [0.55, -0.15, 0.45, 0.32, 0.2], [0.0, -0.45, 0.3, 0.32, 0]]) ell(ctx, x, y, rx, ry, col.plate, r);
    ell(ctx, 2.35, -0.2, 0.08, 0.06, '#1b1420');   // nostril
    // the eye: dark, wet, with a lid that blinks or droops
    ell(ctx, 1.35, -0.38, 0.36, 0.33, '#1b1420'); ell(ctx, 1.27, -0.47, 0.11, 0.1, '#ffffff');
    if (P.lid > 0) shape(ctx, col.skin, c => { c.ellipse(1.35, -0.38, 0.42, 0.4, 0, Math.PI, TAU); c.lineTo(1.77, -0.38 - 0.4 + 0.8 * P.lid); c.quadraticCurveTo(1.35, -0.4 + 0.75 * P.lid, 0.93, -0.38 - 0.4 + 0.8 * P.lid); c.closePath(); });
    curve(ctx, 0.08, col.skinLo, c => { c.moveTo(0.9, -0.1); c.quadraticCurveTo(1.35, 0.05, 1.8, -0.12); });
    if (a.tear) { const f = (W.t * 0.6) % 1; ell(ctx, 1.1, -0.1 + f * 1.4, 0.12, 0.18, '#9fd3f2'); }
  }
  ctx.restore();
}
// The carapace: domed, scutes in three rows (vertebrals along the top, costals down the side,
// marginals round the rim), lit from above; the pale plastron underneath.
// streamlined, not a tortoise's dome: lower, highest a little ahead of the middle, sloping off to the tail
function carapaceTop(x) { const u = (x - 0.4) / (x > 0.4 ? 4.9 : 6.2); return carapaceRim(x) - 3.25 * Math.sqrt(Math.max(0, 1 - u * u)) * (0.9 + 0.1 * Math.cos(u)); }
function carapaceRim(x) { return -0.75 - 0.35 * Math.pow((x + 0.2) / 5.6, 2) - (x > 3.5 ? (x - 3.5) * 0.35 : 0); }
function drawCarapace(ctx, col) {
  const X0 = -5.7, X1 = 5.2, N = 24, top = [], rim = [];
  for (let i = 0; i <= N; i++) { const x = tlerp(X0, X1, i / N); top.push({ x, y: carapaceTop(x) }); rim.push({ x, y: carapaceRim(x) }); }
  // plastron peeking out below the rim
  inked(ctx, () => shape(ctx, col.plastron, c => { c.moveTo(-4.2, -0.85); c.quadraticCurveTo(0, -0.25, 3.9, -0.95); c.lineTo(3.5, -1.15); c.lineTo(-3.9, -1.0); c.closePath(); }));
  const g = ctx.createLinearGradient(0, -4.4, 0, -0.6);
  g.addColorStop(0, col.shellHi); g.addColorStop(0.45, col.shell); g.addColorStop(1, col.shellLo);
  inked(ctx, () => shape(ctx, g, c => { c.moveTo(rim[0].x, rim[0].y); top.forEach(p => c.lineTo(p.x, p.y)); for (let i = N; i >= 0; i--) c.lineTo(rim[i].x, rim[i].y); c.closePath(); }));
  if (INK) return;
  // marginal band round the rim, cut into scutes, with a little serration at the back
  const band = x => carapaceRim(x) - 0.75;
  shape(ctx, col.rim, c => { c.moveTo(X0, carapaceRim(X0)); for (let i = 0; i <= N; i++) c.lineTo(rim[i].x, band(rim[i].x)); for (let i = N; i >= 0; i--) c.lineTo(rim[i].x, rim[i].y); c.closePath(); });
  curve(ctx, 0.12, col.scute, c => { for (let i = 1; i < 12; i++) { const x = tlerp(X0 + 0.3, X1 - 0.3, i / 12); c.moveTo(x, band(x)); c.lineTo(x - 0.1, carapaceRim(x)); } c.moveTo(X0 + 0.2, band(X0 + 0.2)); for (let i = 0; i <= N; i++) c.lineTo(rim[i].x, band(rim[i].x)); });
  for (let i = 0; i < 3; i++) { const x = X0 + 0.25 + i * 0.5; shape(ctx, col.rim, c => { c.moveTo(x, carapaceRim(x)); c.lineTo(x + 0.25, carapaceRim(x) + 0.35); c.lineTo(x + 0.5, carapaceRim(x + 0.5)); c.closePath(); }); }
  // costal row: four big plates between the band and the vertebral line, each with growth rings
  const mid = x => tlerp(band(x), carapaceTop(x), 0.58);
  const cx = [-4.3, -1.9, 0.5, 2.8, 4.7];
  for (let i = 0; i < 4; i++) {
    const a = cx[i], b = cx[i + 1], m = (a + b) / 2, yc = (band(m) + mid(m)) / 2;
    const rg = ctx.createRadialGradient(m - 0.3, yc - 0.3, 0.1, m, yc, 1.7);
    rg.addColorStop(0, col.scuteMid); rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.ellipse(m, yc, (b - a) * 0.45, (band(m) - mid(m)) * 0.45, 0, 0, TAU); ctx.fill();
    curve(ctx, 0.06, col.scute, c => { c.ellipse(m, yc, (b - a) * 0.28, (band(m) - mid(m)) * 0.25, 0, 0, TAU); });
  }
  curve(ctx, 0.13, col.scute, c => {
    c.moveTo(cx[0] - 0.6, mid(cx[0] - 0.6)); for (let x = cx[0] - 0.6; x <= cx[4]; x += 0.25) c.lineTo(x, mid(x));
    for (let i = 1; i < 4; i++) { c.moveTo(cx[i], band(cx[i])); c.quadraticCurveTo(cx[i] + 0.25, (band(cx[i]) + mid(cx[i])) / 2, cx[i] - 0.1, mid(cx[i])); }
  });
  // vertebral row along the top: five plates, divisions running up to the ridge
  const vx = [-3.6, -1.7, 0.2, 2.1, 3.9];
  for (let i = 0; i < 4; i++) { const m = (vx[i] + vx[i + 1]) / 2, y = (mid(m) + carapaceTop(m)) / 2; ell(ctx, m, y, 0.75, 0.35, col.scuteMid, 0); }
  curve(ctx, 0.13, col.scute, c => { for (let i = 1; i < 4; i++) { const x = vx[i]; c.moveTo(x - 0.2, mid(x - 0.2)); c.lineTo(x + 0.15, carapaceTop(x + 0.15) + 0.05); } });
  // a soft highlight along the dome
  ctx.globalAlpha = 0.35; curve(ctx, 0.4, col.shellHi, c => { c.moveTo(-3.6, carapaceTop(-3.6) + 0.45); for (let x = -3.6; x <= 2.4; x += 0.3) c.lineTo(x, carapaceTop(x) + 0.45); }); ctx.globalAlpha = 1;
}

/* ---------------------------------------------------------------- the whole turtle */
function drawTurtle(ctx, C, a) {
  if (!a.visible) return;
  const col = turtleCols(), P = turtlePose(a), d = a.dir || 1, k = a.k || TURTLE_K;
  const wet = a.water != null && a.y >= a.water - 1 && a.clip !== false;
  if (wet) { ctx.save(); ctx.beginPath(); ctx.rect(view.left, view.top, view.vw, a.water + 0.4 - view.top); ctx.clip(); }
  const sinkY = (a.sink || 0) * 2.2;
  ctx.save();
  ctx.translate(a.x + d * P.surge * k * 0.3, a.y + sinkY - P.lift * k * 0.5);
  ctx.scale(d * k, k); ctx.rotate(P.tilt);
  const inkW = INK_W; INK_W = inkW / k;
  TURTLE_GROUND = P.mode === 'swim' ? null : { g: P.lift * 0.5 + 0.15, tilt: P.tilt };
  try {
    // far side first, then the body, then the near side
    drawRearFlipper(ctx, P, P.rF, true, col);
    drawFrontFlipper(ctx, P, P.fF, true, col);
    drawTurtleTail(ctx, P, col);
    drawTurtleHead(ctx, P, a, col);
    drawCarapace(ctx, col);
    a.rigTips = { rN: drawRearFlipper(ctx, P, P.rN, false, col).slice(-1)[0], fN: drawFrontFlipper(ctx, P, P.fN, false, col).slice(-1)[0], tilt: P.tilt, mode: P.mode };
  } finally { INK_W = inkW; TURTLE_GROUND = null; ctx.restore(); }
  // settled into her pit: a lip of sand round the bottom of her
  if (a.sink > 0.05 && !wet) {
    const s = clamp(a.sink, 0, 1);
    shape(ctx, col.sand, c => { c.moveTo(a.x - 9.5 * s - 2, a.y + 0.6); c.quadraticCurveTo(a.x - 6, a.y - 1.6 * s, a.x, a.y - 0.6 * s); c.quadraticCurveTo(a.x + 6, a.y - 1.6 * s, a.x + 9.5 * s + 2, a.y + 0.6); c.closePath(); });
  }
  if (wet) { ctx.restore(); ctx.globalAlpha = 0.6; ell(ctx, a.x, a.water + 0.3, 7 * k / TURTLE_K, 0.9, C.foam); ctx.globalAlpha = 1; }
}

/* ---------------------------------------------------------------- stride and sand */
// Where a flipper tip is in the world, from the last drawn pose.
function turtleTipWorld(a, tip) {
  const k = a.k || TURTLE_K, d = a.dir || 1, c = Math.cos(a.rigTips.tilt), s = Math.sin(a.rigTips.tilt);
  return { x: a.x + d * k * (tip.x * c - tip.y * s), y: a.y + (a.sink || 0) * 2.2 + k * (tip.x * s + tip.y * c) };
}
function updateTurtleRig(a, dt) {
  if (!a.visible) { a.lastX = null; return; }
  if (a.seed == null) a.seed = Math.random();
  const moved = a.lastX == null ? 0 : Math.abs(a.x - a.lastX); a.lastX = a.x;
  a.walking = moved > 0.002;
  if (a.walking) a.stride = mod((a.stride || 0) + moved / 5.5, 1);      // one heave per 5.5 units
  if (!a.rigTips) return;
  const P = a.rigTips, d = a.dir || 1, t = W.t;
  const spray = (from, n, vx0, vx1, vy0, vy1) => { for (let i = 0; i < n; i++) wildDots.push({ k: 'grit', x: from.x + (rnd() - 0.5) * 1.2, y: from.y - 0.3, vx: -d * lerp(vx0, vx1, rnd()) + (rnd() - 0.5) * 5, vy: -lerp(vy0, vy1, rnd()), g: 75, life: 1.6, max: 1.6, floor: a.y + rnd() * 2 }); };
  const ground = a.y + (a.sink || 0) * 2.2;
  if (P.mode === 'pit' || P.mode === 'cover') {
    // the front flipper flings as it sweeps back through the sand
    const u = mod(t * 0.95, 1);
    if (u > 0.5 && u < 0.72) spray(turtleTipWorld(a, P.fN), Math.round(220 * dt), 8, 34, 20, 44);
  }
  if (P.mode === 'chamber') {
    // a scoop lifted out of the hole and flicked aside, from whichever rear flipper is working
    for (const off of [0, 0.5]) {
      const u = mod(t * 0.42 + off, 1);
      if (u > 0.56 && u < 0.68) { const tip = turtleTipWorld(a, P.rN); spray({ x: tip.x, y: Math.min(tip.y, ground) }, Math.round(120 * dt), 4, 16, 8, 20); }
    }
  }
  if (P.mode === 'cover') { const u = mod(t * 0.5, 1); if (u > 0.05 && u < 0.4 && rnd() < dt * 20) spray(turtleTipWorld(a, P.rN), 2, -6, 4, 2, 8); }
  if (P.mode === 'crawl' && a.stride > 0.42 && a.stride < 0.52) spray(turtleTipWorld(a, P.fN), Math.round(25 * dt), 4, 12, 3, 9);
}
