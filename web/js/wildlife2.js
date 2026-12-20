'use strict';
/* Castaway Wilson - more weather and wildlife (see wildlife.js for the first batch and the hooks).

   Ambient (VISITORS, ?visitor=<kind>):
     jelly       a few jellyfish drifting just under the surface, pulsing
     starfish    a starfish washed up at the water's edge; it waves an arm, and a wave takes it back
     thunder     a thunderstorm far out at sea: a dark anvil cloud, a curtain of rain, flashes and
                 little bolts down to the horizon (everyday life only)
     fog         a bank of sea fog rolls over the island and away again (everyday life only)
     mirage      a heat shimmer on the horizon, and in it a wobbling phantom island with a palm (day)
     waders      small shore birds fly in, land at the water's edge and scurry about; they take off
                 when Wilson comes close (day, everyday life only)
     octopus     a tentacle curls up out of the sea and waves, then an octopus peeks out and sinks

   Props and animals for the stories:
     pelican     a brown pelican (move it; tweak "stand": true to stand it on its feet, "full": true for
                 a bulging pouch with a fish tail sticking out). A "move" with "grab": "fish" swallows
                 the fish into its pouch.
     hermit      a hermit crab for a story (move it along the sand; tweak "shell": "whelk" | "coconut" |
                 "none", "hide" 0..1 to pull in, "shed": true leaves its old whelk shell lying where it
                 was). Wilson's half coconut ("shell" prop) put down next to it can be moved into.
     blownhat    his hat, blown off: show it at "wilson.head" just before a "hat" block takes it off his
                 head (it remembers the hat he wore), then move it. tweak "ride": "hermit" sits it on the
                 hermit crab, which walks off under it. tweak wilson "rehat": true puts it back on his
                 head and hides it.
   Condition: "hat" (what he has on his head now) can be tested in "requires" and "if". */

/* ================================================================= ambient */
/* ---------------------------------------------------------------- jellyfish */
// A jellyfish is mostly water: a see-through bell (brighter at its rim, where the light runs
// through more jelly), four pale rings inside, frilly oral arms, and long fine tentacles. The
// bell's pulse sends a wave down every tentacle, and the tentacles fade to nothing as they trail
// off, the way they vanish into the water. The deeper the jelly, the more the sea swallows it.
function drawJelly(ctx, x, y, k, t, col, a, water) {
  const ph = t * 2.4, pulse = 0.5 + 0.5 * Math.sin(ph), n = night();
  const deep = clamp((y - water) / 7, 0, 1), fog = a * (n ? 0.75 : 1) * (1 - deep * 0.55);
  const bw = 2.3 - pulse * 0.45, bh = 1.45 + pulse * 0.35, rimY = 0.55 - pulse * 0.15;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.lineCap = 'round';
  // tentacles: a ring of eight round the rim, each a chain whose segments lag the one above
  const N = 9;
  for (let i = 0; i < 8; i++) {
    const u = (i + 0.5) / 8 * 2 - 1, x0 = u * bw * 0.92, len = 1.05 + 0.25 * Math.sin(i * 7.3);
    let px = x0, py = rimY;
    for (let s = 1; s <= N; s++) {
      const f = s / N, sway = Math.sin(ph - s * 0.75 + i * 1.7) * (0.12 + f * 0.55) + u * f * 0.6;
      const nx = x0 + sway, ny = rimY + s * len * (1 - pulse * 0.08);
      ctx.globalAlpha = fog * 0.55 * Math.pow(1 - f, 1.8);   // fades to nothing at the tip
      ctx.strokeStyle = col; ctx.lineWidth = 0.22 * (1 - f * 0.6);
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(nx, ny); ctx.stroke();
      px = nx; py = ny;
    }
  }
  // oral arms: four short frilly ribbons under the middle, also fading
  for (let i = 0; i < 4; i++) {
    const x0 = (i - 1.5) * 0.35; let px = x0, py = rimY - 0.2;
    for (let s = 1; s <= 5; s++) {
      const f = s / 5, nx = x0 + Math.sin(ph * 0.8 - s * 0.9 + i * 2.1) * (0.15 + f * 0.35), ny = rimY - 0.2 + s * 0.75;
      ctx.globalAlpha = fog * 0.5 * Math.pow(1 - f, 1.4);
      ctx.strokeStyle = col; ctx.lineWidth = 0.55 * (1 - f * 0.5) + Math.sin(s * 2 + ph) * 0.12;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(nx, ny); ctx.stroke();
      px = nx; py = ny;
    }
  }
  // the bell: nearly clear in the middle, denser towards the rim
  const bell = () => { ctx.beginPath(); ctx.ellipse(0, 0, bw, bh, 0, Math.PI, TAU); ctx.lineTo(bw, rimY); ctx.quadraticCurveTo(0, rimY + 0.55 - pulse * 0.35, -bw, rimY); ctx.closePath(); };
  const g = ctx.createRadialGradient(0, -bh * 0.1, 0.2, 0, 0, bw * 1.05);
  g.addColorStop(0, mixHex(col, '#ffffff', 0.3)); g.addColorStop(0.65, col); g.addColorStop(1, mixHex(col, '#ffffff', 0.45));
  ctx.globalAlpha = fog * (n ? 0.35 : 0.42); ctx.fillStyle = g; bell(); ctx.fill();
  // the dome's edge catches the light; the open underside doesn't
  ctx.globalAlpha = fog * 0.5; ctx.strokeStyle = mixHex(col, '#ffffff', 0.5); ctx.lineWidth = 0.16;
  ctx.beginPath(); ctx.ellipse(0, 0, bw, bh, 0, Math.PI, TAU); ctx.lineTo(bw, rimY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-bw, 0); ctx.lineTo(-bw, rimY); ctx.stroke();
  // four horseshoe rings in a circle round the middle, seen at a slant through the bell
  ctx.globalAlpha = fog * 0.32; ctx.strokeStyle = mixHex(col, '#ffffff', 0.15); ctx.lineWidth = 0.17;
  for (let i = 0; i < 4; i++) {
    const an = Math.PI / 4 + i * Math.PI / 2, cx = Math.cos(an) * bw * 0.32, cy = -bh * 0.42 + Math.sin(an) * bh * 0.16;
    ctx.beginPath(); ctx.ellipse(cx, cy, 0.3, 0.17, 0, an + 0.6, an + 0.6 + TAU * 0.78); ctx.stroke();
  }
  // a soft sheen on top
  ctx.globalAlpha = fog * 0.5; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(-bw * 0.35, -bh * 0.62, bw * 0.3, bh * 0.16, -0.35, 0, TAU); ctx.fill();
  ctx.restore();
  // where the bell breaks the surface: a ring
  if (y - 1.5 * k < water) { ctx.globalAlpha = 0.4 * a; ell(ctx, x, water + 0.2, 2.5 * k, 0.4 * k, '#e8f6ff'); ctx.globalAlpha = 1; }
}
addVisitor({
  kind: 'jelly', weight: 1,
  spawn(dir) {
    const depth = lerp(0.45, 0.85, rnd()), water = seaY(depth), x = seaX();
    const col = ['#f0a0d0', '#a0c8f0', '#f4c0a0'][Math.floor(rnd() * 3)];
    return { x, dir, water, k: lerp(0.9, 1.5, depth), col, t: 0, life: 32, js: Array.from({ length: 3 + Math.floor(rnd() * 3) }, () => ({ dx: (rnd() - 0.5) * 30, dy: 1.5 + rnd() * 3, ph: rnd() * 9 })) };
  },
  update(v, dt) { v.t += dt; v.x += v.dir * 0.8 * dt; },
  draw(ctx, C, v) {
    const a = clamp(Math.min(v.t / 4, v.life / 4), 0, 1);
    for (const j of v.js) drawJelly(ctx, v.x + j.dx, v.water + j.dy + Math.sin(v.t * 1.2 + j.ph) * 0.8, v.k, v.t + j.ph, v.col, a, v.water);
  }
});

