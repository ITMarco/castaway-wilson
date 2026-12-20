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
  if (W.props.coconut.state === 'palm' && !W.palm.gone && (W.palm.grow ?? 1) > 0.9) { const p = palmTop(); drawCoconut(ctx, C, p.x, p.y, palmAngle(), 'coconut'); }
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
// drawShip, drawAnvil, drawForest, drawGull, drawDolphin and drawCrab are in sprites.js.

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
  if (who === 'poseidon') { const p = W.animals.poseidon; return { x: p.x + (p.dir || 1) * 4, y: GROUND + 3 - 112 * POSEIDON_K, d: p.dir || 1 }; }
  if (who === 'santa') { const s = W.props.sleigh, d = s.dir || 1; return { x: s.x + d * 5.8 * SLEIGH_K, y: s.y - 17 * SLEIGH_K, d }; }
  if (who === 'claus') { const c = W.animals.claus, d = c.dir || 1; return { x: c.x + d * 2 * CLAUS_K, y: c.y - 27 * CLAUS_K, d }; }
  if (who === 'galleon') { const gp = W.props.galleon, q = galPt(gp, -12, -36); return { x: q.x, y: q.y, d: gp.dir || 1 }; }   // over her mizzen top
  if (who === 'ship' || who === 'ship2') {   // its funnel: a horn blast
    const sh = who === 'ship2' ? W.ship2 : W.ship, k = sh.near ? 2.6 : 1, d = sh.dir || 1;
    return { x: sh.x - 2.6 * k * d, y: HORIZON + 9 * (sh.near || 0) - 6.5 * k, d };
  }
  if (who === 'goldfish' || who === 'mermaid' || who === 'gull' || who === 'gull2') return fishBubbleAnchor(who);
  const kb = kidsBubble(who); if (kb) return kb;
  if (who === 'chick') { const c = W.animals.chick; return { x: c.x, y: c.y - 5, d: c.dir || 1 }; }
  if (who === 'ranger') { const r = W.animals.ranger; return { x: r.x + (r.dir || 1) * 1, y: r.y - 40 * RANGER_K, d: r.dir || 1 }; }
  const r = W.wilson.rig; return { x: r.head.x, y: r.head.y - 4 * WILSON_SCALE, d: r.front ? 1 : r.d };
}
const GRAWLIX = '#@$%&!*?';
/* ------------------------------------------------------ thought cloud */
// A comic-book thought cloud: puffy lobes with an outline, a shaded underside, white highlights,
// and a trail of shrinking puffs down to his head. It pops in puff by puff and bobs gently.
// b.box (its world centre, size and pop-in scale) is kept up to date, so an episode can make the
// cloud do things: b.free = { x, y } lets it drift loose from his head, b.rain > 0 makes it rain.
const CLOUD_LOBES = [[-7.2, 1.2, 3.6], [-4.6, -2.4, 4.2], [-0.6, -3.9, 4.8], [3.8, -2.8, 4.3], [7.2, 0.6, 3.7],
  [4.8, 3.2, 3.5], [0.6, 3.9, 3.8], [-3.8, 3.4, 3.6]];
