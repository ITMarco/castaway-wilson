'use strict';
/* Castaway Wilson - O Christmas Palm (xmas-palm.js): the palm decorated as a Christmas tree, the box
   the decorations live in all year (buried, of course), Santa on foot (he steps out of a dream), and
   a goldfish in a bowl.

   xmastree (a prop; state 'rest' shows it). Numbers an episode can tweak:
     lights   0..1  the string of fairy lights going up, along two loops across the fronds. While it
                    is part way, the rest of the string runs down to Wilson's hand.
     baubles  0..6  how many baubles hang from the frond tips; the fraction is the next one flying
                    up from Wilson's hand to its frond (tweak 2 -> 3 over 0.7 s for one throw)
     star     0..1  the star flying up from his hand to the top of the palm; 'tilt' (radians)
                    leaves it hanging crooked
     tinsel   0..1  gold tinsel spiralling up the trunk, from his hand
     on       0..1  the lights lit; 'flicker' 0..1 makes them stutter like a bad connection
   Everything is drawn in the palm's own frame, so it sways with it (and goes when the palm does).

   xmasbox: a cardboard box with XMAS scrawled on it. 'rise' 0 (in the hole, only its top shows) ..
   1 (up on the sand), 'open' 0..1 the flaps.

   claus (an animal): Santa on foot, Wilson's height. 'pose': walk (the default; his legs move
   whenever he does), stand, carry (the present in both hands, in front of his belly), bend
   (setting it down), shh (a finger to his lips), wave. 'carry': true keeps the present in his
   hands wherever he goes. He trails stardust while he is off the ground.

   fishbowl (a prop): a round glass bowl with a goldfish in it, its bottom at (x, y); state 'held'
   carries it in Wilson's hand. On the present, 'bowl' 0..1 lifts it up out of the box. */

W.props.xmastree = { kind: 'xmastree', state: 'hidden', x: 0, y: GROUND, lights: 0, baubles: 0, star: 0, tilt: 0, tinsel: 0, on: 0, flicker: 0 };
W.props.xmasbox = { kind: 'xmasbox', state: 'hidden', x: 0, y: GROUND, rise: 0, open: 0 };
W.props.fishbowl = { kind: 'fishbowl', state: 'hidden', x: 0, y: GROUND, rot: 0 };
W.animals.claus = { kind: 'claus', visible: false, x: 0, y: GROUND, dir: 1, phase: 0, state: 'free', pose: 'walk', carry: false };
const CLAUS_K = 1.5;   // Santa's size: 1 local unit in world units (about Wilson's height)

function resetXmas() {
  Object.assign(W.props.xmastree, { state: 'hidden', lights: 0, baubles: 0, star: 0, tilt: 0, tinsel: 0, on: 0, flicker: 0 });
  Object.assign(W.props.xmasbox, { state: 'hidden', rise: 0, open: 0 });
  Object.assign(W.props.fishbowl, { state: 'hidden', rot: 0 });
  Object.assign(W.animals.claus, { visible: false, pose: 'walk', carry: false, lx: null, ly: null });
  W.props.present.bowl = 0;
}

/* ------------------------------------------------------------ simulate */
function updateXmas(dt) {
  const c = W.animals.claus;
  if (c.visible) {
    const dx = c.x - (c.lx ?? c.x), dy = c.y - (c.ly ?? c.y), d = Math.hypot(dx, dy);
    c.phase += d * 0.55;   // his legs keep pace with how far he goes
    c.moving = d > 0.01;
    if (c.y < GROUND - 1 && d > 0.05 && Math.random() < dt * 30) fx('stardust', { x: c.x + (Math.random() - 0.5) * 6, y: c.y + (Math.random() - 0.5) * 2 });
    c.lx = c.x; c.ly = c.y;
    if (c.carry) {
      const p = W.props.present, bend = c.pose === 'bend';
      p.state = 'rest'; p.x = c.x + (c.dir || 1) * (bend ? 11.5 : 10.5); p.y = bend ? GROUND : c.y - 15.5;
    }
  }
}

