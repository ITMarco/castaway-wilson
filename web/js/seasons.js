'use strict';
/* Castaway Wilson - props for the seasonal stories (seasons.js): Sinterklaas, Easter, Valentine's Day,
   Carnival, Midsummer and New Year's Eve. The days themselves are holiday facts in story.js.

   Headwear (head-sprite pixels, like outfits.js): "party" (a striped cone hat with a pompom),
     "flowers" (a midsummer crown of flowers and leaves), "smock" is not a hat: see the carnival
     outfit in the carnival story.
   foresthat (a prop): something on Forest's head, wherever he is. 'kind' "crown" (a gold paper
     crown) or "party" (a cone hat). show / hide it.
   confetti (a prop): paper confetti falling over the whole scene; 'on' 0..1 how much.
   eggs (a prop): painted Easter eggs hidden round the island at 'spots' (world x on the sand, set
     by the episode). 'found' 0..n: how many he has picked up (in order); 'hatch' 0..1 cracks the
     last one open (it wobbles first). basket: true draws the found ones in a basket in his hand.
   chick (an animal): a fluffy yellow chick. 'on': "head" rides on Wilson's head; otherwise "move" it.
   sandheart (a prop): a heart drawn in the sand with W + F in it. 'draw' 0..1 traces it (the stick
     in his hand does the drawing: pair it with the paint anim), 'wash' 0..1 a wave smooths it away.
   card (a prop): a red valentine card with a heart; held, or set down (rest), 'open' 0..1.
   shoetreat (a prop): what is in his shoe (the boot) by the palm: 'stage' "carrot" (a carrot for
     the horse, sticking out) or "letter" (a chocolate letter W and a handful of pepernoten).
   cococup (a prop): half a coconut shell for a cup; held, it goes up with the toast anim.
   Anims: toast (a cup raised high, then to his lips), toastSit (the same, sitting), sunbathe (on
     his back on the sand, arms behind his head), fan (fanning himself with a hand, sweating), dance
     (a happy little jig on the spot). */

W.props.foresthat = { kind: 'foresthat', state: 'hidden', x: 0, y: 0, hat: 'crown' };
W.props.confetti = { kind: 'confetti', state: 'hidden', x: 0, y: 0, on: 0 };
W.props.eggs = { kind: 'eggs', state: 'hidden', x: 0, y: GROUND, spots: [60, 92, 130, 196, 226], found: 0, hatch: 0, basket: false };
W.props.sandheart = { kind: 'sandheart', state: 'hidden', x: 120, y: GROUND + 4, draw: 0, wash: 0 };
W.props.card = { kind: 'card', state: 'hidden', x: 0, y: GROUND, rot: 0, open: 0 };
W.props.shoetreat = { kind: 'shoetreat', state: 'hidden', x: 0, y: GROUND, stage: 'carrot' };
W.props.cococup = { kind: 'cococup', state: 'hidden', x: 0, y: GROUND, rot: 0 };
W.animals.chick = { kind: 'chick', visible: false, x: 0, y: GROUND, dir: 1, phase: 0, state: 'free', on: null };
Object.assign(REST_HEIGHT, { foresthat: 0, confetti: 0, eggs: 0, sandheart: 0, card: 0.3, shoetreat: 0, cococup: 0.6 });
SITTING.push('toastSit', 'sunbathe');

function resetSeasons() {
  const P = W.props;
  Object.assign(P.foresthat, { state: 'hidden', hat: 'crown' });
  Object.assign(P.confetti, { state: 'hidden', on: 0 });
  Object.assign(P.eggs, { state: 'hidden', spots: [60, 92, 130, 196, 226], found: 0, hatch: 0, basket: false });
  Object.assign(P.sandheart, { state: 'hidden', draw: 0, wash: 0, text: 'W + F', heart: true });
  Object.assign(P.card, { state: 'hidden', open: 0, rot: 0 });
  Object.assign(P.shoetreat, { state: 'hidden', stage: 'carrot' });
  Object.assign(P.cococup, { state: 'hidden', rot: 0 });
  Object.assign(W.animals.chick, { visible: false, on: null });
}
function updateSeasons(dt) {
  const c = W.animals.chick;
  c.phase += dt;
  if (c.visible && c.on === 'head') { const h = anchor('wilson.head'); c.x = h.x; c.y = h.y + 1.2; c.dir = W.wilson.rig.d || 1; }
}

