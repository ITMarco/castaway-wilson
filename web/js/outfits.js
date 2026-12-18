'use strict';
/* Castaway Wilson - a quick change behind the palm.
   Wilson ducks behind the trunk, arms, legs and bits of clothing fly out on either side, and he
   steps out dressed for whatever the scene needs. An outfit is plain data: a name from OUTFITS,
   or an object with the same fields, so an episode can bring its own:
     coat      the colour his shirt (and sleeves) turns, shading kept
     stripes   a colour for reflective bands round the coat (or none)
     hat       a headwear kind: hair, headband, coconut, sunhat, captain, firehelmet, headmirror,
               chefhat, cap, bandage (keeps his own hat when left out)
     hatColor  for the cap
     tie       false takes the tie off
     extra     'stethoscope', 'badge' or 'apron': something worn over the coat
     long      true: the coat hangs down past his shorts to the knees (a doctor's white coat)
   The 'change' block (director.js) runs the change; W.outfit is cleared with the scene. */

const OUTFITS = {
  firefighter: { coat: '#3b3a36', stripes: '#e8e23a', hat: 'firehelmet', tie: false },
  doctor: { coat: '#f4f6f8', hat: 'headmirror', extra: 'stethoscope', long: true },
  chef: { coat: '#f7f5ef', hat: 'chefhat', tie: false, extra: 'apron' },
  lifeguard: { coat: '#d8322a', hat: 'cap', hatColor: '#d8322a', tie: false },
  police: { coat: '#24345e', hat: 'cap', hatColor: '#1c2440', extra: 'badge' },
  sailor: { coat: '#f4f4f0', stripes: '#2a3f7a', hat: 'captain' }
};
function outfitOf() { const o = W.outfit; return !o ? null : typeof o === 'string' ? OUTFITS[o] || null : o; }

/* ------------------------------------------------------------ recoloured clothes */
// The shirt in the art is a pale grey-blue: those pixels (bluer than red, not dark outline) take
// the coat colour, keeping their light and shade. Made once per part and colour.
const OUTFIT_IMGS = new WeakMap();
function outfitImg(src, o) {
  if (!o || !o.coat) return src;
  const key = o.coat + '|' + (o.stripes || '');
  let m = OUTFIT_IMGS.get(src); if (!m) OUTFIT_IMGS.set(src, m = new Map());
  if (m.has(key)) return m.get(key);
  const w = src.width || src.naturalWidth, h = src.height || src.naturalHeight;
  if (!w || !h) return src;
  const c = mkCanvas(w, h), x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(src, 0, 0);
  const img = x.getImageData(0, 0, w, h), d = img.data;
  const hex = s => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
  const coat = hex(o.coat), band = o.stripes ? hex(o.stripes) : null;
  // find the shirt first (for the bands)
  const shirt = new Uint8Array(w * h); let y0 = h, y1 = 0;
  for (let i = 0; i < w * h; i++) {
    const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2], a = d[i * 4 + 3];
    const lum = (r + g + b) / 3;
    if (a > 20 && b >= r + 6 && lum > 55) { shirt[i] = 1; const y = (i / w) | 0; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  for (let i = 0; i < w * h; i++) {
    if (!shirt[i]) continue;
    const y = (i / w) | 0, f = (y - y0) / Math.max(1, y1 - y0);
    const lum = (d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]) / 3, k = clamp(lum / 175, 0.35, 1.25);
    const col = band && ((f > 0.58 && f < 0.66) || (f > 0.8 && f < 0.88)) ? band : coat;
    for (let ch = 0; ch < 3; ch++) d[i * 4 + ch] = clamp(col[ch] * k, 0, 255);
  }
  x.putImageData(img, 0, 0);
  m.set(key, c);
  return c;
}

