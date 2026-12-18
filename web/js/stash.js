/* ----------------------------------------------------------- the stash
 * Where his gear comes from. His office briefcase washed up with him and lies on the sand by the
 * palm; anything big (shovel, bucket, paddle, axe, binoculars, flare gun, blanket, the fishing rod)
 * comes out of it, which is a bit of a squeeze for a shovel, but it is that kind of briefcase. Small
 * things (cigarettes, the phone, the ketchup sachet) come out of his shorts pocket.
 *
 *   { "do": "fetch", "what": "shovel" }      walks to the briefcase, opens it, pulls the shovel out
 *   { "do": "fetch", "what": "cig", "from": "pocket" }   a hand to his pocket and out comes a cigarette
 *   { "do": "stow", "what": "shovel" }       back to the briefcase and in it goes
 *
 * A fetch from the briefcase walks him back to where he was ("back": false leaves him there).
 *
 * Big gear he carries (W.wilson.carry) is drawn in his near fist (drawCarry, from drawHeldProps) until
 * an anim uses it (the pose's "gear"), which then takes over; when that anim ends he is still holding
 * it. A prop (the rod, the book) goes into his hand as a held prop, as "pickup" does.
 */
const STASH_DX = 9;                  // the briefcase, from the palm's base (world units)
const STASH_W = 9.5, STASH_H = 2.7;    // its length and its thickness, lying flat
const RUMMAGE_T = 1.5, POCKET_T = 0.8;
const STASH_GEAR = ['shovel', 'bucket', 'paddle', 'axe', 'binoculars', 'flaregun', 'blanket'];
const POCKET_THINGS = ['cig', 'phone', 'ketchup', 'tape', 'button', 'cutlery'];
// A shaft he carries runs through his fist: which way, from the fist to the heavy end
const CARRY_AXIS = { shovel: [0.93, 0.37], paddle: [0.9, 0.44], axe: [0.55, 0.84] };

function stashPos() { return { x: PALM_BASE.x + STASH_DX, y: GROUND + 0.8 }; }
function stashTop() { return stashPos().y - STASH_H; }

// The steps of a fetch or a stow (director.js builds them when the block starts).
function stashBlocks(s) {
  // "lost": true: gone without a trip to the briefcase (dropped in the sea, confiscated by a god)
  if (s.lost) return [{ do: 'stash', what: s.what, act: 'lose' }];
  const pocket = (s.from || (POCKET_THINGS.includes(s.what) ? 'pocket' : 'case')) === 'pocket';
  const step = { do: 'stash', what: s.what, act: s.do, from: pocket ? 'pocket' : 'case' };
  if (pocket) return [step];
  const c = stashPos(), g = W.wilson, side = Math.sign(g.x - c.x) || -1;
  // a fetch walks him back to where he was, facing the same way ("back": false leaves him at the briefcase)
  const back = s.do === 'fetch' && s.back !== false && Math.abs(g.x - c.x) > 9 ? [{ do: 'walk', to: g.x }, { do: 'face', dir: g.dir > 0 ? 'right' : 'left' }] : [];
  return [{ do: 'rise' }, { do: 'walk', to: c.x + side * 8 }, { do: 'face', at: c.x }, step, ...back];
}
// The moment itself: a rummage in the briefcase, or a hand to his pocket.
function stashStep(s) {
  const g = W.wilson, st = W.stash, pocket = s.from === 'pocket', T = pocket ? POCKET_T : RUMMAGE_T, fetch = s.act === 'fetch';
  const gear = STASH_GEAR.includes(s.what), p = W.props[s.what];
  const give = () => { if (gear) g.carry = s.what; else if (p) { p.state = 'held'; p.water = null; if (s.what === 'rod') { p.cast = null; p.bite = 0; } } };
  const take = () => { if (gear) { if (g.carry === s.what) g.carry = null; } else if (p) p.state = 'hidden'; };
  if (s.act === 'lose') return { update() { take(); return true; } };
  let t = 0, done = false;
  return {
    update(dt) {
      if (t === 0) { g.stashAct = s.act; g.pocketSeated = isSitting(g); setAnim(g, pocket ? 'pocket' : 'rummage'); if (!pocket) st.busy = true; if (!fetch) st.emerge = 1; }
      t += dt; const c = clamp(t / T, 0, 1);
      if (!pocket) {
        st.open = c < 0.15 ? 0 : c < 0.32 ? ease((c - 0.15) / 0.17) : c < 0.8 ? 1 : 1 - ease(clamp((c - 0.8) / 0.15, 0, 1));
        // out of the briefcase as his hand comes up (fetch), or down into it (stow)
        st.emerge = fetch ? clamp((c - 0.45) / 0.33, 0, 1) : 1 - clamp((c - 0.36) / 0.3, 0, 1);
      }
      if (!done && (fetch ? c >= 0.45 : c >= (pocket ? 0.45 : 0.68))) { done = true; fetch ? give() : take(); }
      if (c < 1) return false;
      st.busy = false; st.open = 0; st.emerge = 1; g.stashAct = null;
      return true;
    }
  };
}

