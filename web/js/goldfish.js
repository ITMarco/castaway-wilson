'use strict';
/* Castaway Wilson - the goldfish (Santa's present in O Christmas Palm) and its stories.

   The goldfish, drawn by drawGoldfish: a round fancy goldfish side on, a double fantail and a tall
   dorsal fin you can see through, scales, a big eye and a small round mouth. Its "mood" changes its
   face: calm (null), happy, love, laugh, scared, sad, smug, angry, gasp.

   In the bowl (the fishbowl prop, xmas.js) the bowl draws it. Things on the bowl an episode can tweak:
     empty    true: no fish in it (it is out, being the goldfish animal)
     water    0..1 how full the bowl is (1 the usual level); low water and the fish flops on the bottom
     slosh    0..1 the water rocking (a storm), spilling over the rim when it is high
     pose     what the fish does in it: swim (the default), stare (nose to the glass on 'side'), spin
              (round and round, fast), push (shoving the pebble along the bottom: 'pebble' 0..1 is
              where the pebble is), top (at the surface, mouth out), flop (on its side on the bottom),
              shake (at the surface, a fin out over the rim: shaking hands), gulp (snapping up food)
     side     -1 / 1 the side it stares at
     mood     its face, as above
   The fish eases from one pose to the next.

   The goldfish out of the bowl is an animal ('goldfish'): move it along a path (in the air it points
   along it, nose first; with "water" it swims just under the surface, faint through the sea, and
   splashes where it breaks through), "mood" as above, "flop" 0..1 flapping on its side on the sand,
   "size" (1 = the size it is in the bowl). say/think with "who": "goldfish" work in the bowl or out.

   Also here: a mermaid close to the shore ('mermaid', an animal), the landing net (gear from the
   briefcase), the hunter's outfit, a captain's hat used as a bucket ('hatful'), a reed ('reed'),
   the gull caught in the net, the goldfish's thought pictures, and the bowl cam (a whole-screen view
   from inside the bowl, 'bowlcam'). */

W.animals.goldfish = { kind: 'goldfish', visible: false, x: 0, y: 0, dir: 1, phase: 0, state: 'free', water: null, ang: 0, mood: null, flop: 0, size: 1 };
const FISH_K = 0.6;   // the goldfish's size: local units to world units (about 5 units nose to tail)
const BOWL_R = 5.2;   // the bowl's radius (world units)

function resetGoldfish() {
  Object.assign(W.animals.goldfish, { visible: false, water: null, ang: 0, mood: null, flop: 0, size: 1, lx: null, ly: null });
  Object.assign(W.props.fishbowl, { empty: false, water: 1, slosh: 0, pose: 'swim', side: -1, mood: null, pebble: 0.2, fx: null, fy: null, fdir: 1, ftilt: 0 });
  resetFishTales();
}