/* ------------------------------------------------------------ outfit headwear */
// Drawn in head-sprite pixels (see headwear in wilson.js): the face is at -x, the scalp at s.
function outfitHeadwear(ctx, kind, s) {
  const outline = (fill, w = 2) => { ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = '#140c08'; ctx.lineWidth = w; ctx.stroke(); };
  const cx = s.cx, cy = s.cy;
  if (kind === 'firehelmet') {
    // a red fire helmet: a long brim sweeping out at the back, a comb on top, a gold shield in front
    ctx.beginPath(); ctx.moveTo(cx - 76, cy + 2); ctx.quadraticCurveTo(cx + 20, cy + 14, cx + 118, cy + 22); ctx.quadraticCurveTo(cx + 96, cy + 4, cx + 60, cy - 2); ctx.closePath(); outline('#a81e16');
    ctx.beginPath(); ctx.ellipse(cx, cy - 4, 72, 52, 0, Math.PI, TAU); ctx.closePath(); outline('#d02a1e');
    ell(ctx, cx - 20, cy - 34, 24, 9, 'rgba(255,255,255,0.35)', -0.25);
    ctx.beginPath(); ctx.moveTo(cx - 40, cy - 44); ctx.quadraticCurveTo(cx, cy - 66, cx + 44, cy - 42); ctx.lineWidth = 9; ctx.strokeStyle = '#140c08'; ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = '#b8231a'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 92, cy - 38); ctx.lineTo(cx - 62, cy - 40); ctx.lineTo(cx - 58, cy - 12); ctx.quadraticCurveTo(cx - 74, cy + 2, cx - 90, cy - 10); ctx.closePath(); outline('#e8c040', 1.8);
    ell(ctx, cx - 75, cy - 24, 7, 7, '#b8231a');
  } else if (kind === 'headmirror') {
    // a doctor's head mirror on a white band
    const f = { x: s.cx - s.rx - 1, y: s.cy - 2 }, bk = { x: s.cx + s.rx + 1, y: s.cy - 6 };
    ctx.beginPath(); ctx.moveTo(f.x, f.y - 5); ctx.quadraticCurveTo(s.cx, s.cy - 20, bk.x, bk.y - 5);
    ctx.lineTo(bk.x, bk.y + 4); ctx.quadraticCurveTo(s.cx, s.cy - 11, f.x, f.y + 4); ctx.closePath(); outline('#eef0f0', 1.6);
    ctx.beginPath(); ctx.arc(f.x - 6, f.y - 18, 22, 0, TAU); outline('#c9d2d8', 2.2);
    ctx.beginPath(); ctx.arc(f.x - 6, f.y - 18, 15, 0, TAU); ctx.fillStyle = '#eef6fb'; ctx.fill();
    ell(ctx, f.x - 6, f.y - 18, 4, 4, '#2a2e33'); ell(ctx, f.x - 13, f.y - 25, 6, 3, 'rgba(255,255,255,0.9)', -0.6);
  } else if (kind === 'chefhat') {
    // a tall white toque, puffed at the top
    ctx.beginPath(); ctx.moveTo(cx - 62, cy + 2); ctx.lineTo(cx - 56, cy - 56); ctx.lineTo(cx + 56, cy - 58); ctx.lineTo(cx + 62, cy + 2); ctx.closePath(); outline('#fbfaf6');
    for (const [dx, dy, r] of [[-44, -74, 30], [0, -92, 38], [44, -74, 30]]) { ctx.beginPath(); ctx.arc(cx + dx, cy + dy, r, 0, TAU); outline('#fbfaf6'); }
    ctx.beginPath(); ctx.moveTo(cx - 58, cy - 54); ctx.lineTo(cx + 58, cy - 56); ctx.lineWidth = 2; ctx.strokeStyle = '#140c08'; ctx.stroke();
    ctx.fillStyle = 'rgba(150,150,140,0.25)'; ctx.fillRect(cx + 20, cy - 52, 36, 52);
  } else if (kind === 'cap') {
    // a baseball-style cap, peak to the front
    const col = (outfitOf() && outfitOf().hatColor) || '#2a4a8a';
    ctx.beginPath(); ctx.moveTo(cx - 64, cy - 2); ctx.quadraticCurveTo(cx - 118, cy, cx - 124, cy + 12); ctx.quadraticCurveTo(cx - 90, cy + 16, cx - 56, cy + 8); ctx.closePath(); outline(mixHex(col, '#000000', 0.3));
    ctx.beginPath(); ctx.ellipse(cx, cy, 68, 50, 0, Math.PI, TAU); ctx.closePath(); outline(col);
    ell(ctx, cx - 18, cy - 32, 22, 8, 'rgba(255,255,255,0.3)', -0.25);
    ell(ctx, cx, cy - 50, 6, 4, mixHex(col, '#000000', 0.3));
  } else if (kind === 'crown') {
    crownHat(ctx, s);   // King's Day (kingsday.js)
  } else if (kind === 'huntercap') {
    hunterCap(ctx, s);
  } else if (kind === 'bandage') {
    // a head bandage after a knock: wound round the forehead, knotted at the back, a plaster on top
    const f = { x: s.cx - s.rx - 2, y: s.cy - 2 }, bk = { x: s.cx + s.rx + 2, y: s.cy - 4 };
    ctx.beginPath(); ctx.moveTo(f.x, f.y - 9); ctx.quadraticCurveTo(s.cx, s.cy - 30, bk.x, bk.y - 9);
    ctx.lineTo(bk.x, bk.y + 7); ctx.quadraticCurveTo(s.cx, s.cy - 12, f.x, f.y + 7); ctx.closePath(); outline('#f6f3ea');
    ctx.strokeStyle = 'rgba(150,140,120,0.6)'; ctx.lineWidth = 1.4;
    for (let i = 0; i < 5; i++) { const x = f.x + 14 + i * 24; ctx.beginPath(); ctx.moveTo(x - 6, s.cy - 20 - (i === 2 ? 3 : 0)); ctx.lineTo(x + 6, s.cy - 4); ctx.stroke(); }
    for (let j = 0; j < 2; j++) {
      ctx.beginPath(); ctx.moveTo(bk.x - 2, bk.y - 2);
      ctx.quadraticCurveTo(bk.x + 10, bk.y - 4 + j * 10, bk.x + 18, bk.y - 10 + j * 22);
      ctx.lineTo(bk.x + 12, bk.y - 6 + j * 22); ctx.quadraticCurveTo(bk.x + 6, bk.y + j * 8, bk.x - 2, bk.y + 6); ctx.closePath(); outline('#efeadc', 1.6);
    }
    // a pink sticking plaster, crossed, on the bump
    ctx.save(); ctx.translate(s.cx + 6, s.cy - s.ry - 2);
    for (const r of [0.6, -0.6]) { ctx.save(); ctx.rotate(r); ctx.beginPath(); ctx.rect(-26, -7, 52, 14); outline('#f0b89a', 1.6); ctx.fillStyle = 'rgba(200,120,90,0.5)'; ctx.fillRect(-7, -4, 14, 8); ctx.restore(); }
    ctx.restore();
  } else return false;
  return true;
}

