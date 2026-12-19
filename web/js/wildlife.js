'use strict';
/* Castaway Wilson - weather and wildlife.

   Ambient life (visitors, see VISITORS in island.js): passers-by that come and go on their own while
   the stories play. Each one here is an entry pushed onto VISITORS with its own spawn, update and
   draw; "front" ones are drawn in front of Wilson (drawVisitorsFront), the rest far out behind the palm.
     butterfly   flutters across the beach (day, everyday life only)
     hermit      a hermit crab scuttling over the sand; it pulls into its shell when Wilson is close
     fireflies   a little cloud of blinking lights round the palm (night, everyday life only)
     whale       surfaces far out or (half the time) close in, blows a column of spray from its
                 blowhole, and shows its flukes as it dives
     pod         a pod of four to seven dolphins leaping past one after another (day)
     turtle      a sea turtle's head and shell breaking the surface for a while
     flyfish     a few flying fish skipping over the waves (day)
     flock       a V of birds high up (day)
     meteor      a shooting star (night)
     shower      a dark cloud raining on the sea far out; by day a rainbow may follow (everyday only)
     gust        a gust of wind: the palm bends, sand and a leaf blow past (everyday only)
   ?visitor=whale (any kind above) sends that one first, for testing.

   Props and animals for the nature stories:
     hive        (state "hive": true once Honey Trap has played, and it stays in the palm after)
                 a beehive hanging under the palm's crown (show it: it finds its own place). tweak:
                 drip (0..1 honey oozing out of the bottom, falling as drops), buzz (0..3 bees round
                 it: 1 a few, 2 cross ones, 3 the whole swarm out), jab (0..1 it jolts, when poked)
     honeypot    the half coconut shell (prop "shell") takes "honey" (0..1) when it fills
     bee         one bee (move it; "sting": true makes it point its sting forward)
     swarm       a cloud of bees round its x, y (move it); tweak "chase": true sends it after
                 Wilson's head wherever he goes, "giveup": true lets it drift off and break up
     butterfly   one butterfly (move it; tweak "perch": "nose" | "head" | "forest" | "hand" | null
                 lands it there, wings slowly opening and closing; "col" its colour)
     raincloud   a rain cloud for a passing shower (move it; tweak "rain" 0..1: it rains under it,
                 on sand, sea and Wilson alike; "size")
     rainbow     a rainbow over the sea; tweak "show" (0..1)
     pod         a pod of dolphins for a story: tweak "play": "come" (leaping in from the left towards
                 the island, about 20 s) or "go" (leaping away to the left)
     whale       the whale for a story: tweak "play": "surface" with "at" (an x such as "L+60"),
                 optionally "depth" (0 the horizon .. 1 the near sea, default 0.45) and "size" (default
                 2.2). It surfaces, blows and dives. (Set depth and size before play: numbers ease.)
     turtle      a sea turtle that comes ashore (move it with "land": true; with "water" it swims).
                 tweak: dig (0..1: her front flippers sweep and a spray of sand flies up and back over her shell), sink (0..1 settling into the
                 pit), crawl (true while she drags herself along: her flippers row)
     nest        the clutch: tweak "eggs" (0..1 the eggs appearing in the pit), "cover" (0..1 sand
                 over them), "mound" (0..1 just the little mound, after), "hatch" (0..1 the sand
                 breaking open)
     hatchlings  baby turtles running from the nest to the sea: show it at the nest and tweak "go"
                 (0..1); each one starts a moment after the last
   Wilson:
     swell       his stung behind (0..1): a red glow on the seat of his shorts. tweak it.
     sore seat   while the state "sore_seat" is above 0, he can't sit: the first time an episode sits
                 him down he jumps straight back up with his hands on his behind, and after that he
                 does whatever he would have done sitting standing up (sorePose). sore_seat counts
                 down one for every special that finishes (soreSeatTick, story.js).
   Anims: poke (jabbing a stick up), cradle (holding something up in both hands), lick (licking
   honey off his fingers), yowch (a leap with both hands on his behind), rubSeat, sneeze, sneezeSit (a breath in, head back, then ATCHOO), crossEyed (sitting, looking at his own nose), catchFly (a clap of the hands in
   the air), cupped (sitting, peeking into his cupped hands), palmUp (a hand out: is it raining?),
   drink (head back, mouth open to the rain), shoo (both arms waving over his head). */

/* ================================================================= ambient life */
const AMBIENT_EVERYDAY = () => !current || current.kind === 'everyday';
const forceVisitor = params.get('visitor');
const wildDots = [];    // small particles of our own: honey drops, blown sand

function addVisitor(def) {
  VISITORS.push(def);
  if (forceVisitor === def.kind) { visitorTimer = 1.5; def.weight = 1000; }
}
const night = () => W.time === 'night';
const seaY = depth => HORIZON + 1.5 + depth * depth * 34;      // depth 0 the horizon, 1 the near sea
const seaX = () => lerp(view.left + 15, Math.min(ISLAND.x - ISLAND.rx - 25, view.right - 30), rnd());

/* ---------------------------------------------------------------- butterflies */
const BUTTERFLY_COLS = [['#f4a21c', '#2a1a10'], ['#5ab4f0', '#173a6a'], ['#f2e14c', '#4a3a10'], ['#e8607a', '#4a1424'], ['#ffffff', '#5a5a6a']];
function drawButterfly(ctx, x, y, k, flap, col, dir = 1) {
  const [c1, c2] = col, o = Math.abs(Math.cos(flap));   // wings: 1 open, 0 edge on
  inked(ctx, () => scaled(ctx, x, y, () => {
    ctx.scale(dir, 1);
    // far wings, then the body, then the near wings
    for (const near of [false, true]) {
      const s = near ? o : o * 0.8, sh = near ? 0 : -0.25;
      const fw = c => { c.moveTo(0, 0); c.bezierCurveTo(-0.4 * s + sh, -2.4, 1.9 * s + sh, -2.6, 1.6 * s + sh, -0.6); c.closePath(); };
      const bw = c => { c.moveTo(0, 0.1); c.bezierCurveTo(-1.4 * s + sh, -1.4, -1.9 * s + sh, 0.6, -0.8 * s + sh, 0.9); c.closePath(); };
      if (!near) { shape(ctx, dim(c1, 0.25), fw); shape(ctx, dim(c1, 0.3), bw); continue; }
      ell(ctx, 0, 0, 0.3, 0.95, c2, 0.5);
      shape(ctx, c1, fw); shape(ctx, c1, bw);
      if (!INK && s > 0.3) { ell(ctx, 1.1 * s, -1.5, 0.35 * s, 0.35, c2); ell(ctx, -0.9 * s, 0.3, 0.25 * s, 0.25, c2); }
    }
    line(ctx, 0.2, -0.8, 0.7, -1.9, 0.12, c2); line(ctx, 0.2, -0.8, 1.2, -1.6, 0.12, c2);
  }, k));
}
addVisitor({
  kind: 'butterfly', weight: 1.6, night: false, front: true, when: AMBIENT_EVERYDAY,
  spawn: (dir, x0) => ({ x: x0, y: lerp(GROUND - 30, GROUND - 6, rnd()), y0: 0, dir, vx: dir * lerp(5, 8, rnd()), flap: 0, col: BUTTERFLY_COLS[Math.floor(rnd() * BUTTERFLY_COLS.length)], ph: rnd() * 9, life: 90 }),
  update(v, dt) {
    if (!v.y0) v.y0 = v.y;
    v.flap += dt * 16; v.ph += dt;
    v.x += (v.vx + Math.sin(v.ph * 1.3) * 4) * dt;
    v.y = v.y0 + Math.sin(v.ph * 2.1) * 3 + Math.sin(v.ph * 5.3) * 0.8;
  },
  draw: (ctx, C, v) => drawButterfly(ctx, v.x, v.y, 1.4, v.flap, v.col, v.dir)
});