/* ------------------------------------------------------------ the goldfish itself */
const FISH_COL = {
  day: { body: '#f57a1c', lite: '#ffb04a', deep: '#c8460c', belly: '#ffd79a', fin: '#ff9a3c', finTip: '#fff0d8', ink: '#5a1e06' },
  night: { body: '#b85a26', lite: '#d68a48', deep: '#8a3812', belly: '#c8a47c', fin: '#c47a40', finTip: '#c8c0b8', ink: '#2a0e04' }
};
// o: { mood, blub (0..1 mouth open), look (-1..1 the pupil forwards/back), wag (tail phase), flap,
//      tilt (radians, nose up is negative), roll (0..1: lying on its side, belly showing) }
function drawGoldfish(ctx, x, y, k, dir, o = {}) {
  const col = FISH_COL[W.time] || FISH_COL.day, t = W.t, mood = o.mood || null;
  const wag = o.wag ?? t * 9, sw = Math.sin(wag) * 0.22, flut = Math.sin(wag * 1.3 + 1) * 0.3;
  ctx.save(); ctx.translate(x, y); ctx.scale(k * dir, k); ctx.rotate(o.tilt || 0);
  if (o.roll) ctx.scale(1, 1 - 0.25 * o.roll);
  const lw = 0.16;
  const finFill = (x0, y0, x1, y1) => lin(ctx, x0, y0, x1, y1, [[0, col.body + 'f0'], [0.35, col.fin + 'd0'], [0.8, col.fin + '90'], [1, col.finTip + '80']]);
  const finEdge = path => { ctx.beginPath(); path(ctx); ctx.strokeStyle = col.ink + 'b0'; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); };
  const rays = (bx, by, pts) => { ctx.strokeStyle = col.deep + '66'; ctx.lineWidth = 0.08; for (const [px, py] of pts) { ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo((bx + px) / 2, (by + py) / 2 + 0.2, px, py); ctx.stroke(); } };
  // the far fins (ventral, pectoral), darker, behind the body
  ctx.save(); ctx.translate(-0.4, 1.6); ctx.rotate(0.5 + Math.sin(wag * 0.7) * 0.15);
  const ventral = c => { c.moveTo(0, 0); c.quadraticCurveTo(-0.6, 1.4, -1.8, 2.2); c.quadraticCurveTo(-0.6, 1.9, 0.8, 0.4); c.closePath(); };
  ctx.beginPath(); ventral(ctx); ctx.fillStyle = col.fin + 'b0'; ctx.fill(); ctx.beginPath(); ventral(ctx); ctx.strokeStyle = col.deep + '70'; ctx.lineWidth = 0.08; ctx.stroke();
  ctx.restore();
  // the fantail: two flowing lobes (a veil), the far pair behind, the near pair in front; it swings
  // from its root and the edges ripple
  ctx.save(); ctx.translate(-2.5, 0.1); ctx.rotate(sw);
  const lobe = (up, spread, ph) => c => {
    const s = up ? -1 : 1, f = Math.sin(wag * 1.1 + ph) * 0.35, g2 = Math.sin(wag * 1.1 + ph + 1.3) * 0.3;
    const tip = [-5.6 - spread * 0.4, s * (3.0 + spread) + f];
    c.moveTo(0.4, s * 0.25);
    c.bezierCurveTo(-1.0, s * (1.4 + spread * 0.6), -3.4, s * (2.6 + spread) + f * 0.6, tip[0], tip[1]);
    c.quadraticCurveTo(tip[0] - 0.5, tip[1] - s * 0.5, tip[0] - 0.1, tip[1] - s * 0.9);   // the curled tip
    // the ruffled trailing edge, in scallops back towards the middle
    const n = 4;
    for (let i = 1; i <= n; i++) {
      const u = i / n, ex = lerp(tip[0] - 0.1, -4.6 + g2 * 0.3, u), ey = lerp(tip[1] - s * 0.9, s * 0.35, u);
      c.quadraticCurveTo(ex - 0.55 + Math.sin(wag * 1.4 + i + ph) * 0.15, (ey + lerp(tip[1] - s * 0.9, s * 0.35, (i - 1) / n)) / 2, ex, ey);
    }
    c.bezierCurveTo(-3.2, s * 0.2, -1.4, s * 0.05, 0.4, -s * 0.05);
    c.closePath();
  };
  for (const [up, spread, a, ph] of [[true, 0.6, 0.6, 0.9], [false, 0.6, 0.6, 2.1], [true, 0, 0.92, 0], [false, 0, 0.92, 1.2]]) {
    ctx.globalAlpha = a;
    const L = lobe(up, spread, ph);
    ctx.beginPath(); L(ctx); ctx.fillStyle = finFill(0, 0, -5.6, up ? -3 : 3); ctx.fill();
    ctx.beginPath(); L(ctx); ctx.strokeStyle = col.deep + '90'; ctx.lineWidth = 0.1; ctx.lineJoin = 'round'; ctx.stroke();
    if (a > 0.9) within(ctx, L, () => rays(0.2, 0, [[-5.4, up ? -2.8 : 2.8], [-5.2, up ? -1.9 : 1.9], [-4.9, up ? -1.0 : 1.0], [-4.0, up ? -3.0 : 3.0], [-4.6, up ? -0.4 : 0.4]]));
  }
  ctx.globalAlpha = 1; ctx.restore();
  // the dorsal fin, tall and rippling back over its back
  const dors = c => { c.moveTo(-1.9, -1.6); c.bezierCurveTo(-1.8, -3.6 - flut * 0.4, -0.2, -4.7, 1.1, -4.2 + flut * 0.3); c.quadraticCurveTo(1.2, -3.2, 0.5, -3.0); c.quadraticCurveTo(1.1, -2.6, 1.3, -2.0); c.closePath(); };
  ctx.beginPath(); dors(ctx); ctx.fillStyle = finFill(0, -1.8, 0, -4.4); ctx.fill();
  ctx.beginPath(); dors(ctx); ctx.strokeStyle = col.deep + '90'; ctx.lineWidth = 0.1; ctx.stroke();
  within(ctx, dors, () => rays(-0.6, -1.4, [[-1.6, -3.4], [-0.9, -4.1], [0, -4.4], [0.8, -4.1]]));
  // the body: round and full, a little pointed at the head, the tail stalk behind
  const body = c => blob(c, [[3.4, 0.2], [3.1, -1.4], [1.4, -2.3], [-0.9, -2.2], [-2.6, -1.0], [-3.0, 0.1], [-2.5, 1.1], [-0.8, 2.3], [1.6, 2.2], [3.2, 1.3]]);
  // the outline under it, for the cartoon look of the rest of the cast
  ctx.beginPath(); body(ctx); ctx.strokeStyle = col.ink; ctx.lineWidth = lw * 2.2; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.beginPath(); body(ctx); ctx.fillStyle = rad(ctx, 1.4, -1.2, 0.2, 0.2, 0.2, 3.6, [[0, col.lite], [0.45, col.body], [1, col.deep]]); ctx.fill();
  within(ctx, body, () => {
    // the pale belly
    ctx.fillStyle = lin(ctx, 0, 0.6, 0, 2.4, [[0, col.belly + '00'], [1, col.belly + 'cc']]); ctx.fillRect(-3.2, 0.4, 7, 2.2);
    // scales: rows of little arcs, catching the light on the upper half
    ctx.lineWidth = 0.09;
    for (let r = -2; r <= 2; r++) for (let i = -3; i <= 2; i++) {
      const sx = i * 0.85 + (r % 2 ? 0.42 : 0), sy = r * 0.75;
      if (sx > 1.6) continue;
      ctx.strokeStyle = r < 0 ? 'rgba(255,240,200,0.45)' : col.deep + '55';
      ctx.beginPath(); ctx.arc(sx, sy, 0.48, -0.9, 0.9); ctx.stroke();
    }
    // the head, a shade smoother, behind the gill
    ctx.fillStyle = col.lite + '40'; ctx.beginPath(); ctx.ellipse(2.4, 0, 1.3, 2.2, 0, 0, TAU); ctx.fill();
    // the shine on its back
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.ellipse(0.6, -1.5, 1.5, 0.38, -0.18, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.ellipse(-1.2, -1.2, 0.7, 0.22, -0.3, 0, TAU); ctx.fill();
  });
  // the gill
  ctx.strokeStyle = col.deep + 'cc'; ctx.lineWidth = 0.12; ctx.beginPath(); ctx.arc(2.9, 0.1, 1.6, Math.PI * 0.72, Math.PI * 1.28); ctx.stroke();
  // the near pectoral fin, paddling: small and see-through, low behind the gill
  const flap = o.flap ?? Math.sin(t * 6) * 0.35;
  ctx.save(); ctx.translate(1.5, 1.2); ctx.rotate(0.9 + flap);
  const pect = c => { c.moveTo(0, 0); c.quadraticCurveTo(-0.3, 1.0, -1.4, 1.5); c.quadraticCurveTo(-0.9, 0.7, 0.35, 0.05); c.closePath(); };
  ctx.beginPath(); pect(ctx); ctx.fillStyle = lin(ctx, 0, 0, -1.4, 1.5, [[0, col.fin + 'd0'], [1, col.finTip + '80']]); ctx.fill();
  ctx.beginPath(); pect(ctx); ctx.strokeStyle = col.deep + '70'; ctx.lineWidth = 0.08; ctx.stroke();
  ctx.restore();
  // the face
  fishFace(ctx, col, mood, o, t);
  ctx.restore();
}
function fishFace(ctx, col, mood, o, t) {
  const ex = 1.95, ey = -0.65, ink = '#140806';
  const look = clamp(o.look ?? 0.25, -1, 1) * 0.22;
  const blink = !mood && (t % 3.7) < 0.12;
  const eyeWhite = (rx, ry) => { ell(ctx, ex, ey, rx + 0.14, ry + 0.14, ink); ell(ctx, ex, ey, rx, ry, '#fffaf0'); };
  const pupil = (r, dx = look, dy = 0) => { ell(ctx, ex + dx, ey + dy, r, r, ink); ell(ctx, ex + dx - r * 0.35, ey + dy - r * 0.4, r * 0.38, r * 0.38, '#ffffff'); };
  const brow = (a, b) => line(ctx, ex - 0.8, ey - 0.95 + a, ex + 0.75, ey - 0.95 + b, 0.2, ink);
  if (blink || mood === 'happy' || mood === 'laugh') {
    // a happy squint
    ctx.strokeStyle = ink; ctx.lineWidth = 0.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(ex, ey + 0.35, 0.6, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  } else if (mood === 'love') {
    eyeWhite(0.82, 0.86);
    const s = 0.5 + 0.05 * Math.sin(t * 8);
    ctx.fillStyle = '#e0263a'; ctx.beginPath(); ctx.moveTo(ex, ey + s * 0.7); ctx.bezierCurveTo(ex - s * 1.3, ey - s * 0.2, ex - s * 0.6, ey - s * 1.1, ex, ey - s * 0.45); ctx.bezierCurveTo(ex + s * 0.6, ey - s * 1.1, ex + s * 1.3, ey - s * 0.2, ex, ey + s * 0.7); ctx.fill();
  } else if (mood === 'scared' || mood === 'gasp') {
    eyeWhite(0.95, 1.02); pupil(0.22, 0.05 + Math.sin(t * 40) * 0.05);
    brow(-0.35, -0.2);
  } else if (mood === 'smug') {
    eyeWhite(0.8, 0.84); pupil(0.36, look + 0.1, 0.15);
    // the lid half down
    ctx.save(); ctx.beginPath(); ctx.rect(ex - 1, ey - 1.1, 2, 0.95); ctx.clip(); ell(ctx, ex, ey, 0.82, 0.86, col.body); ctx.restore();
    line(ctx, ex - 0.85, ey - 0.15, ex + 0.85, ey - 0.15, 0.16, ink);
  } else if (mood === 'sad') {
    eyeWhite(0.8, 0.84); pupil(0.36, look, 0.2);
    ctx.save(); ctx.beginPath(); ctx.rect(ex - 1, ey - 1.1, 2, 0.75); ctx.clip(); ell(ctx, ex, ey, 0.82, 0.86, col.body); ctx.restore();
    brow(-0.2, 0.25);
  } else if (mood === 'angry') {
    eyeWhite(0.8, 0.84); pupil(0.36, look + 0.1, 0.1);
    ctx.save(); ctx.beginPath(); ctx.moveTo(ex - 1, ey - 1.2); ctx.lineTo(ex + 1, ey - 1.2); ctx.lineTo(ex + 1, ey - 0.05); ctx.lineTo(ex - 1, ey - 0.6); ctx.closePath(); ctx.clip(); ell(ctx, ex, ey, 0.82, 0.86, col.body); ctx.restore();
    brow(0.25, -0.25);
  } else {
    eyeWhite(0.8, 0.84); pupil(0.38);
  }
  // cheeks: a blush when happy or in love
  if (mood === 'happy' || mood === 'love' || mood === 'laugh') ell(ctx, ex - 0.2, ey + 1.0, 0.65, 0.32, 'rgba(240,60,70,0.45)');
  // the mouth: a little round 'o' that opens and closes (blub), a grin, or a wobble
  const mx = 3.3, my = 0.45, blub = o.blub ?? 0;
  if (mood === 'laugh') { ell(ctx, mx - 0.15, my + 0.1, 0.42, 0.5 + 0.12 * Math.sin(t * 20), ink); ell(ctx, mx - 0.15, my + 0.25, 0.25, 0.22, '#d0505a'); }
  else if (mood === 'gasp' || blub > 0.05) { const r = mood === 'gasp' ? 0.32 + 0.14 * Math.abs(Math.sin(t * 7)) : 0.18 + 0.2 * blub; ell(ctx, mx, my, r * 0.8, r, ink); ell(ctx, mx, my, r * 0.45, r * 0.6, '#7a2418'); }
  else if (mood === 'happy' || mood === 'love' || mood === 'smug') { ctx.strokeStyle = ink; ctx.lineWidth = 0.15; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(mx - 0.45, my - 0.2, 0.42, 0.3, 1.5); ctx.stroke(); }
  else if (mood === 'sad' || mood === 'angry') { ctx.strokeStyle = ink; ctx.lineWidth = 0.15; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(mx - 0.45, my + 0.4, 0.4, -1.4, -0.3); ctx.stroke(); }
  else if (mood === 'scared') { ctx.strokeStyle = ink; ctx.lineWidth = 0.14; ctx.beginPath(); for (let i = 0; i <= 4; i++) ctx.lineTo(mx - 0.7 + i * 0.18, my + (i % 2 ? 0.12 : -0.08)); ctx.stroke(); }
  else { ell(ctx, mx, my, 0.15, 0.2, ink); }
  // a drop of sweat when scared
  if (mood === 'scared' || mood === 'gasp') { const u = (t * 1.3) % 1; ell(ctx, ex - 1.1, ey - 0.9 + u * 1.2, 0.2, 0.3, 'rgba(160,220,255,0.9)'); }
}

/* ------------------------------------------------------------ the bowl */
// Where the fish is in the bowl for its pose (centre of the bowl cx, cy; water line wl).
function bowlFishTarget(p, cx, cy, wl) {
  const t = W.t, R = BOWL_R, low = wl > cy + R * 0.5, pose = low ? 'flop' : p.pose || 'swim';
  const floor = cy + R * 0.62;
  switch (pose) {
    case 'stare': { const s = p.side || -1; return { x: cx + s * R * 0.36, y: cy + 0.4 + Math.sin(t * 1.4) * 0.12, dir: s, tilt: 0 }; }
    case 'spin': { const a = t * 7; return { x: cx + Math.cos(a) * R * 0.42, y: cy + 0.6 + Math.sin(a) * R * 0.3, dir: -Math.sin(a) >= 0 ? 1 : -1, tilt: Math.cos(a) * 0.5, fast: true }; }
    case 'push': { const px = cx + lerp(-0.55, 0.45, clamp(p.pebble ?? 0.2, 0, 1)) * R; return { x: px - 2.4, y: floor - 1.0, dir: 1, tilt: 0.35 + Math.sin(t * 12) * 0.05, fast: true }; }
    case 'top': return { x: cx + (p.side || 0) * R * 0.15, y: wl + 1.5, dir: p.side || -1, tilt: -0.75 * (p.side || -1) * -1, blub: 0.5 + 0.5 * Math.sin(t * 5) };
    case 'shake': return { x: cx + (p.side || 1) * R * 0.32, y: wl + 0.8, dir: p.side || 1, tilt: -0.35, shake: true };
    case 'gulp': return { x: cx + (p.side || 0) * R * 0.1, y: wl + 1.6, dir: p.side || -1, tilt: 0.55, blub: Math.abs(Math.sin(t * 9)), fast: true };
    case 'flop': return { x: cx + Math.sin(t * 3) * 0.6, y: floor - 0.2, dir: Math.sin(t * 2.2) > 0 ? 1 : -1, tilt: Math.sin(t * 11) * 0.35, roll: 1, flop: true };
    default: { const s = Math.sin(t * 0.9); return { x: cx + s * R * 0.4, y: cy + 0.5 + Math.sin(t * 1.7) * 0.45, dir: Math.cos(t * 0.9) >= 0 ? 1 : -1, tilt: 0 }; }
  }
}
// The bowl's water line (world y) for its water level.
function bowlWaterLine(p, cy) { const R = BOWL_R, w = clamp(p.water ?? 1, 0, 1); return lerp(cy + R * 0.86, cy - R * 0.38, w); }
// A world point on the bowl: its rim (the top) or its middle.
function bowlRim(p = W.props.fishbowl) { const R = BOWL_R; return { x: p.x, y: p.y - R * 0.92 - R * 0.86 }; }
function bowlCentre(p = W.props.fishbowl) { return { x: p.x, y: p.y - BOWL_R * 0.92 }; }
function updateGoldfish(dt) {
  const p = W.props.fishbowl;
  if (p.state !== 'hidden') {
    const c = bowlCentre(p), wl = bowlWaterLine(p, c.y), T = bowlFishTarget(p, c.x, c.y, wl);
    if (p.fx == null) { p.fx = T.x; p.fy = T.y; }
    const k = Math.min(1, dt * (T.fast ? 12 : 4));
    p.fx += (T.x - p.fx) * k; p.fy += (T.y - p.fy) * k;
    p.ftilt = (p.ftilt || 0) + ((T.tilt || 0) - (p.ftilt || 0)) * k; p.fdir = T.dir;
    // the water spills over the rim when it rocks hard enough
    if ((p.slosh || 0) > 0.45 && Math.random() < dt * 14 * p.slosh) {
      const s = Math.sin(W.t * 6) > 0 ? 1 : -1, r = bowlRim(p);
      W.parts.push({ k: 'drop', x: r.x + s * BOWL_R * 0.45, y: r.y + 0.6, vx: s * (8 + Math.random() * 10), vy: -12 - Math.random() * 10, g: G * 0.5, life: 1.5, max: 1.5, floor: GROUND + 0.5, big: Math.random() < 0.3 });
    }
  }
  const f = W.animals.goldfish;
  if (f.visible) {
    const dx = f.x - (f.lx ?? f.x), dy = f.y - (f.ly ?? f.y), d = Math.hypot(dx, dy);
    f.phase += dt * 9 + d * 2;
    f.moving = d > 0.01;
    f.lx = f.x; f.ly = f.y;
    // a fish on the sand flips about
    if (f.flop > 0.05 && Math.random() < dt * 2 * f.flop) fx('dust', { x: f.x, y: GROUND });
  }
  updateFishTales(dt);
}

// The bowl itself (called by drawFishbowl in xmas.js): glass, water, sand, a pebble, a sprig of
// weed, and the goldfish (unless it is out).
function fishbowl(ctx, x, y, held) {
  const p = W.props.fishbowl, night = W.time === 'night', N = c => night ? mixHex(c, '#0c1840', 0.35) : c, t = W.t, R = BOWL_R;
  const cy = y - R * 0.92, rimY = cy - R * 0.86;
  // its shadow on the sand
  if (!held && !INK) { ctx.fillStyle = night ? 'rgba(8,12,30,0.3)' : 'rgba(110,70,30,0.25)'; ctx.beginPath(); ctx.ellipse(x + 0.8, y + 0.2, R * 0.9, 0.9, 0, 0, TAU); ctx.fill(); }
  const glass = c => { c.arc(x, cy, R, -Math.PI * 0.3, Math.PI * 1.3); c.closePath(); };
  if (INK) return;
  // see-through: what is behind it shows, bent by the water (bowlLens); the outline is a ring, not a
  // filled ink disc, so it hides nothing
  bowlLens(ctx, x, cy, R, bowlWaterLine(p, cy), t);
  shape(ctx, night ? 'rgba(120,150,190,0.22)' : 'rgba(200,232,248,0.22)', glass);
  const sl = (p.slosh || 0) * Math.sin(t * 6) * 0.45;   // the water's tilt when it rocks
  const wl = bowlWaterLine(p, cy) + Math.sin(t * 2.4) * 0.12;
  within(ctx, c => c.arc(x, cy, R - 0.25, 0, TAU), () => {
    // the water, its surface tilting when it sloshes
    const water = c => { c.moveTo(x - R, wl + sl * R); c.lineTo(x + R, wl - sl * R); c.lineTo(x + R, cy + R); c.lineTo(x - R, cy + R); c.closePath(); };
    ctx.beginPath(); water(ctx);
    ctx.fillStyle = lin(ctx, 0, wl, 0, cy + R, night ? [[0, 'rgba(50,100,170,0.38)'], [1, 'rgba(20,50,110,0.6)']] : [[0, 'rgba(90,175,235,0.3)'], [1, 'rgba(40,120,200,0.5)']]);
    ctx.fill();
    // light rippling on the water
    if (!night) { ctx.save(); ctx.beginPath(); water(ctx); ctx.clip(); ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 0.18; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(x - 1 + i * 1.4, cy + 1.2 + i * 0.6, 1.2 + Math.sin(t * 2 + i) * 0.3, 0.35, 0.2, 0, TAU); ctx.stroke(); } ctx.restore(); }
    // the sand, a pebble and a sprig of weed
    ell(ctx, x, cy + R * 0.95, R * 0.86, R * 0.36, N('#e2cc9c'));
    ell(ctx, x, cy + R * 0.66, R * 0.7, 0.35, N('#f0dcb0'));
    const px = x + lerp(-0.55, 0.45, clamp(p.pebble ?? 0.2, 0, 1)) * R, py = cy + R * 0.6;
    ell(ctx, px, py, 1.05, 0.72, N('#8a8478')); ell(ctx, px - 0.3, py - 0.28, 0.45, 0.2, 'rgba(255,255,255,0.35)');
    ell(ctx, x - R * 0.2, cy + R * 0.66, 0.55, 0.36, N('#c46a4a'));
    for (let i = 0; i < 3; i++) curve(ctx, 0.32, N(i % 2 ? '#3f9a46' : '#2f7f3a'), c => { const bx = x + R * 0.5 + i * 0.35; c.moveTo(bx, cy + R * 0.66); c.quadraticCurveTo(bx - 0.8 + Math.sin(t * 1.3 + i) * 0.5, cy + R * 0.2, bx - 0.2 + Math.sin(t * 1.1 + i) * 0.7, cy - 0.6 + i * 0.5); });
    // the goldfish
    if (!p.empty && p.fx != null) {
      const T = bowlFishTarget(p, x, cy, wl), dir = T.dir;
      drawGoldfish(ctx, p.fx, p.fy, FISH_K, dir, { mood: p.mood || (T.flop ? 'gasp' : null), tilt: p.ftilt || 0, roll: T.roll || 0, wag: T.fast ? t * 22 : undefined,
        blub: T.blub, flap: T.shake ? Math.sin(t * 14) * 0.7 - 0.6 : undefined, look: 0.3 });
      // bubbles going up from its mouth
      if (wl < cy + R * 0.4) for (let i = 0; i < 3; i++) { const u = (t * 0.7 + i / 3) % 1, by = lerp(p.fy - 0.6, wl + 0.3, u); if (by > wl) ell(ctx, p.fx + dir * 1.9 + Math.sin(u * 9 + i) * 0.3, by, 0.22 + u * 0.16, 0.22 + u * 0.16, 'rgba(230,250,255,0.75)'); }
    }
    // the surface catching the light
    ctx.strokeStyle = 'rgba(230,248,255,0.7)'; ctx.lineWidth = 0.28; ctx.beginPath(); ctx.moveTo(x - R, wl + sl * R); ctx.lineTo(x + R, wl - sl * R); ctx.stroke();
  });
  // a fin over the rim, shaking hands (drawn outside the glass, it pokes up out of the water)
  if (!p.empty && p.fx != null && p.pose === 'shake' && (p.water ?? 1) > 0.5) {
    const col = FISH_COL[W.time] || FISH_COL.day, fx0 = p.fx + (p.side || 1) * 0.4, fy0 = rimY + 0.6, a = -Math.PI / 2 + (p.side || 1) * 0.35 + Math.sin(t * 12) * 0.25;
    ctx.save(); ctx.translate(fx0, fy0); ctx.rotate(a); ctx.scale(1.5, 1.5);
    const fin = c => { c.moveTo(0, -0.45); c.quadraticCurveTo(1.4, -0.9, 2.6, -0.5); c.quadraticCurveTo(2.9, 0, 2.6, 0.5); c.quadraticCurveTo(1.4, 0.9, 0, 0.45); c.closePath(); };
    ctx.beginPath(); fin(ctx); ctx.fillStyle = lin(ctx, 0, 0, 2.8, 0, [[0, col.body], [0.6, col.fin], [1, col.finTip]]); ctx.fill();
    ctx.strokeStyle = col.ink + 'c0'; ctx.lineWidth = 0.14; ctx.stroke();
    ctx.strokeStyle = col.deep + '70'; ctx.lineWidth = 0.07; for (const k of [-0.25, 0, 0.25]) { ctx.beginPath(); ctx.moveTo(0.2, k * 0.8); ctx.lineTo(2.5, k * 1.4); ctx.stroke(); }
    ctx.restore();
    // drops flicked off it
    if (Math.random() < 0.15) W.parts.push({ k: 'drop', x: fx0, y: fy0 - 2, vx: (Math.random() - 0.5) * 8, vy: -6, g: G * 0.5, life: 0.8, max: 0.8, floor: GROUND + 0.5, big: false });
  }
  // the outline of the glass, a ring in the ink colour (where the cartoon look has outlines)
  if (INK_W > 0) { ctx.save(); ctx.strokeStyle = INK_COL; ctx.lineWidth = INK_W; ctx.lineJoin = 'round'; ctx.beginPath(); glass(ctx); ctx.stroke(); ctx.restore(); }
  // the rim, the curve of the glass and its shine
  ctx.strokeStyle = night ? 'rgba(170,200,235,0.75)' : 'rgba(225,245,255,0.9)'; ctx.lineWidth = 0.45;
  ctx.beginPath(); ctx.ellipse(x, rimY + 0.1, R * 0.82 * 0.62, 0.5, 0, 0, TAU); ctx.stroke();
  curve(ctx, 0.6, 'rgba(255,255,255,0.8)', c => c.arc(x, cy, R - 0.9, Math.PI * 1.04, Math.PI * 1.36));
  curve(ctx, 0.3, 'rgba(255,255,255,0.45)', c => c.arc(x, cy, R - 0.7, Math.PI * 0.15, Math.PI * 0.32));
  ell(ctx, x + R * 0.45, cy + R * 0.38, 0.45, 0.45, 'rgba(255,255,255,0.55)');
}