/* ---------------------------------------------------------------- a starfish */
function drawStarfish(ctx, x, y, k, wave, col) {
  inked(ctx, () => scaled(ctx, x, y, () => {
    ctx.scale(1, 0.55);   // lying flat on the sand
    shape(ctx, col, c => {
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + i * TAU / 5 + (i === 1 ? Math.sin(wave) * 0.35 : 0), b = a + TAU / 10;
        c.lineTo(Math.cos(a) * 3, Math.sin(a) * 3); c.lineTo(Math.cos(b) * 1.1, Math.sin(b) * 1.1);
      }
      c.closePath();
    });
    if (!INK) for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; for (let s = 1; s <= 2; s++) ell(ctx, Math.cos(a) * s, Math.sin(a) * s, 0.25, 0.25, 'rgba(255,240,200,0.8)'); }
  }, k));
}
addVisitor({
  kind: 'starfish', weight: 0.9, front: true, when: () => AMBIENT_EVERYDAY() && !W.visitors.some(v => v.kind === 'starfish'),
  spawn: (dir) => { const x = dir > 0 ? shoreEdge() + 3 + rnd() * 6 : SAND_RIGHT + 4 + rnd() * 4; return { x, y: GROUND + 7 + rnd() * 2, dir, t: 0, col: night() ? '#a0503a' : ['#f07838', '#e04a4a', '#f0a030'][Math.floor(rnd() * 3)], life: 50 }; },
  update(v, dt) { v.t += dt; },
  draw(ctx, C, v) {
    const a = clamp(Math.min(v.t / 1.5, v.life / 2), 0, 1);
    ctx.globalAlpha = a; drawStarfish(ctx, v.x, v.y, 1.6, v.t * 2, v.col); ctx.globalAlpha = 1;
    // the wave that brings it in, and the one that takes it away
    const foam = Math.max(0, 1 - v.t / 1.5) + Math.max(0, 1 - v.life / 2);
    if (foam > 0) { ctx.globalAlpha = 0.7 * Math.min(1, foam); ell(ctx, v.x - v.dir * 2, v.y + 0.5, 6, 1.2, C.foam); ctx.globalAlpha = 1; }
  }
});

/* ---------------------------------------------------------------- a thunderstorm far out */
addVisitor({
  kind: 'thunder', weight: 0.8, when: () => AMBIENT_EVERYDAY() && !(W.weather.rain > 0) && !W.visitors.some(v => v.kind === 'shower' || v.kind === 'thunder'),
  spawn: (dir) => ({ x: lerp(view.left + 40, ISLAND.x - ISLAND.rx - 60, rnd()), dir, t: 0, size: lerp(1.6, 2.4, rnd()), flash: 0, bolts: [], life: 50 }),
  update(v, dt) {
    v.t += dt; v.x += v.dir * 0.6 * dt; v.flash = Math.max(0, v.flash - dt * 3);
    if (v.t > 5 && v.life > 5 && rnd() < dt * 0.5) {
      v.flash = 1;
      if (rnd() < 0.6) { const x0 = v.x + (rnd() - 0.5) * 14 * v.size, y0 = HORIZON - 14 * v.size + 6, pts = [{ x: x0, y: y0 }]; let x = x0; for (let y = y0; y < HORIZON; y += 2.2) { x += (rnd() - 0.5) * 3; pts.push({ x, y }); } v.bolts.push({ pts, life: 0.3 }); }
    }
    for (let i = v.bolts.length - 1; i >= 0; i--) if ((v.bolts[i].life -= dt) <= 0) v.bolts.splice(i, 1);
  },
  draw(ctx, C, v) {
    const a = clamp(Math.min(v.t / 6, v.life / 6), 0, 1), cy = HORIZON - 14 * v.size;
    drawRainCurtain(ctx, v.x, cy + 3 * v.size, 20 * v.size, HORIZON + 1, a * 0.9, -2);
    // a dark anvil: a flat top spreading out above the heap
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = night() ? '#262c3c' : '#5a6272';
    ctx.beginPath(); ctx.ellipse(v.x + 4 * v.size, cy - 9 * v.size, 16 * v.size, 2.6 * v.size, 0, 0, TAU); ctx.fill(); ctx.restore();
    drawRainCloud(ctx, v.x, cy, v.size * 1.1, a);
    if (v.flash > 0) {
      // the cloud lights up from inside
      const g = ctx.createRadialGradient(v.x, cy, 0, v.x, cy, 16 * v.size);
      g.addColorStop(0, `rgba(255,250,230,${0.6 * v.flash * a})`); g.addColorStop(1, 'rgba(255,250,230,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(v.x, cy, 16 * v.size, 0, TAU); ctx.fill();
    }
    for (const b of v.bolts) { ctx.strokeStyle = `rgba(255,255,240,${a})`; ctx.lineWidth = 0.4; ctx.beginPath(); b.pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.stroke(); }
  }
});

/* ---------------------------------------------------------------- sea fog */
const FOG_PUFFS = Array.from({ length: 34 }, (_, i) => ({ dx: (i * 37) % 240 - 120, dy: ((i * 53) % 44) - 10, r: 18 + (i * 7) % 22, ph: i * 1.3 }));
function drawFog(ctx, v, front) {
  const a = clamp(Math.min(v.t / 10, v.life / 10), 0, 1), n = night(), col = n ? '190,200,222' : '236,240,246';
  for (const p of FOG_PUFFS) {
    if ((p.dy > 16) !== front) continue;
    const x = v.x + p.dx + Math.sin(W.t * 0.2 + p.ph) * 4, y = HORIZON + p.dy + Math.sin(W.t * 0.3 + p.ph) * 1.2;
    // a soft elliptical puff: a round gradient, squashed
    ctx.save(); ctx.translate(x, y); ctx.scale(1.8, 0.55);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, p.r);
    g.addColorStop(0, `rgba(${col},${(front ? 0.42 : 0.6) * a})`); g.addColorStop(0.6, `rgba(${col},${(front ? 0.2 : 0.3) * a})`); g.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, p.r, 0, TAU); ctx.fill(); ctx.restore();
  }
}
addVisitor({
  kind: 'fog', weight: 0.7, front: true, when: () => AMBIENT_EVERYDAY() && !W.visitors.some(v => v.kind === 'fog'),
  spawn: (dir) => ({ x: ISLAND.x - dir * 200, dir, vx: dir * 5, t: 0, life: 85, back: true }),
  update(v, dt) { v.t += dt; v.x += v.vx * dt; },
  draw(ctx, C, v) { drawFog(ctx, v, false); drawFog(ctx, v, true); }
});

