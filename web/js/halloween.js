'use strict';
/* Castaway Wilson - Halloween (halloween.js, used by trick-or-treat): cobwebs in the palm, spiders,
   bats round the moon, a coconut jack-o'-lantern, the office candy jar, and a rowing boat full of
   children in costume who come trick-or-treating and leave once they have their sweets.

   spooky (a prop; state 'rest' shows it). Numbers an episode can tweak:
     webs     0..3  cobwebs spun one after another across the fronds (the fraction is the next one
                    being spun). Drawn in the palm's own frame (xmas.js), so they sway with it.
     spiders  0..3  spiders letting themselves down on a thread from the frond tips, bobbing
     bats     0..8  bats circling the top of the palm; each new one flies in from the right edge.
                    'scatter' 0..1 sends them all off, up and away.
   spider (an animal): one spider on its own thread, for "move" (a straight drop: the thread runs up
     from it to where it first appeared, or to 'threadY'). Lower it in front of his face for a fright.
   lantern (a prop): a coconut on the sand. 'carve' 0..1 cuts the face, 'lit' 0..1 lights it from
     inside (it flickers).
   candy (a prop): the office candy jar, from his briefcase (fetch). 'fill' 0..1 how full it is.
   kidsboat (a prop): a little wooden rowing boat with three children in costume (a witch rowing, a
     ghost, a pumpkin) and a lantern on a pole at the bow. "move" it with "float": true; the witch
     rows while it moves and it faces the way it goes ('dir' 1 or -1 sets it before that).
     'beg' 0..1 holds the pumpkin pails up, 'treat' 0..1 sends sweets from the jar in Wilson's hand
     into the pails (and empties the jar), 'cheer' 0..1 throws their arms up and bounces them.
     "say" with "who": "kids" gives them a speech bubble ("TRICK OR TREAT!").
   kidsboat2: a second boat of them (a vampire, a mummy and a cat), the same in every way. */

W.props.spooky = { kind: 'spooky', state: 'hidden', x: 0, y: 0, webs: 0, spiders: 0, bats: 0, scatter: 0 };
W.props.lantern = { kind: 'lantern', state: 'hidden', x: 0, y: GROUND, rot: 0, carve: 0, lit: 0 };
W.props.candy = { kind: 'candy', state: 'hidden', x: 0, y: GROUND, rot: 0, fill: 1 };
W.props.kidsboat = { kind: 'kidsboat', state: 'hidden', x: 0, y: GROUND + 1, rot: 0, dir: 1, beg: 0, treat: 0, cheer: 0, crew: 0 };
W.props.kidsboat2 = { kind: 'kidsboat', state: 'hidden', x: 0, y: GROUND + 1, rot: 0, dir: 1, beg: 0, treat: 0, cheer: 0, crew: 1 };
W.animals.spider = { kind: 'spider', visible: false, x: 0, y: 0, dir: 1, phase: 0, state: 'free', threadY: null };
Object.assign(REST_HEIGHT, { spooky: 0, lantern: 0, candy: 0, kidsboat: 0, kidsboat2: 0 });
const KIDS_K = 1.55;   // the rowing boat: 1 local unit in world units
const batBirth = [];

function resetHalloween() {
  Object.assign(W.props.spooky, { state: 'hidden', webs: 0, spiders: 0, bats: 0, scatter: 0 });
  Object.assign(W.props.lantern, { state: 'hidden', carve: 0, lit: 0, rot: 0 });
  Object.assign(W.props.candy, { state: 'hidden', fill: 1, rot: 0 });
  for (const k of ['kidsboat', 'kidsboat2']) Object.assign(W.props[k], { state: 'hidden', dir: 1, beg: 0, treat: 0, cheer: 0, rot: 0, lx: null, moving: false });
  Object.assign(W.animals.spider, { visible: false, threadY: null });
  batBirth.length = 0;
}

