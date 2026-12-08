'use strict';
/* Castaway Wilson - island: weather, a flooded island, and the props that come with them */

/* ---------------------------------------------------------- the shrinking island */
// island_damage eats the island from the left (open sea) towards the palm. The sand that is
// gone is painted over with sea copied from the same rows of the painting, further out.
const SHORE = { cy: 134.3, ry: 14.6, surfRx: 96, surfRy: 24.5, right: 233 };
// World x of the left edge of the sand at this much damage (0..100).
function shoreX(damage) { return ISLAND.x - ISLAND.rx + clamp(damage, 0, 100) / 100 * 110; }
// Scripts are written for the whole island. On a smaller one, x positions between the old left
// edge and the palm are squeezed onto the sand that is left, so every episode still fits.
function islandX(x) {
  const d = W.island.damage;
  if (!(d > 0) || typeof x !== 'number') return x;
  const L = ISLAND.x - ISLAND.rx, P = PALM_BASE.x - 6, edge = Math.min(shoreX(d) + 7, P - 4);
  if (x < L - 12 || x >= P) return x;  // out at sea, or right of the palm: unchanged
  return edge + clamp((x - L) / (P - L), 0, 1) * (P - edge);
}

// A band of open sea from the painting (the columns left of the island, rows around it),
// laid side by side with a mirrored copy so it repeats without a seam. Made once per scene.
const seaBands = {};
function seaBand() {
  const a = art(), key = W.time;
  if (seaBands[key] !== undefined) return seaBands[key];
  const im = a.backdropImg;
  if (!im.complete || !im.naturalWidth) return null;
  const top = Math.round(a.island.cy - 26 * a.k), h = Math.round(52 * a.k);
  // The sea just left of the island matches best; at night, keep clear of the moon's path on the water.
  const right = a.island.cx - a.island.rx - 30, left = Math.max(0, a.moonX ? a.moonX + 80 : right - 480);
  const x = Math.min(left, right - 100), w = Math.round(right - x);
  const c = document.createElement('canvas'); c.width = w * 2; c.height = h;
  const g = c.getContext('2d');
  g.drawImage(im, x, top, w, h, 0, 0, w, h);
  g.save(); g.translate(w * 2, 0); g.scale(-1, 1); g.drawImage(im, x, top, w, h, 0, 0, w, h); g.restore();
  return (seaBands[key] = { canvas: c, top, h, pattern: null });
}
function drawFlood(ctx, t) {
  const d = W.island.damage;
  if (!(d > 0.05)) return;
  const band = seaBand(); if (!band) return;
  const a = art(), k = a.k;
  const xs = shoreX(d), cx1 = (xs + SHORE.right) / 2, rx1 = (SHORE.right - xs) / 2;
  const y0 = ISLAND.y - a.island.cy / k;
  if (!band.pattern) band.pattern = ctx.createPattern(band.canvas, 'repeat-x');
  // The band sits on its own rows; it just slides sideways.
  band.pattern.setTransform(new DOMMatrix().translateSelf(ISLAND.x - 120, y0 + band.top / k).scaleSelf(1 / k, 1 / k));
  // Soft outer edge: the sea is laid on in a few passes, each a little smaller and more solid.
  for (const [grow, alpha] of [[1, 0.15], [0.96, 0.25], [0.92, 0.35], [0.88, 0.55], [0.84, 1]]) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(ISLAND.x - 2, SHORE.cy, SHORE.surfRx * grow, SHORE.surfRy * grow, 0, 0, TAU);
    ctx.ellipse(cx1, SHORE.cy, rx1, SHORE.ry, 0, 0, TAU);
    ctx.clip('evenodd');
    ctx.beginPath(); ctx.rect(view.left, SHORE.cy - 30, cx1 - view.left, 60); ctx.clip();
    ctx.globalAlpha = alpha; ctx.fillStyle = band.pattern;
    ctx.fillRect(view.left, SHORE.cy - 30, cx1 - view.left, 60);
    ctx.restore();
  }
  // The new beach: wet sand along the edge, a turquoise shallow and a line of foam that laps.
  ctx.save();
  ctx.beginPath(); ctx.ellipse(cx1, SHORE.cy, rx1, SHORE.ry, 0, 0, TAU); ctx.clip();
  ctx.strokeStyle = W.time === 'night' ? 'rgba(40,40,60,0.35)' : 'rgba(150,100,40,0.35)'; ctx.lineWidth = 3.2;
  ctx.beginPath(); ctx.ellipse(cx1, SHORE.cy, rx1, SHORE.ry, 0, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
  ctx.restore();
  const foam = W.time === 'night' ? 'rgba(220,232,255,' : 'rgba(255,255,255,';
  for (let pass = 0; pass < 2; pass++) {
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const u = Math.PI * 0.5 + (i / 40) * Math.PI;
      const lap = 0.9 + 0.7 * Math.sin(t * 1.7 + pass * 2.1) + 0.35 * Math.sin(u * 9 + t * 3 + pass);
      const x = cx1 + Math.cos(u) * (rx1 + lap + pass * 1.6), y = SHORE.cy + Math.sin(u) * (SHORE.ry + lap * 0.25 + pass * 0.5);
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.strokeStyle = pass ? 'rgba(120,220,230,0.45)' : foam + '0.85)'; ctx.lineWidth = pass ? 1.4 : 0.7; ctx.stroke();
  }
}