/* ---------------------------------------------------------------- hermit crabs */
function drawHermit(ctx, C, x, y, dir, walk, hide, k = 1) {
  const n = night(), shell = n ? '#8a7a8e' : '#e8c6a0', band = n ? '#5e5266' : '#c0805a', red = n ? '#8a3a3a' : '#e0563a';
  inked(ctx, () => scaled(ctx, x, y, () => {
    ctx.scale(dir, 1);
    const out = 1 - hide;
    if (out > 0.05) {
      // legs and claw out the front of the shell, scuttling
      for (let i = 0; i < 3; i++) { const a = Math.sin(walk + i * 2.1) * 0.5 * out; line(ctx, 1.4, -0.7, 1.4 + (1.2 + i * 0.3) * out + a * 0.4, 0, 0.25, red); }
      ell(ctx, 1.6 + 0.9 * out, -1.2, 0.75 * out, 0.55 * out, red);
      line(ctx, 1.7, -1.6, 1.9 + 0.5 * out, -2.6 * out - 0.4, 0.15, red); ell(ctx, 1.9 + 0.5 * out, -2.7 * out - 0.4, 0.22, 0.22, '#1b1420');
    }
    // the borrowed shell: a whelk spiral
    ell(ctx, -0.4, -1.5, 2, 1.5, shell, -0.2);
    shape(ctx, shell, c => { c.moveTo(-2.2, -2.3); c.quadraticCurveTo(-3.6, -3.4, -3.4, -1.4); c.quadraticCurveTo(-2.6, -1.2, -2.2, -2.3); });
    if (!INK) {
      curve(ctx, 0.3, band, c => { c.ellipse(-0.6, -1.6, 1.2, 0.85, -0.2, 0.3, TAU - 0.6); });
      curve(ctx, 0.25, band, c => { c.ellipse(-0.8, -1.7, 0.5, 0.35, -0.2, 0.3, TAU - 0.6); });
      ell(ctx, 0.2, -2.3, 0.6, 0.25, 'rgba(255,255,255,0.45)', -0.3);
    }
  }, k));
}
addVisitor({
  kind: 'hermit', weight: 1.4, front: true, when: () => AMBIENT_EVERYDAY() && !W.visitors.some(v => v.kind === 'hermit'),
  spawn(dir) {
    const l = shoreEdge() + 6, r = SAND_RIGHT - 2;
    return { x: dir > 0 ? l : r, to: dir > 0 ? r : l, y: GROUND + 4 + rnd() * 3, dir, walk: 0, hide: 0, pause: 0, shy: false, life: 120 };
  },
  update(v, dt) {
    const near = Math.abs(W.wilson.x - v.x) < 12 && !W.wilson.away;
    if (near && !v.shy) { v.shy = true; v.pause = 2.5 + rnd() * 2; }
    if (!near && v.pause <= 0) v.shy = false;
    if (v.pause > 0) { v.pause -= dt; v.hide = Math.min(1, v.hide + dt * 5); return; }
    v.hide = Math.max(0, v.hide - dt * 2);
    if (v.hide > 0.3) return;
    v.walk += dt * 14; v.x += v.dir * 4.5 * dt;
    if ((v.to - v.x) * v.dir <= 0) v.life = 0;
  },
  draw: (ctx, C, v) => drawHermit(ctx, C, v.x, v.y, v.dir, v.walk, v.hide, 1.25)
});

/* ---------------------------------------------------------------- fireflies */
function drawFireflies(ctx, flies, a = 1) {
  for (const f of flies) {
    const b = Math.max(0, Math.sin(W.t * f.s + f.ph)) ** 2 * a;
    if (b < 0.02) continue;
    const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, 3);
    g.addColorStop(0, `rgba(230,255,140,${0.55 * b})`); g.addColorStop(1, 'rgba(200,255,120,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y, 3, 0, TAU); ctx.fill();
    ctx.fillStyle = `rgba(250,255,200,${b})`; ctx.beginPath(); ctx.arc(f.x, f.y, 0.45, 0, TAU); ctx.fill();
  }
}
function moveFireflies(flies, dt, cx, cy, rx, ry) {
  for (const f of flies) {
    f.a += dt * f.turn; f.x += Math.cos(f.a) * 3 * dt; f.y += Math.sin(f.a) * 1.6 * dt;
    if (Math.abs(f.x - cx) > rx) f.a = Math.PI - f.a; if (Math.abs(f.y - cy) > ry) f.a = -f.a;
    if (rnd() < dt * 0.5) f.turn = (rnd() - 0.5) * 3;
  }
}
const newFlies = (n, cx, cy, rx, ry) => Array.from({ length: n }, () => ({ x: cx + (rnd() - 0.5) * 2 * rx, y: cy + (rnd() - 0.5) * 2 * ry, a: rnd() * TAU, turn: (rnd() - 0.5) * 2, s: 1.5 + rnd() * 2, ph: rnd() * 9 }));
addVisitor({
  kind: 'fireflies', weight: 2.2, day: false, front: true, when: () => AMBIENT_EVERYDAY() && !W.visitors.some(v => v.kind === 'fireflies'),
  spawn: () => ({ x: PALM_BASE.x, flies: newFlies(10, PALM_BASE.x - 8, GROUND - 16, 30, 12), t: 0, life: 45 }),
  update(v, dt) { v.t += dt; moveFireflies(v.flies, dt, PALM_BASE.x - 8, GROUND - 16, 30, 12); },
  draw: (ctx, C, v) => drawFireflies(ctx, v.flies, clamp(Math.min(v.t / 4, v.life / 4), 0, 1))
});

/* ---------------------------------------------------------------- the whale */
// t runs the show: 0-2.4 the back rolls up, 1.2 it blows, 2.4-4 under, 4.4-6.6 the flukes go up
// and slide under. k sizes it (far out small), y its waterline.
// Where the blowhole is now: just ahead of the middle of the back as it rolls forward.
const blowhole = v => ({ x: v.x + v.dir * ((v.t / 3.6 - 0.5) * 6 + 2.6) * v.k, y: v.y - 2.4 * v.k * Math.sin(clamp(v.t / 3.6, 0, 1) * Math.PI) });
function whaleShow(v, dt) {
  const was = v.t; v.t += dt;
  // the blow: a column of spray straight up out of the blowhole for most of a second, opening into
  // a misty cloud that drifts and fades; a WHOOSH of foam at the bottom
  if (v.t > 1 && v.t < 1.8) {
    const b = blowhole(v);
    for (let n = dt * 70; n > 0; n--) if (n >= 1 || rnd() < n)
      wildDots.push({ k: 'spout', x: b.x + (rnd() - 0.5) * 0.6 * v.k, y: b.y, vx: (rnd() - 0.5) * 5 * v.k, vy: -lerp(20, 32, rnd()) * v.k, g: 18 * v.k, drag: 1.4, life: lerp(1.4, 2.2, rnd()), max: 2.2, r: 0.55 * v.k, grow: 2.2 });
  }
  if (was < 1 && v.t >= 1) { const b = blowhole(v); for (let i = 0; i < 8; i++) wildDots.push({ k: 'spout', x: b.x, y: b.y + 0.5, vx: (rnd() - 0.5) * 14 * v.k, vy: -lerp(2, 6, rnd()) * v.k, g: 12 * v.k, life: 0.8, max: 0.8, r: 0.5 * v.k, grow: 1 }); }
  if (was < 4.4 && v.t >= 4.4) fx('splash', { x: v.x - v.dir * 6 * v.k, y: v.y });
  return v.t < 7.2;
}
function drawWhale(ctx, C, v) {
  const n = night(), body = n ? '#2c3650' : '#3e5068', belly = n ? '#3a4562' : '#5a6e88', k = v.k, d = v.dir, t = v.t;
  ctx.save(); ctx.beginPath(); ctx.rect(view.left, view.top, view.vw, v.y - view.top); ctx.clip();
  // the back: an arc that rolls forwards, with the small dorsal fin coming up behind the blowhole
  if (t < 4) {
    const up = Math.sin(clamp(t / 3.6, 0, 1) * Math.PI), roll = t / 3.6;
    inked(ctx, () => scaled(ctx, v.x + d * (roll - 0.5) * 6 * k, v.y + (1 - up) * 3 * k, () => {
      ctx.scale(d, 1);
      ell(ctx, 0, 1.2, 7.5, 3 * up + 0.2, body);
      if (!INK && up > 0.3) { ell(ctx, 2.6, -1.6 * up, 0.5, 0.18, dim(body, 0.4)); ell(ctx, 0, 1.6, 6.8, 0.6, belly); }
      shape(ctx, body, c => { c.moveTo(-3.6 + roll * 3, -1.1 * up); c.lineTo(-2.6 + roll * 3, -2.6 * up); c.lineTo(-1.6 + roll * 3, -1.4 * up); c.closePath(); });
      if (!INK) ell(ctx, 1.5, -0.9 * up, 3, 0.4 * up, 'rgba(255,255,255,0.18)');
    }, k));
  }
  // the flukes: up, a pause, and down with a slide
  if (t > 4.2) {
    const u = clamp((t - 4.2) / 2.6, 0, 1), up = Math.sin(u * Math.PI) * 1.1;
    inked(ctx, () => scaled(ctx, v.x - d * 6 * k, v.y + (1 - Math.min(1, up)) * 7 * k, () => {
      ctx.scale(d, 1);
      shape(ctx, body, c => { c.moveTo(-0.7, 3); c.lineTo(-0.5, -3.4); c.quadraticCurveTo(-2.6, -4.8, -4.8, -4.4); c.quadraticCurveTo(-2.6, -3.6, -1.2, -2.2); c.lineTo(1.2, -2.2); c.quadraticCurveTo(2.6, -3.6, 4.8, -4.4); c.quadraticCurveTo(2.6, -4.8, 0.5, -3.4); c.lineTo(0.7, 3); c.closePath(); });
      if (!INK) for (let i = 0; i < 4; i++) ell(ctx, -3 + i * 2, -3.6 + Math.sin(t * 9 + i) * 0.3 + u * 2, 0.25, 0.4, n ? '#9fb2d6' : '#d8ecff');   // water streaming off
    }, k));
  }
  ctx.restore();
  if (!INK && t < 3.6) { ctx.globalAlpha = 0.6; ell(ctx, v.x, v.y + 0.3, 6 * k, 0.5 * k, C.foam); ctx.globalAlpha = 1; }
}
addVisitor({
  kind: 'whale', weight: 1.1,
  spawn: (dir) => {
    // far out, or (half the time) close in: big, and you see it blow
    const near = rnd() < 0.5, depth = near ? lerp(0.4, 0.7, rnd()) : lerp(0.05, 0.35, rnd());
    return { x: seaX(), y: seaY(depth), k: near ? lerp(2.4, 3.2, rnd()) : lerp(1, 1.8, depth / 0.35), dir, t: 0, n: 1 + (rnd() < 0.6 ? 1 : 0), life: 40 };
  },
  update(v, dt) { if (!whaleShow(v, dt)) { if (--v.n > 0) { v.t = -2; v.x += v.dir * 14 * v.k; } else v.life = 0; } },
  draw: drawWhale
});