/* ------------------------------------------------------------ simulate */
function updateHalloween(dt) {
  for (const k of ['kidsboat', 'kidsboat2']) {
    const b = W.props[k];
    if (b.state === 'hidden') { b.lx = null; continue; }
    const dx = b.x - (b.lx ?? b.x);
    b.moving = Math.abs(dx) > 0.005;
    if (b.moving) b.dir = dx > 0 ? 1 : -1;
    b.row = (b.row || 0) + (b.moving ? dt * 5 : 0);
    b.lx = b.x;
  }
  const s = W.props.spooky;
  for (let i = 0; i < Math.floor(s.bats); i++) if (batBirth[i] == null) batBirth[i] = W.t;
  const sp = W.animals.spider;
  sp.phase += dt;
  // its thread is tied where it first appeared, unless the episode says where
  if (sp.visible && sp.threadY == null) sp.threadY = sp.y;
  if (!sp.visible) sp.threadY = null;
}

/* ------------------------------------------------------------ the spooky palm */
// Cobwebs in the palm frame: centre, radius, tilt (measured like xmas.js's DECO, on the night palm).
const WEBS = [[-36, -50, 10, 0.2], [27, -49, 9, -0.25], [-6, -64, 7, 0.05]];
const SPIDER_AT = [[-44, -51, 26], [16, -60, 34], [33, -44, 20]];   // frond tip, thread length
function drawWeb(ctx, cx, cy, R, tilt, f, N) {
  if (f <= 0) return;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(tilt);
  ctx.strokeStyle = N('rgba(235,240,250,0.75)'); ctx.lineWidth = 0.22; ctx.lineCap = 'round';
  const spokes = 9, sp = Math.min(1, f * 2), turns = clamp(f * 2 - 1, 0, 1);
  const rim = i => { const a = -Math.PI / 2 + i * TAU / spokes; return R * (0.82 + 0.18 * seeded(i + 4400)); };
  for (let i = 0; i < spokes * sp; i++) {
    const a = -Math.PI / 2 + i * TAU / spokes, r = rim(i);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); ctx.stroke();
  }
  // the spiral, sagging a little between the spokes
  if (turns > 0) {
    ctx.beginPath();
    const steps = Math.floor(spokes * 5 * turns);
    for (let j = 0; j <= steps; j++) {
      const i = j % spokes, ring = Math.floor(j / spokes), a = -Math.PI / 2 + i * TAU / spokes, r = rim(i) * (0.22 + ring * 0.17);
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      if (!j) ctx.moveTo(x, y);
      else { const pa = a - TAU / spokes / 2, pr = r * 0.9; ctx.quadraticCurveTo(Math.cos(pa) * pr, Math.sin(pa) * pr, x, y); }
    }
    ctx.stroke();
  }
  ctx.restore();
}
function drawSpiderAt(ctx, x, y, k, N, wig = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  const ink = N('#121014');
  ctx.strokeStyle = ink; ctx.lineWidth = 0.32; ctx.lineCap = 'round';
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
    const a = (i - 1.5) * 0.45, w = Math.sin(W.t * 9 + i + (s > 0 ? 2 : 0)) * 0.3 * wig;
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(s * 1.6, -1 + a * 1.2, s * 2.6, 0.6 + a * 1.6 + w); ctx.stroke();
  }
  ell(ctx, 0, 0.3, 1.1, 1.3, ink); ell(ctx, 0, -1, 0.7, 0.6, ink);
  if (!INK) { ell(ctx, -0.3, -1.1, 0.18, 0.18, '#ff4a3a'); ell(ctx, 0.3, -1.1, 0.18, 0.18, '#ff4a3a'); ell(ctx, -0.35, 0, 0.3, 0.45, 'rgba(255,255,255,0.18)'); }
  ctx.restore();
}
function drawSpookyPalm(ctx, C) {
  const p = W.props.spooky;
  if (p.state === 'hidden' || W.palm.gone || (W.palm.grow ?? 1) < 0.99) return;
  const a = art(), night = W.time === 'night', N = c => night && c[0] === '#' ? mixHex(c, '#0c1840', 0.25) : c;
  ctx.save(); ctx.translate(a.pivot.x, a.pivot.y + palmFall().drop); ctx.rotate(palmAngle());
  WEBS.forEach((w, i) => { const q = decoPt([w[0], w[1]]); drawWeb(ctx, q.x, q.y, w[2], w[3], clamp(p.webs - i, 0, 1), N); });
  SPIDER_AT.forEach((s, i) => {
    const f = ease(clamp(p.spiders - i, 0, 1)); if (f <= 0) return;
    const q = decoPt([s[0], s[1]]), L = s[2] * f + Math.sin(W.t * 1.3 + i * 2) * 1.6 * f;
    line(ctx, q.x, q.y, q.x, q.y + L - 1, 0.12, 'rgba(235,240,250,0.8)');
    drawSpiderAt(ctx, q.x, q.y + L, 1.3, N, 1);
  });
  ctx.restore();
}
// The lone spider (an animal), on its thread.
function drawSpiderAnimal(ctx) {
  const s = W.animals.spider;
  if (!s.visible) return;
  const N = c => W.time === 'night' && c[0] === '#' ? mixHex(c, '#0c1840', 0.25) : c;
  const bob = Math.sin(s.phase * 2.2) * 0.5;
  line(ctx, s.x, s.threadY, s.x, s.y + bob - 1, 0.14, 'rgba(235,240,250,0.85)');
  drawSpiderAt(ctx, s.x, s.y + bob, 1.4, N, 1);
}

