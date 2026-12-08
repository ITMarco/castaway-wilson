'use strict';
/* Castaway Wilson - things in the night sky: a rescue flare that bursts into words, and fireworks.
   W.sky.flares are shells on their way up (a flare from Wilson's gun, or a rocket from the ship);
   each bursts at the top into a ring of coloured sparks, and a flare with "text" writes it across
   the sky in glowing letters (W.sky.banner) that hang there and slowly fade. */

const SPARK_COLS = ['#ff5a4a', '#ffd34a', '#7dff8a', '#6ad7ff', '#ff7ae0', '#ffffff', '#ffa04a'];

function resetSky() { W.sky = { flares: [], banner: null, glow: 0 }; }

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
  if (f.text) W.sky.banner = { text: f.text, x: f.x, y: f.y, t: 0 };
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
  if (S.banner) { S.banner.t += dt; S.banner.y += dt * 0.9; if (S.banner.t > 9) S.banner = null; }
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
  const b = S.banner;
  if (b) {
    // the letters light up one by one, sparkle, then fade and droop a little
    const fade = clamp((9 - b.t) / 3, 0, 1), font = 'Georgia, serif';
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `bold 13px ${font}`;
    const chars = [...b.text], w = ctx.measureText(b.text).width, x0 = clamp(b.x, view.left + w / 2 + 6, view.right - w / 2 - 6) - w / 2;
    let x = x0;
    chars.forEach((ch, i) => {
      const cw = ctx.measureText(ch).width, on = clamp((b.t - i * 0.06) / 0.25, 0, 1);
      if (on > 0 && ch !== ' ') {
        const fl = 0.85 + 0.15 * Math.sin(W.t * 23 + i * 2.1), y = b.y + Math.sin(i * 0.5) * 0.6 + (1 - fade) * i * 0.15;
        ctx.globalAlpha = 0.35 * on * fade * fl; ctx.fillStyle = '#ff5a3a'; ctx.fillText(ch, x + cw / 2, y + 0.5); ctx.fillText(ch, x + cw / 2 + 0.6, y);
        ctx.globalAlpha = on * fade * fl; ctx.fillStyle = mixHex('#ffffff', '#ffd76a', clamp(b.t / 2, 0, 1)); ctx.fillText(ch, x + cw / 2, y);
        if (rnd() < 0.04 * fade) W.parts.push({ k: 'spark', x: x + rnd() * cw, y: y + 3, vx: 0, vy: 5, g: 14, life: 0.6, max: 0.6, col: '#ffd76a', drag: 0 });
      }
      x += cw;
    });
    ctx.restore(); ctx.globalAlpha = 1;
  }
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