// What is behind the bowl seen through it (Marco, 12-19: Forest behind the bowl must show through it).
// A round bowl of water is a lens: under the water line the scene behind bulges a little, most in
// the middle, with a slight wobble from the water; above it (air in the glass) it is only nudged by the curve of the glass. The water's own
// colour is painted over it afterwards, so it is tinted too. Copied from the picture drawn so far,
// so everything behind the bowl (Forest, Wilson, the palm, the sea) shows, in the pixel look too.
// (Marco, 12-20: the first version flipped and blew it up; too much, he lost Forest's outline. Now the
// bending is gentle: no flip, a mild bulge, so what is behind stays readable with its edges.)
const BOWL_MAG = 1.14, BOWL_MAG_Y = 1.04;
function bowlLens(ctx, x, cy, R, wl, t) {
  const m = ctx.getTransform(), cv = ctx.canvas, k = m.a;
  if (!(k > 0) || m.b || m.c) return;
  const px = m.a * x + m.e, py = m.d * cy + m.f, pr = (R - 0.25) * k, pwl = m.d * wl + m.f;
  if (px + pr < 0 || px - pr > cv.width || py + pr < 0 || py - pr > cv.height) return;
  const n = clamp(Math.round(pr * 2), 6, 72), w = (2 * pr) / n;
  ctx.save();
  ctx.beginPath(); ctx.arc(x, cy, R - 0.25, 0, TAU); ctx.clip();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingEnabled = !(SKINS[skinId] && SKINS[skinId].lowRes);
  // a copy first: the slices are drawn from the picture as it was, not from each other
  const sx0 = Math.max(0, Math.floor(px - pr * 1.1)), sy0 = Math.max(0, Math.floor(py - pr * 1.25));
  const sw = Math.min(cv.width - sx0, Math.ceil(pr * 2.2)), sh = Math.min(cv.height - sy0, Math.ceil(pr * 2.5));
  if (sw < 2 || sh < 2) { ctx.restore(); return; }
  const tmp = bowlLens.tmp || (bowlLens.tmp = document.createElement('canvas'));
  if (tmp.width < sw || tmp.height < sh) { tmp.width = Math.max(tmp.width, sw); tmp.height = Math.max(tmp.height, sh); }
  const tc = tmp.getContext('2d'); tc.clearRect(0, 0, sw, sh); tc.drawImage(cv, sx0, sy0, sw, sh, 0, 0, sw, sh);
  // under the water: magnified and flipped, in vertical slices that bulge and wobble
  const top = Math.max(py - pr, pwl), bot = py + pr;
  if (bot > top) {
    ctx.save(); ctx.beginPath(); ctx.rect(px - pr, top, pr * 2, bot - top); ctx.clip();
    for (let i = 0; i < n; i++) {
      const dx = px - pr + i * w, u = (dx + w / 2 - px) / pr;             // -1 .. 1 across the bowl
      const edge = Math.sqrt(Math.max(0, 1 - u * u));                     // the glass is thinner at the sides
      const mag = lerp(1, BOWL_MAG, edge);
      const srcX = px + u * pr / mag + Math.sin(t * 1.7 + u * 4) * 0.15 * k; // a gentle bulge, with a slight wobble
      const magY = lerp(1, BOWL_MAG_Y, edge), hh = pr / magY;
      const srcY = py - hh + Math.sin(t * 2.1 + u * 3) * 0.1 * k;
      ctx.drawImage(tmp, srcX - w / (2 * mag) - sx0, srcY - sy0, w / mag, hh * 2, dx, py - pr, w + 0.5, pr * 2);
    }
    ctx.restore();
  }
  // above the water: the glass only bends it a little, outwards at the sides
  if (pwl > py - pr) {
    ctx.save(); ctx.beginPath(); ctx.rect(px - pr, py - pr, pr * 2, pwl - (py - pr)); ctx.clip();
    for (let i = 0; i < n; i++) {
      const dx = px - pr + i * w, u = (dx + w / 2 - px) / pr, srcX = px + u * pr * 0.9;
      ctx.drawImage(tmp, srcX - w * 0.45 - sx0, py - pr - sy0, w * 0.9, pr * 2, dx, py - pr, w + 0.5, pr * 2);
    }
    ctx.restore();
  }
  ctx.restore();
}

/* ------------------------------------------------------------ the goldfish out of the bowl */
function drawGoldfishFree(ctx, C) {
  const f = W.animals.goldfish; if (!f.visible) return;
  const k = FISH_K * (f.size || 1), flop = f.flop || 0, t = W.t;
  const o = { mood: f.mood, wag: f.phase, tilt: (f.ang || 0) + (flop ? Math.sin(t * 13) * 0.6 * flop : 0), roll: flop ? 1 : 0, blub: f.blub || 0, look: f.look };
  // a fish flopping on the sand bounces
  const y = f.y - (flop ? Math.abs(Math.sin(t * 6.5)) * 2 * flop : 0);
  if (f.water == null || y < f.water - 2.4 * k) { drawGoldfish(ctx, f.x, y, k, f.dir || 1, o); return; }
  // in the sea: clear above the surface, faint under it
  const top = view.top - 10;
  ctx.save(); ctx.beginPath(); ctx.rect(view.left - 10, top, view.vw + 20, f.water - top); ctx.clip(); drawGoldfish(ctx, f.x, y, k, f.dir || 1, o); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(view.left - 10, f.water, view.vw + 20, 200); ctx.clip(); ctx.globalAlpha = 0.55; drawGoldfish(ctx, f.x, y, k, f.dir || 1, o); ctx.restore();
  // a ripple where it swims along just under the surface
  if (f.moving && y - f.water < 3) {
    const C2 = W.time === 'night' ? '#9fb3c8' : '#ffffff';
    ctx.globalAlpha = 0.7; curve(ctx, 0.3, C2, c => { c.moveTo(f.x - (f.dir || 1) * 3.5, f.water + 0.1); c.quadraticCurveTo(f.x - (f.dir || 1) * 1, f.water - 0.3, f.x + (f.dir || 1) * 1.6, f.water); }); ctx.globalAlpha = 1;
  }
}

/* ------------------------------------------------------------ props and people of the fish tales */
W.animals.mermaid = { kind: 'mermaid', visible: false, x: 0, y: SEA_Y + 1, dir: 1, state: 'free', which: 'copper', rise: 0, wave: 0, laugh: 0, slap: 0, swim: 0 };
// the hatful: his captain's hat, upside down in his hand, as a bucket (fill 0..1, pour 0..1 tips it)
W.props.hatful = { kind: 'hatful', state: 'hidden', x: 0, y: 0, rot: 0, fill: 0, pour: 0 };
// a hollow reed from the grass at the foot of the palm, to blow bubbles through
W.props.reed = { kind: 'reed', state: 'hidden', x: 0, y: 0, rot: 0 };
// a piece of roast gull, for the goldfish
W.props.morsel = { kind: 'morsel', state: 'hidden', x: 0, y: 0, vx: 0, vy: 0, rot: 0, eaten: 0 };
// the bowl cam: the island seen from inside the bowl (see drawBowlCam)
W.props.bowlcam = { kind: 'bowlcam', state: 'hidden', x: 0, y: 0, on: 0, face: 0, fx: 0, fy: 0, expr: 'stare', tap: 0, fishX: -0.3, fishY: 0.1, fishDir: 1, mood: null, blow: 0, recoil: 0, smudge: 0, kiss: 0 };
Object.assign(REST_HEIGHT, { hatful: 1.2, reed: 0.3, morsel: 1.5, bowlcam: 0 });
STASH_GEAR.push('net');
CARRY_AXIS.net = [0.3, -0.95];   // over his shoulder, the hoop up behind him
QA_GEAR_WORDS.net = 'a landing net';
OUTFITS.hunter = { coat: '#6a7a3a', hat: 'huntercap', extra: 'vest', tie: false };
const FISH_PARTS = [];   // air bubbles under the water