// His poses for it: bent over the briefcase, a hand in it and up again; and a hand to his pocket.
Object.assign(ANIMS, {
  rummage: (t, g) => {
    const c = clamp(t / RUMMAGE_T, 0, 1), k = c < 0.3 ? ease(c / 0.3) : c > 0.8 ? 1 - ease((c - 0.8) / 0.2) : 1;
    // how high his hand is over the briefcase: in it (fetch: then up as he pulls the thing out; stow: lowered in)
    const out = g.stashAct === 'stow' ? (c < 0.36 ? 6.5 : c < 0.66 ? lerp(6.5, -0.4, ease((c - 0.36) / 0.3)) : -0.4)
                                      : (c < 0.45 ? -0.4 : lerp(-0.4, 6.5, ease(clamp((c - 0.45) / 0.33, 0, 1))));
    return { lean: 0.95 * k, hip: 10 - 2.6 * k, legL: 0.5 * k, legR: 0.08 * k, kneeL: 0.8 * k, kneeR: 0.5 * k,
      reachR: 'stash', stashUp: out, awayR: c < 0.25 ? 1 - ease(c / 0.25) : c > 0.82 ? ease((c - 0.82) / 0.18) : 0,
      armR: 0.4, armL: 0.35 + 0.3 * k, bendL: 0.3, head: -0.25 * k, mouth: 'flat', eyes: c > 0.4 && c < 0.6 ? 'wide' : 'open' };
  },
  pocket: (t, g) => {
    const c = clamp(t / POCKET_T, 0, 1);
    if (g.pocketSeated) return Object.assign({}, SIT, { reachR: 'pocket', awayR: c < 0.4 ? 1 - ease(c / 0.4) : c < 0.55 ? 0 : ease((c - 0.55) / 0.45), armR: 0.6, bendR: 0.6, armL: 0.35, lean: 0.1, head: -0.2, mouth: 'flat' });
    return { reachR: 'pocket', awayR: c < 0.4 ? 1 - ease(c / 0.4) : c < 0.55 ? 0 : ease((c - 0.55) / 0.45), armR: 0.6, bendR: 0.6,
      armL: 0.12, lean: 0.08, head: -0.2 + 0.15 * clamp((c - 0.55) / 0.45, 0, 1), mouth: 'flat' };
  }
});

// Where his hand goes for those (sheetRig's arm).
function stashReach(r, p, to) {
  const S = WILSON_SCALE;
  if (to === 'grab') return W.wilson.grabAt || r.armR.e;
  if (to === 'bookLow' || to === 'bookHigh') { const B = bookFrame(r); return to === 'bookLow' ? B.low : B.high; }
  if (to === 'stash') { const c = stashPos(); return { x: c.x, y: stashTop() - (p.stashUp || 0) * S }; }
  // the front pocket of his shorts
  return { x: r.hip.x + r.fwd.x * 1.6 * S - r.up.x * 1.4 * S, y: r.hip.y + r.fwd.y * 1.6 * S - r.up.y * 1.4 * S };
}

