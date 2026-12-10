'use strict';
/* Castaway Wilson - Christmas: Santa's sleigh and his team of reindeer, a present on a little
   parachute (with a Santa hat in it), and a big sack on a parachute that is not full of toys.
   Painted like the rest (see sprites.js for the helpers).

   The sleigh is a prop, so the move block flies it along a path and Wilson can "board" it
   ("seat" puts him on the back seat, behind Santa). It faces the way it is going and tilts
   as it climbs and dives. "cargo": the sack of toys in the back.
   The sack: "chute" 0..1, "wiggle" 0..1 (something inside wants out), "worn": Wilson stands
   in it up to his waist and it goes where he goes, "empty": a crumpled heap. */

const SLEIGH_K = PROP_SCALE * 1.15;

/* ------------------------------------------------------------ simulate */
function updateSanta(dt) {
  const s = W.props.sleigh;
  if (s.state !== 'hidden') {
    s.phase = (s.phase || 0) + dt * 9;
    const dx = s.x - (s.lx ?? s.x), dy = s.y - (s.ly ?? s.y);
    if (Math.abs(dx) > 0.02) s.dir = Math.sign(dx);
    // nose up when it climbs, down when it dives
    const want = dt > 0 && Math.abs(dx) + Math.abs(dy) > 0.01 ? clamp(Math.atan2(dy, Math.abs(dx) + 0.001), -0.3, 0.3) : 0;
    s.tilt = (s.tilt || 0) + (want - (s.tilt || 0)) * Math.min(1, dt * 4);
    s.lx = s.x; s.ly = s.y;
    s.seat = -7 * SLEIGH_K * (s.dir || 1);
    // a trail of golden twinkles behind it in the sky
    if (s.y < GROUND - 14 && Math.abs(dx) > 0.05 && Math.random() < dt * 26) fx('stardust', { x: s.x - (s.dir || 1) * 18 * SLEIGH_K, y: s.y + (Math.random() - 0.3) * 4 });
    const g = W.wilson; if (g.ride === 'sleigh') g.dir = s.dir || 1;
  }
  const k = W.props.sack;
  if (k.worn) { const g = W.wilson; k.x = g.x; k.y = g.y - (g.pose ? g.pose.lift : 0) * WILSON_SCALE; }
}