/* ------------------------------------------------------------ bats */
function batPos(i) {
  const p = W.props.spooky, c = palmTop(), t = W.t, ph = i * 1.7, R = 22 + (i % 3) * 9, w = 0.55 + (i % 4) * 0.08;
  const orbit = { x: c.x + Math.cos(t * w + ph) * R, y: c.y - 16 - (i % 2) * 8 + Math.sin(2 * (t * w + ph)) * R * 0.25 };
  const age = W.t - (batBirth[i] ?? W.t), inF = ease(clamp(age / 2.2, 0, 1));
  const from = { x: view.right + 12 + i * 6, y: c.y - 40 + (i % 3) * 10 };
  let q = { x: lerp(from.x, orbit.x, inF), y: lerp(from.y, orbit.y, inF) };
  const sc = ease(clamp(p.scatter || 0, 0, 1));
  if (sc > 0) q = { x: lerp(q.x, q.x + (i % 2 ? 1 : -1) * (120 + i * 20), sc), y: lerp(q.y, view.top - 30 - i * 6, sc) };
  return q;
}
function drawBat(ctx, x, y, flap, N, k = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  const col = N('#1a1420'), up = Math.sin(flap);
  inked(ctx, () => {
    shape(ctx, col, c => {
      for (const s of [-1, 1]) {
        c.moveTo(0, 0);
        c.quadraticCurveTo(s * 1.8, -1.8 * up - 0.6, s * 3.6, -2.4 * up);
        c.quadraticCurveTo(s * 3.1, -0.9 * up + 0.5, s * 2.6, -0.6 * up + 0.9);
        c.quadraticCurveTo(s * 2.2, 0.2, s * 1.7, -0.1 * up + 1);
        c.quadraticCurveTo(s * 1.1, 0.4, 0, 0.6);
      }
    });
    ell(ctx, 0, 0.3, 0.75, 0.9, col);
    shape(ctx, col, c => { c.moveTo(-0.5, -0.4); c.lineTo(-0.55, -1.3); c.lineTo(-0.1, -0.6); c.lineTo(0.1, -0.6); c.lineTo(0.55, -1.3); c.lineTo(0.5, -0.4); c.closePath(); });
  });
  if (!INK) { ell(ctx, -0.25, -0.2, 0.13, 0.13, '#ffd24a'); ell(ctx, 0.25, -0.2, 0.13, 0.13, '#ffd24a'); }
  ctx.restore();
}
function drawBats(ctx) {
  const p = W.props.spooky;
  if (p.state === 'hidden') return;
  const N = c => W.time === 'night' && c[0] === '#' ? mixHex(c, '#0c1840', 0.15) : c;
  const n = Math.floor(clamp(p.bats, 0, 8));
  for (let i = 0; i < n; i++) { const q = batPos(i); drawBat(ctx, q.x, q.y, W.t * 14 + i * 1.3, N, 1.5 + (i % 3) * 0.25); }
}

