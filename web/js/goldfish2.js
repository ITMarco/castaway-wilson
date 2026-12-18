'use strict';
/* Castaway Wilson - two more goldfish stories: The Upgrade and Fishing Ethics.

   The Upgrade (the-upgrade):
     palace   the goldfish's luxury home, built by Wilson: a ship's brass porthole (from the wreck)
              standing in half a giant coconut shell, with a DELUXE plaque. Show it like any prop
              (inside a build cloud: tweak "cloud" 0..1, the same cartoon cloud as the raft's).
              tweak:
                fish     true: the goldfish is in it (hide the goldfish animal at the same moment)
                pose     look (swims about, taking it in), sulk (on the bottom, nose to the glass on
                         'side', not moving a fin), swim (laps), spin (fast circles: delighted)
                side     -1 / 1 the side it sulks at
                mood     its face (see goldfish.js)
                parasol  0..1 a cocktail umbrella on top of the ring, popping open
                bubbler  0..1 a reed bubbler: a stream of bubbles inside
                disco    0..1 a tiny mirror ball inside, throwing spots of light about
                guest    true: a new tenant, a blue sea fish, swimming happy laps inside
              Moved out over the sea (move it along a path, e.g. dragged off by the crab), it goes
              under: the deeper the water, the lower it sinks, cut off at the surface.
     say/think "who": "goldfish" find the fish in the palace when it is there.
   Fishing Ethics (fishing-ethics):
     fish     the fish prop takes "size" (1 the usual; 0.6 a tiddler, 1.4 a whopper).
     cocodinner  half a coconut with its white flesh: food (in his hand, the eat anim takes bites). */

W.props.palace = { kind: 'palace', state: 'hidden', x: 0, y: 0, rot: 0, fish: false, guest: false, pose: 'look', side: -1, mood: null, parasol: 0, bubbler: 0, disco: 0, cloud: 0 };
W.props.cocodinner = { kind: 'cocodinner', state: 'hidden', x: 0, y: 0, vx: 0, vy: 0, rot: 0, bites: 0 };
Object.assign(REST_HEIGHT, { palace: 0, cocodinner: 1.2 });
EDIBLE.push('cocodinner');

const PAL_R = 6.4;   // the porthole's glass radius (world units)
const PAL_UP = 12.6; // the porthole's centre above the sand

function resetGoldfish2() {
  Object.assign(W.props.palace, { state: 'hidden', fish: false, guest: false, pose: 'look', side: -1, mood: null, parasol: 0, bubbler: 0, disco: 0, cloud: 0, fx: null, fy: null, ftilt: 0, fdir: 1 });
  Object.assign(W.props.cocodinner, { state: 'hidden', bites: 0, rot: 0 });
  W.props.fish.size = 1;
}

// Where the fish wants to be in the palace (centre cx, cy).
function palaceFishTarget(p, cx, cy) {
  const t = W.t, R = PAL_R, floor = cy + R * 0.55;
  switch (p.pose) {
    case 'sulk': { const s = p.side || -1; return { x: cx + s * R * 0.5, y: floor - 0.4 + Math.sin(t * 0.8) * 0.08, dir: s, tilt: 0.12, slow: true }; }
    case 'spin': { const a = t * 6; return { x: cx + Math.cos(a) * R * 0.45, y: cy + Math.sin(a) * R * 0.32, dir: -Math.sin(a) >= 0 ? 1 : -1, tilt: Math.cos(a) * 0.5, fast: true }; }
    case 'swim': { const s = Math.sin(t * 0.8); return { x: cx + s * R * 0.48, y: cy + 0.4 + Math.sin(t * 1.5) * 0.6, dir: Math.cos(t * 0.8) >= 0 ? 1 : -1, tilt: 0 }; }
    default: {
      // looking about: a few darts, stopping to stare at each new thing (the castle, the ball, the glass)
      const n = Math.floor(t / 1.6), spots = [[-0.45, 0.1], [0.4, 0.35], [-0.1, -0.3], [0.45, -0.1], [-0.4, 0.4]];
      const [sx, sy] = spots[n % spots.length], [px] = spots[(n + spots.length - 1) % spots.length];
      return { x: cx + sx * R, y: cy + sy * R, dir: sx >= px ? 1 : -1, tilt: Math.sin(t * 2) * 0.08 };
    }
  }
}
function palaceCentre(p = W.props.palace) { return { x: p.x, y: p.y - PAL_UP }; }
// The anchor for the goldfish's bubbles while it lives in the palace (goldfish.js asks).
function palaceFishAnchor(side) {
  const p = W.props.palace;
  if (p.state === 'hidden' || !p.fish) return null;
  const c = palaceCentre(p); return { x: c.x, y: c.y - PAL_R - 2.5, d: side(c.x) };
}

