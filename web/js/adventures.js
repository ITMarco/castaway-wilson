'use strict';
/* Castaway Wilson - props and effects for three adventures.

   Return to Sender (message-in-a-bottle):
     bottle   a green glass bottle with a cork and a rolled letter inside. It floats (move with
              "float"), lies on the sand, flies (drop), is held neck up in his fist, and rides on a
              dolphin's snout (move the dolphin with "grab": "bottle"). tweak: cork (0 in, 1 out: pops),
              scroll (0..1 the letter sliding out of the neck), tilt (radians, held).
     letter   the letter blown up in a balloon beside the bottle or his hand (like the phone's zoom).
              tweak: zoom (0..1), page ("pizza", "sos", "return"), fine (0..1 a magnifier over the
              small print), ink (0..1 the SOS written out stroke by stroke), stamp (0..1 a rubber stamp
              coming down hard).
   Help Wanted / Deja Vu (bottle-help, bottle-deja-vu): the same bottle with "empty": true (nothing
              inside, so he has to write the letter himself), and the letter's page "help": HELP!, a
              map of the island with the sea round it, an X out in the ocean ("mark" 0..1 draws the X
              after the rest, two strokes) and his signature, which "fine" puts under the magnifier.
   Dark and Stormy (storm-night):
     weather  "wind" (0..1, on the weather block) slants the rain and bends the palm.
     fx bolt  a lightning strike from the sky (or "from" a point, such as a little cloud) to "at".
     leaf     a palm frond. Held, it is an umbrella over his head; "flip" (0..1) turns it inside
              out; loose, it tumbles along a move path or falls with drop.
     wilson   tweak "soot" (0..1): scorched black, smoking gently (pair it with a surprised face).
   The Seagull Job (seagull-heist):
     gull2    a second gull, the same bird (move, tweak sit/hop/tilt, say/think "who": "gull2").
     mask     tweak a gull with "mask": true for a burglar's mask.
     swag     his captain's hat, snatched (W.hat goes to hair): grab it with a gull, drop it back;
              "worn": true puts it on the gull's head.
     gulls    tweak "ride": "trap" (and "seat" -1..1) to sit one on top of the crate, going where it goes.
     trap     a big upturned crate. tweak: prop (0..1 propped up on a stick), string (true: a line
              from the stick to his hand), lift (0..1 one edge lifted, by him), over (true: it sits
              over Wilson and goes where he goes, only his feet showing), rattle (0..1 shaking),
              push (true: it slides along in front of him, for walk with "anim": "push"). */

W.props.bottle = { kind: 'bottle', state: 'hidden', x: 0, y: 0, rot: 0, cork: 0, scroll: 0, tilt: 0, water: null };
W.props.letter = { kind: 'letter', state: 'hidden', x: 0, y: 0, rot: 0, zoom: 0, page: 'pizza', fine: 0, ink: 0, stamp: 0, mark: 0 };
W.props.leaf = { kind: 'leaf', state: 'hidden', x: 0, y: 0, rot: 0, flip: 0 };
W.props.swag = { kind: 'swag', state: 'hidden', x: 0, y: 0, rot: 0 };
W.props.trap = { kind: 'trap', state: 'hidden', x: 0, y: 0, rot: 0, prop: 0, string: false, lift: 0, over: false, rattle: 0 };
// Holding something up over his head (the palm-leaf umbrella): the near arm raised, elbow bent,
// eyes up at the sky. In the wind ("wind" > 0.3) he leans into it and the arm wobbles.
ANIMS.umbrella = t => { const w = W.weather.wind || 0; return { armR: 2.85 + 0.1 * w * Math.sin(t * 13), bendR: 0.3, wristR: 0.1, armL: 0.3 + 0.4 * w, bendL: 0.3, head: 0.35, lean: 0.06 * w * Math.sin(t * 3) - 0.05, eyes: 'open', mouth: w > 0.3 ? 'o' : 'flat' }; };
W.animals.gull2 = { kind: 'gull', visible: false, x: 0, y: 0, dir: 1, phase: 2, state: 'free', sit: 0, hurt: 0, daze: 0, bandage: 0, hop: false, tilt: 0, float: false, mask: false };
Object.assign(REST_HEIGHT, { bottle: 1.3, letter: 0, leaf: 0.4, swag: 0, trap: 0 });
const BOLTS = [];

function resetAdventures() {
  const P = W.props;
  Object.assign(P.bottle, { state: 'hidden', rot: 0, cork: 0, scroll: 0, tilt: 0, water: null, empty: false });
  Object.assign(P.letter, { state: 'hidden', zoom: 0, page: 'pizza', fine: 0, ink: 0, stamp: 0, mark: 0 });
  Object.assign(P.leaf, { state: 'hidden', rot: 0, flip: 0 });
  Object.assign(P.swag, { state: 'hidden', rot: 0 });
  Object.assign(P.trap, { state: 'hidden', rot: 0, prop: 0, string: false, lift: 0, over: false, rattle: 0, push: false });
  P.swag.worn = false;
  Object.assign(W.animals.gull2, { visible: false, sit: 0, hurt: 0, daze: 0, bandage: 0, hop: false, tilt: 0, float: false, mask: false, ride: null, seat: 0 });
  Object.assign(W.animals.gull, { mask: false, ride: null, seat: 0 });
  W.weather.wind = 0; W.wilson.soot = 0;
  BOLTS.length = 0;
}

