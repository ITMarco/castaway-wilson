'use strict';
/* Castaway Wilson - Wilson: poses, rig and drawing */
/* ------------------------------------------------------- Wilson: poses */
const BASE = { hip: 10, lean: 0, legL: 0, legR: 0, armL: 0.12, armR: -0.08, head: 0, dx: 0, lift: 0, eyes: 'open', mouth: 'flat' };
const SIT = { hip: 3, legL: 1.62, legR: 1.55, kneeL: 0.42, kneeR: 0.3 };
// A stride: phase f, the leg forward by `reach` at contact; the swinging leg's knee bends most as
// it passes under him, the standing leg stays nearly straight. Arms swing against the legs.
function stride(f, reach, knee, armSwing, armBase = 0) {
  const s = Math.sin(f), c = Math.cos(f);
  return {
    legL: s * reach, legR: -s * reach,
    kneeL: 0.08 + knee * Math.pow(Math.max(0, c), 1.6), kneeR: 0.08 + knee * Math.pow(Math.max(0, -c), 1.6),
    armL: armBase - s * armSwing, armR: armBase + s * armSwing,
    bendL: 0.18 + 0.35 * Math.max(0, -s), bendR: 0.18 + 0.35 * Math.max(0, s)
  };
}
const SMOKE_T = 3.4;   // seconds per drag on the cigarette (see smoke and updateCig)
const EAT_BITE = 0.9;   // seconds per mouthful (see eat and updateWilson)
const SHOVEL_T = 1.8, BAIL_T = 1.5;   // seconds per shovelful / bucketful
// Keyframes over a cycle (c 0..1): each frame is { c, ...numbers }; between two frames every number
// eases in and out. The last frame should match the first, so the cycle loops without a jump.
function keyframes(frames, c) {
  let i = 0; while (i < frames.length - 2 && c >= frames[i + 1].c) i++;
  const a = frames[i], b = frames[i + 1], k = ease(clamp((c - a.c) / ((b.c - a.c) || 1), 0, 1)), out = {};
  for (const key in a) if (key !== 'c') out[key] = lerp(a[key], b[key] ?? a[key], k);
  return out;
}
// One shovelful (see the shovel anim). x, y: where the blade meets the shaft, from his hip, forwards and down, in body
// units (the sand is at y 10); ang: the shaft's tilt from upright, its handle back towards him
// (pi/2 is level); load: sand on the blade; step: his near foot pressing down on the blade.
const SHOVEL_TOSS = 0.8;   // the moment the sand leaves the blade
const SHOVEL_KEYS = [
  { c: 0,    x: 7.5, y: 9.0,  ang: 0.35, load: 0, lean: 0.28, hip: 9.6, knee: 0.25, step: 0,    head: -0.25 },   // blade on the sand
  { c: 0.16, x: 7.3, y: 9.6,  ang: 0.25, load: 0, lean: 0.34, hip: 9.5, knee: 0.3,  step: 0.35, head: -0.3 },    // foot on the blade
  { c: 0.34, x: 7.0, y: 11.8, ang: 0.2,  load: 0, lean: 0.4,  hip: 9.1, knee: 0.45, step: 0.15, head: -0.3 },    // pushed in
  { c: 0.5,  x: 7.8, y: 9.7,  ang: 0.62, load: 1, lean: 0.52, hip: 8.8, knee: 0.6,  step: 0,    head: -0.25 },   // levered back
  { c: 0.66, x: 7.2, y: -0.5, ang: 1.5,  load: 1, lean: 0.12, hip: 9.8, knee: 0.25, step: 0,    head: 0.05 },    // lifted, level
  { c: SHOVEL_TOSS, x: 9.4, y: -3.8, ang: 2.0, load: 1, lean: 0.02, hip: 10, knee: 0.15, step: 0, head: 0.15 },   // flicked up and out
  { c: 0.87, x: 8.8, y: -2.0, ang: 1.75, load: 0, lean: 0.06, hip: 10, knee: 0.15, step: 0,    head: 0.1 },     // tossed
  { c: 1,    x: 7.5, y: 9.0,  ang: 0.35, load: 0, lean: 0.28, hip: 9.6, knee: 0.25, step: 0,    head: -0.25 }
];
// One paddle stroke (see the paddle anim), sitting in a boat: x, y where the blade meets the shaft (the
// throat), from his hip, forwards and down, in body units (the sea is at about y 4); ang: the shaft's
// tilt from upright, its grip back towards him. Solo canoe style, always on his near side: reach
// forward, plant the blade (catch), pull it back past his hip, a twist at the end to keep the boat
// straight (the J), lift it out and swing it forward low over the water. His far hand on the T-grip
// crosses in front of his chest; his near hand holds the shaft just above the blade.
const PADDLE_T = 1.5, PADDLE_CATCH = 0.1;   // seconds per stroke; the moment the blade goes in
const PADDLE_LEN = 11.5, PADDLE_BLADE = 4.2;  // body units: throat to grip, throat to blade tip
// (his top hand stays about level with his shoulders, in front of him, as the pivot of the stroke)
const PADDLE_KEYS = [
  { c: 0,    x: 7.2, y: 1.6,  ang: 0.19,  lean: 0.34, head: 0.0 },    // reaching forward
  { c: PADDLE_CATCH, x: 7.0, y: 3.2, ang: 0.17, lean: 0.33, head: 0.0 },   // catch: blade in
  { c: 0.45, x: 2.8, y: 3.6,  ang: -0.19, lean: 0.14, head: 0.06 },   // the pull
  { c: 0.6,  x: -0.4, y: 3.2, ang: -0.47, lean: 0.02, head: 0.1 },    // past his hip: the J
  { c: 0.7,  x: -0.6, y: 0.4, ang: -0.47, lean: 0.04, head: 0.1 },    // out of the water
  { c: 0.88, x: 5.2, y: -0.2, ang: 0.02,  lean: 0.26, head: 0.03 },   // swung forward, skimming the sea
  { c: 1,    x: 7.2, y: 1.6,  ang: 0.19,  lean: 0.34, head: 0.0 }
];
// One arm of the front crawl at stroke position k (any number; one stroke per 1): its angle (0
// straight down, pi/2 ahead of him; it keeps going round, so the angle only ever decreases), elbow bend.
const CRAWL_T = 1.4;
function crawlArm(k) {
  const n = Math.floor(k), ph = k - n, off = -TAU * n;
  if (ph < 0.6) { const u = ph / 0.6; return { ang: off + lerp(1.45, -1.25, ease(u)), bend: 0.15 + 0.45 * Math.sin(Math.PI * u), wrist: -0.3 * Math.sin(Math.PI * u) }; }
  const u = (ph - 0.6) / 0.4;   // recovery: elbow up and bent, hand trailing close to his side
  return { ang: off + lerp(-1.25, 1.45 - TAU, ease(u)), bend: 0.2 + 1.35 * Math.sin(Math.PI * Math.min(1, u * 1.3)), wrist: 0.5 * Math.sin(Math.PI * u) };   // straightens as it reaches forward
}
// Anticipation: the first ANTIC_T of a jump is a dip to push off from (knees bent, arms back a
// little); lift is held at 0 until then. crouch(p, k) adds a dip of depth k to a pose.
const ANTIC_T = 0.14;
function crouch(p, k) {
  if (k <= 0) return p;
  p.hip = (p.hip ?? 10) - 1.1 * k; p.kneeL = (p.kneeL || 0) + 0.55 * k; p.kneeR = (p.kneeR || 0) + 0.4 * k; p.lean = (p.lean || 0) + 0.12 * k;
  return p;
}
function antic(t, pose) {
  if (t >= ANTIC_T * 2) return pose;
  if (t >= ANTIC_T) return crouch(pose, 1 - (t - ANTIC_T) / ANTIC_T);   // pushing off: the legs straighten as he rises
  const k = Math.sin(t / ANTIC_T * Math.PI * 0.5);   // down into the dip
  pose.lift = 0; pose.armL = lerp(0.3, pose.armL ?? 0.2, 0.3); pose.armR = lerp(0.3, pose.armR ?? 0.2, 0.3);
  return crouch(pose, k);
}
const ANIMS = {
  idle: t => ({ armL: 0.14 + 0.04 * Math.sin(t * 2.1), armR: -0.1 + 0.04 * Math.sin(t * 2.1 + 1) }),
  walk: (t, g) => Object.assign(stride(g.walkPhase, 0.5, 0.95, 0.4), { lean: 0.06 + 0.02 * Math.cos(2 * g.walkPhase), head: 0.03 * Math.sin(2 * g.walkPhase) }),
  run: (t, g) => Object.assign(stride(g.walkPhase, 0.75, 1.7, 0.8, 0.5), { bendL: 0.85, bendR: 0.85, lift: Math.abs(Math.cos(g.walkPhase)) * 1.4, lean: 0.25, mouth: 'smile' }),
  panic: (t, g) => Object.assign(stride(g.walkPhase, 0.8, 1.6, 0), { armL: 3.1 + 0.3 * Math.sin(t * 25), armR: 3.0 - 0.3 * Math.sin(t * 25), bendL: 0.25, bendR: 0.25, lift: Math.abs(Math.cos(g.walkPhase)) * 1.6, lean: 0.12, eyes: 'closed', mouth: 'o', head: 0.2 * Math.sin(t * 18) }),
  sleep: t => Object.assign({}, SIT, { lean: -0.28, armL: 0.35, armR: 0.45, head: -0.4 + 0.05 * Math.sin(t * 1.4), eyes: 'closed', mouth: 'o' }),
  wake: t => Object.assign({}, SIT, { lean: -0.2, armL: 0.35, armR: 0.45, head: 0.05, eyes: t < 0.25 ? 'closed' : 'open' }),
  standUp: t => { const k = ease(clamp(t / 0.5, 0, 1)); return { hip: lerp(3, 10, k), legL: lerp(1.5, 0, k), legR: lerp(1.42, 0, k), lean: lerp(0.5, 0, k), armL: 0.6, armR: 0.6 }; },
  sitDown: t => { const k = ease(clamp(t / 0.5, 0, 1)); return { hip: lerp(10, 3, k), legL: lerp(0, 1.5, k), legR: lerp(0, 1.42, k), lean: lerp(0.3, -0.28, k), armL: 0.4, armR: 0.5, head: lerp(0, -0.4, k), eyes: k > 0.8 ? 'closed' : 'open' }; },
  lookUp: () => ({ head: 0.65, armL: 0.08, armR: -0.04, lean: -0.06 }),
  shake: t => { const j = Math.sin(t * 38); return { armL: 1.45 + 0.12 * j, armR: 1.38 + 0.12 * j, lean: 0.16, dx: 0.7 * j, head: 0.35, eyes: 'wide', mouth: 'o' }; },
  kick: t => t < 0.16 ? { legR: -0.5, kneeR: 1.2, armL: 0.5, armR: -0.5, lean: -0.05 } : { legR: 1.15, kneeR: 0.05, armL: -0.7, armR: 0.8, lean: -0.12, mouth: 'o' },
  // turned away from someone, bent over and wiggling his behind at them
  taunt: t => { const w = Math.sin(t * 11); return { lean: 0.62, hip: 9.2, legL: 0.25, legR: -0.05, kneeL: 0.35, kneeR: 0.2, armL: 0.5 + 0.35 * w, armR: 0.5 - 0.35 * w, bendL: 0.4, bendR: 0.4, dx: 0.8 * w, head: -0.55, mouth: 'smile' }; },
  hop: t => antic(t, { lift: Math.abs(Math.sin((t - ANTIC_T) * 9)) * 3.2, legR: 1.0, kneeR: 1.3, legL: -0.08, kneeL: 0.15, armL: 0.95, armR: 1.05, lean: 0.65, eyes: 'closed', mouth: 'o', dx: Math.sin(t * 3.2) * 4 }),
  sigh: () => ({ lean: 0.25, head: -0.3, armL: 0.05, armR: 0, mouth: 'o' }),
  dazed: t => ({ lean: 0.14 * Math.sin(t * 3.4), dx: 1.6 * Math.sin(t * 3.4), head: 0.15 * Math.sin(t * 3.4 + 1), armL: 0.45 + 0.1 * Math.sin(t * 3), armR: -0.35, eyes: 'dazed', mouth: 'o' }),
  pickUp: t => { const k = Math.sin(clamp(t / 0.5, 0, 1) * Math.PI); return { lean: 1.0 * k, hip: 10 - 3 * k, legL: 0.6 * k, legR: 0.1 * k, kneeL: 0.9 * k, kneeR: 0.6 * k, armR: 0.15 * k + 0.05, armL: 0.3 * k }; },
  cheer: t => antic(t, { armL: 3.15, armR: 3.3, bendL: 0.15, bendR: 0.15, lift: Math.abs(Math.sin((t - ANTIC_T) * 7)) * 2.2, head: 0.3, mouth: 'smile' }),
  windUp: t => { const k = ease(clamp(t / 0.4, 0, 1)); return { armL: lerp(0.2, 3.3, k), armR: lerp(0.2, 3.4, k), lean: -0.18 * k, lift: (0.8 + 0.3 * Math.sin(t * 5)) * k, head: 0.15, mouth: 'smile' }; },
  slam: () => ({ armL: 1.15, armR: 1.2, lean: 0.55, hip: 8, legL: 0.3, kneeL: 0.5, kneeR: 0.3, eyes: 'wide', mouth: 'o' }),
  ouch: t => { const j = Math.sin(t * 30); return { armL: 0.9 + 0.5 * j, armR: 0.9 - 0.5 * j, lift: Math.abs(Math.sin(t * 8)) * 1.5, eyes: 'closed', mouth: 'o', lean: 0.05 }; },
  rubNose: t => ({ armR: 2.2 + 0.15 * Math.sin(t * 14), armL: 0.2, lean: 0.05, head: -0.1, eyes: 'closed', mouth: 'flat' }),
  startle: t => ({ lift: t < 0.2 ? t * 15 : 3 * Math.max(0, 1 - (t - 0.2) * 3), armL: 1.9, armR: 2.0, bendL: 0.7, bendR: 0.7, lean: -0.25, eyes: 'wide', mouth: 'o', head: 0.25 }),
  // Forest's debut: patting his shirt and shorts for something useful, and painting a face, bent over
  patPockets: t => ({ armL: 0.55 + 0.3 * Math.abs(Math.sin(t * 7)), bendL: 1.5, armR: 0.45 + 0.35 * Math.abs(Math.sin(t * 7 + 1.6)), bendR: 1.3, head: -0.35, lean: 0.08, mouth: 'flat' }),
  paint: t => ({ lean: 0.75, hip: 8.5, legL: 0.35, legR: 0.1, kneeL: 0.5, kneeR: 0.35, head: -0.2, armL: 0.45, armR: 1.15 + 0.22 * Math.sin(t * 9), bendR: 0.35 + 0.2 * Math.sin(t * 13), mouth: 'smile' }),
  peek: t => ({ lean: 0.75, hip: 8.5, legL: 0.35, legR: 0.1, kneeL: 0.5, kneeR: 0.35, head: -0.25, armL: 0.5, armR: 0.4, eyes: 'open' }),
  // digging like a dog: on hands and knees, scooping sand back between his legs
  dig: t => { const s = Math.sin(t * 13); return { plant: false, hip: 4.4, legL: 0.12, legR: 0.02, kneeL: 1.7, kneeR: 1.62, lean: 1.3, armL: 0.35 + 0.55 * s, armR: 0.35 - 0.55 * s, bendL: 0.25, bendR: 0.25, head: 0.8, mouth: 'smile' }; },
  // digging with a shovel (it still turns up from nowhere: fetching it is phase 5 of the finesse pass).
  // The shovel leads (SHOVEL_KEYS: where its blade is, how far the shaft tilts) and his hands reach
  // for its grips; the body follows: plant the blade, foot on it, push it in, lever back, lift the
  // load of sand level, flick it up and out onto the pile, and back down for the next.
  shovel: t => { const c = (t % SHOVEL_T) / SHOVEL_T, k = keyframes(SHOVEL_KEYS, c);
    return { gear: 'shovel', reachL: 'tool', reachR: 'tool', tool: { kind: 'shovel', x: k.x, y: k.y, ang: k.ang, load: k.load },
      lean: k.lean, hip: k.hip, legL: 0.42, legR: -0.12 + k.step, kneeL: k.knee, kneeR: 0.15 + k.step * 1.6,
      armL: 1.2, armR: 1.2, bendL: 0.5, bendR: 0.5, head: k.head, mouth: c > 0.3 && c < 0.55 ? 'flat' : c > 0.7 && c < 0.86 ? 'o' : 'smile', eyes: c > 0.36 && c < 0.5 ? 'closed' : 'open' }; },
  // bailing with a bucket (from nowhere): scoop low, swing it up and forward, fling, back down
  bail: t => { const c = (t % BAIL_T) / BAIL_T, k = c < 0.35 ? ease(c / 0.35) : c < 0.6 ? 1 - ease((c - 0.35) / 0.25) * 1.4 : -0.4 + ease((c - 0.6) / 0.4) * 0.4;
    // k: 1 bucket down in the sea, 0 hanging, -0.4 thrown up and out
    return { gear: 'bucket', lean: 0.1 + 0.7 * Math.max(0, k) - 0.12 * Math.max(0, -k), hip: 10 - 1.2 * Math.max(0, k), legL: 0.35, legR: -0.15, kneeL: 0.15 + 0.4 * Math.max(0, k), kneeR: 0.15,
      armL: 0.45 + 0.1 * Math.max(0, k) + 4.2 * Math.max(0, -k), armR: 0.4 + 0.1 * Math.max(0, k) + 4.2 * Math.max(0, -k), bendL: 0.1, bendR: 0.1,
      head: -0.15 * Math.max(0, k) + 0.4 * Math.max(0, -k), mouth: k < 0 ? 'o' : 'flat', eyes: k > 0.8 ? 'closed' : 'open' }; },
  // scanning the sea through binoculars (also from nowhere), slowly sweeping the horizon
  binoculars: t => ({ gear: 'binoculars', reachL: 'eye', reachR: 'eye', armL: 2, armR: 2, bendL: 0.5, bendR: 0.5, head: 0.08 * Math.sin(t * 0.7), lean: -0.04 + 0.03 * Math.sin(t * 0.7), dx: 0.4 * Math.sin(t * 0.35) }),
  peerEmpty: t => ({ reachL: 'eye', reachR: 'eye', armL: 2, armR: 2, bendL: 0.5, bendR: 0.5, head: 0.08 * Math.sin(t * 0.7), lean: -0.04 + 0.03 * Math.sin(t * 0.7), dx: 0.4 * Math.sin(t * 0.35) }),
  stare: t => ({ eyes: (t > 1.1 && t < 1.24) ? 'closed' : 'open', armL: 0.12, armR: 0.12 }),
  shrug: t => { const k = Math.sin(clamp(t / 1.2, 0, 1) * Math.PI); return { armL: 0.12 + 1.0 * k, armR: 0.12 + 1.0 * k, lift: 0.6 * k, head: 0.12 * k }; },
  nod: t => ({ head: -0.25 * Math.abs(Math.sin(t * 5)), armL: 0.12, armR: 0.1, mouth: 'flat' }),
  // sitting and sobbing (tears come from world.js), and sitting happily rocking
  cry: t => Object.assign({}, SIT, { lean: 0.22 + 0.05 * Math.sin(t * 9), armL: 1.6, armR: 1.7 + 0.08 * Math.sin(t * 9), head: -0.35 + 0.06 * Math.sin(t * 9), eyes: 'closed', mouth: 'o' }),
  happy: t => Object.assign({}, SIT, { lean: -0.1 + 0.08 * Math.sin(t * 2.4), armL: 0.5, armR: 0.6, head: 0.15 + 0.05 * Math.sin(t * 2.4), mouth: 'smile' }),
  // everyday life
  wave: t => ({ armR: 3.2 + 0.25 * Math.sin(t * 12), bendR: 0.22 + 0.08 * Math.sin(t * 12 + 1), wristR: 0.75 * Math.sin(t * 12 - 0.9), armL: 0.15, lift: Math.abs(Math.sin(t * 6)) * 1.2, head: 0.2, mouth: 'smile' }),
  // casting: rod back over his shoulder, then whipped forward (rod: its angle above level, ahead)
  cast: t => { const k = t < 0.3 ? ease(t / 0.3) : 1 - ease(clamp((t - 0.3) / 0.22, 0, 1));
    return { armL: 1.0 + 1.2 * k, armR: 1.15 + 1.9 * k, bendR: 0.25 + 0.4 * k, lean: 0.18 - 0.33 * k, rod: lerp(0.55, 2.3, k), mouth: k > 0.5 ? 'flat' : 'smile' }; },
  fish: t => ({ armL: 0.95, armR: 1.05 + 0.03 * Math.sin(t * 2), lean: -0.04, head: 0.05, rod: 0.8 + 0.03 * Math.sin(t * 2) }),
  reel: t => { const j = Math.sin(t * 22); return { armL: 1.3 + 0.25 * j, armR: 1.5 - 0.25 * j, lean: -0.3, dx: -0.8 * j, rod: 1.15 + 0.08 * j, eyes: 'wide', mouth: 'o' }; },
  // reading: the book open in both hands, pages up at his face (stash.js drawOpenBook)
  read: t => Object.assign({}, SIT, { lean: 0.12, armL: 1.05, armR: 1.15, reachR: 'bookLow', reachL: 'bookHigh', book: true, head: -0.35 + 0.03 * Math.sin(t * 0.9), eyes: (t % 6 > 5.85) ? 'closed' : 'open' }),
  // a bite every EAT_BITE seconds: the food up to his open mouth, a chomp, then chewing with it lowered
  eat: t => { const c = (t % EAT_BITE) / EAT_BITE, up = c < 0.3 ? ease(c / 0.3) : c < 0.5 ? 1 : 1 - ease((c - 0.5) / 0.5) * 0.75;
    return Object.assign({}, SIT, { lean: 0.08, armL: 0.5, armR: 1.1, reachR: 'mouth', awayR: 1 - up, head: 0.1 - 0.08 * up, mouth: c > 0.18 && c < 0.42 ? 'o' : c >= 0.5 ? (Math.sin(t * 16) > 0 ? 'flat' : 'smile') : 'flat', eyes: c > 0.3 && c < 0.5 ? 'closed' : 'open' }); },
  sitIdle: t => Object.assign({}, SIT, { lean: -0.1, armL: 0.35, armR: 0.45, head: 0.05 * Math.sin(t * 0.7) }),
  stretch: t => { const k = Math.sin(clamp(t / 1.6, 0, 1) * Math.PI); return { armL: 0.2 + 2.95 * k, armR: 0.2 + 3.05 * k, lean: -0.2 * k, lift: 0.8 * k, eyes: k > 0.5 ? 'closed' : 'open', mouth: 'o' }; },
  jumpingJack: t => { const k = t < ANTIC_T ? 0 : Math.abs(Math.sin((t - ANTIC_T) * 6)); return { armL: 0.2 + 2.85 * k, armR: 0.2 + 2.95 * k, legL: -0.35 * k, legR: 0.35 * k, kneeL: 0.3 * (1 - k), kneeR: 0.3 * (1 - k), lift: 2.2 * k, mouth: 'o' }; },
  // the feast
  growl: t => ({ armL: 1.05, armR: 1.15, lean: 0.25, hip: 9.5, kneeL: 0.25, kneeR: 0.2, bendL: 0.6, bendR: 0.6, head: -0.2, eyes: 'closed', mouth: 'o', dx: 0.25 * Math.sin(t * 40) }),
  growlSit: t => Object.assign({}, SIT, { armL: 1.05, armR: 1.15, lean: 0.2, head: -0.3, eyes: 'closed', mouth: 'o', dx: 0.25 * Math.sin(t * 40) }),
  sneak: (t, g) => Object.assign(stride(g.walkPhase, 0.45, 1.1, 0), { kneeL: 0.5 + 0.6 * Math.max(0, Math.cos(g.walkPhase)), kneeR: 0.5 + 0.6 * Math.max(0, -Math.cos(g.walkPhase)), lean: 0.5, armL: 1.25, armR: 1.4 + 0.1 * Math.sin(g.walkPhase), bendL: 0.5, bendR: 0.5, head: -0.15, mouth: 'flat' }),
  pounce: t => { if (t < 0.12) return crouch({ lean: 0.55, armL: 0.9, armR: 1.0, head: -0.1, eyes: 'wide', mouth: 'flat' }, Math.sin(t / 0.12 * Math.PI * 0.5) * 1.3);   // gathering himself
    const k = Math.sin(clamp((t - 0.12) / 0.48, 0, 1) * Math.PI), push = Math.max(0, 1 - (t - 0.12) / 0.12); return crouch({ lift: 4 * k, lean: Math.max(0.55 * push, 0.9 * k), armL: 1.5 + 0.7 * k, armR: 1.6 + 0.7 * k, legL: -0.6 * k, legR: 0.8 * k, eyes: 'wide', mouth: 'o' }, 1.3 * push); },
  cutlery: t => { const k = ease(clamp(t / 0.6, 0, 1)); return { armL: lerp(0.2, 1.75, k), armR: lerp(0.2, 1.5, k) + 0.04 * Math.sin(t * 3), lean: 0.05, head: 0.1, mouth: 'smile' }; },
  cutlerySit: t => { const k = ease(clamp(t / 2.5, 0, 1)); return Object.assign({}, SIT, { lean: -0.2, armL: lerp(0.35, 1.75, k), armR: lerp(0.45, 1.5, k), head: 0.1 * k, eyes: 'open', mouth: k > 0.9 ? 'smile' : 'flat' }); },
  lounge: t => Object.assign({}, SIT, { lean: -0.35, armL: 0.25, armR: 0.5, head: -0.05 + 0.04 * Math.sin(t * 0.8), mouth: 'smile', eyes: (t % 5 > 4.8) ? 'closed' : 'open' }),
  waddle: (t, g) => { const s = Math.sin(g.walkPhase); return Object.assign(stride(g.walkPhase, 0.32, 0.6, 0.15, 0.5), { lean: -0.14 + s * 0.08, dx: s * 0.9, head: 0.1 }); },
  wiggle: t => Object.assign({}, SIT, { dx: Math.sin(t * 9) * 0.9, lean: 0.12 * Math.sin(t * 9), armL: 0.7, armR: 0.7, mouth: 'flat' }),
  triumph: t => Object.assign({}, SIT, { bendR: 0.1, armR: 3.25 + 0.06 * Math.sin(t * 4), armL: 0.5, lean: -0.1, head: 0.25, mouth: 'smile' }),
  // blowing up the dinghy through its tube: cheeks puffed out, then a gasp for breath
  // the flare gun (out of nowhere): held up at the sky, then the kick as it fires
  aim: t => { const k = ease(clamp(t / 0.5, 0, 1)); return { gear: 'flaregun', armR: lerp(0.3, 2.45, k), bendR: 0.08, armL: 0.25 + 0.15 * k, lean: -0.12 * k, head: 0.45 * k, eyes: 'open', mouth: 'flat' }; },
  fire: t => { const kick = Math.max(0, 1 - t / 0.25); return { gear: 'flaregun', armR: 2.45 + 0.45 * kick, bendR: 0.08 + 0.3 * kick, armL: 0.4, lean: -0.12 - 0.12 * kick, dx: -0.8 * kick, head: 0.55, eyes: t < 0.3 ? 'closed' : 'wide', mouth: 'o' }; },
  // the phone: looking at it held up in front of him; tapping away at it; holding it high for a signal
  phone: t => ({ armR: 1.15, bendR: 1.35, armL: 0.9, bendL: 1.2, head: -0.22 + 0.02 * Math.sin(t * 1.7), lean: 0.04, mouth: 'flat' }),
  tap: t => ({ armR: 1.15, bendR: 1.35, armL: 1.05 + 0.08 * Math.sin(t * 26), bendL: 1.25, head: -0.25, lean: 0.06, mouth: (t % 0.8) < 0.4 ? 'flat' : 'o' }),
  phoneUp: t => ({ armR: 3.05 + 0.12 * Math.sin(t * 2.3), bendR: 0.1, wristR: 0.2 * Math.sin(t * 3), armL: 0.35, lift: 0.8 + 0.3 * Math.sin(t * 4.6), head: 0.5, lean: -0.08, eyes: 'open', mouth: 'flat' }),
  sad: t => ({ lean: 0.22 + 0.03 * Math.sin(t * 1.1), head: -0.38 + 0.03 * Math.sin(t * 1.1), armL: 0.04, armR: 0.02, bendL: 0.05, bendR: 0.05, eyes: 'sad', mouth: 'frown' }),
  sadSit: t => Object.assign({}, SIT, { lean: 0.35 + 0.04 * Math.sin(t * 1.4), armL: 0.7, armR: 0.75, bendL: 0.9, bendR: 0.9, head: -0.45, eyes: 'sad', mouth: 'frown' }),
  // chopping with an axe (two-handed, swung back over his shoulder and into the trunk)
  // a level felling swing: wound up behind his back shoulder, round past his chest, into the trunk
  chop: t => { const s = chopSwing(t), c = (t % CHOP_T) / CHOP_T, two = (a, b, m) => s < 0.5 ? lerp(a, m, s * 2) : lerp(m, b, s * 2 - 1);
    return { gear: 'axe', armL: two(-1.15, 1.0, 0.2), armR: two(-1.3, 0.9, 0.05), bendL: two(0.2, 0.2, 1.3), bendR: two(0.25, 0.25, 1.4),
      lean: lerp(-0.14, 0.2, s), dx: lerp(-0.5, 0.35, s), legL: 0.38, legR: -0.28, kneeL: 0.25, kneeR: 0.12, head: lerp(-0.05, 0.08, s),
      eyes: c > 0.5 && c < 0.72 ? 'closed' : 'open', mouth: c > 0.46 && c < 0.75 ? 'o' : 'flat' }; },
  // smoke signals: a blanket held low over the fire, then whipped up and away
  signal: t => { const c = (t % SIGNAL_T) / SIGNAL_T, k = c < 0.55 ? 0 : c < 0.68 ? ease((c - 0.55) / 0.13) : 1 - ease(clamp((c - 0.85) / 0.15, 0, 1));
    return { gear: 'blanket', armL: lerp(1.75, 2.7, k), armR: lerp(1.8, 2.75, k), bendL: 0.15, bendR: 0.15, lean: lerp(0.3, -0.08, k), head: lerp(-0.1, 0.35, k), mouth: k > 0.5 ? 'o' : 'flat' }; },
  // a drag on a cigarette: hand up to the mouth, eyes shut, then a long contented breath out
  smoke: t => { const c = (t % SMOKE_T) / SMOKE_T, up = c < 0.2 ? ease(c / 0.2) : c < 0.42 ? 1 : c < 0.6 ? 1 - ease((c - 0.42) / 0.18) : 0;
    return { armL: -0.25, bendL: 0.9, armR: 0.75, bendR: 0.55, reachR: 'mouth', awayR: 1 - up, lean: -0.08 + 0.03 * Math.sin(t * 1.3), head: 0.06 + 0.12 * up + (c > 0.55 && c < 0.85 ? 0.12 : 0),
      mouth: c > 0.2 && c < 0.45 ? 'puff' : c >= 0.55 && c < 0.85 ? 'o' : 'smile', eyes: c > 0.18 && c < 0.85 ? 'closed' : 'open' }; },
  cough: t => { const j = Math.sin(t * 28), k = Math.abs(Math.sin(t * 6)); return { lean: 0.45 + 0.2 * k, hip: 9.6, kneeL: 0.2, kneeR: 0.15, armL: 1.2, bendL: 1.1, armR: 0.55, bendR: 0.3, head: -0.15 + 0.12 * j, dx: 0.35 * j, eyes: 'closed', mouth: 'o' }; },
  blow: t => { const s = Math.sin(t * 2.6); return { armL: 1.0, armR: 1.4, reachR: 'mouth', awayR: 0.05, lean: 0.12 - 0.05 * s, head: 0.05, lift: Math.max(0, s) * 0.3, mouth: s > -0.4 ? 'puff' : 'o', eyes: s > -0.4 ? 'closed' : 'wide' }; },
  // dragging something behind him on a rope: bent forward, one arm straining back
  // shoving something heavy along in front of him: both hands on it, leaning right into it
  push: (t, g) => Object.assign(stride(g.walkPhase, 0.42, 1.0, 0, 0), { armR: 1.35 + Math.sin(g.walkPhase) * 0.05, armL: 1.25, bendR: 0.35, bendL: 0.35, lean: 0.5, head: 0.15, mouth: 'flat' }),
  // at the ship's wheel: both hands on it, hauling it round a bit one way and the other
  steer: t => ({ armR: 1.15 + 0.22 * Math.sin(t * 2.6), armL: 1.0 - 0.22 * Math.sin(t * 2.6), bendR: 0.45, bendL: 0.45, lean: 0.05, head: 0.12, mouth: 'smile' }),
  tow: (t, g) => Object.assign(stride(g.walkPhase, 0.5, 1.0, 0.3, 0.5), { armR: -1.05 + Math.sin(g.walkPhase) * 0.08, bendR: 0.05, lean: 0.38, head: 0.1, mouth: 'flat' }),
  pant: t => ({ lean: 0.75, hip: 8.5, legL: 0.45, legR: 0, kneeL: 0.6, kneeR: 0.4, armL: 0.95, armR: 1.05, head: 0.35 + 0.08 * Math.sin(t * 9), lift: 0.3 * Math.abs(Math.sin(t * 9)), mouth: 'o', eyes: (t % 1.4) < 0.7 ? 'closed' : 'open' }),
  flop: t => Object.assign({}, SIT, { lean: -0.6, armL: 0.05, armR: 0.15, head: -0.25 + 0.08 * Math.sin(t * 7), eyes: 'dazed', mouth: 'o' }),
  // paddling a canoe paddle on his near side (PADDLE_KEYS): the paddle leads and his hands hold it
  paddle: t => { const c = (t % PADDLE_T) / PADDLE_T, k = keyframes(PADDLE_KEYS, c);
    return Object.assign({}, SIT, { gear: 'paddle', reachL: 'tool', reachR: 'tool', farFront: true, tool: { kind: 'paddle', x: k.x, y: k.y, ang: k.ang },
      lean: k.lean, head: k.head, armL: 1.6, armR: 1.2, bendL: 0.6, bendR: 0.3, mouth: c > 0.15 && c < 0.55 ? 'flat' : 'smile' }); },
  // hopping along in a sack: feet together, both fists holding the top at his waist
  sackHop: t => ({ lift: Math.abs(Math.sin(t * 7)) * 3, legL: 0.04, legR: -0.04, kneeL: 0.1, kneeR: 0.1, armL: 0.55, armR: 0.65, bendL: 1.4, bendR: 1.4, lean: 0.05, head: 0.1, mouth: 'smile' }),
  eek: t => Object.assign({}, SIT, { bendL: 0.3, bendR: 0.3, armL: 3.0 + 0.2 * Math.sin(t * 25), armR: 3.1 - 0.2 * Math.sin(t * 25), lean: -0.2, head: 0.3, dx: 0.4 * Math.sin(t * 30), eyes: 'wide', mouth: 'o' }),
  // front crawl, lying flat in the water (CRAWL_T a stroke): each arm pulls under the water (hidden
  // below the surface), comes out by his hip, and recovers over the water with its elbow high and the
  // hand close in, to go in again ahead of his head; the arms half a stroke apart. Every other stroke
  // he turns his head to breathe as his near arm recovers. Legs flutter kick behind.
  swim: t => { const L = crawlArm(t / CRAWL_T + 0.5), R = crawlArm(t / CRAWL_T), s = Math.sin(t * 9);
    const c = (t / CRAWL_T) % 2, breathe = c > 1.55 && c < 1.95 ? Math.sin((c - 1.55) / 0.4 * Math.PI) : 0;
    return { plant: false, afloat: true, hip: 5.2, lean: 1.3 + 0.04 * Math.sin(t / CRAWL_T * TAU), head: 1.0 + 0.3 * breathe,
      armL: L.ang, armR: R.ang, bendL: L.bend, bendR: R.bend, wristL: L.wrist, wristR: R.wrist, point: 1.1,
      legL: -1.4 + 0.22 * s, legR: -1.4 - 0.22 * s, kneeL: 0.2 + 0.15 * s, kneeR: 0.2 - 0.15 * s,
      mouth: breathe > 0.3 ? 'o' : 'flat', eyes: breathe > 0.3 ? 'open' : 'closed' }; }
};