/* ------------------------------------------------------------------ weather */
// A downpour: long slanted streaks over the whole view, falling to somewhere between the horizon
// and the bottom of the screen. Dark storms flash with lightning now and then.
function updateWeather(dt) {
  const w = W.weather;
  if (w.rain > 0) {
    let n = w.rain * 260 * dt;
    while (n > 0) {
      if (n >= 1 || Math.random() < n) {
        W.parts.push({ k: 'pour', x: view.left + Math.random() * (view.vw + 30), y: view.top - 6, vx: -26, vy: 150, g: 40, life: 2, max: 2,
          floor: lerp(HORIZON, view.bottom, Math.random()) });
      }
      n -= 1;
    }
  }
  w.flash = Math.max(0, w.flash - dt);
  if (w.dark > 0.6 && Math.random() < dt * 0.35) w.flash = 0.18;
}
function drawWeatherTint(ctx) {
  const w = W.weather, v = view;
  if (w.dark > 0) { ctx.fillStyle = `rgba(16,24,40,${w.dark * 0.5})`; ctx.fillRect(v.left, v.top, v.vw, v.vh); }
  if (w.glare > 0) {
    const g = ctx.createLinearGradient(v.left, v.top, v.left + v.vw * 0.6, v.top + v.vh);
    g.addColorStop(0, `rgba(255,236,170,${w.glare * 0.45})`); g.addColorStop(1, `rgba(255,190,90,${w.glare * 0.12})`);
    ctx.fillStyle = g; ctx.fillRect(v.left, v.top, v.vw, v.vh);
  }
  if (w.flash > 0) { ctx.fillStyle = `rgba(235,240,255,${Math.min(0.6, w.flash * 4)})`; ctx.fillRect(v.left, v.top, v.vw, v.vh); }
}

/* ------------------------------------------------------------------ props */
// A stick of driftwood: lying on the sand, or in Wilson's hand pointing up (at his thought cloud
// if he has one, for popping it).
function drawStick(ctx, C) {
  const p = W.props.stick;
  if (p.state === 'hidden') return;
  const L = 20, wood = W.time === 'night' ? '#7d6e5a' : '#c8a878';
  let x1, y1, x2, y2;
  if (p.state === 'held') {
    const h = W.wilson.rig.armR.e, b = W.bubbles.wilson && W.bubbles.wilson.box;
    let ang = -Math.PI / 2 + (W.wilson.dir || 1) * 0.5;
    if (b) ang = Math.atan2(b.y - h.y, b.x - h.x);
    x1 = h.x - Math.cos(ang) * 2.5; y1 = h.y - Math.sin(ang) * 2.5; x2 = h.x + Math.cos(ang) * (L - 2.5); y2 = h.y + Math.sin(ang) * (L - 2.5);
  } else { x1 = p.x - L / 2; y1 = p.y; x2 = p.x + L / 2; y2 = p.y - 0.6; }
  inked(ctx, () => { line(ctx, x1, y1, x2, y2, 1.2, wood); });
  if (!INK) line(ctx, x1 + (x2 - x1) * 0.55, y1 + (y2 - y1) * 0.55, x1 + (x2 - x1) * 0.55 + 1.6, y1 + (y2 - y1) * 0.55 - 1.4, 0.7, wood);
}
// A green sprout: a stem and two leaves that unfold as it grows (size 0..1).
function drawSprout(ctx, C) {
  const p = W.props.sprout;
  if (p.state === 'hidden' || p.size <= 0) return;
  const s = ease(clamp(p.size, 0, 1)), green = W.time === 'night' ? '#3f7a45' : '#5cb84a', dark = W.time === 'night' ? '#2a5530' : '#3b8a32';
  const sway = Math.sin(W.t * 2.2) * 0.4;
  inked(ctx, () => scaled(ctx, p.x, p.y, () => {
    line(ctx, 0, 0, sway * 0.5, -4 * s, 0.45, dark);
    if (s > 0.35) {
      const l = (s - 0.35) / 0.65;
      ell(ctx, sway * 0.5 - 1.3 * l, -4 * s - 0.4, 1.4 * l, 0.6 * l, green, -0.5);
      ell(ctx, sway * 0.5 + 1.3 * l, -4 * s - 0.6, 1.4 * l, 0.6 * l, green, 0.5);
    }
  }, 1.2));
}

