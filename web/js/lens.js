'use strict';
/* Castaway Wilson - rain on the lens.

   When it really pours (W.weather.rain above about 0.45) the screen itself gets wet, as if we were
   watching from behind a pane of glass: drops land and bead up, neighbours merge, and once a drop is
   heavy enough it lets go and runs down, in fits and starts, some fast and some slow, swallowing the
   beads in its way and leaving a wet streak and a trail of tiny droplets behind it. Every drop is a
   little lens: it shows the scene behind it upside down and squeezed, with a dark rim, a bright
   caustic at the bottom and a glint of light on top. In a real downpour the whole view goes soft and
   watery as well. When the rain stops the runners finish their run and the beads slowly dry off.

   Everything lives in screen space (fractions of the canvas height), drawn last, over the finished
   frame. ?lens=1 forces it on for testing (with ?lens=0.5 for a lighter shower). */

const LENS = { wet: 0, drops: [], streaks: [], snap: null, haze: null, t: 0 };
const LENS_FORCE = params.has('lens') ? clamp(Number(params.get('lens')) || 1, 0, 1) : null;
const LENS_MAX = 520;
// a fine mist of tiny droplets that settles on the glass as it gets wetter (fixed spots, so it builds up)
const LENS_MIST = Array.from({ length: 900 }, () => ({ x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 1.3, a: 0.25 + Math.random() * 0.5 }));

function lensTarget() {
  if (LENS_FORCE != null) return LENS_FORCE;
  const r = W.weather.rain || 0;
  // a story's storm cloud pouring right over the island counts too (The Drought's cloudburst)
  const c = W.bubbles && W.bubbles.wilson, cloud = c && c.free ? clamp(((c.rain || 0) - 2) / 4, 0, 1) * clamp(c.storm || 0, 0, 1) : 0;
  return Math.max(clamp((r - 0.45) / 0.45, 0, 1), cloud);
}
function resetLens() { LENS.wet = 0; LENS.drops.length = 0; LENS.streaks.length = 0; }

// A new drop at (x, y) in screen units (x across in units of the height, y down, 0..1).
function lensDrop(x, y, r) {
  const d = { x, y, r, vy: 0, vx: 0, stuck: 0, run: false, trail: 0, wob: rnd() * 9, born: LENS.t, path: [], sq: lerp(0.86, 1.04, rnd()), rot: (rnd() - 0.5) * 0.6 };
  // landing on a drop already there: they merge into one, bigger
  for (const o of LENS.drops) {
    if (Math.hypot(o.x - x, o.y - y) < (o.r + r) * 0.9) { mergeDrops(o, d); return o; }
  }
  LENS.drops.push(d); return d;
}
function mergeDrops(into, other) {
  const a = into.r * into.r, b = other.r * other.r;
  into.x = (into.x * a + other.x * b) / (a + b); into.y = (into.y * a + other.y * b) / (a + b);
  into.r = Math.sqrt(a + b);
}