// The axis of a shaft he carries (rig): through his fist, or straight down into the briefcase.
function carryAxis(g, p, d) {
  const k = g.carry; if (!k || p.gear === k || p.reachR === 'tool') return null;
  const a = CARRY_AXIS[k]; if (!a) return null;
  if (g.anim === 'rummage') return { x: 0, y: 1 };
  return { x: d * a[0], y: a[1] };
}

// The briefcase: battered brown leather, brass catches, a luggage tag from the office. "open" lifts its lid.
function drawStash(ctx, C) {
  const st = W.stash; if (st.hidden) return;
  const { x, y } = stashPos(), w = STASH_W, h = STASH_H, k = st.open || 0, seam = y - h * 0.55;
  const night = W.time === 'night', c = v => night ? mixHex(v, '#040818', 0.4) : v;
  ctx.save();
  ctx.fillStyle = 'rgba(40,25,10,0.28)'; ctx.beginPath(); ctx.ellipse(x + 0.6, y + 0.15, w * 0.6, 0.8, 0, 0, TAU); ctx.fill();
  const L = x - w / 2, R = x + w / 2;
  // open: the inside of the case (its lining) and the lid standing up behind it
  if (k > 0.01) {
    const lift = 3.4 * k, back = 0.9 * k;
    ctx.beginPath(); ctx.moveTo(L + 0.4, seam); ctx.lineTo(R - 0.4, seam); ctx.lineTo(R - 0.9, seam - back); ctx.lineTo(L + 0.9, seam - back); ctx.closePath();
    ctx.fillStyle = c('#3a1416'); ctx.fill();
    ctx.beginPath(); ctx.rect(L + 0.9, seam - back - lift, w - 1.8, lift); ctx.fillStyle = c('#7a2a2c'); ctx.fill();
    ctx.strokeStyle = c('#3b2212'); ctx.lineWidth = 0.7; ctx.stroke();
    ctx.fillStyle = c('#efe8d6'); ctx.fillRect(x - 1.6, seam - back - lift * 0.8, 2.6, lift * 0.55);   // a memo still tucked in the lid
    ctx.strokeStyle = 'rgba(30,20,10,0.5)'; ctx.lineWidth = 0.12; for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x - 1.3, seam - back - lift * (0.8 - i * 0.13)); ctx.lineTo(x + 0.7, seam - back - lift * (0.8 - i * 0.13)); ctx.stroke(); }
  }
  // the body (and the closed lid on it)
  const top = k > 0.01 ? seam : y - h;
  ctx.beginPath(); ctx.moveTo(L + 0.5, top); ctx.lineTo(R - 0.5, top); ctx.quadraticCurveTo(R, top, R, top + 0.5); ctx.lineTo(R, y - 0.4); ctx.quadraticCurveTo(R, y, R - 0.5, y);
  ctx.lineTo(L + 0.5, y); ctx.quadraticCurveTo(L, y, L, y - 0.4); ctx.lineTo(L, top + 0.5); ctx.quadraticCurveTo(L, top, L + 0.5, top); ctx.closePath();
  ctx.fillStyle = lin(ctx, 0, top, 0, y, [[0, c('#8a5a34')], [0.45, c('#6a4124')], [1, c('#3f2614')]]); ctx.fill();
  ctx.strokeStyle = '#1a0e08'; ctx.lineWidth = 0.32; ctx.stroke();
  if (k <= 0.01) { ctx.strokeStyle = 'rgba(25,14,6,0.8)'; ctx.lineWidth = 0.2; ctx.beginPath(); ctx.moveTo(L + 0.2, seam); ctx.lineTo(R - 0.2, seam); ctx.stroke(); }
  // salt stains and scuffs
  ctx.fillStyle = 'rgba(235,225,200,0.22)'; ctx.beginPath(); ctx.ellipse(L + 2.2, y - 0.5, 1.4, 0.35, 0.1, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(R - 1.8, seam + 0.4, 0.9, 0.25, -0.2, 0, TAU); ctx.fill();
  // the brass catches on the seam, and the handle between them
  for (const cx of [L + w * 0.22, R - w * 0.22]) { ctx.fillStyle = c('#d9b048'); ctx.fillRect(cx - 0.45, seam - (k > 0.01 ? 0 : 0.35), 0.9, 0.7); ctx.strokeStyle = '#1a0e08'; ctx.lineWidth = 0.15; ctx.strokeRect(cx - 0.45, seam - (k > 0.01 ? 0 : 0.35), 0.9, 0.7); }
  ctx.strokeStyle = '#1a0e08'; ctx.lineWidth = 0.75; ctx.beginPath(); ctx.moveTo(x - 1.2, seam + 0.15); ctx.quadraticCurveTo(x, seam - 0.9, x + 1.2, seam + 0.15); ctx.stroke();
  ctx.strokeStyle = c('#5a361d'); ctx.lineWidth = 0.42; ctx.stroke();
  // the luggage tag on its string
  ctx.strokeStyle = c('#d8cfb8'); ctx.lineWidth = 0.12; ctx.beginPath(); ctx.moveTo(x + 0.9, seam - 0.1); ctx.lineTo(x + 1.6, seam + 0.9); ctx.stroke();
  ctx.save(); ctx.translate(x + 1.6, seam + 0.9); ctx.rotate(0.35); ctx.fillStyle = c('#efe6cc'); ctx.fillRect(-0.1, 0, 1.3, 0.8); ctx.strokeStyle = '#1a0e08'; ctx.lineWidth = 0.1; ctx.strokeRect(-0.1, 0, 1.3, 0.8); ctx.restore();
  ctx.restore();
}