function resetFishTales() {
  Object.assign(W.animals.mermaid, { visible: false, rise: 0, wave: 0, laugh: 0, slap: 0, swim: 0, which: 'copper' });
  Object.assign(W.props.hatful, { state: 'hidden', fill: 0, pour: 0 });
  Object.assign(W.props.reed, { state: 'hidden' }); Object.assign(W.props.morsel, { state: 'hidden', eaten: 0, rot: 0 });
  Object.assign(W.props.bowlcam, { state: 'hidden', on: 0, face: 0, fx: 0, fy: 0, expr: 'stare', tap: 0, fishX: -0.3, fishY: 0.1, fishDir: 1, mood: null, blow: 0, recoil: 0, smudge: 0, kiss: 0 });
  Object.assign(W.wilson, { netCatch: null, cup: 0, wetHead: 0 });
  FISH_PARTS.length = 0;
}
function updateFishTales(dt) {
  const g = W.wilson;
  // water running out between his fingers as he carries it
  if ((g.cup || 0) > 0.02 && g.rig && g.rig.armR) {
    const h = g.rig.armR.e, moving = g.anim === 'cupRun' || g.anim === 'run' || g.anim === 'walk';
    g.cup = Math.max(0, g.cup - dt * (moving ? 0.32 : 0.04));
    if (Math.random() < dt * (moving ? 26 : 6) * Math.min(1, g.cup * 3)) W.parts.push({ k: 'drop', x: h.x + (Math.random() - 0.5) * 1.6, y: h.y + 1.2, vx: (Math.random() - 0.5) * 4, vy: 4, g: G * 0.5, life: 1, max: 1, floor: GROUND + 0.5, big: false });
  }
  // a wet head: water running down his face after the hat goes back on
  if ((g.wetHead || 0) > 0.02 && g.rig && g.rig.head) {
    g.wetHead = Math.max(0, g.wetHead - dt * 0.12);
    if (Math.random() < dt * 30 * g.wetHead) { const hd = g.rig.head, d = g.rig.d || 1; W.parts.push({ k: 'drop', x: hd.x + (Math.random() - 0.5) * 9, y: hd.y - 2 + Math.random() * 6, vx: d * (Math.random() - 0.3) * 6, vy: 6, g: G * 0.5, life: 1, max: 1, floor: GROUND + 0.5, big: Math.random() < 0.15 }); }
  }
  // the hatful leaks a little, and pours when tipped
  const hf = W.props.hatful;
  if (hf.state === 'held' && hf.fill > 0.02) {
    const m = hatMouth();
    if (hf.pour > 0.3) {
      const out = Math.min(hf.fill, dt * 0.9 * hf.pour); hf.fill -= out;
      for (let i = 0; i < 3; i++) W.parts.push({ k: 'drop', x: m.x + (Math.random() - 0.5) * 0.8, y: m.y, vx: m.d * (6 + Math.random() * 6), vy: 2 + Math.random() * 4, g: G * 0.6, life: 1.2, max: 1.2, floor: pourFloor(m.x), big: i === 0 && Math.random() < 0.2 });
    } else if (Math.random() < dt * 3) W.parts.push({ k: 'drop', x: m.x, y: m.y + 3, vx: 0, vy: 2, g: G * 0.5, life: 1, max: 1, floor: GROUND + 0.5, big: false });
  }
  // air bubbles rising under the water (a reed, a mermaid talking)
  for (let i = FISH_PARTS.length - 1; i >= 0; i--) {
    const b = FISH_PARTS[i]; b.life -= dt; b.y -= b.v * dt; b.x += Math.sin(W.t * 6 + b.ph) * dt * 2;
    if (b.y <= b.top) { if (b.pop) fx('splash', { x: b.x, y: b.top }); FISH_PARTS.splice(i, 1); continue; }
    if (b.life <= 0) FISH_PARTS.splice(i, 1);
  }
  // blowing down the reed: bubbles from its far end
  if (g.anim === 'blowReed' && g.rig && g.rig.reedTip && Math.random() < dt * 22) {
    const tp = g.rig.reedTip, top = g.reedInto === 'bowl' ? bowlWaterLine(W.props.fishbowl, bowlCentre().y) : SEA_Y;
    if (tp.y > top) FISH_PARTS.push({ x: tp.x, y: tp.y, v: 10 + Math.random() * 8, r: 0.25 + Math.random() * 0.45, top, life: 3, ph: Math.random() * 6, pop: Math.random() < 0.3 && g.reedInto !== 'bowl' });
  }
  const m = W.animals.mermaid;
  if (m.visible && m.laugh > 0.3 && Math.random() < dt * 4) fx('splash', { x: m.x + (Math.random() - 0.5) * 6, y: m.y });
  // the bowl cam's glass rings where his finger taps it
  const bc = W.props.bowlcam;
  if (bc.state !== 'hidden') {
    const k = Math.floor(W.t * 6);
    if (bc.tap > 0.5 && k !== bc.tapN && k % 2 === 0) { bc.tapN = k; (bc.rings || (bc.rings = [])).push({ t: 0, x: bc.fx * 0.4 + 0.18, y: 0.55 }); }
    if (bc.rings) { for (const r of bc.rings) r.t += dt; bc.rings = bc.rings.filter(r => r.t < 0.9); }
  }
}
// The mouth of the hat in his hand, and which way it pours.
function hatMouth() { const h = W.wilson.rig.armR.e, d = W.wilson.rig.d || 1, p = W.props.hatful.pour || 0; return { x: h.x + d * (1.2 + 3.2 * p), y: h.y + 1.2 - 2 * p, d }; }
// Where poured water lands: in the bowl if it is under the stream, else on the sand.
function pourFloor(x) { const b = W.props.fishbowl; if (b.state !== 'hidden' && Math.abs(x - b.x) < BOWL_R) return bowlWaterLine(b, bowlCentre(b).y); return GROUND + 0.5; }

/* ------------------------------------------------------------ the mermaid, close to the shore */
const MER_TAIL = { copper: '#7a4cb4', blonde: '#2a9f96', dark: '#c79a2c' };
const MER_H = 40;   // her height, top of her head to the tip of her fin
function drawNearMermaid(ctx) {
  const m = W.animals.mermaid; if (!m.visible || typeof drawMermaid !== 'function') return;
  const t = W.t, rise = clamp(m.rise, 0, 1), d = m.dir || 1, laugh = clamp(m.laugh || 0, 0, 1), wl = m.y;
  const waist = wl + 3 + (1 - rise) * MER_H * 0.75 - Math.abs(Math.sin(t * 13)) * 0.7 * laugh;
  const night = W.time === 'night', tail = night ? mixHex(MER_TAIL[m.which] || MER_TAIL.copper, '#0c1840', 0.35) : MER_TAIL[m.which] || MER_TAIL.copper;
  // her tail fin out of the water behind her, for a slap (slap 0..1: up, then down hard)
  const s = clamp(m.slap || 0, 0, 1);
  if (s > 0.01) {
    const fx0 = m.x - d * 13, up = Math.sin(s * Math.PI) * 9;
    ctx.save(); ctx.beginPath(); ctx.rect(view.left, view.top, view.vw, wl - view.top); ctx.clip();
    ctx.translate(fx0, wl + 4 - up); ctx.scale(d, 1); ctx.rotate(-0.4 + s * 0.9);
    const fluke = c => { c.moveTo(0, 4); c.quadraticCurveTo(-0.8, 1, -0.4, -1); c.bezierCurveTo(-3, -3, -6, -4.8, -7.4, -4); c.quadraticCurveTo(-4.4, -2.2, -2.6, 0.4); c.quadraticCurveTo(-0.6, -1.2, 1.4, -2); c.bezierCurveTo(3, -4.6, 6, -5, 7.2, -3.6); c.quadraticCurveTo(4.6, -2, 1.6, 1); c.quadraticCurveTo(1.4, 2.6, 1.6, 4); c.closePath(); };
    ctx.beginPath(); fluke(ctx); ctx.fillStyle = lin(ctx, 0, 4, 0, -5, [[0, dim(tail, 0.2)], [0.6, tail], [1, lit(tail, 0.35)]]); ctx.fill();
    ctx.strokeStyle = '#1b1030'; ctx.lineWidth = 0.35; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 0.15; for (const a of [-5, -3, 3, 5]) { ctx.beginPath(); ctx.moveTo(a * 0.15, 0); ctx.lineTo(a, -3.4); ctx.stroke(); }
    ctx.restore();
  }
  if (rise < 0.02) return;
  ctx.save(); ctx.beginPath(); ctx.rect(view.left, view.top, view.vw, wl + 0.3 - view.top); ctx.clip();
  ctx.translate(m.x, waist); ctx.rotate(-d * 0.1 * laugh * Math.sin(t * 13)); ctx.translate(-m.x, -waist);
  drawMermaid(ctx, m.which || 'copper', m.x, waist, MER_H, d, t, m.wave || 0);
  ctx.restore();
  // the sea round her waist
  const C = COLORS[W.time];
  ctx.globalAlpha = 0.8; ell(ctx, m.x - d * 0.5, wl + 0.2, 6.5, 1.1, C.foam); ctx.globalAlpha = 1;
  curve(ctx, 0.35, C.foam, c => { c.moveTo(m.x - 9, wl + 0.6); c.quadraticCurveTo(m.x - 5, wl - 0.2 + Math.sin(t * 3) * 0.2, m.x - 1, wl + 0.4); });
}

/* ------------------------------------------------------------ the landing net */
// A long-handled landing net: the handle through his fist along axis a (from the fist to the hoop),
// the hoop at the end, the mesh bag hanging from it (heavier, and with a gull in it, when he has
// caught one: W.wilson.netCatch).
function drawNetAt(ctx, h, a, swing) {
  const S = WILSON_SCALE, L = 9 * S, butt = { x: h.x - a.x * 2.2 * S, y: h.y - a.y * 2.2 * S }, hoop = { x: h.x + a.x * L, y: h.y + a.y * L };
  const night = W.time === 'night', catchG = W.wilson.netCatch;
  woodStroke(ctx, butt, hoop, 0.55);
  // the hoop: a ring across the end of the handle, seen a little from the side
  const n = { x: -a.y, y: a.x }, R = 2.7 * S, ang = Math.atan2(n.y, n.x);
  const c = { x: hoop.x + a.x * R * 0.15, y: hoop.y + a.y * R * 0.15 };
  // the bag hangs down from the hoop: its bottom below the hoop's centre, swinging
  const full = catchG ? 1 : 0, bag = { x: c.x + (swing || 0) * 2 + Math.sin(W.t * 2.2) * 0.4, y: c.y + R * (1.2 + 0.4 * full) };
  const e1 = { x: c.x + n.x * R, y: c.y + n.y * R }, e2 = { x: c.x - n.x * R, y: c.y - n.y * R };
  const bagPath = q => { q.moveTo(e1.x, e1.y); q.quadraticCurveTo(e1.x + (bag.x - e1.x) * 0.2, bag.y + R * 0.2 * full, bag.x, bag.y + R * 0.25); q.quadraticCurveTo(e2.x + (bag.x - e2.x) * 0.2, bag.y + R * 0.2 * full, e2.x, e2.y); q.closePath(); };
  // whatever is in it, then the mesh over it
  if (catchG === 'gull') {
    // folded up small in the bag, head and tail poking out of the mesh, wriggling
    const gs = 0.5, gl = { x: 0, y: 0, dir: -(W.wilson.rig.d || 1), phase: W.t * 30, sit: 1, hurt: 0, daze: 0, bandage: 0, hop: false, tilt: 0, float: false };
    ctx.save(); ctx.translate(bag.x, bag.y - R * 0.35); ctx.rotate(Math.sin(W.t * 9) * 0.25); ctx.scale(gs, gs); drawGull(ctx, COLORS[W.time], gl); ctx.restore();
    if (Math.random() < 0.02) fx('feathers', bag);
  }
  ctx.save(); ctx.beginPath(); bagPath(ctx); ctx.clip();
  ctx.strokeStyle = night ? 'rgba(200,205,220,0.6)' : 'rgba(245,245,240,0.8)'; ctx.lineWidth = 0.14;
  const box = { x: Math.min(e1.x, e2.x, bag.x) - 4, y: Math.min(e1.y, e2.y) - 4, w: R * 2 + 8, h: R * 3 + 8 };
  for (let i = -14; i <= 14; i++) { ctx.beginPath(); ctx.moveTo(box.x + i * 0.9, box.y); ctx.lineTo(box.x + i * 0.9 + box.h * 0.6, box.y + box.h); ctx.stroke(); ctx.beginPath(); ctx.moveTo(box.x + box.w - i * 0.9, box.y); ctx.lineTo(box.x + box.w - i * 0.9 - box.h * 0.6, box.y + box.h); ctx.stroke(); }
  ctx.restore();
  ctx.beginPath(); bagPath(ctx); ctx.strokeStyle = night ? 'rgba(150,155,170,0.7)' : 'rgba(120,120,110,0.75)'; ctx.lineWidth = 0.16; ctx.stroke();
  // the hoop over the top of the bag
  ctx.beginPath(); ctx.ellipse(c.x, c.y, R, R * 0.32, ang, 0, TAU); ctx.strokeStyle = '#1a0e08'; ctx.lineWidth = 0.75; ctx.stroke();
  ctx.strokeStyle = night ? '#7a7f88' : '#b9bfc6'; ctx.lineWidth = 0.42; ctx.stroke();
}
function netAxis(r, p) { const a = p.net != null ? p.net : 1.0, d = r.d || 1; return { x: d * Math.cos(a), y: -Math.sin(a) }; }
// in the pose's hand (drawWilson's near arm), or carried over his shoulder (drawCarry)
function drawNetGear(ctx, r) { const p = W.wilson.pose; drawNetAt(ctx, r.armR.e, netAxis(r, p), (p.netSwing || 0)); }