/* ------------------------------------------------------------- everyday props */
// The fishing rod in Wilson's hand: up and forward from the hand, with a line to a float in the sea.
function drawRod(ctx, C) {
  const p = W.props.rod;
  if (p.state !== 'held') return;
  const h = W.wilson.rig.armR.e, d = W.wilson.rig.front ? 1 : W.wilson.rig.d || 1;
  const tip = { x: h.x + d * 15 * Math.cos(0.95), y: h.y - 15 * Math.sin(0.95) };
  inked(ctx, () => line(ctx, h.x - d * 1.5, h.y + 1.2, tip.x, tip.y, 0.55, '#6b4a2a'));
  if (INK) return;
  const night = W.time === 'night', lineCol = night ? 'rgba(220,230,255,0.55)' : 'rgba(255,255,255,0.75)';
  if (p.cast) {
    const bob = { x: p.cast.x, y: p.cast.y + Math.sin(W.t * 2.6) * 0.35 + p.bite * 2.2 };
    ctx.strokeStyle = lineCol; ctx.lineWidth = 0.18; ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + bob.x) / 2, Math.max(tip.y, bob.y) + 4 - p.bite * 4, bob.x, bob.y); ctx.stroke();
    if (p.bite < 0.8) { ell(ctx, bob.x, bob.y - 0.5, 0.9, 0.9, '#e2401f'); ell(ctx, bob.x, bob.y + 0.2, 0.9, 0.45, '#ffffff'); }
    else ell(ctx, bob.x, bob.y - 1, 2.2, 0.5, C.foam);
  } else {
    ctx.strokeStyle = lineCol; ctx.lineWidth = 0.18; ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.lineTo(tip.x, tip.y + 6); ctx.stroke();
  }
}
// A fish (silver-blue with an orange fin), an old boot, a paperback, all small things drawn around their centre.
function drawSmallProps(ctx, C) {
  const night = W.time === 'night';
  const at = p => {
    if (p.state === 'held') { const h = W.wilson.rig.armR.e; return { x: h.x, y: h.y + (p.kind === 'book' ? -1 : 2) }; }
    return { x: p.x, y: p.y };
  };
  const f = W.props.fish;
  if (f.state !== 'hidden') {
    const a = at(f), wig = Math.sin(W.t * 18) * (f.state === 'held' ? 0.35 : 0.08);
    inked(ctx, () => scaled(ctx, a.x, a.y, () => {
      ctx.rotate((f.state === 'held' ? Math.PI / 2 : 0) + wig);
      shape(ctx, night ? '#5f7896' : '#8fb4d6', c => { c.moveTo(2.6, 0); c.lineTo(4.2, -1.4); c.lineTo(4.2, 1.4); c.closePath(); });
      ell(ctx, 0, 0, 2.8, 1.25, night ? '#7d95b0' : '#b8d2ea');
      if (INK) return;
      ell(ctx, -1.6, -0.3, 0.32, 0.32, C.ink); line(ctx, 0.2, -1.1, 1.2, -1.6, 0.4, '#f08a3a');
    }));
  }
  const b = W.props.boot;
  if (b.state !== 'hidden') {
    const a = at(b);
    inked(ctx, () => scaled(ctx, a.x, a.y, () => {
      ctx.rotate(b.state === 'held' ? 0.9 : 0);
      const leather = night ? '#3e2c22' : '#5e3f2a';
      shape(ctx, leather, c => { c.moveTo(-1.6, -2.6); c.lineTo(0.6, -2.6); c.lineTo(0.8, 0); c.lineTo(3, 0.6); c.lineTo(3, 1.8); c.lineTo(-1.8, 1.8); c.closePath(); });
      if (!INK) { line(ctx, -1.8, 1.6, 3, 1.6, 0.4, '#2a1c14'); ell(ctx, 2.6, -0.2, 0.5, 0.35, '#4f9a3c'); }
    }));
  }
  const k = W.props.book;
  if (k.state !== 'hidden') {
    const a = at(k);
    inked(ctx, () => scaled(ctx, a.x, a.y, () => {
      shape(ctx, '#2f6fae', c => { c.moveTo(-2.6, -0.6); c.lineTo(0, 0.2); c.lineTo(2.6, -0.6); c.lineTo(2.6, 0.5); c.lineTo(0, 1.3); c.lineTo(-2.6, 0.5); c.closePath(); });
      if (INK) return;
      shape(ctx, '#fbf6e6', c => { c.moveTo(-2.4, -1.4); c.lineTo(0, -0.6); c.lineTo(2.4, -1.4); c.lineTo(2.4, -0.4); c.lineTo(0, 0.3); c.lineTo(-2.4, -0.4); c.closePath(); });
      line(ctx, 0, -0.6, 0, 0.3, 0.15, '#9a8f78');
    }));
  }
}
// A campfire: crossed driftwood logs and flickering flames (size 0..1); it lights up the sand at night.
function drawFire(ctx, C) {
  const p = W.props.fire;
  if (p.state === 'hidden' || p.size <= 0) return;
  const s = ease(clamp(p.size, 0, 1)), t = W.t;
  if (!INK && W.time === 'night') {
    const gr = ctx.createRadialGradient(p.x, p.y - 2, 0, p.x, p.y - 2, 26 * s);
    gr.addColorStop(0, 'rgba(255,170,70,0.5)'); gr.addColorStop(1, 'rgba(255,170,70,0)');
    ctx.fillStyle = gr; ctx.fillRect(p.x - 26, p.y - 28, 52, 40);
  }
  inked(ctx, () => scaled(ctx, p.x, p.y, () => {
    line(ctx, -3, 0, 3, -1.2, 0.8, '#6b4a2a'); line(ctx, -3, -1.2, 3, 0, 0.8, '#7a5634');
  }, 1.6));
  if (INK) return;
  scaled(ctx, p.x, p.y - 1, () => {
    for (let i = 0; i < 3; i++) {
      const fl = Math.sin(t * (9 + i * 3) + i * 2) * 0.35, h = (3.2 - i * 0.8) * s * (1 + fl * 0.3);
      shape(ctx, ['#e2401f', '#f5a83a', '#ffe07a'][i], c => {
        c.moveTo(-1.8 * s + i * 0.5 * s, 0); c.quadraticCurveTo(-1.6 * s, -h * 0.6, fl * 0.6, -h); c.quadraticCurveTo(1.6 * s, -h * 0.6, 1.8 * s - i * 0.5 * s, 0); c.closePath();
      });
    }
  }, 1.6);
  if (Math.random() < 0.08 * s) fx('smoke', { x: p.x + (Math.random() - 0.5) * 2, y: p.y - 5 });
}