// Big gear in his near fist (from drawHeldProps, so his fingers close over it). Coming out of the
// briefcase (or going back in), the part still inside it is hidden.
function drawCarry(ctx, r) {
  const g = W.wilson, k = g.carry, p = g.pose;
  if (!k || !r.parts || (p && p.gear === k)) return;
  if (k === 'flaregun') return;   // drawn after his hand (drawCarryAfter): it sticks out of his fist
  const S = WILSON_SCALE, d = r.d || 1, h = r.armR.e, a = r.carryAxis || { x: d * 0.9, y: 0.44 };
  const at = (u) => ({ x: h.x + a.x * u * S, y: h.y + a.y * u * S });
  ctx.save();
  if (W.stash.busy) {
    const c = stashPos(), v = view;
    ctx.beginPath(); ctx.rect(v.left - 50, v.top - 50, v.vw + 100, v.vh + 100);
    ctx.rect(c.x - STASH_W / 2 + 0.6, stashTop() + 0.3, STASH_W - 1.2, 60); ctx.clip('evenodd');
  }
  if (k === 'shovel') drawShovel(ctx, { ground: 1e4, tool: { ux: -a.x, uy: -a.y, top: at(-4.6), socket: at(5.9), load: 0 } });
  else if (k === 'paddle') drawPaddle(ctx, { tool: { ux: -a.x, uy: -a.y, top: at(-6.8), socket: at(4.7), tip: at(4.7 + PADDLE_BLADE) } }, !wilsonWet());
  else if (k === 'axe') drawCarriedAxe(ctx, at(-1.4), at(5.6), a, d);
  else if (k === 'bucket') { const F = { hand: { P: { x: h.x - d * 0.6 * S, y: h.y + 2.4 * S } } }; drawBucket(ctx, F, F, d); }
  else if (k === 'binoculars') drawCarriedBinoculars(ctx, h, d);
  else if (k === 'blanket') drawCarriedBlanket(ctx, h, d);
  else if (k === 'net') drawNetAt(ctx, h, a, 0);
  ctx.restore();
}
function drawCarryAfter(ctx, A) {
  const g = W.wilson; if (g.carry === 'flaregun' && g.pose.gear !== 'flaregun') drawFlareGun(ctx, A);
}
function drawCarriedAxe(ctx, tail, end, u, d) {
  const S = WILSON_SCALE;
  woodStroke(ctx, tail, end, 0.6);
  // the head across the end of the haft, its edge forward
  const w = { x: -u.y * d, y: u.x * d };
  ctx.save(); ctx.transform(u.x * S, u.y * S, w.x * S, w.y * S, end.x, end.y);
  ctx.beginPath(); ctx.moveTo(-0.9, -1.1); ctx.lineTo(0.9, -1.1); ctx.lineTo(0.9, 0); ctx.lineTo(1.7, 2.8); ctx.quadraticCurveTo(0, 3.3, -1.7, 2.8); ctx.lineTo(-0.9, 0); ctx.closePath();
  ctx.fillStyle = lin(ctx, 0, -1, 0, 3, [[0, nc('#4a5056')], [0.6, nc('#9aa4ab')], [1, nc('#e6ebee')]]); ctx.fill();
  ctx.strokeStyle = '#1a0e08'; ctx.lineWidth = 0.3 / S; ctx.stroke();
  ctx.restore();
}
function drawCarriedBinoculars(ctx, h, d) {
  const S = WILSON_SCALE, sw = Math.sin(W.t * 3) * 0.3;
  ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = 0.25; ctx.beginPath(); ctx.moveTo(h.x - 0.3, h.y); ctx.lineTo(h.x + sw - 0.5, h.y + 1.6 * S); ctx.moveTo(h.x + 0.3, h.y); ctx.lineTo(h.x + sw + 0.5, h.y + 1.6 * S); ctx.stroke();
  for (const dx of [-0.6, 0.6]) {
    const x = h.x + sw + dx * S, y = h.y + 1.5 * S;
    ctx.beginPath(); ctx.rect(x - 0.55 * S, y, 1.1 * S, 2.3 * S);
    ctx.fillStyle = lin(ctx, x - 0.55 * S, 0, x + 0.55 * S, 0, [[0, '#4a4f57'], [0.4, '#2b2f35'], [1, '#121418']]); ctx.fill();
    ctx.strokeStyle = '#08090b'; ctx.lineWidth = 0.28; ctx.stroke();
    ctx.fillStyle = '#5d86a8'; ctx.beginPath(); ctx.ellipse(x, y + 2.3 * S, 0.5 * S, 0.22 * S, 0, 0, TAU); ctx.fill();
  }
}
function drawCarriedBlanket(ctx, h, d) {
  const S = WILSON_SCALE, x = h.x + d * 0.3 * S - 2 * S, y = h.y + 0.5 * S, w = 4 * S, hh = 2.2 * S;
  ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, hh, 0.5 * S); ctx.fillStyle = nc('#b8322a'); ctx.fill(); ctx.clip();
  ctx.globalAlpha = 0.5;
  for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? nc('#1f3e6e') : nc('#2d5a2a'); ctx.fillRect(x + (i + 0.5) * w / 5 - 0.5, y, 1, hh); }
  for (let i = 0; i < 3; i++) { ctx.fillStyle = i % 2 ? nc('#1f3e6e') : nc('#e8c04a'); ctx.fillRect(x, y + (i + 0.5) * hh / 3 - 0.3, w, 0.6); }
  ctx.globalAlpha = 1; ctx.restore();
  ctx.beginPath(); ctx.roundRect(x, y, w, hh, 0.5 * S); ctx.strokeStyle = '#1a0e08'; ctx.lineWidth = 0.32; ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 0.2; ctx.beginPath(); ctx.moveTo(x + 0.3, y + hh * 0.5); ctx.lineTo(x + w - 0.3, y + hh * 0.5); ctx.stroke();   // the fold
}