/* ------------------------------------------------------------ the decorated palm */
// Spots are in the palm's own frame (origin at the pivot, where the trunk was cut), measured on the
// night palm; the day palm is a little smaller and lower, and DECO_FIT maps onto it.
const DECO_FIT = { night: [1, 0, 1, 0], day: [0.95, -2, 0.88, 4] };
const DECO = {
  star: [-4, -92],
  loops: [
    [[-38, -76], [-27, -69], [-14, -74], [-1, -68], [13, -73], [26, -68], [36, -74]],
    [[-46, -55], [-34, -47], [-20, -52], [-7, -46], [8, -51], [22, -45], [38, -50]]
  ],
  baubles: [[-44, -51], [-30, -66], [-18, -44], [16, -63], [29, -42], [39, -49]],
  trunk: [-3, -40]   // tinsel from just above the sand to just under the coconuts
};
const BAUBLE_COL = ['#d8302a', '#e8b838', '#3a6ad8', '#c8ccd8', '#2f9a4a', '#c43cb8'];
const BULB_COL = ['#ff4a3a', '#ffd23a', '#4ad04a', '#4aa8ff', '#ff7ad8'];
function decoPt(p) { const f = DECO_FIT[W.time] || DECO_FIT.night; return { x: p[0] * f[0] + f[1], y: p[1] * f[2] + f[3] }; }
// A point of the palm frame in the world, as the palm stands now.
function decoWorld(p) { const a = art(), q = decoPt(p); return palmXf({ x: a.pivot.x + q.x, y: a.pivot.y + q.y }); }
// Catmull-Rom points along a loop, about every 0.5 units.
function loopPath(pts) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    const n = Math.ceil(Math.hypot(p2.x - p1.x, p2.y - p1.y) / 0.5);
    for (let j = 0; j < n; j++) { const k = j / n; out.push({ x: cr(p0.x, p1.x, p2.x, p3.x, k), y: cr(p0.y, p1.y, p2.y, p3.y, k) }); }
  }
  out.push(pts[pts.length - 1]);
  return out;
}
// The trunk's middle and half-width at a height in the palm frame, read off the art (cached per scene).
const trunkRows = {}, trunkImg = {};
function trunkAtRow(y) {
  const a = art(), p = a.palm, key = W.time + Math.round(y * 2);
  if (key in trunkRows) return trunkRows[key];
  if (!p.img.complete || !p.img.naturalWidth) return { x: 0, w: 2.5 };
  if (!trunkImg[W.time]) {
    const c = document.createElement('canvas'); c.width = p.w; c.height = p.h;
    c.getContext('2d', { willReadFrequently: true }).drawImage(p.img, 0, 0, p.w, p.h);
    trunkImg[W.time] = c;
  }
  const g = trunkImg[W.time].getContext('2d', { willReadFrequently: true });
  const row = Math.round(p.py - p.y + y * a.k), px = Math.round(p.px - p.x);
  const d = g.getImageData(0, clamp(row, 0, p.h - 1), p.w, 1).data, solid = x => d[x * 4 + 3] > 100;
  // from the trunk line of the cut, find the solid run nearest to it
  let x0 = clamp(px, 0, p.w - 1);
  for (let r = 0; r < 60 && !solid(x0); r++) { if (solid(px + r)) { x0 = px + r; break; } if (solid(px - r)) { x0 = px - r; break; } }
  let l = x0, rr = x0;
  while (l > 0 && solid(l - 1)) l--;
  while (rr < p.w - 1 && solid(rr + 1)) rr++;
  return (trunkRows[key] = { x: ((l + rr) / 2 - px) / a.k, w: Math.max(1.2, (rr - l) / 2 / a.k) });
}
function lightLevel(i) {
  const p = W.props.xmastree;
  let on = clamp(p.on, 0, 1);
  if (p.flicker > 0) on *= Math.sin(W.t * 37 + i * 2.1) * Math.sin(W.t * 23 + i) > 0.15 - 0.8 * (1 - p.flicker) ? 1 : 0.1;
  return on * (0.75 + 0.25 * Math.sin(W.t * 3 + i * 1.7));   // a gentle twinkle
}
function drawXmasTree(ctx, C) {
  const p = W.props.xmastree;
  if (p.state === 'hidden' || W.palm.gone || (W.palm.grow ?? 1) < 0.99) return;
  const a = art(), night = W.time === 'night', N = c => night ? mixHex(c, '#0c1840', 0.3) : c, hand = W.wilson.rig.armR.e;
  ctx.save(); ctx.translate(a.pivot.x, a.pivot.y + palmFall().drop); ctx.rotate(palmAngle());
  // the tinsel up the trunk: behind first (dim), then the front turns
  if (p.tinsel > 0) {
    const y0 = -4, y1 = decoPt(DECO.trunk).y, top = lerp(y0, y1, clamp(p.tinsel, 0, 1));
    for (const front of [false, true]) {
      ctx.lineWidth = 1.1; ctx.lineCap = 'round';
      let prev = null;
      for (let y = y0; y >= top; y -= 0.4) {
        const tr = trunkAtRow(y), ang = (y0 - y) * 0.55, s = Math.sin(ang), x = tr.x + Math.cos(ang) * (tr.w + 0.4), pt = { x, y: y + s * 0.8 };
        if (prev && (s > 0) === front) {
          ctx.strokeStyle = front ? N(Math.floor(y * 3) % 2 ? '#f4d050' : '#e0a828') : N('#8a6a20');
          ctx.beginPath(); ctx.moveTo(prev.x, prev.y); ctx.lineTo(pt.x, pt.y); ctx.stroke();
          if (front && !INK && Math.sin(W.t * 4 + y * 3) > 0.92) star(ctx, pt.x, pt.y, 0.9, '#fff6c8');
        }
        prev = pt;
      }
    }
  }
  // the string of lights
  if (p.lights > 0) {
    const loops = DECO.loops.map(l => loopPath(l.map(decoPt)));
    const total = loops.reduce((n, l) => n + l.length, 0);
    let left = Math.round(clamp(p.lights, 0, 1) * total), bulb = 0, tip = null;
    for (const l of loops) {
      const n = Math.min(left, l.length); left -= n;
      if (n < 2) { if (n === 1) tip = l[0]; continue; }
      ctx.strokeStyle = N('#1e3a1e'); ctx.lineWidth = 0.35; ctx.beginPath();
      for (let i = 0; i < n; i++) ctx[i ? 'lineTo' : 'moveTo'](l[i].x, l[i].y); ctx.stroke();
      for (let i = 4; i < n; i += 8) {
        const q = l[i], col = BULB_COL[bulb % BULB_COL.length], on = lightLevel(bulb++);
        if (on > 0.2) {
          ctx.globalCompositeOperation = 'lighter';
          const r = night ? 3 : 1.8;
          ctx.fillStyle = rad(ctx, q.x, q.y + 0.7, 0, q.x, q.y + 0.7, r, [[0, col + (night ? '88' : '55')], [1, col + '00']]);
          ctx.fillRect(q.x - r, q.y + 0.7 - r, 2 * r, 2 * r);
          ctx.globalCompositeOperation = 'source-over';
        }
        ell(ctx, q.x, q.y + 0.7, 0.55, 0.8, on > 0.2 ? lit(col, 0.35 * on) : N(dim(col, 0.45)));
      }
      tip = l[n - 1];
    }
    // the rest of the string, still coming up from his hand
    if (p.lights < 1 && tip) {
      const w = palmToLocal(hand);
      curve(ctx, 0.35, N('#1e3a1e'), c => { c.moveTo(tip.x, tip.y); c.quadraticCurveTo((tip.x + w.x) / 2, Math.max(tip.y, w.y) + 6, w.x, w.y); });
    }
  }
  if (p.tinsel > 0 && p.tinsel < 1) {
    const y0 = -4, y1 = decoPt(DECO.trunk).y, y = lerp(y0, y1, p.tinsel), tr = trunkAtRow(y), w = palmToLocal(hand);
    curve(ctx, 1, N('#e8b838'), c => { c.moveTo(tr.x + tr.w, y); c.quadraticCurveTo((tr.x + w.x) / 2, Math.max(y, w.y) + 4, w.x, w.y); });
  }
  // baubles on their frond tips
  const nb = Math.floor(clamp(p.baubles, 0, DECO.baubles.length));
  for (let i = 0; i < nb; i++) { const q = decoPt(DECO.baubles[i]); bauble(ctx, q.x, q.y, i, N, Math.sin(W.t * 1.7 + i) * 0.12); }
  // the star on top
  // (crooked, it has slid a little way off the tip)
  if (p.star >= 1) { const q = decoPt(DECO.star); topStar(ctx, q.x + p.tilt * 2.6, q.y + p.tilt * 1.6, p.tilt, N, night); }
  ctx.restore();
  // things on their way up, in the world
  const flying = (to, f) => { const b = decoWorld(to), e = ease(f); return { x: lerp(hand.x, b.x, e), y: lerp(hand.y, b.y, e) - Math.sin(f * Math.PI) * 16 }; };
  const fb = p.baubles - nb;
  if (fb > 0.02 && nb < DECO.baubles.length) { const q = flying(DECO.baubles[nb], fb); ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(fb * 9); bauble(ctx, 0, 0, nb, N, 0); ctx.restore(); }
  if (p.star > 0.02 && p.star < 1) { const q = flying(DECO.star, p.star); topStar(ctx, q.x, q.y, p.star * 12, N, night); }
}
// A world point in the palm's frame.
function palmToLocal(w) { const a = art(); return rotAround({ x: w.x - a.pivot.x, y: w.y - a.pivot.y - palmFall().drop }, { x: 0, y: 0 }, -palmAngle()); }
function bauble(ctx, x, y, i, N, swing) {
  const col = N(BAUBLE_COL[i % BAUBLE_COL.length]);
  ctx.save(); ctx.translate(x, y); ctx.rotate(swing);
  line(ctx, 0, 0, 0, 2, 0.15, N('#d8c890'));
  inked(ctx, () => {
    ell(ctx, 0, 4, 2, 2, col);
    rect(ctx, -0.6, 1.6, 1.2, 0.7, N('#d8c070'));
  });
  if (!INK) { ell(ctx, -0.7, 3.2, 0.7, 0.45, 'rgba(255,255,255,0.65)', -0.6); ell(ctx, 0.6, 5, 1, 0.5, 'rgba(0,0,0,0.18)'); }
  ctx.restore();
}
function topStar(ctx, x, y, tilt, N, night) {
  const gold = N('#f4c430');
  if (night && !INK) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rad(ctx, x, y, 0, x, y, 12, [[0, 'rgba(255,220,120,0.45)'], [1, 'rgba(255,220,120,0)']]); ctx.fillRect(x - 12, y - 12, 24, 24); ctx.globalCompositeOperation = 'source-over'; }
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt);
  const pts = c => { for (let i = 0; i < 10; i++) { const r = i % 2 ? 2.2 : 5, a = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); };
  inked(ctx, () => shape(ctx, lin(ctx, -4, -4, 4, 4, [[0, lit(gold, 0.4)], [1, dim(gold, 0.3)]]), pts));
  if (!INK) ell(ctx, -1.2, -1.6, 1, 0.6, 'rgba(255,255,255,0.6)', -0.5);
  ctx.restore();
}