/* ---------------------------------------------------------------- a mirage */
addVisitor({
  kind: 'mirage', weight: 0.6, night: false, when: () => AMBIENT_EVERYDAY() && !W.visitors.some(v => v.kind === 'mirage'),
  spawn: (dir) => ({ x: lerp(view.left + 40, ISLAND.x - ISLAND.rx - 50, rnd()), dir, t: 0, life: 30 }),
  update(v, dt) { v.t += dt; },
  draw(ctx, C, v) {
    const a = clamp(Math.min(v.t / 6, v.life / 6), 0, 1) * (0.55 + 0.25 * Math.sin(W.t * 1.7)), y0 = HORIZON;
    // the shimmer: thin bright bands wobbling along the horizon
    ctx.save();
    for (let i = 0; i < 5; i++) { ctx.globalAlpha = a * 0.35; ctx.fillStyle = '#fff4d8'; ctx.fillRect(v.x - 40 + Math.sin(W.t * 3 + i) * 2, y0 - 1.2 + i * 0.5, 80, 0.25); }
    // the phantom island, cut into strips that each wobble sideways
    for (let s = 0; s < 14; s++) {
      const top = y0 - 13 + s, off = Math.sin(W.t * 5 + s * 0.9) * 1.2 * (s / 14);
      ctx.save(); ctx.beginPath(); ctx.rect(v.x - 30, top, 60, 1.02); ctx.clip(); ctx.translate(off, 0); ctx.globalAlpha = a * 0.6;
      ctx.fillStyle = '#e8d8a8'; ctx.beginPath(); ctx.ellipse(v.x, y0, 14, 2, 0, Math.PI, TAU); ctx.fill();
      ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(v.x + 2, y0 - 1); ctx.quadraticCurveTo(v.x + 3.5, y0 - 6, v.x + 1.5, y0 - 11); ctx.stroke();
      ctx.fillStyle = '#5a9a4a'; for (let f = 0; f < 5; f++) { const ang = -Math.PI + f * Math.PI / 4; ctx.beginPath(); ctx.ellipse(v.x + 1.5 + Math.cos(ang) * 3, y0 - 11 + Math.sin(ang) * 1.4 + 1, 3.4, 0.8, ang * 0.5, 0, TAU); ctx.fill(); }
      ctx.restore();
    }
    ctx.restore();
  }
});

/* ---------------------------------------------------------------- shore birds */
function drawWader(ctx, x, y, dir, run, fly, k = 1) {
  const n = night(), body = n ? '#7a7468' : '#c8b498', belly = n ? '#a8a49c' : '#f4efe4';
  inked(ctx, () => scaled(ctx, x, y, () => {
    ctx.scale(dir, 1);
    if (!fly) { const l = Math.sin(run) * 0.5; line(ctx, 0, -1.2, l, 0, 0.15, '#3a2a20'); line(ctx, 0, -1.2, -l, 0, 0.15, '#3a2a20'); }
    ell(ctx, 0, -1.9, 1.3, 0.8, body); ell(ctx, 0.2, -1.6, 0.9, 0.45, belly);
    ell(ctx, 1.1, -2.5, 0.5, 0.45, body); line(ctx, 1.5, -2.5, 2.4, -2.3, 0.15, '#2a1a10');
    if (fly) { const w = Math.sin(W.t * 30) * 1.4; shape(ctx, body, c => { c.moveTo(0.3, -2.1); c.lineTo(-1.4, -3.6 - w); c.lineTo(-0.6, -2); c.closePath(); }); }
    if (!INK) ell(ctx, 1.2, -2.6, 0.12, 0.12, '#1b1420');
  }, k));
}
addVisitor({
  kind: 'waders', weight: 1, night: false, front: true, when: () => AMBIENT_EVERYDAY() && !W.visitors.some(v => v.kind === 'waders'),
  spawn(dir) {
    const land = dir > 0 ? shoreEdge() + 8 : SAND_RIGHT - 6;
    return { x: land, dir, t: 0, life: 45, gone: false, birds: Array.from({ length: 4 + Math.floor(rnd() * 3) }, (_, i) => ({ hx: land + (rnd() - 0.5) * 14, hy: GROUND + 5 + rnd() * 3, x: land - dir * 80 - i * 6, y: HORIZON - 20 - i * 2, run: rnd() * 6, dir, wait: rnd() * 2 })) };
  },
  update(v, dt) {
    v.t += dt;
    const g = W.wilson, scare = !v.gone && (v.life < 8 || v.birds.some(b => Math.abs(b.x - g.x) < 14 && b.landed));
    if (scare) v.gone = true;
    for (const b of v.birds) {
      if (v.gone) { b.landed = false; b.x -= b.dir * 30 * dt; b.y -= 18 * dt; continue; }
      if (!b.landed) { b.x += (b.hx - b.x) * Math.min(1, dt * 1.5); b.y += (b.hy - b.y) * Math.min(1, dt * 1.5); if (Math.hypot(b.hx - b.x, b.hy - b.y) < 0.6) b.landed = true; continue; }
      // scurrying up and down the wet sand, stopping to peck
      b.wait -= dt;
      if (b.wait <= 0) { b.wait = 0.6 + rnd() * 1.6; b.to = clamp(b.hx + (rnd() - 0.5) * 16, shoreEdge() + 3, SAND_RIGHT); b.dir = b.to > b.x ? 1 : -1; }
      if (b.to != null && Math.abs(b.to - b.x) > 0.3) { b.x += b.dir * 14 * dt; b.run += dt * 30; } else b.peck = Math.sin(W.t * 12 + b.hx) > 0.7;
    }
    if (v.gone && v.birds.every(b => b.y < view.top - 5)) v.life = 0;
  },
  draw(ctx, C, v) { for (const b of v.birds) drawWader(ctx, b.x, b.y + (b.peck && b.landed ? 0.4 : 0), b.dir, b.run, !b.landed, 1.5); }
});

