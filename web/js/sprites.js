'use strict';
/* Castaway Wilson - sprites: the painted look of the things the engine draws itself.
   Everything here is shaded like Marco's island: lit from the top left, a warm shadow underneath,
   a dark outline (from inked), and a little texture so nothing looks like a flat sticker. */

/* ---------------------------------------------------------------- helpers */
const lit = (c, k) => mixHex(c, '#ffffff', k);
const dim = (c, k) => mixHex(c, '#24140a', k);
// The same "random" numbers every frame, so speckles and blades stay put.
const seeded = i => Math.abs(Math.sin(i * 127.1 + 311.7) * 43758.5453) % 1;
function lin(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([o, c]) => g.addColorStop(o, c)); return g;
}
function rad(ctx, x0, y0, r0, x1, y1, r1, stops) {
  const g = ctx.createRadialGradient(x0, y0, r0, x1, y1, r1);
  stops.forEach(([o, c]) => g.addColorStop(o, c)); return g;
}
// Draw fn clipped to the path build makes.
function within(ctx, build, fn) { ctx.save(); ctx.beginPath(); build(ctx); ctx.clip(); fn(); ctx.restore(); }
// Draw fn with round mouthfuls missing: bites [[x, y], ...] (local units, radius r). Use it inside
// scaled/inked so the outline pass gets the same bites.
function bitten(ctx, bites, r, fn) {
  if (!bites.length) return fn();
  ctx.save();
  for (const [x, y] of bites) { ctx.beginPath(); ctx.rect(-60, -60, 120, 120); ctx.arc(x, y, r, 0, TAU); ctx.clip('evenodd'); }
  fn(); ctx.restore();
}
// The first n of a row of bites from x0 towards x0 + n * step, alternating a little above and below y.
const biteRow = (n, x0, step, y, wob) => Array.from({ length: Math.min(n, 5) }, (_, i) => [x0 + i * step, y + (i % 2 ? wob : -wob)]);
// Where food in Wilson's hand sits: at his hand, and while he eats, turned so its bitten end faces his mouth.
function heldFood(p) {
  const g = W.wilson, h = g.rig.armR.e, eating = g.anim === 'eat';
  // eating, it is held out at his mouth; otherwise in his fist (a fish by the tail, hanging down)
  if (!eating && p.kind === 'fish') return { x: h.x, y: h.y + 2.9, eating, d: g.rig.d || 1, hang: true };
  return { x: h.x + (g.rig.d || 1) * 0.6, y: h.y + 0.3, eating, d: g.rig.d || 1 };
}

// A closed blob through the points, rounded at every corner.
function blob(c, pts) {
  const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = pts.length;
  const s = m(pts[n - 1], pts[0]); c.moveTo(s[0], s[1]);
  for (let i = 0; i < n; i++) { const p = pts[i], q = m(p, pts[(i + 1) % n]); c.quadraticCurveTo(p[0], p[1], q[0], q[1]); }
  c.closePath();
}

