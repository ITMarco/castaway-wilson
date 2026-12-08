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
  const top = Math.round(a.island.cy - 34 * a.k), h = Math.round(68 * a.k);
  // The sea just left of the island matches best; at night, keep clear of the moon's path on the water.
  const right = a.island.cx - a.island.rx - 70 * a.k, left = Math.max(0, a.moonX ? a.moonX + 80 : right - 480);
  const x = Math.min(left, right - 100), w = Math.round(right - x);
  const c = document.createElement('canvas'); c.width = w * 2; c.height = h;
  const g = c.getContext('2d');
  g.drawImage(im, x, top, w, h, 0, 0, w, h);
  g.save(); g.translate(w * 2, 0); g.scale(-1, 1); g.drawImage(im, x, top, w, h, 0, 0, w, h); g.restore();
  return (seaBands[key] = { canvas: c, top, h, pattern: null });
}
// The sea laid over the lost sand: a mask of the old island's footprint (and its surf) left of the
// new beach, blurred so it fades into the painted sea with no edges, filled with the band of sea.
// Made once per few steps of damage and kept.
const FLOOD_S = 4, floodCache = { key: null };
function floodLayer(d) {
  const band = seaBand(); if (!band) return null;
  const a = art(), k = a.k, S = FLOOD_S;
  const key = W.time + '|' + Math.round(d * 2) + '|' + k;
  if (floodCache.key === key) return floodCache;
  const xs = shoreX(d), cx1 = (xs + SHORE.right) / 2, rx1 = (SHORE.right - xs) / 2;
  const X0 = ISLAND.x - SHORE.surfRx - 16, X1 = Math.min(SHORE.right + 8, xs + 40), Y0 = SHORE.cy - 36, Y1 = SHORE.cy + 36;
  const w = Math.ceil((X1 - X0) * S), h = Math.ceil((Y1 - Y0) * S);
  const mk = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.setTransform(S, 0, 0, S, -X0 * S, -Y0 * S); return [c, g]; };
  const [m, g] = mk();
  // the old island and its ring of surf...
  g.filter = `blur(${2.5 * S}px)`; g.fillStyle = '#000';
  g.beginPath(); g.ellipse(ISLAND.x - 2, SHORE.cy, SHORE.surfRx * 1.06, SHORE.surfRy * 1.1, 0, 0, TAU); g.fill();
  // ...but not the sand that is left, and fading out past the new beach (its surf is the painting's own)
  g.globalCompositeOperation = 'destination-out';
  g.filter = `blur(${0.7 * S}px)`;
  g.beginPath(); g.ellipse(cx1, SHORE.cy, rx1 + 0.6, SHORE.ry + 0.6, 0, 0, TAU); g.fill();
  g.filter = `blur(${5 * S}px)`;
  g.fillRect(xs + 14, Y0 - 20, X1 - xs + 40, Y1 - Y0 + 40);
  // and never past the rows of sea the band holds
  g.filter = 'none'; g.globalCompositeOperation = 'destination-in';
  const y0 = ISLAND.y - a.island.cy / k, bt = y0 + band.top / k, bb = bt + band.h / k;
  const vg = g.createLinearGradient(0, bt, 0, bb);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(0.14, '#000'); vg.addColorStop(0.86, '#000'); vg.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = vg; g.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  // the sea itself, through the mask
  const [c, cg] = mk();
  const pat = cg.createPattern(band.canvas, 'repeat-x');
  pat.setTransform(new DOMMatrix().translateSelf(ISLAND.x - 120, bt).scaleSelf(1 / k, 1 / k));
  cg.fillStyle = pat; cg.fillRect(X0, bt, X1 - X0, bb - bt);
  cg.setTransform(1, 0, 0, 1, 0, 0); cg.globalCompositeOperation = 'destination-in'; cg.drawImage(m, 0, 0);
  return Object.assign(floodCache, { key, canvas: c, X0, Y0, w: X1 - X0, h: Y1 - Y0 });
}
function drawFlood(ctx, t) {
  const d = W.island.damage;
  if (!(d > 0.05)) return;
  const L = floodLayer(d); if (!L) return;
  ctx.drawImage(L.canvas, L.X0, L.Y0, L.w, L.h);
  const xs = shoreX(d), cx1 = (xs + SHORE.right) / 2, rx1 = (SHORE.right - xs) / 2;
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

// Where the sand starts on the left today, and whether a spot on the beach row is sea.
function shoreEdge() { return W.island.damage > 0.05 ? shoreX(W.island.damage) : ISLAND.x - ISLAND.rx; }
function overSea(x, margin = 0) { return x < shoreEdge() - margin || x > SHORE.right + margin; }
// How far under a crab is (0..1): it walks on into the sea and slowly goes under.
function crabSink(a) {
  if (a.state !== 'free' || a.y < GROUND - 4) return 0;
  const e = shoreEdge(), out = a.x < e ? e - a.x : a.x > SHORE.right ? a.x - SHORE.right : 0;
  return clamp(out / 16, 0, 1);
}
// When the sea takes the sand under them: the stone sinks, Forest floats and bobs where he was.
// When the sand comes back, Forest sits on it again.
function updateShore(dt) {
  const d = W.island.damage, an = W.anvil, f = W.props.forest;
  const wet = d > 0.05 && an.x < shoreX(d) + 1;
  if (wet && (an.sunk || 0) < 1) {
    if (!an.sunk) fx('splash', { x: an.x, y: an.y + 2 });
    an.sunk = Math.min(1, (an.sunk || 0) + dt * 0.3);
  }
  if (f.state === 'rest' && !f.water && d > 0.05 && f.x < shoreX(d) - 1) { f.water = 'flood'; fx('splash', { x: f.x, y: GROUND }); }
  if (f.water === 'flood') {
    if (f.state !== 'rest') f.water = null;
    else if (!(d > 0.05) || f.x >= shoreX(d) + 2) { f.water = null; f.y = GROUND - restHeight(f); }
    else { f.y = GROUND + 0.4 + Math.sin(W.t * 2.2) * 0.45; f.x += Math.sin(W.t * 0.45) * dt * 0.5; f.rot = (f.rot || 0) + Math.sin(W.t * 1.1) * dt * 0.15; }
  }
}
// A new scene on a smaller island: a stone that the sea took stays gone, Forest washes up on the
// sand that is left, and Wilson stands on it.
function settleOnShore() {
  const d = W.island.damage, an = W.anvil, f = W.props.forest, g = W.wilson;
  an.sunk = d > 0.05 && an.x < shoreX(d) + 1 ? 1 : 0;
  if (!(d > 0.05)) return;
  const e = shoreX(d);
  if (f.state === 'rest' && f.x < e + 4) { f.x = Math.max(islandX(f.x), e + 6); f.y = GROUND - restHeight(f); f.water = null; }
  if (g.x < e + 6 && g.x > ISLAND.x - SHORE.surfRx) g.x = e + 8;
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