// The stone on the beach: he never walks through it. Where his feet are over it he stands on its top,
// stepping up a little ahead of the edge (his feet reach out about 2 units either way) and down off the
// far side, quick up and a bit quicker down, so a walk or a run goes up and over. Not in the sea, on a
// raft or a ride, while away, or in the air.
function updateClimb(g, p, dt) {
  let want = 0;
  if (typeof rockHeight === 'function' && !g.away && !g.ride && !(g.depth > 0.5) && !(g.under > 0) && Math.abs(g.y - GROUND) < 0.5) {
    for (let k = -2; k <= 2; k += 1) want = Math.max(want, rockHeight(g.x + k));   // where he stands, not a dance step's sway
    if (want < 1.5) want = 0;   // a toe on the sloping foot of it: no hop up and down at the very edge
  }
  const c = g.climb || 0, rate = want > c ? 32 : 40;
  g.climb = Math.abs(want - c) <= rate * dt ? want : c + Math.sign(want - c) * rate * dt;
}

function setAnim(g, name, hard) {
  if (hard) { g.from = null; g.blend = 1; }
  else if (name !== g.anim && g.pose) { g.from = Object.assign({}, g.pose); g.blend = 0; }
  g.anim = name; g.at = 0; g.biteN = -1;
}

function updateWilson(dt) {
  const g = W.wilson;
  g.at += dt; g.blend = Math.min(1, g.blend + dt / 0.28);
  let p = Object.assign({}, BASE, (ANIMS[g.anim] || ANIMS.idle)(g.at, g));
  if (typeof sorePose === 'function') p = sorePose(g, p);   // stung: he can't sit (wildlife.js)
  if (g.from && g.blend < 1) {
    const k = ease(g.blend);
    for (const key in p) if (typeof p[key] === 'number' && typeof g.from[key] === 'number') p[key] = lerp(g.from[key], p[key], k);
  }
  finishPose(g, p, dt, W.t);
  if (g === W.wilson) updateClimb(g, p, dt);
  g.pose = p; g.rig = rig(g);
  // each time the food reaches his mouth a bite comes out of whatever he holds
  if (g.anim === 'eat') {
    const n = Math.floor((g.at - EAT_BITE * 0.4) / EAT_BITE);
    if (n >= 0 && n !== g.biteN) {
      g.biteN = n;
      for (const k in W.props) { const q = W.props[k]; if (q.state === 'held' && EDIBLE.includes(q.kind)) q.bites = Math.min(5, (q.bites || 0) + 1); }
    }
  } else g.biteN = -1;
  // gear in his hands: was he carrying it (fetched from the briefcase), or did it come from nowhere?
  // Either way he holds on to it afterwards, until a stow block puts it away.
  const gear = g.pose && g.pose.gear;
  if (gear !== g.lastGear) { g.gearFrom = gear ? (g.carry === gear ? 'carry' : 'nowhere') : null; g.lastGear = gear; }
  if (gear && STASH_GEAR.includes(gear)) g.carry = gear;
  // the shovelful leaves the blade at the toss, up and out in front of him (a scoop block throws its own)
  if (g.anim === 'shovel') {
    const n = Math.floor(g.at / SHOVEL_T - SHOVEL_TOSS);
    if (n >= 0 && n !== g.tossN) { g.tossN = n; if (!g.scooping) { const tip = shovelTip(g.rig), d = g.rig.d || 1; fx('fling', { what: 'sand', x: tip.x, y: tip.y, vx: d * (22 + rnd() * 12), vy: -40 - rnd() * 12, floor: GROUND + 1 }); } }
  } else g.tossN = -1;
  // the paddle's blade going into the sea at the catch, and a drip of water as it comes out
  if (g.anim === 'paddle' && g.rig && g.rig.tool) {
    const n = Math.floor(g.at / PADDLE_T - PADDLE_CATCH), T = g.rig.tool;
    if (n >= 0 && n !== g.catchN) { g.catchN = n; fx('splash', { x: T.tip.x, y: SEA_Y }); }
  } else g.catchN = -1;
  // front crawl: a splash where each hand goes in, ahead of his head
  if (g.anim === 'swim' && g.rig && g.rig.armR && wilsonWet()) {
    const n = Math.floor(g.at / CRAWL_T * 2);
    if (n !== g.strokeN) { g.strokeN = n; const r = g.rig; fx('splash', { x: r.head.x + (r.d || 1) * 5 * WILSON_SCALE, y: SEA_Y }); }
  } else g.strokeN = -1;
  // reeling in: the float (and whatever bit) comes in towards him through the water
  const rod = W.props.rod;
  if (g.anim === 'reel' && rod && rod.cast) {
    const dx = g.x - rod.cast.x, room = Math.abs(dx) - 12;
    if (room > 0) { rod.cast.x += Math.sign(dx) * Math.min(room, dt * 14); if (Math.random() < dt * 6) fx('splash', { x: rod.cast.x, y: rod.cast.y }); }
  }
}
const EDIBLE = ['fish', 'bird', 'sandwich'];