/* ---------------------------------------------------------------- a pod of dolphins */
// Four to seven dolphins leaping along one after another, out in the open sea (never over the sand).
const POD_DEF = {
  kind: 'pod', weight: 1.6, night: false,
  spawn(dir, x0_, depthAt) {
    const edge = Math.min(ISLAND.x - ISLAND.rx - 25, view.right - 30), depth = depthAt ?? lerp(0.15, 0.6, rnd()), k = lerp(0.6, 1.15, depth / 0.6);
    const x0 = x0_ ?? (dir > 0 ? view.left - 10 : edge), x1 = dir > 0 ? edge : view.left - 20;
    const n = 4 + Math.floor(rnd() * 4);
    return { x: x0, x0, x1, dir, k, water: seaY(depth), t: 0, fins: Array.from({ length: n }, (_, i) => ({ dx: -dir * (i * 13 + rnd() * 6) * k, dy: (rnd() - 0.5) * 6, off: i * 0.45 + rnd() * 0.3, big: rnd() < 0.3 })), life: 60 };
  },
  update(v, dt) {
    v.t += dt; v.x += v.dir * 9 * v.k * dt;
    for (const f of v.fins) {
      const hop = (v.t - f.off) / 1.1, fr = hop - Math.floor(hop), py = f.y ?? v.water;
      f.x = v.x + f.dx + v.dir * fr * 9 * v.k; f.y = v.water + f.dy * v.k * 0.3 + 2 * v.k - Math.sin(fr * Math.PI) * (f.big ? 9 : 6) * v.k;
      f.ang = Math.cos(fr * Math.PI) * -0.9; f.phase = v.t * 12;
      if (hop > 0 && (py - v.water) * (f.y - v.water) < 0) fx('splash', { x: f.x, y: v.water + f.dy * v.k * 0.3 });
    }
    if ((v.x1 - (v.x - v.fins.length * 15 * v.k * v.dir)) * v.dir < 0) v.life = 0;
  },
  draw(ctx, C, v) {
    for (const f of v.fins) {
      if (f.x == null || (v.t - f.off) < 0) continue;
      if (v.dir > 0 ? f.x > v.x1 : f.x < view.left - 15) continue;   // it has dived out of sight by the island
      drawDolphin(ctx, C, { x: f.x, y: f.y, dir: v.dir, ang: f.ang, phase: f.phase, k: v.k, water: v.water + f.dy * v.k * 0.3 });
    }
  }
};
addVisitor(POD_DEF);

/* ---------------------------------------------------------------- the sea turtle */
function drawTurtleSwim(ctx, C, x, y, dir, k, show) {
  const n = night(), shell = n ? '#3e4a3a' : '#6a7a3a', skin = n ? '#566a5a' : '#8ab07a';
  ctx.save(); ctx.beginPath(); ctx.rect(view.left, view.top, view.vw, y + 0.3 - view.top); ctx.clip();
  inked(ctx, () => scaled(ctx, x, y + (1 - show) * 2.5 * k, () => {
    ctx.scale(dir, 1);
    ell(ctx, 0, 0.4, 3.4, 1.4, shell);
    ell(ctx, 3.8, -0.4, 1.1, 0.9, skin);
    if (!INK) { ell(ctx, 4.2, -0.6, 0.2, 0.2, '#1b1420'); curve(ctx, 0.2, dim(shell, 0.3), c => { c.moveTo(-2, 0); c.lineTo(-0.6, -0.9); c.lineTo(0.8, -0.9); c.lineTo(2, 0); }); }
  }, k));
  ctx.restore();
}
addVisitor({
  kind: 'turtle', weight: 1.2,
  spawn: (dir) => { const depth = lerp(0.3, 0.8, rnd()); return { x: seaX(), y: seaY(depth), k: lerp(1, 1.6, depth), dir, t: 0, life: 14 }; },
  update(v, dt) { v.t += dt; v.x += v.dir * 1.6 * dt; if (Math.abs(v.t - 0.3) < dt || Math.abs(v.t - 13) < dt) fx('splash', { x: v.x, y: v.y }); },
  draw: (ctx, C, v) => drawTurtleSwim(ctx, C, v.x, v.y, v.dir, v.k, clamp(Math.min(v.t, v.life), 0, 1))
});

/* ---------------------------------------------------------------- flying fish */
addVisitor({
  kind: 'flyfish', weight: 1, night: false,
  spawn: (dir) => { const depth = lerp(0.2, 0.7, rnd()); return { x: seaX(), y: seaY(depth), k: lerp(0.9, 1.5, depth), dir, t: 0, fish: [0, 0.35, 0.8].slice(0, 2 + (rnd() < 0.5 ? 1 : 0)), life: 6 }; },
  update(v, dt) {
    const was = v.t; v.t += dt;
    for (const s of v.fish) for (const e of [s + 0.05, s + 1.6]) if (was < e && v.t >= e) fx('splash', { x: v.x + v.dir * ((e - s) / 1.6 * 22 + s * 6) * v.k, y: v.y });
  },
  draw(ctx, C, v) {
    for (const s of v.fish) {
      const u = (v.t - s) / 1.6; if (u < 0 || u > 1) continue;
      const x = v.x + v.dir * (u * 22 + s * 6) * v.k, y = v.y - Math.sin(u * Math.PI) * 5 * v.k, k = v.k * 0.8;
      inked(ctx, () => scaled(ctx, x, y, () => {
        ctx.scale(v.dir, 1); ctx.rotate(-Math.cos(u * Math.PI) * 0.35);
        ell(ctx, 0, 0, 1.8, 0.45, night() ? '#9aa6c0' : '#cfe0ee');
        shape(ctx, night() ? '#7a88a8' : '#8fb8e0', c => { c.moveTo(0.4, -0.2); c.lineTo(-1.2, -1.6 - Math.sin(W.t * 30) * 0.3); c.lineTo(-0.6, -0.1); c.closePath(); });
        shape(ctx, '#8fb8e0', c => { c.moveTo(-1.6, 0); c.lineTo(-2.4, -0.6); c.lineTo(-2.3, 0.6); c.closePath(); });
      }, k));
    }
  }
});

/* ---------------------------------------------------------------- a V of birds */
addVisitor({
  kind: 'flock', weight: 0.9, night: false,
  spawn: (dir, x0) => ({ x: x0, y: view.top + 15 + rnd() * 20, dir, vx: dir * 7, n: 5 + Math.floor(rnd() * 4), life: 90 }),
  update(v, dt) { v.x += v.vx * dt; },
  draw(ctx, C, v) {
    for (let i = 0; i < v.n; i++) {
      const row = Math.ceil(i / 2), side = i % 2 ? 1 : -1, x = v.x - v.dir * row * 4, y = v.y + row * 2 * side, f = Math.sin(W.t * 7 + i) * 0.6;
      ctx.strokeStyle = 'rgba(40,50,70,0.7)'; ctx.lineWidth = 0.35; ctx.beginPath();
      ctx.moveTo(x - 1.2, y - 0.4 - f); ctx.quadraticCurveTo(x - 0.5, y - 0.7 - f * 0.5, x, y); ctx.quadraticCurveTo(x + 0.5, y - 0.7 - f * 0.5, x + 1.2, y - 0.4 - f); ctx.stroke();
    }
  }
});