const CLOUD_COL = {
  day: { fill: '#c9e6f6', shade: '#98c1dc', line: '#4b6ea8', hi: '#ffffff' },
  night: { fill: '#9fb8d8', shade: '#7290b8', line: '#2a3f6c', hi: '#e6eeff' }
};
function cloudPath(c, sx, sy, grow) {
  c.beginPath();
  for (const [x, y, r] of CLOUD_LOBES) { c.moveTo(x * sx + (r + grow) * sx, y * sy); c.ellipse(x * sx, y * sy, (r + grow) * sx, (r + grow) * sy, 0, 0, TAU); }
}
// Where the cloud sits when it is not loose: up and to the side of his head.
function thoughtHome(who) { const a = bubbleAnchor(who), K = 1.45; return { x: a.x + a.d * 13 * K, y: a.y - 17 * K }; }
// b.size grows the cloud (1 = normal), b.storm (0..1) turns it into a dark rain cloud.
const STORM_COL = { fill: '#69717f', shade: '#4a515e', line: '#1e222b', hi: '#9aa2b2' };
function drawThought(ctx, C, b, a, t) {
  const K = 1.45, d = a.d, base = CLOUD_COL[W.time] || CLOUD_COL.day, st = clamp(b.storm || 0, 0, 1);
  const col = st > 0 ? Object.fromEntries(Object.keys(base).map(n => [n, mixHex(base[n], STORM_COL[n], st)])) : base;
  const pop = i => ease(clamp((b.t - i * 0.09) / 0.14, 0, 1)) * (1 + 0.12 * Math.sin(clamp((b.t - i * 0.09) / 0.3, 0, 1) * Math.PI));
  const bob = Math.sin(t * 1.6) * 0.5;
  const home = { x: a.x + d * 13 * K, y: a.y - 17 * K + bob };
  const at = b.free ? { x: b.free.x, y: b.free.y + bob } : home;
  const k = pop(3) * (b.size || 1);
  b.box = { x: at.x, y: at.y, w: 22 * K * k, h: 15 * K * k, k };
  const lw = 0.45 / K;
  // the trail of puffs from his head up to the cloud
  if (!b.free || b.trail) for (let i = 0; i < 3; i++) {   // "trail": a loose cloud still trails back to his head (a dream)
    const f = (i + 1) / 4, pk = pop(i);
    if (pk <= 0) continue;
    const px = lerp(a.x + d * 3 * K, at.x - d * 4 * K, f), py = lerp(a.y - 1 * K, at.y + 8 * K, f) - Math.sin(f * Math.PI) * 1.5 * K;
    const r = (0.7 + i * 0.55) * K * pk;
    ctx.save(); ctx.translate(px, py);
    ell(ctx, 0, 0, r * 1.3 + lw * K * 1.6, r + lw * K * 1.6, col.line);
    ell(ctx, 0, 0, r * 1.3, r, col.fill);
    ell(ctx, -r * 0.3, -r * 0.35, r * 0.55, r * 0.25, col.hi);
    ctx.restore();
  }
  if (k <= 0) return;
  ctx.save(); ctx.translate(at.x, at.y); ctx.scale(K * k, K * k);
  const sx = 1.15, sy = 0.95;
  ctx.fillStyle = col.line; cloudPath(ctx, sx, sy, 0.55); ctx.fill();
  ctx.fillStyle = col.fill; cloudPath(ctx, sx, sy, 0); ctx.fill();
  // shaded underside and white highlights, kept inside the cloud
  ctx.save(); cloudPath(ctx, sx, sy, 0); ctx.clip();
  ctx.fillStyle = col.shade;
  ctx.beginPath(); for (const [x, y, r] of CLOUD_LOBES) if (y > 0) { ctx.moveTo(x * sx + r * sx, y * sy + 1.3); ctx.ellipse(x * sx, y * sy + 1.3, r * sx, r * sy, 0, 0, TAU); }
  ctx.rect(-12, 4.2, 24, 6); ctx.fill();
  ctx.fillStyle = col.fill;
  ctx.beginPath(); ctx.ellipse(0, -0.6, 8.6 * sx, 3.7 * sy, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = col.hi; ctx.lineCap = 'round';
  for (const [x, y, r] of CLOUD_LOBES) if (y < 1.5) {
    ctx.lineWidth = 0.45; ctx.beginPath(); ctx.ellipse(x * sx, y * sy, (r - 0.9) * sx, (r - 0.9) * sy, 0, Math.PI * 1.08, Math.PI * 1.45); ctx.stroke();
  }
  ctx.restore();
  ctx.restore();
  // Rain, for episodes that make the thought come true.
  // A little drizzle (rain up to 1) or, above 1, a cloudburst: heavy streaks pouring out of a small cloud.
  for (let n = b.rain * (b.size || 1); n > 0; n--) if (n >= 1 || Math.random() < n) {
    const x = at.x + (Math.random() - 0.5) * 16 * K * k, y = at.y + 5 * K * k;
    if (b.rain > 1) W.parts.push({ k: 'burst', x, y, vx: -3, vy: 110, g: 160, life: 2, max: 2, floor: GROUND - 2 + Math.random() * 16 });
    else fx('rain', { x, y });
  }
}
function drawBubbles(ctx, C, t, skin) {
  const K = 1.45;
  for (const who in W.bubbles) {
    const b = W.bubbles[who]; if (!b || b.kind === 'zzz') continue;
    const a = bubbleAnchor(who), d = a.d;
    const bx = a.x + d * 8 * K, by = a.y - 11 * K, k = ease(clamp(b.t / 0.15, 0, 1));
    ctx.save(); ctx.translate(bx, by); ctx.scale(k * K, k * K);
    if (b.kind === 'thought') {
      ctx.restore();
      drawThought(ctx, C, b, a, t);
      ctx.save(); ctx.translate(b.box.x, b.box.y); ctx.scale(K * b.box.k, K * b.box.k);
      if ((b.storm || 0) > 0.3) { /* a storm cloud has no picture in it */ }
      else if (b.icon === 'coconut') { ctx.save(); ctx.scale(1.8 / PROP_SCALE, 1.8 / PROP_SCALE); drawCoconut(ctx, C, 0, 0, 0.3, 'coconut'); ctx.restore(); }
      else if (b.icon === 'rain') {
        // a little rain cloud watering a palm
        for (let i = 0; i < 4; i++) { const f = (t * 1.4 + i / 4) % 1; line(ctx, -2.4 + i * 1.6, -0.6 + f * 3.4, -2.6 + i * 1.6, 0.4 + f * 3.4, 0.45, '#3f8fd8'); }
        ell(ctx, -1.2, -2.6, 2.4, 1.3, '#8fa3b8'); ell(ctx, 1.3, -2.9, 2.2, 1.4, '#8fa3b8'); ell(ctx, 0.2, -2.2, 3.2, 1.1, '#a9bccf');
        line(ctx, 3.6, 4.2, 3.9, 1.2, 0.5, '#7a5428'); ell(ctx, 3.9, 1.1, 1.5, 0.5, '#4f9a3c', -0.3); ell(ctx, 4.1, 1.2, 1.4, 0.45, '#4f9a3c', 0.5);
      }
      else if (b.icon === 'heart') {
        const p = 1 + 0.08 * Math.sin(t * 6);
        ctx.save(); ctx.scale(p, p);
        shape(ctx, C.paint, c => { c.moveTo(0, 3.2); c.bezierCurveTo(-4.6, 0, -3.4, -4, 0, -1.8); c.bezierCurveTo(3.4, -4, 4.6, 0, 0, 3.2); });
        ell(ctx, -1.5, -1.6, 0.8, 0.5, 'rgba(255,255,255,0.5)', -0.5);
        ctx.restore();
      }
      else if (b.icon === 'brokenheart') {
        // the heart, cracked down the middle, its halves drifting apart
        const gap = 0.4 + 0.3 * Math.min(1, b.t / 1.2);
        for (const side of [-1, 1]) {
          ctx.save(); ctx.translate(side * gap, 0.3 * (side + 1)); ctx.rotate(side * 0.12 * Math.min(1, b.t / 1.2));
          shape(ctx, '#9c2a14', c => {
            c.moveTo(0, -1.8);
            if (side < 0) { c.bezierCurveTo(-3.4, -4, -4.6, 0, 0, 3.2); c.lineTo(-0.5, 1.6); c.lineTo(0.5, 0.4); c.lineTo(-0.6, -0.6); }
            else { c.bezierCurveTo(3.4, -4, 4.6, 0, 0, 3.2); c.lineTo(-0.5, 1.6); c.lineTo(0.5, 0.4); c.lineTo(-0.6, -0.6); }
            c.closePath();
          });
          ctx.restore();
        }
      }
      else if (b.icon === 'drumstick') {
        // a roast leg on the bone, steaming
        shape(ctx, '#b8662a', c => blob(c, [[-3.4, -0.6], [-2.4, -2.8], [0.4, -2.6], [1.6, -0.6], [0.2, 1.4], [-2.6, 1.2]]));
        ell(ctx, -1.8, -1.6, 1.2, 0.45, 'rgba(255,230,170,0.6)', -0.4);
        line(ctx, 1.2, -0.4, 3.4, 1.6, 0.9, '#f3ead6'); ell(ctx, 3.6, 1.4, 0.7, 0.55, '#f3ead6'); ell(ctx, 3.3, 2.1, 0.6, 0.5, '#f3ead6');
        for (let i = 0; i < 3; i++) { const f = (t * 0.8 + i / 3) % 1; ctx.globalAlpha = 0.6 * (1 - f); curve(ctx, 0.3, '#ffffff', c => { c.moveTo(-2 + i * 1.4, -3 - f * 2); c.quadraticCurveTo(-1.4 + i * 1.4, -3.6 - f * 2, -2 + i * 1.4, -4.2 - f * 2); }); ctx.globalAlpha = 1; }
      }
      else if (b.icon === 'boat') {
        // a little yellow dinghy riding the waves, off towards home
        const r = Math.sin(t * 2) * 0.12;
        ctx.save(); ctx.rotate(r);
        shape(ctx, '#f2c62a', c => blob(c, [[-4, 0.6], [-4.4, -1.4], [0, -1.2], [4.4, -1.6], [4, 0.6]]));
        ctx.fillStyle = '#e2582a'; ctx.fillRect(-4, -0.6, 8, 0.5);
        line(ctx, 0.6, -1.2, 0.6, -5.6, 0.35, '#6b4a2a');
        shape(ctx, '#fbf6ea', c => { c.moveTo(0.9, -5.4); c.lineTo(3.6, -1.8); c.lineTo(0.9, -1.8); c.closePath(); });
        ctx.restore();
        curve(ctx, 0.5, '#3f8fd8', c => { for (let i = 0; i < 3; i++) { c.moveTo(-5 + i * 3.4, 1.6); c.quadraticCurveTo(-3.3 + i * 3.4, 0.6, -1.6 + i * 3.4, 1.6); } });
      }
      else if (b.icon === 'naughty') {
        // Santa's list, the naughty one, with a tick against the first name on it
        shape(ctx, '#f4ead0', c => c.rect(-3.4, -3.8, 6.8, 7.4));
        ell(ctx, 0, -3.8, 3.8, 0.7, '#e2d2a8'); ell(ctx, 0, 3.6, 3.8, 0.7, '#e2d2a8');
        text(ctx, 'NAUGHTY', 0, -2.2, 1.5, '#c0281e', skin.font);
        for (let i = 0; i < 4; i++) line(ctx, -1.4, -0.6 + i * 1.1, 2.6, -0.6 + i * 1.1, 0.3, '#8a7a5a');
        curve(ctx, 0.45, '#c0281e', c => { c.moveTo(-2.8, -0.6); c.lineTo(-2.3, -0.1); c.lineTo(-1.6, -1.2); });
      }
      else if (b.icon === 'medic') {
        // a first-aid sign: a red cross on a white disc
        ell(ctx, 0, 0, 4.2, 4.2, C.ink); ell(ctx, 0, 0, 3.7, 3.7, '#ffffff');
        ctx.fillStyle = '#d42a22'; ctx.fillRect(-0.9, -2.7, 1.8, 5.4); ctx.fillRect(-2.7, -0.9, 5.4, 1.8);
      }
      else if (drawXmasIcon(ctx, b, t)) { /* xmas.js */ }
      else if (drawKingsdayIcon(ctx, b, t)) { /* kingsday.js */ }
      else if (drawSeasonsIcon(ctx, b, t, C)) { /* seasons.js */ }
      else if (drawGoldfishIcon(ctx, b, t)) { /* goldfish.js */ }
      else if (drawGoldfish2Icon(ctx, b, t)) { /* goldfish2.js */ }
      else if (drawWildlifeIcon(ctx, b, t)) { /* wildlife.js */ }
      else if (b.icon === 'x') { line(ctx, -2.5, -2.5, 2.5, 2.5, 1.4, C.grawlix); line(ctx, -2.5, 2.5, 2.5, -2.5, 1.4, C.grawlix); }
      else { const w = (b.icon || '?').length; text(ctx, b.icon || '?', 0, 0.5, w > 3 ? Math.max(3.5, 26 / w) : 8, C.ink, skin.font); }   // a word shrinks to fit the cloud
    } else {
      // speech bubble: a picture (goldfish.js: air bubbles, for talking under water), grawlix or text
      if (b.icon && b.kind === 'speech') {
        shape(ctx, C.ink, c => { c.moveTo(-d * 4, 3.5); c.lineTo(-d * 8, 9); c.lineTo(-d * 1, 3.5); });
        ell(ctx, 0, 0, 11.5, 5.8, C.ink); ell(ctx, 0, 0, 10.8, 5.1, C.bubble);
        shape(ctx, C.bubble, c => { c.moveTo(-d * 3.6, 3.2); c.lineTo(-d * 7, 7.6); c.lineTo(-d * 1.6, 3.2); });
        drawSpeechIcon(ctx, b, t, C);
        ctx.restore(); continue;
      }
      let txt = b.text || '...';
      if (b.kind === 'grawlix') { const n = Math.floor(b.t * 5); txt = ''; for (let i = 0; i < 4; i++) txt += GRAWLIX[(n * 3 + i * 5) % GRAWLIX.length]; }
      // a longer line gets a wider bubble, in smaller letters; "\n" breaks it into lines and the bubble grows taller
      const lines = txt.split('\n'), fs = lines.length > 1 ? 4.6 : txt.length > 8 ? 5.2 : 6.5;
      ctx.font = `bold ${fs}px ${skin.font}`;
      const rx = Math.max(11.5, Math.max(...lines.map(l => ctx.measureText(l).width)) / 2 / 0.86 + 2.5);
      const lh = fs * 1.15, ry = 5.8 + (lines.length - 1) * lh * 0.62, oy = -(ry - 5.8);   // grows upwards too
      shape(ctx, C.ink, c => { c.moveTo(-d * 4, 3.5); c.lineTo(-d * 8, 9); c.lineTo(-d * 1, 3.5); });
      const ox = d * (rx - 11.5);   // grows away from his head
      ell(ctx, ox, oy, rx, ry, C.ink); ell(ctx, ox, oy, rx - 0.7, ry - 0.7, C.bubble);
      shape(ctx, C.bubble, c => { c.moveTo(-d * 3.6, 3.2); c.lineTo(-d * 7, 7.6); c.lineTo(-d * 1.6, 3.2); });
      lines.forEach((l, i) => text(ctx, l, ox, oy + 0.4 + (i - (lines.length - 1) / 2) * lh, fs, b.kind === 'grawlix' ? C.grawlix : C.ink, skin.font));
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
    // a proper puff of them: plenty, spread wide, drifting down slowly before they fade
    for (let i = 0; i < 11; i++) { const life = 2.4 + rnd() * 1.4; P.push({ k: 'feather', x: at.x + (rnd() - 0.5) * 3, y: at.y + (rnd() - 0.5) * 2, vx: (rnd() - 0.5) * 26, vy: -6 - rnd() * 12, g: 8, drag: 0.9, life, max: life, ph: rnd() * 6 }); }
  } else if (kind === 'sand') {
    P.push({ k: 'sand', x: at.x, y: at.y, vx: at.vx * 1.3, vy: -48 - rnd() * 26, g: G, life: 0.8, max: 0.8 });
  } else if (kind === 'z') {
    P.push({ k: 'z', x: at.x, y: at.y, vx: -4.5, vy: -8, g: 0, life: 2.4, max: 2.4 });
  } else if (kind === 'rain') {
    P.push({ k: 'rain', x: at.x, y: at.y, vx: 0, vy: 60, g: 120, life: 1.2, max: 1.2 });
  } else if (kind === 'tear') {
    P.push({ k: 'tear', x: at.x, y: at.y, vx: at.vx || 0, vy: -14, g: 140, life: 0.8, max: 0.8 });
  } else if (kind === 'splash') {
    for (let i = 0; i < 4; i++) P.push({ k: 'spray', x: at.x + (rnd() - 0.5) * 4, y: at.y, vx: (rnd() - 0.6) * 30, vy: -30 - rnd() * 30, g: 160, life: 0.6, max: 0.6 });
  } else if (kind === 'pop') {
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; P.push({ k: 'puff', x: at.x + Math.cos(a) * 6, y: at.y + Math.sin(a) * 4, vx: Math.cos(a) * 26, vy: Math.sin(a) * 18, g: 0, life: 0.5, max: 0.5 }); }
    P.push({ k: 'flash', x: at.x, y: at.y, life: 0.2, max: 0.2 });
  } else if (kind === 'sparkle') {
    // a magic little twinkle: stars drifting out and fading
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + rnd() * 0.4; P.push({ k: 'star', x: at.x + Math.cos(a) * 3, y: at.y + Math.sin(a) * 5, vx: Math.cos(a) * 12, vy: Math.sin(a) * 12 - 4, g: 0, life: 0.9, max: 0.9 }); }
  } else if (kind === 'stardust') {
    // the golden twinkles a flying sleigh leaves behind
    P.push({ k: 'spark', x: at.x, y: at.y, vx: (rnd() - 0.5) * 4, vy: 3 + rnd() * 4, g: 0, life: 0.9 + rnd() * 0.6, max: 1.5, col: rnd() < 0.7 ? '#ffd86a' : '#ffffff' });
  } else if (kind === 'smoke') {
    P.push({ k: 'smoke', x: at.x, y: at.y, vx: 1.5, vy: -7, g: 0, life: 2.2, max: 2.2 });
  } else if (kind === 'fling') {
    // a shovel- or bucketful thrown: a clump of water (or sand) flying, in a spray of drops
    const wet = at.what !== 'sand', n = wet ? 7 : 6;
    for (let i = 0; i < n; i++) P.push({ k: wet ? 'drop' : 'clump', x: at.x + (rnd() - 0.5) * 2, y: at.y + (rnd() - 0.5) * 2, vx: at.vx * (0.8 + rnd() * 0.4), vy: at.vy * (0.85 + rnd() * 0.3), g: G * 0.55, life: 2.5, max: 2.5, floor: at.floor ?? GROUND, big: i === 0 });
  } else if (kind === 'exhale') {
    P.push({ k: 'smoke', x: at.x, y: at.y, vx: (at.vx || 0) * (0.7 + rnd() * 0.6), vy: -3 - rnd() * 4, g: 0, life: 1.8, max: 1.8, big: 1 });
  } else if (kind === 'unravel') {
    // a bandage bursting off: white strips flung out every way, curling as they fall
    for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.36 + (rnd() - 0.5) * 0.2; P.push({ k: 'strip', x: at.x, y: at.y, vx: Math.cos(a) * (40 + rnd() * 30), vy: Math.sin(a) * (40 + rnd() * 30), g: 90, drag: 1.2, life: 1.8, max: 1.8, ph: rnd() * 6, len: 2 + rnd() * 2.5 }); }
  } else if (kind === 'bolt') {
    addBolt(at);   // lightning (adventures.js)
  } else if (kind === 'ring') {
    P.push({ k: 'ring', x: at.x, y: at.y, vx: 1.5, vy: -6, g: 0, life: 2.4, max: 2.4 });
  } else if (kind === 'sparkle') {
    P.push({ k: 'sparkle', x: at.x, y: at.y, vx: 0, vy: 0, g: 0, life: 0.7, max: 0.7 });
  }
}
function updateParts(dt) {
  const P = W.parts;
  for (let i = P.length - 1; i >= 0; i--) {
    const p = P[i]; p.life -= dt;
    if ((p.k === 'drop' || p.k === 'clump') && p.vy > 0 && p.y > p.floor) {
      P.splice(i, 1);
      if (p.big) { if (p.k === 'drop') fx('splash', { x: p.x, y: p.floor }); else fx('dust', { x: p.x, y: p.floor }); }
      continue;
    }
    if (p.k === 'pour' && p.y > p.floor) {
      P.splice(i, 1);
      // where it lands: a ring on the sea (or a crown on the sand), only for the nearer drops
      if (p.z > 0.2 && Math.random() < 0.6) P.push({ k: 'plip', x: p.x, y: p.floor, z: p.z, life: 0.32, max: 0.32, sand: onLand(p.x, p.floor) });
      continue;
    }
    if (p.life <= 0 || ((p.k === 'sand' || p.k === 'rain') && p.y > GROUND) || (p.k === 'burst' && p.y > p.floor)) { P.splice(i, 1); continue; }
    if (p.vx !== undefined) { p.vy += (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
    if (p.k === 'feather') p.x += Math.sin(W.t * 4 + p.ph) * 0.3;
    if (p.drag) { const f = Math.max(0, 1 - p.drag * dt); p.vx *= f; p.vy *= f; }
  }
}
// A loose gull feather, see-sawing as it drifts down: a curved quill, a soft vane wider on one
// side, a grey tip, the barbs showing and a split or two in the vane.
function drawFeather(ctx, p, K, C) {
  const night = W.time === 'night', L = 1.8 * K, a = p.ph + Math.sin(W.t * 4 + p.ph) * 0.6, flip = 0.85 + 0.15 * Math.cos(W.t * 3 + p.ph);
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(a); ctx.scale(1, flip * (p.ph > 3 ? 1 : -1));
  // the shaft: a gentle curve, bare at the quill end
  const sh = u => ({ x: lerp(-1.25, 1, u) * L, y: -Math.sin(u * Math.PI) * 0.22 * L + u * 0.05 * L });
  // the vane hugs the shaft from a third of the way along to the tip: broad on the outside of the
  // curve, narrow inside, ragged where the barbs have parted
  const vane = c => {
    const top = [], bot = [];
    for (let i = 0; i <= 10; i++) { const u = 0.3 + 0.7 * i / 10, q = sh(u), w = Math.sin(Math.min(1, (u - 0.3) / 0.62) * Math.PI * 0.5) * (u > 0.92 ? Math.cos((u - 0.92) / 0.08 * Math.PI * 0.5) : 1);
      const notch = (i === 4 || i === 7) ? 0.6 : 1;
      top.push([q.x, q.y - w * 0.34 * L * notch]); bot.push([q.x, q.y + w * 0.2 * L]); }
    c.moveTo(top[0][0], top[0][1]); for (const [x, y] of top) c.lineTo(x, y); for (let i = bot.length - 1; i >= 0; i--) c.lineTo(bot[i][0], bot[i][1]); c.closePath();
  };
  const white = C.gull || '#f4f4f0', ink = night ? '#1a1c2a' : '#4a4e5c';
  ctx.beginPath(); vane(ctx); ctx.fillStyle = white; ctx.fill();
  ctx.save(); ctx.beginPath(); vane(ctx); ctx.clip();
  ctx.fillStyle = night ? 'rgba(70,80,110,0.35)' : 'rgba(150,160,180,0.35)'; const t0 = sh(0.88); ctx.beginPath(); ctx.arc(t0.x + 0.3 * L, t0.y, 0.45 * L, 0, TAU); ctx.fill();   // a grey tip
  ctx.strokeStyle = night ? 'rgba(60,70,95,0.4)' : 'rgba(130,138,155,0.5)'; ctx.lineWidth = 0.04 * K;
  for (let i = 0; i < 8; i++) { const q = sh(0.34 + i * 0.08); ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q.x + 0.22 * L, q.y - 0.4 * L); ctx.moveTo(q.x, q.y); ctx.lineTo(q.x + 0.16 * L, q.y + 0.25 * L); ctx.stroke(); }
  ctx.restore();
  ctx.beginPath(); vane(ctx); ctx.strokeStyle = ink; ctx.lineWidth = 0.07 * K; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.beginPath(); for (let i = 0; i <= 12; i++) { const q = sh(i / 12); i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y); }
  ctx.strokeStyle = night ? '#4a4e5e' : '#6e685a'; ctx.lineWidth = 0.1 * K; ctx.lineCap = 'round'; ctx.stroke();
  ctx.restore();
}
function drawParts(ctx, C, skin) {
  const K = PROP_SCALE;
  for (const p of W.parts) {
    const k = p.life / p.max;
    if (skin.particleAlpha) ctx.globalAlpha = clamp(k * 1.6, 0, 1);
    if (p.k === 'flash') star(ctx, p.x, p.y, 7 * K * (1.4 - k), C.bubble);
    else if (p.k === 'star') inked(ctx, () => star(ctx, p.x, p.y, 2.2 * K * (0.4 + k), C.star));
    else if (p.k === 'dust' || p.k === 'sand') ell(ctx, p.x, p.y, 1.1 * K, 0.9 * K, C.sandDark);
    else if (p.k === 'feather') drawFeather(ctx, p, K, C);
    else if (p.k === 'rain') line(ctx, p.x, p.y - 1.6, p.x, p.y, 0.35, '#7fb6e8');
    else if (p.k === 'pour') {
      // a streak as long as the drop's motion blur, along the way it is falling
      // (pours from a watering can or a little rain cloud carry no depth: drawn as near, solid drops)
      const L = p.len ?? 0.03, z = p.z ?? 0.8, a = p.a ?? 0.8, col = W.time === 'night' ? '159,178,214' : '214,230,246';
      line(ctx, p.x - p.vx * L, p.y - p.vy * L, p.x, p.y, lerp(0.18, 0.62, z * z), `rgba(${col},${a.toFixed(2)})`);
    } else if (p.k === 'plip') {
      const e = 1 - k, s = lerp(0.6, 1.6, p.z), col = W.time === 'night' ? '170,190,225' : '235,245,255';
      ctx.strokeStyle = `rgba(${col},${(0.55 * k).toFixed(2)})`; ctx.lineWidth = 0.15 + 0.12 * p.z;
      if (p.sand) { for (const d of [-1, 0, 1]) line(ctx, p.x + d * 0.3 * s, p.y, p.x + d * (0.4 + e) * s, p.y - (1 - e * 0.6) * 1.2 * s * (d ? 0.7 : 1), 0.12 + 0.1 * p.z, `rgba(${col},${(0.6 * k).toFixed(2)})`); }
      else { ctx.beginPath(); ctx.ellipse(p.x, p.y, (0.3 + e * 1.4) * s, (0.1 + e * 0.35) * s, 0, 0, TAU); ctx.stroke(); }
    }
    else if (p.k === 'burst') line(ctx, p.x + 0.3, p.y - 4.5, p.x, p.y, 0.5, W.time === 'night' ? '#8fb0e0' : '#9ccaf2');
    else if (p.k === 'tear') ell(ctx, p.x, p.y, 0.55, 0.75, '#7fc4f5');
    else if (p.k === 'spray') ell(ctx, p.x, p.y, 0.7, 0.7, C.foam);
    else if (p.k === 'drop') { ell(ctx, p.x, p.y, p.big ? 1.6 : 0.7, p.big ? 1.2 : 0.7, W.time === 'night' ? '#6f8fc4' : '#9fd3f2'); if (p.big) ell(ctx, p.x - 0.4, p.y - 0.4, 0.5, 0.35, 'rgba(255,255,255,0.7)'); }
    else if (p.k === 'clump') ell(ctx, p.x, p.y, p.big ? 2 : 1, p.big ? 1.5 : 0.8, p.big ? C.sand || C.sandDark : C.sandDark);
    else if (p.k === 'smoke') { const b = p.big ? 1.6 : 1; ctx.globalAlpha = (p.big ? 0.5 : 0.35) * k; ell(ctx, p.x, p.y, (1 + (1 - k) * 2.5) * b, (0.8 + (1 - k) * 2) * b, '#d9d9d9'); ctx.globalAlpha = 1; }
    else if (p.k === 'ring') {
      const r = 1.2 + (1 - k) * 2.8; ctx.globalAlpha = Math.min(1, 1.4 * k); ctx.beginPath(); ctx.ellipse(p.x, p.y, r, r * 0.55, 0, 0, TAU);
      ctx.strokeStyle = 'rgba(70,70,80,0.35)'; ctx.lineWidth = 1.1; ctx.stroke(); ctx.strokeStyle = '#f4f4f4'; ctx.lineWidth = 0.6; ctx.stroke(); ctx.globalAlpha = 1;
    }
    else if (p.k === 'strip') { const a = W.t * 9 + p.ph, l = p.len; curve(ctx, 0.7, W.time === 'night' ? '#c8cbd8' : '#f6f3ea', c => { c.moveTo(p.x - Math.cos(a) * l, p.y - Math.sin(a) * l * 0.5); c.quadraticCurveTo(p.x + Math.sin(a) * 1.2, p.y + Math.cos(a) * 1.2, p.x + Math.cos(a) * l, p.y + Math.sin(a) * l * 0.5); }); }
    else if (p.k === 'puff') ell(ctx, p.x, p.y, 2.2 * (1.3 - k), 1.8 * (1.3 - k), C.bubble);
    else if (p.k === 'spark') { ctx.globalAlpha = clamp(k * 1.5, 0, 1) * (0.7 + 0.3 * Math.sin(W.t * 40 + p.x)); ell(ctx, p.x, p.y, 1.2, 1.2, p.col); ell(ctx, p.x, p.y, 0.5, 0.5, '#ffffff'); ctx.globalAlpha = 1; }
    else if (p.k === 'chip') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot + p.life * 12); ctx.fillStyle = W.time === 'night' ? '#9a8058' : '#e8c890'; ctx.fillRect(-0.7, -0.35, 1.4, 0.7); ctx.restore(); }
    else if (p.k === 'signal') {
      // a big round puff of smoke, rising and spreading, darker at its heart
      const age = 1 - k, r = 4.5 + age * 10;
      ctx.globalAlpha = 0.75 * Math.min(1, k * 2);
      for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + age; ell(ctx, p.x + Math.cos(a) * r * 0.45, p.y + Math.sin(a) * r * 0.3, r * 0.6, r * 0.5, i % 2 ? '#8d9096' : '#a3a6ab'); }
      ell(ctx, p.x, p.y, r * 0.7, r * 0.55, '#6f7278'); ell(ctx, p.x - r * 0.25, p.y - r * 0.25, r * 0.3, r * 0.2, 'rgba(255,255,255,0.25)');
      ctx.globalAlpha = 1;
    }
    else if (p.k === 'sparkle') star(ctx, p.x, p.y, 1.6 * Math.sin(k * Math.PI), C.glint);
    else if (p.k === 'z') text(ctx, 'z', p.x, p.y, (4 + (1 - k) * 4) * K, W.time === 'night' ? C.bubble : C.ink, skin.font);
    ctx.globalAlpha = 1;
  }
}
