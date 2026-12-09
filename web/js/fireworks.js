'use strict';
/* Castaway Wilson - things in the night sky: a rescue flare that bursts into words, and fireworks.
   W.sky.flares are shells on their way up (a flare from Wilson's gun, or a rocket from the ship);
   each bursts at the top into a ring of coloured sparks. A flare with "text" bursts into sparks
   that fly out into the shape of those words, hang there twinkling, then drift down and go out. */

const SPARK_COLS = ['#ff5a4a', '#ffd34a', '#7dff8a', '#6ad7ff', '#ff7ae0', '#ffffff', '#ffa04a'];

function resetSky() { W.sky = { flares: [], letters: [], glow: 0 }; }

// Points on the shape of some words, as sparks would make them: the text drawn small on a spare
// canvas, then sampled on a grid. Width in world units; cached per text.
const SPARK_TEXT = {};
function textPoints(str, width) {
  if (!SPARK_TEXT[str]) {
    const c = document.createElement('canvas'), x = c.getContext('2d'), fs = 28;
    x.font = `bold ${fs}px Arial, Helvetica, sans-serif`;
    const w = Math.ceil(x.measureText(str).width) + 4; c.width = w; c.height = fs + 8;
    x.font = `bold ${fs}px Arial, Helvetica, sans-serif`; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText(str, 2, c.height / 2);
    const d = x.getImageData(0, 0, c.width, c.height).data, pts = [], step = 3;
    for (let y = 0; y < c.height; y += step) for (let i = 0; i < c.width; i += step) if (d[(y * c.width + i) * 4 + 3] > 140) pts.push([i / w - 0.5, (y - c.height / 2) / w]);
    SPARK_TEXT[str] = pts;
  }
  return SPARK_TEXT[str].map(([u, v]) => ({ x: u * width, y: v * width }));
}