function updateAdventures(dt) {
  const P = W.props, g = W.wilson;
  W.animals.gull2.phase += dt * 12.2;
  // a bottle on a dolphin's snout, a hat in a gull's beak
  const b = P.bottle;
  if (b.state === 'dolphin') { const a = W.animals.dolphin, k = a.k || PROP_SCALE; b.x = a.x + a.dir * 8.4 * k; b.y = a.y - 0.6 * k + Math.sin((a.ang || 0)) * a.dir * 8 * k; }
  for (const key of ['swag', 'fish', 'sandwich']) {
    const p = P[key], a = W.animals[p.state];
    if (!a || a.kind !== 'gull') continue;
    const k = a.k || PROP_SCALE, sit = (a.sit || 0) >= 0.5;
    // worn: the hat on its head (a gull in a captain's hat); otherwise in its bill
    if (p.worn) { p.x = a.x + a.dir * 4.6 * k; p.y = a.y + (sit ? -6.9 : -3.3) * k; }
    else { p.x = a.x + a.dir * (sit ? 6.6 : 5.8) * k; p.y = a.y + (sit ? -4.2 : 0.6) * k; }
  }
  // gulls riding on top of the crate ("ride": "trap", "seat": -1..1 along the top)
  const tr = P.trap;
  for (const key of ['gull', 'gull2']) {
    const a = W.animals[key];
    if (a.ride === 'trap' && tr.state !== 'hidden') { a.x = tr.x + (a.seat || 0) * TRAP_W * 0.35 * PROP_SCALE; a.y = tr.y - TRAP_H * PROP_SCALE - Math.abs(Math.sin(W.t * 19)) * 0.6 * (tr.rattle || 0) + (g.anim === 'walk' ? -Math.abs(Math.sin(g.walkPhase || 0)) * 0.8 : 0); }
  }
  if (P.swag.state !== 'hidden') P.swag.rot = Math.sin(W.t * 6) * 0.25;
  // the crate over Wilson goes where he goes; pushed, it goes in front of him
  if (tr.over) { tr.x = g.x; tr.y = GROUND - 1.4; }
  else if (tr.push && tr.state !== 'hidden') { tr.x = g.x + (g.dir || 1) * (TRAP_W / 2 * PROP_SCALE + 5); tr.y = GROUND + 0.3; }
  // scorched: a wisp of smoke off his head now and then
  if ((g.soot || 0) > 0.2 && !g.away && g.rig && g.rig.head && rnd() < dt * 4 * g.soot) {
    const h = g.rig.head; W.parts.push({ k: 'smoke', x: h.x + (rnd() - 0.5) * 6, y: h.y - 4 * WILSON_SCALE, vx: (rnd() - 0.5) * 4, vy: -9, g: 0, life: 1.2, max: 1.2 });
  }
  for (let i = BOLTS.length - 1; i >= 0; i--) { BOLTS[i].life -= dt; if (BOLTS[i].life <= 0) BOLTS.splice(i, 1); }
}

/* ------------------------------------------------------------------- lightning */
// fx('bolt', at): a jagged bolt from the sky (or from at.from) down to the point, with a branch or two,
// a white flash over the scene and sparks where it lands.
function addBolt(at) {
  const from = at.from || { x: at.x + (rnd() - 0.5) * 30, y: view.top - 4 };
  const pts = [], n = 9;
  for (let i = 0; i <= n; i++) {
    const u = i / n, j = i === 0 || i === n ? 0 : (rnd() - 0.5) * (at.small ? 3 : 9);
    pts.push({ x: lerp(from.x, at.x, u) + j, y: lerp(from.y, at.y, u) });
  }
  const branches = [];
  for (let k = 0; k < (at.small ? 1 : 3); k++) {
    const i = 2 + Math.floor(rnd() * (n - 4)), p0 = pts[i], dir = rnd() < 0.5 ? -1 : 1, br = [p0];
    for (let s = 1; s <= 3; s++) br.push({ x: p0.x + dir * s * (3 + rnd() * 3), y: p0.y + s * (3 + rnd() * 3) });
    branches.push(br);
  }
  BOLTS.push({ pts, branches, life: 0.45, max: 0.45, small: !!at.small });
  W.weather.flash = Math.max(W.weather.flash || 0, at.small ? 0.08 : 0.3);
  for (let i = 0; i < (at.small ? 6 : 12); i++) { const a = -Math.PI * rnd(); W.parts.push({ k: 'spark', x: at.x, y: at.y, vx: Math.cos(a) * 40 * rnd(), vy: Math.sin(a) * 40 * rnd(), g: 60, life: 0.5 + rnd() * 0.4, max: 0.9, col: rnd() < 0.5 ? '#fff6b0' : '#ffffff' }); }
  for (let i = 0; i < 3; i++) W.parts.push({ k: 'smoke', x: at.x + (rnd() - 0.5) * 3, y: at.y, vx: (rnd() - 0.5) * 4, vy: -8, g: 0, life: 1.6, max: 1.6 });
}
function drawBolts(ctx) {
  for (const b of BOLTS) {
    const on = (b.life / b.max) > 0.25 || Math.sin(b.life * 90) > 0;   // it flickers out
    if (!on) continue;
    const path = pts => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); };
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (const [w, col] of [[b.small ? 2.4 : 4.2, 'rgba(160,190,255,0.25)'], [b.small ? 1.2 : 2, 'rgba(210,225,255,0.7)'], [b.small ? 0.5 : 0.8, '#ffffff']]) {
      ctx.strokeStyle = col; ctx.lineWidth = w; path(b.pts); ctx.stroke();
      ctx.lineWidth = w * 0.6; for (const br of b.branches) { path(br); ctx.stroke(); }
    }
    ctx.restore();
  }
}