/* ------------------------------------------------------------ the ship */
// A small freighter far out on the horizon: dark hull with a red boot-top, white bridge, a funnel
// with a trail of smoke, all softened by the haze of distance. It never notices Wilson.
// s is W.ship (or W.ship2, the other one in a collision). dir: 1 sails right, -1 sails left.
// livery 'red' gives it a red hull (so two ships can be told apart); tilt (radians, bow up) and
// sink (0..1, down below the waterline) are for the wreck.
function drawShip(ctx, C, s = W.ship) {
  if (s.hidden) return;
  // Far out it sits on the horizon in haze; "near" (see the ship block) it passes much closer and bigger.
  const near = s.near || 0, sx = s.x, wl = HORIZON + 0.25 + near * 9, night = W.time === 'night';
  const sink = clamp(s.sink || 0, 0, 1), y = wl + sink * 11 * (near ? 2.6 : 1);
  if (sink >= 1) return;
  if (sx < view.left - 40 - near * 30 || sx > view.right + 40 + near * 30) return;
  const haze = night ? '#18244a' : '#a9c2d8', h = c => mixHex(c, haze, (night ? 0.45 : 0.3) * (1 - near * 0.6));
  const red = s.livery === 'red', hullTop = red ? '#a8483a' : '#5c6778', hullMid = red ? '#7c2c24' : '#38414f', hullLow = red ? '#3a1410' : '#161b22';
  ctx.save();
  // below the waterline it is under the sea
  if (sink > 0) { ctx.beginPath(); ctx.rect(view.left, view.top, view.vw, wl - view.top); ctx.clip(); }
  ctx.translate(sx, y); if (near) ctx.scale(2.6, 2.6);
  if ((s.dir || 1) < 0) ctx.scale(-1, 1);
  if (s.tilt) ctx.rotate(-s.tilt);
  // smoke, drifting back behind the funnel
  if (!INK) for (let i = 0; i < 6; i++) {
    const u = ((W.t * 0.25 + i / 6) % 1), r = 0.5 + u * 1.6;
    ctx.fillStyle = night ? `rgba(120,130,160,${0.22 * (1 - u)})` : `rgba(90,96,104,${0.3 * (1 - u)})`;
    ctx.beginPath(); ctx.ellipse(-2.6 - u * 9, -4.6 - u * 2.2 - Math.sin(u * 6 + i) * 0.3, r * 1.4, r, 0, 0, TAU); ctx.fill();
  }
  // hull: a sheer line rising to the bow, shaded from a lit topside down to the dark waterline
  const hull = c => { c.moveTo(-7, -2.1); c.lineTo(6.2, -2.2); c.lineTo(7.6, -2.9); c.quadraticCurveTo(7.2, -1.2, 6.3, 0); c.lineTo(-6.3, 0); c.quadraticCurveTo(-7, -0.8, -7, -2.1); c.closePath(); };
  ctx.fillStyle = lin(ctx, 0, -2.9, 0, 0, [[0, h(hullTop)], [0.45, h(hullMid)], [1, h(hullLow)]]);
  ctx.beginPath(); hull(ctx); ctx.fill();
  ctx.save(); ctx.beginPath(); hull(ctx); ctx.clip();
  ctx.fillStyle = h(red ? '#2a2e36' : '#9c3b2c'); ctx.fillRect(-8, -0.5, 17, 0.6);       // the boot-top
  ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(-8, -2.2, 17, 0.18);           // a sheen under the rail
  ctx.fillStyle = h(night ? '#ffe9a0' : '#20262e'); for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(-5.6 + i * 1.15, -1.35, 0.12, 0, TAU); ctx.fill(); }
  ctx.restore();
  ctx.strokeStyle = h('#10141a'); ctx.lineWidth = 0.08; ctx.beginPath(); hull(ctx); ctx.stroke();
  // cargo on deck, the bridge, the funnel and a mast
  ctx.fillStyle = lin(ctx, 0, -3, 0, -2.1, [[0, h('#9a7556')], [1, h('#5e4432')]]); ctx.fillRect(0.6, -3.0, 4.6, 0.85);
  ctx.fillStyle = lin(ctx, 0, -3.6, 0, -3, [[0, h('#7a8ca2')], [1, h('#4a5a6e')]]); ctx.fillRect(1.6, -3.6, 2.4, 0.6);
  ctx.strokeStyle = h('rgba(40,30,20,0.5)'); ctx.lineWidth = 0.06; for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(0.6 + i * 1.15, -3); ctx.lineTo(0.6 + i * 1.15, -2.15); ctx.stroke(); }
  ctx.fillStyle = lin(ctx, -5, -4.3, -1, -2.1, [[0, h('#ffffff')], [0.6, h('#e4e1d8')], [1, h('#a8a59c')]]);
  ctx.fillRect(-5.4, -3.4, 4.2, 1.3); ctx.fillRect(-4.8, -4.3, 2.8, 0.95);
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(-1.6, -3.4, 0.4, 1.3); ctx.fillRect(-2.3, -4.3, 0.3, 0.95);
  ctx.fillStyle = h(night ? '#ffe9a0' : '#3a4656');
  for (let i = 0; i < 5; i++) ctx.fillRect(-5 + i * 0.8, -2.95, 0.42, 0.32);
  for (let i = 0; i < 3; i++) ctx.fillRect(-4.5 + i * 0.8, -4, 0.42, 0.3);
  ctx.fillStyle = lin(ctx, -3.2, 0, -2.1, 0, [[0, h('#e87a50')], [0.5, h('#d0603a')], [1, h('#8a3a22')]]); ctx.beginPath(); ctx.moveTo(-3.2, -4.3); ctx.lineTo(-2.95, -5.9); ctx.lineTo(-2.15, -5.9); ctx.lineTo(-2.1, -4.3); ctx.fill();
  ctx.fillStyle = h('#f4f2ea'); ctx.fillRect(-3.08, -5.3, 0.95, 0.25);
  ctx.fillStyle = h('#1d232c'); ctx.fillRect(-3, -6.1, 0.9, 0.4);
  ctx.strokeStyle = h('#3a4250'); ctx.lineWidth = 0.18; ctx.beginPath(); ctx.moveTo(5.6, -2.3); ctx.lineTo(5.6, -5.2); ctx.moveTo(-5, -4.3); ctx.lineTo(-5, -5.4); ctx.stroke();
  ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(5.6, -5.2); ctx.lineTo(7.4, -2.9); ctx.moveTo(5.6, -5.2); ctx.lineTo(-5, -5.4); ctx.stroke();
  // a white bow wave
  if (!INK && !sink && !s.tilt) { ctx.fillStyle = night ? 'rgba(220,230,255,0.35)' : 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.moveTo(7.2, -0.6); ctx.quadraticCurveTo(8.2, -0.1, 8.6, 0.2); ctx.lineTo(5.6, 0.2); ctx.closePath(); ctx.fill(); }
  // a thin line of wake and the light on the water
  ctx.fillStyle = night ? 'rgba(220,230,255,0.25)' : 'rgba(255,255,255,0.45)';
  ctx.beginPath(); ctx.ellipse(-1, 0.15, 7.4, 0.22, 0, 0, TAU); ctx.fill();
  if (night) {
    ctx.fillStyle = C.shipLight; ctx.fillRect(5.45, -5.4, 0.3, 0.3); ctx.fillRect(-5.15, -5.6, 0.3, 0.3);
    ctx.fillStyle = 'rgba(255,224,128,0.18)'; ctx.beginPath(); ctx.ellipse(-3, 0.6, 1.2, 1.8, 0, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

/* ------------------------------------------------------------- the stone */
// A sandstone boulder: a lumpy outline, lit top left, a shadowed belly, a crack, speckles and a bit
// of lichen, with a pebble beside it. On a shrunken island the sea can take it: it sinks (sunk 0..1).
const ROCK = [[-7.2, 3.1], [-7, 0.8], [-6, -1.4], [-3.8, -2.9], [-0.9, -3.4], [2.2, -3.2], [4.8, -2.2], [6.6, -0.2], [7.3, 2], [6.6, 3.6], [2.6, 4], [-3.6, 3.9]];
const ROCK_DOTS = Array.from({ length: 34 }, (_, i) => ({ x: -6.5 + seeded(i) * 13, y: -3 + seeded(i + 50) * 6.6, r: 0.1 + seeded(i + 99) * 0.22, light: seeded(i + 7) > 0.6 }));
// How high the top of the stone stands above the sand at world x (0 off it): the upper edge of ROCK,
// drawn 1.1 big at W.anvil, less whatever the sea has sunk of it. Wilson steps up onto it (wilson.js).
const ROCK_TOP = ROCK.slice(0, 9);
function rockHeight(x) {
  const an = W.anvil; if (!an || (an.sunk || 0) > 0) return 0;
  const u = (x - an.x) / 1.1;
  if (u <= ROCK_TOP[0][0] || u >= ROCK_TOP[ROCK_TOP.length - 1][0]) return 0;
  for (let i = 1; i < ROCK_TOP.length; i++) {
    const [x0, y0] = ROCK_TOP[i - 1], [x1, y1] = ROCK_TOP[i];
    if (u <= x1) return Math.max(0, GROUND - (an.y + 1.1 * lerp(y0, y1, (u - x0) / (x1 - x0))));
  }
  return 0;
}
function drawAnvil(ctx, C) {
  const an = W.anvil, sunk = an.sunk || 0;
  if (sunk >= 1) return;
  const x = an.x, y = an.y + sunk * 9, wl = an.y + 3;
  ctx.save();
  if (sunk > 0) { ctx.beginPath(); ctx.rect(view.left, view.top, view.vw, wl - view.top); ctx.clip(); }
  else ell(ctx, x + 1.2, an.y + 4.2, 9.5, 1.5, 'rgba(70,45,20,0.25)');
  const rock = C.rock, dark = C.rockDark;
  inked(ctx, () => scaled(ctx, x, y, () => {
    shape(ctx, lin(ctx, -5, -4, 4, 4, [[0, lit(rock, 0.3)], [0.45, rock], [1, dim(dark, 0.15)]]), c => blob(c, ROCK));
    shape(ctx, lin(ctx, 8, 2, 10, 4.5, [[0, lit(rock, 0.15)], [1, dark]]), c => blob(c, [[7.4, 3.9], [8.2, 2.6], [9.8, 2.8], [10.4, 4], [9.2, 4.5]]));
    if (INK) return;
    within(ctx, c => blob(c, ROCK), () => {
      ell(ctx, 1.2, 4.4, 9.5, 2.6, 'rgba(60,38,20,0.42)');
      shape(ctx, 'rgba(70,48,28,0.26)', c => { c.moveTo(2.2, -3.6); c.lineTo(5, -2.3); c.lineTo(7.6, 1.6); c.lineTo(7.2, 4.2); c.lineTo(3.2, 4.2); c.quadraticCurveTo(3.8, 0.4, 2.2, -3.6); c.closePath(); });
      shape(ctx, 'rgba(255,248,230,0.3)', c => { c.moveTo(-6.6, 0.2); c.quadraticCurveTo(-5.2, -2.6, -1, -3.3); c.quadraticCurveTo(-2.8, -1.6, -3.4, 0.4); c.closePath(); });
      for (const d of ROCK_DOTS) ell(ctx, d.x, d.y, d.r, d.r * 0.8, d.light ? 'rgba(255,250,235,0.45)' : 'rgba(70,48,28,0.4)');
      ell(ctx, -4.4, 1.8, 1.5, 0.7, 'rgba(130,150,70,0.35)', 0.2); ell(ctx, -3.7, 2.1, 0.8, 0.45, 'rgba(160,170,80,0.35)');
      curve(ctx, 0.24, 'rgba(60,38,20,0.75)', c => { c.moveTo(-0.6, -3.5); c.quadraticCurveTo(0.7, -2, -0.2, -0.6); c.quadraticCurveTo(-0.9, 0.6, 0.3, 1.6); });
      curve(ctx, 0.16, 'rgba(60,38,20,0.6)', c => { c.moveTo(-0.2, -0.6); c.lineTo(1.5, -0.1); });
      curve(ctx, 0.12, 'rgba(255,245,220,0.5)', c => { c.moveTo(-0.32, -3.5); c.quadraticCurveTo(0.95, -2, 0.06, -0.6); });
    });
    ell(ctx, -3, -2.2, 1.7, 0.42, 'rgba(255,255,255,0.35)', -0.3);
  }, 1.1));
  ctx.restore();
  if (sunk > 0 && !INK) {
    ctx.globalAlpha = 0.7 * (1 - sunk); ell(ctx, x, wl, 9 * (1 - sunk * 0.4), 1.1, C.foam); ctx.globalAlpha = 1;
  }
}

/* -------------------------------------------------------------- Forest */
// A worn leather volleyball: three groups of curved panels with sunken seams, scuffs and grime, a
// face finger-painted in red that has smeared and run, and a tuft of dry beach grass for hair.
// The ball and its face are painted once onto a canvas that rolls with him; the light stays put.
const FOREST_HAIR = Array.from({ length: 24 }, (_, i) => {
  const w = seeded(i + 3);
  return { a: -2.5 + i * 0.06 + w * 0.05, len: 1.6 + w * 2.6, bend: (w - 0.5) * 1.8 + (i - 12) * 0.16, wide: 0.42 + seeded(i + 40) * 0.3,
    col: ['#cdb66a', '#b49a4e', '#e0cf8e', '#9d8f45', '#c3a95a'][i % 5] };
});
const forestTex = {};
function forestTexture(C) {
  const key = C.ball + C.paint;
  if (forestTex[key]) return forestTex[key];
  const R = 3.4, S = 48, n = Math.ceil(2 * R * S) + 2;
  const c = document.createElement('canvas'); c.width = c.height = n;
  const g = c.getContext('2d'); g.translate(n / 2, n / 2); g.scale(S, S);
  g.beginPath(); g.arc(0, 0, R, 0, TAU); g.clip();
  g.fillStyle = C.ball; g.fillRect(-R, -R, 2 * R, 2 * R);
  // Three groups of three panels meeting near the middle. Each group is a set of curved strips
  // (bands between circles centred off the ball) and keeps to its own wedge, like a real ball.
  const P = [0.35, -0.25], groups = [[-6.4, -1.4], [5.7, -4.4], [0.6, 7.4]];
  const tones = [lit(C.ball, 0.25), mixHex(C.ball, '#e8d3a6', 0.55), mixHex(C.ball, '#d9dfe6', 0.35)];
  const ang = groups.map(([x, y]) => Math.atan2(y - P[1], x - P[0]));
  groups.forEach(([cx, cy], gi) => {
    // the wedge: halfway to the neighbouring groups on either side
    const mid = (a, b) => { let d = b - a; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return a + d / 2; };
    const a0 = mid(ang[gi], ang[(gi + 2) % 3]), a1 = mid(ang[gi], ang[(gi + 1) % 3]);
    const wedge = c => { c.moveTo(P[0], P[1]); for (let i = 0; i <= 12; i++) { let d = a1 - a0; while (d < 0) d += TAU; while (d > TAU) d -= TAU; if (Math.abs(d - TAU) < 1e-6) d = 0; const a = a0 + (i / 12) * (d > Math.PI ? d - TAU : d); c.lineTo(P[0] + Math.cos(a) * 9, P[1] + Math.sin(a) * 9); } c.closePath(); };
    // how far the wedge reaches from this group's centre, so three strips fill it
    let lo = 1e9, hi = 0;
    for (let i = 0; i < 400; i++) {
      const x = (seeded(i + gi * 1000) - 0.5) * 2 * R, y = (seeded(i + gi * 1000 + 500) - 0.5) * 2 * R;
      if (x * x + y * y > R * R) continue;
      g.beginPath(); wedge(g); if (!g.isPointInPath(...(() => { const m = g.getTransform(); return [m.a * x + m.e, m.d * y + m.f]; })())) continue;
      const r = Math.hypot(x - cx, y - cy); lo = Math.min(lo, r); hi = Math.max(hi, r);
    }
    lo -= 0.15; hi += 0.15; const w = (hi - lo) / 3;
    g.save(); g.beginPath(); wedge(g); g.clip();
    for (let k = 0; k < 3; k++) {
      g.fillStyle = tones[(k + gi) % 3];
      g.beginPath(); g.arc(cx, cy, lo + (k + 1) * w, 0, TAU); g.arc(cx, cy, lo + k * w, 0, TAU, true); g.fill();
    }
    for (let k = 1; k < 3; k++) {
      const r = lo + k * w;
      g.strokeStyle = 'rgba(110,84,58,0.16)'; g.lineWidth = 0.42; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke();
      g.strokeStyle = 'rgba(92,70,50,0.85)'; g.lineWidth = 0.12; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 0.07; g.beginPath(); g.arc(cx, cy, r + 0.11, 0, TAU); g.stroke();
    }
    g.restore();
  });
  // the seams between the groups
  ang.forEach((_, gi) => {
    const mid = (a, b) => { let d = b - a; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return a + d / 2; };
    const a = mid(ang[gi], ang[(gi + 1) % 3]), ex = P[0] + Math.cos(a) * 5, ey = P[1] + Math.sin(a) * 5;
    g.strokeStyle = 'rgba(110,84,58,0.18)'; g.lineWidth = 0.5; g.beginPath(); g.moveTo(P[0], P[1]); g.lineTo(ex, ey); g.stroke();
    g.strokeStyle = 'rgba(92,70,50,0.9)'; g.lineWidth = 0.14; g.beginPath(); g.moveTo(P[0], P[1]); g.lineTo(ex, ey); g.stroke();
  });
  // leather grain, scuffs and a bit of grime from the sand
  for (let i = 0; i < 520; i++) {
    const x = (seeded(i) - 0.5) * 2 * R, y = (seeded(i + 999) - 0.5) * 2 * R;
    g.fillStyle = seeded(i + 77) > 0.5 ? 'rgba(120,96,70,0.10)' : 'rgba(255,255,255,0.16)';
    g.fillRect(x, y, 0.07, 0.07);
  }
  g.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const x = (seeded(i + 300) - 0.5) * 5, y = (seeded(i + 400) - 0.5) * 5, a = seeded(i + 500) * TAU, l = 0.3 + seeded(i + 600) * 0.6;
    g.strokeStyle = 'rgba(120,100,80,0.28)'; g.lineWidth = 0.06; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l, y + Math.sin(a) * l * 0.4, x + Math.cos(a) * l * 1.6, y + Math.sin(a) * l); g.stroke();
  }
  g.fillStyle = rad(g, 1.4, 2.6, 0, 1.4, 2.6, 2.4, [[0, 'rgba(150,118,70,0.28)'], [1, 'rgba(150,118,70,0)']]); g.fillRect(-R, -R, 2 * R, 2 * R);
  // the face goes on a layer of its own, so it can be painted on a stroke at a time (washed-up.js)
  const fc = document.createElement('canvas'); fc.width = fc.height = n;
  paintForestFace(fc.getContext('2d'), C, R, S, n);
  return (forestTex[key] = { canvas: c, face: fc, size: n / S });
}
// The face: finger paint (ketchup, as it happens), thicker where the finger pressed, thin and dry where it dragged.
function paintForestFace(g, C, R, S, n) {
  g.translate(n / 2, n / 2); g.scale(S, S);
  g.beginPath(); g.arc(0, 0, R, 0, TAU); g.clip(); g.lineCap = 'round';
  const p = C.paint, pd = dim(p, 0.35), pl = lit(p, 0.18);
  const smear = (pts, w0) => {
    for (const [lw, col, a, o] of [[w0 * 1.5, pd, 0.25, 0.05], [w0, p, 0.85, 0], [w0 * 0.45, pl, 0.5, -0.04]]) {
      g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = lw; g.beginPath();
      g.moveTo(pts[0][0] + o, pts[0][1] + o);
      for (let i = 1; i + 1 < pts.length; i += 2) g.quadraticCurveTo(pts[i][0] + o, pts[i][1] + o, pts[i + 1][0] + o, pts[i + 1][1] + o);
      g.stroke();
    }
    g.globalAlpha = 1;
  };
  const dab = (x, y, rx, ry, r) => {
    g.globalAlpha = 0.3; g.fillStyle = pd; g.beginPath(); g.ellipse(x + 0.05, y + 0.06, rx * 1.15, ry * 1.1, r, 0, TAU); g.fill();
    g.globalAlpha = 0.9; g.fillStyle = p; g.beginPath(); g.ellipse(x, y, rx, ry, r, 0, TAU); g.fill();
    g.globalAlpha = 0.45; g.fillStyle = pl; g.beginPath(); g.ellipse(x - rx * 0.25, y - ry * 0.3, rx * 0.45, ry * 0.35, r, 0, TAU); g.fill();
    g.globalAlpha = 1;
  };
  dab(-1.15, -0.5, 0.42, 0.66, 0.2); dab(1.15, -0.62, 0.4, 0.7, -0.12);
  smear([[-1.1, -0.2], [-1.25, 0.15], [-1.35, 0.45]], 0.12);                   // a drag mark under one eye
  smear([[-1.75, -1.5], [-1.15, -2.05], [-0.5, -1.62]], 0.3);                   // one eyebrow up...
  smear([[0.55, -1.6], [1.1, -1.62], [1.7, -1.45]], 0.26);                       // ...one flat
  smear([[-1.9, 0.7], [-0.2, 2.6], [1.8, 0.8]], 0.42);                           // the grin
  smear([[-1.5, 1.05], [-0.1, 2.25], [1.45, 1.1]], 0.12);
  smear([[1.7, 0.9], [1.78, 1.4], [1.72, 1.95]], 0.12); dab(1.72, 2.02, 0.14, 0.18, 0); // a run of paint
  dab(0.05, 0.3, 0.24, 0.2, 0.3);                                                // nose
  for (let i = 0; i < 6; i++) dab(-2.2 + seeded(i + 700) * 4.4, -2.4 + seeded(i + 800) * 4.8, 0.05, 0.05, 0); // spatters
}
function drawForest(ctx, C) {
  const f = W.props.forest, R = 3.4, t = W.t;
  // Dry grass first, with its own fine dark edge: a full outline would turn the blades black.
  // hair 0..1: the tuft grows in from nothing as Wilson plants it; face 0..1: painted on from the top down
  const hair = f.hair ?? 1, face = f.face ?? 1;
  if (hair > 0.02) scaled(ctx, f.x, f.y, () => {
    ctx.rotate(f.rot || 0);
    FOREST_HAIR.forEach((h0, i) => {
      const h = hair >= 1 ? h0 : Object.assign({}, h0, { len: h0.len * hair, bend: h0.bend * hair, wide: h0.wide * Math.min(1, 0.4 + hair) });
      const ca = Math.cos(h.a), sa = Math.sin(h.a), sway = Math.sin(t * 1.7 + i * 0.7) * 0.18;
      const o = { x: ca * (R - 0.7), y: sa * (R - 0.7) };
      const tip = { x: ca * (R + h.len) + h.bend + sway, y: sa * (R + h.len) + Math.abs(h.bend) * 0.45 };
      const nx = -sa * h.wide, ny = ca * h.wide;
      ctx.beginPath();
      ctx.moveTo(o.x + nx, o.y + ny);
      ctx.quadraticCurveTo((o.x + tip.x) / 2 + h.bend * 0.4, (o.y + tip.y) / 2, tip.x, tip.y);
      ctx.quadraticCurveTo((o.x + tip.x) / 2 + h.bend * 0.4, (o.y + tip.y) / 2, o.x - nx, o.y - ny);
      ctx.closePath();
      ctx.fillStyle = INK ? INK.col : lin(ctx, o.x, o.y, tip.x, tip.y, [[0, dim(h.col, 0.45)], [0.5, h.col], [1, lit(h.col, 0.3)]]);
      ctx.fill(); ctx.strokeStyle = 'rgba(60,48,20,0.55)'; ctx.lineWidth = 0.08; ctx.stroke();
    });
  });
  inked(ctx, () => scaled(ctx, f.x, f.y, () => {
    if (INK) { ell(ctx, 0, 0, R, R, C.ball); return; }
    const tex = forestTexture(C);
    ctx.save(); ctx.rotate(f.rot || 0); ctx.drawImage(tex.canvas, -tex.size / 2, -tex.size / 2, tex.size, tex.size);
    if (face >= 1) ctx.drawImage(tex.face, -tex.size / 2, -tex.size / 2, tex.size, tex.size);
    else if (face > 0) { ctx.beginPath(); ctx.rect(-R, -R, 2 * R, 2 * R * face); ctx.clip(); ctx.drawImage(tex.face, -tex.size / 2, -tex.size / 2, tex.size, tex.size); }
    ctx.restore();
    // light from the top left, a warm core shadow, light bounced up from the sand, a soft shine
    within(ctx, c => c.arc(0, 0, R, 0, TAU), () => {
      ctx.fillStyle = rad(ctx, -1.3, -1.5, 0.3, 0.2, 0.2, R * 1.08, [[0, 'rgba(255,255,255,0.32)'], [0.45, 'rgba(255,255,255,0)'], [0.8, 'rgba(110,70,40,0.22)'], [1, 'rgba(80,50,30,0.5)']]);
      ctx.fillRect(-R, -R, 2 * R, 2 * R);
      ctx.fillStyle = 'rgba(255,225,170,0.3)'; ctx.beginPath(); ctx.arc(0.6, 0.7, R, 0.1, 1.9); ctx.arc(0.3, 0.2, R * 0.92, 1.9, 0.1, true); ctx.fill();
    });
    ell(ctx, -1.5, -2.1, 0.9, 0.45, 'rgba(255,255,255,0.5)', -0.6);
  }));
}