/* ------------------------------------------------------------------- tide */
// Low tide: the sea draws back and leaves a band of wet sand around the island, with the surf further out.
function drawLowTide(ctx, t) {
  if (W.tide !== 'low') return;
  const xs = W.island.damage > 0.05 ? shoreX(W.island.damage) : ISLAND.x - ISLAND.rx;
  const cx = (xs + SHORE.right) / 2, rx = (SHORE.right - xs) / 2, night = W.time === 'night';
  ctx.save();
  // Wet sand: laid on in rings that fade out towards the water, darker and shinier near the sea.
  const sand = night ? [88, 86, 104] : [205, 172, 116];
  for (const [g, al] of [[11, 0.25], [9.5, 0.45], [8, 0.7], [6, 0.9]]) {
    ctx.beginPath(); ctx.ellipse(cx, SHORE.cy + 0.5, rx + g, SHORE.ry + g * 0.58, 0, 0, TAU);
    ctx.ellipse(cx, SHORE.cy, rx - 2.5, SHORE.ry - 1.2, 0, 0, TAU);
    ctx.fillStyle = `rgba(${sand.map(v => Math.round(v * (g > 8 ? 0.82 : 1))).join(',')},${al})`; ctx.fill('evenodd');
  }
  // a few pebbles left behind by the sea
  for (let i = 0; i < 9; i++) {
    const u = Math.PI * (0.62 + i * 0.09) + (i % 2) * Math.PI * 0.95;
    ell(ctx, cx + Math.cos(u) * (rx + 5), SHORE.cy + Math.sin(u) * (SHORE.ry + 3.5), 0.7, 0.35, night ? '#4a4a5a' : '#9a8668');
  }
  ctx.restore();
  // the surf, broken up so it laps rather than outlines
  ctx.lineWidth = 0.55;
  for (let i = 0; i < 60; i++) {
    const u0 = (i / 60) * TAU, u1 = ((i + 0.7) / 60) * TAU, lap = 0.8 * Math.sin(t * 1.5) + 0.4 * Math.sin(u0 * 7 + t * 2.5);
    const a = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(u0 * 5 + t * 1.2));
    ctx.strokeStyle = night ? `rgba(220,232,255,${a})` : `rgba(255,255,255,${a + 0.15})`;
    ctx.beginPath();
    ctx.ellipse(cx, SHORE.cy + 0.6, rx + 10 + lap, SHORE.ry + 6 + lap * 0.3, 0, u0, u1); ctx.stroke();
  }
}

