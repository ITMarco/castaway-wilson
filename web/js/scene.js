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
function drawForest(ctx, C) {
  const f = W.props.forest;
  inked(ctx, () => scaled(ctx, f.x, f.y, () => {
    ell(ctx, 0, 0, 3.4, 3.4, C.ball);
    if (INK) return;
    curve(ctx, 0.45, C.ballSeam, c => c.arc(-3.2, -1, 3.4, -0.9, 0.9));
    curve(ctx, 0.45, C.ballSeam, c => c.arc(2.5, 3.6, 3.6, 3.6, 5.0));
    // Forest's doodled face: two dots and a hopeful line.
    ell(ctx, -1.1, -0.6, 0.45, 0.55, C.ink); ell(ctx, 1.1, -0.6, 0.45, 0.55, C.ink);
    line(ctx, -0.9, 1.3, 0.9, 1.3, 0.45, C.ink);
    ell(ctx, -1.4, -1.9, 1.1, 0.6, 'rgba(255,255,255,0.8)');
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
  }));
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
function drawBubbles(ctx, C, t, skin) {
  const K = 1.45;
  for (const who in W.bubbles) {
    const b = W.bubbles[who]; if (!b || b.kind === 'zzz') continue;
    const a = bubbleAnchor(who), d = a.d;
    const bx = a.x + d * 8 * K, by = a.y - 11 * K, k = ease(clamp(b.t / 0.15, 0, 1));
    ctx.save(); ctx.translate(bx, by); ctx.scale(k * K, k * K);
    if (b.kind === 'thought') {
      ell(ctx, -d * 6.5, 8.5, 1.1, 1.1, C.ink); ell(ctx, -d * 6.5, 8.5, 0.7, 0.7, C.bubble);
      ell(ctx, -d * 4, 5.5, 1.7, 1.6, C.ink); ell(ctx, -d * 4, 5.5, 1.2, 1.1, C.bubble);
      ell(ctx, 0, 0, 10.5, 7.2, C.ink); ell(ctx, 0, 0, 9.8, 6.5, C.bubble);
      if (b.icon === 'coconut') { ctx.save(); ctx.scale(1 / PROP_SCALE, 1 / PROP_SCALE); drawCoconut(ctx, C, 0, 0, 0.3, 'coconut'); ctx.restore(); }
      else if (b.icon === 'x') { line(ctx, -2.5, -2.5, 2.5, 2.5, 1.4, C.tie); line(ctx, -2.5, 2.5, 2.5, -2.5, 1.4, C.tie); }
      else text(ctx, b.icon || '?', 0, 0.5, 8, C.ink, skin.font);
    } else {
      // speech bubble: grawlix or text
      shape(ctx, C.ink, c => { c.moveTo(-d * 4, 3.5); c.lineTo(-d * 8, 9); c.lineTo(-d * 1, 3.5); });
      ell(ctx, 0, 0, 11.5, 5.8, C.ink); ell(ctx, 0, 0, 10.8, 5.1, C.bubble);
      shape(ctx, C.bubble, c => { c.moveTo(-d * 3.6, 3.2); c.lineTo(-d * 7, 7.6); c.lineTo(-d * 1.6, 3.2); });
      let txt = b.text || '...';
      if (b.kind === 'grawlix') { const n = Math.floor(b.t * 5); txt = ''; for (let i = 0; i < 4; i++) txt += GRAWLIX[(n * 3 + i * 5) % GRAWLIX.length]; }
      text(ctx, txt, 0, 0.4, 6.5, b.kind === 'grawlix' ? C.tie : C.ink, skin.font);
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
  } else if (kind === 'sparkle') {
    P.push({ k: 'sparkle', x: at.x, y: at.y, vx: 0, vy: 0, g: 0, life: 0.7, max: 0.7 });
  }
}
function updateParts(dt) {
  const P = W.parts;
  for (let i = P.length - 1; i >= 0; i--) {
    const p = P[i]; p.life -= dt;
    if (p.life <= 0 || (p.k === 'sand' && p.y > GROUND)) { P.splice(i, 1); continue; }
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
    else if (p.k === 'sparkle') star(ctx, p.x, p.y, 1.6 * Math.sin(k * Math.PI), C.glint);
    else if (p.k === 'z') text(ctx, 'z', p.x, p.y, (4 + (1 - k) * 4) * K, W.time === 'night' ? C.bubble : C.ink, skin.font);
    ctx.globalAlpha = 1;
  }
}