Object.assign(ANIMS, {
  toast: t => { const u = clamp(t / 0.6, 0, 1), sip = t > 1.6 ? Math.min(1, (t - 1.6) / 0.4) : 0;
    return sip > 0 ? { armL: 0.15, armR: 1.1, reachR: 'mouth', awayR: 1 - sip, head: 0.05 + 0.25 * sip, eyes: sip > 0.8 ? 'closed' : 'open', mouth: 'o' }
      : { armL: 0.15, armR: lerp(0.4, 2.7, ease(u)), bendR: 0.25, head: 0.2, mouth: 'smile' }; },
  toastSit: t => { const u = clamp(t / 0.6, 0, 1), sip = t > 1.6 ? Math.min(1, (t - 1.6) / 0.4) : 0;
    return Object.assign({}, SIT, sip > 0 ? { lean: -0.1, armL: 0.4, armR: 1.1, reachR: 'mouth', awayR: 1 - sip, head: 0.05 + 0.25 * sip, eyes: sip > 0.8 ? 'closed' : 'open', mouth: 'o' }
      : { lean: -0.05, armL: 0.4, armR: lerp(0.5, 2.5, ease(u)), bendR: 0.25, head: 0.15, mouth: 'smile' }); },
  sunbathe: t => Object.assign({}, SIT, { lean: -1.1, armL: 2.9, armR: 3.0, bendL: 2.2, bendR: 2.2, head: 0.25, eyes: 'closed', mouth: 'smile' }),
  fan: t => ({ armL: 0.2, armR: 2.1 + 0.35 * Math.sin(t * 16), bendR: 1.1, lean: 0.05, head: 0.1, eyes: 'open', mouth: 'o' }),
  dance: t => { const s = Math.sin(t * 8); return { armL: 2.2 + 0.6 * s, armR: 2.2 - 0.6 * s, bendL: 0.6, bendR: 0.6, lean: 0.1 * s, dx: s * 1.4, lift: Math.abs(Math.cos(t * 8)) * 1.6, head: 0.15 * s, mouth: 'smile' }; }
});

/* ------------------------------------------------------------ headwear */
function seasonHeadwear(ctx, kind, s) {
  const cx = s.cx, cy = s.cy, outline = (fill, w = 2) => { ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = '#140c08'; ctx.lineWidth = w; ctx.stroke(); };
  if (kind === 'party') {
    ctx.save(); ctx.translate(cx + 4, cy - 8); ctx.rotate(0.18);
    const cone = c => { c.moveTo(-48, 6); c.lineTo(0, -120); c.lineTo(48, 6); c.quadraticCurveTo(0, 18, -48, 6); c.closePath(); };
    ctx.beginPath(); cone(ctx); outline('#3a7ad8');
    ctx.save(); ctx.beginPath(); cone(ctx); ctx.clip();
    ctx.fillStyle = '#f4c430'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-60, -10 - i * 30); ctx.lineTo(60, -30 - i * 30); ctx.lineTo(60, -16 - i * 30); ctx.lineTo(-60, 4 - i * 30); ctx.closePath(); ctx.fill(); }
    for (const [x, y, col] of [[-20, -20, '#e83a3a'], [16, -46, '#5ac84a'], [-4, -80, '#e85ac8']]) ell(ctx, x, y, 5, 5, col);
    ctx.restore();
    ctx.beginPath(); ctx.arc(0, -124, 14, 0, TAU); outline('#e83a3a', 1.8);
    ctx.restore();
    return true;
  }
  if (kind === 'flowers') {
    // a ring of leaves round his head with flowers on it (front of the head is at -x)
    const ring = u => ({ x: cx + Math.cos(Math.PI + u * Math.PI) * 70, y: cy - 6 + Math.sin(Math.PI + u * Math.PI) * 20 });
    for (let i = 0; i <= 12; i++) { const q = ring(i / 12); ctx.beginPath(); ctx.ellipse(q.x, q.y, 16, 7, (i / 12) * 0.8 - 0.4, 0, TAU); outline(i % 2 ? '#3f9a3a' : '#2f7a2a', 1.4); }
    const cols = ['#f4f4f0', '#f4c430', '#e85a8a', '#8a6ad8', '#f4f4f0', '#e83a3a'];
    for (let i = 0; i < 6; i++) {
      const q = ring(0.05 + i * 0.18), col = cols[i];
      for (let j = 0; j < 5; j++) { const a = j * TAU / 5; ctx.beginPath(); ctx.ellipse(q.x + Math.cos(a) * 8, q.y - 6 + Math.sin(a) * 8, 7, 5, a, 0, TAU); outline(col, 1.2); }
      ctx.beginPath(); ctx.arc(q.x, q.y - 6, 5, 0, TAU); outline('#f4a020', 1.2);
    }
    return true;
  }
  return false;
}