/* ---------------------------------------------------------------- shooting stars */
addVisitor({
  kind: 'meteor', weight: 1.6, day: false,
  spawn: (dir) => ({ x: lerp(view.left + 20, view.right - 40, rnd()), y: view.top + 5 + rnd() * 25, dir, t: 0, life: 1.4 }),
  update(v, dt) { v.t += dt; },
  draw(ctx, C, v) {
    const u = v.t / 1.4, hx = v.x + v.dir * u * 50, hy = v.y + u * 18, a = Math.sin(u * Math.PI);
    const g = ctx.createLinearGradient(hx, hy, hx - v.dir * 16, hy - 6);
    g.addColorStop(0, `rgba(255,255,240,${a})`); g.addColorStop(1, 'rgba(255,255,240,0)');
    ctx.strokeStyle = g; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx - v.dir * 16, hy - 6); ctx.stroke();
    ell(ctx, hx, hy, 0.5, 0.5, `rgba(255,255,255,${a})`);
  }
});

/* ---------------------------------------------------------------- rain showers and rainbows */
// A rain cloud: a heap of grey puffs, darker underneath. a.size scales it, rain (0..1) hangs a
// curtain of rain down to floorY (a far shower: drawn as a soft hatch, nothing lands).
function drawRainCloud(ctx, x, y, size, alpha = 1) {
  const n = night(), hi = n ? '#7a8298' : '#d4dae2', mid = n ? '#4e566a' : '#9aa4b4', low = n ? '#30364a' : '#5e6878';
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.scale(size, size);
  // a heap of puffs, each lit from above, on a flat dark base
  const puffs = [[-10, 1.5, 3.6], [-6.5, -1.2, 4.6], [-1.5, -3.2, 5.6], [4, -2.6, 5], [8.5, -0.4, 4.2], [11.5, 1.8, 3.2], [-3, 1, 5], [3, 1.4, 5.2], [7.5, 2, 4]];
  // one silhouette, lit from above as a whole, then a few soft highlights on the upper puffs
  const body = ctx.createLinearGradient(0, -9, 0, 6);
  body.addColorStop(0, hi); body.addColorStop(0.5, mid); body.addColorStop(1, low);
  ctx.fillStyle = body; ctx.beginPath();
  for (const [px, py, r] of puffs) { ctx.moveTo(px + r, py); ctx.arc(px, py, r, 0, TAU); }
  ctx.fill();
  for (const [px, py, r] of puffs) if (py < 0) { ctx.fillStyle = n ? 'rgba(150,160,190,0.25)' : 'rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.ellipse(px - r * 0.2, py - r * 0.45, r * 0.6, r * 0.35, -0.2, 0, TAU); ctx.fill(); }
  ctx.fillStyle = low; ctx.beginPath(); ctx.moveTo(-12.5, 3.2); ctx.quadraticCurveTo(0.5, 6.2, 14, 3.4); ctx.lineTo(13, 2); ctx.lineTo(-12, 2); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function drawRainCurtain(ctx, x, y, w, floorY, a, slant = -3) {
  if (a <= 0.01) return;
  ctx.save();
  // a grey veil of rain from the cloud down to the sea, fading at the sides and the bottom
  const g = ctx.createLinearGradient(0, y, 0, floorY);
  g.addColorStop(0, night() ? `rgba(70,80,105,${0.45 * a})` : `rgba(110,122,140,${0.45 * a})`); g.addColorStop(1, `rgba(110,122,140,${0.12 * a})`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y); ctx.lineTo(x + w / 2 + slant * 2, floorY); ctx.lineTo(x - w / 2 + slant * 2, floorY); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = night() ? `rgba(170,185,215,${0.55 * a})` : `rgba(225,232,242,${0.6 * a})`; ctx.lineWidth = 0.35;
  const off = (W.t * 45) % 4;
  for (let i = 0; i < w; i += 1.3) {
    const px = x - w / 2 + i;
    for (let yy = y + off + (i * 7) % 4; yy < floorY - 1; yy += 4) { const f = (yy - y) / (floorY - y); ctx.beginPath(); ctx.moveTo(px + slant * 2 * f, yy); ctx.lineTo(px + slant * 2 * f - 0.3, yy + 2); ctx.stroke(); }
  }
  ctx.restore();
}
const RAINBOW = ['#e8404a', '#f48a2a', '#f6d43a', '#5cc05a', '#3a8ae0', '#4a4ab8', '#8a50c0'];
function drawRainbow(ctx, cx, r, a) {
  if (a <= 0.01) return;
  ctx.save(); ctx.globalAlpha = 0.32 * a; ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.rect(view.left, view.top, view.vw, HORIZON - view.top); ctx.clip();
  RAINBOW.forEach((col, i) => { ctx.strokeStyle = col; ctx.beginPath(); ctx.arc(cx, HORIZON + 2, r - i * 1.25, Math.PI, TAU); ctx.stroke(); });
  ctx.restore();
}
addVisitor({
  kind: 'shower', weight: 1.1, when: () => AMBIENT_EVERYDAY() && !W.visitors.some(v => v.kind === 'shower' || v.kind === 'rainbow') && !(W.weather.rain > 0),
  spawn: (dir, x0) => ({ x: dir > 0 ? view.left - 30 : view.right + 30, y: HORIZON - lerp(28, 45, rnd()), dir, vx: dir * lerp(3, 5, rnd()), size: lerp(1.5, 2.2, rnd()), t: 0, life: 200 }),
  update(v, dt) {
    v.t += dt; v.x += v.vx * dt;
    // it rains over the sea, never over the island: it fades out before it gets there
    const near = v.dir > 0 ? (ISLAND.x - ISLAND.rx - 20) - v.x : v.x - (ISLAND.x + ISLAND.rx + 20);
    v.a = clamp(Math.min(v.t / 6, near / 30), 0, 1);
    if (v.dir < 0 && v.x > ISLAND.x - ISLAND.rx - 20) v.a = Math.min(clamp(v.t / 6, 0, 1), clamp((view.right + 30 - v.x) / 30, 0, 1)) * (v.x > ISLAND.x + ISLAND.rx + 20 ? 0 : 1);
    if (v.t > 10 && v.a <= 0) {
      v.life = 0;
      if (!night() && rnd() < 0.7) W.visitors.push({ kind: 'rainbow', def: RAINBOW_DEF, cx: v.x - v.dir * 20, r: lerp(40, 60, rnd()), t: 0, x: v.x, life: 45 });
    }
  },
  draw(ctx, C, v) { if (v.a <= 0) return; drawRainCurtain(ctx, v.x, v.y + 3 * v.size, 22 * v.size, HORIZON + 4, v.a); drawRainCloud(ctx, v.x, v.y, v.size, v.a); }
});
const RAINBOW_DEF = { kind: 'rainbow', update(v, dt) { v.t += dt; v.x = v.cx; }, draw: (ctx, C, v) => drawRainbow(ctx, v.cx, v.r, clamp(Math.min(v.t / 6, v.life / 8), 0, 1)) };
// A rainbow (only after a shower) is not picked on its own; it needs RAINBOW_DEF for drawing.

/* ---------------------------------------------------------------- gusts of wind */
W.gust = 0;
addVisitor({
  kind: 'gust', weight: 0.9, when: () => AMBIENT_EVERYDAY() && !(W.weather.wind > 0),
  spawn: (dir) => ({ x: PALM_BASE.x, dir, t: 0, life: 6 }),
  update(v, dt) {
    v.t += dt; W.gust = Math.sin(clamp(v.t / 6, 0, 1) * Math.PI) * v.dir;
    if (rnd() < dt * 30 * Math.abs(W.gust)) wildDots.push({ k: 'sand', x: v.dir > 0 ? view.left + rnd() * view.vw * 0.5 + 40 : view.right - rnd() * view.vw * 0.5 - 40, y: GROUND - rnd() * 10 + 8, vx: v.dir * lerp(25, 45, rnd()), vy: -rnd() * 3, g: 2, life: 2, max: 2, r: 0.3 });
    if (Math.abs(v.t - 2) < dt) wildDots.push({ k: 'leaf', x: palmTop().x, y: palmTop().y, vx: v.dir * 18, vy: 2, g: 3, life: 6, max: 6, r: 1, rot: 0 });
    if (v.life <= dt) W.gust = 0;
  },
  draw() {}
});

// ?visitor= for one of the old passers-by (gull, dolphin, plane) too
{ const v = VISITORS.find(o => o.kind === forceVisitor && !o.spawn); if (v) { visitorTimer = 1.5; v.weight = 1000; } }

/* ---------------------------------------------------------------- our own particles */
function updateWildDots(dt) {
  for (let i = wildDots.length - 1; i >= 0; i--) {
    const p = wildDots[i]; p.life -= dt;
    p.vy += (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.drag) { const f = Math.max(0, 1 - p.drag * dt); p.vx *= f; p.vy *= f; }
    if (p.k === 'leaf') { p.rot += dt * 4; p.vy = Math.sin(W.t * 3 + i) * 6; }
    if (p.k === 'honey' && p.y >= p.floor) { p.life = 0; if (p.into) p.into(); }
    if (p.k === 'grit' && p.vy > 0 && p.y >= p.floor) p.life = 0;
    if (p.life <= 0) wildDots.splice(i, 1);
  }
}
function drawWildDots(ctx, C, back) {
  for (const p of wildDots) {
    if ((p.k === 'spout') !== back) continue;
    const a = clamp(p.life / (p.max || 1), 0, 1);
    if (p.k === 'spout') { const r = p.r * (1 + (1 - a) * (p.grow || 0)); ctx.globalAlpha = 0.75 * a; ell(ctx, p.x, p.y, r, r, night() ? '#b8c6e0' : '#f4fbff'); ctx.globalAlpha = 1; }
    else if (p.k === 'grit') { ctx.globalAlpha = Math.min(1, a * 2); ell(ctx, p.x, p.y, 0.45, 0.36, night() ? '#a8a488' : '#f4e2b0'); ctx.globalAlpha = 1; }
    else if (p.k === 'sand') { ctx.globalAlpha = a; ell(ctx, p.x, p.y, 0.4, 0.25, C.sandDark || '#c8a878'); ctx.globalAlpha = 1; }
    else if (p.k === 'honey') { ell(ctx, p.x, p.y, 0.45, 0.65, '#e8a018'); ell(ctx, p.x - 0.12, p.y - 0.2, 0.15, 0.2, '#fff0a0'); }
    else if (p.k === 'leaf') inked(ctx, () => { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ell(ctx, 0, 0, 2.4, 0.6, night() ? '#2e5a34' : '#4f9a3c'); ctx.restore(); });
  }
}

/* ================================================================= story props */
W.props.hive = { kind: 'hive', state: 'hidden', x: 0, y: 0, rot: 0, drip: 0, buzz: 0, jab: 0, fallen: false };
W.animals.bee = { kind: 'bee', visible: false, x: 0, y: 0, dir: 1, sting: false };
W.animals.swarm = { kind: 'swarm', visible: false, x: 0, y: 0, dir: 1, chase: false, giveup: false };
W.animals.butterfly = { kind: 'butterfly', visible: false, x: 0, y: 0, dir: 1, perch: null, col: 0 };
W.animals.raincloud = { kind: 'raincloud', visible: false, x: 0, y: 0, dir: 1, rain: 0, size: 1 };
W.props.rainbow = { kind: 'rainbow', state: 'hidden', x: 0, y: 0, rot: 0, show: 0 };
W.animals.pod = { kind: 'pod', visible: false, x: 0, y: 0, dir: 1, play: null, v: null };
W.animals.whale = { kind: 'whale', visible: false, x: 0, y: 0, dir: 1, t: 0, k: 0.8, play: null };
W.animals.turtle = { kind: 'turtle', visible: false, x: 0, y: 0, dir: 1, dig: 0, sink: 0, crawl: false, water: null, phase: 0 };
W.props.nest = { kind: 'nest', state: 'hidden', x: 0, y: 0, rot: 0, eggs: 0, cover: 0, mound: 0, hatch: 0 };
W.props.hatchlings = { kind: 'hatchlings', state: 'hidden', x: 0, y: 0, rot: 0, go: 0 };
W.props.flies = { kind: 'flies', state: 'hidden', x: 0, y: 0, rot: 0, caught: 0 };
Object.assign(REST_HEIGHT, { hive: 0, rainbow: 0, nest: 0, hatchlings: 0, flies: 0 });
W.wilson.swell = 0;
const SWARM = Array.from({ length: 22 }, (_, i) => ({ a: i * 2.4, r: 1 + (i % 5) * 1.2, s: 4 + (i % 7), ph: i * 1.7 }));
let storyFlies = newFlies(9, 0, 0, 1, 1);

function resetWildlife() {
  const P = W.props, A = W.animals;
  Object.assign(P.hive, { state: 'hidden', drip: 0, buzz: 0, jab: 0, fallen: false });
  Object.assign(A.bee, { visible: false, sting: false });
  Object.assign(A.swarm, { visible: false, chase: false, giveup: false });
  Object.assign(A.butterfly, { visible: false, perch: null, col: 0 });
  Object.assign(A.raincloud, { visible: false, rain: 0, size: 1 });
  Object.assign(P.rainbow, { state: 'hidden', show: 0 });
  Object.assign(A.whale, { visible: false, t: 0, play: null });
  Object.assign(A.pod, { visible: false, play: null, v: null });
  Object.assign(A.turtle, { visible: false, dig: 0, sink: 0, crawl: false, water: null });
  Object.assign(P.nest, { state: 'hidden', eggs: 0, cover: 0, mound: 0, hatch: 0 });
  Object.assign(P.hatchlings, { state: 'hidden', go: 0 });
  Object.assign(P.flies, { state: 'hidden', caught: 0 });
  P.shell.honey = 0;
  // once found, the hive stays in the palm, with a few bees about it
  if (W.state && W.state.hive) Object.assign(P.hive, { state: 'palm', buzz: 0.6 });
  if (typeof resetWildlife2 === 'function') resetWildlife2();   // wildlife2.js
}

// Where the hive hangs: under a frond just left of the coconuts, swaying with the palm.
function hiveSpot() { const a = art(); return a.nut ? palmXf({ x: a.nut.x - 6.5, y: a.nut.y + 3.5 }) : { x: PALM_BASE.x - 6, y: 82 }; }

function updateWildlife(dt) {
  const P = W.props, A = W.animals, g = W.wilson;
  updateWildDots(dt);
  if (typeof updateWildlife2 === 'function') updateWildlife2(dt);
  // his stung behind fades of its own accord, over a few minutes
  if (g.swell > 0 && !(current && current.id === 'honey-trap')) g.swell = Math.max(0, g.swell - dt / 400);
  const h = P.hive;
  if (h.state !== 'hidden' && !h.fallen) {
    const s = hiveSpot(); h.x = s.x + Math.sin(W.t * 40) * h.jab * 0.8; h.y = s.y;
    if (h.drip > 0 && rnd() < dt * 4 * h.drip) {
      // a drop of honey: into the shell if he holds it up under the hive, else to the sand
      const sh = P.shell, inShell = sh.state === 'held' && Math.abs(sh.x - h.x) < 4;
      wildDots.push({ k: 'honey', x: h.x + (rnd() - 0.5) * 1.2, y: h.y + 3.5, vx: 0, vy: 2, g: 90, life: 3, max: 3, floor: inShell ? sh.y - 1 : GROUND, into: inShell ? () => { sh.honey = Math.min(1, (sh.honey || 0) + 0.06); } : null });
    }
  }
  // the swarm: after his head, or drifting off
  const sw = A.swarm;
  if (sw.visible && sw.chase) { const t = anchor('wilson.head'); sw.x += (t.x - sw.x) * Math.min(1, dt * 2.2); sw.y += (t.y - 6 - sw.y) * Math.min(1, dt * 2.2); sw.dir = t.x > sw.x ? 1 : -1; }
  if (sw.visible && sw.giveup) { sw.x += dt * 16; sw.y -= dt * 10; }
  // a butterfly that has landed sits where it landed
  const b = A.butterfly;
  if (b.visible && b.perch) {
    const r = g.rig, d = g.dir || 1;
    const at = b.perch === 'nose' ? { x: r.nose.x + d * 0.6, y: r.nose.y - 1.4 } : b.perch === 'head' ? { x: r.head.x, y: r.head.y - 5.2 * WILSON_SCALE }
      : b.perch === 'hand' ? { x: r.armR.e.x, y: r.armR.e.y - 1.6 } : b.perch === 'forest' ? { x: P.forest.x, y: P.forest.y - 6.6 * PROP_SCALE } : { x: b.x, y: b.y };
    b.x = at.x; b.y = at.y;
  }
  const rc = A.raincloud;
  for (let n = rc.visible ? dt * 90 * rc.rain : 0; n > 0; n--) if (n >= 1 || rnd() < n) {
    const x = rc.x + (rnd() - 0.5) * 22 * rc.size;
    W.parts.push({ k: 'pour', x, y: rc.y + 4 * rc.size, vx: -6, vy: 120, g: 30, life: 2, max: 2, floor: GROUND - 2 + rnd() * 12 });
  }
  const w = A.whale;
  if (w.play === 'surface') { w.play = 'on'; w.t = 0; w.visible = true; w.x = typeof w.at === 'string' ? resolveX(w.at) : (w.at ?? seaX()); w.y = seaY(w.depth ?? 0.45); w.k = w.size ?? 2.2; }
  if (w.play === 'on' && !whaleShow(w, dt)) { w.play = null; w.visible = false; }
  // the story pod: "come" leaps in from the left towards the island, "go" leaps away to the left
  const pd = A.pod;
  if (pd.play === 'come' || pd.play === 'go') { const edge = Math.min(ISLAND.x - ISLAND.rx - 25, view.right - 30);
    pd.v = POD_DEF.spawn(pd.play === 'come' ? 1 : -1, pd.play === 'come' ? Math.max(view.left - 10, edge - 120) : null, 0.5); pd.visible = true; pd.play = 'on'; }
  if (pd.v) { pd.v.life -= dt; POD_DEF.update(pd.v, dt); pd.x = pd.v.x; pd.y = pd.v.water; if (pd.v.life <= 0) { pd.v = null; pd.visible = false; } }
  const tu = A.turtle; tu.phase += dt * (tu.crawl ? 5 : 2);
  // digging: each backstroke of the front flippers flings a spray of sand up and back over her shell,
  // the way a nesting turtle digs her body pit (see turtleDig for the stroke)
  if (tu.visible && tu.dig > 0) {
    const st = turtleDig(tu), was = tu.lastStroke ?? st; tu.lastStroke = st;
    // a fine spray of grains (not clods), from both front flippers, landing all round her
    if (st > 0.45 && st < 0.95) for (let i = 0; i < Math.round(90 * dt * 10 * tu.dig); i++) {
      const side = i % 2 ? 1 : -1;
      wildDots.push({ k: 'grit', x: tu.x + tu.dir * (2.2 + side * 0.8) * 1.5 + (rnd() - 0.5) * 2, y: tu.y - 0.8, vx: -tu.dir * lerp(6, 32, rnd()) + side * rnd() * 6, vy: -lerp(22, 46, rnd()), g: 70, life: 1.6, max: 1.6, floor: tu.y + rnd() * 2 });
    }
  } else tu.lastStroke = null;
  const fl = P.flies;
  if (fl.state !== 'hidden') { if (!fl.on) { fl.on = true; storyFlies = newFlies(16, fl.x, fl.y, 22, 9); } moveFireflies(storyFlies, dt, fl.x, fl.y, 22, 9); } else fl.on = false;
}

/* ---------------------------------------------------------------- drawing */
function drawBee(ctx, x, y, k = 1, dir = 1, sting = false) {
  const wing = Math.abs(Math.sin(W.t * 60));
  inked(ctx, () => scaled(ctx, x, y, () => {
    ctx.scale(dir, 1);
    ell(ctx, 0, 0, 1.1, 0.75, '#f2c21a');
    if (!INK) { rect(ctx, -0.4, -0.72, 0.3, 1.44, '#1b1420'); rect(ctx, 0.25, -0.7, 0.28, 1.4, '#1b1420'); }
    ell(ctx, 1.1, -0.1, 0.45, 0.45, '#1b1420');
    line(ctx, -1.1, 0.1, sting ? -1.9 : -1.5, sting ? 0.5 : 0.2, 0.15, '#1b1420');
    if (!INK) { ctx.globalAlpha = 0.65; ell(ctx, -0.1, -0.9 - wing * 0.3, 0.6, 0.9 * (0.4 + wing * 0.6), '#e8f4ff', -0.4); ctx.globalAlpha = 1; }
  }, k));
}
function drawSwarmAt(ctx, x, y, n, spread = 1) {
  for (let i = 0; i < n; i++) {
    const b = SWARM[i % SWARM.length], a = b.a + W.t * b.s * 0.6;
    drawBee(ctx, x + Math.cos(a) * b.r * 2.2 * spread + Math.sin(W.t * 9 + b.ph) * 0.8, y + Math.sin(a * 1.3) * b.r * spread + Math.cos(W.t * 7 + b.ph) * 0.6, 0.55, Math.cos(a) > 0 ? -1 : 1);
  }
}
function drawHive(ctx, C) {
  const h = W.props.hive; if (h.state === 'hidden') return;
  const n = night(), N = c => n ? mixHex(c, '#0c1840', 0.4) : c;
  inked(ctx, () => scaled(ctx, h.x, h.y, () => {
    ctx.rotate(Math.sin(W.t * 1.1) * 0.05 + Math.sin(W.t * 41) * h.jab * 0.15);
    line(ctx, 0, -2.4, 0.3, -4.2, 0.35, N('#6a4a20'));           // hung off the frond
    for (let i = 0; i < 4; i++) { const y = -1.8 + i * 1.25, w = [1.5, 2.3, 2.5, 1.9][i]; ell(ctx, 0, y, w, 0.85, N(i % 2 ? '#c88a2a' : '#e0a838')); }
    if (!INK) { ell(ctx, 0.2, 2.1, 0.6, 0.45, '#2a1808'); for (let i = 0; i < 4; i++) ell(ctx, -0.6, -1.8 + i * 1.25, 0.7, 0.25, 'rgba(255,240,180,0.35)'); }
    if (h.drip > 0 && !INK) { ell(ctx, 0.3, 2.9, 0.35, 0.6 + 0.3 * Math.sin(W.t * 3), '#e8a018'); }
  }));
  const busy = clamp(h.buzz, 0, 3);
  if (busy > 0.05) drawSwarmAt(ctx, h.x, h.y, Math.round(lerp(2, busy >= 2 ? 9 : 4, Math.min(1, busy / 2))), busy >= 2 ? 1.7 : 1.2);
}
function drawNest(ctx, C) {
  const p = W.props.nest; if (p.state === 'hidden') return;
  const sand = night() ? '#7d7466' : '#e2c48a', dark = night() ? '#5e5648' : '#c4a066';
  if (p.mound > 0) ell(ctx, p.x, p.y - 0.3, 5 * p.mound, 1.3 * p.mound, sand);
  if (p.eggs > 0 && p.cover < 1) {
    ell(ctx, p.x, p.y, 4.6, 1.3, dark);
    const n = Math.round(p.eggs * 9);
    for (let i = 0; i < n; i++) ell(ctx, p.x - 3 + (i % 5) * 1.5, p.y - 0.4 - Math.floor(i / 5) * 0.7, 0.65, 0.6, night() ? '#d8d4c8' : '#fbf6e6');
    if (p.cover > 0) { ctx.globalAlpha = clamp(p.cover, 0, 1); ell(ctx, p.x, p.y - 0.4, 4.8, 1.5, sand); ctx.globalAlpha = 1; }
  }
  if (p.hatch > 0) for (let i = 0; i < 6; i++) { const a = i * 1.1; if (p.hatch * 6 > i) W.parts.length < 400 && rnd() < 0.02 && W.parts.push({ k: 'sand', x: p.x + Math.cos(a) * 2, y: p.y - 0.5, vx: Math.cos(a) * 12, vy: -15, g: 70, life: 0.8, max: 0.8 }); }
}
function drawHatchling(ctx, x, y, dir, k, phase) {
  const n = night(), shell = n ? '#2a3028' : '#4a4232', skin = n ? '#3e4a40' : '#6a6a5a';
  inked(ctx, () => scaled(ctx, x, y, () => {
    ctx.scale(dir, 1);
    const f = Math.sin(phase) * 0.6;
    line(ctx, 0.5, 0, 1.4, 0.4 + f, 0.35, skin); line(ctx, -0.5, 0, -1.3, 0.4 - f, 0.3, skin);
    ell(ctx, 0, -0.5, 1.2, 0.75, shell); ell(ctx, 1.4, -0.7, 0.5, 0.4, skin);
  }, k));
}
function hatchlingPos(p, i) {
  const start = i * 0.11, u = clamp((p.go - start) / 0.4, 0, 1), sx = p.x + (i - 2.5) * 1.2, ex = shoreEdge() - 6 - i * 2;
  return { u, x: lerp(sx, ex, u), y: p.y + Math.sin(i * 2.3) * 1.5 + u * 3, dir: ex < sx ? -1 : 1 };
}
function drawHatchlings(ctx, C) {
  const p = W.props.hatchlings; if (p.state === 'hidden') return;
  for (let i = 0; i < 6; i++) {
    const h = hatchlingPos(p, i);
    if (h.u >= 1) continue;
    const wet = h.x < shoreEdge();
    if (wet) { ctx.save(); ctx.beginPath(); ctx.rect(view.left, view.top, view.vw, h.y - 0.3 - view.top); ctx.clip(); }
    drawHatchling(ctx, h.x, h.y + (wet ? 0.6 : 0), h.dir, 1.4, W.t * 14 + i);
    if (wet) ctx.restore();
  }
}
// Where a digging turtle is in her stroke: 0 flippers forward .. 1 swept back (about 1.1 strokes a second).
function turtleDig(a) { return 0.5 - 0.5 * Math.cos(W.t * 7); }
// A sea turtle coming ashore: side on, a domed shell, a beaked head, flippers that row as she crawls.
function drawTurtle(ctx, C, a) {
  if (!a.visible) return;
  const n = night(), shell = n ? '#4a5640' : '#7a8a42', plate = n ? '#3a4432' : '#5e6c32', skin = n ? '#6a7a6a' : '#9ab88a', d = a.dir || 1;
  const wet = a.water != null && a.y >= a.water - 1;
  if (wet) { ctx.save(); ctx.beginPath(); ctx.rect(view.left, view.top, view.vw, a.water + 0.4 - view.top); ctx.clip(); }
  const f = a.crawl ? Math.sin(a.phase) : 0, k = 1.5, dg = a.dig > 0 ? turtleDig(a) * 2 - 1 : null;   // -1 reaching forward .. 1 swept back
  inked(ctx, () => scaled(ctx, a.x, a.y + (a.sink || 0) * 2.2, () => {
    ctx.scale(d, 1);
    // far flippers, the shell, the head, near flippers
    if (dg != null) ctx.rotate(Math.sin(W.t * 7) * 0.025 * a.dig);   // she rocks with the effort
    // digging: big sweeps of the front flippers, forward and down then back and up, out to the side
    const fx1 = dg != null ? 3.4 - dg * 2.2 : 3.2 + f * 0.8, fr1 = dg != null ? -0.2 - dg * 0.9 : -0.4 - f * 0.4;
    ell(ctx, fx1, -0.6 - (dg != null ? Math.max(0, dg) * 1.2 : 0), 2.6, 0.75, dim(skin, 0.2), fr1);
    shape(ctx, shell, c => { c.moveTo(-5.4, -0.6); c.quadraticCurveTo(-4.6, -4.8, 0.4, -4.9); c.quadraticCurveTo(4.6, -4.6, 5.2, -0.8); c.quadraticCurveTo(0, 0.4, -5.4, -0.6); c.closePath(); });
    ell(ctx, 6.8, -1.9, 1.7, 1.2, skin, -0.2);
    shape(ctx, skin, c => { c.moveTo(5, -1); c.quadraticCurveTo(6, -2.6, 6.4, -1.4); c.lineTo(5.6, -0.2); c.closePath(); });
    if (dg != null) {
      // the near front flipper: a long paddle, raised as it sweeps back, with a fan of sand off its tip
      const ang = 0.4 + dg * 1.3, px = 3.4 - dg * 2.8, py = 0.2 - Math.max(0, dg) * 2.2;
      ell(ctx, px, py, 3.4, 1, skin, ang);
      if (!INK) for (let i = 0; i < 4; i++) ell(ctx, px - Math.cos(ang) * 2.8 + (i - 1.5) * 0.5, py - Math.sin(ang) * 2.8 + Math.abs(i - 1.5) * 0.3, 0.3, 0.22, C.sandDark || '#c8a878');
      // rear flipper braced and shuffling
      ell(ctx, -4.6, 0.1, 1.7, 0.6, skin, -0.2 - 0.5 * Math.max(0, Math.sin(W.t * 7 + 1)));
    } else {
      ell(ctx, 3 - f * 0.8, 0.1, 2.6, 0.8, skin, 0.35 + f * 0.4);
      ell(ctx, -4.6 + f * 0.5, 0, 1.6, 0.6, skin, -0.2);
    }
    if (INK) return;
    for (const [x, y, w] of [[-2.6, -2.6, 1.6], [0.2, -3.4, 1.8], [2.8, -2.6, 1.5], [-1.2, -1.2, 1.4], [1.6, -1.2, 1.4]]) ell(ctx, x, y, w, 0.75, plate);
    ell(ctx, -0.6, -4, 2.4, 0.4, 'rgba(255,255,255,0.22)');
    ell(ctx, 7.4, -2.3, 0.28, 0.28, '#1b1420'); ell(ctx, 7.35, -2.4, 0.09, 0.09, '#ffffff');
    if (a.tear) ell(ctx, 7.2, -1.6 + ((W.t * 0.6) % 1) * 1.2, 0.18, 0.28, '#9fd3f2');   // turtles do cry as they lay
  }, k));
  if (wet) { ctx.restore(); ctx.globalAlpha = 0.6; ell(ctx, a.x, a.water + 0.3, 7, 0.9, C.foam); ctx.globalAlpha = 1; }
}
// The shell as a honey pot: drawn over the shell prop wherever it is.
function drawHoney(ctx) {
  const p = W.props.shell; if (p.state === 'hidden' || !(p.honey > 0)) return;
  const x = p.x, y = p.y, k = PROP_SCALE;
  ell(ctx, x, y - 0.6 * k, 2.4 * k * Math.min(1, 0.5 + p.honey), 0.7 * k, '#e8a018');
  ell(ctx, x - 0.6 * k, y - 0.75 * k, 0.8 * k, 0.2 * k, '#ffe080');
}
function drawSwell(ctx) {
  const g = W.wilson; if (!(g.swell > 0.02) || g.away) return;
  const s = anchor('wilson.seat'), d = g.rig.d || g.dir || 1, k = Math.min(1, g.swell);
  if (!isFinite(s.x) || !isFinite(s.y)) return;
  const r = ctx.createRadialGradient(s.x - d * 1, s.y - 1, 0, s.x - d * 1, s.y - 1, 4.5 * k + 1);
  r.addColorStop(0, `rgba(235,40,30,${0.75 * k})`); r.addColorStop(1, 'rgba(235,40,30,0)');
  ctx.fillStyle = r; ctx.beginPath(); ctx.arc(s.x - d * 1, s.y - 1, 4.5 * k + 1, 0, TAU); ctx.fill();
  // a throb
  if (k > 0.5 && Math.sin(W.t * 5) > 0.6) { ctx.strokeStyle = 'rgba(220,40,30,0.8)'; ctx.lineWidth = 0.35; for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(s.x - d * (4.5 + Math.abs(i)), s.y - 1 + i * 2); ctx.lineTo(s.x - d * (6.5 + Math.abs(i)), s.y - 1 + i * 2.8); ctx.stroke(); } }
}

// Back layer (from drawVisitors, behind the palm): the whale, the story rainbow and rain cloud, spouts.
function drawWildlifeBack(ctx, C) {
  const P = W.props, A = W.animals;
  if (P.rainbow.state !== 'hidden') drawRainbow(ctx, P.rainbow.x, P.rainbow.r || 60, P.rainbow.show);
  if (A.whale.visible) drawWhale(ctx, C, A.whale);
  if (A.pod.v) POD_DEF.draw(ctx, C, A.pod.v);
  drawWildDots(ctx, C, true);
}
// After the palm and before Wilson: the hive in the crown, the nest in the sand, the turtle.
function drawWildlifeMid(ctx, C) {
  drawHive(ctx, C);
  drawNest(ctx, C);
  drawTurtle(ctx, C, W.animals.turtle);
  drawHatchlings(ctx, C);
  if (typeof drawWildlife2Mid === 'function') drawWildlife2Mid(ctx, C);
}
// In front of Wilson: bees, butterflies, fireflies, honey, the rain cloud, his sore behind.
function drawWildlifeFront(ctx, C) {
  const A = W.animals, P = W.props;
  drawHoney(ctx);
  const bee = A.bee; if (bee.visible) drawBee(ctx, bee.x, bee.y, 0.8, bee.dir, bee.sting);
  const sw = A.swarm; if (sw.visible) drawSwarmAt(ctx, sw.x, sw.y, sw.giveup ? 14 : 22, sw.giveup ? 2.2 : 1.6);
  const b = A.butterfly;
  if (b.visible) drawButterfly(ctx, b.x, b.y + (b.perch ? 0 : Math.sin(W.t * 4) * 1.2), 1.5, b.perch ? 0.4 + Math.sin(W.t * 1.5) * 0.9 : W.t * 16, BUTTERFLY_COLS[b.col || 0], b.dir);
  if (P.flies.state !== 'hidden') drawFireflies(ctx, storyFlies.map(f => ({ ...f, x: f.x, y: f.y })), 1);
  if (P.flies.caught > 0) {
    // one caught: it glows between his fingers
    const hnd = W.wilson.rig.armR.e, a = P.flies.caught * (0.6 + 0.4 * Math.sin(W.t * 3));
    const g = ctx.createRadialGradient(hnd.x, hnd.y, 0, hnd.x, hnd.y, 7);
    g.addColorStop(0, `rgba(230,255,140,${0.7 * a})`); g.addColorStop(1, 'rgba(200,255,120,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(hnd.x, hnd.y, 7, 0, TAU); ctx.fill();
  }
  const rc = A.raincloud;
  if (rc.visible) { if (rc.rain > 0) drawRainCurtain(ctx, rc.x + 1.5 * rc.size, rc.y + 4 * rc.size, 22 * rc.size, GROUND + 3, rc.rain, -1); drawRainCloud(ctx, rc.x, rc.y, rc.size); }
  if (typeof drawWildlife2Front === 'function') drawWildlife2Front(ctx, C);
  drawWildDots(ctx, C, false);
}
function drawVisitorsFront(ctx, C) { for (const v of W.visitors) if (v.def && v.def.front) v.def.draw(ctx, C, v); }

/* ---------------------------------------------------------------- thought pictures */
function drawWildlifeIcon(ctx, b, t) {
  if (b.icon === 'honey') {
    // a honey pot with a dipper, a bee circling it
    ell(ctx, 0, 1.4, 4, 3.2, '#1b1420'); ell(ctx, 0, 1.4, 3.6, 2.8, '#e8a018');
    rect(ctx, -2.8, -2, 5.6, 1.2, '#1b1420'); rect(ctx, -2.5, -1.8, 5, 0.8, '#c88a2a');
    text(ctx, 'HONEY', 0, 1.8, 1.6, '#7a4a08', 'sans-serif');
    line(ctx, 1.2, -1.5, 3.8, -4.6, 0.5, '#8a6030');
    drawBee(ctx, Math.cos(t * 3) * 5, -3 + Math.sin(t * 3) * 1.2, 0.7, -Math.sign(Math.sin(t * 3)) || 1);
    return true;
  }
  if (b.icon === 'butterfly') { drawButterfly(ctx, 0, 0.5, 1.9, t * 6, BUTTERFLY_COLS[0]); return true; }
  if (b.icon === 'turtle') { drawHatchling(ctx, 0, 2, 1, 2.6, t * 8); return true; }
  if (b.icon === 'firefly') {
    // a firefly, its tail lit up
    const glow = 0.6 + 0.4 * Math.sin(t * 4), g = ctx.createRadialGradient(-1.6, 1, 0, -1.6, 1, 5);
    g.addColorStop(0, `rgba(230,255,120,${glow})`); g.addColorStop(1, 'rgba(230,255,120,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(-1.6, 1, 5, 0, TAU); ctx.fill();
    ell(ctx, 0.6, 0, 2.6, 1.3, '#3a2a20'); ell(ctx, -1.8, 0.9, 1.5, 1.1, '#f4ff9a'); ell(ctx, 3, -0.4, 1, 1, '#1b1420');
    ctx.globalAlpha = 0.6; ell(ctx, 0.4, -1.6, 2.2, 1, '#e8f4ff', -0.3); ctx.globalAlpha = 1;
    return true;
  }
  return false;
}

/* ================================================================= Wilson */
// Anims for the nature stories (see the header).
Object.assign(ANIMS, {
  poke: t => ({ armR: 2.9 + 0.18 * Math.sin(t * 14), bendR: 0.25 + 0.2 * Math.sin(t * 14), armL: 0.4, head: 0.55, lean: -0.08, eyes: 'open', mouth: 'flat', dx: 0.3 * Math.sin(t * 14) }),
  cradle: t => ({ armR: 3.0, bendR: 0.12, wristR: -0.3, armL: 2.85, bendL: 0.2, head: 0.6, lean: -0.1, eyes: 'open', mouth: 'smile', dx: 0.2 * Math.sin(t * 2) }),
  lick: t => ({ armR: 1.75 + 0.12 * Math.sin(t * 8), bendR: 2.1, armL: 1.1, bendL: 1.2, head: -0.05, lean: 0.02, eyes: 'closed', mouth: Math.sin(t * 8) > 0 ? 'o' : 'smile' }),
  yowch: t => { const u = clamp(t / 0.9, 0, 1), up = Math.sin(u * Math.PI); return { lift: 7 * up, armL: -0.7, armR: -0.8, bendL: 1.1, bendR: 1.1, legL: -0.4 * up, legR: 0.7 * up, kneeR: 0.8 * up, kneeL: 0.3, lean: -0.2 + 0.1 * Math.sin(t * 20), head: 0.45, eyes: 'wide', mouth: 'o' }; },
  rubSeat: t => ({ armR: -0.75 + 0.12 * Math.sin(t * 12), bendR: 1.15, armL: -0.6, bendL: 1, lean: 0.18, head: -0.1, eyes: 'closed', mouth: 'flat', dx: 0.2 * Math.sin(t * 6) }),
  sneeze: t => t < 1.2 ? ({ head: 0.25 + t * 0.25, lean: -0.15 - t * 0.08, armL: 0.3, armR: 0.35, eyes: 'closed', mouth: 'o' }) : ({ head: -0.45, lean: 0.35, armL: 0.9, armR: 1, bendL: 0.6, bendR: 0.6, eyes: 'closed', mouth: 'o', dx: -0.6 }),
  crossEyed: t => Object.assign({}, SIT, { lean: -0.12, armL: 0.35, armR: 0.45, head: -0.08, eyes: 'cross', mouth: 'o' }),
  catchFly: t => { const c = Math.max(0, Math.sin(t * 5)); return { armR: 2.2 + 0.6 * c, armL: 2.3 + 0.6 * c, bendR: 0.2 + 0.4 * (1 - c), bendL: 0.2 + 0.4 * (1 - c), lift: 2 * c, head: 0.4, lean: -0.05, eyes: 'open', mouth: 'o' }; },
  cupped: t => ({ armR: 1.35, bendR: 1.25, armL: 1.3, bendL: 1.3, head: -0.4, lean: 0.18, eyes: 'open', mouth: 'smile' }),
  sneezeSit: (t, g) => Object.assign({}, SIT, ANIMS.sneeze(t, g), { lift: 0, dx: t < 1.2 ? 0 : -0.4 }),
  palmUp: t => ({ armR: 1.45, bendR: 0.15, wristR: -0.6, armL: 0.2, head: 0.5, lean: -0.05, eyes: 'open', mouth: 'flat' }),
  drink: t => ({ armR: 0.6, armL: 0.6, bendR: 0.4, bendL: 0.4, head: 0.75, lean: -0.22, eyes: 'closed', mouth: 'o' }),
  shoo: t => ({ armR: 2.6 + 0.6 * Math.sin(t * 16), armL: 2.6 - 0.6 * Math.sin(t * 16), bendR: 0.4, bendL: 0.4, lift: Math.abs(Math.sin(t * 8)) * 1.4, head: 0.35, eyes: 'wide', mouth: 'o' })
});
ANIM_EXPRESSION && Object.assign(ANIM_EXPRESSION, { lick: 'happy', yowch: 'surprised', cupped: 'happy' });

// The sore seat: see the header. Called from updateWilson with the pose the anim made.
const SORE_YELP = 1.5;
function sorePose(g, p) {
  if (!(W.state && W.state.sore_seat > 0) || g.ride || (current && current.id === 'honey-trap')) { g.soreFrom = null; return p; }
  const sitting = SITTING.includes(g.anim) || g.anim === 'sitDown' || g.anim === 'standUp';
  if (!sitting) return p;
  // the first time in an episode: down he goes, and straight back up again
  if (g.soreEp !== current) { g.soreEp = current; g.soreFrom = W.t; g.soreHit = false; }
  const u = g.soreFrom == null ? 99 : W.t - g.soreFrom;
  const stand = Object.assign({}, p, { hip: BASE.hip, legL: 0, legR: 0, kneeL: 0, kneeR: 0, lift: 0 });
  if (u < 0.45) { const k = ease(u / 0.45); return Object.assign({}, stand, { hip: lerp(BASE.hip, 5, k), kneeL: 0.9 * k, kneeR: 0.8 * k, legL: 0.6 * k, legR: 0.5 * k, lean: 0.2 * k, eyes: 'open', mouth: 'smile' }); }
  if (u < SORE_YELP) {
    if (!g.soreHit) { g.soreHit = true; fx('bonk', anchor('wilson.seat')); g.swell = Math.max(g.swell || 0, 0.6); g.expr = 'surprised'; g.exprUntil = W.t + 2; }
    return Object.assign({}, BASE, ANIMS.yowch(u - 0.45, g));
  }
  // and from then on he does it standing up, with a hand to his behind now and then
  if (Math.sin(W.t * 0.7) > 0.85) Object.assign(stand, { armL: -0.6, bendL: 1 });
  return stand;
}
// A special has finished: one story less before he can sit again.
function soreSeatTick(ep, values) {
  if (ep.kind !== 'everyday' && ep.id !== 'honey-trap' && values.sore_seat > 0) values.sore_seat -= 1;
}