/* ------------------------------------------------------------ the box of decorations */
function drawXmasBox(ctx, C) {
  const p = W.props.xmasbox;
  if (p.state === 'hidden') return;
  const night = W.time === 'night', N = c => night ? mixHex(c, '#0c1840', 0.42) : c, rise = clamp(p.rise, 0, 1), open = clamp(p.open, 0, 1);
  const card = N('#c49a62'), w = 6.5, h = 6, x = p.x, y = p.y + (1 - rise) * 6.5;
  ctx.save();
  if (rise < 1) { ctx.beginPath(); ctx.rect(view.left, view.top, view.vw, GROUND + 0.6 - view.top); ctx.clip(); }
  inked(ctx, () => {
    shape(ctx, INK ? card : lin(ctx, 0, y - h, 0, y, [[0, lit(card, 0.12)], [1, dim(card, 0.3)]]), c => c.rect(x - w, y - h, 2 * w, h));
    // the flaps: closed they meet in the middle, open they fold out either side
    for (const s of [-1, 1]) {
      ctx.save(); ctx.translate(x + s * w, y - h); ctx.rotate(s * open * 2.1);
      shape(ctx, N(dim('#c49a62', 0.1)), c => c.rect(s > 0 ? -3.8 : 0, -1, 3.8, 1));
      ctx.restore();
    }
  });
  if (!INK) {
    rect(ctx, x - w, y - h + 0.8, 2 * w, 0.6, night ? 'rgba(140,130,110,0.8)' : 'rgba(220,200,150,0.8)');   // a strip of old tape
    if (open > 0.5) {
      // tinsel and the tail of a string of lights hanging over the edge
      curve(ctx, 0.9, N('#e8b838'), c => { c.moveTo(x - 4, y - h); c.quadraticCurveTo(x - 5.5, y - h + 2, x - 5, y - h + 3.4); });
      curve(ctx, 0.3, N('#1e3a1e'), c => { c.moveTo(x + 2, y - h); c.quadraticCurveTo(x + 5, y - h + 2.5, x + 4.5, y - h + 4); });
      ell(ctx, x + 4.6, y - h + 4.3, 0.5, 0.7, N('#ff4a3a'));
      ell(ctx, x - 1, y - h - 0.6, 1.6, 1.6, N('#d8302a')); ell(ctx, x + 1.6, y - h - 0.4, 1.4, 1.4, N('#3a6ad8'));
    }
    text(ctx, 'XMAS', x, y - h / 2 + 0.3, 3, N('#b0201c'), 'Impact, sans-serif');
  }
  ctx.restore();
}