/* ------------------------------------------------------ reach and grab
 * A "pickup" of something lying where he can see it: he walks over if it is out of reach, bends (or,
 * sitting, leans) and his hand goes to it; it is his at the bottom of the reach. Something just out of
 * reach of a sitting Wilson is snatched: it slides the last bit to his hand. "snap": true keeps the
 * old instant pickup (for gags that want it).
 */
const GRAB_T = 0.6, GRAB_STAND = 6;   // seconds for the reach; how far from it he stands (world units)
function grabBlocks(s) {
  const g = W.wilson, p = W.props[s.what];
  const seated = isSitting(g);
  const out = [];
  if (!seated) {
    const dx = p.x - g.x, side = Math.sign(dx) || g.dir || 1;
    if (Math.abs(dx) > GRAB_STAND + 3 && onLand(p.x, GROUND)) out.push({ do: 'walk', to: onSand(p.x - side * GRAB_STAND) });
    if (Math.abs(dx) > 1.5) out.push({ do: 'face', at: p.x });
  }
  out.push({ do: 'grab', what: s.what, seated });
  return out;
}
// Should this pickup be a reach? Only for a prop lying in view, while he is up and about or sitting.
function wantsGrab(s) {
  const g = W.wilson, p = W.props[s.what];
  if (s.snap || !p || p.state !== 'rest' || g.ride || wilsonWet() || !g.rig) return false;
  if (['pounce', 'swim', 'sleep'].includes(g.anim)) return false;
  if (p.x < view.left - 2 || p.x > view.right + 2) return false;
  const h = g.rig.armR.e; if (Math.hypot(p.x - h.x, p.y - h.y) <= 3) return false;   // already in his hand's way
  return Math.abs(p.x - g.x) < 60;
}
function grabStep(s) {
  const g = W.wilson, p = W.props[s.what];
  let t = 0, done = false, from = null;
  return {
    update(dt) {
      if (t === 0) { g.grabSeated = s.seated; g.grabAt = { x: p.x, y: p.y }; setAnim(g, 'grab'); }
      t += dt; const c = clamp(t / GRAB_T, 0, 1);
      if (!done) {
        g.grabAt = { x: p.x, y: p.y };
        // the last stretch: if his hand can't get there, it slides over to his fingers
        if (c > 0.3 && g.rig) {
          const h = g.rig.armR.e; if (!from) from = { x: p.x, y: p.y };
          if (Math.hypot(from.x - h.x, from.y - h.y) > 3) { const k = ease(clamp((c - 0.3) / 0.2, 0, 1)); p.x = lerp(from.x, h.x, k); p.y = lerp(from.y, h.y, k); }
        }
        if (c >= 0.5) { done = true; p.state = 'held'; p.water = null; }
      }
      return c >= 1;
    }
  };
}
Object.assign(ANIMS, {
  grab: (t, g) => {
    const c = clamp(t / GRAB_T, 0, 1), w = c < 0.5 ? ease(c / 0.5) : 1 - ease((c - 0.5) / 0.5);
    const at = g.grabAt || { x: g.x, y: g.y }, low = clamp((at.y - (g.y - 16)) / 14, 0, 1);
    if (g.grabSeated) return Object.assign({}, SIT, { lean: 0.15 + 0.45 * w * low, armL: 0.5, armR: 0.8, reachR: 'grab', awayR: 1 - w, head: -0.2 * w, mouth: 'flat' });
    const k = w * low;
    return { lean: 0.95 * k, hip: 10 - 2.8 * k, legL: 0.55 * k, legR: 0.08 * k, kneeL: 0.85 * k, kneeR: 0.55 * k,
      reachR: 'grab', awayR: 1 - w, armR: 0.3, armL: 0.3 + 0.3 * k, bendL: 0.3, head: -0.3 * k, mouth: 'flat' };
  }
});

