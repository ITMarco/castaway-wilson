'use strict';
/* Castaway Wilson - scene: island, palm, props, animals, bubbles, particles */
/* ------------------------------------------------- draw: scene and props */
function drawFarStuff(ctx, C, v, t) {
  const fx = v.left + v.vw * 0.17;
  ell(ctx, fx, HORIZON + 0.5, 15, 2.6, C.farLand);
  line(ctx, fx + 3, HORIZON - 1, fx + 4, HORIZON - 7, 0.9, C.farLand);
  ell(ctx, fx + 4, HORIZON - 7.5, 3, 1, C.farLand);
  // A ship that never notices Wilson.
  const sx = W.ship.x;
  if (sx > v.left - 30 && sx < v.right + 30) {
    rect(ctx, sx - 7, HORIZON - 2.5, 14, 2.5, C.ship);
    rect(ctx, sx - 3, HORIZON - 4.5, 6, 2, C.ship);
    rect(ctx, sx + 1, HORIZON - 6.5, 1.6, 2, C.tie);
  }
}
function drawIsland(ctx, C, t, skin) {
  const pulse = skin.lowRes ? Math.floor(t * 1.5) % 2 : (Math.sin(t * 1.6) + 1) / 2;
  ctx.globalAlpha = skin.particleAlpha ? 0.75 : 1;
  ell(ctx, 160, 137.5, 83 + pulse * 1.5, 17 + pulse * 0.6, C.foam);
  ctx.globalAlpha = 1;
  ell(ctx, 160, 137, 80, 15, C.sandWet);
  ell(ctx, 160, 135.5, 76, 13, C.sandDark);
  ell(ctx, 160, 134.5, 73, 11.5, C.sand);
  if (!skin.lowRes) {
    const g = ctx.createRadialGradient(185, 128, 2, 185, 128, 60);
    g.addColorStop(0, 'rgba(255,250,225,0.45)'); g.addColorStop(1, 'rgba(255,250,225,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(160, 134.5, 73, 11.5, 0, 0, TAU); ctx.fill();
  }
  // anvil rock
  ell(ctx, W.anvil.x, W.anvil.y + 0.5, 7, 3.2, C.rockDark);
  ell(ctx, W.anvil.x, W.anvil.y - 0.4, 6.4, 2.4, C.rock);
  // hole
  const h = W.props.hole;
  if (h.state !== 'hidden' && h.size > 0) {
    ell(ctx, h.x - 6, h.y - 0.6, 4 * h.size, 1.8 * h.size, C.sandDark);
    ell(ctx, h.x, h.y, 5 * h.size, 1.9 * h.size, C.hole);
  }
}
function qb(a, c, b, t) { const u = 1 - t; return { x: u * u * a.x + 2 * u * t * c.x + t * t * b.x, y: u * u * a.y + 2 * u * t * c.y + t * t * b.y }; }
const FRONDS = [[-27, 6], [-19, -5], [-7, -11], [9, -10], [21, -3], [28, 7], [-13, 11], [13, 12]];
function drawPalm(ctx, C, t) {
  const b = PALM_BASE, top = palmTop(), c = { x: 193 + W.palm.sway * 2, y: 96 };
  const N = 14;
  for (let i = 0; i < N; i++) {
    const p0 = qb(b, c, top, i / N), p1 = qb(b, c, top, (i + 1) / N);
    line(ctx, p0.x, p0.y, p1.x, p1.y, lerp(5.5, 3.2, i / N), i % 2 ? C.trunk : C.trunkDark);
  }
  FRONDS.forEach(([dx, dy], i) => {
    const flut = Math.sin(t * 1.7 + i) * 0.8 + W.palm.amt * Math.sin(t * 30 + i) * 2.2;
    const tip = { x: top.x + dx + W.palm.sway * 3, y: top.y + dy + 6 + flut };
    const mid = { x: top.x + dx * 0.5, y: top.y + Math.min(dy, 0) - 7 };
    let prev = top;
    for (let k = 1; k <= 8; k++) {
      const q = qb(top, mid, tip, k / 8);
      line(ctx, prev.x, prev.y, q.x, q.y, 3.2 - k * 0.22, C.leaf);
      if (k > 1) line(ctx, q.x, q.y, q.x + Math.sign(dx || 1) * 1.2, q.y + 3.2, 1.1, C.leafDark);
      prev = q;
    }
  });
  ell(ctx, top.x - 2.2, top.y + 3, 2.4, 2.4, C.coconut);
  ell(ctx, top.x + 2.4, top.y + 3.4, 2.4, 2.4, C.coconutDark);
  if (W.props.coconut.state === 'palm') drawCoconut(ctx, C, top.x + 0.3, top.y + 5.5, 0, 'coconut');
}
function drawCoconut(ctx, C, x, y, rot, kind) {
  if (kind === 'shell') {
    ctx.fillStyle = C.coconut; ctx.beginPath(); ctx.arc(x, y - 0.6, 2.6, 0, Math.PI); ctx.fill();
    ell(ctx, x, y - 0.6, 2.6, 0.8, C.flesh);
    return;
  }
  ell(ctx, x, y, 2.6, 2.6, C.coconut);
  for (let i = 0; i < 3; i++) { const a = rot + i * TAU / 3; ell(ctx, x + Math.cos(a) * 1.1, y + Math.sin(a) * 1.1 - 0.3, 0.45, 0.45, C.coconutDark); }
}
function drawForest(ctx, C, t) {
  const f = W.props.forest, x = f.x, y = f.y;
  ell(ctx, x, y, 3.4, 3.4, C.ball);
  ctx.strokeStyle = C.ballSeam; ctx.lineWidth = 0.45;
  ctx.beginPath(); ctx.arc(x - 3.2, y - 1, 3.4, -0.9, 0.9); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + 2.5, y + 3.6, 3.6, 3.6, 5.0); ctx.stroke();
  // Forest's doodled face: two dots and a hopeful line.
  ell(ctx, x - 1.1, y - 0.6, 0.45, 0.55, C.ink); ell(ctx, x + 1.1, y - 0.6, 0.45, 0.55, C.ink);
  line(ctx, x - 0.9, y + 1.3, x + 0.9, y + 1.3, 0.45, C.ink);
}
function drawGull(ctx, C, a) {
  const s = a.dir, x = a.x, y = a.y, w = Math.sin(a.phase) * 4;
  ell(ctx, x, y, 4.2, 1.8, C.gull);
  ell(ctx, x + s * 3.6, y - 1.2, 1.7, 1.5, C.gull);
  line(ctx, x + s * 5, y - 1, x + s * 6.8, y - 0.6, 0.9, C.beak);
  ell(ctx, x + s * 4.1, y - 1.6, 0.35, 0.35, C.ink);
  line(ctx, x - s * 3.8, y, x - s * 6, y + 0.8, 1.4, C.gullDark);
  line(ctx, x - s * 0.5, y - 1, x - s * 3, y - 1 - w, 1.6, C.gull);
  line(ctx, x - s * 3, y - 1 - w, x - s * 7, y - 2 - w * 1.4, 1.3, C.gullDark);
}
function drawCrab(ctx, C, a, t) {
  const x = a.x, y = a.y, snap = a.snap > 0 ? Math.abs(Math.sin(t * 30)) : 0;
  for (let i = -1; i <= 1; i += 2) for (let k = 0; k < 3; k++) {
    const kx = x + i * (1.5 + k * 1.1), lg = Math.sin(a.phase + k + (i > 0 ? 1 : 0)) * 0.8;
    line(ctx, kx, y, kx + i * 1.6, y + 2 + lg, 0.6, C.crabDark);
  }
  ell(ctx, x, y, 3.8, 2.2, C.crab);
  line(ctx, x - 1.2, y - 1.8, x - 1.4, y - 3.6, 0.5, C.crabDark); line(ctx, x + 1.2, y - 1.8, x + 1.4, y - 3.6, 0.5, C.crabDark);
  ell(ctx, x - 1.4, y - 3.8, 0.55, 0.55, C.ink); ell(ctx, x + 1.4, y - 3.8, 0.55, 0.55, C.ink);
  for (let i = -1; i <= 1; i += 2) {
    line(ctx, x + i * 3.2, y - 0.6, x + i * 4.8, y - 2.8, 0.8, C.crab);
    ell(ctx, x + i * 5.2, y - 3.4 - snap * 0.6, 1.4, 1.1, C.crab);
  }
}

