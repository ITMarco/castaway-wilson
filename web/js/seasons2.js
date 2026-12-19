/* Castaway Wilson - more seasonal props (the second batch of holiday stories, see story.js
   seasonalHoliday for the days):

   paperlantern (a prop): a round paper lantern on a string from a stick, for Sint Maarten. Held, the
                stick goes up and forward out of his fist and the lantern swings under its tip; 'lit'
                0..1 lights the candle inside (a warm glow, bigger at night).
   pancake      (a prop): a flat stone on the fire with a pancake on it, for Pancake Day. 'cook' 0..1
                browns it, 'flip' 0..1 tosses it (up, spinning, and down onto 'land'): "stone" (back
                where it was), "head" (draped over Wilson's head), "gull" (snatched by the gull, held
                in its beak from then on) or "sand". Set 'land' before the flip, tween 'flip' 0 -> 1;
                set 'flip' back to 0 (with 'land' "stone") for the next toss. 'h' how high (24).
   gifttie      (a prop): a tie, fresh out of a present. Held, it dangles from his fist.
   Forest's tie: foresthat with "hat": "tie" (seasons.js). Words in the sand: sandheart with "text"
   and "heart": false (seasons.js). The Dutch flag without its pennant: nlflag "wimpel": false.
*/
W.props.paperlantern = { kind: 'paperlantern', state: 'hidden', x: 0, y: GROUND, lit: 0 };
W.props.pancake = { kind: 'pancake', state: 'hidden', x: 0, y: GROUND, cook: 0, flip: 0, land: 'stone', h: 24 };
W.props.gifttie = { kind: 'gifttie', state: 'hidden', x: 0, y: GROUND };
Object.assign(REST_HEIGHT, { paperlantern: 0, pancake: 0, gifttie: 0.3 });

function resetSeasons2() {
  const P = W.props;
  Object.assign(P.paperlantern, { state: 'hidden', lit: 0 });
  Object.assign(P.pancake, { state: 'hidden', cook: 0, flip: 0, land: 'stone', h: 24 });
  Object.assign(P.gifttie, { state: 'hidden' });
}

/* ------------------------------------------------------------ Sint Maarten */
function paperLanternAt() {
  const p = W.props.paperlantern;
  if (p.state !== 'held') return { x: p.x, y: p.y - 2.2 * PROP_SCALE, stick: null };
  const h = W.wilson.rig.armR.e, d = W.wilson.rig.d || W.wilson.dir || 1;
  const tip = { x: h.x + d * 9, y: h.y - 14 };
  const sw = Math.sin(W.t * 2.6) * 0.22;
  return { x: tip.x + Math.sin(sw) * 4.2, y: tip.y + Math.cos(sw) * 4.2, stick: { h, tip } };
}
function drawPaperLantern(ctx, C) {
  const p = W.props.paperlantern;
  if (p.state === 'hidden' || !drawNow(p)) return;
  const night = W.time === 'night', L = paperLanternAt(), k = PROP_SCALE * 0.9;
  const lit = clamp(p.lit || 0, 0, 1) * (0.86 + 0.14 * Math.sin(W.t * 13) * Math.sin(W.t * 5.1));
  if (L.stick) {
    inked(ctx, () => {
      line(ctx, L.stick.h.x, L.stick.h.y, L.stick.tip.x, L.stick.tip.y, 0.7, night ? '#6a5236' : '#9a7448');
      line(ctx, L.stick.tip.x, L.stick.tip.y, L.x, L.y - 2.1 * k, 0.2, '#3a3a3a');
    });
  }
  if (lit > 0.05 && !INK) {
    ctx.globalCompositeOperation = 'lighter';
    const r = night ? 26 : 9;
    ctx.fillStyle = rad(ctx, L.x, L.y, 0, L.x, L.y, r, [[0, `rgba(255,160,70,${0.5 * lit})`], [1, 'rgba(255,160,70,0)']]);
    ctx.fillRect(L.x - r, L.y - r, 2 * r, 2 * r);
    ctx.globalCompositeOperation = 'source-over';
  }
  const paper = mixHex(night ? '#a8402a' : '#e8582a', '#ffd070', lit * 0.55);
  inked(ctx, () => scaled(ctx, L.x, L.y, () => {
    rect(ctx, -0.9, -2.5, 1.8, 0.5, '#2a2a2a');
    ell(ctx, 0, 0, 2.2, 2, paper);
    rect(ctx, -0.9, 1.8, 1.8, 0.45, '#2a2a2a');
    if (INK) return;
    ctx.strokeStyle = 'rgba(90,30,10,0.35)'; ctx.lineWidth = 0.12;
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.ellipse(0, 0, Math.abs(i) * 0.5 + 0.05, 2, 0, 0, TAU); ctx.stroke(); }
    // a sun and a moon cut out of the paper
    ell(ctx, -0.8, -0.2, 0.45, 0.45, `rgba(255,240,170,${0.35 + 0.6 * lit})`);
    ctx.fillStyle = `rgba(255,240,170,${0.35 + 0.6 * lit})`; ctx.beginPath(); ctx.arc(0.9, 0.3, 0.5, 0.6, 5.1); ctx.arc(1.15, 0.2, 0.4, 4.6, 1.2, true); ctx.fill();
    ell(ctx, -0.7, -1, 0.5, 0.3, 'rgba(255,255,255,0.25)');
  }, k));
}