/* ------------------------------------------------------------ the sleigh */
function drawSleigh(ctx, C) {
  const p = W.props.sleigh;
  if (p.state === 'hidden') return;
  const night = W.time === 'night', N = c => night ? mixHex(c, '#0c1030', 0.3) : c;
  const red = N('#c8221c'), gold = N('#e8b838'), wood = N('#5a3a22');
  const bob = p.state === 'rest' && p.y < GROUND - 14 ? Math.sin(W.t * 2.2) * 0.6 : 0;
  inked(ctx, () => scaled(ctx, p.x, p.y + bob, () => {
    ctx.scale(p.dir || 1, 1); ctx.rotate(p.tilt || 0);
    // the reindeer first: they are ahead of it and further from us than the sleigh
    const gallop = p.state === 'moving' || p.y < GROUND - 14 ? p.phase : 0;
    for (const [rx, ry, far] of [[37, -4, 1], [23, -3, 1], [38.5, -3, 0], [24.5, -2, 0]]) reindeer(ctx, rx, ry + Math.sin(gallop * 0.5 + rx) * 0.4, gallop + rx * 0.7, far, night);
    // the reins, from Santa's hands to the team
    if (!INK) for (const [rx, ry] of [[23, -5], [37, -6]]) curve(ctx, 0.16, N('#3a2414'), c => { c.moveTo(11, -8.2); c.quadraticCurveTo((11 + rx) / 2, -6 + 1.2, rx - 2.4, ry); });
    // the sack of toys in the back
    if (p.cargo) {
      shape(ctx, lin(ctx, -20, -14, -12, -3, [[0, N('#b08858')], [1, N('#6e4e2a')]]), c => blob(c, [[-21, -3], [-22, -9], [-19, -14], [-15.5, -15], [-12.5, -11], [-12, -3]]));
      if (!INK) {
        ell(ctx, -18, -11, 1.4, 1, N('#e04040')); ell(ctx, -15.5, -13.2, 1.1, 0.8, N('#4a9a4a')); star(ctx, -16.4, -15.6, 1.1, gold);
        line(ctx, -19.2, -9.4, -14, -10.2, 0.3, gold);
      }
    }
    // the runners: a pair of gold blades curling up at the front, on struts
    for (const sx of [-12, -3, 6]) line(ctx, sx, 2, sx + 0.6, 5, 0.6, wood);
    const runner = c => { c.moveTo(-15, 5.6); c.lineTo(11, 5.6); c.bezierCurveTo(16.5, 5.6, 17, -0.6, 13.6, -0.6); c.bezierCurveTo(11.8, -0.6, 12, 1.6, 13.4, 1.6); c.bezierCurveTo(14.6, 1.6, 15, 4.6, 11, 4.6); c.lineTo(-15, 4.6); c.quadraticCurveTo(-16.4, 5.1, -15, 5.6); c.closePath(); };
    shape(ctx, lin(ctx, 0, 4.4, 0, 5.8, [[0, lit(gold, 0.35)], [1, dim(gold, 0.25)]]), runner);
    // the body: a deep red tub with a tall scrolled back and a low curled front
    const body = c => {
      c.moveTo(-16, 2.4); c.quadraticCurveTo(-17.8, -4, -16.4, -10); c.bezierCurveTo(-15.6, -13.4, -12.6, -12.6, -13.2, -10.2);
      c.quadraticCurveTo(-13.6, -8.6, -12, -7.4); c.lineTo(3, -5.8); c.quadraticCurveTo(8, -5.4, 9.6, -8);
      c.bezierCurveTo(10.6, -10, 13.6, -9.4, 12.6, -6.8); c.quadraticCurveTo(11.8, -2.2, 8, 2.4); c.closePath();
    };
    shape(ctx, lin(ctx, 0, -10, 0, 2.4, [[0, lit(red, 0.25)], [0.5, red], [1, dim(red, 0.4)]]), body);
    if (INK) return;
    within(ctx, body, () => {
      // gold trim along the top edge and the bottom, and a painted swirl on the side
      curve(ctx, 0.7, gold, c => { c.moveTo(-16.8, -6.2); c.quadraticCurveTo(-14, -6.4, -12, -6.6); c.lineTo(3, -5); c.quadraticCurveTo(8, -4.6, 10.8, -7.2); });
      ctx.fillStyle = dim(gold, 0.15); ctx.fillRect(-18, 1.2, 32, 1.2);
      curve(ctx, 0.35, lit(gold, 0.2), c => { c.moveTo(-9, -1); c.bezierCurveTo(-7, -4.2, -2.8, -4, -3.2, -1.6); c.bezierCurveTo(-3.6, 0.2, -6, -0.6, -5.2, -2); });
      curve(ctx, 0.35, lit(gold, 0.2), c => { c.moveTo(-3, -1.4); c.bezierCurveTo(0, -3.6, 3.4, -2.6, 5.4, -1.2); });
      ell(ctx, -6, -6.6, 9, 0.5, 'rgba(255,255,255,0.28)');
    });
    curve(ctx, 0.5, gold, c => { c.moveTo(-13.2, -10.2); c.bezierCurveTo(-12.6, -12.6, -15.6, -13.4, -16.4, -10); });
    curve(ctx, 0.5, gold, c => { c.moveTo(9.6, -8); c.bezierCurveTo(10.6, -10, 13.6, -9.4, 12.6, -6.8); });
    // Santa on the front seat, holding the reins
    santa(ctx, 5.2, -5.4, night);
  }, SLEIGH_K));
}
// One reindeer at (x, y): brown with a pale belly and chest, a white tail, antlers and a collar with a
// bell; its legs gallop with phase ph (0 standing). far: the one behind its partner, a little darker.
function reindeer(ctx, x, y, ph, far, night) {
  const N = c => { c = far ? dim(c, 0.22) : c; return night ? mixHex(c, '#0c1030', 0.3) : c; };
  const fur = N('#8a5a32'), pale = N('#d8bf98'), hoof = N('#2a1c12'), antler = N('#c9a878');
  const s = Math.sin(ph), c = Math.cos(ph), moving = ph !== 0;
  const leg = (hx, hy, a, k) => { const kx = hx + Math.sin(a) * 2.2, ky = hy + Math.cos(a) * 2.2, fx = kx + Math.sin(a + k) * 2.1, fy = ky + Math.cos(a + k) * 2.1; line(ctx, hx, hy, kx, ky, 0.75, fur); line(ctx, kx, ky, fx, fy, 0.55, fur); ell(ctx, fx, fy, 0.4, 0.3, hoof); };
  // far legs, body, near legs
  const fa = moving ? 0.9 + s * 0.5 : 0.05, ba = moving ? -0.9 - c * 0.5 : -0.05;
  leg(x + 3, y + 1, fa - 0.4, moving ? -1.1 : 0); leg(x - 3.2, y + 1, ba + 0.3, moving ? 0.9 : 0);
  shape(ctx, lin(ctx, 0, y - 2.6, 0, y + 2.4, [[0, lit(fur, 0.15)], [0.6, fur], [1, pale]]), cc => cc.ellipse(x, y, 5, 2.4, 0, 0, TAU));
  ell(ctx, x - 5, y - 1.2, 0.9, 0.7, N('#f4efe6'), -0.4);   // the white tail
  leg(x + 3.6, y + 1.2, fa, moving ? -1.3 : 0); leg(x - 2.6, y + 1.2, ba, moving ? 1.1 : 0);
  // neck and head, looking ahead
  shape(ctx, fur, cc => { cc.moveTo(x + 2.4, y - 1.6); cc.quadraticCurveTo(x + 4.6, y - 3.4, x + 5.2, y - 5.6); cc.lineTo(x + 6.8, y - 4.8); cc.quadraticCurveTo(x + 6.4, y - 1.6, x + 4.6, y + 0.8); cc.closePath(); });
  shape(ctx, fur, cc => cc.ellipse(x + 6.6, y - 5.4, 1.9, 1.15, 0.35, 0, TAU));
  ell(ctx, x + 8.1, y - 4.7, 0.75, 0.6, N('#3a2418'), 0.35);   // the muzzle
  shape(ctx, pale, cc => cc.ellipse(x + 5.4, y - 6.4, 0.9, 0.4, -0.8, 0, TAU));   // an ear
  // antlers: two branching stems swept back
  for (const [ox, sp] of [[0, 1], [-0.6, 0.85]]) {
    const bx = x + 6 + ox, by = y - 6.3;
    line(ctx, bx, by, bx - 1.2 * sp, by - 3.4 * sp, 0.4, antler);
    line(ctx, bx - 0.5 * sp, by - 1.6 * sp, bx + 0.8 * sp, by - 2.6 * sp, 0.3, antler);
    line(ctx, bx - 1.2 * sp, by - 3.4 * sp, bx - 2.8 * sp, by - 4 * sp, 0.3, antler);
    line(ctx, bx - 1.2 * sp, by - 3.4 * sp, bx - 0.4 * sp, by - 4.8 * sp, 0.3, antler);
  }
  if (INK) return;
  ell(ctx, x + 6.9, y - 5.6, 0.32, 0.32, '#0c0806'); ell(ctx, x + 6.95, y - 5.7, 0.1, 0.1, '#ffffff');
  curve(ctx, 0.5, N('#b8241c'), cc => { cc.moveTo(x + 3.4, y - 2.4); cc.quadraticCurveTo(x + 4.6, y - 1, x + 5.8, y - 2.6); });   // the collar
  ell(ctx, x + 4.6, y - 1.1, 0.5, 0.5, N('#f0c030'));   // its bell
  curve(ctx, 0.2, 'rgba(255,255,255,0.35)', cc => { cc.moveTo(x - 3.4, y - 1.8); cc.quadraticCurveTo(x, y - 2.6, x + 2.6, y - 1.8); });
}
// Santa, sitting: red coat with white fur, a black belt and gold buckle, a big white beard, rosy cheeks
// and his hat flopping back. (x, y) is where he sits.
function santa(ctx, x, y, night) {
  const N = c => night ? mixHex(c, '#0c1030', 0.25) : c;
  const red = N('#d42a22'), fur = N('#f6f2ea'), skin = N('#f0c0a0');
  // his coat, a round red belly
  shape(ctx, lin(ctx, x - 4, 0, x + 4, 0, [[0, dim(red, 0.25)], [0.6, red], [1, lit(red, 0.15)]]), c => blob(c, [[x - 3.6, y + 0.6], [x - 4.2, y - 6], [x - 1, y - 9.6], [x + 2.6, y - 8.8], [x + 4.6, y - 3.4], [x + 3.6, y + 0.6]]));
  ctx.fillStyle = INK ? INK.col : '#1c1612'; ctx.fillRect(x - 4.2, y - 3.2, 9, 1.1);
  shape(ctx, N('#e8c040'), c => c.rect(x + 1.4, y - 3.5, 1.6, 1.6));
  // his arm, reaching forward to the reins
  shape(ctx, red, c => { c.moveTo(x + 1, y - 8); c.quadraticCurveTo(x + 4, y - 7.6, x + 5.4, y - 3.6); c.lineTo(x + 3.8, y - 2.8); c.quadraticCurveTo(x + 2.8, y - 5.6, x + 0.6, y - 6); c.closePath(); });
  ell(ctx, x + 5, y - 2.9, 1.1, 0.9, N('#2a1c14'));   // a black mitten
  shape(ctx, fur, c => c.ellipse(x + 4.6, y - 3.5, 1.1, 0.6, 0.6, 0, TAU));
  // his head: face, beard, moustache, hat
  ell(ctx, x + 0.6, y - 12, 2.5, 2.6, skin);
  shape(ctx, fur, c => blob(c, [[x - 1.4, y - 12.2], [x - 0.6, y - 8.4], [x + 1.8, y - 6.4], [x + 3.4, y - 8.8], [x + 3.4, y - 11.4]]));
  ell(ctx, x + 3.1, y - 12.1, 0.8, 0.7, N('#e89880'));   // his nose
  const tip = Math.sin(W.t * 3) * 0.4;
  shape(ctx, red, c => { c.moveTo(x - 2.2, y - 13.4); c.bezierCurveTo(x - 1.6, y - 17.4, x + 2.6, y - 16.6, x + 3, y - 13.6); c.lineTo(x - 2.2, y - 13.4); c.moveTo(x - 1.8, y - 15.6); c.quadraticCurveTo(x - 4.6, y - 16 + tip, x - 5.8, y - 12.8 + tip); c.lineTo(x - 0.8, y - 14.2); c.closePath(); });
  shape(ctx, fur, c => { c.moveTo(x - 2.8, y - 13.9); c.quadraticCurveTo(x + 0.4, y - 14.8, x + 3.4, y - 13.9); c.lineTo(x + 3.4, y - 12.7); c.quadraticCurveTo(x + 0.4, y - 13.6, x - 2.8, y - 12.6); c.closePath(); });
  ell(ctx, x - 5.8, y - 12.6 + tip, 1, 1, fur);   // the bobble
  if (INK) return;
  ell(ctx, x + 1.6, y - 12.9, 0.3, 0.32, '#1a1010'); ell(ctx, x + 2.2, y - 11.3, 0.7, 0.45, 'rgba(230,90,80,0.5)');   // a twinkle and a rosy cheek
  shape(ctx, N('#ffffff'), c => blob(c, [[x + 1, y - 11], [x + 2.6, y - 11.4], [x + 4.3, y - 10.6], [x + 2.6, y - 10.4]]));   // the moustache
  ell(ctx, x - 1.6, y - 5.6, 0.8, 2.2, 'rgba(255,255,255,0.18)');
  // the white fur down the front of his coat and round the hem
  ctx.fillStyle = fur; ctx.fillRect(x + 0.4, y - 6.2, 1.2, 2.8); ctx.fillRect(x + 0.4, y - 2.1, 1.2, 2.6);
}