/* -------------------------------------------------------------- the gull */
// A herring gull: white body shaded grey underneath, grey wings with black tips, yellow beak with a
// red spot, a bright eye. a.k scales it (far-off gulls are smaller).
function drawGull(ctx, C, a) {
  if ((a.sit || 0) >= 0.5) return drawGullSitting(ctx, C, a);
  // A herring gull side on: a soft white body shaded underneath, a grey mantle, long wings that
  // bend at the wrist with black tips and white spots, a fanned tail, a yellow bill with a red spot.
  const s = a.dir || 1, w = Math.sin(a.phase) * 1.2, night = W.time === 'night';
  const white = C.gull, grey = C.gullDark, tipCol = night ? '#16182a' : '#23232a';
  // a wing: from the shoulder up to the wrist, then out to a pointed tip, the trailing edge ragged
  const wing = (k, lift) => c => {
    const wx = -2.2 * k, wy = -2.6 - lift * 2.4 * k, tx = -9 * k, ty = -2.2 - lift * 4.6 * k;
    c.moveTo(1.6, -1.2); c.quadraticCurveTo(0.2, -2.2 - lift * 1.2 * k, wx, wy);
    c.quadraticCurveTo(-5 * k, wy - 0.4 - lift * 0.6 * k, tx, ty);
    // the ragged primaries back to the body
    c.lineTo(tx + 1.3 * k, ty + 0.9); c.lineTo(tx + 1.6 * k, ty + 0.5); c.lineTo(tx + 2.9 * k, ty + 1.3);
    c.lineTo(tx + 3.2 * k, ty + 0.9); c.lineTo(tx + 4.5 * k, ty + 1.6 + lift * 0.5);
    c.quadraticCurveTo(-2.4, -0.4 - lift * 0.8 * k, -0.8, -0.1); c.closePath();
  };
  const body = c => { c.moveTo(5.2, -1.2); c.quadraticCurveTo(2.4, -2.6, -1.8, -1.6); c.lineTo(-5.6, -1.1); c.lineTo(-7.6, -1.4); c.lineTo(-7.4, 0.2); c.lineTo(-5.6, 0.5); c.quadraticCurveTo(-1, 2.5, 3.6, 0.9); c.quadraticCurveTo(5.4, 0.2, 5.2, -1.2); c.closePath(); };
  const head = c => { c.ellipse(4.7, -1.75, 1.75, 1.5, -0.15, 0, TAU); };
  inked(ctx, () => scaled(ctx, a.x, a.y, () => {
    ctx.scale(s, 1);
    // the far wing, darker, behind the body
    shape(ctx, lin(ctx, 0, -6, 0, 0, [[0, dim(grey, 0.15)], [1, dim(grey, 0.35)]]), wing(0.78, w));
    if (!INK) within(ctx, wing(0.78, w), () => { ctx.fillStyle = dim(tipCol, 0.1); ctx.beginPath(); ctx.ellipse(-7 * 0.78 - 0.4, -2.2 - w * 3.6 * 0.78, 2.2, 2.2, 0, 0, TAU); ctx.fill(); });
    shape(ctx, lin(ctx, 0, -2.4, 0, 2, [[0, lit(white, 0.12)], [0.55, white], [1, mixHex(white, grey, 0.55)]]), body);
    shape(ctx, rad(ctx, 4.2, -2.4, 0.2, 4.7, -1.75, 2, [[0, lit(white, 0.15)], [0.7, white], [1, mixHex(white, grey, 0.4)]]), head);
    // the bill: yellow, hooked, a red spot on the lower half
    shape(ctx, lin(ctx, 6, -2, 8.3, -1, [[0, night ? '#c09440' : '#f6cf3a'], [1, night ? '#9a7430' : '#e0a820']]), c => { c.moveTo(6.1, -2.05); c.quadraticCurveTo(7.6, -2, 8.3, -1.5); c.quadraticCurveTo(8.4, -1.1, 8, -1.05); c.lineTo(6.1, -1.2); c.closePath(); });
    // the near wing
    shape(ctx, lin(ctx, 0, -7, 0, 0, [[0, lit(grey, 0.25)], [0.6, grey], [1, dim(grey, 0.15)]]), wing(1, w));
    if (INK) return;
    within(ctx, wing(1, w), () => {
      // black primaries with two white mirrors, a pale trailing edge, a sheen along the leading edge
      ctx.fillStyle = tipCol; ctx.beginPath(); ctx.ellipse(-9, -2.2 - w * 4.6, 3.4, 3.2, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.9)'; for (const [dx, dy] of [[-8.3, 0.25], [-6.9, 0.7]]) { ctx.beginPath(); ctx.ellipse(dx, -2.2 - w * 4.6 * (dx < -8 ? 1 : 0.85) + dy, 0.4, 0.28, 0, 0, TAU); ctx.fill(); }
      curve(ctx, 0.45, 'rgba(255,255,255,0.55)', c => { c.moveTo(-6, -1.4 - w * 3); c.quadraticCurveTo(-3, -0.6 - w * 1.4, -0.6, -0.2); });
      curve(ctx, 0.14, 'rgba(255,255,255,0.5)', c => { c.moveTo(1.2, -1.3); c.quadraticCurveTo(-0.4, -2.2 - w * 1.2, -2.2, -2.6 - w * 2.4); });
    });
    // tail tips, the eye with its red ring, the bill spot, a wisp of shade on the neck
    ctx.fillStyle = mixHex(white, grey, 0.5); ctx.beginPath(); ctx.moveTo(-7.6, -1.4); ctx.lineTo(-7.4, 0.2); ctx.lineTo(-6.6, -0.6); ctx.closePath(); ctx.fill();
    ell(ctx, 7.25, -1.2, 0.22, 0.18, '#d8402a');
    ell(ctx, 5.2, -2.05, 0.42, 0.4, night ? '#c0a050' : '#f6e27a'); ell(ctx, 5.25, -2.05, 0.26, 0.26, C.ink); ell(ctx, 5.15, -2.15, 0.09, 0.09, '#ffffff');
    curve(ctx, 0.1, 'rgba(200,60,40,0.7)', c => { c.arc(5.25, -2.05, 0.45, 0, TAU); });
    ell(ctx, 3.6, -0.7, 1.3, 0.5, 'rgba(120,130,150,0.18)', 0.2);
    ell(ctx, 4.3, -2.75, 0.8, 0.3, 'rgba(255,255,255,0.6)', -0.3);
    if (a.mask) gullMask(ctx, a);   // adventures.js
  }, a.k || PROP_SCALE));
}

