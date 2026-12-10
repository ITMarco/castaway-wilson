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
  if (f.state === 'rest' && f.x < e + 4) { f.x = islandX(102); f.y = GROUND - restHeight(f); f.water = null; }
  if (g.x < e + 6 && g.x > ISLAND.x - SHORE.surfRx) g.x = islandX(157);
  // never standing on Forest
  if (f.state === 'rest' && Math.abs(g.x - f.x) < 9) g.x = f.x + 12 < SAND_RIGHT ? f.x + 12 : f.x - 12;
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
  if (f.state !== 'hidden') {
    // held, it is a hand's length (smaller than his head); eaten, it loses a bite at a time from the
    // head end until only the bones are left
    const held = f.state === 'held', hf = held ? heldFood(f) : null, a = held ? hf : at(f), n = f.bites || 0;
    const wig = Math.sin(W.t * 18) * (held && !hf.eating && !f.cooked ? 0.35 : 0.04);
    inked(ctx, () => scaled(ctx, a.x, a.y, () => {
      if (held && hf.eating) ctx.scale(hf.d, 1); else ctx.rotate((held ? Math.PI / 2 : 0) + wig);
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
const tideCache = { key: null };
function lowTideLayer(cx, rx) {
  const a = art(), im = a.backdropImg; if (!im.complete || !im.naturalWidth) return null;
  const key = W.time + '|' + cx.toFixed(1) + '|' + rx.toFixed(1) + '|' + a.k;
  if (tideCache.key === key) return tideCache;
  const S = 4, k = a.k, ry = SHORE.ry, cy = SHORE.cy;
  const X0 = cx - rx - 16, X1 = cx + rx + 16, Y0 = cy - ry - 16, Y1 = cy + ry + 14;
  const w = Math.ceil((X1 - X0) * S), h = Math.ceil((Y1 - Y0) * S);
  const mk = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.setTransform(S, 0, 0, S, -X0 * S, -Y0 * S); return [c, g]; };
  // the band: soft on the sea side, tucked just under the painted beach on the inside
  const [m, g] = mk();
  g.filter = `blur(${2.2 * S}px)`; g.fillStyle = '#000';
  g.beginPath(); g.ellipse(cx, cy + 0.6, rx + 8.5, ry + 5.2, 0, 0, TAU); g.fill();
  g.globalCompositeOperation = 'destination-out'; g.filter = `blur(${0.8 * S}px)`;
  g.beginPath(); g.ellipse(cx, cy, rx - 1.5, ry - 0.8, 0, 0, TAU); g.fill();
  // ...and not over what the painting has standing on the far side of the island (the foot of the
  // palm, the grass, the rocks): anything there that is not sea stays in front of the band.
  const land = paintedLand(a, im, X0, Y0, X1, Y1, w, h, S, cx - rx);
  g.filter = `blur(${0.35 * S}px)`; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(land.canvas, 0, 0); g.filter = 'none';
  // filled with the painting's own sand colour (averaged from a patch left of the palm), with a fine grain
  const px = a.island.cx - a.island.rx * 0.62, py = a.island.cy + a.island.rx * 0.01, pw = a.island.rx * 0.36, ph = a.island.rx * 0.09;
  const one = document.createElement('canvas'); one.width = one.height = 1;
  const og = one.getContext('2d', { willReadFrequently: true }); og.drawImage(im, px, py, pw, ph, 0, 0, 1, 1);
  const [r, gg, b] = og.getImageData(0, 0, 1, 1).data;
  const [c, cg] = mk();
  cg.fillStyle = `rgb(${r},${gg},${b})`; cg.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  for (let i = 0; i < 1400; i++) { const u = (Math.sin(i * 12.9898) * 43758.5453 % 1 + 1) % 1, v = (Math.sin(i * 78.233) * 12543.11 % 1 + 1) % 1; cg.fillStyle = i % 2 ? 'rgba(255,255,255,0.10)' : 'rgba(60,40,20,0.10)'; cg.fillRect(X0 + u * (X1 - X0), Y0 + v * (Y1 - Y0), 0.25, 0.18); }
  // wet: darker and a little cooler, wettest at the water's edge
  cg.globalCompositeOperation = 'multiply';
  const wet = cg.createRadialGradient(cx, cy, rx * 0.95, cx, cy, rx + 9);
  wet.addColorStop(0, W.time === 'night' ? '#b8bccc' : '#d8c8b4'); wet.addColorStop(1, W.time === 'night' ? '#8a92aa' : '#a8a0a0');
  cg.save(); cg.translate(cx, cy); cg.scale(1, (ry + 5) / (rx + 8.5)); cg.translate(-cx, -cy); cg.fillStyle = wet; cg.fillRect(X0, Y0 - 100, X1 - X0, Y1 - Y0 + 200); cg.restore();
  cg.globalCompositeOperation = 'destination-in'; cg.setTransform(1, 0, 0, 1, 0, 0); cg.drawImage(m, 0, 0);
  return Object.assign(tideCache, { key, canvas: c, X0, Y0, w: X1 - X0, h: Y1 - Y0, S, land });
}
// Where the painting shows land rather than sea, behind the island's middle (world y above the
// walking line) and right of where the sand starts today. Sea is blue; sand, trunk, grass and rocks are
// warmer. Thin specks (the surf's sandy shallows) are eroded away; solid things are grown a little.
function paintedLand(a, im, X0, Y0, X1, Y1, w, h, S, xs) {
  const k = a.k, c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(im, a.island.cx + (X0 - ISLAND.x) * k, a.island.cy + (Y0 - ISLAND.y) * k, (X1 - X0) * k, (Y1 - Y0) * k, 0, 0, w, h);
  const img = g.getImageData(0, 0, w, h), d = img.data, n = w * h;
  const yMax = Math.round((SHORE.cy - Y0) * S), xMin = Math.round((xs + 1 - X0) * S);
  let m = new Uint8Array(n);
  for (let y = 0; y < Math.min(h, yMax); y++) for (let x = Math.max(0, xMin); x < w; x++) {
    const i = (y * w + x) * 4; if (Math.max(d[i], d[i + 1]) - d[i + 2] > 12) m[y * w + x] = 1;
  }
  const morph = (src, r, all) => { const o = new Uint8Array(n);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let v = all ? 1 : 0;
      for (let dy = -r; dy <= r && v === (all ? 1 : 0); dy++) for (let dx = -r; dx <= r; dx++) {
        const yy = y + dy, xx = x + dx, s = (yy < 0 || yy >= h || xx < 0 || xx >= w) ? 0 : src[yy * w + xx];
        if (all ? !s : s) { v = all ? 0 : 1; break; }
      }
      o[y * w + x] = v;
    }
    return o; };
  m = morph(morph(m, 2, true), 4, false);   // open: drop specks, then grow back a little wider
  for (let i = 0; i < n; i++) { d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = 0; d[i * 4 + 3] = m[i] ? 255 : 0; }
  g.putImageData(img, 0, 0);
  return { canvas: c, mask: m, w, h };
}
// Is world point (x, y) on something the painting has standing there (see paintedLand)?
function onPaintedLand(L, x, y) {
  const px = Math.round((x - L.X0) * L.S), py = Math.round((y - L.Y0) * L.S);
  return px >= 0 && py >= 0 && px < L.land.w && py < L.land.h && L.land.mask[py * L.land.w + px] === 1;
}
// Low tide: the sea draws back and leaves a band of wet sand around the island, with the surf further out.
function drawLowTide(ctx, t) {
  if (W.tide !== 'low') return;
  const xs = W.island.damage > 0.05 ? shoreX(W.island.damage) : ISLAND.x - ISLAND.rx;
  const cx = (xs + SHORE.right) / 2, rx = (SHORE.right - xs) / 2, night = W.time === 'night';
  ctx.save();
  // Wet sand: the painting's own sand, darkened where the sea has just left it, fading out softly
  // towards the water (made once per scene and kept).
  const L = lowTideLayer(cx, rx);
  if (L) ctx.drawImage(L.canvas, L.X0, L.Y0, L.w, L.h);
  // a few pebbles left behind by the sea
  for (let i = 0; i < 9; i++) {
    const u = Math.PI * (0.62 + i * 0.09) + (i % 2) * Math.PI * 0.95;
    ell(ctx, cx + Math.cos(u) * (rx + 5), SHORE.cy + Math.sin(u) * (SHORE.ry + 3.5), 0.7, 0.35, night ? '#4a4a5a' : '#9a8668');
  }
  ctx.restore();
  // the surf, broken up so it laps rather than outlines: patches of uneven length, some faint, and
  // none across the palm's foot or the rocks behind the island
  ctx.lineWidth = 0.5;
  for (let i = 0; i < 60; i++) {
    const h1 = (Math.sin(i * 12.9898) * 43758.5453 % 1 + 1) % 1, h2 = (Math.sin(i * 78.233) * 12543.11 % 1 + 1) % 1;
    const u0 = (i + h2 * 0.4) / 60 * TAU, u1 = u0 + (0.25 + 0.6 * h1) / 60 * TAU, um = (u0 + u1) / 2;
    const lap = 0.8 * Math.sin(t * 1.5) + 0.4 * Math.sin(u0 * 7 + t * 2.5), ex = rx + 10 + lap, ey = SHORE.ry + 6 + lap * 0.3;
    if (L && onPaintedLand(L, cx + Math.cos(um) * ex, SHORE.cy + 0.6 + Math.sin(um) * ey)) continue;
    const a = (0.12 + 0.4 * (0.5 + 0.5 * Math.sin(u0 * 5 + t * 1.2))) * (0.55 + 0.45 * h2);
    ctx.strokeStyle = night ? `rgba(220,232,255,${a})` : `rgba(255,255,255,${a + 0.1})`;
    ctx.beginPath();
    ctx.ellipse(cx, SHORE.cy + 0.6, ex, ey, 0, u0, u1); ctx.stroke();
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