/* ------------------------------------------------------------- the present */
// A green box with a red ribbon and a big bow, on a small striped parachute. "open": the lid flies
// off; "hat" 0..1: a Santa hat rises out of it.
function drawPresent(ctx, C) {
  const p = W.props.present;
  if (p.state === 'hidden') return;
  const night = W.time === 'night', N = c => night ? mixHex(c, '#0c1030', 0.3) : c;
  const box = N('#2f9a4a'), rib = N('#d8302a');
  drawChute(ctx, p.x, p.y - 4.6 * PROP_SCALE, p.chute || 0, night ? '#9a3a3a' : '#e04a3a');
  if (p.hat > 0.01) drawSantaHatSmall(ctx, p.x, p.y - (4.2 + p.hat * 3.4) * PROP_SCALE, PROP_SCALE * 0.95, Math.sin(W.t * 3) * 0.15);
  inked(ctx, () => scaled(ctx, p.x, p.y, () => {
    const b = c => c.rect(-3, -4.2, 6, 4.2);
    shape(ctx, lin(ctx, -3, 0, 3, 0, [[0, lit(box, 0.15)], [1, dim(box, 0.3)]]), b);
    shape(ctx, rib, c => c.rect(-0.55, -4.2, 1.1, 4.2));
    if (p.open) {
      // the lid, flung off to one side
      shape(ctx, lit(box, 0.1), c => { c.moveTo(3.4, 0); c.lineTo(4.4, -4.6); c.lineTo(5.6, -4.4); c.lineTo(4.6, 0.1); c.closePath(); });
      if (!INK) { ctx.fillStyle = 'rgba(10,20,10,0.6)'; ctx.fillRect(-3, -4.2, 6, 0.8); }
      return;
    }
    shape(ctx, lit(box, 0.2), c => c.rect(-3.4, -5, 6.8, 1.1));
    shape(ctx, rib, c => c.rect(-0.55, -5, 1.1, 1.1));
    // the bow
    shape(ctx, rib, c => { c.moveTo(0, -5); c.quadraticCurveTo(-3.2, -7.6, -2.4, -5.2); c.closePath(); c.moveTo(0, -5); c.quadraticCurveTo(3.2, -7.6, 2.4, -5.2); c.closePath(); });
    if (INK) return;
    ell(ctx, 0, -5.1, 0.6, 0.5, dim(rib, 0.2));
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(-2.6, -3.8, 1.4, 3.4);
  }));
}
// A little Santa hat at (x, y) (the middle of its fur band), k world units per unit; flop swings the tip.
function drawSantaHatSmall(ctx, x, y, k, flop = 0) {
  const night = W.time === 'night', N = c => night ? mixHex(c, '#0c1030', 0.3) : c;
  const red = N('#d42a22'), fur = N('#f6f2ea');
  inked(ctx, () => scaled(ctx, x, y, () => {
    shape(ctx, lin(ctx, -2, 0, 2, 0, [[0, lit(red, 0.15)], [1, dim(red, 0.3)]]), c => { c.moveTo(-2.4, 0); c.bezierCurveTo(-2, -3.6, 1.6, -4.4, 3.6 + flop * 3, -2.4 + flop); c.lineTo(3.2 + flop * 3, -1.4 + flop); c.quadraticCurveTo(1.6, -1.6, 2.4, 0); c.closePath(); });
    ell(ctx, 3.6 + flop * 3, -1.6 + flop, 0.8, 0.8, fur);
    shape(ctx, fur, c => { c.moveTo(-2.8, 0.7); c.quadraticCurveTo(0, -0.4, 2.8, 0.7); c.lineTo(2.8, -0.5); c.quadraticCurveTo(0, -1.6, -2.8, -0.5); c.closePath(); });
  }, k));
}