/* -------------------------------------------------------------------- the bottle */
// Local units (at PROP_SCALE) along +x from the base to the cork, about 6 long.
function bottleShape(c) {
  c.moveTo(-3, -1.05); c.lineTo(1.2, -1.05); c.quadraticCurveTo(1.9, -1.05, 2.2, -0.42); c.lineTo(3.05, -0.4);
  c.lineTo(3.05, 0.4); c.lineTo(2.2, 0.42); c.quadraticCurveTo(1.9, 1.05, 1.2, 1.05); c.lineTo(-3, 1.05);
  c.quadraticCurveTo(-3.25, 0, -3, -1.05); c.closePath();
}
function drawBottleAt(ctx, C, x, y, rot, p, k = PROP_SCALE) {
  const night = W.time === 'night', glass = night ? '#2a5a46' : '#3f9a6a', paper = night ? '#a89c80' : '#f1e3bf';
  inked(ctx, () => scaled(ctx, x, y, () => {
    ctx.rotate(rot);
    // the letter sliding out of the neck
    const sc = clamp(p.scroll || 0, 0, 1);
    if (sc > 0.01 && !p.empty) shape(ctx, paper, c => { c.rect(1.4 + sc * 3.6, -0.32, 2.4, 0.64); });
    if ((p.cork || 0) < 0.5) shape(ctx, night ? '#7a5a3a' : '#b58650', c => { c.moveTo(2.95, -0.48); c.lineTo(3.75, -0.42); c.lineTo(3.75, 0.42); c.lineTo(2.95, 0.48); c.closePath(); });
    if (INK) { shape(ctx, glass, bottleShape); return; }
    ctx.globalAlpha = 0.82; shape(ctx, lin(ctx, 0, -1.1, 0, 1.1, [[0, lit(glass, 0.35)], [0.45, glass], [1, dim(glass, 0.35)]]), bottleShape); ctx.globalAlpha = 1;
    within(ctx, bottleShape, () => {
      // the rolled letter inside, tied with a red ribbon
      if (sc < 0.99 && !p.empty) { ctx.globalAlpha = 0.85; rect(ctx, -2.3 + sc * 3.6, -0.55, 3.2, 1.1, paper); ctx.globalAlpha = 1; rect(ctx, -0.9 + sc * 3.6, -0.55, 0.35, 1.1, night ? '#803030' : '#d23a3a'); }
      // a little sand and seawater in the bottom, shine along the top
      ell(ctx, -1.2, 0.95, 2.2, 0.35, 'rgba(230,210,150,0.55)');
      curve(ctx, 0.28, 'rgba(255,255,255,0.75)', c => { c.moveTo(-2.6, -0.65); c.lineTo(1.1, -0.65); });
      curve(ctx, 0.12, 'rgba(255,255,255,0.5)', c => { c.moveTo(1.6, -0.55); c.quadraticCurveTo(2, -0.4, 2.9, -0.25); });
    });
    if ((p.cork || 0) < 0.5) curve(ctx, 0.08, 'rgba(60,40,20,0.6)', c => { c.moveTo(3.3, -0.4); c.lineTo(3.3, 0.4); });
  }, k));
}
function bottleRot(p) {
  if (p.state === 'held') { const d = W.wilson.rig.d || 1; return d > 0 ? -1.15 + (p.tilt || 0) : Math.PI + 1.15 - (p.tilt || 0); }
  if (p.state === 'dolphin') { const a = W.animals.dolphin; return a.dir > 0 ? -1.2 : Math.PI + 1.2; }
  if (p.state === 'float' || p.water) return -0.25 + Math.sin(W.t * 1.7) * 0.18;
  return p.rot || 0;
}
// Where the bottle's neck is, for the cork popping and the letter balloon.
function bottleNeck() {
  const p = W.props.bottle, at = bottleAt(), r = bottleRot(p), k = PROP_SCALE;
  return { x: at.x + Math.cos(r) * 3.3 * k, y: at.y + Math.sin(r) * 3.3 * k };
}
function bottleAt() {
  const p = W.props.bottle;
  if (p.state === 'held') { const h = W.wilson.rig.armR.e; return { x: h.x, y: h.y - 0.6 }; }
  return { x: p.x, y: p.y };
}
function drawBottle(ctx, C) {
  const p = W.props.bottle;
  if (p.state === 'hidden' || !drawNow(p)) return;
  const at = bottleAt(), wet = p.state === 'float' || p.water;
  ctx.save();
  if (wet) { ctx.beginPath(); ctx.rect(view.left, view.top, view.vw, p.y + 0.5 - view.top); ctx.clip(); }
  drawBottleAt(ctx, C, at.x, at.y, bottleRot(p), p);
  ctx.restore();
  if (wet && !INK) { ctx.globalAlpha = 0.7; ell(ctx, p.x, p.y + 0.6, 5.5, 0.8, C.foam); ctx.globalAlpha = 1; }
  // a glint now and then, so it catches the eye out on the water
  if (!p.glintT || W.t > p.glintT) { p.glintT = W.t + 1.6 + rnd() * 1.5; p.glintOn = W.t; }
  const gt = W.t - (p.glintOn || -9);
  if (gt < 0.35 && p.state !== 'held') { const s = Math.sin(gt / 0.35 * Math.PI); ctx.globalAlpha = s; star(ctx, at.x - 1, at.y - 1.8, 1.6 * s + 0.2, '#ffffff'); ctx.globalAlpha = 1; }
}