/* ------------------------------------------- the gull on the ground (or the sea) */
// Doctor on Call: the gull sits (sit >= 0.5) with its wings folded and its feet on a.y (or, with
// "float", bobbing on the sea at a.y). hurt (0..1) lets the near wing hang down to the sand, daze
// (0..1) spins its eyes and circles stars round its head, bandage 0..1 straps the wing to its side
// and 1..2 goes on wrapping until only the bill, the eyes and the feet are left. hop bounces it
// along, tilt (radians) tips it over about its feet.
function drawGullSitting(ctx, C, a) {
  const s = a.dir || 1, night = W.time === 'night', t = W.t;
  const white = C.gull, grey = C.gullDark, tipCol = night ? '#16182a' : '#23232a', legCol = night ? '#a07a6a' : '#e8a070';
  const hurt = clamp(a.hurt || 0, 0, 1), daze = clamp(a.daze || 0, 0, 1), band = clamp(a.bandage || 0, 0, 2), wrap = clamp(band - 1, 0, 1);
  const hop = a.hop ? Math.abs(Math.sin(a.phase * 0.55)) * 2.4 : 0, bob = a.float ? Math.sin(t * 2.4) * 0.5 : 0;
  const bandCol = nc('#f6f3ea'), bandShade = nc('#d8d2c2');
  const body = c => { c.moveTo(5.2, -1.2); c.quadraticCurveTo(2.4, -2.6, -1.8, -1.6); c.lineTo(-5.6, -1.1); c.lineTo(-7.6, -1.4); c.lineTo(-7.4, 0.2); c.lineTo(-5.6, 0.5); c.quadraticCurveTo(-1, 2.5, 3.6, 0.9); c.quadraticCurveTo(5.4, 0.2, 5.2, -1.2); c.closePath(); };
  const folded = c => { c.moveTo(3, -1.5); c.quadraticCurveTo(-1, -2.6, -4.6, -1.6); c.lineTo(-9.2, -0.9); c.lineTo(-8.4, -0.2); c.quadraticCurveTo(-3, 0.9, 2.6, 0.2); c.closePath(); };
  // the hurt wing: out from the shoulder and down, bent at the wrist, tip on the sand
  const droop = c => {
    const tw = Math.sin(t * 9) * 0.25 * hurt;
    const k = 0.4 + 0.6 * hurt;
    c.moveTo(2.2, -1.6); c.quadraticCurveTo(-0.6, -2.2, -2.6, -0.2 + tw); c.lineTo(-6.6 * k, 2.6 * hurt + tw);
    // ragged primaries on the sand, back up the trailing edge to the body
    c.lineTo(-5.6 * k, 3.4 * hurt + 0.4); c.lineTo(-5.1 * k, 2.9 * hurt + 0.4); c.lineTo(-4.3 * k, 3.6 * hurt + 0.4); c.lineTo(-3.9 * k, 3 * hurt + 0.4);
    c.lineTo(-3 * k, 3.5 * hurt + 0.3); c.quadraticCurveTo(-0.6, 2.6, 1.4, 0.6); c.closePath();
  };
  // afloat it lies flat like a duck, the lower half under the water (clipped at the waterline)
  const wl = a.y + bob + 0.2;
  if (a.float) { ctx.save(); ctx.beginPath(); ctx.rect(view.left, view.top, view.vw, wl - view.top); ctx.clip(); }
  inked(ctx, () => scaled(ctx, a.x, a.y, () => {
    ctx.translate(0, bob - hop); if (!a.float) ctx.rotate(-(a.tilt || 0) * s); ctx.scale(s, 1);
    if (!a.float) {
      // legs and webbed feet
      for (const lx of [0.4, 2]) { line(ctx, lx, 0.4 - 3.4, lx - 0.2, -0.2, 0.42, legCol); shape(ctx, legCol, c => { c.moveTo(lx - 0.9, 0); c.lineTo(lx + 1.1, 0); c.lineTo(lx - 0.2, -0.6); c.closePath(); }); }
    }
    ctx.translate(0, a.float ? (wrap > 0 ? 0.6 : 0.2) : -3.4);
    // the body, a little tail-down, the far wing folded out of sight
    shape(ctx, lin(ctx, 0, -2.4, 0, 2, [[0, lit(white, 0.12)], [0.55, white], [1, mixHex(white, grey, 0.55)]]), body);
    shape(ctx, rad(ctx, 4.2, -2.4, 0.2, 4.7, -1.75, 2, [[0, lit(white, 0.15)], [0.7, white], [1, mixHex(white, grey, 0.4)]]), c => c.ellipse(4.7, -1.75, 1.75, 1.5, -0.15, 0, TAU));
    if (hurt > 0.05 && band < 0.3) {
      shape(ctx, lin(ctx, 0, -2, 0, 4, [[0, lit(grey, 0.2)], [1, dim(grey, 0.15)]]), droop);
      if (!INK) within(ctx, droop, () => ell(ctx, -6.2 * (0.4 + 0.6 * hurt), 3.2 * hurt, 2.2, 1.6, tipCol));
    } else {
      shape(ctx, lin(ctx, 0, -2.6, 0, 0.8, [[0, lit(grey, 0.25)], [0.6, grey], [1, dim(grey, 0.15)]]), folded);
      if (!INK) within(ctx, folded, () => { ctx.fillStyle = tipCol; ctx.beginPath(); ctx.ellipse(-8.2, -0.8, 2.6, 1.6, 0, 0, TAU); ctx.fill(); });
    }
    // the sling: bands round the body that hold the wing in
    if (band > 0 && wrap <= 0) {
      const n = Math.min(3, Math.ceil(band * 3 - 0.01));
      for (let i = 0; i < n; i++) {
        const bx = 1.2 - i * 2.4, k = clamp(band * 3 - i, 0, 1);
        shape(ctx, bandCol, c => { c.moveTo(bx + 0.9, -2.3); c.lineTo(bx + 1.9 * k, -2.3 + 4.2 * k); c.lineTo(bx + 0.7 * k, -2.1 + 4.2 * k); c.lineTo(bx - 0.3, -2.1); c.closePath(); });
      }
      if (band >= 1 && !INK) ell(ctx, -1, -2.4, 0.5, 0.35, nc('#d84a3a'));   // a safety pin, more or less
    }
    // ...and on, and on: a mummy, bill and eyes peeping out
    if (wrap > 0) {
      const rx = 4.4 + 1.6 * wrap, ry = 2.5 + 0.9 * wrap, cx = -0.6 + 1.4 * wrap, cy = -0.6 - 0.6 * wrap;
      const egg = c => { c.ellipse(cx, cy, rx, ry, -0.08, 0, TAU); };
      shape(ctx, lin(ctx, 0, cy - ry, 0, cy + ry, [[0, lit(bandCol, 0.1)], [0.7, bandCol], [1, bandShade]]), egg);
      if (wrap > 0.45) shape(ctx, bandCol, c => c.ellipse(4.7, -1.85, 2.1, 1.85, -0.15, 0, TAU));
      if (!INK) within(ctx, egg, () => {
        for (let i = 0; i < 7; i++) curve(ctx, 0.22, bandShade, c => { const x = cx - rx + i * rx * 0.32; c.moveTo(x - 1.2, cy - ry); c.quadraticCurveTo(x + 0.4, cy, x + 1.6, cy + ry); });
      });
      if (!INK && wrap > 0.45) for (const y of [-2.6, -1.2]) curve(ctx, 0.2, bandShade, c => { c.moveTo(3.2, y); c.quadraticCurveTo(4.6, y + 0.5, 6.2, y - 0.2); });
      // a loose end, flapping
      curve(ctx, 0.55, bandCol, c => { c.moveTo(cx - rx + 0.6, cy + 0.4); c.quadraticCurveTo(cx - rx - 1.2, cy + 0.9 + Math.sin(t * 8) * 0.6, cx - rx - 2.4, cy + 0.2 + Math.sin(t * 8 + 1) * 0.9); });
    }
    // the bill, the eye
    shape(ctx, lin(ctx, 6, -2, 8.3, -1, [[0, night ? '#c09440' : '#f6cf3a'], [1, night ? '#9a7430' : '#e0a820']]), c => { c.moveTo(6.1, -2.05); c.quadraticCurveTo(7.6, -2, 8.3, -1.5); c.quadraticCurveTo(8.4, -1.1, 8, -1.05); c.lineTo(6.1, -1.2); c.closePath(); });
    if (INK) return;
    ell(ctx, 7.25, -1.2, 0.22, 0.18, '#d8402a');
    if (daze > 0.5) {
      // eyes spinning
      curve(ctx, 0.16, C.ink, c => { for (let i = 0; i <= 14; i++) { const ang = i * 0.9 + t * 9, r = 0.08 + i * 0.03; const x = 5.2 + Math.cos(ang) * r, y = -2.05 + Math.sin(ang) * r; if (i) c.lineTo(x, y); else c.moveTo(x, y); } });
    } else {
      const wide = wrap > 0.45 ? 1.25 : 1;
      ell(ctx, 5.2, -2.05, 0.42 * wide, 0.4 * wide, night ? '#c0a050' : '#f6e27a'); ell(ctx, 5.25, -2.05, 0.26 * wide, 0.26 * wide, C.ink); ell(ctx, 5.15, -2.15, 0.09, 0.09, '#ffffff');
    }
    if (daze > 0.05) {
      // a ring of little stars round its head
      ctx.globalAlpha = daze;
      for (let i = 0; i < 3; i++) { const ang = t * 4 + i * TAU / 3; star(ctx, 4.6 + Math.cos(ang) * 3.2, -4.6 + Math.sin(ang) * 0.9, 0.75, C.star); }
      ctx.globalAlpha = 1;
    }
    if (a.mask) gullMask(ctx, a);   // adventures.js
  }, a.k || PROP_SCALE));
  if (a.float) ctx.restore();
  if (a.float && !INK) { ctx.globalAlpha = 0.7; ell(ctx, a.x, wl, 8 * (a.k || PROP_SCALE) * 0.7, 0.9 * (a.k || PROP_SCALE) / PROP_SCALE, C.foam); ctx.globalAlpha = 1; }
}