/* ------------------------------------------------------ Wilson's Santa hat */
// Drawn in head-sprite pixels like the other headwear (see headwear in wilson.js): a red cap flopping
// back over the hair, a fluffy white band round the forehead and a bobble that swings as he moves.
function santaHatHead(ctx, s, t) {
  const outline = (fill, w = 2) => { ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = '#140c08'; ctx.lineWidth = w; ctx.stroke(); };
  const cx = s.cx, cy = s.cy, sw = Math.sin(t * 2.6) * 6;
  const tip = { x: cx + s.rx + 58 + sw, y: cy + 18 + sw * 0.5 };
  ctx.beginPath(); ctx.moveTo(cx - s.rx + 4, cy - 10);
  ctx.bezierCurveTo(cx - 40, cy - 92, cx + 60, cy - 96, tip.x - 6, tip.y - 14);
  ctx.quadraticCurveTo(tip.x + 4, tip.y - 2, tip.x - 8, tip.y + 2);
  ctx.quadraticCurveTo(cx + 74, cy - 30, cx + s.rx + 4, cy - 14); ctx.closePath(); outline('#d42a22');
  ctx.save(); ctx.clip();
  ctx.fillStyle = 'rgba(90,10,10,0.35)'; ctx.beginPath(); ctx.ellipse(cx + 70, cy - 30, 60, 26, 0.5, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.beginPath(); ctx.ellipse(cx - 18, cy - 52, 26, 10, -0.5, 0, TAU); ctx.fill();
  ctx.restore();
  // the fur band
  ctx.beginPath(); ctx.moveTo(cx - s.rx - 8, cy + 6); ctx.quadraticCurveTo(cx, cy - 12, cx + s.rx + 8, cy - 2);
  ctx.lineTo(cx + s.rx + 8, cy - 22); ctx.quadraticCurveTo(cx, cy - 36, cx - s.rx - 8, cy - 16); ctx.closePath(); outline('#f6f2ea', 1.8);
  ctx.fillStyle = 'rgba(160,160,170,0.35)';
  for (let i = 0; i < 9; i++) { const u = i / 8, x = lerp(cx - s.rx, cx + s.rx, u); ctx.beginPath(); ctx.arc(x, lerp(cy - 4, cy - 10, u) - 4 * Math.sin(u * Math.PI), 3, 0, TAU); ctx.fill(); }
  // the bobble
  ctx.beginPath(); ctx.arc(tip.x - 4, tip.y + 4, 15, 0, TAU); outline('#f6f2ea', 1.8);
  ctx.fillStyle = 'rgba(160,160,170,0.35)'; ctx.beginPath(); ctx.arc(tip.x, tip.y + 8, 7, 0, TAU); ctx.fill();
}

/* ---------------------------------------------------------------- the sack */
// A big burlap sack tied at the neck with a gold cord, on a red and white parachute. It bulges here
// and there while something inside struggles ("wiggle"), stands round his legs ("worn"), or lies
// flat once it is empty.
function drawSack(ctx, C, front) {
  const p = W.props.sack;
  if (p.state === 'hidden' || !!p.worn !== !!front) return;
  const night = W.time === 'night', N = c => night ? mixHex(c, '#0c1030', 0.3) : c;
  const cloth = N('#b48a58'), gold = N('#e8b838'), k = PROP_SCALE * 1.15;
  if (p.worn) {
    // round his legs, its open top gathered at his waist in his fists
    const w = 4.6, h = 11.4, sway = Math.sin(W.t * 7) * 0.2;
    inked(ctx, () => scaled(ctx, p.x, p.y, () => {
      const bag = c => { c.moveTo(-w, -h); c.quadraticCurveTo(-w - 1.4, -h * 0.4, -w + 0.4 + sway, 0.4); c.quadraticCurveTo(0, 1.4, w - 0.4 + sway, 0.4); c.quadraticCurveTo(w + 1.4, -h * 0.4, w, -h); c.quadraticCurveTo(0, -h + 1.4, -w, -h); c.closePath(); };
      shape(ctx, lin(ctx, -w, 0, w, 0, [[0, dim(cloth, 0.25)], [0.5, cloth], [1, dim(cloth, 0.2)]]), bag);
      if (INK) return;
      within(ctx, bag, () => { ctx.strokeStyle = 'rgba(60,40,20,0.3)'; ctx.lineWidth = 0.12; for (let i = 0; i < 10; i++) { ctx.beginPath(); ctx.moveTo(-w, -h + i * 1.3); ctx.lineTo(w, -h + i * 1.3 + 0.2); ctx.stroke(); } });
      curve(ctx, 0.5, dim(cloth, 0.3), c => { c.moveTo(-w, -h); c.quadraticCurveTo(0, -h + 1.4, w, -h); });
    }, k));
    return;
  }
  drawChute(ctx, p.x, p.y - 13.4 * k, p.chute || 0, night ? '#9a3a3a' : '#e04a3a');
  inked(ctx, () => scaled(ctx, p.x, p.y, () => {
    if (p.empty) {
      shape(ctx, lin(ctx, 0, -3, 0, 0, [[0, cloth], [1, dim(cloth, 0.3)]]), c => blob(c, [[-6.4, 0], [-5.8, -2], [-2, -3], [2.6, -2.2], [6.8, -1], [7, 0]]));
      if (!INK) line(ctx, 6.4, -0.8, 8.4, -1.6, 0.3, gold);
      return;
    }
    const wg = p.wiggle || 0, t = W.t;
    const a = Math.sin(t * 11) * wg, b = Math.sin(t * 7.3 + 1) * wg, c2 = Math.sin(t * 13.1 + 2) * wg;
    const bag = c => blob(c, [[-5.4 + a * 0.6, 0], [-6.4 + a * 1.6, -5 + b], [-5 + b * 1.4, -10 + a], [-1.4, -12.6], [1.4, -12.6], [5.2 + c2 * 1.4, -10], [6.4 + c2 * 1.6, -4.6 + a], [5.4, 0]]);
    ctx.save(); ctx.rotate(a * 0.05);
    shape(ctx, lin(ctx, -6, -12, 6, 0, [[0, lit(cloth, 0.12)], [0.55, cloth], [1, dim(cloth, 0.3)]]), bag);
    // the gathered neck and a tuft of cloth above the cord
    shape(ctx, cloth, cc => { cc.moveTo(-1.2, -12.4); cc.lineTo(-2.2, -15); cc.quadraticCurveTo(0, -14, 2.2, -15.2); cc.lineTo(1.2, -12.4); cc.closePath(); });
    if (!INK) {
      within(ctx, bag, () => {
        ctx.strokeStyle = 'rgba(60,40,20,0.3)'; ctx.lineWidth = 0.12;
        for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.moveTo(-7, -12 + i * 1.1); ctx.lineTo(7, -12 + i * 1.1 + 0.3); ctx.stroke(); }
        ell(ctx, -2.4, -7, 2, 3.6, 'rgba(255,255,255,0.14)', -0.2);
        ctx.strokeStyle = 'rgba(60,40,20,0.35)'; ctx.lineWidth = 0.18;
        ctx.beginPath(); ctx.moveTo(-1, -12); ctx.quadraticCurveTo(-2.4, -7, -1.6, -1); ctx.stroke(); ctx.beginPath(); ctx.moveTo(1, -12); ctx.quadraticCurveTo(2.8, -6, 2.2, -1); ctx.stroke();
      });
      line(ctx, -1.8, -12.6, 1.8, -12.4, 0.6, gold);
      curve(ctx, 0.35, gold, cc => { cc.moveTo(1.6, -12.4); cc.quadraticCurveTo(3, -11.6, 2.6, -10.2); });
      text(ctx, 'X-MAS', 0.2, -5.8, 2, 'rgba(120,20,20,0.65)', 'Impact, sans-serif');
    }
    ctx.restore();
  }, k));
}