// A shell from (x, y) up to height "top" over about "time" seconds. kind 'flare' (red, smoky
// trail) or 'rocket' (sparkling trail); "text" for the words a flare writes when it bursts.
function launchShell(o) {
  const time = o.time || 1.4, vy = -(o.y - o.top) / time * 1.6;   // slowing as it climbs
  W.sky.flares.push({ kind: o.kind || 'rocket', x: o.x, y: o.y, vx: o.vx || 0, vy, g: -vy / time * 0.75, t: 0, time, text: o.text, col: o.col });
}
function burst(f) {
  const col = f.col || (f.kind === 'flare' ? '#ff4a3a' : SPARK_COLS[Math.floor(rnd() * SPARK_COLS.length)]);
  const n = f.kind === 'flare' ? 22 : 30, sp = f.kind === 'flare' ? 34 : 46 + rnd() * 18;
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU + rnd() * 0.15, v = sp * (0.75 + rnd() * 0.35);
    W.parts.push({ k: 'spark', x: f.x, y: f.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.85, g: 26, life: 1.4 + rnd() * 0.5, max: 1.9, col, drag: 1.6 });
  }
  W.parts.push({ k: 'flash', x: f.x, y: f.y, life: 0.2, max: 0.2 });
  W.sky.glow = Math.max(W.sky.glow, f.kind === 'flare' ? 1 : 0.6);
  if (f.text) {
    // the sparks fly out into the words, kept on screen
    const width = Math.min(150, view.vw - 24), cx = clamp(f.x, view.left + width / 2 + 8, view.right - width / 2 - 8);
    for (const p of textPoints(f.text, width)) W.sky.letters.push({ x: f.x, y: f.y, x0: f.x, y0: f.y, tx: cx + p.x, ty: f.y + p.y, t: -rnd() * 0.15, ph: rnd() * TAU, vy: 0, col: f.col || SPARK_COLS[Math.floor(rnd() * 3)] });
  }
}
function updateSky(dt) {
  const S = W.sky; if (!S) return;
  for (let i = S.flares.length - 1; i >= 0; i--) {
    const f = S.flares[i]; f.t += dt;
    f.vy += f.g * dt; f.x += f.vx * dt; f.y += f.vy * dt;
    if (rnd() < dt * 30) W.parts.push(f.kind === 'flare'
      ? { k: 'smoke', x: f.x, y: f.y + 1, vx: (rnd() - 0.5) * 2, vy: 1, g: 0, life: 1.6, max: 1.6 }
      : { k: 'spark', x: f.x, y: f.y + 1, vx: (rnd() - 0.5) * 6, vy: 4 + rnd() * 6, g: 20, life: 0.45, max: 0.45, col: '#ffe9a0', drag: 0 });
    if (f.t >= f.time) { S.flares.splice(i, 1); burst(f); }
  }
  // word sparks: out to their place (0.7 s), twinkle there, then droop, fall and go out
  for (let i = S.letters.length - 1; i >= 0; i--) {
    const l = S.letters[i]; l.t += dt;
    if (l.t < 0.7) { const k = 1 - Math.pow(1 - clamp(l.t / 0.7, 0, 1), 3); l.x = lerp(l.x0, l.tx, k); l.y = lerp(l.y0, l.ty, k); }
    else if (l.t < 5.5) { l.y = l.ty + (l.t - 0.7) * 0.5; l.x = l.tx; }
    else { l.vy += 22 * dt; l.y += l.vy * dt; l.x += Math.sin(l.ph + l.t * 3) * dt * 2; }
    if (l.t > 7.5) S.letters.splice(i, 1);
  }
  S.glow = Math.max(0, S.glow - dt * 1.2);
}
function drawSky(ctx, C) {
  const S = W.sky; if (!S || INK) return;
  const night = W.time === 'night';
  // a burst lights the whole sky and sea for a moment
  if (S.glow > 0.01) { ctx.fillStyle = `rgba(255,210,170,${(night ? 0.16 : 0.06) * S.glow})`; ctx.fillRect(view.left, view.top, view.vw, view.vh); }
  for (const f of S.flares) {
    const red = f.kind === 'flare';
    ctx.globalAlpha = 0.35; ell(ctx, f.x, f.y, 2.6, 2.6, red ? '#ff6a4a' : '#ffe9a0'); ctx.globalAlpha = 1;
    ell(ctx, f.x, f.y, 0.9, 0.9, red ? '#fff0c0' : '#ffffff');
  }
  for (const l of S.letters) {
    if (l.t < 0) continue;
    const fade = l.t > 5.5 ? clamp(1 - (l.t - 5.5) / 2, 0, 1) : 1, tw = 0.6 + 0.4 * Math.sin(W.t * 18 + l.ph);
    ctx.globalAlpha = 0.3 * fade * tw; ell(ctx, l.x, l.y, 1.3, 1.3, l.col);
    ctx.globalAlpha = fade * (0.55 + 0.45 * tw); ell(ctx, l.x, l.y, 0.55, 0.55, l.t < 1.2 ? '#ffffff' : mixHex('#ffffff', l.col, 0.5));
    if (l.t > 5.5 && rnd() < 0.01) W.parts.push({ k: 'spark', x: l.x, y: l.y, vx: 0, vy: 6, g: 14, life: 0.4, max: 0.4, col: l.col, drag: 0 });
  }
  ctx.globalAlpha = 1;
}
// The flare gun's muzzle: on from his fist along the forearm.
function gunMuzzle() {
  const A = W.wilson.rig.parts && W.wilson.rig.parts.armNear;
  if (!A) return anchor('wilson.hand');
  const H = A.hand.P, vx = H.x - A.elbow.x, vy = H.y - A.elbow.y, l = Math.hypot(vx, vy) || 1;
  return { x: H.x + vx / l * 5.2 * WILSON_SCALE, y: H.y + vy / l * 5.2 * WILSON_SCALE };
}
// A stubby orange flare pistol, the fat barrel poking up out of his fist (drawn over the hand,
// the grip hidden in it).
function drawFlareGun(ctx, A) {
  const H = A.hand.P, S = WILSON_SCALE, vx = H.x - A.elbow.x, vy = H.y - A.elbow.y;
  const night = W.time === 'night', c = h => night ? mixHex(h, '#040818', 0.2) : h;
  ctx.save(); ctx.translate(H.x, H.y); ctx.rotate(Math.atan2(vy, vx));
  ctx.lineWidth = 0.32; ctx.strokeStyle = '#1a0e08';
  ctx.fillStyle = lin(ctx, 0, -1 * S, 0, 1 * S, [[0, c('#ffc27a')], [0.4, c('#ff7a22')], [1, c('#b8460f')]]);
  ctx.beginPath(); ctx.rect(0.7 * S, -0.95 * S, 3.6 * S, 1.9 * S); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.rect(4.3 * S, -1.1 * S, 0.7 * S, 2.2 * S); ctx.fill(); ctx.stroke();   // the muzzle lip
  ctx.fillStyle = '#2a1a10'; ctx.beginPath(); ctx.ellipse(5 * S, 0, 0.25 * S, 0.75 * S, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillRect(0.9 * S, -0.75 * S, 3.2 * S, 0.35 * S);
  ctx.restore();
}