/* ------------------------------------------------------------- the dolphin */
// Side on, pointing along its path (a.ang): counter-shaded grey-blue, darker back, pale belly,
// a curved dorsal fin and flukes, a bright eye and the famous smile. Hidden below its waterline.
function drawDolphin(ctx, C, a) {
  ctx.save();
  if (a.water != null) { ctx.beginPath(); ctx.rect(view.left, view.top, view.vw, a.water - view.top); ctx.clip(); }
  const body = c => {
    c.moveTo(8.7, 0.75); c.quadraticCurveTo(7.9, -0.15, 6.5, -0.55); c.quadraticCurveTo(5.5, -2.6, 2, -2.5);
    c.quadraticCurveTo(-3, -2.3, -6.6, -0.5); c.lineTo(-7.3, -0.1); c.lineTo(-7.3, 0.3);
    c.quadraticCurveTo(-3, 2.4, 1.5, 2.2); c.quadraticCurveTo(5.5, 1.85, 7.7, 1.15); c.quadraticCurveTo(8.5, 1.05, 8.7, 0.75); c.closePath();
  };
  inked(ctx, () => scaled(ctx, a.x, a.y, () => {
    ctx.scale(a.dir, 1); ctx.rotate(a.ang || 0);
    const flap = Math.sin(a.phase * 0.5) * 0.25, back = C.dolphinDark, mid = C.dolphin, belly = C.dolphinBelly;
    shape(ctx, dim(back, 0.15), c => { c.moveTo(-6.8, 0); c.quadraticCurveTo(-8.2, -0.6, -9.8, -2.3 + flap * 4); c.quadraticCurveTo(-9.1, -0.1, -9.8, 2 + flap * 4); c.quadraticCurveTo(-8.2, 0.6, -6.8, 0.3); c.closePath(); });
    shape(ctx, lin(ctx, 0, -4.8, 0, -2.2, [[0, dim(back, 0.2)], [1, back]]), c => { c.moveTo(-0.4, -2.3); c.quadraticCurveTo(0.5, -4.9, 2.7, -4.8); c.quadraticCurveTo(1.6, -3.7, 2.5, -2.4); c.closePath(); });
    shape(ctx, lin(ctx, 0, -2.5, 0, 2.2, [[0, dim(back, 0.1)], [0.42, mid], [0.62, lit(mid, 0.25)], [0.75, belly], [1, mixHex(belly, mid, 0.25)]]), body);
    if (INK) return;
    within(ctx, body, () => {
      curve(ctx, 0.35, 'rgba(255,255,255,0.35)', c => { c.moveTo(5.4, -1.7); c.quadraticCurveTo(1, -2.4, -4, -1.2); });
      ell(ctx, 2, 2.4, 6, 0.8, 'rgba(40,60,90,0.2)');
    });
    shape(ctx, lin(ctx, 0, 1, 0, 3, [[0, mid], [1, dim(back, 0.2)]]), c => { c.moveTo(1.6, 1); c.quadraticCurveTo(0.4, 2.4, -1.6, 2.9); c.quadraticCurveTo(-0.2, 1.6, 0.4, 0.9); c.closePath(); });
    curve(ctx, 0.2, dim(back, 0.3), c => { c.moveTo(6.6, 0.95); c.quadraticCurveTo(7.6, 1.15, 8.5, 0.85); });
    curve(ctx, 0.16, dim(back, 0.2), c => { c.moveTo(6.3, 0.9); c.quadraticCurveTo(6.1, 0.6, 6.4, 0.45); });
    ell(ctx, 5, -0.4, 0.45, 0.42, C.ink); ell(ctx, 4.9, -0.55, 0.15, 0.15, '#ffffff');
    curve(ctx, 0.12, 'rgba(255,255,255,0.5)', c => { c.moveTo(4.5, -0.95); c.quadraticCurveTo(5, -1.1, 5.5, -0.9); });
  }, a.k || PROP_SCALE));
  ctx.restore();
}