function updateGoldfish2(dt) {
  const p = W.props.palace;
  if (p.state === 'hidden' || !p.fish) { p.fx = null; return; }
  const c = palaceCentre(p), T = palaceFishTarget(p, c.x, c.y);
  if (p.fx == null) { p.fx = T.x; p.fy = T.y; p.fdir = T.dir; }
  const k = Math.min(1, dt * (T.fast ? 12 : T.slow ? 2 : 3.2));
  p.fx += (T.x - p.fx) * k; p.fy += (T.y - p.fy) * k;
  p.ftilt = (p.ftilt || 0) + ((T.tilt || 0) - (p.ftilt || 0)) * k; p.fdir = T.dir;
}

/* ------------------------------------------------------------ the palace */
// Drawn at x on the sand (y), scale s (1 in the world; small in a thought bubble). o: the state
// to draw (the palace prop, or a stand-in for the thought picture).
function drawPalaceArt(ctx, x, y, s, o) {
  const night = W.time === 'night', N = c => night ? mixHex(c, '#0c1840', 0.35) : c, t = W.t, R = PAL_R;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const cy = -PAL_UP, shellY = -6.6, SW = 10.5, SD = 6.6;
  // its shadow
  if (!o.icon) { ctx.fillStyle = night ? 'rgba(8,12,30,0.3)' : 'rgba(110,70,30,0.25)'; ctx.beginPath(); ctx.ellipse(1, 0.3, SW * 1.05, 1.3, 0, 0, TAU); ctx.fill(); }
  // the back of the shell's rim (the white flesh, seen from above)
  ell(ctx, 0, shellY, SW, 2.1, N('#5a3a1e'));
  ell(ctx, 0, shellY + 0.15, SW - 0.9, 1.5, N('#f4eedc'));
  // the parasol's stick goes behind the ring
  const par = clamp(o.parasol || 0, 0, 1);
  if (par > 0.01) line(ctx, R * 0.62, cy - R * 0.55, R * 0.95, cy - R - 5.4 * par, 0.35, N('#e8d2a0'));
  // the porthole: the glass first, and everything inside it
  within(ctx, c => c.arc(0, cy, R, 0, TAU), () => {
    ctx.fillStyle = lin(ctx, 0, cy - R, 0, cy + R, night ? [[0, '#2c5a92'], [1, '#132e60']] : [[0, '#7fd0f4'], [0.6, '#3c9fdc'], [1, '#2672b8']]);
    ctx.fillRect(-R, cy - R, 2 * R, 2 * R);
    // light coming down through the water
    if (!night) { ctx.globalAlpha = 0.16; for (let i = 0; i < 3; i++) shape(ctx, '#ffffff', c => { const bx = -3 + i * 2.6 + Math.sin(t * 0.7 + i) * 0.5; c.moveTo(bx, cy - R); c.lineTo(bx + 1.2, cy - R); c.lineTo(bx + 3.4, cy + R); c.lineTo(bx + 1.6, cy + R); c.closePath(); }); ctx.globalAlpha = 1; }
    // the sand, rippled, and a scatter of tiny shells
    ell(ctx, 0, cy + R * 1.02, R * 1.1, R * 0.5, N('#e6cf9c'));
    curve(ctx, 0.14, N('#c8ac74'), c => { c.moveTo(-R, cy + R * 0.66); for (let i = -R; i < R; i += 1.6) c.quadraticCurveTo(i + 0.4, cy + R * 0.6, i + 0.8, cy + R * 0.66); });
    for (const [sx, col] of [[-3.6, '#f2b8c0'], [1.2, '#ffffff'], [3.9, '#f6d48a']]) ell(ctx, sx, cy + R * 0.78, 0.45, 0.28, N(col));
    // a sandcastle with a flag (Wilson's work), a little treasure chest and weed
    shape(ctx, N('#d8b878'), c => { c.moveTo(-4.6, cy + R * 0.72); c.lineTo(-4.4, cy + 0.6); c.lineTo(-4.8, cy + 0.6); c.lineTo(-4.8, cy - 0.4); c.lineTo(-4.2, cy - 0.4); c.lineTo(-4.2, cy + 0.1); c.lineTo(-3.6, cy + 0.1); c.lineTo(-3.6, cy - 0.4); c.lineTo(-3.0, cy - 0.4); c.lineTo(-3.0, cy + 0.6); c.lineTo(-3.3, cy + 0.6); c.lineTo(-3.1, cy + R * 0.72); c.closePath(); });
    rect(ctx, -4.0, cy + 1.6, 0.5, 0.9, N('#7a5c34'));
    line(ctx, -3.9, cy - 0.4, -3.9, cy - 2.2, 0.12, N('#5a4630'));
    shape(ctx, N('#e0263a'), c => { const w = Math.sin(t * 3) * 0.15; c.moveTo(-3.9, cy - 2.2); c.lineTo(-2.7, cy - 1.9 + w); c.lineTo(-3.9, cy - 1.6); c.closePath(); });
    rect(ctx, 2.2, cy + R * 0.48, 1.8, 1.1, N('#8a5428')); rect(ctx, 2.2, cy + R * 0.48, 1.8, 0.3, N('#e8b830'));
    ell(ctx, 3.1, cy + R * 0.48 - 0.1, 0.9, 0.35, N('#a86a30'));
    for (let i = 0; i < 2; i++) { const u = (t * 0.9 + i * 0.5) % 1; if (u < 0.6) star(ctx, 2.6 + i * 1.1, cy + R * 0.4 - u * 1.2, 0.35 * (1 - u), '#fff6c0'); }
    for (let i = 0; i < 3; i++) curve(ctx, 0.32, N(i % 2 ? '#3f9a46' : '#2f7f3a'), c => { const bx = 4.6 + i * 0.4; c.moveTo(bx, cy + R * 0.7); c.quadraticCurveTo(bx - 0.9 + Math.sin(t * 1.3 + i) * 0.6, cy + 1, bx - 0.2 + Math.sin(t + i) * 0.7, cy - 1.2 + i * 0.6); });
    // the bubbler's stream
    const bub = clamp(o.bubbler || 0, 0, 1);
    if (bub > 0.01) for (let i = 0; i < 7; i++) { const u = (t * 0.8 + i / 7) % 1, by = lerp(cy + R * 0.5, cy - R, u); ell(ctx, -1.6 + Math.sin(u * 11 + i) * 0.4, by, (0.18 + u * 0.22) * bub, (0.18 + u * 0.22) * bub, 'rgba(235,250,255,0.85)'); }
    // the mirror ball, and its spots of light going round
    const dz = clamp(o.disco || 0, 0, 1);
    if (dz > 0.01) {
      const bx = 0.6, by = cy - R * 0.45;
      line(ctx, bx, cy - R, bx, by - 1, 0.1, '#c8d0d8');
      ell(ctx, bx, by, 1.1 * dz, 1.1 * dz, '#c8d0dc');
      ctx.save(); ctx.beginPath(); ctx.arc(bx, by, 1.1 * dz, 0, TAU); ctx.clip();
      ctx.fillStyle = '#ffffff';
      for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if (mod(i + j + Math.floor(t * 8), 3) === 0) ctx.fillRect(bx + i * 0.45 - 0.2, by + j * 0.45 - 0.2, 0.4, 0.4);
      ctx.restore();
      const cols = ['#ff5a8a', '#5ad8ff', '#ffe25a', '#8aff6a'];
      for (let i = 0; i < 7; i++) { const a = t * 1.8 + i * 0.9, r = 2.4 + (i % 3) * 1.4; ctx.globalAlpha = 0.55 * dz; ell(ctx, bx + Math.cos(a) * r, by + 1 + Math.sin(a) * r * 0.8, 0.45, 0.32, cols[i % 4]); }
      ctx.globalAlpha = 1;
    }
    // the goldfish
    if (o.fish && o.fx != null) drawGoldfish(ctx, o.fx - x, o.fy - y, FISH_K, o.fdir || 1, { mood: o.mood, tilt: o.ftilt || 0, look: 0.3, wag: o.pose === 'sulk' ? t * 2 : undefined });
    // the guest: a blue sea fish, very much at home
    if (o.guest) {
      const u = t * 0.9, gx = Math.sin(u) * R * 0.45, gy = cy + 0.8 + Math.sin(u * 2.1) * 0.8, gd = Math.cos(u) >= 0 ? 1 : -1;
      ctx.save(); ctx.translate(gx, gy); ctx.scale(-gd * 0.75, 0.75); ctx.rotate(Math.sin(t * 9) * 0.05);
      shape(ctx, N('#8fb4d6'), c => { const w = Math.sin(t * 10) * 0.5; c.moveTo(2.4, 0); c.lineTo(4, -1.4 + w); c.lineTo(4, 1.4 + w); c.closePath(); });
      ell(ctx, 0, 0, 2.7, 1.3, N('#b8d2ea')); ell(ctx, 0.2, 0.5, 2.1, 0.55, N('#e4eef6'));
      ell(ctx, -1.6, -0.3, 0.45, 0.45, '#ffffff'); ell(ctx, -1.75, -0.3, 0.22, 0.22, '#1b1420');
      curve(ctx, 0.15, '#1b1420', c => { c.moveTo(-2.45, 0.35); c.quadraticCurveTo(-2, 0.85, -1.4, 0.5); });
      ctx.restore();
    }
    // the glass: a shine across it
    curve(ctx, 0.7, 'rgba(255,255,255,0.55)', c => c.arc(0, cy, R - 1.1, Math.PI * 1.05, Math.PI * 1.4));
    curve(ctx, 0.3, 'rgba(255,255,255,0.35)', c => c.arc(0, cy, R - 0.9, Math.PI * 0.12, Math.PI * 0.3));
  });
  // the brass ring, its bolts, the hinge and the clamp
  const brass = lin(ctx, -R, cy - R, R, cy + R, night ? [[0, '#c8a85a'], [0.5, '#8a6a2a'], [1, '#4a3410']] : [[0, '#fff0b0'], [0.3, '#e8b84a'], [0.7, '#b07a22'], [1, '#6e4a12']]);
  inked(ctx, () => { ctx.beginPath(); ctx.arc(0, cy, R + 1.7, 0, TAU); ctx.arc(0, cy, R, 0, TAU, true); if (INK) { ctx.lineWidth = INK.w * 2; ctx.strokeStyle = INK.col; ctx.stroke(); } else { ctx.fillStyle = brass; ctx.fill('evenodd'); } });
  if (!INK) {
    ctx.strokeStyle = night ? 'rgba(40,30,10,0.6)' : 'rgba(110,70,20,0.7)'; ctx.lineWidth = 0.2; ctx.beginPath(); ctx.arc(0, cy, R + 0.55, 0, TAU); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,250,220,0.6)'; ctx.lineWidth = 0.25; ctx.beginPath(); ctx.arc(0, cy, R + 1.4, Math.PI * 1.1, Math.PI * 1.55); ctx.stroke();
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + Math.PI / 8, bx = Math.cos(a) * (R + 0.95), by = cy + Math.sin(a) * (R + 0.95); ell(ctx, bx, by, 0.42, 0.42, night ? '#7a6230' : '#a87420'); ell(ctx, bx - 0.12, by - 0.12, 0.16, 0.16, 'rgba(255,250,220,0.8)'); }
  }
  rect(ctx, -R - 2.6, cy - 2.4, 1.4, 1.4, N('#a87a2a')); rect(ctx, -R - 2.6, cy + 1.0, 1.4, 1.4, N('#a87a2a'));
  line(ctx, -R - 1.9, cy - 2.6, -R - 1.9, cy + 2.6, 0.35, N('#6e4a12'));
  rect(ctx, R + 1.4, cy - 0.7, 1.6, 1.4, N('#a87a2a')); line(ctx, R + 3.0, cy - 1.6, R + 3.0, cy + 1.6, 0.5, N('#6e4a12'));
  // the parasol, popping open
  if (par > 0.01) {
    const px = R * 0.95, py = cy - R - 5.4 * par, w = 4.4 * par;
    for (let i = 0; i < 4; i++) shape(ctx, N(i % 2 ? '#ffffff' : '#e0263a'), c => { const a0 = Math.PI + i / 4 * Math.PI, a1 = Math.PI + (i + 1) / 4 * Math.PI; c.moveTo(px, py - 1.2 * par); c.lineTo(px + Math.cos(a0) * w, py + Math.sin(a0) * w * 0.4 + 0.6 * par); c.lineTo(px + Math.cos(a1) * w, py + Math.sin(a1) * w * 0.4 + 0.6 * par); c.closePath(); });
    ell(ctx, px, py - 1.2 * par, 0.3, 0.3, N('#f4c430'));
  }
  // the bubbler: a reed pipe hooked over the ring
  const bub = clamp(o.bubbler || 0, 0, 1);
  if (bub > 0.01) curve(ctx, 0.55, N('#8aa848'), c => { c.moveTo(-R - 3.4, shellY + 1); c.quadraticCurveTo(-R - 3, cy - R - 2, -2, cy - R - 1.2); c.lineTo(-1.6, cy - R + 1.6); });
  // the front of the shell: half a giant coconut, hairy, with the plaque
  inked(ctx, () => shape(ctx, N('#6e4524'), c => { c.moveTo(-SW, shellY); c.bezierCurveTo(-SW, shellY + SD * 1.05, SW, shellY + SD * 1.05, SW, shellY); c.bezierCurveTo(SW * 0.6, shellY + 1.6, -SW * 0.6, shellY + 1.6, -SW, shellY); c.closePath(); }));
  if (!INK) {
    within(ctx, c => { c.moveTo(-SW, shellY); c.bezierCurveTo(-SW, shellY + SD * 1.05, SW, shellY + SD * 1.05, SW, shellY); c.closePath(); }, () => {
      ctx.fillStyle = rad(ctx, -3, shellY + 1, 1, 0, shellY + 2, SW * 1.1, night ? [[0, 'rgba(160,120,90,0.35)'], [1, 'rgba(0,0,0,0.25)']] : [[0, 'rgba(200,150,100,0.5)'], [1, 'rgba(40,20,5,0.35)']]);
      ctx.fillRect(-SW, shellY, 2 * SW, SD + 1);
      ctx.strokeStyle = night ? 'rgba(40,24,10,0.6)' : 'rgba(70,40,15,0.65)'; ctx.lineWidth = 0.13;
      for (let i = 0; i < 26; i++) { const fx0 = -SW + seeded(i * 3 + 1) * 2 * SW, fy0 = shellY + 1 + seeded(i * 5 + 2) * SD * 0.8; ctx.beginPath(); ctx.moveTo(fx0, fy0); ctx.quadraticCurveTo(fx0 + 0.6, fy0 + 0.3, fx0 + 1.2 + seeded(i) * 0.6, fy0 - 0.2); ctx.stroke(); }
    });
    // the cut edge, white flesh, in front of the glass
    curve(ctx, 0.9, N('#f4eedc'), c => { c.moveTo(-SW + 0.3, shellY + 0.25); c.bezierCurveTo(-SW * 0.6, shellY + 1.9, SW * 0.6, shellY + 1.9, SW - 0.3, shellY + 0.25); });
    // the plaque
    const pw = 7.6, ph = 2.2, px = -pw / 2, py = shellY + 2.6;
    ctx.fillStyle = lin(ctx, px, py, px + pw, py + ph, [[0, '#fff0a0'], [0.5, '#e0ac30'], [1, '#a8741c']]);
    rrect(ctx, px, py, pw, ph, 0.5); ctx.fill(); ctx.strokeStyle = '#6e4a12'; ctx.lineWidth = 0.15; ctx.stroke();
    text(ctx, 'DELUXE', 0, py + ph / 2 + 0.1, 1.55, '#5a3a0a', 'Georgia, serif');
  }
  ctx.restore();
}
// How far under the palace is (0..1) once it has been dragged out over the sea.
function palaceSink(p) { return p.state === 'hidden' ? 0 : clamp((shoreEdge() + 6 - p.x) / 18, 0, 1); }
function drawPalace(ctx, C) {
  const p = W.props.palace;
  if (p.state === 'hidden' || p.building) return;
  const k = palaceSink(p);
  if (k <= 0) { drawPalaceArt(ctx, p.x, p.y, 1, p); return; }
  // in the sea: it settles lower the further out it goes, and only what is above the water shows
  if (k >= 1) return;
  const dy = k * (PAL_UP + PAL_R + 4), wl = SEA_Y;
  ctx.save(); ctx.beginPath(); ctx.rect(view.left - 10, view.top - 10, view.vw + 20, wl - view.top + 10); ctx.clip();
  drawPalaceArt(ctx, p.x, p.y + dy, 1, Object.assign({}, p, { fy: p.fy == null ? null : p.fy + dy, icon: true }));
  ctx.restore();
  ctx.globalAlpha = 0.75; ell(ctx, p.x, wl + 0.2, 11, 1.4, W.time === 'night' ? '#9fb3c8' : '#ffffff'); ctx.globalAlpha = 1;
}
// The build cloud over it (raft.js draws it), drawn after Wilson so it hides him.
function drawPalaceCloud(ctx, C) { const p = W.props.palace; if (p.cloud > 0.01) drawBuildCloud(ctx, C, p.x, p.cloud, 0.9); }