/* ---------------------------------------------------------------- an octopus */
addVisitor({
  kind: 'octopus', weight: 0.8,
  spawn: (dir) => { const depth = lerp(0.55, 0.85, rnd()); return { x: lerp(view.left + 30, shoreEdge() - 25, rnd()), water: seaY(depth), k: lerp(1.1, 1.5, depth), dir, t: 0, life: 12 }; },
  update(v, dt) { v.t += dt; if (Math.abs(v.t - 0.2) < dt || Math.abs(v.t - 11.5) < dt) fx('splash', { x: v.x, y: v.water }); },
  draw(ctx, C, v) {
    const n = night(), col = n ? '#7a4a6a' : '#d0603e', t = v.t, k = v.k;
    const up = Math.sin(clamp(t / 12, 0, 1) * Math.PI);
    ctx.save(); ctx.beginPath(); ctx.rect(view.left, view.top, view.vw, v.water + 0.2 - view.top); ctx.clip();
    // a tentacle curling up and waving, suckers along its inside
    const pts = []; for (let i = 0; i <= 12; i++) { const s = i / 12, curl = s * s * 3.2 * (0.7 + 0.3 * Math.sin(t * 2)); pts.push({ x: v.x + v.dir * (Math.sin(curl) * 4 * s) * k, y: v.water + 2 * k - s * 10 * up * k + (1 - Math.cos(curl)) * 2 * s * k }); }
    for (const [w, c] of [[1.7, '#1b1420'], [1.3, col]]) { ctx.strokeStyle = c; ctx.lineCap = 'round'; for (let i = 1; i < pts.length; i++) { ctx.lineWidth = w * k * (1 - i / 14); ctx.beginPath(); ctx.moveTo(pts[i - 1].x, pts[i - 1].y); ctx.lineTo(pts[i].x, pts[i].y); ctx.stroke(); } }
    for (let i = 2; i < pts.length - 2; i += 2) ell(ctx, pts[i].x - v.dir * 0.4 * k, pts[i].y, 0.22 * k, 0.22 * k, '#f8d0c0');
    // and halfway through, the head peeks up beside it with two big eyes
    const peek = clamp(Math.sin(clamp((t - 3) / 6, 0, 1) * Math.PI) * 1.3, 0, 1);
    if (peek > 0) inked(ctx, () => scaled(ctx, v.x - v.dir * 6 * k, v.water + (1 - peek) * 4 * k, () => {
      ell(ctx, 0, -1, 2.6, 2.4, col);
      if (!INK) { ell(ctx, -0.9, -1.4, 0.6, 0.7, '#ffffff'); ell(ctx, 0.9, -1.4, 0.6, 0.7, '#ffffff'); ell(ctx, -0.8 + v.dir * 0.2, -1.3, 0.3, 0.35, '#1b1420'); ell(ctx, 1 + v.dir * 0.2, -1.3, 0.3, 0.35, '#1b1420'); }
    }, k));
    ctx.restore();
    ctx.globalAlpha = 0.5 * up; ell(ctx, v.x, v.water + 0.2, 4 * k, 0.6 * k, C.foam); ctx.globalAlpha = 1;
  }
});

/* ================================================================= story props */
W.animals.pelican = { kind: 'pelican', visible: false, x: 0, y: 0, dir: 1, phase: 0, stand: false, full: false };
W.animals.hermit = { kind: 'hermit', visible: false, x: 0, y: 0, dir: 1, shell: 'whelk', hide: 0, shed: false, walk: 0, oldx: 0, oldy: 0 };
W.props.blownhat = { kind: 'blownhat', state: 'hidden', x: 0, y: 0, rot: 0, hatKind: null, ride: null };
REST_HEIGHT.blownhat = 0.3;
let lastHat = 'sunhat';

function resetWildlife2() {
  Object.assign(W.animals.pelican, { visible: false, stand: false, full: false });
  Object.assign(W.animals.hermit, { visible: false, shell: 'whelk', hide: 0, shed: false, shedAt: false });
  Object.assign(W.props.blownhat, { state: 'hidden', rot: 0, hatKind: null, ride: null });
  W.wilson.rehat = false;
}
function updateWildlife2(dt) {
  const P = W.props, A = W.animals, g = W.wilson;
  const bh = P.blownhat;
  if (W.hat && W.hat !== 'hair' && bh.state === 'hidden') lastHat = W.hat;
  if (bh.state !== 'hidden' && !bh.hatKind) bh.hatKind = lastHat;
  if (bh.water || bh.state === 'float') bh.rot = Math.sin(W.t * 2) * 0.2;             // bobbing, right way up
  else if (bh.state === 'moving' || bh.state === 'fly') bh.rot += dt * 5;
  else if (bh.state === 'rest' && !bh.ride) bh.rot *= Math.max(0, 1 - dt * 8);        // settles flat
  if (bh.ride === 'hermit' && A.hermit.visible) { bh.x = A.hermit.x; bh.y = A.hermit.y - 1.8 + Math.abs(Math.sin(A.hermit.walk)) * 0.3; bh.rot = Math.sin(A.hermit.walk) * 0.06; }
  if (g.rehat) { g.rehat = false; if (bh.hatKind) W.hat = bh.hatKind; bh.state = 'hidden'; bh.ride = null; }
  const pe = A.pelican; pe.phase += dt * (pe.stand ? 2 : 7);
  if (P.fish.state === 'pelican') { P.fish.state = 'hidden'; pe.full = true; }
  const h = A.hermit;
  // shedding: the old whelk stays lying where it was, the crab comes out without one
  if (h.shed && !h.shedAt) { h.shedAt = true; h.oldx = h.x; h.oldy = h.y; if (h.shell === 'whelk') h.shell = 'none'; }
  if (!h.shed) h.shedAt = false;
  const moved = Math.abs(h.x - (h.lastX ?? h.x)); h.lastX = h.x;
  if (moved > 0.001) h.walk += dt * 14;
  // a hermit crab next to the coconut shell lying on the sand: it can move in (tweak shell "coconut")
  if (h.shell === 'coconut' && P.shell.state === 'rest' && Math.abs(P.shell.x - h.x) < 8) P.shell.state = 'hidden';
}