// What keeps him from moving like a wooden puppet, on top of any pose:
//  - he breathes: a slow rise and fall of the chest, the head bobbing a little after it
//  - his hands trail behind a moving arm and flick through after it stops (wrist follow-through),
//    and a fast arm bends a little more at the elbow
//  - a far arm that is almost where the near arm is hides right behind it, so he never shows two
//    arms side by side on one side of his body
// st keeps the last arm angles and the wrists' lag between frames.
function finishPose(st, p, dt, t) {
  p.lean += 0.012 * Math.sin(t * 1.6);
  p.head = (p.head || 0) + 0.018 * Math.sin(t * 1.6 - 0.8);
  for (const [arm, wrist, bend, k] of [['armL', 'wristL', 'bendL', 'lagL'], ['armR', 'wristR', 'bendR', 'lagR']]) {
    const prev = st['prev' + arm], v = prev == null || dt <= 0 ? 0 : (p[arm] - prev) / dt;
    st['prev' + arm] = p[arm];
    const want = clamp(-v * 0.09, -0.7, 0.7);
    st[k] = (st[k] || 0) + (want - (st[k] || 0)) * Math.min(1, dt * 9);
    p[wrist] = (p[wrist] || 0) + st[k];
    if (p[bend] == null) p[bend] = 0.12;
    p[bend] += Math.min(0.25, Math.abs(st[k]) * 0.4);
  }
  // landing: after any jump (lift up past 1.2 and back down) his knees give, then straighten
  const L = p.lift || 0;
  st.peakLift = L > 0.4 ? Math.max(st.peakLift || 0, L) : st.peakLift;
  if ((st.prevLift || 0) > 0.4 && L <= 0.4 && (st.peakLift || 0) > 1.2) { st.settle = Math.min(1, st.peakLift / 3); st.peakLift = 0; }
  st.prevLift = L;
  if (st.settle > 0.01 && p.plant !== false && (p.hip ?? 10) >= 8) { crouch(p, st.settle * Math.min(1, (0.4 - Math.min(L, 0.4)) / 0.4 + 0.3)); }
  st.settle = Math.max(0, (st.settle || 0) - dt * 4);
  if (!p.reachL) {
    const dA = p.armL - p.armR, w = clamp((Math.abs(dA) - 0.15) / 0.3, 0, 1);
    p.armL = p.armR + dA * w; p.bendL = lerp(p.bendR, p.bendL, w);
  }
}