/* ------------------------------------------------------------ the coconut lantern */
function drawLantern(ctx, C) {
  const p = W.props.lantern;
  if (p.state === 'hidden' || !drawNow(p)) return;
  const held = p.state === 'held', h = W.wilson.rig.armR.e;
  const x = held ? h.x : p.x, y = held ? h.y + 4.2 : p.y, night = W.time === 'night';
  const lit = clamp(p.lit || 0, 0, 1) * (0.82 + 0.18 * Math.sin(W.t * 17) * Math.sin(W.t * 7.3)), carve = clamp(p.carve || 0, 0, 1);
  if (lit > 0.05 && !INK) {
    ctx.globalCompositeOperation = 'lighter';
    const r = night ? 22 : 9;
    ctx.fillStyle = rad(ctx, x, y - 3, 0, x, y - 3, r, [[0, `rgba(255,170,60,${0.55 * lit})`], [1, 'rgba(255,170,60,0)']]);
    ctx.fillRect(x - r, y - 3 - r, 2 * r, 2 * r);
    ctx.globalCompositeOperation = 'source-over';
  }
  const shell = night ? '#4a2e1c' : '#7a4a26';
  inked(ctx, () => scaled(ctx, x, y, () => {
    ell(ctx, 0, -2.4, 2.8, 2.4, shell);
    if (INK) return;
    ell(ctx, -0.9, -3.6, 1.2, 0.6, 'rgba(255,230,190,0.22)', -0.3);
    ctx.strokeStyle = 'rgba(30,15,5,0.5)'; ctx.lineWidth = 0.12;
    for (let i = 0; i < 7; i++) { const a = 0.4 + i * 0.35; ctx.beginPath(); ctx.moveTo(Math.cos(Math.PI + a) * 2.6, -2.4 + Math.sin(Math.PI + a) * 2.2); ctx.lineTo(Math.cos(Math.PI + a) * 1.8, -2.4 + Math.sin(Math.PI + a) * 1.4); ctx.stroke(); }
    // the face: triangle eyes, a nose, a jagged grin (cut in stroke by stroke as carve goes up)
    const face = lit > 0.05 ? lit < 0.5 ? '#c86a1a' : '#ffd04a' : '#1a0c05';
    const cuts = [
      c => { c.moveTo(-1.5, -3); c.lineTo(-0.6, -3); c.lineTo(-1.05, -3.9); c.closePath(); },
      c => { c.moveTo(0.6, -3); c.lineTo(1.5, -3); c.lineTo(1.05, -3.9); c.closePath(); },
      c => { c.moveTo(-0.3, -2.3); c.lineTo(0.3, -2.3); c.lineTo(0, -2.8); c.closePath(); },
      c => { c.moveTo(-1.7, -1.7); c.lineTo(-1.1, -1.4); c.lineTo(-0.7, -1.7); c.lineTo(-0.2, -1.3); c.lineTo(0.3, -1.7); c.lineTo(0.8, -1.3); c.lineTo(1.2, -1.7); c.lineTo(1.7, -1.6); c.quadraticCurveTo(0, -0.2, -1.7, -1.7); c.closePath(); }
    ];
    cuts.forEach((cut, i) => { if (carve > i / cuts.length) shape(ctx, face, cut); });
  }, PROP_SCALE));
  // its lid, the top of the coconut, with the stalk
  if (!INK && carve > 0.95) inked(ctx, () => scaled(ctx, x, y, () => { shape(ctx, dim(shell, 0.2), c => { c.ellipse(0, -4.6, 1.3, 0.45, 0, 0, TAU); }); line(ctx, 0, -4.9, 0.3, -5.6, 0.25, '#3a5a2a'); }, PROP_SCALE));
}

/* ------------------------------------------------------------ the candy jar */
const SWEET_COL = ['#e83a3a', '#f4c430', '#3ab0e8', '#5ac84a', '#e85ac8', '#f08a2a'];
function candyAt() { const p = W.props.candy; if (p.state === 'held') { const h = W.wilson.rig.armR.e; return { x: h.x, y: h.y + 1.6 }; } return { x: p.x, y: p.y }; }
function drawCandyJar(ctx, C) {
  const p = W.props.candy;
  if (p.state === 'hidden' || !drawNow(p)) return;
  const q = candyAt(), fill = clamp(p.fill ?? 1, 0, 1);
  inked(ctx, () => scaled(ctx, q.x, q.y, () => {
    const jar = c => { c.moveTo(-1.6, -3.4); c.lineTo(1.6, -3.4); c.quadraticCurveTo(2.1, -3.2, 2.1, -2.4); c.lineTo(2.1, 0.6); c.quadraticCurveTo(2.1, 1.2, 1.4, 1.2); c.lineTo(-1.4, 1.2); c.quadraticCurveTo(-2.1, 1.2, -2.1, 0.6); c.lineTo(-2.1, -2.4); c.quadraticCurveTo(-2.1, -3.2, -1.6, -3.4); c.closePath(); };
    if (INK) { shape(ctx, '#000', jar); rect(ctx, -1.8, -4.2, 3.6, 0.9, '#000'); return; }
    ctx.globalAlpha = 0.45; shape(ctx, '#d8eef4', jar); ctx.globalAlpha = 1;
    within(ctx, jar, () => {
      const top = lerp(1.2, -3, fill);
      for (let i = 0; i < 18; i++) { const sx = -1.7 + (i % 5) * 0.85, sy = 0.8 - Math.floor(i / 5) * 0.9; if (sy > top - 0.2) ell(ctx, sx, sy, 0.45, 0.4, SWEET_COL[i % SWEET_COL.length]); }
      curve(ctx, 0.3, 'rgba(255,255,255,0.7)', c => { c.moveTo(-1.5, -2.6); c.lineTo(-1.5, 0.4); });
    });
    rect(ctx, -1.8, -4.2, 3.6, 0.9, '#c8282a');
    text(ctx, 'OFFICE', 0, -1, 0.8, '#203040', 'Arial, sans-serif');
  }, PROP_SCALE * 0.8));
}