/* ------------------------------------------------------------ Pancake Day */
function pancakeLanding(p) {
  if (p.land === 'head') { const h = anchor('wilson.head'); return { x: h.x, y: h.y + 1.6 }; }
  if (p.land === 'gull') { const g = W.animals.gull; return { x: g.x + (g.dir || 1) * 3.2, y: g.y - 0.6 }; }
  if (p.land === 'sand') return { x: p.x + 16, y: GROUND + 1 };
  return { x: p.x, y: p.y - 3.1 };
}
function pancakeNow() {
  const p = W.props.pancake, u = clamp(p.flip || 0, 0, 1), from = { x: p.x, y: p.y - 3.1 };
  if (u <= 0) return { x: from.x, y: from.y, rot: 0, where: 'stone' };
  const to = pancakeLanding(p);
  if (u >= 1) return { x: to.x, y: to.y, rot: 0, where: p.land || 'stone' };
  return { x: lerp(from.x, to.x, u), y: lerp(from.y, to.y, u) - (p.h ?? 24) * 4 * u * (1 - u), rot: u * TAU * 1.5, where: 'air' };
}
function drawPancakeDisc(ctx, x, y, rot, cook, drape) {
  const night = W.time === 'night', N = c => night ? mixHex(c, '#0c1840', 0.3) : c;
  const col = N(mixHex('#f4e2a8', '#d08a38', clamp(cook, 0, 1)));
  inked(ctx, () => scaled(ctx, x, y, () => {
    if (drape) {
      // over his head like a floppy beret, the edges hanging down
      shape(ctx, col, c => { c.moveTo(-3.4, 1.2); c.quadraticCurveTo(-3.2, -2, 0, -2.3); c.quadraticCurveTo(3.2, -2, 3.4, 1.2); c.quadraticCurveTo(2.4, 0.2, 1.2, 0.6); c.quadraticCurveTo(0, 0, -1.2, 0.6); c.quadraticCurveTo(-2.4, 0.2, -3.4, 1.2); c.closePath(); });
      if (!INK) { ell(ctx, -1, -1.3, 0.5, 0.25, N('#b8742c')); ell(ctx, 1.2, -0.9, 0.4, 0.2, N('#b8742c')); }
      return;
    }
    const sy = Math.max(0.18, Math.abs(Math.cos(rot)));
    ell(ctx, 0, 0, 2.8, 0.75 * sy + 0.15, col);
    if (INK || sy < 0.4) return;
    ell(ctx, -0.8, -0.1 * sy, 0.5, 0.18 * sy, N('#b8742c')); ell(ctx, 0.9, 0.1 * sy, 0.4, 0.15 * sy, N('#b8742c'));
  }, PROP_SCALE * 0.9));
}
function drawPancakeStone(ctx, C) {
  const p = W.props.pancake;
  if (p.state === 'hidden') return;
  const night = W.time === 'night';
  inked(ctx, () => scaled(ctx, p.x, p.y - 2.4, () => {
    ell(ctx, 0, 0, 3.6, 0.9, night ? '#4a4a52' : '#8a8a90');
    if (!INK) ell(ctx, -0.6, -0.3, 2.2, 0.35, night ? '#5a5a62' : '#a4a4aa');
  }, PROP_SCALE * 0.9));
  const q = pancakeNow();
  if (q.where === 'stone') {
    drawPancakeDisc(ctx, q.x, q.y, 0, p.cook || 0, false);
    if (!INK && (p.cook || 0) > 0.1) { ctx.fillStyle = 'rgba(255,255,255,0.5)'; for (let i = 0; i < 3; i++) { const u = (W.t * 0.6 + i / 3) % 1; ctx.globalAlpha = 0.5 * (1 - u); ctx.beginPath(); ctx.arc(q.x - 1.5 + i * 1.5 + Math.sin(W.t * 2 + i) * 0.6, q.y - 1 - u * 6, 0.5 + u * 0.6, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1; }
  } else if (q.where === 'sand') drawPancakeDisc(ctx, q.x, q.y, 0, p.cook || 0, false);
}
function drawPancakeFront(ctx, C) {
  const p = W.props.pancake;
  if (p.state === 'hidden') return;
  const q = pancakeNow();
  if (q.where === 'air' || q.where === 'gull') drawPancakeDisc(ctx, q.x, q.y, q.rot, p.cook || 0, false);
  else if (q.where === 'head') drawPancakeDisc(ctx, q.x, q.y - 1.4, 0, p.cook || 0, true);
}

/* ------------------------------------------------------------ Father's Day */
function drawGiftTie(ctx, C) {
  const p = W.props.gifttie;
  if (p.state === 'hidden' || !drawNow(p)) return;
  const held = p.state === 'held', h = W.wilson.rig.armR.e;
  const x = held ? h.x : p.x, y = held ? h.y : p.y - 0.4, sw = held ? Math.sin(W.t * 3) * 0.15 : Math.PI / 2;
  inked(ctx, () => scaled(ctx, x, y, () => {
    ctx.rotate(sw);
    shape(ctx, '#2a4aa8', c => { c.moveTo(-0.45, 0); c.lineTo(-0.9, 4.6); c.lineTo(0, 5.6); c.lineTo(0.9, 4.6); c.lineTo(0.45, 0); c.closePath(); });
    if (!INK) { ctx.fillStyle = '#f4c430'; for (let i = 0; i < 4; i++) ctx.fillRect(-0.7, 1 + i * 1.05, 1.4, 0.25); }
  }, PROP_SCALE * 0.8));
}

function drawSeasons2Props(ctx, C) { drawPancakeStone(ctx, C); drawPaperLantern(ctx, C); drawGiftTie(ctx, C); }
function drawSeasons2Front(ctx, C) { drawPancakeFront(ctx, C); }
function drawSeasons2Held(ctx, C) { drawPaperLantern(ctx, C); drawGiftTie(ctx, C); }