/* ------------------------------------------------------------ his poses for these stories */
const NET_SWING_T = 0.62;
Object.assign(ANIMS, {
  // the net held up behind him, ready; then swung over and down in front of him; then held up with the catch
  netReady: (t, g) => Object.assign(stride(g.walkPhase || 0, 0, 0, 0), { gear: 'net', net: 2.2, armR: 2.6, bendR: 0.3, armL: 0.6, bendL: 0.5, lean: 0.15, head: -0.05, mouth: 'flat' }),
  netSneak: (t, g) => Object.assign(stride(g.walkPhase, 0.45, 1.1, 0), { gear: 'net', net: 2.1 + 0.05 * Math.sin(g.walkPhase), kneeL: 0.5 + 0.6 * Math.max(0, Math.cos(g.walkPhase)), kneeR: 0.5 + 0.6 * Math.max(0, -Math.cos(g.walkPhase)), lean: 0.45, armR: 2.6, bendR: 0.35, armL: 1.25, bendL: 0.5, head: -0.15, mouth: 'flat' }),
  netSwing: t => { const k = ease(clamp(t / NET_SWING_T, 0, 1)), push = t < 0.12 ? Math.sin(t / 0.12 * Math.PI * 0.5) : 0;
    return crouch({ gear: 'net', net: lerp(2.2, -0.75, k), netSwing: -k, armR: lerp(2.7, 0.75, k), bendR: 0.2, armL: lerp(0.6, 0.9, k), bendL: 0.4, lean: lerp(0.15, 0.75, k), hip: lerp(10, 8.6, k), legL: 0.5 * k, kneeL: 0.7 * k, kneeR: 0.3 * k, head: lerp(0.05, -0.35, k), eyes: k > 0.4 && k < 0.8 ? 'closed' : 'wide', mouth: 'o' }, push * 0.8); },
  netHold: t => antic(t, { gear: 'net', net: 1.25 + 0.06 * Math.sin(t * 8), netSwing: Math.sin(t * 6) * 0.6, armR: 2.75, bendR: 0.25, armL: 2.9, bendL: 0.3, lift: Math.abs(Math.sin((t - ANTIC_T) * 6)) * 1.6, head: 0.35, mouth: 'smile' }),
  // shaking the net over the fire: a blizzard of feathers
  netShake: t => { const j = Math.sin(t * 34); return { gear: 'net', net: 0.35 + 0.15 * j, netSwing: j, armR: 1.55 + 0.12 * j, bendR: 0.3, armL: 1.4, bendL: 0.6, lean: 0.2, dx: 0.4 * j, head: -0.1, eyes: 'closed', mouth: 'grit' }; },
  // carrying water in his cupped hands: both hands together in front of his chest
  cup: t => ({ armR: 1.25, bendR: 1.0, reachR: 'cup', armL: 1.3, bendL: 1.05, reachL: 'cupFar', head: -0.2, lean: 0.06, mouth: 'flat' }),
  cupRun: (t, g) => Object.assign(stride(g.walkPhase, 0.7, 1.6, 0), { armR: 1.25, bendR: 1.0, reachR: 'cup', armL: 1.3, bendL: 1.05, reachL: 'cupFar', lift: Math.abs(Math.cos(g.walkPhase)) * 1.2, lean: 0.2, head: -0.1, mouth: 'o' }),
  // scooping water up at the sea's edge, bent right over (with the hat, or his hands)
  scoopUp: t => { const k = Math.sin(clamp(t / 0.8, 0, 1) * Math.PI); return { lean: 1.0 * k, hip: 10 - 3 * k, legL: 0.6 * k, legR: 0.1 * k, kneeL: 0.9 * k, kneeR: 0.6 * k, armR: 0.1 + 0.4 * k, bendR: 0.4, armL: 0.2 + 0.4 * k, bendL: 0.4, head: -0.3 * k, mouth: 'flat' }; },
  // pouring: the hat (or his hands) held out over the bowl and tipped
  pour: t => ({ armR: 1.2, bendR: 0.25, armL: 0.5, bendL: 0.3, lean: 0.35, hip: 9.4, kneeL: 0.3, kneeR: 0.2, head: -0.35, mouth: 'flat' }),
  // the hat back on his head
  hatOn: t => { const k = Math.sin(clamp(t / 0.7, 0, 1) * Math.PI); return { armR: 0.3 + 2.6 * k, bendR: 0.9 * k, armL: 0.3 + 2.4 * k, bendL: 0.9 * k, reachR: k > 0.5 ? 'hatTop' : null, head: 0.1, mouth: 'smile' }; },
  // crouched by the bowl, a hand on the rim (shaking hands with the fish: a pump of his hand)
  bowlKneel: t => ({ lean: 0.6, hip: 7.6, legL: 0.6, legR: -0.1, kneeL: 1.2, kneeR: 1.5, armL: 0.5, bendL: 0.4, armR: 1.0, reachR: 'bowl', head: -0.25, mouth: 'smile' }),
  shakeFin: t => ({ lean: 0.6, hip: 7.6, legL: 0.6, legR: -0.1, kneeL: 1.2, kneeR: 1.5, armL: 0.5, bendL: 0.4, armR: 1.0, reachR: 'bowl', bowlPump: Math.sin(t * 12) * 0.9, head: -0.2 + 0.05 * Math.sin(t * 12), mouth: 'smile', eyes: 'happy' }),
  // face to the glass, peering into the bowl
  bowlPeer: t => ({ lean: 0.85, hip: 7.8, legL: 0.6, legR: -0.1, kneeL: 1.1, kneeR: 1.4, armL: 0.8, bendL: 0.9, armR: 0.9, bendR: 0.9, head: -0.1, mouth: 'flat' }),
  // blowing down a reed: kneeling, the reed from his lips down into the water
  blowReed: t => { const s = Math.sin(t * 3); return { lean: 0.75, hip: 7.2, legL: 0.7, legR: -0.05, kneeL: 1.3, kneeR: 1.6, armL: 0.5, bendL: 0.4, armR: 1.1, reachR: 'reed', head: -0.45, mouth: 'puff', eyes: s > 0 ? 'closed' : 'open' }; },
  // fallen over backwards in fright, sat on the sand
  sprawl: t => Object.assign({}, SIT, { lean: -0.55 + 0.05 * Math.sin(t * 3), armL: -0.6, armR: -0.5, bendL: 0.2, bendR: 0.2, legL: 1.9, legR: 2.1, kneeL: 0.2, kneeR: 0.1, head: 0.2, eyes: 'wide', mouth: 'o' })
});
SITTING.push('sprawl');
// Where his hands go for those (called from sheetRig through stashReach).
function fishReach(r, p, to) {
  const S = WILSON_SCALE, d = r.d || 1;
  if (to === 'bowl') { const b = bowlRim(); return { x: b.x - d * BOWL_R * 0.35, y: b.y + 0.4 + (p.bowlPump || 0) * 0.6 }; }
  if (to === 'reed') { const L = reedLine(r); r.reedTip = L.to; return { x: lerp(L.from.x, L.to.x, 0.45), y: lerp(L.from.y, L.to.y, 0.45) }; }
  if (to === 'hatTop') return { x: r.head.x + d * 0.5 * S, y: r.head.y - 3.6 * S };
  if (to === 'cup' || to === 'cupFar') {
    // both hands together in front of his chest, palms up
    const o = to === 'cup' ? 0.45 : -0.45;
    return { x: r.sh.x + r.fwd.x * (4.6 + o) * S + r.up.x * -2.4 * S, y: r.sh.y + r.fwd.y * (4.6 + o) * S + r.up.y * -2.4 * S };
  }
  return null;
}
// The reed from his lips down into the water (the bowl, or the sea in front of him).
function reedLine(r) {
  const S = WILSON_SCALE, d = r.d || 1, m = r.mouth || r.head, from = { x: m.x + d * 1.2 * S, y: m.y + 0.4 * S };
  let to;
  if (W.wilson.reedInto === 'bowl') { const c = bowlCentre(); to = { x: c.x - d * 1.2, y: c.y + 1.5 }; }
  else to = { x: from.x + d * 5.5 * S, y: SEA_Y + 3 };
  return { from, to };
}

/* ------------------------------------------------------------ things in his hands */
// Drawn with him, in the near arm's pass, before his hand (drawHeldProps): his fingers close over them.
function drawFishTalesHeld(ctx, C) {
  const g = W.wilson, r = g.rig; if (!r || !r.armR) return;
  const h = r.armR.e, d = r.d || 1, S = WILSON_SCALE, night = W.time === 'night';
  const sea = night ? '#4a78b8' : '#7cc8f0';
  // water in his cupped hands
  if ((g.cup || 0) > 0.02 && HELD_PASS) {
    const k = clamp(g.cup, 0, 1), c = { x: (h.x + (r.parts.armFar.hand ? xfPoint(r.parts.armFar.hand, 'hand').x : h.x)) / 2, y: h.y - 0.4 };
    ell(ctx, c.x, c.y, 1.6 * S * (0.5 + 0.5 * k), 0.55 * S * (0.4 + 0.6 * k), sea + 'cc');
    ell(ctx, c.x - 0.6, c.y - 0.3, 0.6, 0.18, 'rgba(255,255,255,0.75)');
  }
  const hf = W.props.hatful;
  if (hf.state === 'held' && HELD_PASS && CHAR && CHAR.captainHat && CHAR.captainHat.img) {
    // the navy captain's hat upside down, held by the brim: crown down, a hatful of sea in it
    const im = CHAR.captainHat.img, k = CHAR.u * 0.62, w = CHAR.captainHat.w, hh = CHAR.captainHat.h, pr = clamp(hf.pour || 0, 0, 1);
    ctx.save(); ctx.translate(h.x + d * 0.6, h.y + 0.6); ctx.rotate(d * pr * 1.5); ctx.scale(-d * k, -k);
    if (night) ctx.filter = `brightness(${CHAR_NIGHT})`;
    ctx.drawImage(im, -w * 0.45, -hh * 0.98);
    ctx.filter = 'none';
    ctx.restore();
    if (hf.fill > 0.02) {
      ctx.save(); ctx.translate(h.x + d * 0.6, h.y + 0.6); ctx.rotate(d * pr * 1.5);
      const fw = w * k * 0.36 * (0.6 + 0.4 * Math.min(1, hf.fill * 2));
      ell(ctx, d * 0.4, 0.2 - hf.fill * 0.6, fw, 0.55, sea + 'e0'); ell(ctx, d * 0.4 - fw * 0.3, -hf.fill * 0.6, fw * 0.3, 0.15, 'rgba(255,255,255,0.8)');
      ctx.restore();
    }
  }
  const rd = W.props.reed;
  if (rd.state === 'held' && HELD_PASS) {
    let a, b;
    if (g.anim === 'blowReed' && r.reedTip) { const L = reedLine(r); a = L.from; b = L.to; }
    else { const ax = { x: d * 0.35, y: -0.94 }; a = { x: h.x - ax.x * 3, y: h.y - ax.y * 3 }; b = { x: h.x + ax.x * 9, y: h.y + ax.y * 9 }; }
    // under the water it shows faintly (the bowl draws over it; the sea hides it)
    inked(ctx, () => line(ctx, a.x, a.y, b.x, b.y, 0.42, nc('#7a9a3a')));
    for (let i = 1; i < 4; i++) { const u = i / 4; line(ctx, lerp(a.x, b.x, u) - 0.25, lerp(a.y, b.y, u), lerp(a.x, b.x, u) + 0.25, lerp(a.y, b.y, u), 0.3, nc('#56742a')); }
    if (g.anim !== 'blowReed') for (const s2 of [-1, 1]) curve(ctx, 0.25, nc('#8ab04a'), c => { c.moveTo(b.x, b.y); c.quadraticCurveTo(b.x + s2 * 1.2, b.y - 1.5, b.x + s2 * 2, b.y - 0.6); });
  }
  const mo = W.props.morsel;
  if (mo.state === 'held' && HELD_PASS) drawMorsel(ctx, h.x + d * 0.3, h.y - 0.2, 0.9, d > 0 ? -0.5 : Math.PI + 0.5);
}
// A drumstick torn off the roast gull: browned meat on a bone with a knuckle at the end (rot turns
// it; eaten 0..1 nibbles it down to the bone).
function drawMorsel(ctx, x, y, k, rot = 0) {
  const mo = W.props.morsel, e = clamp(mo.eaten || 0, 0, 1), cooked = W.props.bird.cooked ?? 1;
  const meat = mixHex('#f3d7c4', '#c8792e', cooked), K = PROP_SCALE * k;
  inked(ctx, () => scaled(ctx, x, y, () => {
    ctx.rotate(rot);
    // the bone, out of the thin end, with its knuckle
    line(ctx, 0.6, 0, 2.5, 0, 0.5, '#f6eee0'); ell(ctx, 2.6, -0.32, 0.38, 0.38, '#f6eee0'); ell(ctx, 2.6, 0.32, 0.38, 0.38, '#f6eee0');
    if (e < 0.98) { const m = 1 - e * 0.8; shape(ctx, lin(ctx, 0, -1.3, 0, 1.3, [[0, lit(meat, 0.3)], [0.55, meat], [1, dim(meat, 0.3)]]), c => blob(c, [[-2.1 * m, 0], [-1.6 * m, -1.15 * m], [-0.2, -1.0 * m], [1.0, -0.4], [1.0, 0.4], [-0.2, 1.0 * m], [-1.6 * m, 1.1 * m]])); }
  }, K));
  if (INK || e > 0.9) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ell(ctx, -0.9 * K, -0.5 * K, 0.7 * K, 0.22 * K, 'rgba(255,235,190,0.6)'); ctx.restore();
}
// The morsel and anything else of these stories lying about or flying (not held).
function drawFishTalesProps(ctx, C) {
  const mo = W.props.morsel;
  if (mo.state !== 'hidden' && mo.state !== 'held') drawMorsel(ctx, mo.x, mo.y, 1, mo.rot || 0);
  const rd = W.props.reed;
  if (rd.state !== 'hidden' && rd.state !== 'held') inked(ctx, () => line(ctx, rd.x - 4, rd.y, rd.x + 4, rd.y - 0.6, 0.42, nc('#7a9a3a')));
  // bubbles rising under the water
  for (const b of FISH_PARTS) { ctx.strokeStyle = 'rgba(235,250,255,0.85)'; ctx.lineWidth = 0.14; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, TAU); ctx.stroke(); ell(ctx, b.x - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.3, b.r * 0.3, 'rgba(255,255,255,0.8)'); }
}