/* ------------------------------------------------------------ a long coat */
// The skirt of a long coat (outfit.long): from the waist down over his shorts to the knees, flaring
// a little, split up the front, following whichever leg is forward and whichever is back.
function drawCoatTails(ctx, r) {
  const o = outfitOf(); if (!o || !o.long || !r.legL || !r.legR) return;
  const S = r.S, H = r.hip, d = r.d || 1;
  // his own frame from hip to shoulder (the art's rig keeps other units in r.up and r.fwd)
  const ul = Math.hypot(r.sh.x - H.x, r.sh.y - H.y) || 1, up = { x: (r.sh.x - H.x) / ul, y: (r.sh.y - H.y) / ul }, fwd = { x: -up.y * d, y: up.x * d };
  const p = (b, u, f) => ({ x: b.x + (up.x * u + fwd.x * f) * S, y: b.y + (up.y * u + fwd.y * f) * S });
  const knee = l => ({ x: lerp(l.o.x, l.e.x, 0.6), y: lerp(l.o.y, l.e.y, 0.6) });
  const ahead = l => (l.e.x - H.x) * fwd.x + (l.e.y - H.y) * fwd.y;
  const [front, back] = ahead(r.legL) > ahead(r.legR) ? [r.legL, r.legR] : [r.legR, r.legL];
  const kf = knee(front), kb = knee(back);
  const h = (b, f) => ({ x: b.x + d * f * S, y: b.y });   // hems hang straight down
  const wb = p(H, 2.4, -2.4), wf = p(H, 2.6, 2.3), hf = h(kf, 1.5);
  // the back tail hangs from his seat: when he bends over it drops past the back of his knees
  const hb = { x: Math.min(d * kb.x, d * wb.x) * d - d * 1.6 * S, y: Math.max(kb.y, wb.y + 5 * S) };
  const mid = { x: (hf.x + hb.x) / 2, y: Math.max(hf.y, hb.y) + 0.6 * S };
  const col = nc(o.coat), shade = mixHex(col, '#8a96a6', 0.35);
  ctx.save(); ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(wb.x, wb.y); ctx.lineTo(wf.x, wf.y);
  ctx.quadraticCurveTo(lerp(wf.x, hf.x, 0.5) + fwd.x * 0.6 * S, lerp(wf.y, hf.y, 0.5), hf.x, hf.y);
  ctx.quadraticCurveTo(mid.x, mid.y, hb.x, hb.y);
  ctx.quadraticCurveTo(lerp(wb.x, hb.x, 0.5) - fwd.x * 0.8 * S, lerp(wb.y, hb.y, 0.5), wb.x, wb.y); ctx.closePath();
  ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = '#140c08'; ctx.lineWidth = 0.28 * S; ctx.stroke();
  // shade down the back, the front opening, a pocket
  ctx.save(); ctx.clip();
  ctx.fillStyle = shade; ctx.globalAlpha = 0.45; ctx.beginPath(); ctx.moveTo(wb.x, wb.y); ctx.lineTo(hb.x, hb.y); ctx.lineTo(lerp(hb.x, hf.x, 0.35), lerp(hb.y, hf.y, 0.35) + 0.6 * S); ctx.lineTo(lerp(wb.x, wf.x, 0.3), lerp(wb.y, wf.y, 0.3)); ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 1; ctx.restore();
  const of = p(H, 2.8, 1.5), oh = h(kf, 0.7);
  line(ctx, of.x, of.y, oh.x, oh.y, 0.2 * S, '#140c08');
  const pk = p(H, 0.4, 0.2), pk2 = p(H, 0.4, 1.6);
  line(ctx, pk.x, pk.y, pk2.x, pk2.y, 0.18 * S, mixHex(col, '#5a6474', 0.6));
  ctx.restore();
}