/* ------------------------------------------------------------------ the letter */
const LT_W = 58, LT_H = 40;
function drawLetter(ctx, C) {
  const p = W.props.letter, k = ease(clamp(p.zoom || 0, 0, 1));
  if (k < 0.02 || INK) return;
  const b = W.props.bottle, src = b.state !== 'hidden' ? bottleNeck() : anchor('wilson.hand');
  const side = src.x < (view.left + view.right) / 2 ? 1 : -1, w = LT_W * k, h = LT_H * k;
  const cx = clamp(src.x + side * (w / 2 + 16), view.left + w / 2 + 3, view.right - w / 2 - 3);
  const cy = clamp(src.y - h / 2 - 10, view.top + h / 2 + 3, view.bottom - h / 2 - 3);
  // the cone from the bottle to the balloon
  const ex = cx - side * w / 2;
  ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.strokeStyle = 'rgba(20,24,30,0.55)'; ctx.lineWidth = 0.4;
  ctx.beginPath(); ctx.moveTo(src.x, src.y); ctx.lineTo(ex, cy - h * 0.3); ctx.lineTo(ex, cy + h * 0.3); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(ex, cy - h * 0.3); ctx.lineTo(src.x, src.y); ctx.lineTo(ex, cy + h * 0.3); ctx.stroke();
  ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k); ctx.rotate(-0.03 * side);
  drawLetterPaper(ctx, p);
  ctx.restore();
}
// The sheet itself, LT_W x LT_H around (0, 0): old paper, curled at the top and bottom like it has
// been rolled up in a bottle for months.
function drawLetterPaper(ctx, p) {
  const night = W.time === 'night', w = LT_W, h = LT_H;
  const paper = night ? '#cfc2a0' : '#f6ead0', edge = night ? '#8a7a58' : '#c9a86a';
  const sheet = c => { c.moveTo(-w / 2, -h / 2 + 2); c.quadraticCurveTo(0, -h / 2 - 1.5, w / 2, -h / 2 + 2); c.lineTo(w / 2, h / 2 - 2); c.quadraticCurveTo(0, h / 2 + 1.5, -w / 2, h / 2 - 2); c.closePath(); };
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.save(); ctx.translate(1.2, 1.2); ctx.beginPath(); sheet(ctx); ctx.fill(); ctx.restore();
  ctx.beginPath(); sheet(ctx); ctx.fillStyle = paper; ctx.fill();
  ctx.save(); ctx.beginPath(); sheet(ctx); ctx.clip();
  const g = ctx.createRadialGradient(0, 0, h * 0.2, 0, 0, w * 0.7); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, night ? 'rgba(90,70,40,0.45)' : 'rgba(170,120,50,0.35)');
  ctx.fillStyle = g; ctx.fillRect(-w / 2, -h / 2 - 2, w, h + 4);
  // the curl: rolled-up ends
  for (const s of [-1, 1]) { const y = s * (h / 2 - 1.2); ctx.fillStyle = s < 0 ? 'rgba(255,255,255,0.35)' : 'rgba(120,90,40,0.25)'; ctx.fillRect(-w / 2, y - 1.2, w, 2.4); }
  // a water stain
  ctx.fillStyle = night ? 'rgba(110,90,60,0.25)' : 'rgba(190,150,80,0.22)'; ctx.beginPath(); ctx.ellipse(w * 0.3, h * 0.22, 6, 4, 0.4, 0, TAU); ctx.fill();
  if (p.page === 'pizza') letterPizza(ctx, p, w, h); else if (p.page === 'help') letterHelp(ctx, p, w, h); else letterSos(ctx, p, w, h);
  ctx.restore();
  ctx.beginPath(); sheet(ctx); ctx.strokeStyle = edge; ctx.lineWidth = 0.6; ctx.stroke();
  if (p.page === 'return') letterStamp(ctx, p);
}
function ltText(ctx, s, x, y, size, col, font = 'Impact, sans-serif', align = 'center', bold = '') {
  ctx.fillStyle = col; ctx.font = `${bold}${size}px ${font}`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y);
}
// A takeaway flyer: PIZZA PALACE, a slice, "WE DELIVER ANYWHERE!*", and the small print.
function letterPizza(ctx, p, w, h) {
  const red = '#c8281e', ink = '#2a1a10';
  ltText(ctx, 'PIZZA PALACE', 4, -h / 2 + 7, 7.2, red);
  ltText(ctx, '\u2605 \u2605 \u2605 \u2605 \u2605', 4, -h / 2 + 12.2, 3, '#d89a1a', 'Arial, sans-serif');
  // the slice
  ctx.save(); ctx.translate(-w / 2 + 11, 2); ctx.rotate(-0.25);
  const slice = c => { c.moveTo(0, 10); c.lineTo(-7.5, -7); c.quadraticCurveTo(0, -10, 7.5, -7); c.closePath(); };
  ctx.beginPath(); slice(ctx); ctx.fillStyle = '#f2c44e'; ctx.fill(); ctx.lineWidth = 0.6; ctx.strokeStyle = ink; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-7.5, -7); ctx.quadraticCurveTo(0, -10, 7.5, -7); ctx.quadraticCurveTo(0, -12.6, -7.5, -7); ctx.fillStyle = '#c47a2c'; ctx.fill(); ctx.stroke();
  for (const [x, y] of [[-2.5, -3.5], [2.6, -4.2], [0, 1.5], [-1.2, 5.6], [3, -0.5]]) { ctx.beginPath(); ctx.arc(x, y, 1.3, 0, TAU); ctx.fillStyle = '#c83a2a'; ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.arc(x - 0.4, y - 0.4, 0.4, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = '#f7e2a0'; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(0, 10); ctx.quadraticCurveTo(0.6, 13, -0.4, 15); ctx.stroke();   // a string of cheese
  ctx.restore();
  ltText(ctx, 'WE DELIVER', 9, -2.5, 6, ink);
  ltText(ctx, 'ANYWHERE!*', 9, 4.5, 7, red);
  ltText(ctx, '30 min or it\u2019s FREE', 9, 10.5, 3, ink, 'Arial, sans-serif', 'center', 'bold ');
  ltText(ctx, '*except islands', w / 2 - 4, h / 2 - 4.5, 1.6, ink, 'Arial, sans-serif', 'right');
  // the magnifier over the small print
  const f = ease(clamp(p.fine || 0, 0, 1));
  if (f > 0.02) {
    const mx = lerp(w / 2 + 14, w / 2 - 15, f), my = lerp(h / 2 + 10, h / 2 - 9, f), R = 9;
    ctx.save(); ctx.beginPath(); ctx.arc(mx, my, R, 0, TAU); ctx.fillStyle = '#fbf3dc'; ctx.fill(); ctx.clip();
    ltText(ctx, '*except', mx - 0.6, my - 2.6, 4.6, red, 'Impact, sans-serif');
    ltText(ctx, 'islands', mx - 0.6, my + 2.8, 4.6, red, 'Impact, sans-serif');
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(mx - 4, my - 4, 3.5, 1.6, -0.7, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(mx, my, R, 0, TAU); ctx.stroke();
    ctx.strokeStyle = '#8a5a2a'; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(mx + R * 0.72, my + R * 0.72); ctx.lineTo(mx + R * 1.5, my + R * 1.5); ctx.stroke();
  }
}
// The back of the flyer: his SOS in charcoal, written out stroke by stroke (ink 0..1), the island
// and himself waving, and PLEASE underlined twice.
function letterSos(ctx, p, w, h) {
  const ink = Math.max(p.page === 'return' ? 1 : 0, clamp(p.ink || 0, 0, 1)), col = '#2b2622';
  ctx.save(); ctx.beginPath(); ctx.rect(-w / 2, -h / 2 - 2, w * ink, h + 4); ctx.clip();
  ctx.save(); ctx.translate(-3, -6); ctx.rotate(-0.06);
  ltText(ctx, 'S.O.S.', 0, 0, 15, col, '"Comic Sans MS", "Segoe Print", cursive', 'center', 'bold ');
  ctx.restore();
  ltText(ctx, 'PLEASE!!', -6, 9, 6, col, '"Comic Sans MS", "Segoe Print", cursive', 'center', 'bold ');
  ctx.strokeStyle = col; ctx.lineWidth = 0.6; ctx.lineCap = 'round';
  for (const dy of [12.6, 14]) { ctx.beginPath(); ctx.moveTo(-17, dy); ctx.quadraticCurveTo(-6, dy + 0.8, 5, dy - 0.4); ctx.stroke(); }
  // the island, the palm, and a little man waving his arms
  ctx.save(); ctx.translate(w / 2 - 12, h / 2 - 9); ctx.lineWidth = 0.55;
  ctx.beginPath(); ctx.ellipse(0, 2, 8, 2.2, 0, Math.PI, TAU); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-10, 2.2); for (let i = 0; i < 5; i++) ctx.quadraticCurveTo(-8 + i * 4, 3.4, -6 + i * 4, 2.2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(3, 0.5); ctx.quadraticCurveTo(4, -5, 2.5, -9); ctx.stroke();
  for (const a of [-2.6, -1.9, -1.2, -0.5]) { ctx.beginPath(); ctx.moveTo(2.5, -9); ctx.quadraticCurveTo(2.5 + Math.cos(a) * 3, -9 + Math.sin(a) * 3 - 1, 2.5 + Math.cos(a) * 5, -9 + Math.sin(a) * 4 + 1.5); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(-3, -5.2, 1, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-3, -4.2); ctx.lineTo(-3, -1.4); ctx.moveTo(-3, -1.4); ctx.lineTo(-4.2, 0.4); ctx.moveTo(-3, -1.4); ctx.lineTo(-1.8, 0.4);
  const wv = Math.sin(W.t * 8) * 0.6; ctx.moveTo(-3, -3.6); ctx.lineTo(-5, -6 + wv); ctx.moveTo(-3, -3.6); ctx.lineTo(-1, -6 - wv); ctx.stroke();
  ctx.restore();
  ctx.restore();
}
// His own cry for help, on a clean sheet from the briefcase: HELP! in charcoal, a map of the island
// (palm, waves, a little man), an X out in the ocean (mark 0..1, after the rest) and his signature,
// which a magnifier finds (fine 0..1) when the letter comes back to him.
function letterHelp(ctx, p, w, h) {
  const ink = clamp(p.ink || 0, 0, 1), col = '#2b2622', hand = '"Comic Sans MS", "Segoe Print", cursive';
  ctx.save(); ctx.beginPath(); ctx.rect(-w / 2, -h / 2 - 2, w * ink, h + 4); ctx.clip();
  ctx.save(); ctx.translate(-13, -8); ctx.rotate(-0.08);
  ltText(ctx, 'HELP!', 0, 0, 9, col, hand, 'center', 'bold ');
  ctx.restore();
  ctx.strokeStyle = col; ctx.lineWidth = 0.6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-25, 0.6); ctx.quadraticCurveTo(-14, 0, -3, -1.6); ctx.stroke();
  ltText(ctx, '\u2014 Wilson', -16, 12, 4.2, col, hand);
  // the map: a frame, the sea in waves, the island with its palm, a compass arrow
  ctx.save(); ctx.translate(13, 1); ctx.lineWidth = 0.45;
  ctx.setLineDash([1.2, 0.8]); rrect(ctx, -14, -15, 28, 30, 1.5); ctx.stroke(); ctx.setLineDash([]);
  for (const [x, y] of [[-9, -10], [-1, -12], [-10, 9], [3, 12], [9, 1], [-4, 12.5]]) { ctx.beginPath(); ctx.moveTo(x - 1.6, y); ctx.quadraticCurveTo(x - 0.8, y - 0.9, x, y); ctx.quadraticCurveTo(x + 0.8, y + 0.9, x + 1.6, y); ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(-2, 4, 7, 2.6, 0, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-0.5, 3.4); ctx.quadraticCurveTo(0.4, -1, -1, -4.6); ctx.stroke();
  for (const a of [-2.7, -2, -1.2, -0.4]) { ctx.beginPath(); ctx.moveTo(-1, -4.6); ctx.quadraticCurveTo(-1 + Math.cos(a) * 2.4, -5.6 + Math.sin(a) * 2.4, -1 + Math.cos(a) * 4.2, -4.6 + Math.sin(a) * 3.2 + 1.4); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(-4.4, 1, 0.6, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-4.4, 1.6); ctx.lineTo(-4.4, 3.4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, 12); ctx.lineTo(10, 8); ctx.lineTo(9.2, 9.2); ctx.moveTo(10, 8); ctx.lineTo(10.8, 9.2); ctx.stroke();
  ltText(ctx, 'N', 10, 6.4, 2.2, col, 'Arial, sans-serif', 'center', 'bold ');
  ctx.restore();
  ctx.restore();
  // the X, out in the ocean, with a flourish: two strokes, a ring round it
  const m = clamp(p.mark || 0, 0, 1);
  if (m > 0) {
    const x = 18.5, y = -7, s1 = clamp(m * 2.4, 0, 1), s2 = clamp(m * 2.4 - 1, 0, 1), s3 = clamp(m * 2.4 - 1.6, 0, 0.8) / 0.8;
    ctx.strokeStyle = '#b8241c'; ctx.lineWidth = 1.1; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 2.4, y - 2.4); ctx.lineTo(x - 2.4 + 4.8 * s1, y - 2.4 + 4.8 * s1); ctx.stroke();
    if (s2 > 0) { ctx.beginPath(); ctx.moveTo(x + 2.4, y - 2.4); ctx.lineTo(x + 2.4 - 4.8 * s2, y - 2.4 + 4.8 * s2); ctx.stroke(); }
    if (s3 > 0) { ctx.lineWidth = 0.45; ctx.beginPath(); ctx.ellipse(x, y, 4.2, 3.6, 0, -1.4, -1.4 + TAU * s3); ctx.stroke(); }
  }
  // the magnifier over the signature
  const f = ease(clamp(p.fine || 0, 0, 1));
  if (f > 0.02) {
    const mx = lerp(-w / 2 - 12, -15, f), my = lerp(h / 2 + 10, 11.5, f), R = 8.5;
    ctx.save(); ctx.beginPath(); ctx.arc(mx, my, R, 0, TAU); ctx.fillStyle = '#fbf3dc'; ctx.fill(); ctx.clip();
    ltText(ctx, 'Wilson', mx, my + 0.4, 5.4, col, hand, 'center', 'bold ');
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(mx - 4, my - 4, 3.5, 1.6, -0.7, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(mx, my, R, 0, TAU); ctx.stroke();
    ctx.strokeStyle = '#8a5a2a'; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(mx + R * 0.72, my + R * 0.72); ctx.lineTo(mx + R * 1.5, my + R * 1.5); ctx.stroke();
  }
}
// RETURN TO SENDER, in red, slammed on at an angle (stamp 0..1: it comes down from big and faint).
function letterStamp(ctx, p) {
  const s = clamp(p.stamp || 0, 0, 1); if (s < 0.01) return;
  const k = lerp(2.4, 1, ease(Math.min(1, s * 1.25))), a = Math.min(1, s * 1.6);
  ctx.save(); ctx.translate(4, 2); ctx.rotate(-0.2); ctx.scale(k, k); ctx.globalAlpha = a * 0.88;
  const red = '#d0221a';
  ctx.strokeStyle = red; ctx.lineWidth = 1.2; rrect(ctx, -20, -7.5, 40, 15, 2); ctx.stroke();
  ctx.lineWidth = 0.45; rrect(ctx, -18.6, -6.1, 37.2, 12.2, 1.4); ctx.stroke();
  ltText(ctx, 'RETURN TO', 0, -2.4, 5.6, red);
  ltText(ctx, 'SENDER', 0, 2.6, 5.6, red);
  ltText(ctx, 'INSUFFICIENT POSTAGE', 0, 6.6, 1.9, red, 'Arial, sans-serif', 'center', 'bold ');
  // the stamp's ink is patchy
  ctx.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 26; i++) { ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.arc(-19 + seeded(i + 3100) * 38, -7 + seeded(i + 3200) * 14, 0.4 + seeded(i + 3300) * 0.9, 0, TAU); ctx.fill(); }
  ctx.restore();
}

/* ---------------------------------------------------------------- the palm leaf */
// The frond as an umbrella, side on: a broad arch of leaf (w half-span, h how high it bows; a
// negative h is the arch blown inside out), split into fingers along its lower edge like a real
// palm leaf, with the midrib along the top and the stem coming down from the middle.
function drawCanopy(ctx, w, h, wob = 0) {
  const night = W.time === 'night', green = night ? '#4a8a4c' : '#5aac3c', dark = night ? '#2a5a34' : '#2f7a2a';
  const th = 3.2 + Math.abs(h) * 0.12;   // how thick the leaf looks from the side
  const top = u => ({ x: lerp(-w, w, u), y: -h * Math.sin(u * Math.PI) + Math.sin(u * 9 + W.t * 11) * wob });
  const outline = c => {
    for (let i = 0; i <= 24; i++) { const q = top(i / 24); i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y); }
    // back along the lower edge in fingers: the leaf is split nearly to the rib
    for (let i = 24; i >= 0; i--) { const u = i / 24, q = top(u), f = i % 2 ? th * 1.25 : th * 0.35; c.lineTo(q.x + (u - 0.5) * 1.2, q.y + f + (1 - Math.sin(u * Math.PI)) * th * 0.5); }
    c.closePath();
  };
  shape(ctx, lin(ctx, 0, -Math.max(h, 0) - 2, 0, Math.max(-h, 0) + th + 2, [[0, lit(green, 0.18)], [0.6, green], [1, dim(green, 0.25)]]), outline);
  if (INK) return;
  // the midrib along the top, and veins out to each finger
  curve(ctx, 0.45, night ? '#8a8a50' : '#d8c870', c => { for (let i = 0; i <= 24; i++) { const q = top(i / 24); i ? c.lineTo(q.x, q.y + 0.3) : c.moveTo(q.x, q.y + 0.3); } });
  for (let i = 1; i < 24; i += 2) { const u = i / 24, q = top(u); curve(ctx, 0.14, dark, c => { c.moveTo(q.x, q.y + 0.4); c.lineTo(q.x + (u - 0.5) * 1.1, q.y + th * 1.1); }); }
}
function drawLeaf(ctx, C) {
  const p = W.props.leaf;
  if (p.state === 'hidden' || !drawNow(p)) return;
  const wind = W.weather.wind || 0;
  if (p.state === 'held') {
    // the stem up from his fist, the leaf arching over his head; "flip" blows it inside out
    const h = W.wilson.rig.armR.e, head = W.wilson.rig.head, f = ease(clamp(p.flip || 0, 0, 1));
    const top = { x: lerp(h.x, head.x, 0.35), y: Math.min(h.y, head.y) - 6 * WILSON_SCALE };
    inked(ctx, () => {
      line(ctx, h.x, h.y, top.x, top.y + 1, 0.9, W.time === 'night' ? '#8a8a50' : '#b8a85a');
      ctx.save(); ctx.translate(top.x, top.y); ctx.rotate(Math.sin(W.t * 6) * 0.08 * wind - 0.1 * wind);
      drawCanopy(ctx, 15 + 2 * f, lerp(7, -6, f), 0.25 * wind);
      ctx.restore();
    });
    return;
  }
  inked(ctx, () => { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot || 0); drawCanopy(ctx, 15, 5, 0.4 * wind); ctx.restore(); });
}

/* ------------------------------------------------------------ his stolen hat */
function drawSwag(ctx, C) {
  const p = W.props.swag;
  if (p.state === 'hidden' || !CHAR || !CHAR.captainHat || !CHAR.captainHat.img) return;
  const H = CHAR.captainHat, u = CHAR.u * 1.05;
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot || 0); ctx.scale(u, u);
  ctx.drawImage(W.time === 'night' ? tinted(H.img, `brightness(${CHAR_NIGHT})`) : H.img, -H.w / 2, -H.h * 0.75);
  ctx.restore();
}