/* ------------------------------------------------------------ dinner: half a coconut */
function drawCocoDinner(ctx, C) {
  const p = W.props.cocodinner;
  if (p.state === 'hidden' || !drawNow(p)) return;
  const held = p.state === 'held', hf = held ? heldFood(p) : null, a = held ? hf : p, n = p.bites || 0, night = W.time === 'night';
  inked(ctx, () => scaled(ctx, a.x, a.y, () => {
    // held to his mouth it tips towards him, flesh first
    if (held) ctx.rotate(hf.eating ? -hf.d * 0.9 : -hf.d * 0.25);
    shape(ctx, night ? '#4a3018' : '#7a4c26', c => { c.arc(0, -0.4, 2.5, 0, Math.PI); c.closePath(); });
    bitten(ctx, biteRow(n, -2.2, 1.1, -0.4, 0.2), 0.75, () => {
      ell(ctx, 0, -0.4, 2.5, 0.85, night ? '#3a2410' : '#5e3a1c');
      ell(ctx, 0, -0.35, 2.05, 0.6, night ? '#cfc8b4' : '#f8f3e4');
    });
    if (!INK) { ctx.strokeStyle = 'rgba(40,20,5,0.5)'; ctx.lineWidth = 0.12; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-1.8 + i * 1.1, 0.4); ctx.lineTo(-1.3 + i * 1.1, 1.3); ctx.stroke(); } }
  }));
}
function drawGoldfish2Held(ctx, C) { drawCocoDinner(ctx, C); }