/* ------------------------------------------------------------ on Forest, confetti */
function drawForestHat(ctx, C) {
  const p = W.props.foresthat, f = W.props.forest;
  if (p.state === 'hidden' || f.state === 'hidden') return;
  const k = PROP_SCALE, x = f.x + 0.4 * k, y = f.y - 3.1 * k;
  if (p.hat === 'tie') {
    // a tie, knotted on under his face (Father's Day): blue with yellow stripes
    inked(ctx, () => scaled(ctx, f.x + 0.3 * k, f.y - 1.7 * k, () => {
      shape(ctx, '#2a4aa8', c => { c.moveTo(-0.45, 0.3); c.lineTo(-0.8, 2.2); c.lineTo(0, 2.9); c.lineTo(0.8, 2.2); c.lineTo(0.45, 0.3); c.closePath(); });
      shape(ctx, '#1e3888', c => { c.moveTo(-0.6, -0.4); c.lineTo(0.6, -0.4); c.lineTo(0.45, 0.4); c.lineTo(-0.45, 0.4); c.closePath(); });
      if (!INK) { ctx.fillStyle = '#f4c430'; for (let i = 0; i < 3; i++) ctx.fillRect(-0.6, 0.9 + i * 0.6, 1.2, 0.18); }
    }, k));
    return;
  }
  inked(ctx, () => scaled(ctx, x, y, () => {
    ctx.rotate(0.12);
    if (p.hat === 'party') {
      shape(ctx, '#3a7ad8', c => { c.moveTo(-1.6, 0.3); c.lineTo(0, -4.4); c.lineTo(1.6, 0.3); c.closePath(); });
      if (!INK) { rect(ctx, -1.1, -1.4, 2.2, 0.5, '#f4c430'); rect(ctx, -0.6, -2.9, 1.2, 0.45, '#f4c430'); }
      ell(ctx, 0, -4.5, 0.55, 0.55, '#e83a3a');
    } else {
      shape(ctx, '#f0c030', c => { c.moveTo(-2.2, 0.4); c.lineTo(-2.4, -2.4); c.lineTo(-1.2, -1.2); c.lineTo(0, -2.9); c.lineTo(1.2, -1.2); c.lineTo(2.4, -2.4); c.lineTo(2.2, 0.4); c.closePath(); });
      if (!INK) { ell(ctx, 0, -0.4, 0.4, 0.4, '#d83a3a'); ell(ctx, -1.3, -0.4, 0.3, 0.3, '#3a6ad8'); ell(ctx, 1.3, -0.4, 0.3, 0.3, '#3a6ad8'); ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(-2.1, -0.8, 4.2, 0.35); }
    }
  }, k));
}
const CONFETTI_COL = ['#e83a3a', '#f4c430', '#3ab0e8', '#5ac84a', '#e85ac8', '#f08a2a', '#ffffff'];
function drawConfetti(ctx) {
  const p = W.props.confetti;
  if (p.state === 'hidden' || INK) return;
  const on = clamp(p.on || 0, 0, 1), n = Math.round(on * 140), H = view.bottom - view.top + 20;
  for (let i = 0; i < n; i++) {
    const sp = 12 + seeded(i + 7100) * 14, ph = seeded(i + 7200) * H;
    const y = view.top - 10 + ((W.t * sp + ph) % H), x = view.left + seeded(i + 7300) * view.vw + Math.sin(W.t * 2 + i) * 3;
    const flip = Math.abs(Math.sin(W.t * (4 + seeded(i + 7400) * 4) + i));
    ctx.fillStyle = CONFETTI_COL[i % CONFETTI_COL.length];
    ctx.save(); ctx.translate(x, y); ctx.rotate(i + W.t); ctx.fillRect(-0.7, -0.45 * flip, 1.4, 0.9 * flip + 0.05); ctx.restore();
  }
}