/* ------------------------------------------------------------ the hunter's outfit */
// A blaze-orange cap with the ear flaps tied up on top (headwear, head-sprite pixels), and a
// blaze-orange vest over his olive shirt (worn over the coat).
function hunterCap(ctx, s) {
  const outline = (fill, w = 2) => { ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = '#140c08'; ctx.lineWidth = w; ctx.stroke(); };
  const cx = s.cx, cy = s.cy, col = '#f06a18', dk = '#b84a0c';
  // the peak, to the front (the face is at -x)
  ctx.beginPath(); ctx.moveTo(cx - 60, cy - 2); ctx.quadraticCurveTo(cx - 112, cy - 2, cx - 120, cy + 10); ctx.quadraticCurveTo(cx - 88, cy + 15, cx - 52, cy + 8); ctx.closePath(); outline(dk);
  // the ear flap, down over his ear at the side, tied up with a string
  ctx.beginPath(); ctx.moveTo(cx + 6, cy - 4); ctx.lineTo(cx + 40, cy - 4); ctx.quadraticCurveTo(cx + 46, cy + 26, cx + 30, cy + 34); ctx.quadraticCurveTo(cx + 14, cy + 30, cx + 6, cy - 4); ctx.closePath(); outline(col);
  ctx.strokeStyle = 'rgba(140,50,10,0.5)'; ctx.lineWidth = 1.2; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(cx + 12 + i * 9, cy + 2); ctx.lineTo(cx + 10 + i * 9, cy + 26); ctx.stroke(); }
  // the crown
  ctx.beginPath(); ctx.ellipse(cx, cy, 68, 52, 0, Math.PI, TAU); ctx.closePath(); outline(col);
  // a check pattern on the band, and the shine
  ctx.save(); ctx.beginPath(); ctx.rect(cx - 70, cy - 14, 140, 12); ctx.clip();
  for (let i = -7; i < 7; i++) { ctx.fillStyle = i % 2 ? '#1c1410' : '#c83a14'; ctx.fillRect(cx + i * 10, cy - 14, 10, 6); ctx.fillStyle = i % 2 ? '#c83a14' : '#1c1410'; ctx.fillRect(cx + i * 10, cy - 8, 10, 6); }
  ctx.restore();
  ctx.strokeStyle = '#140c08'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(cx - 68, cy - 14); ctx.lineTo(cx + 68, cy - 14); ctx.stroke();
  ell(ctx, cx - 20, cy - 34, 22, 8, 'rgba(255,255,255,0.3)', -0.25);
  ell(ctx, cx, cy - 52, 6, 4, dk);
}
function hunterVest(ctx, r, at) {
  const S = r.S, col = nc('#f06a18'), lite = nc('#ff9a4a'), dark = nc('#b8480c'), ink = '#140c08';
  for (const [a0, a1] of [[-2.2, -0.6], [0.7, 2.4]]) {
    const p1 = at(a0, 0.4), p2 = at(a1, 0.4), p3 = at(a1 + 0.2, 6.2), p4 = at(a0 - 0.1, 6.4), m = at((a0 + a1) / 2, 6.9);
    const panel = c => { c.moveTo(p1.x, p1.y); c.quadraticCurveTo((p1.x + p2.x) / 2, (p1.y + p2.y) / 2 - 0.3 * S, p2.x, p2.y); c.lineTo(p3.x, p3.y); c.quadraticCurveTo(m.x, m.y, p4.x, p4.y); c.closePath(); };
    ctx.beginPath(); panel(ctx);
    ctx.fillStyle = lin(ctx, p1.x, p1.y, p4.x, p4.y, [[0, lite], [0.45, col], [1, dark]]); ctx.fill();
    // a reflective band across it, and quilting stitches
    ctx.save(); ctx.beginPath(); panel(ctx); ctx.clip();
    const b0 = at(a0 - 0.4, 3.6), b1 = at(a1 + 0.4, 3.6);
    line(ctx, b0.x, b0.y, b1.x, b1.y, 0.75 * S, nc('#d8dde2')); line(ctx, b0.x, b0.y - 0.22 * S, b1.x, b1.y - 0.22 * S, 0.14 * S, 'rgba(255,255,255,0.9)');
    ctx.setLineDash([0.35 * S, 0.3 * S]);
    for (const dd of [1.6, 5.2]) { const q0 = at(a0 - 0.4, dd), q1 = at(a1 + 0.4, dd); line(ctx, q0.x, q0.y, q1.x, q1.y, 0.07 * S, 'rgba(90,30,0,0.55)'); }
    ctx.setLineDash([]);
    ctx.restore();
    ctx.beginPath(); panel(ctx); ctx.strokeStyle = ink; ctx.lineWidth = 0.22 * S; ctx.lineJoin = 'round'; ctx.stroke();
    // a pocket with a flap and a press stud
    const q = at((a0 + a1) / 2, 4.7), q2 = at((a0 + a1) / 2 + 0.7, 4.7);
    line(ctx, q.x - 0.5 * S, q.y, q2.x, q2.y, 0.18 * S, dark); ell(ctx, (q.x + q2.x) / 2 - 0.2 * S, q.y + 0.25 * S, 0.14 * S, 0.14 * S, nc('#d8dde2'));
  }
}