function updateLens(dt) {
  LENS.t += dt;
  const target = lensTarget(), aspect = view.pw && view.ph ? view.pw / view.ph : 16 / 9;
  // the glass gets wet faster than it dries
  LENS.wet += (target - LENS.wet) * Math.min(1, dt * (target > LENS.wet ? 0.6 : 0.12));
  const wet = LENS.wet, drops = LENS.drops;
  if (wet < 0.01 && !drops.length && !LENS.streaks.length) return;
  // new drops hitting the glass: mostly small, now and then a big fat one
  const rate = target * 85;
  for (let n = rate * dt + rnd(); n >= 1; n--) {
    const big = rnd() < 0.1, r = big ? lerp(0.014, 0.024, rnd()) : 0.0026 + Math.pow(rnd(), 2.2) * 0.011;
    lensDrop(rnd() * aspect, rnd() * 1.05 - 0.05, r);
  }
  // a full pane: the smallest beads give way (they would have been swept up by new drops anyway)
  for (let k = 0; drops.length > LENS_MAX && k < 40; k++) { const j = Math.floor(rnd() * drops.length); if (!drops[j].run && drops[j].r < 0.007) drops.splice(j, 1); }
  const wind = (W.weather.wind || 0) * 0.04;
  for (let i = drops.length - 1; i >= 0; i--) {
    const d = drops[i];
    // heavy enough, and it lets go
    if (!d.run && d.r > 0.0135 && rnd() < dt * (d.r - 0.013) * 600) d.run = true;
    if (d.run) {
      if (d.stuck > 0) d.stuck -= dt;
      else {
        // speed grows with size; a drop catches on the glass now and then and stops for a moment
        const want = clamp((d.r - 0.01) * 20, 0.035, 0.42);
        d.vy += (want - d.vy) * Math.min(1, dt * 6);
        if (rnd() < dt * 1.6 * (0.02 / d.r)) { d.stuck = lerp(0.08, 0.7, rnd()); d.vy *= 0.2; }
        const wob = Math.sin(LENS.t * 3 + d.wob) * 0.012 * d.vy;
        const ox = d.x, oy = d.y;
        d.x += (wob + wind * d.vy) * dt * 8; d.y += d.vy * dt;
        d.trail += Math.hypot(d.x - ox, d.y - oy);
        d.path.push({ x: d.x, y: d.y, t: LENS.t }); if (d.path.length > 60) d.path.shift();
        // leaving droplets behind as it goes, and losing a little of itself to each
        if (d.trail > d.r * 1.6) {
          d.trail = 0;
          if (rnd() < 0.75) { const tr = d.r * lerp(0.18, 0.38, rnd()); LENS.drops.push({ x: d.x + (rnd() - 0.5) * d.r * 1.2, y: d.y - d.r * 1.2, r: tr, vy: 0, vx: 0, stuck: 0, run: false, trail: 0, wob: rnd() * 9, born: LENS.t, path: [], sq: lerp(0.85, 1, rnd()), rot: (rnd() - 0.5) * 0.6 }); d.r = Math.sqrt(Math.max(0, d.r * d.r - tr * tr)); }
        }
        // swallowing whatever it runs into
        for (let j = drops.length - 1; j >= 0; j--) {
          const o = drops[j]; if (o === d || o.born > LENS.t - 0.15) continue;
          if (Math.abs(o.y - d.y) < d.r + o.r && Math.hypot(o.x - d.x, o.y - d.y) < (d.r + o.r) * 0.85) { mergeDrops(d, o); drops.splice(j, 1); if (j < i) i--; }
        }
        if (d.r < 0.008) { d.run = false; d.vy = 0; }
      }
    }
    // drying off once the rain has gone
    if (target < 0.05) d.r -= dt * 0.0004 * (d.run ? 0.3 : 1);
    if (d.y - d.r > 1.05 || d.r <= 0.0008) {
      if (d.path.length > 3) LENS.streaks.push({ path: d.path, r: d.r, t: LENS.t });
      drops.splice(i, 1);
    } else if (d.run && d.path.length > 50 && rnd() < dt * 2) { LENS.streaks.push({ path: d.path.slice(0, 40), r: d.r, t: LENS.t }); d.path = d.path.slice(40); }
  }
  for (let i = LENS.streaks.length - 1; i >= 0; i--) if (LENS.t - LENS.streaks[i].t > 3) LENS.streaks.splice(i, 1);
}