// Joint positions in world units. All lengths scale with WILSON_SCALE around his feet.
// Wilson is drawn in profile only, so a pose that faces the viewer keeps the way he last faced.
function rig(g) {
  if (g.dir) g.face = g.dir;
  const p = g.pose, d = g.dir || g.face || -1, front = false, S = WILSON_SCALE;
  // in the sea he is lower by however far he has waded in, or right under
  const fx = g.x + p.dx * S, fy = g.y - p.lift * S - (g.climb || 0) + (g.depth || 0) + (g.under || 0) * 34;
  const hip = { x: fx, y: fy - p.hip * S };
  // swimming: lying on the water, his back just above the waterline (deeper when he dives)
  if (p.afloat && (g.depth || 0) > 3) hip.y = Math.min(hip.y, SEA_Y + 0.9 + (g.under || 0) * 34);
  const lean = front ? 0 : p.lean;
  const up = front ? { x: 0, y: -1 } : { x: d * Math.sin(lean), y: -Math.cos(lean) };
  const fwd = front ? { x: 0, y: 0 } : { x: d * Math.cos(lean), y: Math.sin(lean) };
  const at = (o, v, k) => ({ x: o.x + v.x * k * S, y: o.y + v.y * k * S });
  const neck = at(hip, up, 9), sh = at(hip, up, 7.6), head = at(neck, up, 4.4);
  const limb = (o, ang, len, side) => { const sd = front ? side : d; return { o, e: { x: o.x + sd * Math.sin(ang) * len * S, y: o.y + Math.cos(ang) * len * S } }; };
  const legO = side => front ? { x: hip.x + side * 1.6 * S, y: hip.y } : hip;
  const armO = side => front ? { x: sh.x + side * 3.2 * S, y: sh.y } : sh;
  const r = {
    hip, neck, sh, head, up, fwd, front, d, S,
    legL: limb(legO(-1), p.legL + (front ? 0.06 : 0), 10, -1),
    legR: limb(legO(1), p.legR + (front ? 0.06 : 0), 10, 1),
    armL: limb(armO(-1), p.armL, 8, -1),
    armR: limb(armO(1), p.armR, 8, 1),
    nose: front ? { x: head.x, y: head.y + 1 * S } : { x: head.x + d * 4.6 * S, y: head.y + 0.8 * S }
  };
  // his stomach (the art moves it to where the shirt bulges)
  const fat = g.fat || 0, bh = 4.6 + fat * 0.6;
  r.belly = { x: r.hip.x + up.x * bh * S + fwd.x * (1.4 + fat * 3.6) * S, y: r.hip.y + up.y * bh * S + fwd.y * (1.4 + fat * 3.6) * S };
  // the seat of his shorts, where a crab can take hold when his nose is out of reach
  r.seat = { x: r.hip.x + up.x * 1.6 * S - fwd.x * (2.3 + fat * 2.6) * S, y: r.hip.y + up.y * 1.6 * S - fwd.y * (2.3 + fat * 2.6) * S };
  // standing poses are planted on the ground; sitting ones (low hip) and swimming are not
  const planted = p.plant !== false && p.hip >= 6;
  r.ground = g.y - (g.climb || 0) + (g.depth || 0);   // the sand under him (the shovel's blade hides below it)
  // a rod or stick in his hand runs across his fist: the wrist turns to it (see sheetRig's arm)
  const ca = g === W.wilson ? carryAxis(g, p, d) : null;   // a shaft he carries (stash.js)
  if (ca && !p.gripR) p.gripR = ca;
  if (!p.gripR && p.gear === 'net') { const a = p.net != null ? p.net : 1; p.gripR = { x: d * Math.cos(a), y: -Math.sin(a) }; }
  if (!p.gripR && W.props.rod.state === 'held') { const a = p.rod != null ? p.rod : 0.95; p.gripR = { x: d * Math.cos(a), y: -Math.sin(a) }; }
  if (sheetWilson()) sheetRig(r, p, fat, planted ? fy : null, g.popped);
  if (r.tool) r.tool.wet = !!g.scoopWet;
  r.carryAxis = ca;   // a shovelful of sea, when he tries to shovel the sea away
  return r;
}

/* -------------------------------------------------------- draw: Wilson */
// Wilson is a cut-out puppet: head, shirt and shorts, arms, legs and feet cut from Marco's walking
// castaway (tools/ArtTool, art/art.json) and pinned to the skeleton by their anchor points.
// The parts face left; facing right mirrors them.
const CHAR_NIGHT = 0.66;   // how much darker the cut-out art is drawn at night
function sheetWilson() { return CHAR && CHAR.head.img && CHAR.head.img.complete && CHAR.head.img.naturalWidth > 0; }
const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);

// A part placed so that its anchor a lands on P and anchor b points at Q (or turned by rot).
function partXf(part, a, P, mirror, b, Q, rot, sx = 1, sy = 1) {
  const mx = mirror ? -sx : sx, A = part[a];
  let ang = rot || 0;
  if (b) { const B = part[b]; ang = Math.atan2(Q.y - P.y, Q.x - P.x) - Math.atan2((B[1] - A[1]) * sy, (B[0] - A[0]) * mx); }
  return { part, A, P, ang, mx, my: sy };
}
function xfPoint(xf, name) {
  const v = Array.isArray(name) ? name : xf.part[name], u = CHAR.u;
  const lx = (v[0] - xf.A[0]) * u * xf.mx, ly = (v[1] - xf.A[1]) * u * (xf.my || 1), c = Math.cos(xf.ang), s = Math.sin(xf.ang);
  return { x: xf.P.x + lx * c - ly * s, y: xf.P.y + lx * s + ly * c };
}
// Darkened copies of the art (night, far limbs), made once with a filter and kept: a canvas filter
// applied while drawing every frame is very slow, and made the fresh look run slow.
let TINT = null;   // the filter for the parts drawn now, or null
const TINTED = new WeakMap();
function tinted(src, f) {
  let m = TINTED.get(src); if (!m) TINTED.set(src, m = new Map());
  let c = m.get(f);
  if (!c) { c = mkCanvas(src.width || src.naturalWidth, src.height || src.naturalHeight); const x = c.getContext('2d'); x.filter = f; x.drawImage(src, 0, 0); m.set(f, c); }
  return c;
}
// Colours of things painted with Wilson (tie, elbow, gear), darkened at night like the art.
const nc = c => W.time === 'night' ? mixHex(c, '#040818', 0.36) : c;
function drawXf(ctx, xf, extra, img) {
  ctx.save(); ctx.translate(xf.P.x, xf.P.y); ctx.rotate(xf.ang); ctx.scale(CHAR.u * xf.mx, CHAR.u * (xf.my || 1));
  ctx.translate(-xf.A[0], -xf.A[1]);
  const src = img || xf.part.img;
  ctx.drawImage(TINT ? tinted(src, TINT) : src, 0, 0);
  if (extra) extra();
  ctx.restore();
}

/* ------------------------------------------------------ the skeleton */
// Wilson is a 2D skeleton with cut-out parts on its bones, the way cartoon puppets are rigged:
//   torso: hip to neck, with the shoulders and hips at fixed points on it (body-sprite pixels)
//   arm:   shoulder -> upper arm -> elbow -> forearm -> hand, solved two-bone IK towards a target
//          (the pose's arm angle, or his mouth); the elbow always bends backwards and down
//   leg:   hip -> thigh -> knee -> shin -> ankle -> foot; the knee only bends backwards
// The far arm and leg hang from the same joints a little further back, behind the torso and darker.
// Standing poses are "planted": the whole body drops until his lower foot is on the ground, so a
// stride lowers him and passing raises him, the natural bob of a walk.
const TORSO_PAD = 80;                      // room in front of the torso for a full belly
const SHOULDER = [60, 52], SHOULDER_FAR = [67, 48];   // torso pixels (before the pad)
const ARM_STRETCH = 1.4, CAP_IN = 12;      // longer arms than the art's (his head is huge); the
                                           // upper arm starts this far inside the sleeve
const KNEE = [26, 60];                     // leg-sprite pixels
const TORSO_BACK = 92;                     // the torso's back edge: a belly stretches forward of it

const mkCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const shiftPart = (part, img, dx, w, h) => {
  const q = Object.assign({}, part, { img, w, h });
  for (const k in part) if (Array.isArray(part[k]) && typeof part[k][0] === 'number') q[k] = [part[k][0] + dx, part[k][1]];
  return q;
};

// The art's shirt has the near sleeve baked in behind his back (where the walking arm swung). Cut
// it off and ink the new edge of his back: the arms wear sleeves of their own (see sleeveCap).
let TORSO0 = null;
function plainTorso() {
  if (TORSO0) return TORSO0;
  const b = CHAR.body, c = mkCanvas(b.w, b.h), x = c.getContext('2d');
  x.drawImage(b.img, 0, 0);
  x.globalCompositeOperation = 'destination-out'; x.fillRect(95, 0, b.w, 96);
  x.globalCompositeOperation = 'source-atop'; x.strokeStyle = '#1a0e08'; x.lineWidth = 3.5;
  x.beginPath(); x.moveTo(94, 0); x.lineTo(94, 96); x.stroke();
  return (TORSO0 = c);
}