/* ------------------------------------------------------ the open book
 * Reading, he holds the book open in both hands in front of his chest, its pages turned up towards
 * his face: the near hand on the bottom edge, the far hand behind the top edge. Every few seconds a
 * page turns over.
 */
const BOOK_HALF = 3.1, PAGE_TURN_EVERY = 4.2, PAGE_TURN_T = 0.7;
function bookFrame(r) {
  const S = WILSON_SCALE, d = r.d || 1;
  const c = { x: r.sh.x + d * 4.9 * S, y: r.sh.y + 1.3 * S };
  const e = r.eye || r.head, ux0 = e.x - c.x, uy0 = e.y - c.y, ul = Math.hypot(ux0, uy0) || 1;
  const u = { x: ux0 / ul, y: uy0 / ul };                 // the way the pages face: at his eyes
  const v = { x: -u.y, y: u.x };                         // across the open book
  const w = BOOK_HALF * PROP_SCALE, a = { x: c.x + v.x * w, y: c.y + v.y * w }, b = { x: c.x - v.x * w, y: c.y - v.y * w };
  return { c, u, v, low: a.y > b.y ? a : b, high: a.y > b.y ? b : a };   // near hand on the lower edge, far hand on the upper
}
function drawOpenBook(ctx, r) {
  const B = bookFrame(r), k = PROP_SCALE, night = W.time === 'night', g = W.wilson;
  const cover = night ? '#244a72' : '#2f6fae', page = night ? '#bdb8a8' : '#fbf6e6', edge = night ? '#8f897a' : '#d9cfb4';
  ctx.save(); ctx.translate(B.c.x, B.c.y); ctx.rotate(Math.atan2(B.v.y, B.v.x)); ctx.scale(k, k);
  // local x across the book (+x down towards his near hand), local -y towards his face
  const H = BOOK_HALF, dip = 0.55;
  const ink = (fill, path, lw = 0.22) => { ctx.beginPath(); path(); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = '#1a0e08'; ctx.lineWidth = lw; ctx.stroke(); };
  // the covers, a little bigger than the pages, opened in a shallow V at the spine
  ink(cover, () => { ctx.moveTo(-H - 0.25, -0.35); ctx.lineTo(0, dip + 0.35); ctx.lineTo(H + 0.25, -0.35); ctx.lineTo(H + 0.25, 0.25); ctx.lineTo(0, dip + 0.95); ctx.lineTo(-H - 0.25, 0.25); ctx.closePath(); });
  // the block of pages: their edges show as thin lines along the bottom
  ink(edge, () => { ctx.moveTo(-H, -0.5); ctx.lineTo(0, dip); ctx.lineTo(H, -0.5); ctx.lineTo(H, -0.05); ctx.lineTo(0, dip + 0.45); ctx.lineTo(-H, -0.05); ctx.closePath(); }, 0.15);
  ctx.strokeStyle = 'rgba(120,105,80,0.6)'; ctx.lineWidth = 0.06;
  for (const y of [0.1, 0.22, 0.34]) { ctx.beginPath(); ctx.moveTo(-H + 0.1, -0.5 + y); ctx.lineTo(0, dip + y); ctx.lineTo(H - 0.1, -0.5 + y); ctx.stroke(); }
  // the two open pages, curving up from the spine, with lines of print
  const half = s => ink(page, () => { ctx.moveTo(0, dip); ctx.quadraticCurveTo(s * H * 0.35, -1.9, s * H, -1.55); ctx.lineTo(s * H, -0.5); ctx.quadraticCurveTo(s * H * 0.4, -0.75, 0, dip); ctx.closePath(); }, 0.18);
  half(-1); half(1);
  ctx.strokeStyle = night ? 'rgba(60,60,60,0.45)' : 'rgba(70,70,80,0.5)'; ctx.lineWidth = 0.09;
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const t0 = 0.3 + i * 0.16; ctx.beginPath(); ctx.moveTo(s * H * t0, -0.9 - 0.55 * t0 + i * 0.02); ctx.lineTo(s * H * (t0 + 0.12), -0.95 - 0.55 * (t0 + 0.12) + i * 0.02); ctx.stroke(); }
  // a page turning over, from the bottom half to the top, every PAGE_TURN_EVERY seconds
  const pt = (g.anim === 'read' ? g.at : 0) % PAGE_TURN_EVERY;
  if (g.anim === 'read' && pt < PAGE_TURN_T) {
    const a = ease(pt / PAGE_TURN_T) * Math.PI, x = Math.cos(a) * H, lift = Math.sin(a) * 1.8;
    ink(page, () => { ctx.moveTo(0, dip); ctx.quadraticCurveTo(x * 0.4, -1.2 - lift, x, -1.55 - lift * 0.8); ctx.lineTo(x, -0.6 - lift * 0.5); ctx.quadraticCurveTo(x * 0.4, -0.6 - lift * 0.5, 0, dip); ctx.closePath(); }, 0.16);
  }
  ctx.restore();
}