/* ------------------------------------------------------------ thought pictures */
// palace (Wilson's grand idea), cousin (the goldfish's family photo: it and the fish he just
// caught, fin in fin), cocodream (a coconut on a plate, with a sad little flag of surrender).
function drawGoldfish2Icon(ctx, b, t) {
  const ink = '#1b1420';
  if (b.icon === 'palace') {
    drawPalaceArt(ctx, 0, 5.4, 0.42, { icon: true, parasol: 1, bubbler: 1, disco: 1, fish: true, fx: -0.6, fy: 5.4 - PAL_UP * 0.42, fdir: 1, mood: 'happy' });
    // sparkles: it is a very good idea
    for (let i = 0; i < 3; i++) { const u = (t * 0.9 + i / 3) % 1; star(ctx, -6 + i * 6, -4 - u * 1.5, 1.1 * Math.sin(u * Math.PI), '#f4c430'); }
    return true;
  }
  if (b.icon === 'cousin') {
    // a gilt frame, a photo of the two of them at the seaside, fin round each other
    ctx.fillStyle = '#c8962a'; rrect(ctx, -7.4, -5, 14.8, 10, 0.8); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 0.35; ctx.stroke();
    ctx.fillStyle = lin(ctx, 0, -4, 0, 4, [[0, '#bfe8f8'], [1, '#6cb8e0']]); ctx.fillRect(-6.2, -3.8, 12.4, 7.6);
    ell(ctx, 0, 4.2, 7, 1.6, '#e8d4a4');
    drawGoldfish(ctx, -2.4, 0.6, 0.46, 1, { mood: 'happy', wag: t * 4 });
    // the cousin: a blue fish with the same silly grin
    ctx.save(); ctx.translate(2.6, 0.6); ctx.scale(-0.95, 0.95);
    shape(ctx, '#8fb4d6', c => { c.moveTo(2.4, 0); c.lineTo(4, -1.4); c.lineTo(4, 1.4); c.closePath(); });
    ell(ctx, 0, 0, 2.7, 1.3, '#b8d2ea'); ell(ctx, -1.6, -0.3, 0.42, 0.42, '#ffffff'); ell(ctx, -1.7, -0.3, 0.2, 0.2, ink);
    curve(ctx, 0.15, ink, c => { c.moveTo(-2.4, 0.4); c.quadraticCurveTo(-1.9, 0.9, -1.3, 0.5); });
    ctx.restore();
    // a fin round the shoulder, and a heart
    curve(ctx, 0.5, '#f08a2a', c => { c.moveTo(-1.4, -0.4); c.quadraticCurveTo(0.6, -1.8, 1.6, -0.6); });
    shape(ctx, '#e0263a', c => { const x = 0.2, y = -3.0, s = 0.42; c.moveTo(x, y + 2.4 * s); c.bezierCurveTo(x - 3.4 * s, y, x - 2.5 * s, y - 3 * s, x, y - 1.3 * s); c.bezierCurveTo(x + 2.5 * s, y - 3 * s, x + 3.4 * s, y, x, y + 2.4 * s); });
    return true;
  }
  if (b.icon === 'cocodream') {
    ell(ctx, 0, 1.6, 7.4, 2.2, ink); ell(ctx, 0, 1.4, 7, 1.9, '#ffffff'); ell(ctx, 0, 1.2, 5, 1.2, '#e8eef2');
    shape(ctx, '#7a4c26', c => { c.arc(-0.4, 0.6, 2.6, 0, Math.PI); c.closePath(); }); ell(ctx, -0.4, 0.6, 2.6, 0.8, '#f8f3e4');
    line(ctx, 3.2, 1, 3.2, -4, 0.25, '#8a6a3a'); shape(ctx, '#ffffff', c => { c.moveTo(3.2, -4); c.lineTo(6, -3.4); c.lineTo(3.2, -2.6); c.closePath(); });
    return true;
  }
  return false;
}
