'use strict';
/* Castaway Wilson - island: weather, a flooded island, and the props that come with them */

/* ---------------------------------------------------------- the shrinking island */
// island_damage eats the island from the left (open sea) towards the palm. The sand that is
// gone is painted over with sea copied from the same rows of the painting, further out.
const SHORE = { cy: 134.3, ry: 14.6, surfRx: 96, surfRy: 24.5, right: 233 };
// World x of the left edge of the sand at this much damage (0..100).
function shoreX(damage) { return ISLAND.x - ISLAND.rx + clamp(damage, 0, 100) / 100 * 110; }
// Scripts are written for the whole island. On a smaller one, the whole beach (left edge to right
// edge) is squeezed onto the sand that is left, in the same order, so every episode still fits and
// nothing ends up in the sea or piled on top of something else.
const SAND_RIGHT = SHORE.right - 10;
function islandX(x) {
  const d = W.island.damage;
  if (!(d > 0) || typeof x !== 'number') return x;
  const L = ISLAND.x - ISLAND.rx, edge = Math.min(shoreX(d) + 7, SAND_RIGHT - 8);
  if (x < L - 12 || x > SAND_RIGHT) return x;  // out at sea: unchanged
  return edge + clamp((x - L) / (SAND_RIGHT - L), 0, 1) * (SAND_RIGHT - edge);
}
// A spot on the sand: x moved off the sea onto the beach that is left (for things set down
// relative to something else, such as a hole dug in front of him).
function onSand(x, margin = 3) {
  const d = W.island.damage;
  if (!(d > 0.05)) return x;
  const e = shoreX(d) + margin;
  return x < e && x > ISLAND.x - SHORE.surfRx ? e : x;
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
  // (a gradient, not a blurred box: a blur thins out against the canvas edge and left a faint
  // strip of sea across the back of the island, by the foot of the palm)
  g.filter = 'none';
  const fade = g.createLinearGradient(xs + 6, 0, xs + 22, 0);
  fade.addColorStop(0, 'rgba(0,0,0,0)'); fade.addColorStop(1, '#000');
  g.fillStyle = fade; g.fillRect(xs, Y0 - 20, X1 - xs + 40, Y1 - Y0 + 40);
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
  // (fading out towards the back, where the painting's sand stops short of this oval and the stroke
  // would show as a grey strip on the sea behind the palm)
  const wet = W.time === 'night' ? 'rgba(40,40,60,' : 'rgba(150,100,40,'; ctx.lineWidth = 3.2;
  for (let i = 0; i < 24; i++) {
    const u0 = Math.PI * (0.5 + i / 24), u1 = Math.PI * (0.5 + (i + 1.05) / 24);
    const f = clamp((Math.sin((u0 + u1) / 2) + 0.55) / 0.35, 0, 1); if (f <= 0) continue;
    ctx.strokeStyle = wet + (0.35 * f) + ')';
    ctx.beginPath(); ctx.ellipse(cx1, SHORE.cy, rx1, SHORE.ry, 0, u0, u1); ctx.stroke();
  }
  ctx.restore();
  const foam = W.time === 'night' ? 'rgba(220,232,255,' : 'rgba(255,255,255,';
  // round the front and the left end only, fading out before it gets behind the island, so it never
  // runs across the foot of the palm or anything else standing at the back
  for (let pass = 0; pass < 2; pass++) {
    ctx.lineWidth = pass ? 1.4 : 0.7;
    let px = 0, py = 0;
    for (let i = 0; i <= 40; i++) {
      const u = Math.PI * 0.5 + (i / 40) * Math.PI;
      const lap = 0.9 + 0.7 * Math.sin(t * 1.7 + pass * 2.1) + 0.35 * Math.sin(u * 9 + t * 3 + pass);
      const x = cx1 + Math.cos(u) * (rx1 + lap + pass * 1.6), y = SHORE.cy + Math.sin(u) * (SHORE.ry + lap * 0.25 + pass * 0.5);
      const f = clamp((y - (SHORE.cy - SHORE.ry * 0.6)) / (SHORE.ry * 0.35), 0, 1);
      if (i && f > 0) {
        ctx.strokeStyle = pass ? `rgba(120,220,230,${0.45 * f})` : foam + (0.85 * f) + ')';
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, y); ctx.stroke();
      }
      px = x; py = y;
    }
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
  if (f.state === 'rest' && f.x < e + 4) { f.x = islandX(102); f.y = GROUND - restHeight(f); f.water = null; }
  if (g.x < e + 6 && g.x > ISLAND.x - SHORE.surfRx) g.x = islandX(157);
  // never standing on Forest
  if (f.state === 'rest' && Math.abs(g.x - f.x) < 9) g.x = f.x + 12 < SAND_RIGHT ? f.x + 12 : f.x - 12;
}