/* ---------------------------------------------------------------- drawing */
// A brown pelican: grey-brown body, white head and neck, a long bill with a pouch.
function drawPelican(ctx, C, a) {
  if (!a.visible) return;
  const n = night(), body = n ? '#5e5650' : '#8a7a6a', dark = n ? '#3e3834' : '#5a4c40', head = n ? '#c8c4bc' : '#f6f0e0', bill = n ? '#a08050' : '#e8b048', pouch = n ? '#8a6a48' : '#d89058';
  const d = a.dir || 1, k = 1.7, stand = a.stand, w = stand ? 0 : Math.sin(a.phase);
  inked(ctx, () => scaled(ctx, a.x, a.y, () => {
    ctx.scale(d, 1);
    if (stand) { line(ctx, -0.4, -1, -0.6, 2.2, 0.3, '#4a3a2a'); line(ctx, 0.6, -1, 0.7, 2.2, 0.3, '#4a3a2a'); ell(ctx, -0.6, 2.3, 0.9, 0.3, '#4a3a2a'); ell(ctx, 0.7, 2.3, 0.9, 0.3, '#4a3a2a'); }
    // far wing (flying), body, neck, head, bill and pouch, near wing
    if (!stand) shape(ctx, dark, c => { c.moveTo(0.5, -2); c.quadraticCurveTo(-2, -4 - w * 4, -7, -3 - w * 6); c.quadraticCurveTo(-3, -1.5, -0.5, -1.2); c.closePath(); });
    ell(ctx, 0, -2, 3.6, 2, body, stand ? -0.5 : 0);
    shape(ctx, head, c => { if (stand) { c.moveTo(1.6, -3.4); c.quadraticCurveTo(3.4, -5, 2.2, -7.4); c.lineTo(3, -7.8); c.quadraticCurveTo(4.6, -5, 2.6, -2.8); } else { c.moveTo(2.8, -2.6); c.quadraticCurveTo(4.4, -3.4, 4.8, -2.6); c.lineTo(4.8, -1.6); c.quadraticCurveTo(3.8, -1.6, 2.8, -1.4); } c.closePath(); });
    const hx = stand ? 2.6 : 5.2, hy = stand ? -7.8 : -2.4;
    ell(ctx, hx, hy, 1.2, 1, head);
    const full = a.full ? 1.6 : 0.5;
    shape(ctx, pouch, c => { c.moveTo(hx + 0.6, hy + 0.4); c.quadraticCurveTo(hx + 3, hy + 0.8 + full * 1.6, hx + 5.8, hy + 0.8); c.lineTo(hx + 0.8, hy + 0.9); c.closePath(); });
    shape(ctx, bill, c => { c.moveTo(hx + 0.6, hy - 0.3); c.lineTo(hx + 6.2, hy + 0.4); c.lineTo(hx + 6.4, hy + 0.9); c.lineTo(hx + 0.8, hy + 0.5); c.closePath(); });
    if (a.full && !INK) { shape(ctx, '#9ab4c8', c => { c.moveTo(hx + 5.6, hy + 0.9); c.lineTo(hx + 6.8, hy + 0.2); c.lineTo(hx + 6.8, hy + 1.8); c.closePath(); }); }
    if (!stand) shape(ctx, body, c => { c.moveTo(1, -2.2); c.quadraticCurveTo(-1.5, -4.5 - w * 5, -8, -3.6 - w * 7); c.quadraticCurveTo(-3, -1.2, 0, -1.1); c.closePath(); });
    else shape(ctx, dark, c => { c.moveTo(1.4, -3); c.quadraticCurveTo(-1, -3.6, -3.8, -0.4); c.quadraticCurveTo(-1, -0.6, 1.6, -1.6); c.closePath(); });
    if (!INK) { ell(ctx, hx + 0.3, hy - 0.2, 0.25, 0.25, '#1b1420'); ell(ctx, hx - 0.3, hy - 0.6, 0.9, 0.25, '#f4d070'); }
  }, k));
}
function drawHermitStory(ctx, C) {
  const h = W.animals.hermit;
  if (h.shed && h.shedAt) drawHermitShellOnly(ctx, h.oldx, h.oldy, 1.7);   // stays after the crab has gone
  if (!h.visible) return;
  if (h.shell === 'whelk') drawHermit(ctx, C, h.x, h.y, h.dir, h.walk, h.hide, 1.7);
  else drawNakedHermit(ctx, C, h, h.shell === 'coconut');
}
function drawHermitShellOnly(ctx, x, y, k) {
  const n = night(), shell = n ? '#8a7a8e' : '#e8c6a0', band = n ? '#5e5266' : '#c0805a';
  inked(ctx, () => scaled(ctx, x, y, () => {
    ctx.rotate(0.5); ell(ctx, -0.4, -1.4, 2, 1.5, shell, -0.2);
    shape(ctx, shell, c => { c.moveTo(-2.2, -2.3); c.quadraticCurveTo(-3.6, -3.4, -3.4, -1.4); c.quadraticCurveTo(-2.6, -1.2, -2.2, -2.3); });
    if (!INK) curve(ctx, 0.3, band, c => { c.ellipse(-0.6, -1.5, 1.2, 0.85, -0.2, 0.3, TAU - 0.6); });
  }, k));
}
// Out of its shell: a soft pink curl of a body with legs and claws, shivering. With "coconut", the
// half coconut on its back like a dome.
function drawNakedHermit(ctx, C, h, coconut) {
  const red = night() ? '#8a3a3a' : '#e0563a', soft = night() ? '#a07070' : '#f0b0a0', shiver = coconut ? 0 : Math.sin(W.t * 40) * 0.15;
  inked(ctx, () => scaled(ctx, h.x + shiver, h.y, () => {
    ctx.scale(h.dir, 1);
    for (let i = 0; i < 3; i++) { const a = Math.sin(h.walk + i * 2.1) * 0.5; line(ctx, 1.2, -0.7, 2.6 + i * 0.3 + a * 0.4, 0, 0.25, red); }
    ell(ctx, 2.6, -1.2, 0.75, 0.55, red);
    line(ctx, 1.9, -1.6, 2.4, -3, 0.15, red); ell(ctx, 2.4, -3.1, 0.22, 0.22, '#1b1420');
    if (coconut) {
      shape(ctx, C.coconut || '#7a4c26', c => { c.arc(-0.2, -0.4, 2.8, Math.PI, TAU); c.closePath(); });
      if (!INK) ell(ctx, -0.8, -2.2, 1, 0.4, 'rgba(255,255,255,0.25)');
    } else {
      ell(ctx, -0.6, -1, 1.8, 0.9, soft, 0.2);
      if (!INK) curve(ctx, 0.2, red, c => { c.moveTo(-2, -0.8); c.quadraticCurveTo(-1, -1.8, 0.6, -1.2); });
    }
  }, 1.7));
}
// His hat, loose: whatever he had on.
function drawBlownHat(ctx, C) {
  const p = W.props.blownhat; if (p.state === 'hidden') return;
  const kind = p.hatKind || lastHat, n = night(), N = c => n ? mixHex(c, '#0c1840', 0.35) : c;
  const wet = p.state === 'float' || p.water;
  if (wet) { ctx.save(); ctx.beginPath(); ctx.rect(view.left, view.top, view.vw, p.y + 0.6 - view.top); ctx.clip(); }
  if (kind === 'captain' && CHAR && CHAR.captainHat && CHAR.captainHat.img) {
    const H = CHAR.captainHat, u = CHAR.u * 1.05;
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot || 0); ctx.scale(u, u);
    ctx.drawImage(n ? tinted(H.img, `brightness(${CHAR_NIGHT})`) : H.img, -H.w / 2, -H.h * 0.75); ctx.restore();
  } else inked(ctx, () => scaled(ctx, p.x, p.y, () => {
    ctx.rotate(p.rot || 0);
    if (kind === 'sunhat') { ell(ctx, 0, 0, 4.4, 0.9, N('#f4f0e4')); shape(ctx, N('#f4f0e4'), c => { c.ellipse(0, -0.2, 2.2, 1.9, 0, Math.PI, TAU); c.closePath(); }); if (!INK) rect(ctx, -2.2, -0.9, 4.4, 0.6, N('#3a6ab0')); }
    else if (kind === 'coconut') { shape(ctx, N('#7a4c26'), c => { c.ellipse(0, 0, 2.6, 2.2, 0, Math.PI, TAU); c.closePath(); }); if (!INK) ell(ctx, -0.8, -1.3, 0.9, 0.35, 'rgba(255,255,255,0.25)'); }
    else if (kind === 'santa') { shape(ctx, N('#d42a22'), c => { c.moveTo(-2.4, 0); c.quadraticCurveTo(-0.5, -4, 2.8, -3.6); c.lineTo(2.4, 0); c.closePath(); }); ell(ctx, 0, 0, 2.6, 0.6, '#ffffff'); ell(ctx, 2.9, -3.6, 0.7, 0.7, '#ffffff'); }
    else if (kind === 'headband') { curve(ctx, 0.7, N('#cf2a22'), c => { c.ellipse(0, 0, 2.2, 0.8, 0, 0, TAU); }); line(ctx, 2, 0, 3.2, 0.8, 0.5, N('#cf2a22')); }
    else { shape(ctx, N(kind === 'firehelmet' ? '#c8201a' : '#e8e0d0'), c => { c.ellipse(0, 0, 2.4, 2, 0, Math.PI, TAU); c.closePath(); }); }
  }));
  if (wet) { ctx.restore(); ctx.globalAlpha = 0.6; ell(ctx, p.x, p.y + 0.5, 4.5, 0.8, C.foam); ctx.globalAlpha = 1; }
}
// Called from wildlife.js: mid layer (on the sand, behind Wilson) and front layer.
function drawWildlife2Mid(ctx, C) { drawHermitStory(ctx, C); }
function drawWildlife2Front(ctx, C) { drawBlownHat(ctx, C); drawPelican(ctx, C, W.animals.pelican); }