/* ---------------------------------------------------------------- drawing */
function lensCanvas(c, w, h) { if (!c || c.width !== w || c.height !== h) { c = document.createElement('canvas'); c.width = w; c.height = h; } return c; }
function drawLens(out) {
  const wet = LENS.wet, drops = LENS.drops;
  if (wet < 0.01 && !drops.length && !LENS.streaks.length) return;
  const W_ = out.canvas.width, H = out.canvas.height;
  // the finished frame, to look through
  LENS.snap = lensCanvas(LENS.snap, W_, H);
  const sc = LENS.snap.getContext('2d'); sc.setTransform(1, 0, 0, 1, 0, 0); sc.drawImage(out.canvas, 0, 0);
  out.save(); out.setTransform(1, 0, 0, 1, 0, 0);
  // a downpour softens the whole view: a blurred copy laid over it, and a cool watery sheen
  if (wet > 0.02) {
    const hw = Math.max(16, Math.round(W_ / 10)), hh = Math.max(9, Math.round(H / 10));
    LENS.haze = lensCanvas(LENS.haze, hw, hh);
    const hc = LENS.haze.getContext('2d'); hc.imageSmoothingEnabled = true; hc.drawImage(LENS.snap, 0, 0, hw, hh);
    out.imageSmoothingEnabled = true; out.imageSmoothingQuality = 'low';   // bilinear is soft enough at this alpha, and four times cheaper
    out.globalAlpha = 0.42 * wet; out.drawImage(LENS.haze, 0, 0, W_, H);
    out.globalAlpha = 0.07 * wet; out.fillStyle = '#b8cce0'; out.fillRect(0, 0, W_, H);
    out.globalAlpha = 1;
  }
  // a sheet of water running down the glass bends the view: thin bands of the picture slide
  // to and fro, slowly, out of step with each other
  if (wet > 0.3) {
    const band = Math.max(3, Math.round(H / 140)), amp = (wet - 0.3) / 0.7 * H * 0.0035;
    out.globalAlpha = 0.55;
    for (let y = 0; y < H; y += band) {
      const off = Math.sin(y * 0.021 + LENS.t * 1.3) * amp + Math.sin(y * 0.057 - LENS.t * 0.7) * amp * 0.6;
      out.drawImage(LENS.snap, 0, y, W_, band, off, y, W_, band);
    }
    out.globalAlpha = 1;
  }
  // the mist: fixed specks, painted once per screen size and faded in with the wet
  if (!LENS.mist || LENS.mist.width !== W_ || LENS.mist.height !== H) {
    LENS.mist = lensCanvas(null, W_, H);
    const mc = LENS.mist.getContext('2d'), px = H / 1080;
    for (const m of LENS_MIST) {
      const x = m.x * W_, y = m.y * H, r = m.r * px * 1.4;
      mc.fillStyle = `rgba(0,0,0,${0.18 * m.a})`; mc.beginPath(); mc.arc(x, y - r * 0.3, r, 0, TAU); mc.fill();
      mc.fillStyle = `rgba(255,255,255,${0.35 * m.a})`; mc.beginPath(); mc.arc(x, y + r * 0.25, r * 0.7, 0, TAU); mc.fill();
    }
  }
  out.globalAlpha = Math.min(1, wet * 1.2); out.drawImage(LENS.mist, 0, 0); out.globalAlpha = 1;
  // wet streaks where runners have been: the glass a touch clearer and brighter along them
  for (const s of LENS.streaks.concat(drops.filter(d => d.run && d.path.length > 2).map(d => ({ path: d.path, r: d.r, t: LENS.t })))) {
    const age = clamp(1 - (LENS.t - s.t) / 3, 0, 1); if (age <= 0) continue;
    out.lineCap = 'round'; out.lineJoin = 'round';
    out.beginPath(); s.path.forEach((p, i) => i ? out.lineTo(p.x * H, p.y * H) : out.moveTo(p.x * H, p.y * H));
    out.strokeStyle = `rgba(255,255,255,${0.035 * age})`; out.lineWidth = Math.max(1, s.r * H * 0.7); out.stroke();
    out.strokeStyle = `rgba(0,0,0,${0.04 * age})`; out.lineWidth = Math.max(0.5, s.r * H * 0.25); out.stroke();
  }
  for (const d of drops) drawLensDrop(out, d, H);
  out.restore();
}
// A drop on glass sags: flatter on top, fuller at the bottom.
function lensDropPath(c, x, y, rx, ry) {
  c.beginPath(); c.moveTo(x - rx, y);
  c.bezierCurveTo(x - rx, y - ry * 0.75, x - rx * 0.45, y - ry * 0.95, x, y - ry * 0.92);
  c.bezierCurveTo(x + rx * 0.45, y - ry * 0.95, x + rx, y - ry * 0.75, x + rx, y);
  c.bezierCurveTo(x + rx, y + ry * 0.75, x + rx * 0.5, y + ry * 1.08, x, y + ry * 1.08);
  c.bezierCurveTo(x - rx * 0.5, y + ry * 1.08, x - rx, y + ry * 0.75, x - rx, y);
}
// The light on a drop (rim, caustic, glints) is the same for every drop, so it is painted once
// into a sprite and stretched to each drop. bead: true adds a pale body for drops too small to
// show a picture.
const LENS_SPR = { S: 128, cx: 64, cy: 62, R: 52 };
function lensSprite(bead) {
  const { S, cx, cy, R } = LENS_SPR, c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d');
  g.save(); lensDropPath(g, cx, cy, R, R); g.clip();
  if (bead) { g.fillStyle = 'rgba(200,216,238,0.16)'; g.fillRect(0, 0, S, S); }
  // dark round the top edge where the light bends away
  const rim = g.createRadialGradient(cx, cy - R * 0.15, R * 0.55, cx, cy, R * 1.02);
  rim.addColorStop(0, 'rgba(0,0,0,0)'); rim.addColorStop(0.82, 'rgba(0,0,0,0.05)'); rim.addColorStop(1, `rgba(0,0,0,${bead ? 0.42 : 0.32})`);
  g.fillStyle = rim; g.fillRect(0, 0, S, S);
  // the light gathered at the bottom
  const ca = g.createRadialGradient(cx, cy + R * 0.7, 0, cx, cy + R * 0.7, R * 0.75);
  ca.addColorStop(0, 'rgba(255,255,255,0.30)'); ca.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = ca; g.fillRect(0, 0, S, S);
  g.restore();
  // a glint up and to the left, and a tiny one opposite
  g.fillStyle = 'rgba(255,255,255,0.78)'; g.beginPath(); g.ellipse(cx - R * 0.38, cy - R * 0.45, R * 0.16, R * 0.09, -0.7, 0, TAU); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.42)'; g.beginPath(); g.arc(cx + R * 0.35, cy + R * 0.45, R * 0.07, 0, TAU); g.fill();
  return c;
}
// One drop: the view through it (flipped and squeezed, as a drop on glass does), then the light.
function drawLensDrop(out, d, H) {
  const x = d.x * H, y = d.y * H, R = d.r * H;
  if (R < 0.6) return;
  const fall = d.run && d.stuck <= 0 ? clamp(d.vy / 0.3, 0, 1) : 0;
  const rx = R * (1 - 0.12 * fall), ry = R * (d.sq || 1) * (1 + 0.22 * fall);   // a running drop pulls long
  const big = R >= H * 0.0075 || d.run;
  if (big) {
    out.save();
    lensDropPath(out, x, y, rx, ry);
    if (fall > 0.1) { out.moveTo(x - rx * 0.7, y - ry * 0.4); out.quadraticCurveTo(x, y - ry * (1.5 + fall), x + rx * 0.7, y - ry * 0.4); }   // its tail
    out.clip();
    // what it sees: a wide patch of the scene around it, upside down
    const span = R * 4.2;
    out.translate(x, y); out.scale(1, -1);
    out.drawImage(LENS.snap, clamp(x - span / 2, 0, LENS.snap.width - span), clamp(y - span / 2, 0, LENS.snap.height - span), span, span, -rx * 1.05, -ry * 1.05, rx * 2.1, ry * 2.1);
    out.restore();
  }
  const spr = big ? (LENS.sprShade = LENS.sprShade || lensSprite(false)) : (LENS.sprBead = LENS.sprBead || lensSprite(true));
  const { S, cx, cy, R: R0 } = LENS_SPR, sx = rx / R0, sy = ry / R0;
  out.drawImage(spr, x - cx * sx, y - cy * sy, S * sx, S * sy);
}