/* ------------------------------------------------------------ Santa on foot */
function drawClaus(ctx, C) {
  const s = W.animals.claus;
  if (!s.visible) return;
  const night = W.time === 'night', N = c => night ? mixHex(c, '#0c1030', 0.25) : c;
  const red = N('#d42a22'), fur = N('#f6f2ea'), skin = N('#f0c0a0'), boot = N('#1c1612'), pose = s.pose || 'walk';
  const walking = s.moving && (pose === 'walk' || pose === 'carry'), ph = walking ? s.phase : 0;
  const bob = walking ? Math.abs(Math.sin(ph)) * 0.5 : 0, bend = pose === 'bend' ? 0.55 : 0;
  inked(ctx, () => scaled(ctx, s.x, s.y, () => {
    ctx.scale(s.dir || 1, 1);
    // legs: red trousers into black boots
    const leg = (a, far) => {
      const hx = far ? -1.4 : 1.2, hy = -7, kx = hx + Math.sin(a) * 3.5, ky = hy + Math.cos(a) * 3.5;
      const b = Math.max(0, -a) * 0.9, fx = kx + Math.sin(a - b) * 3.5, fy = ky + Math.cos(a - b) * 3.5;
      line(ctx, hx, hy, kx, ky, 3, far ? dim(red, 0.2) : red); line(ctx, kx, ky, fx, fy, 2.7, far ? dim(red, 0.2) : red);
      shape(ctx, boot, c => c.ellipse(fx + 0.9, Math.min(fy, -0.9), 2, 1.1, 0, 0, TAU));
    };
    leg(-Math.sin(ph) * 0.55, true);
    leg(Math.sin(ph) * 0.55, false);
    ctx.save(); ctx.translate(0, -7 - bob); ctx.rotate(bend); ctx.translate(0, 7);
    // the far arm
    const arm = (sx, sy, hx, hy, far) => {
      const ex = (sx + hx) / 2 + (far ? -0.4 : 0.4), ey = (sy + hy) / 2 + 1.2;
      line(ctx, sx, sy, ex, ey, 2.2, far ? dim(red, 0.2) : red); line(ctx, ex, ey, hx, hy, 2, far ? dim(red, 0.2) : red);
      ell(ctx, hx, hy, 1, 1, fur); ell(ctx, hx + 0.3, hy + 0.2, 0.9, 0.9, boot);
    };
    const sw = walking ? Math.sin(ph) * 2.5 : 0;
    const hands = {
      walk: [[-1 - sw, -10.5], [2 + sw, -10.5]], stand: [[-2, -10.5], [3.2, -10.8]], carry: [[5.2, -12.6], [6.4, -12.2]],
      bend: [[6.6, -11.4], [7.6, -11]], shh: [[-2, -10.5], [3.6, -21.6]], wave: [[-2, -10.5], [5, -27 + Math.sin(W.t * 9) * 1]]
    }[pose] || [[-2, -10.5], [3, -10.5]];
    arm(-0.6, -18, hands[0][0], hands[0][1], true);
    // the coat: a round red belly with a white hem and a white stripe down the front
    const body = c => blob(c, [[-5.4, -6.2], [-6.2, -12.5], [-4.4, -18.6], [-0.2, -20.4], [3.8, -18.8], [6.8, -12.5], [5.8, -6.2]]);
    shape(ctx, INK ? red : lin(ctx, -5, 0, 6, 0, [[0, dim(red, 0.25)], [0.6, red], [1, lit(red, 0.15)]]), body);
    if (!INK) within(ctx, body, () => {
      ctx.fillStyle = fur; ctx.fillRect(-7, -8.2, 15, 2.2); ctx.fillRect(2.6, -20, 1.6, 12);
      ctx.fillStyle = '#1c1612'; ctx.fillRect(-7, -13.6, 15, 1.4);
      ctx.fillStyle = N('#e8c040'); ctx.fillRect(2.4, -14, 2, 2.2); ctx.fillStyle = '#1c1612'; ctx.fillRect(2.9, -13.5, 1, 1.2);
      ell(ctx, -2.2, -15.5, 1.1, 3, 'rgba(255,255,255,0.16)', 0.2);
    });
    // his head: face, a big white beard, rosy cheek, nose, and the hat flopping back
    const hx = 1.4, hy = -23.2;
    ell(ctx, hx, hy, 3.3, 3.3, skin);
    shape(ctx, fur, c => blob(c, [[hx - 2.2, hy - 0.4], [hx - 1.4, hy + 4.4], [hx + 1.4, hy + 6.4], [hx + 3.8, hy + 4], [hx + 3.6, hy + 0.4]]));
    ell(ctx, hx + 3, hy - 0.2, 0.95, 0.85, N('#e89880'));
    const tip = Math.sin(W.t * 3 + ph * 0.5) * 0.5;
    shape(ctx, red, c => { c.moveTo(hx - 3, hy - 1.6); c.bezierCurveTo(hx - 2.4, hy - 6.4, hx + 2.8, hy - 5.8, hx + 3.4, hy - 1.8); c.closePath(); c.moveTo(hx - 2.2, hy - 4.2); c.quadraticCurveTo(hx - 5.6, hy - 4.6 + tip, hx - 6.6, hy - 0.8 + tip); c.lineTo(hx - 1.4, hy - 2.6); c.closePath(); });
    shape(ctx, fur, c => { c.moveTo(hx - 3.4, hy - 2.1); c.quadraticCurveTo(hx, hy - 3.2, hx + 3.6, hy - 2.1); c.lineTo(hx + 3.6, hy - 0.7); c.quadraticCurveTo(hx, hy - 1.8, hx - 3.4, hy - 0.6); c.closePath(); });
    ell(ctx, hx - 6.6, hy - 0.6 + tip, 1.1, 1.1, fur);
    if (!INK) {
      ell(ctx, hx + 1.7, hy - 0.8, 0.45, 0.5, '#1a1010'); curve(ctx, 0.35, '#f6f2ea', c => { c.moveTo(hx + 0.8, hy - 1.9); c.quadraticCurveTo(hx + 1.7, hy - 2.4, hx + 2.6, hy - 1.9); });
      ell(ctx, hx + 2.2, hy + 1, 0.8, 0.5, 'rgba(230,90,80,0.5)');
      shape(ctx, N('#ffffff'), c => blob(c, [[hx + 0.6, hy + 1.6], [hx + 2.6, hy + 1], [hx + 4.6, hy + 2], [hx + 2.6, hy + 2.3]]));
      if (pose === 'shh' || pose === 'wave' || pose === 'carry') curve(ctx, 0.25, '#7a2a20', c => { c.moveTo(hx + 1.6, hy + 2.8); c.quadraticCurveTo(hx + 2.4, hy + 3.4, hx + 3.2, hy + 2.8); });
    }
    // the near arm, in front of everything
    arm(1.4, -18, hands[1][0], hands[1][1], false);
    ctx.restore();
  }, CLAUS_K));
}