/* ------------------------------------------------------------------ the crate trap */
// A big slatted crate, open side down. Local units at PROP_SCALE: 15 wide, 11 high, around the
// middle of its bottom edge.
const TRAP_W = 15, TRAP_H = 11;
function trapAngle(p) { return -Math.max(clamp(p.prop || 0, 0, 1) * 0.3, clamp(p.lift || 0, 0, 1) * 0.5); }
function drawTrap(ctx, C) {
  const p = W.props.trap;
  if (p.state === 'hidden') return;
  const night = W.time === 'night', wood = night ? '#6a5236' : '#c0904e', k = PROP_SCALE;
  const g = W.wilson, ang = trapAngle(p), rat = clamp(p.rattle || 0, 0, 1);
  const shake = rat ? Math.sin(W.t * 38) * 0.5 * rat : 0, hop = rat ? Math.abs(Math.sin(W.t * 19)) * 0.6 * rat : 0;
  // which way it opens: the raised edge is the one away from Wilson's hiding place (to the left)
  const hingeX = TRAP_W / 2;
  // his feet under it, walking
  if (p.over && !INK) {
    const ph = g.walkPhase || 0, walking = g.anim === 'walk' || g.anim === 'run';
    for (const s of [-1, 1]) {
      const lift = walking ? Math.max(0, Math.sin(ph + (s > 0 ? Math.PI : 0))) * 1.4 : 0;
      const fx0 = p.x + s * 3 + (walking ? Math.cos(ph + (s > 0 ? Math.PI : 0)) * 1.6 : 0);
      inked(ctx, () => { ell(ctx, fx0 + (g.dir || 1) * 1.2, GROUND - 0.6 - lift, 2.4, 1.1, night ? '#9a7060' : '#e0a37a'); });
    }
  }
  inked(ctx, () => scaled(ctx, p.x + shake, p.y - hop, () => {
    ctx.translate(hingeX, 0); ctx.rotate(ang); ctx.translate(-hingeX, 0);
    const box = c => c.rect(-TRAP_W / 2, -TRAP_H, TRAP_W, TRAP_H);
    shape(ctx, lin(ctx, 0, -TRAP_H, 0, 0, [[0, lit(wood, 0.12)], [1, dim(wood, 0.22)]]), box);
    if (INK) return;
    within(ctx, box, () => {
      // slats with gaps you can see through, the inside shadowed
      for (let i = 0; i < 5; i++) { const y = -TRAP_H + 0.4 + i * 2.15; ctx.fillStyle = 'rgba(40,24,10,0.55)'; ctx.fillRect(-TRAP_W / 2, y + 1.6, TRAP_W, 0.45); }
      for (let i = 0; i < 20; i++) { const x = -TRAP_W / 2 + seeded(i + 2700) * TRAP_W, y = -TRAP_H + seeded(i + 2750) * TRAP_H; curve(ctx, 0.08, dim(wood, 0.35), c => { c.moveTo(x, y); c.lineTo(x + 1.2, y + 0.05); }); }
      ctx.fillStyle = dim(wood, 0.3); ctx.fillRect(-TRAP_W / 2, -TRAP_H, 1, TRAP_H); ctx.fillRect(TRAP_W / 2 - 1, -TRAP_H, 1, TRAP_H);
      curve(ctx, 0.35, dim(wood, 0.35), c => { c.moveTo(-TRAP_W / 2 + 1, -TRAP_H + 0.6); c.lineTo(TRAP_W / 2 - 1, -0.6); c.moveTo(-TRAP_W / 2 + 1, -0.6); c.lineTo(TRAP_W / 2 - 1, -TRAP_H + 0.6); });
    });
    text(ctx, 'BANANAS', 0, -TRAP_H / 2, 2.4, 'rgba(60,30,10,0.6)', 'Impact, sans-serif');
    for (const [x, y] of [[-6.8, -10.3], [6.8, -10.3], [-6.8, -0.7], [6.8, -0.7]]) ell(ctx, x, y, 0.22, 0.22, '#3a3030');
  }));
  // the stick holding up the raised edge, and the string from it to his hand
  const pr = clamp(p.prop || 0, 0, 1);
  if (pr > 0.05 && !p.over) {
    const ex = p.x + (hingeX + Math.cos(ang + Math.PI) * TRAP_W) * k, ey = p.y + Math.sin(ang + Math.PI) * TRAP_W * k;
    inked(ctx, () => line(ctx, ex + 1.2, GROUND, ex + 0.7, ey + 0.3, 0.9, night ? '#6a5236' : '#9a6a3a'));
    if (p.string && !INK) {
      const h = anchor('wilson.hand'), sx = ex + 1, sy = GROUND - 1, mx = (sx + h.x) / 2, sag = Math.min(6, Math.abs(h.x - sx) * 0.06);
      ctx.strokeStyle = night ? '#b8b0a0' : '#efe6d0'; ctx.lineWidth = 0.3; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(mx, Math.max(sy, h.y) + sag, h.x, h.y); ctx.stroke();
    }
  }
}