/* ------------------------------------------------------------------ weather */
// A downpour, the way real rain looks: every drop at its own depth, so near ones are long, fast,
// thick and see-through, far ones short, thin and slow, each landing at its own distance (far ones
// near the horizon, near ones low on the screen) with a little splash. It doesn't fall evenly
// either: the downpour swells and eases, heavier bands sweep across the view, and the wind gusts,
// so the slant keeps changing and no two drops fall quite alike. Dark storms flash with lightning.
function rainGust(t) { return 0.55 * Math.sin(t * 0.61) + 0.3 * Math.sin(t * 1.73 + 1.1) + 0.15 * Math.sin(t * 4.3 + 2.4); }
function updateWeather(dt) {
  const w = W.weather, t = W.t;
  if (w.rain > 0) {
    // the downpour swells and eases
    const swell = 0.7 + 0.3 * Math.sin(t * 0.37) * Math.sin(t * 0.23 + 2) + 0.12 * Math.sin(t * 1.9);
    let n = w.rain * 850 * swell * dt;
    const wind = (w.wind || 0) + 0.12, gust = rainGust(t);
    while (n > 0) {
      if (n >= 1 || Math.random() < n) {
        const x = view.left - 30 + Math.random() * (view.vw + 70);
        // heavier bands of rain sweep across: skip some drops outside them
        const band = 0.55 + 0.45 * Math.sin(x * 0.035 - t * 0.8) * Math.sin(x * 0.011 + t * 0.3 + 1);
        if (Math.random() < band + 0.25) {
          const z = Math.pow(Math.random(), 1.4);   // 0 far .. 1 near; more far drops than near
          const vy = lerp(95, 230, z) * (0.85 + Math.random() * 0.3);
          const vx = (-18 - wind * 120 - gust * 26 * (0.6 + z)) * (0.8 + Math.random() * 0.4) * (vy / 160);
          W.parts.push({ k: 'pour', x, y: view.top - 4 - Math.random() * 14, vx, vy, g: 30, life: 3, max: 3, z,
            len: lerp(0.012, 0.052, z * z) * (0.75 + Math.random() * 0.5), a: Math.min(0.9, lerp(0.42, 0.75, 1 - Math.abs(z - 0.45) * 1.2) * (0.65 + Math.random() * 0.5)),
            floor: clamp(lerp(HORIZON + 1, view.bottom + 6, z) + (Math.random() - 0.5) * 10, HORIZON + 0.5, view.bottom + 8) });
        }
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
  if (p.state === 'hidden' || !drawNow(p)) return;
  const L = 20, wood = W.time === 'night' ? '#7d6e5a' : '#c8a878';
  let x1, y1, x2, y2;
  if (p.state === 'held') {
    const h = W.wilson.rig.armR.e, ang = stickAngle(h);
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
// The fishing rod in Wilson's hand: through his fist at the angle the pose holds it (p.rod, see
// rodAxis), bending when a fish bites, with a line to a float in the sea. A cork grip at the butt.
// Which way the rod points: the pose's rod angle (radians above level, ahead of him), level-ish if none.
const ROD_FLY = 0.6;   // seconds for a cast float to fly out
// The rod's tip, from his fist along the pose's rod angle.
function rodTip() { const h = W.wilson.rig.armR.e, v = rodAxis(), p = W.props.rod; return { x: h.x + v.x * 15, y: h.y + v.y * 15 + (p.bite || 0) * 2.2 }; }
function rodAxis() {
  const g = W.wilson, d = g.rig.d || 1, a = g.pose && g.pose.rod != null ? g.pose.rod : 0.95;
  return { x: d * Math.cos(a), y: -Math.sin(a) };
}
// The stick: pointing at whatever his thought cloud shows, else up and ahead of him.
function stickAngle(h) {
  const b = W.bubbles.wilson && W.bubbles.wilson.box;
  return b ? Math.atan2(b.y - h.y, b.x - h.x) : -Math.PI / 2 + (W.wilson.dir || 1) * 0.5;
}
function drawRod(ctx, C) {
  const p = W.props.rod;
  if (p.state !== 'held' || !drawNow(p)) return;
  // through his fist (drawn before his hand, so the fingers close over it), along the pose's rod angle
  const h = W.wilson.rig.armR.e, v = rodAxis(), bend = (p.bite || 0) * 2.2;
  const butt = { x: h.x - v.x * 2.2, y: h.y - v.y * 2.2 }, tip = { x: h.x + v.x * 15, y: h.y + v.y * 15 + bend };
  const mid = { x: h.x + v.x * 8, y: h.y + v.y * 8 + bend * 0.3 };
  inked(ctx, () => { curve(ctx, 0.55, '#6b4a2a', c => { c.moveTo(butt.x, butt.y); c.quadraticCurveTo(mid.x, mid.y, tip.x, tip.y); }); line(ctx, butt.x, butt.y, h.x - v.x * 0.4, h.y - v.y * 0.4, 0.8, '#3a2a1c'); });
  if (INK) return;
  const night = W.time === 'night', lineCol = night ? 'rgba(220,230,255,0.55)' : 'rgba(255,255,255,0.75)';
  if (p.cast && (p.fly ?? 1) < 1) {
    // flying out: the float on a high arc, the line paying out behind it
    const k = p.fly, f = p.flyFrom || tip, bob = { x: lerp(f.x, p.cast.x, k), y: lerp(f.y, p.cast.y, k) - Math.sin(k * Math.PI) * 14 };
    ctx.strokeStyle = lineCol; ctx.lineWidth = 0.18; ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + bob.x) / 2, Math.min(tip.y, bob.y) - 2 + k * 6, bob.x, bob.y); ctx.stroke();
    ell(ctx, bob.x, bob.y - 0.5, 0.9, 0.9, '#e2401f'); ell(ctx, bob.x, bob.y + 0.2, 0.9, 0.45, '#ffffff');
  } else if (p.cast) {
    const bob = { x: p.cast.x, y: p.cast.y + Math.sin(W.t * 2.6) * 0.35 + p.bite * 2.2 };
    ctx.strokeStyle = lineCol; ctx.lineWidth = 0.18; ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + bob.x) / 2, Math.max(tip.y, bob.y) + 4 - p.bite * 4, bob.x, bob.y); ctx.stroke();
    if (p.bite < 0.8) { ell(ctx, bob.x, bob.y - 0.5, 0.9, 0.9, '#e2401f'); ell(ctx, bob.x, bob.y + 0.2, 0.9, 0.45, '#ffffff'); }
    else ell(ctx, bob.x, bob.y - 1, 2.2, 0.5, C.foam);
  } else {
    ctx.strokeStyle = lineCol; ctx.lineWidth = 0.18; ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.lineTo(tip.x, tip.y + 6); ctx.stroke();
  }
}
// The cigarette: white paper with a tan filter and a glowing tip. In his hand it points forward
// from his fingers (filter end towards his mouth); thrown, it tumbles. The tip glows brighter as he draws on it.
function cigEnds() {
  const p = W.props.cig;
  if (p.state === 'held') {
    const h = W.wilson.rig.armR.e, d = W.wilson.rig.d || 1, L = 1.3 * WILSON_SCALE;
    return { a: { x: h.x - d * L * 0.9, y: h.y - 0.4 }, b: { x: h.x + d * L, y: h.y - 0.6 } };
  }
  const c = Math.cos(p.rot), s = Math.sin(p.rot), L = 1.2 * WILSON_SCALE;
  return { a: { x: p.x - c * L, y: p.y - s * L }, b: { x: p.x + c * L, y: p.y + s * L } };
}
function cigGlow() {
  const g = W.wilson, p = W.props.cig;
  if (!p.lit) return 0;
  if (p.state === 'held' && g.anim === 'smoke') { const c = (g.at % SMOKE_T) / SMOKE_T; return c > 0.2 && c < 0.45 ? 1 : 0.45; }
  return 0.45;
}
function drawCig(ctx, C) {
  const p = W.props.cig;
  if (p.state === 'hidden') return;
  const { a, b } = cigEnds(), f = { x: lerp(a.x, b.x, 0.3), y: lerp(a.y, b.y, 0.3) };
  inked(ctx, () => { line(ctx, a.x, a.y, b.x, b.y, 0.62, nc('#f4f1ea')); line(ctx, a.x, a.y, f.x, f.y, 0.62, nc('#c98a4a')); });
  if (INK || !p.lit) return;
  const k = cigGlow(), e = { x: lerp(a.x, b.x, 0.97), y: lerp(a.y, b.y, 0.97) };
  ctx.globalAlpha = 0.25 + 0.35 * k; ell(ctx, e.x, e.y, 1.1 + 0.6 * k, 1.1 + 0.6 * k, '#ffb050'); ctx.globalAlpha = 1;
  ell(ctx, e.x, e.y, 0.36, 0.36, k > 0.8 ? '#fff0a0' : '#ff6a1a');
}
// A cigarette in a crab's mouth (drawn in the crab's own space, see drawCrab): where its tip is.
const CRAB_CIG = { a: [0.5, 0.9], b: [4.4, -0.3] };
function crabCigTip(a) { return { x: a.x + CRAB_CIG.b[0] * PROP_SCALE, y: a.y + CRAB_CIG.b[1] * PROP_SCALE + crabSink(a) * 14 }; }
// Smoke: a thin wisp off a lit tip, a cloud breathed out after each drag, coughed-up puffs, and the crab's smoke rings.
function updateCig(dt) {
  const p = W.props.cig, g = W.wilson, cb = W.animals.crab;
  if (p.lit && p.state !== 'hidden' && rnd() < dt * 4) { const e = cigEnds().b; fx('smoke', e); }
  if (p.state === 'held' && g.anim === 'smoke') {
    const c = (g.at % SMOKE_T) / SMOKE_T, m = g.rig.mouth || g.rig.nose, d = g.rig.d || 1;
    if (c > 0.55 && c < 0.85 && rnd() < dt * 14) fx('exhale', { x: m.x + d * 1.2, y: m.y, vx: d * 9 });
  }
  if (g.anim === 'cough' && rnd() < dt * 5) { const m = g.rig.mouth || g.rig.nose, d = g.rig.d || 1; fx('exhale', { x: m.x + d * 1.2, y: m.y + 0.5, vx: d * 16 }); }
  if (cb.visible && cb.cig && crabSink(cb) < 0.6) {
    if (rnd() < dt * 3) { const e = crabCigTip(cb); fx('exhale', { x: e.x, y: e.y, vx: 2 }); }
    cb.ring = (cb.ring || 0) - dt;
    if (cb.ring <= 0 && cb.puff) { cb.ring = 1.1; fx('ring', { x: cb.x + 1.2 * PROP_SCALE, y: cb.y - 0.2 * PROP_SCALE }); }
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
  if (f.state !== 'hidden' && drawNow(f)) {
    // held, it is a hand's length (smaller than his head); eaten, it loses a bite at a time from the
    // head end until only the bones are left
    const held = f.state === 'held', hf = held ? heldFood(f) : null, a = held ? hf : at(f), n = f.bites || 0;
    const wig = Math.sin(W.t * 18) * (held && !hf.eating && !f.cooked ? 0.35 : 0.04);
    inked(ctx, () => scaled(ctx, a.x, a.y, () => {
      if (f.size && f.size !== 1) ctx.scale(f.size, f.size);   // a tiddler or a whopper (goldfish2.js)
      // in his fist by the tail, head down; it swings a little (and wriggles while alive)
      if (held && hf.eating) ctx.scale(hf.d, 1); else ctx.rotate((held ? -Math.PI / 2 + Math.sin(W.t * 2.3) * 0.12 : 0) + wig);
      const ck = f.cooked || 0, bone = '#efe6d4';
      if (n >= 5) {   // the skeleton
        shape(ctx, mixHex('#8fb4d6', '#8a4a1c', ck), c => { c.moveTo(2.6, 0); c.lineTo(4.2, -1.4); c.lineTo(4.2, 1.4); c.closePath(); });
        line(ctx, -2.2, 0, 2.8, 0, 0.3, bone);
        for (let i = 0; i < 4; i++) { const x = -1 + i * 0.9; line(ctx, x, -0.9, x + 0.3, 0.9, 0.18, bone); }
        ell(ctx, -2.4, 0, 0.9, 0.8, bone); if (!INK) ell(ctx, -2.5, -0.2, 0.25, 0.25, C.ink);
        return;
      }
      bitten(ctx, biteRow(n, -3, 1.2, 0, 0.35), 1.05, () => {
        shape(ctx, mixHex(night ? '#5f7896' : '#8fb4d6', '#8a4a1c', ck), c => { c.moveTo(2.6, 0); c.lineTo(4.2, -1.4); c.lineTo(4.2, 1.4); c.closePath(); });
        ell(ctx, 0, 0, 2.8, 1.25, mixHex(night ? '#7d95b0' : '#b8d2ea', '#c8792e', ck));
        if (INK) return;
        if (n < 2) ell(ctx, -1.6, -0.3, 0.32, 0.32, C.ink);
        line(ctx, 0.2, -1.1, 1.2, -1.6, 0.4, '#f08a3a');
      });
    }, held ? PROP_SCALE * 0.6 : PROP_SCALE));
  }
  const b = W.props.boot;
  if (b.state !== 'hidden' && drawNow(b)) {
    const a = at(b);
    inked(ctx, () => scaled(ctx, a.x, a.y, () => {
      ctx.rotate(b.state === 'held' ? 0.9 : 0);
      const leather = night ? '#3e2c22' : '#5e3f2a';
      shape(ctx, leather, c => { c.moveTo(-1.6, -2.6); c.lineTo(0.6, -2.6); c.lineTo(0.8, 0); c.lineTo(3, 0.6); c.lineTo(3, 1.8); c.lineTo(-1.8, 1.8); c.closePath(); });
      if (!INK) { line(ctx, -1.8, 1.6, 3, 1.6, 0.4, '#2a1c14'); ell(ctx, 2.6, -0.2, 0.5, 0.35, '#4f9a3c'); }
    }));
  }
  const k = W.props.book;
  // open in his hands while he reads it (stash.js)
  if (k.state === 'held' && drawNow(k) && W.wilson.pose && W.wilson.pose.book) drawOpenBook(ctx, W.wilson.rig);
  else if (k.state !== 'hidden' && drawNow(k)) {
    const a = at(k);
    inked(ctx, () => scaled(ctx, a.x, a.y, () => {
      shape(ctx, '#2f6fae', c => { c.moveTo(-2.6, -0.6); c.lineTo(0, 0.2); c.lineTo(2.6, -0.6); c.lineTo(2.6, 0.5); c.lineTo(0, 1.3); c.lineTo(-2.6, 0.5); c.closePath(); });
      if (INK) return;
      shape(ctx, '#fbf6e6', c => { c.moveTo(-2.4, -1.4); c.lineTo(0, -0.6); c.lineTo(2.4, -1.4); c.lineTo(2.4, -0.4); c.lineTo(0, 0.3); c.lineTo(-2.4, -0.4); c.closePath(); });
      line(ctx, 0, -0.6, 0, 0.3, 0.15, '#9a8f78');
    }));
  }
  // A roll of sticking tape: a white ring round a cardboard core, a strip running off it to whoever
  // is being taped up (p.line), sagging until it is pulled taut.
  const tp = W.props.tape;
  if (tp.state !== 'hidden' && drawNow(tp)) {
    const a = at(tp), to = tp.line && W.animals[tp.line] && W.animals[tp.line].visible ? W.animals[tp.line] : null;
    if (to) {
      const ex = to.x, ey = to.y - (to.float ? 2 : 4) * (to.k || PROP_SCALE), sag = (1 - clamp(tp.taut || 0, 0, 1)) * Math.min(14, Math.abs(ex - a.x) * 0.35 + 3);
      const mx = (a.x + ex) / 2, my = Math.max(a.y, ey) + sag;
      curve(ctx, 0.9, '#140c08', c => { c.moveTo(a.x, a.y); c.quadraticCurveTo(mx, my, ex, ey); });
      curve(ctx, 0.55, night ? '#c8cbd8' : '#f6f3ea', c => { c.moveTo(a.x, a.y); c.quadraticCurveTo(mx, my, ex, ey); });
    }
    inked(ctx, () => scaled(ctx, a.x, a.y, () => {
      ctx.rotate(tp.state === 'held' ? W.t * (to ? 3 : 0) : tp.rot || 0);
      ell(ctx, 0, 0, 1.6, 1.6, night ? '#c8cbd8' : '#f6f3ea');
      if (INK) return;
      ell(ctx, 0, 0, 0.85, 0.85, night ? '#8a7350' : '#c9a46a'); ell(ctx, 0, 0, 0.55, 0.55, night ? '#2a2a34' : '#5a4a36');
      curve(ctx, 0.15, 'rgba(150,140,120,0.7)', c => c.arc(0, 0, 1.25, 0.4, 2.6));
      line(ctx, 1.1, -1.1, 1.6, -0.4, 0.2, '#d8d2c2');
    }, PROP_SCALE * 0.9));
  }
  // A ketchup sachet from the office canteen, found in his shirt pocket: squeezed flat as it empties.
  const kp = W.props.ketchup;
  if (kp.state !== 'hidden' && drawNow(kp)) {
    const a = at(kp), sq = 1 - 0.55 * (kp.squeeze || 0);
    inked(ctx, () => scaled(ctx, a.x, a.y, () => {
      ctx.rotate(kp.state === 'held' ? -0.5 : kp.rot || 0);
      shape(ctx, '#c8231c', c => { c.rect(-1.6, -1.1 * sq, 3.2, 2.2 * sq); });
      if (INK) return;
      for (const x of [-1.6, 1.6]) for (let i = 0; i < 4; i++) line(ctx, x, (-1.1 + i * 0.73) * sq, x - Math.sign(x) * 0.35, (-0.75 + i * 0.73) * sq, 0.12, '#8e140f');
      ell(ctx, 0, 0, 0.75, 0.55 * sq, '#fbf3e4');
      ell(ctx, 0, 0.02, 0.38, 0.3 * sq, '#d8382c');
      line(ctx, -1.2, -0.75 * sq, 0.9, -0.75 * sq, 0.16, 'rgba(255,255,255,0.45)');
    }, PROP_SCALE * 0.6));
  }
}
// A campfire: a ring of stones, crossed driftwood logs with bark and pale cut ends, and layered
// flames that flicker over a glowing bed of embers (size 0..1). It lights up the sand at night.
function drawFire(ctx, C) {
  const p = W.props.fire;
  if (p.state === 'hidden' || p.size <= 0) return;
  const s = ease(clamp(p.size, 0, 1)) * (p.big || 1), t = W.t, night = W.time === 'night';   // big: a bonfire
  if (!INK) {
    ctx.fillStyle = rad(ctx, p.x, p.y - 2, 0, p.x, p.y - 2, (night ? 26 : 12) * s, [[0, `rgba(255,170,70,${night ? 0.5 : 0.25})`], [1, 'rgba(255,170,70,0)']]);
    ctx.fillRect(p.x - 26 * Math.max(1, s), p.y - 28 * Math.max(1, s), 52 * Math.max(1, s), 40 * Math.max(1, s));
  }
  const stone = night ? '#5d5a66' : '#9b8f7d';
  const pebble = (x, y, rx, ry, col) => {
    if (INK) { ell(ctx, x, y, rx, ry, col); return; }
    const g = ctx.createRadialGradient(x - rx * 0.35, y - ry * 0.45, 0, x, y, rx * 1.1);
    g.addColorStop(0, lit(col, 0.3)); g.addColorStop(0.6, col); g.addColorStop(1, dim(col, 0.45));
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(30,24,20,0.45)'; ctx.lineWidth = 0.12; ctx.stroke();
  };
  const ring = () => scaled(ctx, p.x, p.y, () => {
    // the stones at the back, the scorched bed, the logs, then the stones in front
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (1.05 + i * 0.15), x = Math.cos(a) * 4.2, y = Math.sin(a) * 1.1 + 0.3;
      pebble(x, y, 0.9, 0.55, i % 2 ? stone : lit(stone, 0.1));
    }
    if (!INK) { const g = ctx.createRadialGradient(0, 0.1, 0, 0, 0.1, 3.4); g.addColorStop(0, night ? '#3a1c10' : '#2a1a12'); g.addColorStop(1, 'rgba(40,26,18,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0.1, 3.6, 1, 0, 0, TAU); ctx.fill(); }
    else ell(ctx, 0, 0.1, 3.3, 0.9, '#000');
    for (const [x1, y1, x2, y2] of [[-3.2, 0.3, 3, -1.3], [-3, -1.3, 3.2, 0.2]]) {
      ctx.lineCap = 'round';
      ctx.strokeStyle = INK ? INK.col : lin(ctx, 0, y1 - 0.5, 0, y1 + 0.5, [[0, '#a8794a'], [0.5, '#6e4826'], [1, '#3a2412']]);
      ctx.lineWidth = 0.95 + (INK ? 2 * INK.w : 0); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      if (!INK) {
        ctx.strokeStyle = 'rgba(30,18,8,0.55)'; ctx.lineWidth = 0.1; for (let k = 0.15; k < 0.9; k += 0.18) { const xx = x1 + (x2 - x1) * k, yy = y1 + (y2 - y1) * k; ctx.beginPath(); ctx.moveTo(xx - 0.15, yy - 0.4); ctx.lineTo(xx + 0.15, yy + 0.4); ctx.stroke(); }
        ell(ctx, x2, y2, 0.42, 0.47, '#e2c08e'); ell(ctx, x2, y2, 0.2, 0.22, '#a77a4a');
        // the burning middle of each log glows
        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, gg = ctx.createRadialGradient(mx, my, 0, mx, my, 1.6); gg.addColorStop(0, 'rgba(255,120,30,0.8)'); gg.addColorStop(1, 'rgba(255,80,20,0)');
        ctx.fillStyle = gg; ctx.beginPath(); ctx.ellipse(mx, my, 1.6, 0.6, Math.atan2(y2 - y1, x2 - x1), 0, TAU); ctx.fill();
      }
    }
    for (let i = 0; i < 6; i++) {
      const a = Math.PI * (0.08 + i * 0.17), x = Math.cos(a) * 4.3, y = Math.sin(a) * 1.3 + 0.45;
      pebble(x, y, 1, 0.62, i % 2 ? stone : lit(stone, 0.12));
    }
  }, 1.6 * (1 + ((p.big || 1) - 1) * 0.35));
  if (INK) { ring(); return; }
  ring();
  // the flames: many thin tongues, each licking up and swaying on its own clock, laid on with light
  // (additive) so where they overlap they burn white-yellow, over a glowing bed of embers
  scaled(ctx, p.x, p.y - 0.9, () => {
    ctx.save();
    const bed = ctx.createRadialGradient(0, 0.4, 0, 0, 0.4, 3 * s);
    bed.addColorStop(0, 'rgba(255,230,140,0.95)'); bed.addColorStop(0.4, `rgba(255,${120 + Math.round(40 * Math.sin(t * 7))},30,0.85)`); bed.addColorStop(1, 'rgba(160,30,10,0)');
    ctx.fillStyle = bed; ctx.beginPath(); ctx.ellipse(0, 0.5, 3 * s, 0.9, 0, 0, TAU); ctx.fill();
    const N = 11;
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1) - 0.5, seed = i * 1.618, life = (t * (1.4 + (i % 3) * 0.35) + seed) % 1;
      const h = (5.6 - Math.abs(u) * 5.4) * s * (0.75 + 0.35 * Math.sin(t * (7 + i) + seed)) * (1 - life * 0.25);
      const bx = u * 3.6 * s, w = (0.85 - Math.abs(u) * 0.5) * s, sway = Math.sin(t * (5 + i * 0.7) + seed * 3) * 0.6 * s;
      const g = ctx.createLinearGradient(0, 0, 0, -h);
      g.addColorStop(0, 'rgba(255,214,90,0.9)'); g.addColorStop(0.3, 'rgba(255,140,30,0.85)'); g.addColorStop(0.7, 'rgba(225,60,15,0.6)'); g.addColorStop(1, 'rgba(150,20,5,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(bx - w, 0.2);
      ctx.bezierCurveTo(bx - w * 1.1, -h * 0.35, bx + sway * 0.4 - w * 0.5, -h * 0.65, bx + sway, -h);
      ctx.bezierCurveTo(bx + sway * 0.4 + w * 0.5, -h * 0.6, bx + w * 1.1, -h * 0.3, bx + w, 0.2); ctx.closePath(); ctx.fill();
    }
    // the hot heart of it, yellow-white low down, laid on with light
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 5; i++) {
      const u = i / 4 - 0.5, h = (3.2 - Math.abs(u) * 2.4) * s * (0.8 + 0.25 * Math.sin(t * (11 + i) + i)), bx = u * 2 * s, w = 0.5 * s, sw = Math.sin(t * 8 + i * 2) * 0.3 * s;
      const g = ctx.createLinearGradient(0, 0, 0, -h); g.addColorStop(0, 'rgba(255,240,170,0.5)'); g.addColorStop(0.6, 'rgba(255,190,80,0.25)'); g.addColorStop(1, 'rgba(255,150,40,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(bx - w, 0); ctx.quadraticCurveTo(bx - w, -h * 0.6, bx + sw, -h); ctx.quadraticCurveTo(bx + w, -h * 0.6, bx + w, 0); ctx.closePath(); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
    // sparks drifting up
    for (let i = 0; i < 6; i++) {
      const life = (t * 0.7 + i / 6) % 1, x = Math.sin(i * 7.3 + t * 2) * 1.6 * s * life + (i - 2.5) * 0.4 * s, y = -1 - life * 9 * s;
      ctx.fillStyle = `rgba(255,${200 - Math.round(life * 120)},80,${(1 - life) * 0.9})`; ctx.beginPath(); ctx.arc(x, y, 0.16, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }, 1.6);
  if (Math.random() < 0.08 * s) fx('smoke', { x: p.x + (Math.random() - 0.5) * 2, y: p.y - 5 });
}

/* ------------------------------------------------------------------- tide */
// Low tide is the painting's own beach, pushed outwards: a copy of the painted island, stretched about
// its middle, shows round the outside of the real one. So the wider beach has the painting's sand, its
// wet edge, its shallows and its surf, in its own brushwork, rather than a drawn ring. Only the front
// and the ends: behind the island the painting is left alone, so nothing runs through the foot of the
// palm, the grass or the rocks.
const tideCache = { key: null };
const TIDE_STRETCH = [1.1, 1.3];   // how much wider and deeper the beach is at low tide
const TIDE_BACK = [8, 2.5];        // above the middle row it fades out: gone at [0], whole at [1]
function lowTideLayer(cx, rx) {
  const a = art(), im = a.backdropImg; if (!im.complete || !im.naturalWidth) return null;
  const key = W.time + '|' + cx.toFixed(1) + '|' + rx.toFixed(1) + '|' + a.k;
  if (tideCache.key === key) return tideCache;
  const S = 4, k = a.k, ry = SHORE.ry, cy = SHORE.cy, [sx, sy] = TIDE_STRETCH, ox = ISLAND.x;
  const X0 = cx - rx - 24, X1 = cx + rx + 24, Y0 = cy - ry - 12, Y1 = cy + ry * sy + 16;
  const w = Math.ceil((X1 - X0) * S), h = Math.ceil((Y1 - Y0) * S);
  const mk = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.setTransform(S, 0, 0, S, -X0 * S, -Y0 * S); return [c, g]; };
  // where it shows: out to past the stretched surf, fading into the real sea...
  const [m, g] = mk();
  g.filter = `blur(${2.5 * S}px)`; g.fillStyle = '#000';
  g.beginPath(); g.ellipse(cx, cy + 1, rx + (ISLAND.rx * (sx - 1)) + 9, ry * sy + 6, 0, 0, TAU); g.fill();
  // ...but not over the real sand (a soft seam, sand on sand)...
  g.globalCompositeOperation = 'destination-out'; g.filter = `blur(${1 * S}px)`;
  g.beginPath(); g.ellipse(cx, cy, rx - 2.5, ry - 1.2, 0, 0, TAU); g.fill();
  // ...and only round the front and the ends
  g.filter = 'none'; g.globalCompositeOperation = 'destination-in';
  const back = g.createLinearGradient(0, cy - TIDE_BACK[0], 0, cy - TIDE_BACK[1]);
  back.addColorStop(0, 'rgba(0,0,0,0)'); back.addColorStop(1, '#000');
  g.fillStyle = back; g.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  // On a washed-away island the left end is the flood's new beach: the painting's old left end
  // would be in the wrong place, so the stretched beach starts a little right of it.
  if (W.island.damage > 0.05) {
    const xs = cx - rx, lf = g.createLinearGradient(xs + 4, 0, xs + 22, 0);
    lf.addColorStop(0, 'rgba(0,0,0,0)'); lf.addColorStop(1, '#000');
    g.fillStyle = lf; g.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  }
  // the painting, stretched about the island's middle
  const [c, cg] = mk();
  cg.translate(ox, cy); cg.scale(sx, sy); cg.translate(-ox, -cy);
  cg.drawImage(im, ISLAND.x - a.island.cx / k, ISLAND.y - a.island.cy / k, a.size[0] / k, a.size[1] / k);
  cg.setTransform(1, 0, 0, 1, 0, 0); cg.globalCompositeOperation = 'destination-in'; cg.drawImage(m, 0, 0);
  return Object.assign(tideCache, { key, canvas: c, X0, Y0, w: X1 - X0, h: Y1 - Y0 });
}
// Low tide: the sea draws back and the beach is wider all round the front, with a glint of the
// water's edge sliding in and out.
function drawLowTide(ctx, t) {
  if (W.tide !== 'low') return;
  const xs = W.island.damage > 0.05 ? shoreX(W.island.damage) : ISLAND.x - ISLAND.rx;
  const cx = (xs + SHORE.right) / 2, rx = (SHORE.right - xs) / 2;
  const L = lowTideLayer(cx, rx);
  if (L) ctx.drawImage(L.canvas, L.X0, L.Y0, L.w, L.h);
}

/* ------------------------------------------------------------ the sand mask */
// Which parts of the island are sand (or palm, grass, rocks) and which are sea, read off the scene as
// it is drawn right now: Marco's painting, with the flood over a washed-away island and the wider
// beach of low tide on top. Sand is warm (red well above blue); sea and surf foam are not. Kept per
// scene, tide and amount of damage. onLand(x, y) answers for a world point; swimmers use it to stay
// off the beach (see keepAtSea), the lint to catch any that don't, and ?qa=1 shows it (M key).
const LAND_S = 2, LAND_WARM = 18;   // mask cells per world unit; how much redder than blue sand is
const landCache = { key: null };
function landMask() {
  const a = art(), im = a && a.backdropImg; if (!im || !im.complete || !im.naturalWidth) return null;
  const d = W.island.damage > 0.05 ? Math.round(W.island.damage) : 0;
  const key = W.time + '|' + W.tide + '|' + d + '|' + a.k;
  if (landCache.key === key) return landCache;
  const X0 = ISLAND.x - SHORE.surfRx - 24, X1 = SHORE.right + 30, Y0 = SHORE.cy - 30, Y1 = SHORE.cy + 34;
  const w = Math.ceil((X1 - X0) * LAND_S), h = Math.ceil((Y1 - Y0) * LAND_S);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.setTransform(LAND_S, 0, 0, LAND_S, -X0 * LAND_S, -Y0 * LAND_S);
  g.drawImage(im, ISLAND.x - a.island.cx / a.k, ISLAND.y - a.island.cy / a.k, a.size[0] / a.k, a.size[1] / a.k);
  const keepInk = INK; INK = null;
  drawFlood(g, 0); drawLowTide(g, 0);
  INK = keepInk;
  const px = g.getImageData(0, 0, w, h).data, land = new Uint8Array(w * h);
  // everything at or above the horizon is sky and far sea, never land
  for (let i = 0, j = 0; i < land.length; i++, j += 4) land[i] = px[j] - px[j + 2] > LAND_WARM ? 1 : 0;
  // the palm's crown and the sky behind are no concern: only rows near the beach count
  for (let y = 0; y < h; y++) if (Y0 + y / LAND_S < HORIZON + 1) land.fill(0, y * w, (y + 1) * w);
  return Object.assign(landCache, { key, X0, Y0, X1, Y1, w, h, land, canvas: null });
}
function onLand(x, y) {
  const m = landMask(); if (!m || x < m.X0 || x >= m.X1 || y < m.Y0 || y >= m.Y1) return false;
  const i = Math.floor((y - m.Y0) * LAND_S) * m.w + Math.floor((x - m.X0) * LAND_S);
  return m.land[i] === 1;
}
// A point moved out from the island's middle until it is in the sea, with room to spare (margin).
function keepAtSea(x, y, margin = 4) {
  if (!onLand(x, y)) return { x, y };
  const cx = W.island.damage > 0.05 ? (shoreX(W.island.damage) + SHORE.right) / 2 : ISLAND.x;
  let ux = (x - cx) / SHORE.surfRx, uy = (y - SHORE.cy) / SHORE.surfRy; const l = Math.hypot(ux, uy) || 1;
  ux /= l; uy /= l;
  for (let k = 0.5; k < 80; k += 0.5) {
    const px = x + ux * k * SHORE.surfRx / SHORE.surfRy * 0.6, py = y + uy * k * 0.25;
    if (!onLand(px, py)) return { x: px + Math.sign(ux || 1) * margin, y: py };
  }
  return { x, y };
}
// The mask as a picture (for ?qa=1 and the lint's debugging): land tinted red.
function landPicture() {
  const m = landMask(); if (!m) return null;
  if (m.canvas) return m;
  const c = document.createElement('canvas'); c.width = m.w; c.height = m.h;
  const g = c.getContext('2d'), img = g.createImageData(m.w, m.h);
  for (let i = 0; i < m.land.length; i++) if (m.land[i]) { img.data[i * 4] = 255; img.data[i * 4 + 1] = 40; img.data[i * 4 + 2] = 40; img.data[i * 4 + 3] = 110; }
  g.putImageData(img, 0, 0); m.canvas = c;
  return m;
}

/* --------------------------------------------------------------- visitors */
// Passers-by that come and go on their own, whatever Wilson is doing: a gull crossing the sky,
// a dolphin leaping far out, a plane far too high up to see him. Independent of the episodes,
// so the same activity looks a little different every time.
let visitorTimer = 12;
const VISITORS = [
  { kind: 'gull', weight: 3 }, { kind: 'dolphin', weight: 2, night: false }, { kind: 'plane', weight: 1 },
  // the gull from Doctor on Call, still wrapped up, drifting by far out: only in everyday life
  { kind: 'mummy', weight: 1.5, when: () => W.state.mummy_gull && current && current.kind === 'everyday' && !W.visitors.some(v => v.kind === 'mummy') }
];
function spawnVisitor() {
  const night = W.time === 'night';
  const pool = VISITORS.filter(v => !(night && v.night === false) && !(!night && v.day === false) && (!v.when || v.when()));
  if (!pool.length) return;
  let r = Math.random() * pool.reduce((a, v) => a + v.weight, 0), v = pool[0];
  for (const o of pool) { r -= o.weight; if (r <= 0) { v = o; break; } }
  const dir = Math.random() < 0.5 ? -1 : 1, x0 = dir > 0 ? view.left - 15 : view.right + 15;
  // weather and wildlife (wildlife.js) bring their own spawn, update and draw
  if (v.spawn) { const o = v.spawn(dir, x0); if (o) { o.kind = v.kind; o.def = v; W.visitors.push(o); } return; }
  if (v.kind === 'gull') W.visitors.push({ kind: 'gull', x: x0, y: lerp(view.top + 12, HORIZON - 25, Math.random()), dir, vx: dir * lerp(14, 22, Math.random()), phase: 0, k: lerp(0.6, 1.1, Math.random()), life: 60 });
  if (v.kind === 'plane') W.visitors.push({ kind: 'plane', x: x0, y: view.top + 8 + Math.random() * 14, dir, vx: dir * 9, life: 90 });
  if (v.kind === 'mummy') W.visitors.push({ kind: 'mummy', sit: 1, float: true, bandage: 2, x: x0, y: HORIZON + 6 + Math.random() * 8, dir: -dir, vx: dir * lerp(2.5, 4, Math.random()), phase: 0, k: 0.55, life: 200 });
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
    if (v.def) v.def.update(v, dt);
    if (v.kind === 'mummy') v.x += v.vx * dt;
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
    if (v.def) { if (!v.def.front) v.def.draw(ctx, C, v); }
    else if (v.kind === 'gull' || v.kind === 'mummy') drawGull(ctx, C, v);
    else if (v.kind === 'dolphin') drawDolphin(ctx, C, v);
    else if (v.kind === 'plane') {
      const col = W.time === 'night' ? '#8a93a8' : '#e8ecf2', d = v.dir;
      ell(ctx, v.x, v.y, 3.2, 0.55, col); line(ctx, v.x - d * 0.4, v.y, v.x - d * 1.6, v.y + 1.4, 0.5, col); line(ctx, v.x - d * 2.6, v.y, v.x - d * 3.2, v.y - 1.1, 0.4, col);
      if (W.time === 'night' && Math.sin(W.t * 6) > 0.6) ell(ctx, v.x + d * 0.4, v.y + 0.5, 0.35, 0.35, '#ff5050');
      else if (W.time !== 'night') { ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 0.4; ctx.beginPath(); ctx.moveTo(v.x - d * 3, v.y); ctx.lineTo(v.x - d * 30, v.y + 0.3); ctx.stroke(); }
    }
  }
  drawWildlifeBack(ctx, C);   // the whale, a story's rainbow (wildlife.js)
}
