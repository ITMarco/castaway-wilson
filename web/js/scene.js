'use strict';
/* Castaway Wilson - scene: things on and around the island, bubbles, particles */
/* ------------------------------------------------- draw: scene and props */
// Small things drawn at PROP_SCALE around their own anchor point.
function scaled(ctx, x, y, fn, k = PROP_SCALE) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  if (INK) INK.w /= k;
  fn();
  if (INK) INK.w *= k;
  ctx.restore();
}
// A ship on the horizon that never notices Wilson.
function drawShip(ctx, C) {
  const sx = W.ship.x, y = HORIZON + 0.2;
  if (sx < view.left - 30 || sx > view.right + 30) return;
  rect(ctx, sx - 5, y - 1.8, 10, 1.8, C.ship);
  rect(ctx, sx - 2, y - 3.3, 4, 1.5, C.ship);
  rect(ctx, sx + 0.8, y - 4.8, 1.1, 1.5, C.ship);
  if (W.time === 'night') { rect(ctx, sx - 3.5, y - 1.4, 0.6, 0.5, C.shipLight); rect(ctx, sx + 2.5, y - 1.4, 0.6, 0.5, C.shipLight); }
}
function drawAnvil(ctx, C) {
  const x = W.anvil.x, y = W.anvil.y;
  inked(ctx, () => scaled(ctx, x, y, () => {
    ell(ctx, 0, 0.6, 7, 3.4, C.rockDark);
    ell(ctx, -0.4, -0.3, 6.3, 2.6, C.rock);
    if (!INK) ell(ctx, -1.8, -1.2, 2.6, 0.8, 'rgba(255,255,255,0.25)');
  }, 1.1));
}
function drawHole(ctx, C) {
  const h = W.props.hole;
  if (h.state === 'hidden' || h.size <= 0) return;
  const k = h.size * PROP_SCALE;
  ell(ctx, h.x - 6 * k, h.y - 0.6, 4 * k, 1.8 * k, C.sandDark);
  ell(ctx, h.x, h.y, 5 * k, 1.9 * k, C.hole);
  ell(ctx, h.x, h.y + 0.3 * k, 3.6 * k, 1.2 * k, C.holeDeep);
}
function drawPalm(ctx, C) {
  drawPalmArt(ctx);
  if (W.props.coconut.state === 'palm') { const p = palmTop(); drawCoconut(ctx, C, p.x, p.y, palmAngle(), 'coconut'); }
}
function drawCoconut(ctx, C, x, y, rot, kind) {
  if (kind === 'shell') {
    // Half a coconut, flesh up.
    inked(ctx, () => scaled(ctx, x, y, () => {
      shape(ctx, C.coconut, c => { c.arc(0, -0.6, 2.6, 0, Math.PI); c.closePath(); });
      ell(ctx, 0, -0.6, 2.6, 0.8, C.flesh);
    }));
    return;
  }
  if (drawCoconutArt(ctx, x, y, rot)) return;
  inked(ctx, () => scaled(ctx, x, y, () => {
    ell(ctx, 0, 0, 2.6, 2.6, C.coconut);
    for (let i = 0; i < 3; i++) { const a = rot + i * TAU / 3; ell(ctx, Math.cos(a) * 1.1, Math.sin(a) * 1.1 - 0.3, 0.45, 0.45, C.coconutDark); }
  }));
}
// Forest: a real volleyball (three groups of stitched panels), a face painted on in red,
// and a tuft of beach grass stuck in the top seam for hair.
const FOREST_HAIR = Array.from({ length: 13 }, (_, i) => {
  const w = Math.abs(Math.sin(i * 78.233) * 43758.5453 % 1);
  return { a: -2.3 + i * 0.11 + w * 0.05, len: 1.6 + w * 2.0, bend: (w - 0.5) * 1.6 + (i - 6) * 0.3, col: ['#a5c04a', '#d4c26a', '#7fa03a', '#b9b45a'][i % 4] };
});
function drawForest(ctx, C) {
  const f = W.props.forest, R = 3.4, t = W.t;
  // The grass is drawn first with its own thin dark edge: a full outline would turn the blades black.
  scaled(ctx, f.x, f.y, () => {
    ctx.rotate(f.rot || 0);
    FOREST_HAIR.forEach((h, i) => {
      const ca = Math.cos(h.a), sa = Math.sin(h.a), sway = Math.sin(t * 1.7 + i) * 0.15;
      const o = { x: ca * (R - 0.6), y: sa * (R - 0.6) };
      const tip = { x: ca * (R + h.len) + h.bend + sway, y: sa * (R + h.len) + Math.abs(h.bend) * 0.4 };
      const nx = -sa * 0.55, ny = ca * 0.55;
      shape(ctx, h.col, c => {
        c.moveTo(o.x + nx, o.y + ny);
        c.quadraticCurveTo((o.x + tip.x) / 2 + h.bend * 0.4, (o.y + tip.y) / 2, tip.x, tip.y);
        c.quadraticCurveTo((o.x + tip.x) / 2 + h.bend * 0.4, (o.y + tip.y) / 2, o.x - nx, o.y - ny);
        c.closePath();
      });
      ctx.strokeStyle = '#3b4d1c'; ctx.lineWidth = 0.14; ctx.stroke();
    });
  });
  inked(ctx, () => scaled(ctx, f.x, f.y, () => {
    ctx.rotate(f.rot || 0);
    ell(ctx, 0, 0, R, R, C.ball);
    if (INK) return;
    ctx.save();
    ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.clip();
    // Panels: a slightly warmer middle strip in each group, then the seams.
    const seams = [[-6.2, -1.6, 4.3, 5.4], [5.6, -4.2, 4.1, 5.2], [0.8, 7.2, 4.7, 5.8]];
    seams.forEach(([cx, cy, r1, r2], k) => {
      ctx.fillStyle = k === 1 ? 'rgba(230,214,170,0.35)' : 'rgba(255,255,255,0.25)';
      ctx.beginPath(); ctx.arc(cx, cy, r2, 0, TAU); ctx.arc(cx, cy, r1, 0, TAU, true); ctx.fill();
      for (const r of [r1, r2]) { ctx.strokeStyle = C.ballSeam; ctx.lineWidth = 0.2; ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.stroke(); }
    });
    // Round shading: lit from the top left.
    const gr = ctx.createRadialGradient(-1.3, -1.5, 0.4, 0, 0, R * 1.05);
    gr.addColorStop(0, 'rgba(255,255,255,0.45)'); gr.addColorStop(0.55, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(70,50,40,0.38)');
    ctx.fillStyle = gr; ctx.fillRect(-R, -R, 2 * R, 2 * R);
    ctx.restore();
    // The painted face: brushy red strokes, a little uneven, like it was done with a finger.
    const paint = C.paint, dab = (x, y, rx, ry, rot) => { ell(ctx, x, y, rx, ry, paint, rot); };
    ctx.globalAlpha = 0.9;
    dab(-1.15, -0.55, 0.36, 0.62, 0.15); dab(-1.05, -0.35, 0.3, 0.42, 0.3);
    dab(1.1, -0.7, 0.36, 0.64, -0.1); dab(1.2, -0.5, 0.28, 0.42, 0.2);
    ctx.lineCap = 'round'; ctx.strokeStyle = paint;
    ctx.lineWidth = 0.32; ctx.beginPath(); ctx.moveTo(-1.65, -1.55); ctx.quadraticCurveTo(-1.1, -1.95, -0.55, -1.6); ctx.stroke();  // one eyebrow up
    ctx.lineWidth = 0.28; ctx.beginPath(); ctx.moveTo(0.6, -1.55); ctx.lineTo(1.6, -1.5); ctx.stroke();
    ctx.lineWidth = 0.42; ctx.beginPath(); ctx.moveTo(-1.8, 0.75); ctx.quadraticCurveTo(-0.2, 2.5, 1.7, 0.85); ctx.stroke(); // grin
    ctx.lineWidth = 0.2; ctx.beginPath(); ctx.moveTo(-1.6, 0.95); ctx.quadraticCurveTo(-0.1, 2.2, 1.5, 1.05); ctx.stroke();
    dab(1.85, 0.7, 0.18, 0.28, 0.6); dab(-1.95, 0.6, 0.16, 0.24, -0.4);
    dab(0.05, 0.25, 0.22, 0.18, 0); // nose dab
    ctx.globalAlpha = 1;
  }));
}
function drawGull(ctx, C, a) {
  const s = a.dir, w = Math.sin(a.phase) * 4;
  inked(ctx, () => scaled(ctx, a.x, a.y, () => {
    line(ctx, -s * 0.5, -1, -s * 3, -1 - w, 1.6, C.gullDark);
    ell(ctx, 0, 0, 4.2, 1.8, C.gull);
    ell(ctx, s * 3.6, -1.2, 1.7, 1.5, C.gull);
    line(ctx, s * 5, -1, s * 6.8, -0.6, 0.9, C.beak);
    line(ctx, -s * 3.8, 0, -s * 6, 0.8, 1.4, C.gullDark);
    line(ctx, -s * 0.5, -1, -s * 3, -1 - w, 1.6, C.gull);
    line(ctx, -s * 3, -1 - w, -s * 7, -2 - w * 1.4, 1.3, C.gull);
    if (!INK) ell(ctx, s * 4.1, -1.6, 0.35, 0.35, C.ink);
  }, a.k || PROP_SCALE));
}
// A dolphin, side on, pointing along its path (a.ang). Below its waterline (a.water) it is hidden.
function drawDolphin(ctx, C, a) {
  ctx.save();
  if (a.water != null) { ctx.beginPath(); ctx.rect(view.left, view.top, view.vw, a.water - view.top); ctx.clip(); }
  inked(ctx, () => scaled(ctx, a.x, a.y, () => {
    ctx.scale(a.dir, 1); ctx.rotate(a.ang || 0);
    const flap = Math.sin(a.phase * 0.5) * 0.25;
    shape(ctx, C.dolphinDark, c => { c.moveTo(-0.5, -2); c.quadraticCurveTo(0.6, -4.6, 2.2, -4.4); c.quadraticCurveTo(1.6, -3, 2.2, -1.8); c.closePath(); }); // fin
    shape(ctx, C.dolphinDark, c => { c.moveTo(-6.4, 0); c.lineTo(-9.2, -1.9 + flap * 4); c.quadraticCurveTo(-8.6, 0, -9.2, 1.9 + flap * 4); c.closePath(); }); // tail
    ell(ctx, 0, 0, 6.8, 2.3, C.dolphin);
    ell(ctx, 7, 0.5, 1.9, 0.75, C.dolphin);            // snout
    if (INK) return;
    ell(ctx, 1, 1.1, 5, 0.9, C.dolphinBelly);
    ell(ctx, 7.2, 0.8, 1.4, 0.35, C.dolphinBelly);
    line(ctx, 0.6, 1.2, -1.6, 2.6, 0.6, C.dolphinDark);   // flipper
    ell(ctx, 4.6, -0.5, 0.42, 0.42, C.ink);
    ell(ctx, 4.5, -0.65, 0.14, 0.14, C.bubble);
    curve(ctx, 0.25, C.ink, c => { c.moveTo(5.6, 0.8); c.quadraticCurveTo(7, 1.6, 8.4, 0.9); }); // smile
  }, a.k || PROP_SCALE));
  ctx.restore();
}
function drawCrab(ctx, C, a, t) {
  const snap = a.snap > 0 ? Math.abs(Math.sin(t * 30)) : 0;
  inked(ctx, () => scaled(ctx, a.x, a.y, () => {
    for (let i = -1; i <= 1; i += 2) for (let k = 0; k < 3; k++) {
      const kx = i * (1.5 + k * 1.1), lg = Math.sin(a.phase + k + (i > 0 ? 1 : 0)) * 0.8;
      line(ctx, kx, 0, kx + i * 1.6, 2 + lg, 0.6, C.crabDark);
    }
    ell(ctx, 0, 0, 3.8, 2.2, C.crab);
    line(ctx, -1.2, -1.8, -1.4, -3.6, 0.5, C.crabDark); line(ctx, 1.2, -1.8, 1.4, -3.6, 0.5, C.crabDark);
    for (let i = -1; i <= 1; i += 2) {
      line(ctx, i * 3.2, -0.6, i * 4.8, -2.8, 0.8, C.crab);
      ell(ctx, i * 5.2, -3.4 - snap * 0.6, 1.4, 1.1, C.crab);
    }
    if (INK) return;
    ell(ctx, -1.4, -3.8, 0.6, 0.6, C.bubble); ell(ctx, 1.4, -3.8, 0.6, 0.6, C.bubble);
    ell(ctx, -1.3, -3.8, 0.35, 0.35, C.ink); ell(ctx, 1.5, -3.8, 0.35, 0.35, C.ink);
    ell(ctx, -1, -0.8, 1.6, 0.6, 'rgba(255,255,255,0.3)');
  }));
}

/* ------------------------------------------------------ ambient life */
// Fresh look: glints on the water (sun by day, a moon path at night). Pixel look: a few blinking ones.
function drawGlints(ctx, C, t, skin) {
  const night = W.time === 'night', a = art();
  const moonX = a.moonX !== undefined ? a.moonX : null;
  const n = night ? 26 : 14;
  for (let i = 0; i < n; i++) {
    const ph = i * 2.399, life = (t * 0.6 + i * 0.37) % 1;
    const depth = (i * 0.618) % 1;              // 0 at the horizon, 1 near the viewer
    const y = HORIZON + 1.5 + depth * depth * 34;
    let x = view.left + ((i * 97.3 + Math.floor(t * 0.6 + i * 0.37) * 41.7) % view.vw);
    if (night && moonX !== null) x = moonX + Math.sin(ph + Math.floor(t * 0.6 + i * 0.37)) * (3 + depth * 14);
    const k = Math.sin(life * Math.PI);
    if (skin.particleAlpha) { ctx.globalAlpha = k * (night ? 0.9 : 0.75); ell(ctx, x, y, 0.8 + depth * 1.8, 0.18 + depth * 0.25, C.glint); ctx.globalAlpha = 1; }
    else if (k > 0.6) rect(ctx, x, y, 1 + depth * 2, 0.5, C.glint);
  }
}

/* ---------------------------------------------------------- bubbles */
function bubbleAnchor(who) {
  if (who === 'forest') { const f = W.props.forest; return { x: f.x, y: f.y - 4 * PROP_SCALE, d: 1 }; }
  const r = W.wilson.rig; return { x: r.head.x, y: r.head.y - 4 * WILSON_SCALE, d: r.front ? 1 : r.d };
}
const GRAWLIX = '#@$%&!*?';
/* ------------------------------------------------------ thought cloud */
// A comic-book thought cloud: puffy lobes with an outline, a shaded underside, white highlights,
// and a trail of shrinking puffs down to his head. It pops in puff by puff and bobs gently.
// b.box (its world centre, size and pop-in scale) is kept up to date, so an episode can make the
// cloud do things: b.free = { x, y } lets it drift loose from his head, b.rain > 0 makes it rain.
const CLOUD_LOBES = [[-7.2, 1.2, 3.6], [-4.6, -2.4, 4.2], [-0.6, -3.9, 4.8], [3.8, -2.8, 4.3], [7.2, 0.6, 3.7],
  [4.8, 3.2, 3.5], [0.6, 3.9, 3.8], [-3.8, 3.4, 3.6]];
const CLOUD_COL = {
  day: { fill: '#c9e6f6', shade: '#98c1dc', line: '#4b6ea8', hi: '#ffffff' },
  night: { fill: '#9fb8d8', shade: '#7290b8', line: '#2a3f6c', hi: '#e6eeff' }
};
function cloudPath(c, sx, sy, grow) {
  c.beginPath();
  for (const [x, y, r] of CLOUD_LOBES) { c.moveTo(x * sx + (r + grow) * sx, y * sy); c.ellipse(x * sx, y * sy, (r + grow) * sx, (r + grow) * sy, 0, 0, TAU); }
}
// Where the cloud sits when it is not loose: up and to the side of his head.
function thoughtHome(who) { const a = bubbleAnchor(who), K = 1.45; return { x: a.x + a.d * 13 * K, y: a.y - 17 * K }; }
// b.size grows the cloud (1 = normal), b.storm (0..1) turns it into a dark rain cloud.
const STORM_COL = { fill: '#69717f', shade: '#4a515e', line: '#1e222b', hi: '#9aa2b2' };
function drawThought(ctx, C, b, a, t) {
  const K = 1.45, d = a.d, base = CLOUD_COL[W.time] || CLOUD_COL.day, st = clamp(b.storm || 0, 0, 1);
  const col = st > 0 ? Object.fromEntries(Object.keys(base).map(n => [n, mixHex(base[n], STORM_COL[n], st)])) : base;
  const pop = i => ease(clamp((b.t - i * 0.09) / 0.14, 0, 1)) * (1 + 0.12 * Math.sin(clamp((b.t - i * 0.09) / 0.3, 0, 1) * Math.PI));
  const bob = Math.sin(t * 1.6) * 0.5;
  const home = { x: a.x + d * 13 * K, y: a.y - 17 * K + bob };
  const at = b.free ? { x: b.free.x, y: b.free.y + bob } : home;
  const k = pop(3) * (b.size || 1);
  b.box = { x: at.x, y: at.y, w: 22 * K * k, h: 15 * K * k, k };
  const lw = 0.45 / K;
  // the trail of puffs from his head up to the cloud
  if (!b.free) for (let i = 0; i < 3; i++) {
    const f = (i + 1) / 4, pk = pop(i);
    if (pk <= 0) continue;
    const px = lerp(a.x + d * 3 * K, at.x - d * 4 * K, f), py = lerp(a.y - 1 * K, at.y + 8 * K, f) - Math.sin(f * Math.PI) * 1.5 * K;
    const r = (0.7 + i * 0.55) * K * pk;
    ctx.save(); ctx.translate(px, py);
    ell(ctx, 0, 0, r * 1.3 + lw * K * 1.6, r + lw * K * 1.6, col.line);
    ell(ctx, 0, 0, r * 1.3, r, col.fill);
    ell(ctx, -r * 0.3, -r * 0.35, r * 0.55, r * 0.25, col.hi);
    ctx.restore();
  }
  if (k <= 0) return;
  ctx.save(); ctx.translate(at.x, at.y); ctx.scale(K * k, K * k);
  const sx = 1.15, sy = 0.95;
  ctx.fillStyle = col.line; cloudPath(ctx, sx, sy, 0.55); ctx.fill();
  ctx.fillStyle = col.fill; cloudPath(ctx, sx, sy, 0); ctx.fill();
  // shaded underside and white highlights, kept inside the cloud
  ctx.save(); cloudPath(ctx, sx, sy, 0); ctx.clip();
  ctx.fillStyle = col.shade;
  ctx.beginPath(); for (const [x, y, r] of CLOUD_LOBES) if (y > 0) { ctx.moveTo(x * sx + r * sx, y * sy + 1.3); ctx.ellipse(x * sx, y * sy + 1.3, r * sx, r * sy, 0, 0, TAU); }
  ctx.rect(-12, 4.2, 24, 6); ctx.fill();
  ctx.fillStyle = col.fill;
  ctx.beginPath(); ctx.ellipse(0, -0.6, 8.6 * sx, 3.7 * sy, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = col.hi; ctx.lineCap = 'round';
  for (const [x, y, r] of CLOUD_LOBES) if (y < 1.5) {
    ctx.lineWidth = 0.45; ctx.beginPath(); ctx.ellipse(x * sx, y * sy, (r - 0.9) * sx, (r - 0.9) * sy, 0, Math.PI * 1.08, Math.PI * 1.45); ctx.stroke();
  }
  ctx.restore();
  ctx.restore();
  // Rain, for episodes that make the thought come true.
  // A little drizzle (rain up to 1) or, above 1, a cloudburst: heavy streaks pouring out of a small cloud.
  for (let n = b.rain * (b.size || 1); n > 0; n--) if (n >= 1 || Math.random() < n) {
    const x = at.x + (Math.random() - 0.5) * 16 * K * k, y = at.y + 5 * K * k;
    if (b.rain > 1) W.parts.push({ k: 'burst', x, y, vx: -3, vy: 110, g: 160, life: 2, max: 2, floor: GROUND - 2 + Math.random() * 16 });
    else fx('rain', { x, y });
  }
}
function drawBubbles(ctx, C, t, skin) {
  const K = 1.45;
  for (const who in W.bubbles) {
    const b = W.bubbles[who]; if (!b || b.kind === 'zzz') continue;
    const a = bubbleAnchor(who), d = a.d;
    const bx = a.x + d * 8 * K, by = a.y - 11 * K, k = ease(clamp(b.t / 0.15, 0, 1));
    ctx.save(); ctx.translate(bx, by); ctx.scale(k * K, k * K);
    if (b.kind === 'thought') {
      ctx.restore();
      drawThought(ctx, C, b, a, t);
      ctx.save(); ctx.translate(b.box.x, b.box.y); ctx.scale(K * b.box.k, K * b.box.k);
      if ((b.storm || 0) > 0.3) { /* a storm cloud has no picture in it */ }
      else if (b.icon === 'coconut') { ctx.save(); ctx.scale(1.8 / PROP_SCALE, 1.8 / PROP_SCALE); drawCoconut(ctx, C, 0, 0, 0.3, 'coconut'); ctx.restore(); }
      else if (b.icon === 'rain') {
        // a little rain cloud watering a palm
        for (let i = 0; i < 4; i++) { const f = (t * 1.4 + i / 4) % 1; line(ctx, -2.4 + i * 1.6, -0.6 + f * 3.4, -2.6 + i * 1.6, 0.4 + f * 3.4, 0.45, '#3f8fd8'); }
        ell(ctx, -1.2, -2.6, 2.4, 1.3, '#8fa3b8'); ell(ctx, 1.3, -2.9, 2.2, 1.4, '#8fa3b8'); ell(ctx, 0.2, -2.2, 3.2, 1.1, '#a9bccf');
        line(ctx, 3.6, 4.2, 3.9, 1.2, 0.5, '#7a5428'); ell(ctx, 3.9, 1.1, 1.5, 0.5, '#4f9a3c', -0.3); ell(ctx, 4.1, 1.2, 1.4, 0.45, '#4f9a3c', 0.5);
      }
      else if (b.icon === 'heart') {
        const p = 1 + 0.08 * Math.sin(t * 6);
        ctx.save(); ctx.scale(p, p);
        shape(ctx, C.paint, c => { c.moveTo(0, 3.2); c.bezierCurveTo(-4.6, 0, -3.4, -4, 0, -1.8); c.bezierCurveTo(3.4, -4, 4.6, 0, 0, 3.2); });
        ell(ctx, -1.5, -1.6, 0.8, 0.5, 'rgba(255,255,255,0.5)', -0.5);
        ctx.restore();
      }
      else if (b.icon === 'brokenheart') {
        // the heart, cracked down the middle, its halves drifting apart
        const gap = 0.4 + 0.3 * Math.min(1, b.t / 1.2);
        for (const side of [-1, 1]) {
          ctx.save(); ctx.translate(side * gap, 0.3 * (side + 1)); ctx.rotate(side * 0.12 * Math.min(1, b.t / 1.2));
          shape(ctx, '#9c2a14', c => {
            c.moveTo(0, -1.8);
            if (side < 0) { c.bezierCurveTo(-3.4, -4, -4.6, 0, 0, 3.2); c.lineTo(-0.5, 1.6); c.lineTo(0.5, 0.4); c.lineTo(-0.6, -0.6); }
            else { c.bezierCurveTo(3.4, -4, 4.6, 0, 0, 3.2); c.lineTo(-0.5, 1.6); c.lineTo(0.5, 0.4); c.lineTo(-0.6, -0.6); }
            c.closePath();
          });
          ctx.restore();
        }
      }
      else if (b.icon === 'x') { line(ctx, -2.5, -2.5, 2.5, 2.5, 1.4, C.grawlix); line(ctx, -2.5, 2.5, 2.5, -2.5, 1.4, C.grawlix); }
      else text(ctx, b.icon || '?', 0, 0.5, 8, C.ink, skin.font);
    } else {
      // speech bubble: grawlix or text
      shape(ctx, C.ink, c => { c.moveTo(-d * 4, 3.5); c.lineTo(-d * 8, 9); c.lineTo(-d * 1, 3.5); });
      ell(ctx, 0, 0, 11.5, 5.8, C.ink); ell(ctx, 0, 0, 10.8, 5.1, C.bubble);
      shape(ctx, C.bubble, c => { c.moveTo(-d * 3.6, 3.2); c.lineTo(-d * 7, 7.6); c.lineTo(-d * 1.6, 3.2); });
      let txt = b.text || '...';
      if (b.kind === 'grawlix') { const n = Math.floor(b.t * 5); txt = ''; for (let i = 0; i < 4; i++) txt += GRAWLIX[(n * 3 + i * 5) % GRAWLIX.length]; }
      text(ctx, txt, 0, 0.4, 6.5, b.kind === 'grawlix' ? C.grawlix : C.ink, skin.font);
    }
    ctx.restore();
  }
}

/* ---------------------------------------------------------- particles */
function fx(kind, at) {
  const P = W.parts;
  if (kind === 'bonk') {
    P.push({ k: 'flash', x: at.x, y: at.y - 3, life: 0.2, max: 0.2 });
    for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.45; P.push({ k: 'star', x: at.x, y: at.y - 3, vx: Math.cos(a) * 55, vy: Math.sin(a) * 55, g: 80, life: 0.55, max: 0.55 }); }
  } else if (kind === 'dust') {
    for (let i = 0; i < 7; i++) P.push({ k: 'dust', x: at.x + (rnd() - 0.5) * 12, y: at.y, vx: (rnd() - 0.5) * 40, vy: -14 - rnd() * 24, g: 50, life: 0.6, max: 0.6 });
  } else if (kind === 'feathers') {
    for (let i = 0; i < 4; i++) P.push({ k: 'feather', x: at.x, y: at.y, vx: (rnd() - 0.5) * 18, vy: -8 - rnd() * 8, g: 10, life: 2.2, max: 2.2, ph: rnd() * 6 });
  } else if (kind === 'sand') {
    P.push({ k: 'sand', x: at.x, y: at.y, vx: at.vx * 1.3, vy: -48 - rnd() * 26, g: G, life: 0.8, max: 0.8 });
  } else if (kind === 'z') {
    P.push({ k: 'z', x: at.x, y: at.y, vx: -4.5, vy: -8, g: 0, life: 2.4, max: 2.4 });
  } else if (kind === 'rain') {
    P.push({ k: 'rain', x: at.x, y: at.y, vx: 0, vy: 60, g: 120, life: 1.2, max: 1.2 });
  } else if (kind === 'tear') {
    P.push({ k: 'tear', x: at.x, y: at.y, vx: at.vx || 0, vy: -14, g: 140, life: 0.8, max: 0.8 });
  } else if (kind === 'splash') {
    for (let i = 0; i < 4; i++) P.push({ k: 'spray', x: at.x + (rnd() - 0.5) * 4, y: at.y, vx: (rnd() - 0.6) * 30, vy: -30 - rnd() * 30, g: 160, life: 0.6, max: 0.6 });
  } else if (kind === 'pop') {
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; P.push({ k: 'puff', x: at.x + Math.cos(a) * 6, y: at.y + Math.sin(a) * 4, vx: Math.cos(a) * 26, vy: Math.sin(a) * 18, g: 0, life: 0.5, max: 0.5 }); }
    P.push({ k: 'flash', x: at.x, y: at.y, life: 0.2, max: 0.2 });
  } else if (kind === 'smoke') {
    P.push({ k: 'smoke', x: at.x, y: at.y, vx: 1.5, vy: -7, g: 0, life: 2.2, max: 2.2 });
  } else if (kind === 'sparkle') {
    P.push({ k: 'sparkle', x: at.x, y: at.y, vx: 0, vy: 0, g: 0, life: 0.7, max: 0.7 });
  }
}
function updateParts(dt) {
  const P = W.parts;
  for (let i = P.length - 1; i >= 0; i--) {
    const p = P[i]; p.life -= dt;
    if (p.life <= 0 || ((p.k === 'sand' || p.k === 'rain') && p.y > GROUND) || ((p.k === 'pour' || p.k === 'burst') && p.y > p.floor)) { P.splice(i, 1); continue; }
    if (p.vx !== undefined) { p.vy += (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
    if (p.k === 'feather') p.x += Math.sin(W.t * 4 + p.ph) * 0.3;
  }
}
function drawParts(ctx, C, skin) {
  const K = PROP_SCALE;
  for (const p of W.parts) {
    const k = p.life / p.max;
    if (skin.particleAlpha) ctx.globalAlpha = clamp(k * 1.6, 0, 1);
    if (p.k === 'flash') star(ctx, p.x, p.y, 7 * K * (1.4 - k), C.bubble);
    else if (p.k === 'star') inked(ctx, () => star(ctx, p.x, p.y, 2.2 * K * (0.4 + k), C.star));
    else if (p.k === 'dust' || p.k === 'sand') ell(ctx, p.x, p.y, 1.1 * K, 0.9 * K, C.sandDark);
    else if (p.k === 'feather') line(ctx, p.x - 1.2 * K, p.y, p.x + 1.2 * K, p.y - 0.6 * K, 0.8 * K, C.gull);
    else if (p.k === 'rain') line(ctx, p.x, p.y - 1.6, p.x, p.y, 0.35, '#7fb6e8');
    else if (p.k === 'pour') line(ctx, p.x + 0.7, p.y - 3.6, p.x, p.y, 0.3, W.time === 'night' ? '#9fb2d6' : '#c9ddf0');
    else if (p.k === 'burst') line(ctx, p.x + 0.3, p.y - 4.5, p.x, p.y, 0.5, W.time === 'night' ? '#8fb0e0' : '#9ccaf2');
    else if (p.k === 'tear') ell(ctx, p.x, p.y, 0.55, 0.75, '#7fc4f5');
    else if (p.k === 'spray') ell(ctx, p.x, p.y, 0.7, 0.7, C.foam);
    else if (p.k === 'smoke') { ctx.globalAlpha = 0.35 * k; ell(ctx, p.x, p.y, 1 + (1 - k) * 2.5, 0.8 + (1 - k) * 2, '#d9d9d9'); ctx.globalAlpha = 1; }
    else if (p.k === 'puff') ell(ctx, p.x, p.y, 2.2 * (1.3 - k), 1.8 * (1.3 - k), C.bubble);
    else if (p.k === 'sparkle') star(ctx, p.x, p.y, 1.6 * Math.sin(k * Math.PI), C.glint);
    else if (p.k === 'z') text(ctx, 'z', p.x, p.y, (4 + (1 - k) * 4) * K, W.time === 'night' ? C.bubble : C.ink, skin.font);
    ctx.globalAlpha = 1;
  }
}