/* -------------------------------------------------------------------- gulls */
// The burglar's mask on a gull (a.mask), over its eye; drawn in the gull's own frame.
function gullMask(ctx, a) {
  const band = c => { c.moveTo(3.1, -2.7); c.quadraticCurveTo(4.8, -3.15, 6.3, -2.6); c.lineTo(6.3, -1.55); c.quadraticCurveTo(4.8, -1.3, 3.1, -1.75); c.closePath(); };
  ctx.fillStyle = '#16141c'; ctx.beginPath(); band(ctx); ctx.fill();
  // the ties streaming back
  const fl = Math.sin(W.t * 11 + (a.phase || 0)) * 0.35;
  ctx.beginPath(); ctx.moveTo(3.3, -2.5); ctx.quadraticCurveTo(2, -2.6 + fl, 0.9, -3.1 + fl * 1.6); ctx.lineTo(1.2, -2.6 + fl); ctx.quadraticCurveTo(2.1, -2.1, 3.3, -1.9); ctx.fill();
  ctx.beginPath(); ctx.moveTo(3.3, -2.2); ctx.quadraticCurveTo(2.1, -1.8 - fl, 1.1, -1.4 - fl * 1.4); ctx.lineTo(1.3, -1.9 - fl); ctx.fill();
  // the eye through its hole, narrowed: up to no good
  ell(ctx, 5.2, -2.08, 0.46, 0.32, '#f6e27a'); ell(ctx, 5.3, -2.05, 0.24, 0.24, '#16141c'); ell(ctx, 5.2, -2.14, 0.08, 0.08, '#ffffff');
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.ellipse(4, -2.6, 0.7, 0.15, -0.15, 0, TAU); ctx.fill();
}
function drawAdventureAnimals(ctx, C) {
  const g2 = W.animals.gull2; if (g2.visible) drawGull(ctx, C, g2);
}
function drawAdventureProps(ctx, C) {
  drawBottle(ctx, C);
  drawLeaf(ctx, C);
  drawSwag(ctx, C);
}
function drawAdventuresHeld(ctx, C) { drawBottle(ctx, C); drawLeaf(ctx, C); }
function drawAdventuresFront(ctx, C) { drawBolts(ctx); drawLetter(ctx, C); }

// His head scorched black (soot 0..1), kept to its own shape, like flushedHead in wilson.js.
const SOOTY = {};
function sootyHead(f) {
  const q = Math.round(clamp(f, 0, 1) * 8) / 8, h = CHAR.head;
  if (SOOTY[q]) return SOOTY[q];
  const c = document.createElement('canvas'); c.width = h.w; c.height = h.h;
  const x = c.getContext('2d');
  x.drawImage(h.img, 0, 0);
  x.globalCompositeOperation = 'multiply'; x.fillStyle = mixHex('#ffffff', '#2a2622', q * 0.85); x.fillRect(0, 0, h.w, h.h);
  x.globalCompositeOperation = 'destination-in'; x.drawImage(h.img, 0, 0);
  return (SOOTY[q] = c);
}