/* ------------------------------------------------------------ Easter */
const EGG_COL = [['#e85a8a', '#f4f0e0'], ['#3ab0e8', '#f4c430'], ['#5ac84a', '#ffffff'], ['#f4c430', '#e83a3a'], ['#a86ad8', '#f4f0e0'], ['#f08a2a', '#3a6ad8']];
function drawEgg(ctx, x, y, i, k, rot = 0, crack = 0) {
  const [a, b] = EGG_COL[i % EGG_COL.length];
  inked(ctx, () => scaled(ctx, x, y, () => {
    ctx.rotate(rot);
    const egg = c => { c.moveTo(0, -2.2); c.bezierCurveTo(1.4, -2.2, 1.6, 0.1, 1.5, 0.4); c.bezierCurveTo(1.3, 1.4, -1.3, 1.4, -1.5, 0.4); c.bezierCurveTo(-1.6, 0.1, -1.4, -2.2, 0, -2.2); c.closePath(); };
    shape(ctx, a, egg);
    if (INK) return;
    within(ctx, egg, () => {
      ctx.strokeStyle = b; ctx.lineWidth = 0.35; ctx.beginPath(); for (let j = 0; j <= 8; j++) { const xx = -1.6 + j * 0.4; ctx[j ? 'lineTo' : 'moveTo'](xx, -0.6 + (j % 2 ? -0.35 : 0.35)); } ctx.stroke();
      for (const [dx, dy] of [[-0.6, 0.5], [0.5, 0.7], [0, -1.4]]) ell(ctx, dx, dy, 0.25, 0.25, b);
      ell(ctx, -0.5, -1.2, 0.35, 0.6, 'rgba(255,255,255,0.45)', -0.3);
    });
    if (crack > 0) { ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 0.18; ctx.beginPath(); ctx.moveTo(-1.5, -0.7); for (let j = 1; j <= 6 * Math.min(1, crack * 1.5); j++) ctx.lineTo(-1.5 + j * 0.5, -0.7 + (j % 2 ? -0.45 : 0.1)); ctx.stroke(); }
  }, k));
}
function drawEggs(ctx, C) {
  const p = W.props.eggs;
  if (p.state === 'hidden') return;
  const n = p.spots.length, found = Math.floor(clamp(p.found || 0, 0, n)), hatch = clamp(p.hatch || 0, 0, 1);
  for (let i = found; i < n; i++) {
    const last = i === n - 1, wob = last && hatch > 0 && hatch < 0.6 ? Math.sin(W.t * 26) * 0.25 * (hatch / 0.6) : 0;
    const x = islandX(p.spots[i]);
    if (last && hatch >= 0.6) {
      // two halves of shell, the top flipped off
      const o = ease((hatch - 0.6) / 0.4);
      drawEgg(ctx, x - o * 4, GROUND + 0.6, i, PROP_SCALE * 1.3, -0.5 * o, 1);
      continue;
    }
    drawEgg(ctx, x, GROUND + 0.6, i, PROP_SCALE * 1.3, wob, last ? hatch / 0.6 : 0);
  }
}
function drawEggBasket(ctx, C) {
  const p = W.props.eggs;
  if (p.state === 'hidden' || !p.basket || !HELD_PASS) return;
  const h = W.wilson.rig.armR.e, found = Math.floor(clamp(p.found || 0, 0, p.spots.length));
  inked(ctx, () => scaled(ctx, h.x, h.y + 3.2, () => {
    curve(ctx, 0.3, '#8a5a2a', c => { c.moveTo(-2.6, -0.4); c.quadraticCurveTo(0, -4.6, 2.6, -0.4); });
    for (let i = 0; i < found; i++) { const [a] = EGG_COL[i % EGG_COL.length]; ell(ctx, -1.6 + i * 0.8, -0.4 - (i % 2) * 0.3, 0.7, 0.9, a); }
    shape(ctx, '#b8823a', c => { c.moveTo(-2.8, -0.4); c.lineTo(2.8, -0.4); c.lineTo(2.2, 2); c.lineTo(-2.2, 2); c.closePath(); });
    if (!INK) { ctx.strokeStyle = 'rgba(70,40,10,0.6)'; ctx.lineWidth = 0.15; for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.moveTo(-2.7 + j * 0.1, 0.3 + j * 0.6); ctx.lineTo(2.7 - j * 0.1, 0.3 + j * 0.6); ctx.stroke(); } }
  }, PROP_SCALE * 1.1));
}
function drawChick(ctx, C) {
  const c = W.animals.chick;
  if (!c.visible) return;
  const hop = c.on === 'head' ? 0 : Math.abs(Math.sin(c.phase * 9)) * 0.6, peep = Math.sin(c.phase * 3) > 0.85;
  inked(ctx, () => scaled(ctx, c.x, c.y - hop, () => {
    ctx.scale(-(c.dir || 1), 1);
    ell(ctx, 0, -1.2, 1.4, 1.2, '#f8d84a'); ell(ctx, -1, -2.6, 0.9, 0.85, '#f8d84a');
    if (INK) return;
    ell(ctx, 0.3, -1.3, 0.8, 0.5, '#f0c030', 0.3);
    shape(ctx, '#f08a1a', b => { b.moveTo(-1.8, -2.7); b.lineTo(-2.5, peep ? -2.9 : -2.55); b.lineTo(-1.8, -2.35); b.closePath(); });
    ell(ctx, -1.25, -2.8, 0.18, 0.18, '#1a1418');
    line(ctx, -0.3, -0.1, -0.4, 0.4, 0.15, '#f08a1a'); line(ctx, 0.3, -0.1, 0.3, 0.4, 0.15, '#f08a1a');
    curve(ctx, 0.15, '#f8d84a', b => { b.moveTo(-1, -3.4); b.quadraticCurveTo(-1.1, -4, -0.7, -4.1); });
  }, PROP_SCALE * 0.8));
}