/* ------------------------------------------------------------ worn over the coat */
function drawOutfitExtra(ctx, r) {
  const o = outfitOf(); if (!o || !o.extra) return;
  const k = r.parts.tie, S = r.S, d = r.d, up = r.up;
  const at = (a, b) => ({ x: k.x + d * a * S - up.x * b * S, y: k.y - up.y * b * S });
  ctx.save(); ctx.lineCap = 'round';
  if (o.extra === 'stethoscope') {
    const L = at(-1.2, 0), R = at(1.6, 0.3), lo = at(0.6, 3.6), end = at(1.1, 5.4);
    ctx.beginPath(); ctx.moveTo(L.x, L.y); ctx.quadraticCurveTo(lo.x - d * 1.5 * S, lo.y, lo.x, lo.y); ctx.quadraticCurveTo(lo.x + d * 1.2 * S, lo.y - 0.5 * S, R.x, R.y);
    ctx.strokeStyle = '#140c08'; ctx.lineWidth = 0.55 * S; ctx.stroke(); ctx.strokeStyle = nc('#3a3e44'); ctx.lineWidth = 0.32 * S; ctx.stroke();
    line(ctx, lo.x, lo.y, end.x, end.y, 0.3 * S, nc('#3a3e44'));
    ell(ctx, end.x, end.y, 0.75 * S, 0.75 * S, '#140c08'); ell(ctx, end.x, end.y, 0.55 * S, 0.55 * S, nc('#c9d2d8'));
  } else if (o.extra === 'badge') {
    const b = at(1.8, 1.8); star(ctx, b.x, b.y, 0.9 * S, nc('#e8c040'));
  } else if (o.extra === 'vest') {
    hunterVest(ctx, r, at);
  } else if (o.extra === 'apron') {
    const a = at(-1.6, 2.2), b = at(1.8, 2.2), c = at(2.2, 7.6), e = at(-2.0, 7.6);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(e.x, e.y); ctx.closePath();
    ctx.fillStyle = nc('#ffffff'); ctx.fill(); ctx.strokeStyle = '#140c08'; ctx.lineWidth = 0.25 * S; ctx.stroke();
  }
  ctx.restore();
}