/* ---------------------------------------------------------- bubbles */
function bubbleAnchor(who) {
  if (who === 'forest') { const f = W.props.forest; return { x: f.x, y: f.y - 4, d: 1 }; }
  const r = W.wilson.rig; return { x: r.head.x, y: r.head.y - 4, d: r.front ? 1 : r.d };
}
const GRAWLIX = '#@$%&!*?';
function drawBubbles(ctx, C, t) {
  for (const who in W.bubbles) {
    const b = W.bubbles[who]; if (!b || b.kind === 'zzz') continue;
    const a = bubbleAnchor(who), d = a.d;
    const bx = a.x + d * 8, by = a.y - 11, k = ease(clamp(b.t / 0.15, 0, 1));
    ctx.save(); ctx.translate(bx, by); ctx.scale(k, k);
    if (b.kind === 'thought') {
      ell(ctx, -d * 6.5, 8.5, 1.1, 1.1, C.ink); ell(ctx, -d * 6.5, 8.5, 0.7, 0.7, C.bubble);
      ell(ctx, -d * 4, 5.5, 1.7, 1.6, C.ink); ell(ctx, -d * 4, 5.5, 1.2, 1.1, C.bubble);
      ell(ctx, 0, 0, 10.5, 7.2, C.ink); ell(ctx, 0, 0, 9.8, 6.5, C.bubble);
      if (b.icon === 'coconut') drawCoconut(ctx, C, 0, 0, 0.5, 'coconut');
      else if (b.icon === 'x') { line(ctx, -2.5, -2.5, 2.5, 2.5, 1.4, C.tie); line(ctx, -2.5, 2.5, 2.5, -2.5, 1.4, C.tie); }
      else { ctx.fillStyle = C.ink; ctx.font = 'bold 8px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(b.icon || '?', 0, 0.5); }
    } else {
      // speech bubble: grawlix or text
      ctx.fillStyle = C.ink; ctx.beginPath(); ctx.moveTo(-d * 4, 3.5); ctx.lineTo(-d * 8, 9); ctx.lineTo(-d * 1, 3.5); ctx.fill();
      ell(ctx, 0, 0, 11.5, 5.8, C.ink); ell(ctx, 0, 0, 10.8, 5.1, C.bubble);
      ctx.fillStyle = C.bubble; ctx.beginPath(); ctx.moveTo(-d * 3.6, 3.2); ctx.lineTo(-d * 7, 7.6); ctx.lineTo(-d * 1.6, 3.2); ctx.fill();
      let txt = b.text || '...';
      if (b.kind === 'grawlix') { const n = Math.floor(b.t * 5); txt = ''; for (let i = 0; i < 4; i++) txt += GRAWLIX[(n * 3 + i * 5) % GRAWLIX.length]; }
      ctx.fillStyle = b.kind === 'grawlix' ? C.tie : C.ink; ctx.font = 'bold 6.5px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(txt, 0, 0.4);
    }
    ctx.restore();
  }
}

/* ---------------------------------------------------------- particles */
function fx(kind, at) {
  const P = W.parts;
  if (kind === 'bonk') {
    P.push({ k: 'flash', x: at.x, y: at.y - 3, life: 0.2, max: 0.2 });
    for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.45; P.push({ k: 'star', x: at.x, y: at.y - 3, vx: Math.cos(a) * 40, vy: Math.sin(a) * 40, g: 60, life: 0.55, max: 0.55 }); }
  } else if (kind === 'dust') {
    for (let i = 0; i < 7; i++) P.push({ k: 'dust', x: at.x + (rnd() - 0.5) * 8, y: at.y, vx: (rnd() - 0.5) * 30, vy: -10 - rnd() * 18, g: 40, life: 0.6, max: 0.6 });
  } else if (kind === 'feathers') {
    for (let i = 0; i < 4; i++) P.push({ k: 'feather', x: at.x, y: at.y, vx: (rnd() - 0.5) * 14, vy: -6 - rnd() * 6, g: 8, life: 2.2, max: 2.2, ph: rnd() * 6 });
  } else if (kind === 'sand') {
    P.push({ k: 'sand', x: at.x, y: at.y, vx: at.vx, vy: -38 - rnd() * 20, g: G, life: 0.8, max: 0.8 });
  } else if (kind === 'z') {
    P.push({ k: 'z', x: at.x, y: at.y, vx: -3.5, vy: -6, g: 0, life: 2.4, max: 2.4 });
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
  for (const p of W.parts) {
    const k = p.life / p.max;
    if (skin.particleAlpha) ctx.globalAlpha = clamp(k * 1.6, 0, 1);
    if (p.k === 'flash') star(ctx, p.x, p.y, 7 * (1.4 - k), C.bubble);
    else if (p.k === 'star') star(ctx, p.x, p.y, 2.2 * (0.4 + k), C.star);
    else if (p.k === 'dust' || p.k === 'sand') ell(ctx, p.x, p.y, 1.1, 0.9, C.sandDark);
    else if (p.k === 'feather') line(ctx, p.x - 1.2, p.y, p.x + 1.2, p.y - 0.6, 0.8, C.gull);
    else if (p.k === 'sparkle') star(ctx, p.x, p.y, 1.6 * Math.sin(k * Math.PI), C.foam);
    else if (p.k === 'z') {
      const s = 4 + (1 - k) * 4;
      ctx.fillStyle = C.ink; ctx.font = `bold ${s.toFixed(1)}px monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('z', p.x, p.y);
    }
    ctx.globalAlpha = 1;
  }
}