/* ------------------------------------------------------------ Valentine */
function heartPath(c, s) { c.moveTo(0, s * 0.9); c.bezierCurveTo(-s * 1.4, -s * 0.1, -s * 0.9, -s * 1.2, 0, -s * 0.5); c.bezierCurveTo(s * 0.9, -s * 1.2, s * 1.4, -s * 0.1, 0, s * 0.9); }
function drawSandHeart(ctx, C) {
  const p = W.props.sandheart;
  if (p.state === 'hidden' || INK) return;
  const d = clamp(p.draw || 0, 0, 1), w = clamp(p.wash || 0, 0, 1);
  if (d <= 0 || w >= 1) return;
  const x = islandX(p.x), y = p.y;
  ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.32);
  ctx.globalAlpha = 1 - w;
  // traced in a groove: dark edge, light ridge
  const pts = []; for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU; pts.push({ x: 16 * Math.pow(Math.sin(a), 3), y: -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) }); }
  const n = Math.max(2, Math.round(pts.length * Math.min(1, d * 1.25)));
  if (p.heart !== false) for (const [lw, col, dy] of [[2.6, 'rgba(110,75,35,0.75)', 0.6], [1.4, 'rgba(255,248,225,0.85)', -0.9]]) {
    ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.beginPath();
    for (let i = 0; i < n; i++) ctx[i ? 'lineTo' : 'moveTo'](pts[i].x * 0.9, pts[i].y * 0.9 + dy); ctx.stroke();
  }
  const txt = p.text || 'W + F', fs = p.heart === false ? 11 : 9;
  if (p.heart === false) ctx.scale(1, 1.7);   // words alone: written bigger, less squashed
  ctx.fillStyle = 'rgba(110,75,35,0.85)'; ctx.font = `bold ${fs}px "Comic Sans MS", "Segoe Print", cursive`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  // letters scratched into the sand: a light ridge thrown up behind each stroke, a dark groove, and
  // the wet bottom of it, so they read in full sun and in the palm's shadow alike
  const groove = (str) => {
    ctx.lineJoin = 'round';
    ctx.fillStyle = 'rgba(255,248,228,0.9)'; ctx.fillText(str, 0, -1.7);
    ctx.strokeStyle = 'rgba(55,32,10,0.9)'; ctx.lineWidth = 0.5; ctx.strokeText(str, 0, -1);
    ctx.fillStyle = 'rgba(92,58,24,1)'; ctx.fillText(str, 0, -1);
  };
  if (p.heart === false) {
    // just words, written letter by letter (and a little heart after them when "heart" is "small")
    groove(txt.slice(0, Math.ceil(txt.length * d)));
  } else if (d > 0.8) {
    ctx.globalAlpha = (1 - w) * clamp((d - 0.8) / 0.2, 0, 1);
    groove(txt);
  }
  ctx.restore();
  // the wave: a sheet of foam sliding up over it and back
  if (w > 0 && w < 1) { ctx.globalAlpha = Math.sin(w * Math.PI) * 0.8; ell(ctx, x, y, 22, 4.5 * Math.sin(w * Math.PI) + 0.5, C.foam); ctx.globalAlpha = 1; }
}
function drawCard(ctx, C) {
  const p = W.props.card;
  if (p.state === 'hidden' || !drawNow(p)) return;
  const h = W.wilson.rig.armR.e, held = p.state === 'held', x = held ? h.x : p.x, y = held ? h.y - 1.5 : p.y;
  inked(ctx, () => scaled(ctx, x, y, () => {
    ctx.rotate(held ? -0.15 : -0.3);
    shape(ctx, '#d83040', c => c.rect(-2, -2.8, 4, 2.8));
    if (INK) return;
    ctx.fillStyle = '#fbe8ec'; ctx.beginPath(); ctx.save(); ctx.translate(0, -1.4); heartPath(ctx, 1); ctx.restore(); ctx.fill();
    rect(ctx, -2, -2.8, 4, 0.25, 'rgba(255,255,255,0.4)');
  }, PROP_SCALE * 0.9));
}