/* ------------------------------------------------------------ the goldfish bowl */
function drawFishbowl(ctx, C) {
  const p = W.props.fishbowl, pr = W.props.present;
  if (p.state !== 'hidden') fishbowl(ctx, p.x, p.y, p.state === 'held');
  // rising up out of the present
  if (pr.state !== 'hidden' && pr.open && pr.bowl > 0.01) {
    const top = pr.y - 4.2 * PROP_SCALE;
    ctx.save();
    if (pr.bowl < 1) { ctx.beginPath(); ctx.rect(view.left, view.top, view.vw, top + 0.2 - view.top); ctx.clip(); }
    fishbowl(ctx, pr.x, top + 9 - pr.bowl * 10, false);
    ctx.restore();
  }
}
function fishbowl(ctx, x, y, held) {
  const night = W.time === 'night', N = c => night ? mixHex(c, '#0c1840', 0.35) : c, t = W.t, R = 4.4;
  const cy = y - R * 0.92;
  inked(ctx, () => {
    // the glass: a sphere with its top cut off for a rim, and a flat bottom
    shape(ctx, night ? 'rgba(120,150,190,0.35)' : 'rgba(190,225,245,0.35)', c => { c.arc(x, cy, R, -Math.PI * 0.32, Math.PI * 1.32); c.closePath(); });
  });
  if (INK) return;
  // the water
  within(ctx, c => c.arc(x, cy, R - 0.25, 0, TAU), () => {
    const wl = cy - R * 0.35 + Math.sin(t * 2.4) * 0.15;
    ctx.fillStyle = night ? 'rgba(40,90,160,0.55)' : 'rgba(70,150,220,0.55)'; ctx.fillRect(x - R, wl, 2 * R, 2 * R);
    ctx.fillStyle = 'rgba(220,245,255,0.6)'; ctx.fillRect(x - R, wl - 0.1, 2 * R, 0.3);
    ell(ctx, x, y - 0.6, R * 0.7, 0.7, N('#d8c49a'));   // a little sand in the bottom
    // the goldfish, swimming to and fro
    const sw = Math.sin(t * 0.9), fx = x + sw * 1.6, fy = cy + 0.6 + Math.sin(t * 1.7) * 0.4, d = Math.cos(t * 0.9) >= 0 ? 1 : -1, wag = Math.sin(t * 9) * 0.5;
    shape(ctx, N('#f07a1a'), c => { c.moveTo(fx - d * 1.2, fy); c.lineTo(fx - d * 2.6, fy - 1 + wag); c.lineTo(fx - d * 2.6, fy + 1 + wag); c.closePath(); });
    ell(ctx, fx, fy, 1.5, 0.95, N('#f59a2a'));
    ell(ctx, fx + d * 0.6, fy - 0.2, 0.28, 0.28, '#101010');
    ell(ctx, fx - d * 0.2, fy - 0.55, 0.6, 0.25, 'rgba(255,230,150,0.7)');
    for (let i = 0; i < 3; i++) { const u = (t * 0.7 + i / 3) % 1; ell(ctx, fx + d * 1.6 + Math.sin(u * 9 + i) * 0.3, fy - 0.6 - u * 2.8, 0.25 + u * 0.15, 0.25 + u * 0.15, 'rgba(230,250,255,0.7)'); }
  });
  // the rim and the shine on the glass
  ell(ctx, x, cy - R * 0.86, R * 0.5, 0.45, 'rgba(220,240,255,0.7)');
  curve(ctx, 0.5, 'rgba(255,255,255,0.75)', c => c.arc(x, cy, R - 0.9, Math.PI * 1.05, Math.PI * 1.35));
  ell(ctx, x + 1.8, cy + 1.6, 0.4, 0.4, 'rgba(255,255,255,0.5)');
}