/* ---------------------------------------------------------------- the crab */
// A shore crab seen from the front: a bumpy shell lit from above, jointed legs, big claws that open
// when it snaps, and eyes on stalks. Walking out into the sea it slowly goes under (see crabSink).
function drawCrab(ctx, C, a, t) {
  const snap = a.snap > 0 ? Math.abs(Math.sin(t * 30)) : 0, red = C.crab, dark = C.crabDark;
  const sink = typeof crabSink === 'function' ? crabSink(a) : 0, wl = a.y + 2.2 * PROP_SCALE;
  if (sink >= 1) return;
  ctx.save();
  if (sink > 0) { ctx.beginPath(); ctx.rect(view.left, view.top, view.vw, wl - view.top); ctx.clip(); }
  const shell = c => blob(c, [[-4.1, 0.6], [-3.9, -1], [-2.4, -2.2], [0, -2.5], [2.4, -2.2], [3.9, -1], [4.1, 0.6], [2.6, 1.9], [-2.6, 1.9]]);
  inked(ctx, () => scaled(ctx, a.x, a.y + sink * 14, () => {
    for (let i = -1; i <= 1; i += 2) for (let k = 0; k < 3; k++) {
      const kx = i * (2 + k * 0.9), lg = Math.sin(a.phase + k + (i > 0 ? 1 : 0)) * 0.7;
      const knee = { x: kx + i * 1.5, y: -0.3 + lg * 0.4 };
      line(ctx, kx, 0.3, knee.x, knee.y, 0.62, dark); line(ctx, knee.x, knee.y, knee.x + i * 0.7, 2.1 + lg, 0.5, dark);
    }
    for (let i = -1; i <= 1; i += 2) {
      line(ctx, i * 3.3, -0.7, i * 4.6, -2.5, 0.85, dark);
      const cx = i * 5.1, cy = -3.4 - snap * 0.5, open = 0.35 + snap * 0.45;
      shape(ctx, lin(ctx, cx, cy - 1.6, cx, cy + 1.4, [[0, lit(red, 0.25)], [1, dark]]), c => blob(c, [[cx - 1.3, cy + 0.9], [cx - 1.5, cy - 0.4], [cx - 0.4, cy - 1.4], [cx + 0.9, cy - 1.1], [cx + 1.4, cy + 0.2], [cx + 0.6, cy + 1.2]]));
      shape(ctx, red, c => { c.moveTo(cx - 0.4 * i, cy - 1.1); c.quadraticCurveTo(cx + 0.2 * i, cy - 2.6 - open, cx + 1.2 * i, cy - 2.2 - open); c.quadraticCurveTo(cx + 0.6 * i, cy - 1.7, cx + 0.7 * i, cy - 0.9); c.closePath(); });
    }
    line(ctx, -1.1, -2, -1.3, -3.6, 0.42, dark); line(ctx, 1.1, -2, 1.3, -3.6, 0.42, dark);
    shape(ctx, lin(ctx, 0, -2.5, 0, 1.9, [[0, lit(red, 0.3)], [0.5, red], [1, dim(dark, 0.1)]]), shell);
    ell(ctx, -1.35, -3.85, 0.62, 0.62, '#f8f4ea'); ell(ctx, 1.35, -3.85, 0.62, 0.62, '#f8f4ea');
    if (INK) return;
    within(ctx, shell, () => {
      for (let i = 0; i < 9; i++) ell(ctx, -3 + seeded(i + 20) * 6, -1.8 + seeded(i + 30) * 2.6, 0.22 + seeded(i) * 0.2, 0.16, 'rgba(110,20,8,0.35)');
      curve(ctx, 0.14, 'rgba(110,20,8,0.5)', c => { c.moveTo(-2, 0.4); c.quadraticCurveTo(0, 1.2, 2, 0.4); });
      ell(ctx, 0, 1.9, 4.6, 0.9, 'rgba(90,15,5,0.3)');
    });
    ell(ctx, -1.2, -1.5, 1.5, 0.45, 'rgba(255,255,255,0.4)', -0.2);
    ell(ctx, -1.25, -3.8, 0.34, 0.36, C.ink); ell(ctx, 1.45, -3.8, 0.34, 0.36, C.ink);
    ell(ctx, -1.35, -3.95, 0.11, 0.11, '#ffffff'); ell(ctx, 1.35, -3.95, 0.11, 0.11, '#ffffff');
    if (a.cig) {
      // a cigarette at the corner of its mouth, tip glowing, eyes half shut: very cool
      const [ax, ay] = CRAB_CIG.a, [bx, by] = CRAB_CIG.b;
      line(ctx, ax, ay, bx, by, 0.6, '#f4f1ea'); line(ctx, ax, ay, lerp(ax, bx, 0.3), lerp(ay, by, 0.3), 0.6, '#c98a4a');
      ell(ctx, bx, by, 0.32, 0.32, '#ff6a1a');
      ell(ctx, -1.3, -4.15, 0.7, 0.35, red); ell(ctx, 1.4, -4.15, 0.7, 0.35, red);
    }
  }));
  ctx.restore();
  if (sink > 0 && sink < 1 && !INK) {
    ctx.globalAlpha = 0.6 * (1 - sink * 0.6);
    ell(ctx, a.x, wl, 6 * PROP_SCALE * (1 - sink * 0.3), 0.8, C.foam);
    ctx.globalAlpha = 1;
  }
}