/* ------------------------------------------------------------ Sinterklaas */
function drawShoeTreat(ctx, C) {
  const p = W.props.shoetreat, b = W.props.boot;
  if (p.state === 'hidden') return;
  const x = b.state !== 'hidden' ? b.x : p.x, y = b.state !== 'hidden' ? b.y : p.y, k = PROP_SCALE;
  inked(ctx, () => scaled(ctx, x, y, () => {
    if (p.stage === 'carrot') {
      shape(ctx, '#f0801a', c => { c.moveTo(-0.5, -2.4); c.lineTo(0.5, -2.4); c.lineTo(1.4, -6); c.closePath(); });
      if (!INK) for (const a of [-0.4, 0, 0.4]) line(ctx, 0, -2.4, a * 2, -3.6, 0.3, '#3f9a3a');
    } else {
      // a chocolate letter W, in its wrapper, and pepernoten round the shoe
      ctx.save(); ctx.translate(0.6, -4.2); ctx.rotate(0.15);
      shape(ctx, '#6a3a1a', c => { c.moveTo(-2.4, -2); c.lineTo(-1.5, -2); c.lineTo(-1, 0); c.lineTo(-0.4, -1.4); c.lineTo(0.4, -1.4); c.lineTo(1, 0); c.lineTo(1.5, -2); c.lineTo(2.4, -2); c.lineTo(1.5, 1.6); c.lineTo(0.6, 1.6); c.lineTo(0, 0.2); c.lineTo(-0.6, 1.6); c.lineTo(-1.5, 1.6); c.closePath(); });
      if (!INK) { ctx.globalAlpha = 0.7; rect(ctx, -2.6, 0.6, 5.2, 1.4, '#d8302a'); ctx.globalAlpha = 1; ell(ctx, -1.3, -1.2, 0.3, 0.6, 'rgba(255,220,180,0.35)'); }
      ctx.restore();
      if (!INK) for (let i = 0; i < 8; i++) ell(ctx, -3.5 + seeded(i + 8100) * 7, 0.2 - seeded(i + 8200) * 0.5, 0.35, 0.3, '#9a5a2a');
    }
  }, k));
}