/* ---------------------------------------------------------------- the hat as a fact */
FACT_KEYS.push('hat');
{ const f0 = facts; facts = function () { return Object.assign(f0(), { hat: W.hat }); }; }

/* ================================================================= batch 3 */
/* ---------------------------------------------------------------- a waterspout far out */
// A dark cloud with a twisting funnel down to the sea and spray where it touches.
addVisitor({
  kind: 'waterspout', weight: 0.5, when: () => AMBIENT_EVERYDAY() && !(W.weather.rain > 0) && !W.visitors.some(v => v.kind === 'waterspout' || v.kind === 'thunder'),
  spawn: (dir) => ({ x: lerp(view.left + 40, ISLAND.x - ISLAND.rx - 50, rnd()), dir, t: 0, life: 36, k: lerp(1.2, 1.6, rnd()) }),
  update(v, dt) {
    v.t += dt; v.x += v.dir * 1.2 * dt;
    const reach = clamp(Math.min((v.t - 2) / 5, (v.life - 2) / 5), 0, 1);
    if (reach > 0.95 && rnd() < dt * 14) wildDots.push({ k: 'spout', x: v.x + Math.sin(v.t * 1.3 + 2.4) * 3 * v.k + (rnd() - 0.5) * 3, y: HORIZON + 1, vx: (rnd() - 0.5) * 8, vy: -3 - rnd() * 6, g: 6, drag: 1, life: 1.2, max: 1.2, r: 0.4 + rnd() * 0.4, grow: 1.5 });
  },
  draw(ctx, C, v) {
    const a = clamp(Math.min(v.t / 5, v.life / 5), 0, 1), n = night(), k = v.k, top = HORIZON - 30 * k, base = HORIZON + 1;
    // how far down the funnel reaches: it lowers itself in, and lifts off again at the end
    const reach = clamp(Math.min((v.t - 2) / 5, (v.life - 2) / 5), 0, 1);
    drawRainCloud(ctx, v.x, top, 1.6 * k, a);
    if (reach <= 0) return;
    const bottom = lerp(top + 4, base, reach), col = n ? '120,130,150' : '170,178,190';
    ctx.save(); ctx.globalAlpha = a;
    const edge = (s, sgn) => { const y = lerp(top + 3, bottom, s), w = lerp(5 * k, 0.6 * k, Math.pow(s, 0.6)), sx = v.x + Math.sin(v.t * 1.3 + s * 2.4) * 3 * k * s; return [sx + sgn * w, y]; };
    ctx.beginPath();
    for (let i = 0; i <= 20; i++) { const [x, y] = edge(i / 20, -1); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    for (let i = 20; i >= 0; i--) { const [x, y] = edge(i / 20, 1); ctx.lineTo(x, y); }
    ctx.closePath();
    const g = ctx.createLinearGradient(v.x - 5 * k, 0, v.x + 5 * k, 0);
    g.addColorStop(0, `rgba(${col},0.35)`); g.addColorStop(0.5, `rgba(${col},0.8)`); g.addColorStop(1, `rgba(${col},0.35)`);
    ctx.fillStyle = g; ctx.fill();
    // the twist: a few bands spiralling down it
    ctx.strokeStyle = n ? 'rgba(60,66,80,0.5)' : 'rgba(110,118,130,0.5)'; ctx.lineWidth = 0.3;
    for (let b = 0; b < 6; b++) {
      const s = ((b / 6 + v.t * 0.4) % 1), y = lerp(top + 3, bottom, s), w = lerp(5 * k, 0.6 * k, Math.pow(s, 0.6)), sx = v.x + Math.sin(v.t * 1.3 + s * 2.4) * 3 * k * s;
      ctx.beginPath(); ctx.moveTo(sx - w, y); ctx.quadraticCurveTo(sx, y + 1.2 * k, sx + w, y + 0.4 * k); ctx.stroke();
    }
    // spray where it touches the sea
    if (reach > 0.95) { ctx.globalAlpha = a * 0.6; ell(ctx, v.x + Math.sin(v.t * 1.3 + 2.4) * 3 * k, base, 4 * k, 1 * k, C.foam); }
    ctx.restore();
  }
});

/* ---------------------------------------------------------------- migrating birds */
// Little songbirds on their way somewhere better stop off in the palm: they fly in, sit along the
// fronds and chirp, and all take off together. In a story (W.animals.migrants) tweak "play":
// "come" brings them in, "wilson" sends a few onto Wilson (head, shoulders, hand), "go" scatters them.
const MIGRANT_PERCH = [[-22, -13], [-15, -20], [-7, -25], [1, -27], [9, -25], [16, -20], [23, -13], [29, -6], [-28, -7], [-11, -23]];
function drawSongbird(ctx, x, y, dir, fly, k, t, chirp) {
  const n = night(), body = n ? '#262a3a' : '#2a3458', belly = n ? '#9a98a0' : '#f6f0e4', wing = n ? '#1c2030' : '#1e2644', throat = n ? '#7a4a3a' : '#d8582a';
  inked(ctx, () => scaled(ctx, x, y, () => {
    ctx.scale(dir, 1);
    if (!fly) { line(ctx, -0.1, -0.3, -0.2, 0.3, 0.12, '#3a2a20'); line(ctx, 0.3, -0.3, 0.3, 0.3, 0.12, '#3a2a20'); }
    shape(ctx, wing, c => { c.moveTo(-0.6, -1); c.lineTo(-2, -1.4); c.lineTo(-1.8, -0.7); c.closePath(); });   // tail
    ell(ctx, 0, -0.9, 1, 0.7, body); ell(ctx, 0.25, -0.7, 0.6, 0.4, belly);
    ell(ctx, 0.85, -1.45, 0.48, 0.45, body); ell(ctx, 1.0, -1.15, 0.32, 0.22, throat);
    shape(ctx, '#e8a030', c => { c.moveTo(1.25, -1.5); c.lineTo(1.7 + (chirp ? 0.1 : 0), chirp ? -1.7 : -1.45); c.lineTo(1.25, -1.3); c.closePath(); });
    if (fly) { const w = Math.sin(t * 28) * 1.6; shape(ctx, wing, c => { c.moveTo(0.3, -1.1); c.lineTo(-0.9, -2.6 - w); c.lineTo(-0.8, -0.9); c.closePath(); }); }
    else shape(ctx, wing, c => { c.moveTo(0.4, -1.1); c.quadraticCurveTo(-0.6, -1.4, -1.2, -0.8); c.quadraticCurveTo(-0.2, -0.6, 0.4, -0.8); c.closePath(); });
    if (!INK) ell(ctx, 0.95, -1.55, 0.1, 0.1, '#1b1420');
  }, k));
}
function newMigrants(n, dir) {
  const top = palmTop();
  return Array.from({ length: n }, (_, i) => {
    const p = MIGRANT_PERCH[i % MIGRANT_PERCH.length];
    return { x: top.x - dir * (140 + i * 7), y: top.y - 40 - rnd() * 20, px: p[0], py: p[1], landed: false, delay: i * 0.25, dir, chirp: 0, hop: rnd() * 9, on: null };
  });
}
// Where a bird is headed: its spot on a frond, or on Wilson.
function migrantTarget(b) {
  if (b.on) { const a = anchor(b.on.at); return { x: a.x + b.on.dx, y: a.y + b.on.dy }; }
  const top = palmTop(), sway = (W.palm.sway || 0) * 6;
  return { x: top.x + b.px + sway * (1 + b.py / 10), y: top.y + b.py + Math.abs(b.px) * 0.05 };
}
function updateMigrants(m, dt) {
  m.t = (m.t || 0) + dt;
  for (const b of m.birds) {
    if (m.gone) { b.landed = false; b.x += b.dir * 40 * dt; b.y -= (14 + b.delay * 6) * dt; continue; }
    if ((b.delay -= dt) > 0) continue;
    const to = migrantTarget(b);
    if (!b.landed) {
      const dx = to.x - b.x, dy = to.y - b.y, d = Math.hypot(dx, dy), sp = Math.min(d, 45 * dt);
      if (d > 0.01) { b.x += dx / d * sp; b.y += dy / d * sp - Math.sin(Math.min(1, d / 60) * Math.PI) * 4 * dt; b.dir = dx >= 0 ? 1 : -1; }
      if (d < 0.5) b.landed = true;
    } else {
      b.x = to.x; b.y = to.y;
      if (rnd() < dt * 0.5) b.chirp = 0.3;
      if (rnd() < dt * 0.15) b.dir = -b.dir;
    }
    b.chirp = Math.max(0, b.chirp - dt);
  }
}
function drawMigrants(ctx, m) { for (const b of m.birds) drawSongbird(ctx, b.x, b.y, b.dir, !b.landed, 1.7, W.t + b.hop, b.chirp > 0); }
addVisitor({
  kind: 'migrants', weight: 0.8, front: true,
  when: () => AMBIENT_EVERYDAY() && !W.palm.gone && !(W.palm.fall > 0) && !W.animals.migrants.on && !W.visitors.some(v => v.kind === 'migrants'),
  spawn: (dir) => ({ dir, birds: newMigrants(6 + Math.floor(rnd() * 4), dir), life: 34, gone: false }),
  update(v, dt) {
    if (!v.gone && (v.life < 7 || W.palm.shake > 0.1)) v.gone = true;
    updateMigrants(v, dt);
    if (v.gone && v.birds.every(b => b.y < view.top - 5)) v.life = 0;
  },
  draw(ctx, C, v) { drawMigrants(ctx, v); }
});
W.animals.migrants = { kind: 'migrants', visible: false, x: 0, y: 0, play: null, on: false, m: null };

/* ---------------------------------------------------------------- a sea turtle to ride */
// "seaturtle": a big sea turtle as a prop, so Wilson can "board" it. Move it with "float": true
// along the waterline (y about 135); tweak "sink" (0..1) to take it under. "deck" is where he sits.
W.props.seaturtle = { kind: 'seaturtle', state: 'hidden', x: 0, y: 0, rot: 0, sink: 0, deck: 5.6, dir: -1, lastX: 0, phase: 0 };
REST_HEIGHT.seaturtle = 0;
function drawSeaTurtle(ctx, C) {
  const p = W.props.seaturtle; if (p.state === 'hidden') return;
  // the rigged turtle (turtle.js), half again as big as the nesting one, swimming at the waterline
  const b = p.body || (p.body = { visible: true, seed: 0.3 });
  Object.assign(b, { x: p.x, y: p.y + 2.6 + (p.sink || 0) * 9, water: p.y, dir: p.dir, k: 2.6, sink: 0 });
  drawTurtle(ctx, C, b);
  if (p.moving) { ctx.globalAlpha = 0.5; ell(ctx, p.x - p.dir * 14, p.y + 0.4, 5, 0.7, C.foam); ctx.globalAlpha = 1; }
}

/* ---------------------------------------------------------------- hooks for batch 3 */
{
  const reset2 = resetWildlife2, update2 = updateWildlife2, mid2 = drawWildlife2Mid, front2 = drawWildlife2Front;
  resetWildlife2 = function () {
    reset2();
    Object.assign(W.animals.migrants, { play: null, on: false, m: null });
    Object.assign(W.props.seaturtle, { state: 'hidden', sink: 0, rot: 0 });
  };
  updateWildlife2 = function (dt) {
    update2(dt);
    // the story flock
    const mg = W.animals.migrants;
    if (mg.play) {
      const play = mg.play; mg.play = null;
      if (play === 'come') { mg.on = true; mg.m = { birds: newMigrants(9, -1), gone: false }; }
      if (play === 'wilson' && mg.m) {
        const spots = [{ at: 'wilson.head', dx: 0.5, dy: -3.6 }, { at: 'wilson.head', dx: -4.5, dy: 4.5 }, { at: 'wilson.head', dx: 4.5, dy: 4.5 }, { at: 'wilson.hand', dx: 0, dy: -0.8 }];
        mg.m.birds.slice(0, spots.length).forEach((b, i) => { b.on = spots[i]; b.landed = false; b.delay = i * 0.7; });
      }
      if (play === 'go' && mg.m) mg.m.gone = true;
    }
    if (mg.m) { updateMigrants(mg.m, dt); if (mg.m.gone && mg.m.birds.every(b => b.y < view.top - 5)) { mg.m = null; mg.on = false; } }
    // the turtle: rowing when she moves, facing the way she goes
    const tu = W.props.seaturtle;
    if (tu.state !== 'hidden') {
      const dx = tu.x - tu.lastX; tu.lastX = tu.x; tu.moving = Math.abs(dx) > 0.002;
      if (tu.moving) { tu.dir = dx > 0 ? 1 : -1; tu.phase += dt * 4; }
      if (W.wilson.ride === 'seaturtle') W.wilson.dir = tu.dir;   // he faces the way she swims
      tu.rot = 0;
    }
  };
  // Forest lying on the sand gets nudged aside by a turtle or a crab walking into him, rolling
  // away instead of the two of them being drawn through each other.
  const nudgeForest = (dt) => {
    const F = W.props.forest; if (F.state !== 'rest') return;
    for (const [a, r] of [[W.animals.turtle, 15], [W.animals.hermit, 8]]) {
      if (!a || !a.visible || !r || Math.abs(a.y - GROUND) > 6) continue;
      const d = F.x - a.x; if (Math.abs(d) >= r) continue;
      const away = d === 0 ? (a.dir || 1) : Math.sign(d), lo = shoreEdge() + 4, hi = SAND_RIGHT - 4;
      let nx = F.x + away * Math.min(r - Math.abs(d), 40 * dt);
      if (nx < lo || nx > hi) nx = clamp(F.x - away * 40 * dt, lo, hi);   // pinned at the water: round the other side
      F.rot = (F.rot || 0) + (nx - F.x) / 5; F.x = nx;
    }
  };
  const update3 = updateWildlife2;
  updateWildlife2 = function (dt) { update3(dt); nudgeForest(dt); };
  drawWildlife2Mid = function (ctx, C) { mid2(ctx, C); drawSeaTurtle(ctx, C); };
  drawWildlife2Front = function (ctx, C) { front2(ctx, C); if (W.animals.migrants.m) drawMigrants(ctx, W.animals.migrants.m); };
}

/* ---------------------------------------------------------------- clear the stage */
// { "do": "clear", "what": "forest", "from": [84, 118], "to": 148 }: if that prop is lying on the
// sand between "from", Wilson walks up and kicks it over to "to" first (a lob, so it clears the
// rock); otherwise nothing happens. For stories that need a stretch of beach to themselves.
EXTRA_BLOCKS.clear = s => {
  const p = W.props[s.what], [lo, hi] = s.from || [-1e9, 1e9];
  if (!p || p.state !== 'rest' || p.x < lo || p.x > hi) return { update: () => true };
  const right = (s.to ?? p.x) > p.x;
  return sequence([
    { do: 'walk', to: p.x + (right ? -7 : 7) },
    { do: 'face', dir: right ? 'right' : 'left' },
    { together: [
      { do: 'anim', anim: 'kick', for: 0.9 },
      { then: [{ do: 'wait', for: 0.35 }, { do: 'drop', what: s.what, from: s.what, onto: [s.to, GROUND], time: 1, bounce: 0 }] }
    ] }
  ]);
};