/* ------------------------------------------------------------ thought pictures */
// A dream of Christmas (Santa with snow falling round him), the snow left behind once he has
// stepped out, and the idea of a Christmas palm. Returns true if it drew the icon.
function drawXmasIcon(ctx, b, t) {
  const night = W.time === 'night';
  const snow = n => { for (let i = 0; i < n; i++) { const u = (t * 0.25 + seeded(i)) % 1; ell(ctx, -8 + seeded(i + 9) * 16 + Math.sin(t + i) * 0.6, -5 + u * 10, 0.45, 0.45, '#ffffff'); } };
  if (b.icon === 'xmas-dream') {
    snow(12);
    ctx.save(); ctx.scale(0.62, 0.62); ctx.translate(0, 10);
    // reuse Santa as he sits in his sleigh: just him, waist up, waving
    santa(ctx, -1, 1, night);
    ctx.restore();
    return true;
  }
  if (b.icon === 'xmas-snow') { snow(14); return true; }
  if (b.icon === 'xmas-palm') {
    line(ctx, 0.4, 4.4, -0.2, -0.6, 0.9, '#8a5a2e');
    for (const [a, l] of [[-2.6, 4.4], [-2, 3.8], [-1.1, 3.6], [-0.3, 3.8], [0.4, 4.4]]) curve(ctx, 0.8, '#3f8a2a', c => { c.moveTo(-0.2, -0.6); c.quadraticCurveTo(-0.2 + Math.cos(a) * l * 0.6, -0.6 + Math.sin(a) * l * 0.6 - 0.8, -0.2 + Math.cos(a) * l, -0.6 + Math.sin(a) * l + 1); });
    for (const [x, y, c] of [[-3.4, 0.8, '#d8302a'], [3, 0.6, '#3a6ad8'], [-1.6, 2.2, '#e8b838'], [1.6, 2, '#d8302a']]) ell(ctx, x, y, 0.55, 0.55, c);
    star(ctx, -0.2, -3.8, 1.4, '#f4c430');
    return true;
  }
  return false;
}
