'use strict';
/* Castaway Wilson - the raft (raft-fire.js).
   A log raft lashed with rope, a mast with a yard, and for a sail his old office shirt (pocket and
   all) with the red tie flying from the masthead as a pennant. It sits on the beach, ready to go.
   Numbers an episode can tweak (all 0..1):
     burn   how much of it is on fire: the sail catches first, the deck goes up past 0.3 (up to 1.4)
     sail   how much of the sail is left; it burns away from the bottom up
     char   how black the wood has gone
     fall   the mast toppling over to the right; it stops where it meets Wilson's head, if he is there
     ash    the whole thing slumping into a smoking heap of ash
   It glows at night while it burns, and smokes (and smoulders once it is out). */

W.props.raft = { kind: 'raft', state: 'hidden', x: 0, y: GROUND, burn: 0, sail: 1, char: 0, fall: 0, ash: 0 };
const RAFT = { len: 17, mast: 50, deck: 4.6, sail: 30 };   // half its length, the mast's height, the deck's height
function resetRaft() { Object.assign(W.props.raft, { state: 'hidden', burn: 0, sail: 1, char: 0, fall: 0, ash: 0 }); }

// Where the mast stands and how far over it has gone: it falls to the right and comes to rest on his
// head when he is in reach, otherwise all the way down on the sand.
function raftMast(p) {
  const base = { x: p.x + 1, y: p.y - RAFT.deck }, L = RAFT.mast, h = anchor('wilson.head');
  const dx = h.x - base.x, dy = base.y - h.y + 2, d = Math.hypot(dx, dy);
  const stop = dx > 0 && d < L + 2 ? Math.atan2(dx, dy) : Math.PI / 2 - 0.08;
  return { base, ang: ease(clamp(p.fall, 0, 1)) * stop };
}
// Flame tongues standing on a line from x0 to x1 at y, h tall, laid on with light.
function raftFlames(ctx, x0, x1, y, h, t, seed) {
  const n = Math.max(3, Math.round((x1 - x0) / 2.2));
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n, sd = seed + i * 1.618, life = (t * (1.3 + (i % 3) * 0.4) + sd) % 1;
    const hh = h * (0.45 + 0.35 * Math.sin(u * Math.PI) + 0.35 * seeded(i + seed * 10)) * (0.75 + 0.35 * Math.sin(t * (7 + i) + sd)) * (1 - life * 0.25);
    const bx = lerp(x0, x1, u), w = Math.max(0.9, (x1 - x0) / n * 0.75), sway = Math.sin(t * (5 + i * 0.7) + sd * 3) * 0.12 * hh;
    const g = ctx.createLinearGradient(0, y, 0, y - hh);
    g.addColorStop(0, 'rgba(255,214,90,0.9)'); g.addColorStop(0.3, 'rgba(255,140,30,0.85)'); g.addColorStop(0.7, 'rgba(225,60,15,0.6)'); g.addColorStop(1, 'rgba(150,20,5,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(bx - w, y);
    ctx.bezierCurveTo(bx - w * 1.1, y - hh * 0.35, bx + sway * 0.4 - w * 0.5, y - hh * 0.65, bx + sway, y - hh);
    ctx.bezierCurveTo(bx + sway * 0.4 + w * 0.5, y - hh * 0.6, bx + w * 1.1, y - hh * 0.3, bx + w, y); ctx.closePath(); ctx.fill();
  }
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i += 2) {
    const bx = lerp(x0, x1, (i + 0.5) / n), hh = h * 0.45 * (0.8 + 0.25 * Math.sin(t * (11 + i) + i)), w = 0.6;
    const g = ctx.createLinearGradient(0, y, 0, y - hh); g.addColorStop(0, 'rgba(255,240,170,0.5)'); g.addColorStop(1, 'rgba(255,150,40,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(bx - w, y); ctx.quadraticCurveTo(bx - w, y - hh * 0.6, bx, y - hh); ctx.quadraticCurveTo(bx + w, y - hh * 0.6, bx + w, y); ctx.closePath(); ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
}
function drawRaft(ctx, C) {
  const p = W.props.raft;
  if (p.state === 'hidden') return;
  const night = W.time === 'night', t = W.t, x = p.x, y = p.y, L = RAFT.len;
  const burn = clamp(p.burn, 0, 1.4), ash = clamp(p.ash, 0, 1), sq = 1 - ash * 0.8;   // sq: what is left of its height
  const charred = c => mixHex(night ? mixHex(c, '#0c1840', 0.42) : c, '#231a16', clamp(p.char, 0, 1) * 0.85);
  const wood = charred('#a8794a'), woodDark = charred('#6e4826'), woodEnd = charred('#e2c08e'), rope = charred('#d8c48a');
  // its glow on the sand at night (and a little by day) while it burns
  if (!INK && burn > 0.02) {
    const r = (night ? 40 : 18) * Math.min(1, burn);
    ctx.fillStyle = rad(ctx, x, y - 6, 0, x, y - 6, r, [[0, `rgba(255,170,70,${(night ? 0.55 : 0.25) * Math.min(1, burn)})`], [1, 'rgba(255,170,70,0)']]);
    ctx.fillRect(x - r, y - 6 - r, 2 * r, 2 * r);
  }
  // the ash heap it slumps into
  if (ash > 0) inked(ctx, () => {
    // a lumpy grey mound with a few black stumps poking out and embers winking in it
    const rx = L * (0.6 + 0.3 * ash), ry = 1.2 + 5 * ash, grey = night ? '#4a4a52' : '#8a8580';
    line(ctx, x - 6, y - ry * 0.5, x - 9, y - ry - 3 * ash, 0.9, '#231a16');
    line(ctx, x + 5, y - ry * 0.6, x + 8, y - ry - 1.5 * ash, 0.8, '#231a16');
    shape(ctx, INK ? grey : lin(ctx, 0, y - ry, 0, y, [[0, lit(grey, 0.25)], [1, dim(grey, 0.3)]]), c => blob(c, [[x - rx, y + 0.4], [x - rx * 0.6, y - ry * 0.7], [x - rx * 0.15, y - ry], [x + rx * 0.3, y - ry * 0.85], [x + rx * 0.75, y - ry * 0.4], [x + rx, y + 0.4]]));
    if (!INK) for (let i = 0; i < 6; i++) {
      const on = 0.5 + 0.5 * Math.sin(t * (2 + seeded(i)) + i * 2);
      ctx.globalAlpha = on * ash; ell(ctx, x - rx * 0.6 + i * rx * 0.24, y - ry * (0.2 + 0.5 * seeded(i + 3)), 0.6, 0.4, '#ff8a3a'); ctx.globalAlpha = 1;
    }
  });
  // the deck: a front log side on, with the tops of the logs behind it and two rope lashings
  if (ash < 0.7) inked(ctx, () => {
    ctx.save(); ctx.translate(x, y); ctx.scale(1, sq);
    const top = -RAFT.deck;
    shape(ctx, woodDark, c => { c.moveTo(-L + 1.6, top); c.lineTo(L + 1.2, top - 0.9); c.lineTo(L + 0.6, top + 1.4); c.lineTo(-L + 0.6, top + 1.8); c.closePath(); });
    shape(ctx, INK ? wood : lin(ctx, 0, top + 1.2, 0, 0, [[0, lit(wood, 0.15)], [0.5, wood], [1, dim(wood, 0.35)]]), c => { c.moveTo(-L, top + 1.4); c.lineTo(L, top + 1.2); c.quadraticCurveTo(L + 1.4, -1.2, L, 0); c.lineTo(-L, 0); c.quadraticCurveTo(-L - 1.4, -1.2, -L, top + 1.4); c.closePath(); });
    if (!INK) {
      for (let i = 1; i < 4; i++) line(ctx, -L + 2, top + 0.15 + i * 0.4 - i * 0.05, L - 0.5, top - 0.5 + i * 0.4, 0.12, dim(wood, 0.5));
      for (const bx of [-L * 0.6, L * 0.55]) { line(ctx, bx, top - 0.4, bx + 0.3, 0, 0.9, rope); line(ctx, bx + 1.1, top - 0.5, bx + 1.4, 0, 0.5, rope); }
      for (let k = 0.1; k < 0.95; k += 0.13) { const xx = lerp(-L, L, k); line(ctx, xx - 0.2, top + 2, xx + 0.2, top + 3.3, 0.12, 'rgba(30,18,8,0.5)'); }
      ell(ctx, -L, top + 3.2, 0.9, 1.6, woodEnd); ell(ctx, -L, top + 3.2, 0.4, 0.8, dim(woodEnd, 0.3));
    }
    ctx.restore();
  });
  // the mast with its yard, the sail (his old shirt) and the pennant (his tie)
  if (ash < 0.5) {
    const m = raftMast(p), H = RAFT.mast, sail = clamp(p.sail, 0, 1);
    ctx.save(); ctx.translate(m.base.x, m.base.y); ctx.rotate(m.ang); ctx.globalAlpha = 1 - ash * 2;
    inked(ctx, () => {
      line(ctx, 0, 0, 0, -H, 1.1, woodDark);
      line(ctx, -9, -H + 3, 9, -H + 3, 0.7, woodDark);
      if (sail > 0.02) {
        // the shirt hangs from the yard; what is left of it is the top part
        const sh = RAFT.sail * sail, top = -H + 3.4, bot = top + sh, belly = Math.sin(t * 1.3) * 0.6 + 1.2;
        const cloth = mixHex(night ? '#8fa6c6' : '#bcd4ea', '#3a2a22', clamp(p.char, 0, 1) * 0.5);
        shape(ctx, INK ? cloth : lin(ctx, -8, 0, 8, 0, [[0, lit(cloth, 0.15)], [0.6, cloth], [1, dim(cloth, 0.25)]]), c => {
          c.moveTo(-8.6, top); c.lineTo(8.6, top); c.quadraticCurveTo(9.4 + belly, (top + bot) / 2, 8.2, bot);
          if (sail < 1) for (let i = 0; i <= 6; i++) c.lineTo(8.2 - i * 16.4 / 6, bot - (i % 2 ? 1.4 : 0) * Math.min(1, (1 - sail) * 4));
          else c.lineTo(-8.2, bot);
          c.quadraticCurveTo(-7.8 + belly, (top + bot) / 2, -8.6, top); c.closePath();
        });
        if (!INK) {
          // buttons down the front, a breast pocket with a pen in it, and a patch
          for (let i = 0; i < 5; i++) { const by = top + 3 + i * 5; if (by < bot - 1) ell(ctx, 0.4, by, 0.35, 0.35, '#f4f4f0'); }
          line(ctx, 0.4, top, 0.4, bot, 0.12, dim(cloth, 0.3));
          if (bot > top + 9) { shape(ctx, dim(cloth, 0.08), c => c.rect(2.6, top + 4, 3.6, 3.8)); line(ctx, 2.6, top + 4, 6.2, top + 4, 0.15, dim(cloth, 0.35)); line(ctx, 3.4, top + 2.8, 3.4, top + 5, 0.35, '#2a3f7a'); }
          if (bot > top + 18) shape(ctx, mixHex('#c9a46a', '#231a16', clamp(p.char, 0, 1) * 0.6), c => c.rect(-6.2, top + 14, 3.4, 3));
          // a burning edge where the flames are eating it
          if (sail < 1 && burn > 0.1) { ctx.globalAlpha = 0.85; line(ctx, -8.2, bot - 0.3, 8.2, bot - 0.3, 0.6, '#ff9a3a'); ctx.globalAlpha = 1 - ash * 2; }
        }
      }
      // the tie, flying from the masthead
      const fl = Math.sin(t * 4) * 0.8;
      shape(ctx, charred('#c42a22'), c => { c.moveTo(0, -H - 0.6); c.lineTo(7, -H + 0.2 + fl); c.lineTo(9.5, -H + 1.6 + fl * 1.2); c.lineTo(7.2, -H + 2.2 + fl); c.lineTo(0, -H + 1.2); c.closePath(); });
    });
    // flames eating up the sail from its bottom edge (that is where it catches)
    if (!INK && burn > 0.02 && sail > 0.02) raftFlames(ctx, -7.5, 7.5, -H + 3.4 + RAFT.sail * sail, 4 + 9 * Math.min(1, burn), t, 3.3);
    ctx.restore();
  }
  // flames along the deck, once it has spread down from the sail (burn past 0.3)
  const deck = clamp((burn - 0.3) / 0.7, 0, 1.6);
  if (!INK && deck > 0) {
    const span = L * Math.min(1, 0.3 + deck);
    raftFlames(ctx, x - span, x + span, y - RAFT.deck * sq + 0.6, (4 + 11 * Math.min(1, deck)) * Math.max(0.5, deck), t, 0.7);
  }
  // smoke while it burns, and a wisp now and then while it smoulders
  if (burn > 0.05 && Math.random() < 0.25 * burn) fx('exhale', { x: x + (Math.random() - 0.5) * L, y: y - 14 * Math.min(1, burn) - 6, vx: 2 });
  else if (burn <= 0.05 && p.char > 0.3 && Math.random() < 0.05) fx('smoke', { x: x + (Math.random() - 0.5) * L, y: y - 3 * sq });
}
