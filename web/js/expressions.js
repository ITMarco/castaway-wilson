'use strict';
/* Castaway Wilson - his face.
   An expression sets his eyes and mouth (drawn over the art in sheetFace, wilson.js), and may add
   a flush, sweat or steam. An episode sets one with
     { "do": "expression", "is": "happy" }            until changed ("is": null clears it)
     { "do": "expression", "is": "sad", "for": 3 }     for a while
   With none set, some animations bring their own (he is happy eating, sad crying, puffed out after
   panting). An animation's own eyes or mouth (closed eyes, an open mouth) still win. */

const EXPRESSIONS = {
  happy:     { eyes: 'happy', mouth: 'grin' },
  sad:       { eyes: 'sad', mouth: 'frown', tears: true },
  angry:     { eyes: 'angry', mouth: 'grit', flush: 0.55, steam: true },
  surprised: { eyes: 'surprised', mouth: 'o' },
  exhausted: { eyes: 'tired', mouth: 'pant', sweat: true }
};
// The face that comes with an animation, when the episode has not set one.
const ANIM_EXPRESSION = {
  eat: 'happy', happy: 'happy', cheer: 'happy', triumph: 'happy', lounge: 'happy', taunt: 'happy',
  cry: 'sad', sad: 'sad', sadSit: 'sad',
  pant: 'exhausted', flop: 'exhausted',
  startle: 'surprised', eek: 'surprised',
  growl: 'angry', growlSit: 'angry'
};
function expressionOf(g = W.wilson) {
  const k = g.expr || ANIM_EXPRESSION[g.anim];
  return k ? EXPRESSIONS[k] || null : null;
}
// The eyes and mouth to draw: the animation's own where it has special ones.
function faceFor(p, g = W.wilson) {
  const x = expressionOf(g);
  let eyes = p.eyes, mouth = p.mouth;
  if (x) {
    if (!eyes || eyes === 'open' || eyes === 'wide') eyes = x.eyes;
    if (!mouth || mouth === 'flat' || mouth === 'smile') mouth = x.mouth;
  }
  return { eyes, mouth };
}
function updateExpression(dt) {
  const g = W.wilson;
  if (g.exprUntil != null && W.t >= g.exprUntil) { g.expr = null; g.exprUntil = null; }
  const x = expressionOf(g); if (!x || g.away || !g.rig || !g.rig.head) return;
  const h = g.rig.head, S = WILSON_SCALE, d = g.rig.d || 1;
  if (x.sweat && rnd() < dt * 2.2) W.parts.push({ k: 'tear', x: h.x + d * (1 + rnd() * 2.5) * S, y: h.y - 3 * S, vx: d * 6, vy: -10, g: 120, life: 0.7, max: 0.7 });
  if (x.steam && rnd() < dt * 3) W.parts.push({ k: 'smoke', x: h.x + (rnd() - 0.5) * 3 * S, y: h.y - 6 * S, vx: (rnd() - 0.5) * 6, vy: -14, g: 0, life: 0.8, max: 0.8 });
  if (x.tears && g.anim !== 'cry' && rnd() < dt * 0.8) W.parts.push({ k: 'tear', x: g.rig.eye.x, y: g.rig.eye.y + 1, vx: -d * 3, vy: -4, g: 120, life: 0.8, max: 0.8 });
}
// The face drawn over the art's (head-sprite pixels; the face looks to -x): new eyes and mouths.
function exprEyes(ctx, eyes, e, ink, lid) {
  if (eyes === 'happy') {
    // eyes squeezed shut in a smile, and a rosy cheek
    ell(ctx, e[0], e[1], 11, 12, lid);
    curve(ctx, 3.6, ink, c => c.arc(e[0] - 1, e[1] + 5, 8.5, Math.PI + 0.35, TAU - 0.35));
    ell(ctx, e[0] - 1, e[1] + 14, 8, 4.5, 'rgba(225,70,60,0.5)');
  } else if (eyes === 'angry') {
    // the lid slanting down to the front, and a heavy scowling brow
    ctx.save(); ctx.beginPath(); ctx.moveTo(e[0] - 14, e[1] + 2); ctx.lineTo(e[0] + 14, e[1] - 7); ctx.lineTo(e[0] + 14, e[1] - 16); ctx.lineTo(e[0] - 14, e[1] - 16); ctx.closePath(); ctx.clip();
    ell(ctx, e[0], e[1], 10.5, 11.5, lid); ctx.restore();
    line(ctx, e[0] - 10, e[1] + 1, e[0] + 10, e[1] - 6, 1.8, ink);
    line(ctx, e[0] - 13, e[1] - 4, e[0] + 11, e[1] - 16, 4, ink);
  } else if (eyes === 'surprised') {
    // a big round eye with a tiny pupil, the brow shot up
    ell(ctx, e[0], e[1], 11.5, 13, ink); ell(ctx, e[0], e[1], 10, 11.5, '#fbf6ea');
    ell(ctx, e[0] - 1.5, e[1], 2.6, 2.6, ink);
    curve(ctx, 3, ink, c => c.arc(e[0], e[1] - 8, 12, Math.PI + 0.5, TAU - 0.6));
  } else if (eyes === 'cross') {
    // looking down his own nose (at a butterfly on it): a big eye, the pupil hard forward and down
    ell(ctx, e[0], e[1], 11, 12, ink); ell(ctx, e[0], e[1], 9.6, 10.6, '#fbf6ea');
    ell(ctx, e[0] - 5.5, e[1] + 5, 3, 3, ink);
  } else if (eyes === 'tired') {
    // lids half down, bags under the eye
    ctx.save(); ctx.beginPath(); ctx.rect(e[0] - 12, e[1] - 14, 24, 15); ctx.clip();
    ell(ctx, e[0], e[1], 10, 11, lid); ctx.restore();
    line(ctx, e[0] - 9, e[1] + 1, e[0] + 9, e[1] + 1, 1.8, ink);
    curve(ctx, 1.4, 'rgba(70,30,20,0.55)', c => c.arc(e[0], e[1] + 6, 8, 0.4, Math.PI - 0.4));
    line(ctx, e[0] - 11, e[1] - 13, e[0] + 9, e[1] - 12, 2.2, ink);
  }
}
function exprMouth(ctx, mouth, m, ink) {
  if (mouth === 'frown') {
    // a down-turned mouth, in lip colour so it shows in the beard
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(m[0], m[1] + 11, 10, Math.PI + 0.6, TAU - 0.6); ctx.lineWidth = 5.5; ctx.strokeStyle = ink; ctx.stroke();
    ctx.lineWidth = 3; ctx.strokeStyle = '#b2463a'; ctx.stroke();
    return true;
  }
  if (mouth === 'grin') {
    // a wide open grin, top teeth showing
    const path = c => { c.moveTo(m[0] - 13, m[1] - 4); c.quadraticCurveTo(m[0] - 1, m[1] + 19, m[0] + 11, m[1] - 3); c.quadraticCurveTo(m[0], m[1] + 1, m[0] - 13, m[1] - 4); c.closePath(); };
    ctx.beginPath(); path(ctx); ctx.fillStyle = '#5a1d14'; ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = ink; ctx.stroke();
    ctx.save(); ctx.beginPath(); path(ctx); ctx.clip();
    ctx.fillStyle = '#fbf6ea'; ctx.fillRect(m[0] - 14, m[1] - 5, 28, 6.5);
    ell(ctx, m[0], m[1] + 9, 5, 3, '#c24a4a'); ctx.restore();
  } else if (mouth === 'grit') {
    // gritted teeth
    ctx.beginPath(); ctx.roundRect(m[0] - 9, m[1] - 1, 18, 8, 3); ctx.fillStyle = '#fbf6ea'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = ink; ctx.stroke();
    ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(m[0] - 9, m[1] + 3); ctx.lineTo(m[0] + 9, m[1] + 3);
    for (const dx of [-4.5, 0, 4.5]) { ctx.moveTo(m[0] + dx, m[1] - 1); ctx.lineTo(m[0] + dx, m[1] + 7); } ctx.stroke();
  } else if (mouth === 'pant') {
    // open and gasping, the tongue lolling out
    const k = 1 + 0.12 * Math.sin(W.t * 9);
    ell(ctx, m[0], m[1] + 3, 8, 9 * k, ink); ell(ctx, m[0], m[1] + 3.5, 6.4, 7.4 * k, '#5a1d14');
    ell(ctx, m[0] - 2, m[1] + 10 * k, 4.5, 5, '#d0505a'); line(ctx, m[0] - 2, m[1] + 7, m[0] - 2, m[1] + 12 * k, 0.8, '#9a2a32');
  }
}