/* ------------------------------------------------------------ talking and thinking */
function fishBubbleAnchor(who) {
  if (who === 'mermaid') {
    const m = W.animals.mermaid, d = m.dir || 1, waist = m.y + 3 + (1 - clamp(m.rise, 0, 1)) * MER_H * 0.75;
    return { x: m.x + d * 2, y: waist - MER_H * 0.42, d };
  }
  if (who === 'gull' || who === 'gull2') { const g = W.animals[who]; return { x: g.x + (g.dir || 1) * 2, y: g.y - ((g.sit || 0) > 0.5 ? 8 : 3), d: g.dir || 1 }; }
  const f = W.animals.goldfish, b = W.props.fishbowl;
  const side = x => (W.wilson.x > x ? -1 : 1);
  const pal = typeof palaceFishAnchor === 'function' && palaceFishAnchor(side); if (pal) return pal;   // in the luxury porthole (goldfish2.js)
  if (f.visible) return { x: f.x, y: f.y - 2.5, d: f.water != null ? (f.dir || 1) : side(f.x) };
  if (b.state === 'held') { const h = W.wilson.rig.armR.e; return { x: h.x, y: h.y - BOWL_R * 2, d: side(h.x) }; }
  const r = bowlRim(b); return { x: r.x, y: r.y - 0.5, d: b.bubbleSide || side(b.x) };
}
// A speech bubble with a picture in it (say with "icon"): blub (air bubbles: talking under water),
// blubq (bubbles and a question), blubheart, blublaugh.
function drawSpeechIcon(ctx, b, t, C) {
  const bub = (x, y, r) => { ell(ctx, x, y, r + 0.35, r + 0.35, C.ink); ell(ctx, x, y, r, r, '#bfe6f8'); ell(ctx, x - r * 0.35, y - r * 0.35, r * 0.35, r * 0.3, '#ffffff'); };
  const wob = i => Math.sin(t * 5 + i * 1.7) * 0.35;
  if (b.icon === 'blublaugh') { bub(-6, 0.5 + wob(0), 1.4); bub(-2.6, -0.6 + wob(1), 2); text(ctx, 'hihi', 3.6, 0.3, 4.2, C.ink, 'Impact, sans-serif'); return; }
  bub(-6.2, 1 + wob(0), 1.2); bub(-3, -0.4 + wob(1), 2.1); bub(1, 0.8 + wob(2), 1.5); bub(4.2, -0.8 + wob(3), 1.1);
  if (b.icon === 'blubq') text(ctx, '?', 7.4, 0.4, 6, C.ink, 'Impact, sans-serif');
  if (b.icon === 'blubheart') shape(ctx, '#e0263a', c => { const x = 7.2, y = 0.2, s = 0.7; c.moveTo(x, y + 2.4 * s); c.bezierCurveTo(x - 3.4 * s, y, x - 2.5 * s, y - 3 * s, x, y - 1.3 * s); c.bezierCurveTo(x + 2.5 * s, y - 3 * s, x + 3.4 * s, y, x, y + 2.4 * s); });
}
// Thought pictures: prison (the bowl behind bars, the days scratched off), aquarium (Wilson's idea
// of the bowl: cosy), freedom (the open sea, leaping), plan (the escape, drawn as a plan), bowlheart
// (home sweet bowl), fishdinner (a fish on a plate), net (a landing net), hatful (his hat full of
// water), shark (a fin).
function drawGoldfishIcon(ctx, b, t) {
  const ink = '#1b1420', glassCol = 'rgba(200,232,248,0.9)', water = '#7cc4ec';
  const bowlIcon = (x, y, r) => {
    ell(ctx, x, y, r + 0.3, r + 0.3, ink); ell(ctx, x, y, r, r, glassCol);
    within(ctx, c => c.arc(x, y, r - 0.1, 0, TAU), () => { ctx.fillStyle = water; ctx.fillRect(x - r, y - r * 0.35, 2 * r, 2 * r); ell(ctx, x, y + r * 0.95, r, r * 0.35, '#e8d4a4'); });
    ell(ctx, x, y - r * 0.92, r * 0.55, 0.28, ink);
  };
  const fishIcon = (x, y, k, dir, mood) => drawGoldfish(ctx, x, y, k, dir, { mood, wag: t * 8 });
  if (b.icon === 'prison') {
    bowlIcon(-3.2, 0.4, 4); fishIcon(-3.2, 1.0, 0.42, 1, 'sad');
    for (let i = -2; i <= 1; i++) { line(ctx, -3.2 + i * 1.7 + 0.85, -3.6, -3.2 + i * 1.7 + 0.85, 4.4, 0.55, '#3a3d44'); line(ctx, -3.2 + i * 1.7 + 0.7, -3.4, -3.2 + i * 1.7 + 0.7, 4.2, 0.15, '#9aa0aa'); }
    line(ctx, -7.4, -3.5, 1, -3.5, 0.5, '#3a3d44');
    // the days scratched on the wall, in fives
    const n = Math.min(12, Math.floor(3 + b.t * 3));
    for (let i = 0; i < n; i++) { const grp = Math.floor(i / 5), k = i % 5, x = 3.2 + grp * 2.6 + k * 0.45; if (k < 4) line(ctx, x, -1.6 + (grp > 1 ? 3.4 : 0), x, 0.6 + (grp > 1 ? 3.4 : 0), 0.22, ink); else line(ctx, x - 2, -0.6 + (grp > 1 ? 3.4 : 0), x + 0.2, -1.2 + (grp > 1 ? 3.4 : 0), 0.22, ink); }
    return true;
  }
  if (b.icon === 'aquarium') {
    // a big happy bowl: a castle, weed, a sun shining, hearts going up
    bowlIcon(0, 0.4, 4.6);
    within(ctx, c => c.arc(0, 0.4, 4.4, 0, TAU), () => {
      shape(ctx, '#c8b8a0', c => { c.rect(1.2, 0.8, 2.4, 3); c.rect(1, 0.2, 0.7, 0.8); c.rect(2.1, 0.2, 0.7, 0.8); c.rect(3.1, 0.2, 0.7, 0.8); });
      rect(ctx, 2.1, 2.4, 0.6, 1.4, '#6a5848');
      for (let i = 0; i < 3; i++) curve(ctx, 0.35, '#3f9a46', c => { c.moveTo(-3 + i * 0.7, 4.4); c.quadraticCurveTo(-3.8 + i * 0.7 + Math.sin(t * 2 + i) * 0.5, 2, -3 + i * 0.7, 0); });
    });
    fishIcon(-0.8, 0.6, 0.45, 1, 'happy');
    for (let i = 0; i < 2; i++) { const u = (t * 0.5 + i / 2) % 1; ctx.globalAlpha = 1 - u; shape(ctx, '#e0263a', c => { const x = 4.6 + i * 1.6, y = -1 - u * 4, s = 0.45; c.moveTo(x, y + 2.4 * s); c.bezierCurveTo(x - 3.4 * s, y, x - 2.5 * s, y - 3 * s, x, y - 1.3 * s); c.bezierCurveTo(x + 2.5 * s, y - 3 * s, x + 3.4 * s, y, x, y + 2.4 * s); }); ctx.globalAlpha = 1; }
    star(ctx, -5.6, -3.6, 1.3, '#f4c430');
    return true;
  }
  if (b.icon === 'freedom' || b.icon === 'plan') {
    const plan = b.icon === 'plan';
    if (plan) {
      // drawn like a plan: blue paper, white lines, the bowl, the jump and an X in the sea
      ell(ctx, 0, 0, 9, 5.6, '#2a5aa8');
      ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 0.08; for (let i = -8; i <= 8; i += 2) { ctx.beginPath(); ctx.moveTo(i, -5); ctx.lineTo(i, 5); ctx.stroke(); }
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.3; ctx.beginPath(); ctx.arc(4, 1.6, 2.2, -Math.PI * 0.3, Math.PI * 1.3); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-8, 3); for (let x = -8; x <= -1; x += 1.4) ctx.quadraticCurveTo(x + 0.35, 2.2, x + 0.7, 3); ctx.stroke();
      ctx.setLineDash([0.6, 0.5]); ctx.beginPath(); ctx.moveTo(4, 0); ctx.quadraticCurveTo(0, -6, -4.6, 1.8); ctx.stroke(); ctx.setLineDash([]);
      line(ctx, -5.4, 1, -3.8, 2.6, 0.35, '#ff5a4a'); line(ctx, -5.4, 2.6, -3.8, 1, 0.35, '#ff5a4a');
      fishIcon(4, 2, 0.3, -1, 'smug');
    } else {
      star(ctx, 5.4, -3, 1.6, '#f4c430');
      ctx.fillStyle = water; ctx.beginPath(); ctx.moveTo(-9, 2); for (let x = -9; x <= 9; x += 2) ctx.quadraticCurveTo(x + 0.5, 1 + Math.sin(t * 3 + x) * 0.3, x + 1, 2); ctx.lineTo(9, 5); ctx.lineTo(-9, 5); ctx.closePath(); ctx.fill();
      const u = (t * 0.6) % 1, fx0 = lerp(-6, 5, u), fy0 = 2.5 - Math.sin(u * Math.PI) * 5;
      fishIcon(fx0, fy0, 0.45, 1, 'happy');
      for (let i = 1; i <= 3; i++) line(ctx, fx0 - 2.8 - i * 0.8, fy0 + i * 0.4, fx0 - 2.2 - i * 0.8, fy0 + i * 0.4, 0.2, '#ffffff');
    }
    return true;
  }
  if (b.icon === 'bowlheart') {
    bowlIcon(0, 1.2, 3.8); fishIcon(0, 1.8, 0.42, -1, 'love');
    const p = 1 + 0.1 * Math.sin(t * 6);
    shape(ctx, '#e0263a', c => { const x = 0, y = -3.6, s = 0.75 * p; c.moveTo(x, y + 2.4 * s); c.bezierCurveTo(x - 3.4 * s, y, x - 2.5 * s, y - 3 * s, x, y - 1.3 * s); c.bezierCurveTo(x + 2.5 * s, y - 3 * s, x + 3.4 * s, y, x, y + 2.4 * s); });
    return true;
  }
  if (b.icon === 'fishdinner') {
    ell(ctx, 0, 1.6, 7.4, 2.2, ink); ell(ctx, 0, 1.4, 7, 1.9, '#ffffff'); ell(ctx, 0, 1.2, 5, 1.2, '#e8eef2');
    fishIcon(0.4, 0.4, 0.48, -1, 'scared');
    line(ctx, -7.6, -3, -7.6, 3, 0.4, '#9aa0aa'); line(ctx, 7.6, -3, 7.6, 3, 0.4, '#9aa0aa');
    for (const dx of [-0.5, 0, 0.5]) line(ctx, -7.6 + dx, -3, -7.6 + dx, -1.8, 0.15, '#9aa0aa');
    return true;
  }
  if (b.icon === 'net') {
    line(ctx, -6, 4, 2, -2, 0.6, '#a8743f');
    ell(ctx, 3.6, -3.2, 2.6, 1.6, ink); ell(ctx, 3.6, -3.2, 2.2, 1.2, 'rgba(255,255,255,0)');
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.18; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(3.6 + i, -2.6); ctx.lineTo(3.6 + i * 0.4, 1.2); ctx.stroke(); }
    ctx.strokeStyle = '#3a3d44'; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.ellipse(3.6, -3.2, 2.4, 1.4, 0.3, 0, TAU); ctx.stroke();
    return true;
  }
  if (b.icon === 'hatful') {
    // his captain's hat upside down, full of water, and a light bulb
    shape(ctx, '#1f2c56', c => { c.moveTo(-5, -1); c.quadraticCurveTo(-4, 4, 0, 4); c.quadraticCurveTo(4, 4, 5, -1); c.closePath(); });
    rect(ctx, -5.6, -1.6, 11.2, 1.2, '#11182e'); ell(ctx, 0, -1.1, 4.6, 0.8, water);
    for (let i = 0; i < 3; i++) { const u = (t * 0.8 + i / 3) % 1; ell(ctx, -3 + i * 3, -2 - u * 2.4, 0.4, 0.55, water); }
    star(ctx, 0, -3.2, 0.9, '#e8c040');
    return true;
  }
  if (b.icon === 'shark') {
    ctx.fillStyle = water; ctx.fillRect(-8, 1.5, 16, 3);
    shape(ctx, '#56697a', c => { c.moveTo(-2, 1.6); c.quadraticCurveTo(0, -1, 0.8, -4); c.quadraticCurveTo(1.6, -1, 3.6, 1.6); c.closePath(); });
    return true;
  }
  return false;
}

/* ------------------------------------------------------------ the bowl cam */
/* The island as the goldfish sees it: from inside the bowl. Show the 'bowlcam' prop and tweak:
     on       0..1  the view opens out of the bowl (an iris) and covers the screen; back to 0 closes it
     face     0..1  Wilson's face beyond the glass: 0 far off (just the beach, blurred), 1 right up
                    against it, nose squashed, huge through the curve of the glass
     fx, fy   -1..1 where his face is (left/right, up/down)
     expr     his face: stare, grin, puff (cheeks blown out, like a fish), o, tongue, shock, kiss
     tap      0..1  his finger tapping on the glass (TOK TOK, rings on the glass)
     kiss     0..1  lips pressed to the glass (leaves a smudge: smudge 0..1)
     fishX, fishY, fishDir, mood   the goldfish, big in front (fishX/fishY -1..1 across the view)
     blow     0..1  the goldfish blows one big bubble at him (magnified by the glass, it is enormous)
     recoil   0..1  his face shoots back and up out of view (in fright)
   Drawn over everything (main.js), in the screen's own pixels. */