/* --------------------------------------------------------------- visitors */
// Passers-by that come and go on their own, whatever Wilson is doing: a gull crossing the sky,
// a dolphin leaping far out, a plane far too high up to see him. Independent of the episodes,
// so the same activity looks a little different every time.
let visitorTimer = 12;
const VISITORS = [
  { kind: 'gull', weight: 3 }, { kind: 'dolphin', weight: 2, night: false }, { kind: 'plane', weight: 1 }
];
function spawnVisitor() {
  const night = W.time === 'night';
  const pool = VISITORS.filter(v => !(night && v.night === false));
  let r = Math.random() * pool.reduce((a, v) => a + v.weight, 0), v = pool[0];
  for (const o of pool) { r -= o.weight; if (r <= 0) { v = o; break; } }
  const dir = Math.random() < 0.5 ? -1 : 1, x0 = dir > 0 ? view.left - 15 : view.right + 15;
  if (v.kind === 'gull') W.visitors.push({ kind: 'gull', x: x0, y: lerp(view.top + 12, HORIZON - 25, Math.random()), dir, vx: dir * lerp(14, 22, Math.random()), phase: 0, k: lerp(0.6, 1.1, Math.random()), life: 60 });
  if (v.kind === 'plane') W.visitors.push({ kind: 'plane', x: x0, y: view.top + 8 + Math.random() * 14, dir, vx: dir * 9, life: 90 });
  if (v.kind === 'dolphin') {
    const x = lerp(view.left + 20, ISLAND.x - ISLAND.rx - 20, Math.random());
    W.visitors.push({ kind: 'dolphin', x0: x, x, y: HORIZON + 14, dir, t: 0, hops: 2 + Math.floor(Math.random() * 2), k: 0.55, water: HORIZON + 14.5, ang: 0, phase: 0, life: 6 });
  }
}
function updateVisitors(dt) {
  visitorTimer -= dt;
  if (visitorTimer <= 0) { visitorTimer = lerp(18, 45, Math.random()); if (W.visitors.length < 3) spawnVisitor(); }
  for (let i = W.visitors.length - 1; i >= 0; i--) {
    const v = W.visitors[i]; v.life -= dt;
    if (v.kind === 'gull' || v.kind === 'plane') { v.x += v.vx * dt; v.phase = (v.phase || 0) + dt * 11; if (v.kind === 'gull') v.y += Math.sin(W.t * 1.3 + i) * dt * 2; }
    if (v.kind === 'dolphin') {
      v.t += dt; v.phase += dt * 12;
      const hop = v.t / 1.1, n = Math.floor(hop), f = hop - n;
      v.x = v.x0 + v.dir * hop * 9; const py = v.y;
      v.y = v.water + 2 - Math.sin(f * Math.PI) * 6; v.ang = Math.cos(f * Math.PI) * -0.9;
      if ((py - v.water) * (v.y - v.water) < 0) fx('splash', { x: v.x, y: v.water });
      if (n >= v.hops) v.life = 0;
    }
    if (v.life <= 0 || v.x < view.left - 40 || v.x > view.right + 40) W.visitors.splice(i, 1);
  }
}
function drawVisitors(ctx, C) {
  for (const v of W.visitors) {
    if (v.kind === 'gull') drawGull(ctx, C, v);
    else if (v.kind === 'dolphin') drawDolphin(ctx, C, v);
    else if (v.kind === 'plane') {
      const col = W.time === 'night' ? '#8a93a8' : '#e8ecf2', d = v.dir;
      ell(ctx, v.x, v.y, 3.2, 0.55, col); line(ctx, v.x - d * 0.4, v.y, v.x - d * 1.6, v.y + 1.4, 0.5, col); line(ctx, v.x - d * 2.6, v.y, v.x - d * 3.2, v.y - 1.1, 0.4, col);
      if (W.time === 'night' && Math.sin(W.t * 6) > 0.6) ell(ctx, v.x + d * 0.4, v.y + 0.5, 0.35, 0.35, '#ff5050');
      else if (W.time !== 'night') { ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 0.4; ctx.beginPath(); ctx.moveTo(v.x - d * 3, v.y); ctx.lineTo(v.x - d * 30, v.y + 0.3); ctx.stroke(); }
    }
  }
}