/* ------------------------------------------------------------ the trick-or-treaters */
// Local spots on the boat (bow at +x): who sits where, and where their pail is held up.
const KIDS = [[-7.5, 'witch'], [-0.5, 'ghost'], [6.5, 'pumpkin']];
const KIDS2 = [[-7.5, 'vampire'], [-0.5, 'mummy'], [6.5, 'cat']];
function kidsLocal(b, i, what) {
  const sx = KIDS[i][0], beg = ease(clamp(b.beg || 0, 0, 1)), ch = ease(clamp(b.cheer || 0, 0, 1));
  const hop = ch * Math.abs(Math.sin(W.t * 9 + i * 1.3)) * 1.6;
  if (what === 'pail') return { x: sx + 2.2, y: -11.5 - beg * 4 - hop + ch * 2 };
  return { x: sx, y: -hop };
}
function boatToWorld(b, q) { return { x: b.x + q.x * KIDS_K * (b.dir || 1), y: b.y + Math.sin(W.t * 2.2 + b.x) * 0.3 + q.y * KIDS_K }; }
function drawKid(ctx, b, i, kind, N, night) {
  const q = kidsLocal(b, i, 'body'), beg = ease(clamp(b.beg || 0, 0, 1)), ch = ease(clamp(b.cheer || 0, 0, 1)), pail = kidsLocal(b, i, 'pail');
  const skin = N('#f0c09a');
  ctx.save(); ctx.translate(q.x, q.y);
  const armTo = (hx, hy) => { line(ctx, 0.9, -8.2, hx - q.x, hy - q.y, 0.75, kind === 'ghost' ? N('#f4f4f8') : kind === 'mummy' ? N('#ece6d4') : kind === 'cat' ? N('#2a2a30') : kind === 'vampire' ? N('#202028') : kind === 'pumpkin' ? N('#2f8a3a') : N('#6a3a9a')); };
  const pailHand = { x: pail.x - 0.8, y: pail.y + 0.4 };
  // the far arm: up in the air when they cheer
  if (ch > 0.1) armTo(q.x - 1.5, q.y - 14 - ch * 2);
  if (kind === 'ghost') {
    inked(ctx, () => shape(ctx, N('#f4f4f8'), c => { c.moveTo(-2.6, -4); c.quadraticCurveTo(-3, -14.5, 0, -14.6); c.quadraticCurveTo(3, -14.5, 2.6, -4); c.closePath(); }));
    if (!INK) { ell(ctx, -0.9, -11.4, 0.5, 0.75, '#141018'); ell(ctx, 0.9, -11.4, 0.5, 0.75, '#141018'); ell(ctx, 0, -9.4, 0.5, 0.55, '#141018'); ell(ctx, -1.6, -12.8, 0.8, 0.4, 'rgba(255,255,255,0.6)'); }
  } else if (kind === 'mummy') {
    inked(ctx, () => { shape(ctx, N('#ece6d4'), c => blob(c, [[-2.4, -4], [-2.5, -9.5], [2.5, -9.5], [2.4, -4]])); ell(ctx, 0, -11.8, 2.3, 2.4, N('#ece6d4')); });
    if (!INK) { ctx.strokeStyle = N('#b8ae94'); ctx.lineWidth = 0.18; for (let j = 0; j < 9; j++) { const yy = -4.6 - j * 1; ctx.beginPath(); ctx.moveTo(-2.4, yy); ctx.lineTo(2.4, yy - 0.6); ctx.stroke(); } ctx.fillStyle = '#141018'; ctx.fillRect(-1.6, -12.4, 3.2, 0.7); ell(ctx, -0.7, -12.05, 0.3, 0.3, '#f4f0e0'); ell(ctx, 0.7, -12.05, 0.3, 0.3, '#f4f0e0'); }
  } else {
    // a body in a costume, a head, a hat or ears
    const body = { witch: '#6a3a9a', pumpkin: '#f08a1a', vampire: '#202028', cat: '#2a2a30' }[kind];
    inked(ctx, () => {
      if (kind === 'pumpkin') ell(ctx, 0, -6.6, 3.4, 3, N(body));
      else shape(ctx, N(body), c => blob(c, [[-2.4, -4], [-2.2, -9.4], [2.2, -9.4], [2.4, -4]]));
      ell(ctx, 0, -11.4, 2.1, 2.2, skin);
    });
    if (!INK) {
      if (kind === 'pumpkin') {
        ctx.strokeStyle = N('#b85a10'); ctx.lineWidth = 0.2; for (const dx of [-1.6, 0, 1.6]) { ctx.beginPath(); ctx.ellipse(dx * 0.6, -6.6, Math.abs(dx) * 0.6 + 0.6, 2.9, 0, 0, TAU); ctx.stroke(); }
        shape(ctx, '#1a0c05', c => { c.moveTo(-1.6, -7.4); c.lineTo(-0.6, -7.4); c.lineTo(-1.1, -8.2); c.closePath(); c.moveTo(0.6, -7.4); c.lineTo(1.6, -7.4); c.lineTo(1.1, -8.2); c.closePath(); c.moveTo(-1.6, -6); c.quadraticCurveTo(0, -4.6, 1.6, -6); c.lineTo(0.8, -5.8); c.lineTo(0.4, -6.2); c.lineTo(-0.4, -5.8); c.lineTo(-0.8, -6.2); c.closePath(); });
      }
      if (kind === 'vampire') { shape(ctx, N('#b8141a'), c => { c.moveTo(-2.3, -9.4); c.lineTo(-3.4, -12.4); c.lineTo(-1.6, -9.8); c.closePath(); c.moveTo(2.3, -9.4); c.lineTo(3.4, -12.4); c.lineTo(1.6, -9.8); c.closePath(); }); shape(ctx, N('#1a1418'), c => { c.moveTo(-2.1, -12); c.quadraticCurveTo(0, -14.6, 2.1, -12); c.lineTo(0, -12.6); c.closePath(); }); ell(ctx, -0.4, -10.2, 0.16, 0.35, '#ffffff'); ell(ctx, 0.4, -10.2, 0.16, 0.35, '#ffffff'); }
      if (kind === 'cat') { shape(ctx, N('#2a2a30'), c => { c.moveTo(-2.1, -12.4); c.lineTo(-1.7, -14.6); c.lineTo(-0.6, -13.2); c.closePath(); c.moveTo(2.1, -12.4); c.lineTo(1.7, -14.6); c.lineTo(0.6, -13.2); c.closePath(); }); ctx.strokeStyle = '#2a2a30'; ctx.lineWidth = 0.12; for (const s of [-1, 1]) for (const dy of [-0.2, 0.3]) { ctx.beginPath(); ctx.moveTo(s * 0.6, -10.8 + dy); ctx.lineTo(s * 2.2, -10.9 + dy * 2); ctx.stroke(); } ell(ctx, 0, -11, 0.3, 0.2, '#e86a8a'); }
      // eyes and a big grin
      if (kind !== 'vampire') { ell(ctx, -0.7, -11.7, 0.25, 0.32, '#1a1418'); ell(ctx, 0.7, -11.7, 0.25, 0.32, '#1a1418'); }
      curve(ctx, 0.25, '#6a2a1a', c => { c.moveTo(-0.8, -10.5); c.quadraticCurveTo(0, -9.6 - ch * 0.6, 0.8, -10.5); });
      if (kind === 'witch') {
        shape(ctx, N('#ff9a2a'), c => blob(c, [[-2.4, -12.6], [-2.8, -9.8], [-1.6, -11.6]]));
        shape(ctx, N('#18141e'), c => { c.ellipse(0, -13, 3.6, 0.7, -0.06, 0, TAU); });
        shape(ctx, N('#18141e'), c => { c.moveTo(-2, -13.2); c.quadraticCurveTo(-0.4, -16, 0.6, -18.4); c.quadraticCurveTo(2.2, -18.8, 3, -17.6); c.quadraticCurveTo(1.2, -17.4, 1.6, -13.2); c.closePath(); });
        rect(ctx, -1.9, -14, 3.6, 0.6, N('#8a4ac8'));
      }
      if (kind === 'pumpkin') { shape(ctx, N('#2f8a3a'), c => { c.ellipse(0, -13.2, 2.1, 0.9, 0, Math.PI, TAU); }); line(ctx, 0, -14, 0.4, -14.9, 0.4, N('#5a3a1a')); }
    }
  }
  ctx.restore();
  // the near arm to the pail, and the pail: a little orange pumpkin bucket with sweets in it
  if (beg > 0.05 || (b.treat || 0) > 0) {
    armTo(pailHand.x, pailHand.y);
    inked(ctx, () => { ell(ctx, pail.x, pail.y, 1.7, 1.5, N('#f08a1a')); });
    if (!INK) {
      curve(ctx, 0.2, N('#3a2a1a'), c => { c.moveTo(pail.x - 1.6, pail.y - 0.6); c.quadraticCurveTo(pail.x, pail.y - 3.6, pail.x + 1.6, pail.y - 0.6); });
      shape(ctx, '#1a0c05', c => { c.moveTo(pail.x - 0.9, pail.y - 0.2); c.lineTo(pail.x - 0.3, pail.y - 0.2); c.lineTo(pail.x - 0.6, pail.y - 0.7); c.closePath(); c.moveTo(pail.x + 0.3, pail.y - 0.2); c.lineTo(pail.x + 0.9, pail.y - 0.2); c.lineTo(pail.x + 0.6, pail.y - 0.7); c.closePath(); });
      const n = Math.floor(clamp(b.treat || 0, 0, 1) * 5);
      for (let j = 0; j < n; j++) ell(ctx, pail.x - 1 + (j % 3) * 1, pail.y - 1.3 - Math.floor(j / 3) * 0.6, 0.45, 0.4, SWEET_COL[(j + i) % SWEET_COL.length]);
    }
  }
}
function drawKidsBoat(ctx, C, key) {
  const b = W.props[key];
  if (b.state === 'hidden') return;
  const night = W.time === 'night', N = c => night && c[0] === '#' ? mixHex(c, '#0c1840', 0.3) : c;
  const y = b.y + Math.sin(W.t * 2.2 + b.x) * 0.3, cast = b.crew ? KIDS2 : KIDS;
  // the lantern on its pole at the bow, glowing
  const lamp = boatToWorld(b, { x: 11.5, y: -15 });
  if (night && !INK) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rad(ctx, lamp.x, lamp.y, 0, lamp.x, lamp.y, 16, [[0, 'rgba(255,190,90,0.5)'], [1, 'rgba(255,190,90,0)']]); ctx.fillRect(lamp.x - 16, lamp.y - 16, 32, 32); ctx.globalCompositeOperation = 'source-over'; }
  ctx.save(); ctx.beginPath(); ctx.rect(view.left, view.top, view.vw, SEA_Y + 0.6 - view.top); ctx.clip();
  ctx.save(); ctx.translate(b.x, y); ctx.scale(KIDS_K * (b.dir || 1), KIDS_K);
  if (INK) INK.w /= KIDS_K;
  // the oars, out over the side, rowing while the boat moves
  const ph = b.row || 0, sw = b.moving ? Math.sin(ph) : 0.2, dip = b.moving ? Math.max(0, Math.cos(ph)) : 0.5;
  line(ctx, -7, -8.5, -7 - 9 + sw * 4, 2 - dip * 2.5, 0.55, N('#8a5a2a'));   // the far oar
  // the kids, sitting in it (drawn before the hull, so the hull hides their legs)
  cast.forEach(([sx, kind], i) => drawKid(ctx, b, i, kind, N, night));
  // the hull: a wooden rowing boat, clinker planks, a white stripe and a name
  const hull = c => { c.moveTo(-13, -6.2); c.lineTo(12.5, -6.8); c.quadraticCurveTo(15.5, -6.6, 14, -3); c.quadraticCurveTo(11, 2.6, 5, 2.8); c.lineTo(-10, 2.8); c.quadraticCurveTo(-13.5, 1, -13, -6.2); c.closePath(); };
  inked(ctx, () => shape(ctx, lin(ctx, 0, -7, 0, 3, [[0, N(lit('#9a5a2a', 0.2))], [0.5, N('#8a4a22')], [1, N(dim('#8a4a22', 0.4))]]), hull));
  if (!INK) {
    within(ctx, hull, () => {
      ctx.strokeStyle = 'rgba(30,15,5,0.4)'; ctx.lineWidth = 0.18;
      for (const yy of [-3.6, -1.2, 1]) { ctx.beginPath(); ctx.moveTo(-14, yy); ctx.quadraticCurveTo(2, yy + 0.4, 15, yy - 1.4); ctx.stroke(); }
      ctx.fillStyle = N('#f4ecd8'); ctx.beginPath(); ctx.moveTo(-14, -5.4); ctx.lineTo(15, -6.1); ctx.lineTo(15, -5.3); ctx.lineTo(-14, -4.6); ctx.closePath(); ctx.fill();
    });
    ctx.save(); ctx.scale(b.dir || 1, 1); text(ctx, b.crew ? 'BOO II' : 'BOO', (b.dir || 1) * 4, -2, 1.6, N('#f4ecd8'), 'Impact, sans-serif'); ctx.restore();
  }
  // the near oar, over the gunwale
  line(ctx, -6.4, -8.3, -6.4 - 8 + sw * 4, 2.6 - dip * 2.5, 0.6, N('#9a6a32'));
  // the lantern pole and lantern
  line(ctx, 12, -6.6, 11.5, -14, 0.35, N('#5a3a1a'));
  inked(ctx, () => { rect(ctx, 10.7, -16, 1.6, 2, N('#2a2a2a')); });
  if (!INK) { ell(ctx, 11.5, -15, 0.6, 0.8, night ? '#ffd27a' : '#f4c040'); }
  if (INK) INK.w *= KIDS_K;
  ctx.restore();
  ctx.restore();
  if (!INK) { ctx.globalAlpha = 0.7; ell(ctx, b.x, SEA_Y + 0.4, 20, 1.1, C.foam); ctx.globalAlpha = 1; }
  // sweets flying from the jar to the pails
  const tr = clamp(b.treat || 0, 0, 1);
  if (tr > 0 && tr < 1 && !INK) {
    const from = candyAt();
    for (let j = 0; j < 9; j++) {
      const u = clamp(tr * 1.6 - j * 0.07, 0, 1); if (u <= 0 || u >= 1) continue;
      const to = boatToWorld(b, kidsLocal(b, j % 3, 'pail'));
      const x = lerp(from.x, to.x, u), yy = lerp(from.y - 3, to.y, u) - Math.sin(u * Math.PI) * 14;
      ell(ctx, x, yy, 0.7, 0.6, SWEET_COL[j % SWEET_COL.length]);
    }
  }
}
function kidsBubble(who) {
  if (who !== 'kids' && who !== 'kids2') return null;
  const b = W.props[who === 'kids' ? 'kidsboat' : 'kidsboat2'], q = boatToWorld(b, { x: -0.5, y: -17 });
  return { x: q.x, y: q.y, d: b.dir || 1 };
}

/* ------------------------------------------------------------ hooks */
// After the palm (behind the cast): the cobwebs and spiders in it.
function drawHalloweenPalm(ctx, C) { drawSpookyPalm(ctx, C); }
// With the props on the sand, before Wilson.
function drawHalloweenProps(ctx, C) { drawLantern(ctx, C); drawCandyJar(ctx, C); }
// In front: the boats, the lone spider and the bats.
function drawHalloweenFront(ctx, C) { drawKidsBoat(ctx, C, 'kidsboat'); drawKidsBoat(ctx, C, 'kidsboat2'); drawSpiderAnimal(ctx); drawBats(ctx); }
function drawHalloweenHeld(ctx, C) { drawLantern(ctx, C); drawCandyJar(ctx, C); }