const BC = { c: null, f: null, w: null, a: null };
// Wilson's head at full size (web/art/closeup.js, tools/qa/make-closeup.js), so it stays sharp blown up
const CLOSEUP_HEAD = typeof CLOSEUP_ART !== 'undefined' ? Object.assign(new Image(), { src: CLOSEUP_ART.head.src }) : null;
const BC_FACE = { stare: ['open', 'flat'], grin: ['open', 'grin'], puff: ['closed', 'puff'], o: ['surprised', 'o'], tongue: ['closed', 'pant'], shock: ['surprised', 'o'], kiss: ['closed', 'o'] };
function bcCanvas(key, w, h) { let c = BC[key]; if (!c || c.width !== w || c.height !== h) { c = BC[key] = mkCanvas(w, h); } const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); return c; }
// Draw src into dst through the curve of the bowl: the middle magnified, the edges squeezed, in
// strips across and then down (cheap, and it reads as glass).
function bulge(dst, src, w, h, cx, cy, amount) {
  const tmp = bcCanvas('w', w, h), tx = tmp.getContext('2d'), N = 40;
  const map = (u, a) => { const s = Math.sign(u), m = Math.abs(u); return s * (m * (1 - a) + m * m * m * a); };   // screen -> source, |u| <= 1
  for (let i = 0; i < N; i++) {
    const u0 = i / N * 2 - 1, u1 = (i + 1) / N * 2 - 1, s0 = map(u0, amount), s1 = map(u1, amount);
    const sx0 = cx + s0 * w / 2 - (cx - w / 2), sx1 = cx + s1 * w / 2 - (cx - w / 2);
    const dx0 = (u0 + 1) * w / 2, dx1 = (u1 + 1) * w / 2;
    if (sx1 - sx0 > 0.01) tx.drawImage(src, sx0, 0, sx1 - sx0, h, dx0, 0, dx1 - dx0 + 0.6, h);
  }
  for (let i = 0; i < N; i++) {
    const u0 = i / N * 2 - 1, u1 = (i + 1) / N * 2 - 1, s0 = map(u0, amount * 0.85), s1 = map(u1, amount * 0.85);
    const sy0 = (s0 + 1) * h / 2, sy1 = (s1 + 1) * h / 2, dy0 = (u0 + 1) * h / 2, dy1 = (u1 + 1) * h / 2;
    if (sy1 - sy0 > 0.01) dst.drawImage(tmp, 0, sy0, w, sy1 - sy0, 0, dy0, w, dy1 - dy0 + 0.6);
  }
}
// Wilson's head, big, in screen pixels: the art, his hair or hat and the face (expressions.js).
function bcHead(x, cx, cy, hpx, expr) {
  const h = CHAR.head, s = hpx / h.h, g = W.wilson, t = W.t, hat = W.hat || 'hair';
  // (cx, cy) is the middle of his face: between the eye and the mouth, just behind the nose
  x.save(); x.translate(cx - (h.nose[0] + 30) * s, cy - (h.eye[1] + h.mouth[1]) * 0.5 * s); x.scale(s, s);
  const hi = CLOSEUP_HEAD && CLOSEUP_HEAD.complete && CLOSEUP_HEAD.naturalWidth ? CLOSEUP_HEAD : null;
  if (hi) x.drawImage(hi, 0, 0, h.w, h.h); else x.drawImage(h.img, 0, 0);
  const keep = [g.expr, g.anim, INK]; g.expr = null; g.anim = 'idle'; INK = null;
  try {
    headwear(x, hat, t);
    const f = BC_FACE[expr] || BC_FACE.stare;
    sheetFace(x, { eyes: f[0], mouth: f[1] }, expr === 'stare' ? t : 1);
  } finally { g.expr = keep[0]; g.anim = keep[1]; INK = keep[2]; }
  if (hat === 'captain' && CHAR.captainHat && CHAR.captainHat.img) x.drawImage(CHAR.captainHat.img, h.neck[0] - CHAR.captainHat.neck[0], h.neck[1] - CHAR.captainHat.neck[1]);
  x.restore();
}
// His finger, coming in from below to tap on the glass (screen pixels; tip at x, y, width w).
function bcFinger(x, tx, ty, w, ang) {
  const skin = '#f2a670', ink = '#1a0e08';
  x.save(); x.translate(tx, ty); x.rotate(ang);
  x.beginPath(); x.moveTo(-w / 2, w * 6); x.lineTo(-w / 2, w * 0.5); x.quadraticCurveTo(-w / 2, -w * 0.5, 0, -w * 0.55); x.quadraticCurveTo(w / 2, -w * 0.5, w / 2, w * 0.5); x.lineTo(w / 2, w * 6); x.closePath();
  x.fillStyle = x.createLinearGradient(-w / 2, 0, w / 2, 0); x.fillStyle.addColorStop?.(0, '#d98a58');
  const gr = x.createLinearGradient(-w / 2, 0, w / 2, 0); gr.addColorStop(0, '#c97a4a'); gr.addColorStop(0.35, skin); gr.addColorStop(1, '#e0915c');
  x.fillStyle = gr; x.fill(); x.strokeStyle = ink; x.lineWidth = w * 0.08; x.stroke();
  // the nail, and the creases at the knuckle
  x.beginPath(); x.ellipse(0, -w * 0.1, w * 0.3, w * 0.36, 0, 0, TAU); x.fillStyle = '#f8d6c0'; x.fill(); x.strokeStyle = 'rgba(120,60,30,0.6)'; x.lineWidth = w * 0.04; x.stroke();
  x.beginPath(); x.ellipse(-w * 0.08, -w * 0.22, w * 0.1, w * 0.06, -0.4, 0, TAU); x.fillStyle = 'rgba(255,255,255,0.8)'; x.fill();
  for (const yy of [1.6, 1.8, 3.4]) { x.beginPath(); x.moveTo(-w * 0.3, w * yy); x.quadraticCurveTo(0, w * (yy + 0.12), w * 0.3, w * yy); x.strokeStyle = 'rgba(120,60,30,0.55)'; x.lineWidth = w * 0.05; x.stroke(); }
  x.restore();
}
function drawBowlCam(ctx) {
  const bc = W.props.bowlcam; if (bc.state === 'hidden' || bc.on <= 0.002 || !sheetWilson()) return;
  const w = ctx.canvas.width, h = ctx.canvas.height, t = W.t, on = ease(clamp(bc.on, 0, 1));
  const c = bcCanvas('c', w, h), x = c.getContext('2d');
  // 1. the island beyond the glass: the painting, close up, blurred by the water and the glass
  const a = art(), im = a.backdropImg;
  if (im && im.complete && im.naturalWidth) {
    const cw = a.size[0] * 0.26, ch = cw * h / w, sx = a.island.cx - cw * 0.55 + Math.sin(t * 0.4) * cw * 0.01, sy = a.island.cy - ch * 0.62;
    x.filter = `blur(${Math.max(1, h * 0.012).toFixed(1)}px)`;
    x.drawImage(im, sx, sy, cw, ch, -w * 0.05, -h * 0.05, w * 1.1, h * 1.1);
    x.filter = 'none';
  } else { x.fillStyle = '#8fd0ee'; x.fillRect(0, 0, w, h); }
  // 2. his face (and finger), as big as the glass makes it, then through the glass
  const f = bcCanvas('f', w, h), fx2 = f.getContext('2d');
  const face = clamp(bc.face, 0, 1), rec = ease(clamp(bc.recoil || 0, 0, 1));
  if (face > 0.01) {
    const hp = h * lerp(0.3, 0.78, face) * (1 - 0.65 * rec);
    const cx = w * (0.64 + (bc.fx || 0) * 0.2) + rec * w * 0.1, cy = h * (0.42 + (bc.fy || 0) * 0.2) - rec * h * 0.9 + Math.sin(t * 1.3) * h * 0.006;
    bcHead(fx2, cx, cy, hp, bc.expr);
  }
  const tap = clamp(bc.tap || 0, 0, 1);
  let tip = null;
  if (tap > 0.01) {
    const ph = Math.max(0, Math.sin(t * 12)), fw = h * 0.11 * (1 + 0.12 * ph);
    tip = { x: w * (0.5 + (bc.fx || 0) * 0.08), y: h * (0.62 + (1 - tap) * 0.5) - ph * h * 0.02 };
    bcFinger(fx2, tip.x, tip.y, fw, -0.25);
  }
  // through the glass, onto its own layer first so it can fade in as a whole (fading the strips
  // one by one would show their seams)
  const fa = clamp(face * 2.5, 0, 1);
  if (fa >= 0.999 || tap > 0.01) bulge(x, f, w, h, w / 2, h / 2, 0.42);
  else if (fa > 0.01) { const wc = bcCanvas('a', w, h); bulge(wc.getContext('2d'), f, w, h, w / 2, h / 2, 0.42); x.globalAlpha = fa; x.drawImage(wc, 0, 0); x.globalAlpha = 1; }
  // 3. the water: a green-blue cast, light playing through it, darker towards the curved edges
  x.fillStyle = 'rgba(30,130,160,0.22)'; x.fillRect(0, 0, w, h);
  x.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 9; i++) {
    const yy = h * (0.08 + i * 0.1) + Math.sin(t * 1.4 + i) * h * 0.02;
    x.strokeStyle = 'rgba(160,230,255,0.07)'; x.lineWidth = h * 0.012; x.beginPath();
    for (let k = 0; k <= 12; k++) { const xx = k / 12 * w; x.lineTo(xx, yy + Math.sin(t * 2 + k * 0.9 + i) * h * 0.02); }
    x.stroke();
  }
  x.globalCompositeOperation = 'source-over';
  // the surface of the water, seen from below: a bright wavy band across the top
  const sy = h * 0.07;
  x.fillStyle = 'rgba(210,245,255,0.35)'; x.beginPath(); x.moveTo(0, 0);
  for (let k = 0; k <= 16; k++) x.lineTo(k / 16 * w, sy + Math.sin(t * 2.6 + k * 0.8) * h * 0.012);
  x.lineTo(w, 0); x.closePath(); x.fill();
  // 4. inside the bowl, in front: the sand floor, a pebble, weed, bubbles, and the goldfish
  const floor = h * 0.9;
  x.fillStyle = x.createLinearGradient(0, floor - h * 0.05, 0, h); x.fillStyle = (() => { const gr = x.createLinearGradient(0, floor - h * 0.06, 0, h); gr.addColorStop(0, '#e8d6a8'); gr.addColorStop(1, '#b89a64'); return gr; })();
  x.beginPath(); x.moveTo(0, h); x.lineTo(0, floor); x.quadraticCurveTo(w / 2, floor - h * 0.07, w, floor); x.lineTo(w, h); x.closePath(); x.fill();
  for (let i = 0; i < 26; i++) { x.fillStyle = i % 3 ? 'rgba(150,120,80,0.5)' : 'rgba(255,250,230,0.6)'; x.beginPath(); x.arc(seeded(i) * w, floor + seeded(i + 40) * h * 0.09, h * 0.004 + seeded(i + 7) * h * 0.004, 0, TAU); x.fill(); }
  x.fillStyle = '#8a8478'; x.beginPath(); x.ellipse(w * 0.76, floor + h * 0.01, h * 0.08, h * 0.05, 0, 0, TAU); x.fill(); x.strokeStyle = '#2a2420'; x.lineWidth = h * 0.006; x.stroke();
  x.fillStyle = 'rgba(255,255,255,0.35)'; x.beginPath(); x.ellipse(w * 0.74, floor - h * 0.015, h * 0.03, h * 0.012, -0.2, 0, TAU); x.fill();
  for (let i = 0; i < 5; i++) {
    const bx = w * (0.08 + i * 0.03); x.strokeStyle = i % 2 ? '#3f9a46' : '#2f7f3a'; x.lineWidth = h * 0.018; x.lineCap = 'round'; x.beginPath(); x.moveTo(bx, h);
    x.bezierCurveTo(bx + Math.sin(t * 1.2 + i) * h * 0.08, h * 0.75, bx - h * 0.05 + Math.sin(t * 1.1 + i * 2) * h * 0.1, h * 0.55, bx + Math.sin(t * 0.9 + i) * h * 0.06, h * (0.3 + i * 0.05)); x.stroke();
  }
  // the goldfish, big and close
  const fk = h * 0.042, gx = w / 2 + (bc.fishX || 0) * w * 0.36, gy = h / 2 + (bc.fishY || 0) * h * 0.3 + Math.sin(t * 1.6) * h * 0.012;
  const keepInk = INK_W; INK_W = 0;
  drawGoldfish(x, gx, gy, fk, bc.fishDir || 1, { mood: bc.mood, look: 0.6, blub: bc.blow > 0.02 ? 0.8 : 0.4 + 0.4 * Math.sin(t * 3) });
  INK_W = keepInk;
  // bubbles from its mouth; the one it blows at him grows enormous through the glass
  const mx = gx + (bc.fishDir || 1) * 3.3 * fk, my = gy + 0.45 * fk;
  const bubble = (bx, by, r, a = 0.9) => { x.strokeStyle = `rgba(235,250,255,${a})`; x.lineWidth = Math.max(1, r * 0.06); x.beginPath(); x.arc(bx, by, r, 0, TAU); x.stroke(); x.fillStyle = `rgba(200,240,255,${a * 0.18})`; x.fill(); x.fillStyle = `rgba(255,255,255,${a})`; x.beginPath(); x.ellipse(bx - r * 0.35, by - r * 0.4, r * 0.28, r * 0.16, -0.6, 0, TAU); x.fill(); };
  for (let i = 0; i < 4; i++) { const u = (t * 0.45 + i / 4) % 1; bubble(mx + Math.sin(u * 7 + i) * h * 0.02, my - u * h * 0.8, h * (0.008 + u * 0.012)); }
  const bl = clamp(bc.blow || 0, 0, 1);
  if (bl > 0.01) { const r = h * (0.02 + 0.42 * ease(bl)); bubble(mx + (bc.fishDir || 1) * r * 0.9, my - r * 0.3, r, 0.85); }
  // 5. the glass: where he taps it, rings and a TOK; a smudge where he kissed it; shine on the curve
  if (bc.rings && tip) for (const r of bc.rings) { const k = r.t / 0.9; x.strokeStyle = `rgba(255,255,255,${0.7 * (1 - k)})`; x.lineWidth = h * 0.006; x.beginPath(); x.ellipse(tip.x, tip.y - h * 0.06, h * (0.04 + k * 0.2), h * (0.03 + k * 0.15), 0, 0, TAU); x.stroke(); }
  if (tap > 0.5 && Math.sin(t * 12) > 0.6) { x.save(); x.translate(tip.x + h * 0.14, tip.y - h * 0.2); x.rotate(-0.15); x.font = `bold ${Math.round(h * 0.075)}px Impact, sans-serif`; x.textAlign = 'center'; x.lineWidth = h * 0.012; x.strokeStyle = '#1b1420'; x.strokeText('TOK!', 0, 0); x.fillStyle = '#fff6c8'; x.fillText('TOK!', 0, 0); x.restore(); }
  const sm = clamp(Math.max(bc.smudge || 0, bc.kiss || 0), 0, 1);
  if (sm > 0.01) { x.fillStyle = `rgba(230,120,130,${0.35 * sm})`; x.beginPath(); x.ellipse(w * 0.36, h * 0.52, h * 0.07, h * 0.04, 0.1, 0, TAU); x.fill(); x.fillStyle = `rgba(255,255,255,${0.25 * sm})`; x.beginPath(); x.ellipse(w * 0.35, h * 0.5, h * 0.03, h * 0.01, 0.1, 0, TAU); x.fill(); }
  const vg = x.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.hypot(w, h) * 0.55);
  vg.addColorStop(0, 'rgba(10,50,70,0)'); vg.addColorStop(0.75, 'rgba(10,50,70,0.35)'); vg.addColorStop(1, 'rgba(5,25,40,0.85)');
  x.fillStyle = vg; x.fillRect(0, 0, w, h);
  x.strokeStyle = 'rgba(255,255,255,0.55)'; x.lineCap = 'round';
  x.lineWidth = h * 0.02; x.beginPath(); x.ellipse(w / 2, h / 2, w * 0.46, h * 0.46, 0, Math.PI * 1.05, Math.PI * 1.32); x.stroke();
  x.lineWidth = h * 0.008; x.beginPath(); x.ellipse(w / 2, h / 2, w * 0.43, h * 0.43, 0, Math.PI * 1.08, Math.PI * 1.22); x.stroke();
  x.lineWidth = h * 0.012; x.strokeStyle = 'rgba(255,255,255,0.3)'; x.beginPath(); x.ellipse(w / 2, h / 2, w * 0.46, h * 0.44, 0, Math.PI * 0.08, Math.PI * 0.2); x.stroke();
  // onto the screen through a round iris that opens out of the bowl
  const b = W.props.fishbowl, v = view, bx = (b.x - v.left) * v.s, by = (b.y - BOWL_R - v.top) * v.s;
  const ix = lerp(bx, w / 2, on), iy = lerp(by, h / 2, on), R = Math.hypot(w, h) * 0.6 * on;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.beginPath(); ctx.arc(ix, iy, R, 0, TAU); ctx.clip();
  ctx.drawImage(c, 0, 0);
  ctx.restore();
  if (on < 0.999) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.beginPath(); ctx.arc(ix, iy, R, 0, TAU); ctx.strokeStyle = '#1b1420'; ctx.lineWidth = Math.max(2, h * 0.008); ctx.stroke(); ctx.restore(); }
}