// The torso, with his belly pushed out by how much he has eaten (fat 0..1): each row of the shirt
// in front of his back is stretched forward, most at the navel, so the shirt and belt stretch
// with it; buttons strain, the shirt gapes between them, and once "popped" one is gone.
const TORSOS = {}; let TORSO_FRONT = null;
function torsoPart(fat, popped) {
  const q = Math.round(clamp(fat, 0, 1.2) * 16) / 16, key = q + (popped ? 'p' : '');
  if (TORSOS[key]) return TORSOS[key];
  const b = CHAR.body, src = plainTorso(), W2 = b.w + TORSO_PAD, c = mkCanvas(W2, b.h), x = c.getContext('2d');
  // the new front of his shirt: a round belly (half an ellipse) wherever it is in front of the old
  const f0 = TORSO_FRONT || (TORSO_FRONT = (() => { const d = src.getContext('2d').getImageData(0, 0, b.w, b.h).data, f = [];
    for (let y = 0; y < b.h; y++) { let i = 0; while (i < TORSO_BACK && d[(y * b.w + i) * 4 + 3] < 140) i++; f.push(i); } return f; })());
  const yc = 114, ry = 60, A = q * 96;
  const front = y => { const t = (y - yc) / ry; if (q <= 0 || Math.abs(t) >= 1) return f0[y]; return Math.min(f0[y], 34 - (A + 6) * Math.sqrt(1 - t * t) + 6 * (1 - Math.sqrt(1 - t * t))); };
  x.imageSmoothingEnabled = true;
  for (let y = 0; y < b.h; y++) {
    const k = (TORSO_BACK - front(y)) / Math.max(1, TORSO_BACK - f0[y]);
    x.drawImage(src, 0, y, TORSO_BACK, 1, TORSO_PAD + TORSO_BACK - TORSO_BACK * k, y, TORSO_BACK * k, 1);
    x.drawImage(src, TORSO_BACK, y, b.w - TORSO_BACK, 1, TORSO_PAD + TORSO_BACK, y, b.w - TORSO_BACK, 1);
  }
  const part = shiftPart(b, c, TORSO_PAD, W2, b.h);
  // where the front of his shirt is now, row by row
  const data = x.getImageData(0, 0, W2, b.h).data, edge = y => { for (let i = 0; i < W2; i++) if (data[(y * W2 + i) * 4 + 3] > 140) return i; return TORSO_PAD + 20; };
  part.front = edge;
  part.navel = [edge(122) + 6, 122];
  if (q > 0.2) {
    x.globalCompositeOperation = 'source-atop';
    const ink = '#1a0e08', skin = '#d99a72', rows = [78, 101, 124];
    // the shirt gaping between the buttons: bare belly showing in the gaps
    if (q > 0.4) for (let i = 0; i < rows.length - 1; i++) {
      const y0 = rows[i] + 3, y1 = rows[i + 1] - 3, ym = (y0 + y1) / 2, gw = 3 + q * 9, fx = edge(Math.round(ym));
      if (popped && i === 1) continue;
      x.beginPath(); x.moveTo(fx, y0); x.quadraticCurveTo(fx + gw, ym, fx, y1); x.quadraticCurveTo(fx - 2, ym, fx, y0);
      x.fillStyle = skin; x.fill(); x.strokeStyle = ink; x.lineWidth = 1.6; x.stroke();
    }
    if (popped) {
      // a button gone: the shirt has burst open over his tummy
      const fx = edge(112), y0 = 86, y1 = 140;
      x.beginPath(); x.moveTo(fx - 2, y0); x.bezierCurveTo(fx + 26, y0 + 12, fx + 30, y1 - 14, fx - 2, y1); x.closePath();
      x.fillStyle = skin; x.fill(); x.strokeStyle = ink; x.lineWidth = 2; x.stroke();
      x.fillStyle = 'rgba(255,230,200,0.35)'; x.beginPath(); x.ellipse(fx + 6, y0 + 16, 5, 9, -0.3, 0, TAU); x.fill();
      x.fillStyle = '#7a4a30'; x.beginPath(); x.ellipse(fx + 9, 116, 2.6, 3.4, 0, 0, TAU); x.fill();
    }
    rows.forEach((y, i) => {
      if (popped && i === 1) return;
      const fx = edge(y) + 6;
      // strain wrinkles pulling back from the button
      x.strokeStyle = 'rgba(45,40,50,0.5)'; x.lineWidth = 1.3;
      for (let j = -1; j <= 1; j++) { x.beginPath(); x.moveTo(fx + 3, y + j * 3); x.quadraticCurveTo(fx + 12, y + j * 6, fx + 10 + q * 16, y + j * (8 + q * 6)); x.stroke(); }
      x.fillStyle = '#efe6d0'; x.beginPath(); x.ellipse(fx, y, 3.6, 3.6, 0, 0, TAU); x.fill(); x.strokeStyle = ink; x.lineWidth = 1.2; x.stroke();
      x.fillStyle = ink; x.fillRect(fx - 1.2, y - 0.6, 0.9, 0.9); x.fillRect(fx + 0.4, y - 0.6, 0.9, 0.9);
    });
    // a soft highlight on the curve of the belly
    const fx = edge(118);
    const gr = x.createRadialGradient(fx + 18, 104, 2, fx + 18, 104, 40); gr.addColorStop(0, `rgba(255,255,255,${0.16 * q})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = gr; x.fillRect(fx - 20, 60, 80, 90);
  }
  return (TORSOS[key] = part);
}

// A short torn shirt sleeve, painted round the top of the upper arm: a rounded shoulder cap with a
// ragged hem, the shirt's own cloth (cut from the torso art) inside it, shaded and inked. In arm
// space: the shoulder joint at 'pivot', the arm running down towards 'tip'.
let CAP = null;
function sleeveCap() {
  if (CAP) return CAP;
  const R = 23, len = 52, w = 64, h = 86, cx = 32, cy = 26, c = mkCanvas(w, h), x = c.getContext('2d');
  const path = () => {
    x.beginPath(); x.arc(cx, cy, R, Math.PI * 0.98, Math.PI * 2.02);
    x.lineTo(cx + R - 2, cy + len - 8);
    const n = 7;
    for (let i = 1; i <= n; i++) { const k = i / n, xx = cx + R - 2 - k * (2 * R - 4); x.lineTo(xx + (i % 2 ? 2 : 0), cy + len + (i % 2 ? 6 : -3) - k * 4); }
    x.lineTo(cx - R + 1, cy + 2); x.closePath();
  };
  path(); x.save(); x.clip();
  x.drawImage(plainTorso(), 40, 60, 46, 66, 0, 0, w, h);     // shirt cloth, stains and all
  const sh = x.createLinearGradient(0, 0, w, 0);
  sh.addColorStop(0, 'rgba(255,255,255,0.2)'); sh.addColorStop(0.45, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(25,35,60,0.42)');
  x.fillStyle = sh; x.fillRect(0, 0, w, h);
  const top = x.createRadialGradient(cx - 6, cy - 10, 1, cx - 6, cy - 10, 20); top.addColorStop(0, 'rgba(255,255,255,0.3)'); top.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = top; x.fillRect(0, 0, w, h);
  x.strokeStyle = 'rgba(40,50,70,0.45)'; x.lineWidth = 1.6;
  x.beginPath(); x.moveTo(cx + 6, cy + 8); x.quadraticCurveTo(cx + 12, cy + 26, cx + 8, cy + len - 4); x.stroke();
  x.beginPath(); x.moveTo(cx - 9, cy + 20); x.quadraticCurveTo(cx - 5, cy + 32, cx - 10, cy + len - 2); x.stroke();
  x.restore();
  path(); x.strokeStyle = '#1a0e08'; x.lineWidth = 3.2; x.lineJoin = 'round'; x.stroke();
  return (CAP = { w, h, img: c, pivot: [cx, cy], tip: [cx, cy + len] });
}

// The knee: the art's leg cut in two, a thigh with a round knee cap over the top of the shin.
let LEGS = null;
function legParts() {
  if (LEGS) return LEGS;
  const L = CHAR.leg, th = mkCanvas(L.w, L.h), sn = mkCanvas(L.w, L.h), a = th.getContext('2d'), b = sn.getContext('2d');
  a.drawImage(L.img, 0, 0); a.globalCompositeOperation = 'destination-in';
  a.beginPath(); a.rect(0, 0, L.w, KNEE[1]); a.arc(KNEE[0], KNEE[1], 17, 0, TAU); a.fill();
  b.drawImage(L.img, 0, 0); b.globalCompositeOperation = 'destination-out'; b.fillRect(0, 0, L.w, KNEE[1] - 16);
  return (LEGS = { thigh: Object.assign({}, L, { img: th, knee: KNEE }), shin: Object.assign({}, L, { img: sn, knee: KNEE }) });
}

// The wrist: the art's forearm cut in two, so the hand can turn (waving, paddling, follow-through).
const WRIST = [27, 57];   // forearm-sprite pixels
let HANDS = null;
function handParts() {
  if (HANDS) return HANDS;
  const F = CHAR.forearm, fo = mkCanvas(F.w, F.h), hd = mkCanvas(F.w, F.h), a = fo.getContext('2d'), b = hd.getContext('2d');
  a.drawImage(F.img, 0, 0); a.globalCompositeOperation = 'destination-in';
  a.beginPath(); a.rect(0, 0, F.w, WRIST[1]); a.arc(WRIST[0], WRIST[1], 12, 0, TAU); a.fill();
  b.drawImage(F.img, 0, 0); b.globalCompositeOperation = 'destination-out'; b.fillRect(0, 0, F.w, WRIST[1] - 9);
  return (HANDS = { fore: Object.assign({}, F, { img: fo }), hand: Object.assign({}, F, { img: hd }) });
}

// Moves every joint and part of a rig by dy (for planting him on the ground).
function shiftRig(r, dy) {
  const seen = new Set();
  const walk = o => {
    if (!o || typeof o !== 'object' || seen.has(o) || Object.getPrototypeOf(o) !== Object.prototype && !Array.isArray(o)) return;
    seen.add(o);
    if (typeof o.x === 'number' && typeof o.y === 'number' && !Array.isArray(o)) o.y += dy;
    for (const k in o) if (k !== 'part' && k !== 'A' && !(o === r && (k === 'up' || k === 'fwd'))) walk(o[k]);   // directions, not points
  };
  walk(r);
}

// Skeleton -> part placements. Also moves the rig's neck, head and nose to where the art puts them.
function sheetRig(r, p, fat = 0, ground, popped) {
  const C = CHAR, u = C.u, mirror = r.d > 0, d = r.d;
  const T = torsoPart(fat, popped), TP = (pt) => [pt[0] + TORSO_PAD, pt[1]];
  const body = partXf(T, 'hip', r.hip, mirror, 'neck', r.neck);
  // The art's body is longer than the old rig's: the neck is wherever the art's collar is.
  body.ang = Math.atan2(r.up.y, r.up.x) - Math.atan2(C.body.neck[1] - C.body.hip[1], (C.body.neck[0] - C.body.hip[0]) * body.mx);
  const neck = xfPoint(body, 'neck'), sh = xfPoint(body, TP(SHOULDER)), shFar = xfPoint(body, TP(SHOULDER_FAR));
  const tilt = -d * p.head * 0.8 + body.ang * 0.4;
  const head = partXf(C.head, 'neck', neck, mirror, null, null, body.ang * 0.6 + tilt);
  r.neck = neck; r.sh = sh;
  r.head = xfPoint(head, [C.head.w * 0.5, C.head.h * 0.42]);
  r.nose = xfPoint(head, 'nose');
  r.mouth = xfPoint(head, 'mouth');
  r.eye = xfPoint(head, 'eye');
  r.belly = xfPoint(body, [T.navel[0] - 4, T.navel[1]]);

  // Legs: the thigh points along the rig's leg, the shin turns back from it at the knee by p.knee.
  const LP = legParts(), Lha = dist(C.leg.hip, C.leg.ankle) * u;
  const leg = (l, bend) => {
    const dx = l.e.x - l.o.x, dy = l.e.y - l.o.y, len = Math.hypot(dx, dy) || 1;
    const straight = { x: l.o.x + dx / len * Lha, y: l.o.y + dy / len * Lha };
    const thigh = partXf(LP.thigh, 'hip', l.o, mirror, 'ankle', straight);
    const knee = xfPoint(thigh, KNEE);
    const shin = { part: LP.shin, A: KNEE, P: knee, ang: thigh.ang + d * bend, mx: thigh.mx, my: 1 };
    const ankle = xfPoint(shin, 'ankle');
    // the foot follows the shin: flat while it is under him, toes up ahead of him, heel up behind
    const a = Math.atan2(dx * d, dy) - bend, k = Math.sign(a) * Math.max(0, Math.abs(a) - 0.3);
    const foot = partXf(C.foot, 'ankle', ankle, mirror, null, null, -d * k * (a > 0 ? 0.9 : 0.75) + d * (p.point || 0));
    l.knee = knee; l.ankle = ankle;
    return { thigh, shin, foot };
  };
  const legFar = leg(r.legL, p.kneeL || 0), legNear = leg(r.legR, p.kneeR || 0);

  // A tool the pose places (p.tool): the shaft from where it meets the blade up to the handle, and
  // the two grips the hands reach for (far hand on the handle, near hand down the shaft).
  if (p.tool) {
    const T = p.tool, Sc = WILSON_SCALE, sock = { x: r.hip.x + d * T.x * Sc, y: r.hip.y + T.y * Sc };
    const up = { x: -d * Math.sin(T.ang), y: -Math.cos(T.ang) }, along = k => ({ x: sock.x + up.x * k * Sc, y: sock.y + up.y * k * Sc });
    // (up is kept as numbers, not an {x, y}: planting him moves every point in the rig, not directions)
    // the paddle: far hand on the T-grip, near hand on the shaft just above the blade
    r.tool = T.kind === 'paddle'
      ? { kind: T.kind, ux: up.x, uy: up.y, socket: sock, top: along(PADDLE_LEN), gripL: along(PADDLE_LEN - 0.35), gripR: along(3.6), tip: along(-PADDLE_BLADE) }
      : { kind: T.kind, load: T.load, ux: up.x, uy: up.y, socket: sock, top: along(SHOVEL_LEN), gripL: along(SHOVEL_LEN - 0.4), gripR: along(SHOVEL_LEN * 0.5) };
  }
  // Arms: two-bone IK from the shoulder to the hand's target.
  const ua = C.upperArm, fa = C.forearm, cap = sleeveCap(), FH = handParts();
  const L1 = (dist(ua.shoulder, ua.elbow) * ARM_STRETCH + CAP_IN) * u, L2 = dist(fa.elbow, fa.hand) * ARM_STRETCH * u;
  // "reachR": "mouth" puts his hand to his mouth; "awayR" (0..1) lowers it back towards the arm's angle.
  // gaxis: the axis of a shaft the hand holds (a unit vector): the wrist turns so the shaft runs
  // across the fist, and the arm is solved again so the fist, not the knuckles, is on the target.
  const handAxis = hand => { const q = xfPoint(hand, 'hand'), w = xfPoint(hand, WRIST), l = Math.hypot(q.x - w.x, q.y - w.y) || 1; return { x: (q.x - w.x) / l, y: (q.y - w.y) / l }; };
  const arm = (a, S0, to, away, bend, wrist, gaxis) => {
    const e0 = a.e, tx = e0.x - a.o.x, ty = e0.y - a.o.y, tl = Math.hypot(tx, ty) || 1;
    const reach = (L1 + L2) * (0.97 - 0.5 * clamp(bend, 0, 1));
    let T = { x: S0.x + tx / tl * reach, y: S0.y + ty / tl * reach };
    if (to === 'eye') { const m = { x: r.eye.x + d * 2.2 * WILSON_SCALE, y: r.eye.y + 1.2 }; T = { x: lerp(m.x, T.x, away || 0), y: lerp(m.y, T.y, away || 0) }; }
    if (to === 'tool' && r.tool) T = a === r.armL ? r.tool.gripL : r.tool.gripR;
    if (to === 'stash' || to === 'pocket' || to === 'grab' || to === 'bookLow' || to === 'bookHigh') { const m = stashReach(r, p, to); T = { x: lerp(m.x, T.x, away || 0), y: lerp(m.y, T.y, away || 0) }; }
    if (to === 'mouth') { const m = { x: r.mouth.x + d * 1.4 * WILSON_SCALE, y: r.mouth.y + 0.5 }; T = { x: lerp(m.x, T.x, away || 0), y: lerp(m.y, T.y, away || 0) }; }
    // the goldfish stories' reaches: the bowl's rim, a reed at his lips, his hat, cupped hands (goldfish.js)
    if (to && typeof fishReach === 'function') { const m = fishReach(r, p, to); if (m) T = { x: lerp(m.x, T.x, away || 0), y: lerp(m.y, T.y, away || 0) }; }
    const solve = (T, extra) => {
      let vx = T.x - S0.x, vy = T.y - S0.y; const len = Math.hypot(vx, vy) || 1; vx /= len; vy /= len;
      const D = Math.max(Math.abs(L1 - L2) + 0.5, Math.min(len, (L1 + L2) * 0.985));
      const k = (L1 * L1 - L2 * L2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, L1 * L1 - k * k));
      // the elbow on the side that makes the arm bend forwards at the elbow, never backwards
      const elbow = { x: S0.x + vx * k - vy * h * d, y: S0.y + vy * k + vx * h * d };
      const end = { x: S0.x + vx * D, y: S0.y + vy * D };
      const fore = partXf(FH.fore, 'elbow', elbow, mirror, 'hand', end, null, 1, ARM_STRETCH);
      const hand = { part: FH.hand, A: WRIST, P: xfPoint(fore, WRIST), ang: fore.ang - d * (wrist || 0) + (extra || 0), mx: fore.mx, my: fore.my };
      return { elbow, fore, hand };
    };
    let q = solve(T), turn = 0;
    if (gaxis) {
      // of the two ways across the shaft, the one nearer to where the hand points already
      const v = handAxis(q.hand), px = -gaxis.y, py = gaxis.x, s = px * v.x + py * v.y >= 0 ? 1 : -1;
      const want = Math.atan2(py * s, px * s), have = Math.atan2(v.y, v.x);
      turn = clamp(Math.atan2(Math.sin(want - have), Math.cos(want - have)), -1.4, 1.4);
      q = solve(T, turn);
      const hp = xfPoint(q.hand, 'hand');
      // aim off by however far the fist missed (twice: the wrist moves when the arm does); keep
      // whichever lands the fist nearest the target, so an arm folded right up never flails
      let best = q, miss = Math.hypot(hp.x - T.x, hp.y - T.y), aim = { x: T.x, y: T.y };
      for (let i = 0; i < 2; i++) {
        const h = xfPoint(best.hand, 'hand'); aim = { x: aim.x + (T.x - h.x), y: aim.y + (T.y - h.y) };
        const q2 = solve(aim, turn), h2 = xfPoint(q2.hand, 'hand'), m2 = Math.hypot(h2.x - T.x, h2.y - T.y);
        if (m2 < miss) { best = q2; miss = m2; } else break;
      }
      q = best;
    }
    const { elbow, fore, hand } = q;
    a.o = S0; a.elbow = elbow;
    a.e = xfPoint(hand, 'hand');   // the hand (and whatever it holds) goes where the wrist turns it
    const ha = handAxis(hand); a.ax = ha.x; a.ay = ha.y;   // which way the fist points, wrist to knuckles (numbers: planting moves points, not directions)
    const el = Math.hypot(elbow.x - S0.x, elbow.y - S0.y) || 1, ux = (elbow.x - S0.x) / el, uy = (elbow.y - S0.y) / el;
    const top = { x: S0.x + ux * CAP_IN * u, y: S0.y + uy * CAP_IN * u };
    return {
      cap: partXf(cap, 'pivot', S0, mirror, 'tip', elbow),
      upper: partXf(ua, 'shoulder', top, mirror, 'elbow', elbow, null, 1, ARM_STRETCH),
      fore, hand, elbow, sh: S0
    };
  };
  r.parts = {
    body, head, legFar, legNear, tie: xfPoint(body, TP(C.body.tie)),
    armFar: arm(r.armL, shFar, p.reachL, p.awayL, p.bendL == null ? 0.12 : p.bendL, p.wristL, r.tool && p.reachL === 'tool' ? { x: r.tool.ux, y: r.tool.uy } : p.gripL),
    armNear: arm(r.armR, sh, p.reachR, p.awayR, p.bendR == null ? 0.12 : p.bendR, p.wristR, r.tool && p.reachR === 'tool' ? { x: r.tool.ux, y: r.tool.uy } : p.gripR)
  };
  // planted: drop (or raise) him so the lower foot stands on the ground
  if (ground != null) {
    let low = -Infinity;
    for (const L of [legFar, legNear]) for (const pt of [[10, 40], C.foot.sole, [100, 44]]) low = Math.max(low, xfPoint(L.foot, pt).y);
    shiftRig(r, ground - low);
  }
}
// Colours picked from the art, for patches over the eye.
const charCols = {};
function charColour(key, part, x, y, k = 1) {
  if (charCols[key]) return charCols[key];
  const h = CHAR[part], c = document.createElement('canvas'); c.width = h.w; c.height = h.h;
  const g = c.getContext('2d'); g.drawImage(h.img, 0, 0);
  const d = g.getImageData(Math.round(x - 1), Math.round(y - 1), 3, 3).data;
  let rr = 0, gg = 0, bb = 0; for (let i = 0; i < 36; i += 4) { rr += d[i]; gg += d[i + 1]; bb += d[i + 2]; }
  return (charCols[key] = `rgb(${rr / 9 * k | 0},${gg / 9 * k | 0},${bb / 9 * k | 0})`);
}

// Faces over the art's head (head-sprite pixels): closed eye, dazed eye, open mouth. He blinks.
function sheetFace(ctx, p, t) {
  const h = CHAR.head, ink = '#1a0e08', e = h.eye, m = h.mouth;
  const face = faceFor(p);   // an expression (expressions.js) over the animation's own face
  let eyes = face.eyes; const mouth = face.mouth;
  if (eyes === 'open' && (t % 4.3) < 0.13) eyes = 'closed';
  exprEyes(ctx, eyes, e, ink, charColour('lid', 'head', e[0] + 14, e[1] + 4, 0.92));
  const drawnMouth = exprMouth(ctx, mouth, m, ink);
  if (eyes === 'closed') {
    ell(ctx, e[0], e[1], 10, 11, charColour('lid', 'head', e[0] + 14, e[1] + 4, 0.92));
    curve(ctx, 2.2, ink, c => c.arc(e[0] - 1, e[1] - 3, 8, 0.4, Math.PI - 0.4));
  } else if (eyes === 'dazed') {
    ell(ctx, e[0], e[1], 9, 10, '#fbf6ea');
    line(ctx, e[0] - 5, e[1] - 5, e[0] + 5, e[1] + 5, 2.2, ink); line(ctx, e[0] - 5, e[1] + 5, e[0] + 5, e[1] - 5, 2.2, ink);
  }
  if (eyes === 'sad') {
    // heavy lids and a brow raised at the front: the saddest face on the island
    ctx.save(); ctx.beginPath(); ctx.rect(e[0] - 12, e[1] - 14, 24, 13); ctx.clip();
    ell(ctx, e[0], e[1], 10, 11, charColour('lid', 'head', e[0] + 14, e[1] + 4, 0.92)); ctx.restore();
    line(ctx, e[0] - 9, e[1] - 1, e[0] + 9, e[1] - 1, 1.6, ink);
    line(ctx, e[0] - 11, e[1] - 17, e[0] + 9, e[1] - 11, 2.6, ink);
  }
  if (mouth === 'frown' && !drawnMouth) curve(ctx, 2.6, ink, c => c.arc(m[0], m[1] + 9, 8, Math.PI + 0.55, TAU - 0.55));
  if (mouth === 'puff') {
    // cheeks blown out round, lips pursed
    const sk = mixHex('#f2a670', '#e0402c', (W.wilson.flush || 0) * 0.6);
    ell(ctx, m[0] + 9, m[1] - 8, 19, 16, ink); ell(ctx, m[0] + 9, m[1] - 8, 17.4, 14.4, sk);
    ell(ctx, m[0] + 3, m[1] - 14, 6, 4, 'rgba(255,255,255,0.35)', -0.4);
    ell(ctx, m[0] - 4, m[1] + 1, 4.5, 4.5, ink); ell(ctx, m[0] - 4, m[1] + 1, 3.2, 3.2, '#b2463a');
  }
  if (mouth === 'o') { ell(ctx, m[0], m[1] + 2, 7, 9, ink); ell(ctx, m[0], m[1] + 3, 5, 6.5, '#5a1d14'); ell(ctx, m[0], m[1] + 6.5, 3.4, 2.4, '#b2463a'); }
}

/* ------------------------------------------------------------ headwear */
// Swapped per episode: plain hair (most often), a red headband, half a coconut, a white sun hat,
// or a navy captain's hat. All drawn in head-sprite pixels around the 'top' anchor (where the art's
// own hat was cut off), with x growing towards the back of his head.
const HATS = ['hair', 'headband', 'coconut', 'sunhat', 'captain'];
const HAT_ODDS = [0.4, 0.18, 0.16, 0.14, 0.12];
function pickHat() {
  const forced = params.get('hat'); if (HATS.includes(forced) || forced === 'santa') return forced;
  // Santa brought him a hat: in December he wears it as often as not
  if (W.state && W.state.santa_hat && today().getMonth() === 11 && rnd() < 0.5) return 'santa';
  let x = rnd(); for (let i = 0; i < HATS.length; i++) { x -= HAT_ODDS[i]; if (x < 0) return HATS[i]; }
  return 'hair';
}
// The scalp: the art is cut straight across the forehead (where its own hat was), so every look
// starts with a mop of black hair on top: a dome, then locks swept back over it.
const HAIR_LOCKS = Array.from({ length: 22 }, (_, i) => {
  const w = Math.abs(Math.sin(i * 91.7) * 43758.5453 % 1);
  return { u: 0.06 + (i / 21) * 0.9, len: 14 + w * 16, curl: 0.6 + w * 0.9, shade: i % 3 };
});
function scalp(ctx, t, wind) {
  const T = CHAR.head.top, cx = T[0] + 4, cy = T[1] - 1, rx = 67, ry = 38;
  // u = 0 at the forehead, 1 at the back of the head
  const dome = u => { const a = Math.PI + u * Math.PI; return { x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry * (u < 0.15 ? 0.8 + u / 0.75 : 1) }; };
  const dark = '#0b0705', cols = ['#1d1511', '#271c15', '#151009'];
  ctx.lineJoin = 'round';
  // long locks hanging at the back, blending into the art's own back hair
  for (let i = 0; i < 5; i++) {
    const q = dome(0.8 + i * 0.05), sw = Math.sin(t * 1.8 + i) * 1.5 * (1 + wind);
    ctx.beginPath(); ctx.moveTo(q.x - 8, q.y + 4);
    ctx.quadraticCurveTo(q.x + 14 + sw, q.y + 16, q.x + 8 + i * 3 + sw, q.y + 34 + i * 4);
    ctx.quadraticCurveTo(q.x + 6, q.y + 14, q.x - 2, q.y + 10); ctx.closePath();
    ctx.fillStyle = cols[i % 3]; ctx.fill(); ctx.strokeStyle = dark; ctx.lineWidth = 1.2; ctx.stroke();
  }
  // the mop's outline is shaggy: spikes swept towards the back
  ctx.beginPath(); ctx.moveTo(dome(0).x, cy + 4);
  for (let i = 0; i <= 40; i++) {
    const u = i / 40, q = dome(u);
    if (i % 2 === 0 || u < 0.08) { ctx.lineTo(q.x, q.y); continue; }
    const w = Math.abs(Math.sin(i * 37.1) * 9871.3 % 1), a = Math.PI + u * Math.PI + 0.12;
    const len = 6 + w * 9 + Math.sin(t * 2 + i) * (0.6 + wind);
    ctx.lineTo(q.x + Math.cos(a) * len + 3, q.y + Math.sin(a) * len * 0.9);
  }
  ctx.lineTo(cx + rx, cy + 14);
  // ragged bangs along the hairline instead of a straight edge
  for (let k = 1; k <= 14; k++) {
    const x = lerp(cx + rx, dome(0).x, k / 14), w = Math.abs(Math.sin(k * 53.7) * 4375.5 % 1);
    ctx.lineTo(x + 3, cy + (k % 2 ? 9 + w * 6 : 2) - (k > 10 ? 3 : 0));
  }
  ctx.closePath();
  ctx.fillStyle = cols[0]; ctx.fill(); ctx.strokeStyle = dark; ctx.lineWidth = 1.6; ctx.stroke();
  // locks swept back over the dome, their tips sticking out
  HAIR_LOCKS.forEach((f, i) => {
    const q = dome(f.u), q2 = dome(Math.min(1.02, f.u + 0.1 + f.len / 260));
    const nx = q2.x - q.x, ny = q2.y - q.y, nl = Math.hypot(nx, ny) || 1;
    const out = { x: -(ny / nl), y: nx / nl };   // away from the scalp
    const sw = Math.sin(t * 2.2 + i * 1.7) * 1.2 * (1 + wind);
    const tip = { x: q.x + nx / nl * f.len + out.x * f.curl * 9 + sw, y: q.y + ny / nl * f.len + out.y * f.curl * 9 };
    ctx.beginPath(); ctx.moveTo(q.x - out.x * 3 - nx / nl * 3, q.y - out.y * 3 - ny / nl * 3);
    ctx.quadraticCurveTo(q.x + out.x * 5 + nx / nl * f.len * 0.5, q.y + out.y * 5 + ny / nl * f.len * 0.5, tip.x, tip.y);
    ctx.quadraticCurveTo(q.x + nx / nl * f.len * 0.5 - out.x * 2, q.y + ny / nl * f.len * 0.5 - out.y * 2, q.x - out.x * 4 + nx / nl * 4, q.y - out.y * 4 + ny / nl * 4);
    ctx.closePath(); ctx.fillStyle = cols[f.shade]; ctx.fill(); ctx.strokeStyle = dark; ctx.lineWidth = 1.1; ctx.stroke();
  });
  // a fringe falling over the forehead
  for (let i = 0; i < 3; i++) {
    const q = dome(0.03 + i * 0.05);
    ctx.beginPath(); ctx.moveTo(q.x + 2, q.y - 2); ctx.quadraticCurveTo(q.x - 6, q.y + 6, q.x - 3 + i * 2, q.y + 13 - i * 2);
    ctx.quadraticCurveTo(q.x + 3, q.y + 6, q.x + 9, q.y); ctx.closePath();
    ctx.fillStyle = cols[i % 2]; ctx.fill(); ctx.strokeStyle = dark; ctx.lineWidth = 1; ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(140,115,95,0.5)'; ctx.lineWidth = 1.3;
  for (let i = 0; i < 5; i++) { const q = dome(0.25 + i * 0.12); ctx.beginPath(); ctx.moveTo(q.x - 5, q.y + 8); ctx.quadraticCurveTo(q.x + 2, q.y + 3, q.x + 9, q.y + 7); ctx.stroke(); }
  return { dome, cx, cy, rx, ry };
}
function headwear(ctx, kind, t) {
  if (kind === 'captain') return;   // a cut-out sprite, drawn with the head
  const s = scalp(ctx, t, kind === 'headband' ? 0 : 0.3), h = CHAR.head;
  if (outfitHeadwear(ctx, kind, s)) return;
  if (seasonHeadwear(ctx, kind, s)) return;   // party hat, flower crown (seasons.js)
  if (kind === 'santa') return santaHatHead(ctx, s, t);
  const outline = (fill, w = 2) => { ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = '#140c08'; ctx.lineWidth = w; ctx.stroke(); };
  if (kind === 'headband') {
    // Rambo: a red band round the forehead, knotted at the back, tails flapping.
    const f = { x: s.cx - s.rx - 1, y: s.cy - 2 }, bk = { x: s.cx + s.rx + 1, y: s.cy - 6 };
    ctx.beginPath(); ctx.moveTo(f.x, f.y - 6); ctx.quadraticCurveTo(s.cx, s.cy - 22, bk.x, bk.y - 6);
    ctx.lineTo(bk.x, bk.y + 5); ctx.quadraticCurveTo(s.cx, s.cy - 10, f.x, f.y + 5); ctx.closePath(); outline('#cf2a22');
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(f.x + 4, f.y - 3); ctx.quadraticCurveTo(s.cx, s.cy - 18, bk.x - 6, bk.y - 3); ctx.stroke();
    for (let j = 0; j < 2; j++) {
      const fl = Math.sin(t * 7 + j * 1.3) * 4;
      ctx.beginPath(); ctx.moveTo(bk.x - 2, bk.y - 2);
      ctx.quadraticCurveTo(bk.x + 14, bk.y + 2 + j * 6 + fl, bk.x + 28, bk.y + 8 + j * 10 + fl * 1.5);
      ctx.lineTo(bk.x + 24, bk.y + 15 + j * 10 + fl * 1.5); ctx.quadraticCurveTo(bk.x + 10, bk.y + 9 + j * 6 + fl, bk.x - 2, bk.y + 6); ctx.closePath();
      outline(j ? '#a81e18' : '#cf2a22', 1.6);
    }
    ell(ctx, bk.x, bk.y, 5.5, 5.5, '#b52219');
  } else if (kind === 'coconut') {
    // Half a coconut shell, a little too small, worn like a helmet.
    const cx = s.cx - 2, cy = s.cy - 6;
    ctx.beginPath(); ctx.ellipse(cx, cy, 70, 46, -0.1, Math.PI, TAU); ctx.closePath(); outline('#7a4320');
    ctx.save(); ctx.clip();
    ctx.strokeStyle = 'rgba(40,20,8,0.55)'; ctx.lineWidth = 1.2;
    for (let i = 0; i < 30; i++) { const a = Math.PI + (i / 30) * Math.PI, rr = 40 + (i * 13 % 22); ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.77); ctx.lineTo(cx + Math.cos(a + 0.12) * (rr + 9), cy + Math.sin(a + 0.12) * (rr + 9) * 0.77); ctx.stroke(); }
    ell(ctx, cx - 18, cy - 30, 20, 8, 'rgba(255,220,170,0.25)', -0.2);
    ctx.restore();
    ctx.beginPath(); ctx.ellipse(cx, cy, 70, 8, -0.1, 0, TAU); outline('#efe3c8', 1.8);    // the white rim
    for (const [dx, dy] of [[-12, -34], [8, -38], [-2, -25]]) ell(ctx, cx + dx, cy + dy, 3.2, 3.6, '#3a1c0a');  // the three eyes of the shell
  } else if (kind === 'sunhat') {
    // A floppy white sun hat.
    const cx = s.cx + 2, cy = s.cy - 4;
    ctx.beginPath(); ctx.ellipse(cx, cy + 2, 104, 17, -0.06, 0, TAU); outline('#f3efe4');
    ctx.beginPath(); ctx.moveTo(cx - 66, cy + 2); ctx.bezierCurveTo(cx - 68, cy - 58, cx + 70, cy - 62, cx + 68, cy + 2); ctx.closePath(); outline('#fbf8f0');
    ctx.beginPath(); ctx.moveTo(cx - 67, cy - 8); ctx.bezierCurveTo(cx - 20, cy - 3, cx + 20, cy - 3, cx + 68, cy - 9); ctx.lineTo(cx + 68, cy + 2); ctx.bezierCurveTo(cx + 20, cy + 7, cx - 20, cy + 7, cx - 66, cy + 2); ctx.closePath(); outline('#d9c9a4', 1.4);
    ell(ctx, cx - 22, cy - 38, 24, 8, 'rgba(255,255,255,0.7)', -0.15);
    ctx.strokeStyle = 'rgba(120,110,90,0.35)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.ellipse(cx, cy + 4, 86, 11, -0.06, 0.2, Math.PI - 0.2); ctx.stroke();
  }
}

// His head gone red with effort (flush 0..1): the head art multiplied with red, kept to its own shape.
const FLUSHED = {};
function flushedHead(f) {
  const q = Math.round(clamp(f, 0, 1) * 8) / 8, h = CHAR.head;
  if (FLUSHED[q]) return FLUSHED[q];
  const c = document.createElement('canvas'); c.width = h.w; c.height = h.h;
  const x = c.getContext('2d');
  x.drawImage(h.img, 0, 0);
  x.globalCompositeOperation = 'multiply'; x.fillStyle = mixHex('#ffffff', '#ff3a2a', q * 0.8); x.fillRect(0, 0, h.w, h.h);
  x.globalCompositeOperation = 'destination-in'; x.drawImage(h.img, 0, 0);
  return (FLUSHED[q] = c);
}
// The head with its hair or hat and face painted on. At night all of it is drawn on a small canvas
// first and darkened there, so the painted parts match the darkened art.
const HEAD_PAD = [60, 140], HEAD_BUF = { c: null };
function drawHead(ctx, xf, extra, img, night) {
  if (!night) { TINT = null; drawXf(ctx, xf, extra, img); return; }
  const h = CHAR.head, w = h.w + HEAD_PAD[0] * 2, hh = h.h + HEAD_PAD[1] + 30;
  if (!HEAD_BUF.c) HEAD_BUF.c = mkCanvas(w, hh);
  const c = HEAD_BUF.c, x = c.getContext('2d');
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, w, hh);
  x.translate(HEAD_PAD[0], HEAD_PAD[1]);
  x.drawImage(img || h.img, 0, 0);
  if (extra) { const keep = INK; INK = null; extra.call(null, x); INK = keep; }
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop';
  x.fillStyle = `rgba(4,8,24,${(1 - CHAR_NIGHT).toFixed(2)})`; x.fillRect(0, 0, w, hh);
  TINT = null;
  drawXf(ctx, { part: { img: c }, A: [xf.A[0] + HEAD_PAD[0], xf.A[1] + HEAD_PAD[1]], P: xf.P, ang: xf.ang, mx: xf.mx, my: xf.my });
}
// Things in his hand are drawn with him, between his forearm and his fist (drawHeldProps), so the
// fingers close over them; everywhere else they are skipped while held. drawNow(p) says which pass.
let HELD_PASS = false;
const drawNow = p => (p.state === 'held') === HELD_PASS;
function drawHeldProps(ctx, C) {
  HELD_PASS = true;
  try {
    drawCarry(ctx, W.wilson.rig);
    drawRod(ctx, C); drawStick(ctx, C); drawSmallProps(ctx, C); drawPhone(ctx, C); drawSandwich(ctx, C); drawBird(ctx, C);
    for (const key of ['coconut', 'shell']) { const p = W.props[key]; if (p.state === 'held') drawCoconut(ctx, C, p.x, p.y, p.rot, p.kind); }
    if (W.props.forest.state === 'held') drawForest(ctx, C);
    drawFishTalesHeld(ctx, C);
    drawAdventuresHeld(ctx, C);
    drawGoldfish2Held(ctx, C);
    drawHalloweenHeld(ctx, C);
    drawKingsdayHeld(ctx, C);
    drawSeasonsHeld(ctx, C);
    drawSeasons2Held(ctx, C);
  } finally { HELD_PASS = false; }
}
function drawWilson(ctx, C) {
  if (!sheetWilson() || !W.wilson.rig.parts) return;  // the art is still loading
  if (W.wilson.away) return;                         // behind the palm, changing
  const g = W.wilson, r = g.rig, p = g.pose, t = W.t, P = r.parts;
  const night = W.time === 'night', base = night ? `brightness(${CHAR_NIGHT}) saturate(0.8)` : 'none';
  const far = night ? `brightness(${(CHAR_NIGHT * 0.95).toFixed(2)}) saturate(0.8)` : 'brightness(0.95)';
  const baseT = night ? base : null;
  ctx.save(); TINT = baseT;
  const shade = (dark, fn) => { TINT = dark ? far : baseT; fn(); TINT = baseT; };
  const hat = W.hat || 'hair';

  const gear = p.gear, fit = outfitOf();
  const arm = (A, dark, other) => shade(dark, () => {
    drawXf(ctx, A.upper, null, outfitImg(A.upper.part.img, fit)); drawXf(ctx, A.cap, null, outfitImg(A.cap.part.img, fit)); drawXf(ctx, A.fore, null, outfitImg(A.fore.part.img, fit));
    elbowJoint(ctx, A);
    if (gear === 'shovel' && !dark) drawShovel(ctx, r);
    if (gear === 'net' && !dark) drawNetGear(ctx, r);
    if (gear === 'bucket' && !dark) drawBucket(ctx, other, A, r.d);
    if (!dark) { const keep = TINT; TINT = null; drawHeldProps(ctx, C); TINT = keep; }
    drawXf(ctx, A.hand);
    if (gear === 'flaregun' && !dark) drawFlareGun(ctx, A);
    if (!dark) drawCarryAfter(ctx, A);
    if (gear === 'axe') drawAxe(ctx, dark ? A : other, dark ? other : A, dark);
    if (gear === 'blanket' && !dark) drawBlanket(ctx, other, A);
  });
  const leg = (l, dark) => shade(dark, () => { drawXf(ctx, l.shin); drawXf(ctx, l.thigh); drawXf(ctx, l.foot); });
  // back to front: far arm and leg, near leg, torso, tie, head, near arm
  if (!p.farFront) arm(P.armFar, true, P.armNear);
  leg(P.legFar, true);
  leg(P.legNear);
  drawXf(ctx, P.body, null, outfitImg(P.body.part.img, fit));
  drawCoatTails(ctx, r);
  if (!fit || fit.tie !== false) drawTie(ctx, r, t);
  drawOutfitExtra(ctx, r);
  drawHead(ctx, P.head, (x = ctx) => { headwear(x, hat, t); sheetFace(x, p, t); }, (g.soot || 0) > 0.03 ? sootyHead(g.soot) : Math.max(g.flush || 0, (expressionOf(g) || {}).flush || 0) > 0.03 ? flushedHead(Math.max(g.flush || 0, (expressionOf(g) || {}).flush || 0)) : null, night);
  TINT = baseT;
  if (hat === 'captain') {
    const hx = partXf(CHAR.captainHat, 'neck', P.head.P, P.head.mx < 0, null, null, P.head.ang);
    drawXf(ctx, hx);
  }
  if (gear === 'binoculars') drawBinoculars(ctx, r);
  if (g.noseGuard > 0.01) drawNoseGuard(ctx, r, g.noseGuard, night);
  if (p.farFront) arm(P.armFar, true, P.armNear);   // reaching across in front of his chest (the paddle's T-grip)
  arm(P.armNear, false, P.armFar);
  TINT = null;
  ctx.restore();
  if (p.eyes === 'dazed') for (let i = 0; i < 3; i++) {
    const ang = t * 4 + i * TAU / 3, S = r.S;
    inked(ctx, () => star(ctx, r.head.x + Math.cos(ang) * 7 * S, r.head.y - 7 * S + Math.sin(ang) * 1.8 * S, 1.6 * S, C.star));
  }
}

// The elbow: a round joint over the ends of the upper arm and forearm, inked on its outside, so
// a bent arm folds at a real elbow instead of showing the cut ends of two pieces of card.
function elbowJoint(ctx, A) {
  const e = A.elbow, s = A.sh, h = A.hand.P, u = CHAR.u;
  const a1 = Math.atan2(s.y - e.y, s.x - e.x), a2 = Math.atan2(h.y - e.y, h.x - e.x);
  let gap = Math.abs(Math.atan2(Math.sin(a1 - a2), Math.cos(a1 - a2)));
  if (gap > 2.9) return;                       // a straight arm needs no help
  const out = Math.atan2(-(Math.sin(a1) + Math.sin(a2)), -(Math.cos(a1) + Math.cos(a2))), rr = 12.5 * u;
  ctx.beginPath(); ctx.arc(e.x, e.y, rr, 0, TAU);
  ctx.fillStyle = rad(ctx, e.x - Math.cos(out) * rr * 0.3, e.y - Math.sin(out) * rr * 0.3, rr * 0.2, e.x, e.y, rr * 1.1, [[0, charColour('elbowLit' + W.time, 'forearm', 22, 30, 1.04 * (W.time === 'night' ? CHAR_NIGHT : 1))], [1, charColour('elbowDim' + W.time, 'forearm', 22, 30, 0.86 * (W.time === 'night' ? CHAR_NIGHT : 1))]]);
  ctx.fill();
  ctx.beginPath(); ctx.arc(e.x, e.y, rr, out - 1.15, out + 1.15);
  ctx.strokeStyle = '#1a0e08'; ctx.lineWidth = 3.2 * u; ctx.lineCap = 'round'; ctx.stroke();
}

// Wooden gear, drawn in world units: a paddle in his fist, the blade down in the water.
function woodStroke(ctx, a, b, w) {
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#1a0e08'; ctx.lineWidth = w + 0.5; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  ctx.strokeStyle = nc('#a8743f'); ctx.lineWidth = w; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,225,170,0.45)'; ctx.lineWidth = w * 0.3; ctx.beginPath(); ctx.moveTo(a.x - w * 0.15, a.y - w * 0.15); ctx.lineTo(b.x - w * 0.15, b.y - w * 0.15); ctx.stroke();
}
function bladeAt(ctx, at, ang, len, wid, fill) {
  ctx.save(); ctx.translate(at.x, at.y); ctx.rotate(ang);
  ctx.beginPath(); ctx.moveTo(0, -wid * 0.35); ctx.quadraticCurveTo(len * 0.3, -wid * 0.55, len, -wid * 0.5);
  ctx.quadraticCurveTo(len * 1.12, 0, len, wid * 0.5); ctx.quadraticCurveTo(len * 0.3, wid * 0.55, 0, wid * 0.35); ctx.closePath();
  ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = '#1a0e08'; ctx.lineWidth = 0.32; ctx.stroke();
  ctx.restore();
}
// The canoe paddle, where the pose put it (r.tool). Drawn after the boat (main.js), since it is
// outside the hull on his near side, and then his hands again over it so they close round it.
// Under the water the blade shows faintly through the sea.
function drawPaddle(ctx, r, dry) {
  const T = r.tool, S = WILSON_SCALE, v = { x: -T.ux, y: -T.uy }, n = { x: -v.y, y: v.x };
  const wood = (a, b, w) => woodStroke(ctx, a, b, w);
  const blade = () => {
    const a = T.socket, L = PADDLE_BLADE * S, Wd = 1.05 * S;
    ctx.save(); ctx.translate(a.x, a.y); ctx.rotate(Math.atan2(v.y, v.x));
    ctx.beginPath(); ctx.moveTo(-0.4, -0.35); ctx.quadraticCurveTo(L * 0.25, -Wd, L * 0.7, -Wd); ctx.quadraticCurveTo(L * 1.02, -Wd * 0.9, L, 0);
    ctx.quadraticCurveTo(L * 1.02, Wd * 0.9, L * 0.7, Wd); ctx.quadraticCurveTo(L * 0.25, Wd, -0.4, 0.35); ctx.closePath();
    ctx.fillStyle = lin(ctx, 0, -Wd, 0, Wd, [[0, nc('#c99456')], [0.5, nc('#a8743f')], [1, nc('#7c5129')]]); ctx.fill();
    ctx.strokeStyle = '#1a0e08'; ctx.lineWidth = 0.32; ctx.stroke();
    ctx.strokeStyle = 'rgba(60,35,15,0.5)'; ctx.lineWidth = 0.2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(L * 0.85, 0); ctx.stroke();   // the spine
    ctx.restore();
  };
  const paint = () => {
    wood(T.socket, T.top, 0.62);
    wood({ x: T.top.x - n.x * 0.9, y: T.top.y - n.y * 0.9 }, { x: T.top.x + n.x * 0.9, y: T.top.y + n.y * 0.9 }, 0.62);   // the T-grip
    blade();
  };
  const top = view.top - 10;
  ctx.save(); ctx.beginPath(); ctx.rect(-1e3, top, 3e3, SEA_Y - top); ctx.clip(); paint(); ctx.restore();
  if (dry) { paint(); return; }
  if (Math.max(T.socket.y, T.tip.y) > SEA_Y) {
    ctx.save(); ctx.beginPath(); ctx.rect(-1e3, SEA_Y, 3e3, 200); ctx.clip(); ctx.globalAlpha = 0.3; paint(); ctx.restore();
    // a ring of ripples where the paddle goes into the sea
    const k = (SEA_Y - T.top.y) / ((T.tip.y - T.top.y) || 1), x = lerp(T.top.x, T.tip.x, clamp(k, 0, 1));
    ctx.globalAlpha = 0.8; ell(ctx, x, SEA_Y + 0.2, 2.6, 0.55, W.time === 'night' ? '#9fb3c8' : '#ffffff'); ctx.globalAlpha = 1;
  }
}
// Gear held on his near side, outside a boat: the paddle, then his hands again on top of it.
function drawWilsonGearFront(ctx) {
  const g = W.wilson, r = g.rig, p = g.pose;
  if (!r || !r.parts || !r.tool || p.gear !== 'paddle' || g.away) return;
  drawPaddle(ctx, r);
  const night = W.time === 'night';
  TINT = night ? `brightness(${(CHAR_NIGHT * 0.95).toFixed(2)}) saturate(0.8)` : 'brightness(0.95)';
  drawXf(ctx, r.parts.armFar.hand);
  TINT = night ? `brightness(${CHAR_NIGHT}) saturate(0.8)` : null;
  drawXf(ctx, r.parts.armNear.hand);
  TINT = null;
}
// The shovel, where the pose put it (rig: r.tool): a wooden shaft with a T-handle, a steel blade at
// the bottom carrying its load of sand, and the part of the blade that is in the sand hidden.
const SHOVEL_LEN = 10.5;   // body units from the blade to the handle
function drawShovel(ctx, r) {
  const T = r.tool; if (!T) return;
  const S = WILSON_SCALE, U = { x: T.ux, y: T.uy }, v = { x: -U.x, y: -U.y }, a = T.top, b = T.socket;
  const ground = (r.ground ?? GROUND) + 0.4;
  woodStroke(ctx, { x: a.x + U.x * 0.3, y: a.y + U.y * 0.3 }, b, 0.6);
  woodStroke(ctx, { x: a.x - v.y * 0.9, y: a.y + v.x * 0.9 }, { x: a.x + v.y * 0.9, y: a.y - v.x * 0.9 }, 0.5);
  ctx.save();
  // in the sand: only what is above it shows
  ctx.beginPath(); ctx.rect(b.x - 40, b.y - 60, 80, ground - (b.y - 60)); ctx.clip();
  ctx.translate(b.x, b.y); ctx.rotate(Math.atan2(v.y, v.x));
  const L = 3.6 * S, Wd = 2.6 * S;
  ctx.beginPath(); ctx.moveTo(-0.3, -Wd * 0.45); ctx.lineTo(L * 0.75, -Wd * 0.5); ctx.quadraticCurveTo(L * 1.05, -Wd * 0.2, L * 1.12, 0);
  ctx.quadraticCurveTo(L * 1.05, Wd * 0.2, L * 0.75, Wd * 0.5); ctx.lineTo(-0.3, Wd * 0.45); ctx.closePath();
  ctx.fillStyle = lin(ctx, 0, -Wd * 0.5, 0, Wd * 0.5, [[0, nc('#d7dde2')], [0.45, nc('#9aa4ad')], [1, nc('#5e6870')]]); ctx.fill();
  ctx.strokeStyle = '#1a0e08'; ctx.lineWidth = 0.32; ctx.stroke();
  ctx.fillStyle = 'rgba(110,80,40,0.45)'; ctx.beginPath(); ctx.ellipse(L * 0.85, Wd * 0.1, L * 0.22, Wd * 0.3, 0, 0, TAU); ctx.fill();   // damp sand on the steel
  // the load: a heap of sand on the blade's face, up on the side away from the ground
  if (T.load > 0.05) {
    // local +y or -y, whichever is up on screen just now: the sand heaps up over the blade's top edge
    const side = Math.cos(Math.atan2(v.y, v.x)) < 0 ? 1 : -1, h = 1.4 * S * T.load;
    const sand = nc(T.wet ? '#6fa6cf' : W.time === 'night' ? '#b79e72' : '#e3c48c'), dark = nc(T.wet ? '#3f78a6' : '#b8955c');
    const e0 = side * Wd * 0.38;
    ctx.beginPath(); ctx.moveTo(L * 0.05, e0);
    ctx.bezierCurveTo(L * 0.15, e0 + side * h, L * 0.75, e0 + side * h * 1.15, L * 0.98, e0 * 0.6);
    ctx.closePath(); ctx.fillStyle = sand; ctx.fill(); ctx.strokeStyle = dark; ctx.lineWidth = 0.22; ctx.stroke();
    ctx.fillStyle = dark; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(L * (0.2 + i * 0.14), e0 + side * h * (0.25 + (i % 2) * 0.3), 0.18, 0, TAU); ctx.fill(); }
  }
  ctx.restore();
}
// Where the blade's tip is (for sand thrown off it).
function shovelTip(r) { const T = r.tool, L = 3.6 * WILSON_SCALE; return T ? { x: T.socket.x - T.ux * L * 0.8, y: T.socket.y - T.uy * L * 0.8 } : r.armR.e; }
// A bucket held by its rim in both hands, water slopping in it until it is flung out.
function drawBucket(ctx, far, near, d) {
  const a = far.hand.P, b = near.hand.P, S = WILSON_SCALE;
  const m = { x: (a.x + b.x) / 2 + d * 0.6 * S, y: (a.y + b.y) / 2 + 0.4 * S };
  const up = Math.atan2(b.y - a.y, b.x - a.x) * 0.25;
  ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(up);
  const w = 2.3 * S, h = 2.8 * S;
  // the handle up over his hands
  ctx.strokeStyle = nc('#1a0e08'); ctx.lineWidth = 0.55; ctx.beginPath(); ctx.arc(0, 0.1 * S, w * 0.95, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  ctx.strokeStyle = nc('#8e969c'); ctx.lineWidth = 0.28; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-w, 0); ctx.lineTo(w, 0); ctx.lineTo(w * 0.75, h); ctx.lineTo(-w * 0.75, h); ctx.closePath();
  ctx.fillStyle = lin(ctx, -w, 0, w, 0, [[0, nc('#dfe5ea')], [0.4, nc('#a9b3bb')], [1, nc('#5f6970')]]); ctx.fill();
  ctx.strokeStyle = '#1a0e08'; ctx.lineWidth = 0.32; ctx.stroke();
  for (const y of [0.3, 0.68]) { ctx.strokeStyle = 'rgba(40,45,50,0.45)'; ctx.lineWidth = 0.2; ctx.beginPath(); ctx.moveTo(-w * (1 - y * 0.25), h * y); ctx.lineTo(w * (1 - y * 0.25), h * y); ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(0, 0, w, 0.5 * S, 0, 0, TAU); ctx.fillStyle = nc('#5f8fb8'); ctx.fill(); ctx.strokeStyle = '#1a0e08'; ctx.lineWidth = 0.32; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(-w * 0.3, -0.1 * S, w * 0.3, 0.15 * S, 0, 0, TAU); ctx.fill();
  ctx.restore();
}
// Binoculars held up to his eyes: two black barrels with a glint on the lenses.
function drawBinoculars(ctx, r) {
  const e = r.eye, d = r.d, S = WILSON_SCALE, ang = r.parts.head.ang * 0.5;
  ctx.save(); ctx.translate(e.x + d * 1.6 * S, e.y + 0.35 * S); ctx.rotate(ang); ctx.scale(d, 1);
  const barrel = (y, k) => {
    ctx.beginPath(); ctx.moveTo(-0.6, y - 0.75 * S); ctx.lineTo(2.6 * S, y - 0.85 * S); ctx.lineTo(2.6 * S, y + 0.85 * S); ctx.lineTo(-0.6, y + 0.75 * S); ctx.closePath();
    ctx.fillStyle = lin(ctx, 0, y - 0.85 * S, 0, y + 0.85 * S, [[0, dim('#4a4f57', k)], [0.35, '#2b2f35'], [1, '#121418']]); ctx.fill();
    ctx.strokeStyle = '#08090b'; ctx.lineWidth = 0.3; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(2.6 * S, y, 0.28 * S, 0.85 * S, 0, 0, TAU); ctx.fillStyle = '#5d86a8'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.ellipse(2.62 * S, y - 0.35 * S, 0.1 * S, 0.22 * S, 0, 0, TAU); ctx.fill();
  };
  barrel(-0.55 * S, 0.3); barrel(0.45 * S, 0);
  ctx.fillStyle = '#1b1d21'; ctx.fillRect(0.6 * S, -0.3 * S, 0.9 * S, 0.6 * S);
  ctx.restore();
}

// Half a coconut shell tied over his nose with a bit of string: crab armour. "noseGuard" (0..1)
// on Wilson grows it on (tweak it from 0 to 1 and back to take it off).
function drawNoseGuard(ctx, r, k, night) {
  const n = r.nose, d = r.d || 1, S = WILSON_SCALE, ang = r.parts && r.parts.head ? r.parts.head.ang * 0.5 : 0, h = r.head;
  ctx.save();
  ctx.globalAlpha = clamp(k * 1.5, 0, 1);
  // the string, round the back of his head
  ctx.strokeStyle = night ? '#6d6250' : '#d8c08a'; ctx.lineWidth = 0.4 * S; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(n.x - d * 0.2 * S, n.y - 0.9 * S); ctx.quadraticCurveTo(h.x, h.y - 1.4 * S, h.x - d * 3.6 * S, h.y + 0.2 * S); ctx.stroke();
  ctx.translate(n.x + d * 0.7 * S, n.y + 0.1 * S); ctx.rotate(ang); ctx.scale(d * k * 1.3, k * 1.3);
  // the white flesh at the cut rim, pressed against his face, then the hairy brown dome over it
  const R = 2.1 * S;
  ctx.beginPath(); ctx.ellipse(-0.6 * S, 0, 0.45 * S, R, 0, 0, TAU); ctx.fillStyle = night ? '#bdb7a8' : '#f3eee0'; ctx.fill();
  ctx.strokeStyle = '#1a0e08'; ctx.lineWidth = 0.25; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-0.4 * S, -R); ctx.bezierCurveTo(2.5 * S, -R * 1.02, 2.8 * S, R * 1.02, -0.4 * S, R); ctx.quadraticCurveTo(-0.1 * S, 0, -0.4 * S, -R); ctx.closePath();
  ctx.fillStyle = lin(ctx, 0, -R, 0, R, [[0, night ? '#5b4129' : '#9a6a3d'], [0.55, night ? '#3f2b1a' : '#6b4524'], [1, night ? '#2a1c10' : '#472d16']]);
  ctx.fill(); ctx.strokeStyle = '#1a0e08'; ctx.lineWidth = 0.3; ctx.stroke();
  ctx.strokeStyle = night ? 'rgba(150,120,80,0.45)' : 'rgba(200,160,110,0.65)'; ctx.lineWidth = 0.14 * S;
  for (let i = 0; i < 6; i++) { const y = -R * 0.72 + i * R * 0.29; ctx.beginPath(); ctx.moveTo(0.3 * S, y); ctx.lineTo(1.2 * S + 0.3 * S * Math.sin(i * 2.1), y + 0.3 * S); ctx.stroke(); }
  // a glint on top and the three eyes of the coconut
  ctx.fillStyle = 'rgba(255,235,200,0.35)'; ctx.beginPath(); ctx.ellipse(0.9 * S, -R * 0.55, 0.7 * S, 0.25 * S, -0.2, 0, TAU); ctx.fill();
  ctx.fillStyle = '#24150a'; for (const [x, y] of [[1.55, -0.35], [1.75, 0.15], [1.45, 0.55]]) { ctx.beginPath(); ctx.arc(x * S, y * S, 0.17 * S, 0, TAU); ctx.fill(); }
  ctx.restore();
}

// The loose red tie he still wears from the office: knot at the collar, swinging a little.
function drawTie(ctx, r, t) {
  const k = r.parts.tie, S = r.S, swing = Math.sin(t * 2.6) * 0.5 * S + r.d * 0.6 * S;
  const tip = { x: k.x + swing - r.up.x * 5.5 * S, y: k.y - r.up.y * 5.5 * S };
  const mid = { x: (k.x + tip.x) / 2 + r.d * 0.5 * S, y: (k.y + tip.y) / 2 };
  const w = 0.6 * S;
  const ink = [INK_W, INK_COL]; INK_W = Math.min(INK_W, 0.22); INK_COL = '#1a0e08';
  inked(ctx, () => {
    shape(ctx, nc('#c8302a'), c => {
      c.moveTo(k.x - w * 0.5, k.y); c.quadraticCurveTo(mid.x - w * 0.8, mid.y, tip.x - w, tip.y - w * 0.6);
      c.lineTo(tip.x, tip.y + w * 0.6); c.lineTo(tip.x + w, tip.y - w * 0.6);
      c.quadraticCurveTo(mid.x + w * 0.8, mid.y, k.x + w * 0.5, k.y); c.closePath();
    });
    ell(ctx, k.x, k.y, w * 0.8, w * 0.7, nc('#a82420'));
    if (!INK) { ctx.globalAlpha = 0.35; line(ctx, k.x + w * 0.2, k.y + w, mid.x + w * 0.3, mid.y, 0.25 * S, '#ffffff'); ctx.globalAlpha = 1; }
  });
  [INK_W, INK_COL] = ink;
}