/* ------------------------------------------------------------ the quick change */
// While he changes (W.change: { t, T, next, side, bits }), Wilson is not drawn: an arm, a leg, a
// shirt, a sock pokes out from behind the trunk on one side or the other, swings and goes back,
// and now and then a piece of clothing is flung up into the air.
const CHANGE_BITS = ['arm', 'leg', 'arm', 'shirt', 'arm', 'leg', 'sock'];
function startChange(T) {
  W.change = { t: 0, T, next: 0.15, side: rnd() < 0.5 ? -1 : 1, bits: [], flung: [], n: 0 };
}
function updateChange(dt) {
  const c = W.change; if (!c) return;
  c.t += dt; c.next -= dt;
  if (!c.done && c.next <= 0 && c.t < c.T - 0.4) {
    c.n++; c.side = rnd() < 0.75 ? -c.side : c.side; c.next = 0.16 + rnd() * 0.14;
    const kind = CHANGE_BITS[(c.n * 5 + ((rnd() * 3) | 0)) % CHANGE_BITS.length];
    c.bits.push({ kind, side: c.side, t: 0, life: 0.45 + rnd() * 0.2, h: 0.1 + rnd() * 0.8, swing: 0.6 + rnd() * 0.6 });
    if (rnd() < 0.3) c.bits.push({ kind: CHANGE_BITS[(c.n * 3) % CHANGE_BITS.length], side: -c.side, t: 0, life: 0.4 + rnd() * 0.2, h: 0.1 + rnd() * 0.8, swing: 0.6 + rnd() * 0.6 });
    W.palm.amt = Math.max(W.palm.amt || 0, 0.45);
    if (rnd() < 0.35) {
      const e = trunkEdges(), s = stumpTop();
      c.flung.push({ kind: rnd() < 0.5 ? 'shirt' : 'sock', x: s.x + (c.side < 0 ? e.l : e.r), y: s.y - 14 - rnd() * 6, vx: c.side * (10 + rnd() * 14), vy: -40 - rnd() * 20, rot: 0, vr: (rnd() - 0.5) * 12, t: 0 });
    }
  }
  for (const b of c.bits) b.t += dt;
  c.bits = c.bits.filter(b => b.t < b.life);
  for (const f of c.flung) {
    f.t += dt; if (f.y >= GROUND - 0.8) { f.y = GROUND - 0.8; f.vx = f.vy = f.vr = 0; continue; }
    f.vy += G * 0.45 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.rot += f.vr * dt;
  }
  c.flung = c.flung.filter(f => f.t < 3.2);
  if (c.done && !c.flung.length) W.change = null;
}
// The old shirt colour (his own, or the outfit he is taking off).
function oldCoat() { const o = W.changeFrom ? (typeof W.changeFrom === 'string' ? OUTFITS[W.changeFrom] : W.changeFrom) : null; return o && o.coat ? o.coat : '#a9b8c6'; }
function drawCloth(ctx, kind, col) {
  if (kind === 'shirt') shape(ctx, col, c => { c.moveTo(-3, -2.5); c.lineTo(-1, -3); c.lineTo(0, -2); c.lineTo(1, -3); c.lineTo(3, -2.5); c.lineTo(4.6, 0); c.lineTo(3, 0.6); c.lineTo(2.6, 3); c.lineTo(-2.6, 3); c.lineTo(-3, 0.6); c.lineTo(-4.6, 0); c.closePath(); });
  else shape(ctx, nc('#e8e2d0'), c => { c.moveTo(-0.8, -2.6); c.lineTo(0.8, -2.6); c.lineTo(0.9, 0.8); c.lineTo(2.8, 1.2); c.lineTo(2.8, 2.6); c.lineTo(-0.9, 2.6); c.closePath(); });
}
// Drawn just before the palm, so the trunk hides where each bit comes from.
function drawChange(ctx) {
  const c = W.change; if (!c) return;
  const e = trunkEdges(), s = stumpTop(), skin = nc('#e0a070'), shirt = nc(oldCoat()), shorts = nc('#cdb58a');
  inked(ctx, () => {
    for (const b of c.bits) {
      if (c.done) break;
      const u = b.t / b.life, out = Math.sin(Math.PI * clamp(u, 0, 1)), side = b.side;
      const x0 = s.x + (side < 0 ? e.l : e.r) - side * 1.5, y0 = s.y - 6 - b.h * 14;
      const L = 13 * out, sx = side;
      // drawn out sideways from behind the trunk, waving up and down as it goes
      ctx.save(); ctx.translate(x0, y0); ctx.rotate(-side * 0.25 + 0.45 * b.swing * Math.sin(u * 9));
      if (b.kind === 'arm') {
        line(ctx, 0, 0, sx * L * 0.45, 0, 2.4, shirt); line(ctx, sx * L * 0.4, 0, sx * L, -0.6, 1.9, skin); ell(ctx, sx * (L + 0.8), -0.6, 1.3, 1.2, skin);
      } else if (b.kind === 'leg') {
        line(ctx, 0, 0, sx * L * 0.4, 0, 3, shorts); line(ctx, sx * L * 0.38, 0, sx * L, 0.4, 2.2, skin);
        shape(ctx, skin, q => { const fx = sx * L; q.moveTo(fx, -1); q.lineTo(fx + sx * 1.2, -2.6); q.lineTo(fx + sx * 2.2, -2); q.lineTo(fx + sx * 1.4, 1.4); q.closePath(); });
      } else if (b.kind === 'shirt') {
        line(ctx, 0, 0, sx * L * 0.5, 0, 1.9, skin);
        ctx.save(); ctx.translate(sx * L * 0.55, 0); ctx.rotate(Math.sin(u * 14) * 0.5); drawCloth(ctx, 'shirt', shirt); ctx.restore();
      } else {
        line(ctx, 0, 0, sx * L * 0.6, 0, 1.9, skin);
        ctx.save(); ctx.translate(sx * L * 0.65, 0); ctx.rotate(Math.sin(u * 16) * 0.7); drawCloth(ctx, 'sock'); ctx.restore();
      }
      ctx.restore();
    }
  });
}
// Flung clothes fly over the palm, in front of everything.
function drawFlung(ctx) {
  const c = W.change; if (!c) return;
  inked(ctx, () => { for (const f of c.flung) { ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot); drawCloth(ctx, f.kind, nc(oldCoat())); ctx.restore(); } });
}