/* ------------------------------------------------------------ the toast */
function drawCocoCup(ctx, C) {
  const p = W.props.cococup;
  if (p.state === 'hidden' || !drawNow(p)) return;
  const h = W.wilson.rig.armR.e, held = p.state === 'held', x = held ? h.x : p.x, y = held ? h.y - 0.6 : p.y;
  inked(ctx, () => scaled(ctx, x, y, () => {
    shape(ctx, '#7a4a26', c => { c.moveTo(-1.6, -1.6); c.quadraticCurveTo(-1.6, 0.8, 0, 0.8); c.quadraticCurveTo(1.6, 0.8, 1.6, -1.6); c.closePath(); });
    if (INK) return;
    ell(ctx, 0, -1.6, 1.6, 0.4, '#f4ecd8'); ell(ctx, 0, -1.6, 1.25, 0.28, '#e8b84a');
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 0; i < 3; i++) { const u = (W.t * 0.8 + i / 3) % 1; ctx.globalAlpha = 1 - u; ctx.beginPath(); ctx.arc(-0.6 + i * 0.6, -2 - u * 1.4, 0.18, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1;
  }, PROP_SCALE * 0.8));
}

/* ------------------------------------------------------------ hooks */
function drawSeasonsGround(ctx, C) { drawSandHeart(ctx, C); drawEggs(ctx, C); drawShoeTreat(ctx, C); }
function drawSeasonsProps(ctx, C) { drawCard(ctx, C); drawCocoCup(ctx, C); drawForestHat(ctx, C); }
function drawSeasonsFront(ctx, C) { drawChick(ctx, C); drawConfetti(ctx); }
function drawSeasonsHeld(ctx, C) { drawCard(ctx, C); drawCocoCup(ctx, C); drawEggBasket(ctx, C); }

/* ------------------------------------------------------------ think icons */
// 'star' (stargazing, midsummer.js) and 'crab' (old friends remembered, nye-evening.js).
function drawSeasonsIcon(ctx, b, t, C) {
  if (b.icon === 'star') {
    const tw = 1 + 0.12 * Math.sin(t * 5);
    star(ctx, 0, 0.5, 5.2 * tw, '#f2c230'); star(ctx, 0, 0.5, 3.4 * tw, '#ffe680');
    star(ctx, 5.5, -2.5, 1.6, '#f2c230'); star(ctx, -5.6, 2.6, 1.2, '#f2c230');
    return true;
  }
  if (b.icon === 'crab') {
    ctx.save(); ctx.scale(0.95, 0.95); drawCrab(ctx, C, { x: 0, y: 1.6, snap: 1, dir: 1 }, t); ctx.restore();
    return true;
  }
  return false;
}
