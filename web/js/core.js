'use strict';
/* Castaway Wilson - core: constants, settings, primitives, world state */
/* ==========================================================================
   Castaway Wilson - engine
   Layers: episodes (data) -> director (action blocks) -> world -> renderer -> skin
   World units: the island's walking line runs along y = 133, centred on x = 160.
   The scene art (web/art/art.js) is placed so its island lands there; see stage.
   ========================================================================== */
const TAU = Math.PI * 2;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = t => t * t * (3 - 2 * t);

const GROUND = 133, G = 320;
const ISLAND = { x: 160, y: 134.5, rx: 73 };  // the art is scaled so its sand is this wide
let HORIZON = 90;                              // set from the art of the current time of day
const PALM_BASE = { x: 171, y: GROUND };       // set from the art: where the trunk meets the sand

// Wilson and the props are drawn this much larger than the original rig, to suit the painted island.
const WILSON_SCALE = 1.6, PROP_SCALE = 1.5;

const params = new URLSearchParams(location.search);

// How close the island is. 1 fills the screen with it; smaller sets it further out to sea,
// with more water in front and more sky above. Everything (palm, Wilson, props) scales with it.
// Dev aid: ?zoom=0.8 tries another value.
const SCENE_SCALE = clamp(Number(params.get('zoom')) || 0.66, 0.4, 1.2);
// The world rectangle that is always visible: VIEW_H units high around VIEW_MID, at least VIEW_MIN_W wide.
const VIEW_MID = 93, VIEW_H = 138 / SCENE_SCALE, VIEW_MIN_W = 180 / SCENE_SCALE;
const SCR = params.has('scr');            // started by the .scr host: no UI, any input exits
const PREVIEW = params.has('preview');    // tiny Control Panel preview window
const store = {
  get(k) { try { return localStorage.getItem('castaway.' + k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem('castaway.' + k, v); } catch (e) { /* sandboxed */ } }
};
const pick = (name, options, fallback) => {
  const p = params.get(name); if (options.includes(p)) return p;
  const s = store.get(name); return options.includes(s) ? s : fallback;
};
// Pixel skin buffer height in rows. 360 = 640x360 (default), 180 = 320x180 (extra chunky).
const PIXEL_ROWS_OPTIONS = [180, 360];
let PIXEL_ROWS = PIXEL_ROWS_OPTIONS.includes(Number(params.get('res'))) ? Number(params.get('res')) : 360;
let SPEED = clamp(Number(params.get('speed')) || 1, 0.25, 8); // ?speed=4, or the story picker's speed buttons
const MENU = params.has('menu') && !params.has('scr');   // ?menu=1: open the story picker at start (the .exe does this)
// Time of day: auto runs the island's own fast clock (see ISLAND_DAY), clock follows the real clock
// (night from 19:00 to 7:00), or force day or night.
const TIME_OPTIONS = ['auto', 'clock', 'day', 'night'];
let timeMode = pick('time', TIME_OPTIONS, 'auto');
// The real clock, for things that follow it (holidays.js): ?now=2026-12-31T23:56:30 pretends it is
// that moment when the page opens, and the clock runs on from there.
const CLOCK_SHIFT = (() => { const n = params.get('now'); const t = n ? Date.parse(n) : NaN; return isNaN(t) ? 0 : t - Date.now(); })();
function realNow() { return Date.now() + CLOCK_SHIFT; }

/* ------------------------------------------------------------ primitives */
// Cartoon outlines: drawing code runs twice through inked(). The first pass has INK set and every
// primitive draws itself a little larger in the outline colour; the second pass draws the fills.
// A group therefore gets one outline around its whole silhouette, and parts drawn later in their
// own group get an outline over the earlier ones.
let INK = null, INK_W = 0.5, INK_COL = '#1b1420';
function inked(ctx, fn) {
  if (INK_W > 0) { INK = { w: INK_W, col: INK_COL }; ctx.save(); fn(); ctx.restore(); INK = null; }
  fn();
}
function mod(a, n) { return ((a % n) + n) % n; }
function ell(ctx, x, y, rx, ry, col, rot = 0) {
  const k = INK ? INK.w : 0;
  ctx.fillStyle = INK ? INK.col : col; ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0.01, rx + k), Math.max(0.01, ry + k), rot, 0, TAU); ctx.fill();
}
function rect(ctx, x, y, w, h, col) {
  if (INK) { const k = INK.w; ctx.fillStyle = INK.col; ctx.fillRect(x - k, y - k, w + 2 * k, h + 2 * k); return; }
  ctx.fillStyle = col; ctx.fillRect(x, y, w, h);
}
function line(ctx, x1, y1, x2, y2, w, col) {
  ctx.strokeStyle = INK ? INK.col : col; ctx.lineWidth = w + (INK ? 2 * INK.w : 0); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}
// A filled path; build(ctx) adds the path segments.
function shape(ctx, col, build) {
  ctx.beginPath(); build(ctx);
  if (INK) { ctx.fillStyle = ctx.strokeStyle = INK.col; ctx.lineWidth = 2 * INK.w; ctx.lineJoin = 'round'; ctx.fill(); ctx.stroke(); return; }
  ctx.fillStyle = col; ctx.fill();
}
// A stroked curve (smile, seam); not outlined.
function curve(ctx, w, col, build) {
  if (INK) return;
  ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); build(ctx); ctx.stroke();
}
function star(ctx, x, y, r, col) {
  ctx.fillStyle = INK ? INK.col : col; ctx.beginPath();
  if (INK) r += INK.w * 1.5;
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? r * 0.38 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  ctx.closePath(); ctx.fill();
}
function text(ctx, s, x, y, size, col, font) {
  if (INK) return;
  ctx.fillStyle = col; ctx.font = `bold ${size.toFixed(2)}px ${font}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

/* ----------------------------------------------------------------- art */
// web/art/art.js (generated by make-art.ps1) calls castawayArt() with the scene images.
const ART = {};
function castawayArt(data) {
  for (const id in data) {
    const a = data[id]; ART[id] = a;
    const load = src => { const im = new Image(); im.src = src; return im; };
    a.backdropImg = load(a.backdrop);
    // The colour at the very top of the sky, for the sky above the painting when zoomed out.
    a.skyTop = null;
    a.backdropImg.onload = () => {
      const c = document.createElement('canvas'); c.width = 64; c.height = 4;
      const x = c.getContext('2d'); x.drawImage(a.backdropImg, 0, 0, a.size[0], 6, 0, 0, 64, 4);
      const d = x.getImageData(0, 0, 64, 4).data; let r = 0, g = 0, b = 0;
      for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; }
      const n = d.length / 4; a.skyTop = [r / n | 0, g / n | 0, b / n | 0];
    };
    a.palm.img = load(a.palm.src);
    if (a.coconut) a.coconut.img = load(a.coconut.src);
    // Image pixels -> world units.
    a.k = a.island.rx / ISLAND.rx;
    a.toWorld = (px, py) => ({ x: ISLAND.x + (px - a.island.cx) / a.k, y: ISLAND.y + (py - a.island.cy) / a.k });
    a.horizonY = a.toWorld(0, a.horizon).y;
    a.pivot = a.toWorld(a.palm.px, a.palm.py);
    a.base = a.toWorld(a.palm.px, a.island.cy - 2 * a.k); // trunk foot on the walking line
    if (a.coconut) a.nut = a.toWorld(a.coconut.px, a.coconut.py);
    if (a.moonX !== undefined) a.moonX = a.toWorld(a.moonX, 0).x;
  }
}

// ...and castawayCharacter() with Wilson's body parts, cut from Marco's walking castaway.
// Each part has its size, named anchor points (in sprite pixels) and its image.
let CHAR = null;
function castawayCharacter(data) {
  CHAR = data;
  for (const id in data) {
    const part = data[id];
    if (!part || !part.src) continue;
    part.img = new Image(); part.img.src = part.src;
  }
  // Sprite pixels -> world units: hip to ankle plus ankle to sole is Wilson's leg length.
  const l = data.leg, f = data.foot;
  CHAR.u = 10 * WILSON_SCALE / (Math.hypot(l.ankle[0] - l.hip[0], l.ankle[1] - l.hip[1]) + (f.sole[1] - f.ankle[1]));
}

/* ----------------------------------------------------------------- world */
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

const W = {
  t: 0,
  time: 'day',          // the scene being shown: 'day' or 'night'
  tide: 'high',         // 'high' or 'low' (low shows a wide band of wet sand around the island)
  fade: 0,              // 0..1: black over the scene, for scene changes
  visitors: [],         // passers-by that come and go on their own (see island.js)
  // fat 0..1 (the feast), depth: how far he has waded in, under 0..1 (right under), ride: the boat he sits in
  wilson: { x: 157, y: GROUND, dir: -1, anim: 'sleep', at: 0, pose: null, from: null, blend: 1, walkPhase: 0, rig: null, fat: 0, depth: 0, under: 0, ride: null, flush: 0 },
  stash: { open: 0, emerge: 1, busy: false, hidden: false },   // his briefcase by the palm (stash.js)
  palm: { shake: 0, amt: 0, sway: 0, dry: 0, fall: 0, grow: 1, gone: false, notch: 0 },   // dry: 0 green .. 1 parched (drought); fall/grow/gone: see forester.js
  island: { damage: 0 },                          // how much of the island the sea has taken, 0..100 (as drawn)
  weather: { rain: 0, dark: 0, flash: 0, glare: 0 },        // a downpour over the whole scene, and how dark the sky is
  props: {
    coconut: { kind: 'coconut', state: 'palm', x: 0, y: 0, vx: 0, vy: 0, rot: 0 },
    shell: { kind: 'shell', state: 'hidden', x: 0, y: 0, vx: 0, vy: 0, rot: 0 },
    hole: { kind: 'hole', state: 'hidden', x: 0, y: GROUND, size: 0 },
    // face, hair 0..1: how much of his painted face and his tuft of grass there is (see washed-up.js)
    forest: { kind: 'ball', state: 'rest', x: 102, y: GROUND - 3.4 * PROP_SCALE, rot: 0, face: 1, hair: 1 },
    stick: { kind: 'stick', state: 'hidden', x: 0, y: 0, vx: 0, vy: 0, rot: 0 },
    sprout: { kind: 'sprout', state: 'hidden', x: 0, y: GROUND, size: 0 },
    // everyday life
    rod: { kind: 'rod', state: 'hidden', x: 0, y: 0, cast: null, bite: 0 },
    fish: { kind: 'fish', state: 'hidden', x: 0, y: 0, vx: 0, vy: 0, rot: 0 },
    boot: { kind: 'boot', state: 'hidden', x: 0, y: 0, vx: 0, vy: 0, rot: 0 },
    book: { kind: 'book', state: 'hidden', x: 0, y: 0, vx: 0, vy: 0, rot: 0 },
    fire: { kind: 'fire', state: 'hidden', x: 0, y: GROUND, size: 0 },
    rangerboat: { kind: 'rangerboat', state: 'hidden', x: 0, y: GROUND + 2, dir: 1, rot: 0 },
    sapling: { kind: 'sapling', state: 'hidden', x: 0, y: 0 },
    phone: { kind: 'phone', state: 'hidden', x: 0, y: 0, vx: 0, vy: 0, rot: 0, screen: null, zoom: 0, progress: 0 },
    cig: { kind: 'cig', state: 'hidden', x: 0, y: 0, vx: 0, vy: 0, rot: 0, lit: 0 },
    // the feast
    cutlery: { kind: 'cutlery', state: 'hidden', x: 0, y: 0 },
    bird: { kind: 'bird', state: 'hidden', x: 0, y: 0, vx: 0, vy: 0, rot: 0, cooked: 0 },
    spit: { kind: 'spit', state: 'hidden', x: 0, y: GROUND, cooked: 0, eaten: 0 },
    button: { kind: 'button', state: 'hidden', x: 0, y: 0, vx: 0, vy: 0, rot: 0 },
    lifeboat: { kind: 'lifeboat', state: 'hidden', x: 0, y: GROUND + 1, sink: 0, far: 0, dir: 1, seat: 0 },
    hat: { kind: 'hat', state: 'hidden', x: 0, y: 0 },
    // the air drop
    crate: { kind: 'crate', state: 'hidden', x: 0, y: GROUND, rot: 0, chute: 0, open: false },
    sandwich: { kind: 'sandwich', state: 'hidden', x: 0, y: 0, vx: 0, vy: 0, rot: 0, bites: 0 },
    dinghy: { kind: 'dinghy', state: 'hidden', x: 0, y: GROUND, rot: 0, chute: 0, packed: true, inflate: 0, hose: false, bitten: false, dir: 1, seat: 0, sink: 0 },
    // Christmas (santa.js)
    sleigh: { kind: 'sleigh', state: 'hidden', x: 0, y: 30, rot: 0, dir: -1, seat: 0, tilt: 0, phase: 0, cargo: true },
    present: { kind: 'present', state: 'hidden', x: 0, y: GROUND, rot: 0, chute: 0, open: false, hat: 0, bowl: 0 },
    sack: { kind: 'sack', state: 'hidden', x: 0, y: GROUND, rot: 0, chute: 0, wiggle: 0, worn: false, empty: false },
    // Forest's debut: a ketchup sachet from his shirt pocket
    ketchup: { kind: 'ketchup', state: 'hidden', x: 0, y: 0, vx: 0, vy: 0, rot: 0 },
    // Doctor on Call: a roll of sticking tape from the doctor's coat; "line" (an animal's name) runs
    // a strip of it from the roll to that animal, "taut" (0..1) pulls the slack out of it
    tape: { kind: 'tape', state: 'hidden', x: 0, y: 0, vx: 0, vy: 0, rot: 0, line: null, taut: 0 }
  },
  anvil: { x: 132, y: 131 },
  animals: {
    gull: { kind: 'gull', visible: false, x: 0, y: 0, dir: 1, phase: 0, state: 'free' },
    crab: { kind: 'crab', visible: false, x: 0, y: 0, dir: 1, phase: 0, state: 'free', vy: 0, snap: 0, cig: false },
    // water: the sea's surface where it swims (set by the move block); it is drawn only above it
    dolphin: { kind: 'dolphin', visible: false, x: 0, y: 0, dir: 1, phase: 0, state: 'free', water: null, ang: 0 },
    // pose 'stand' or 'beg' (sat up, with its own knife and fork if cutlery), eyes 'open' or 'wide'
    // the forester: pose stand, wave, scold, plant, water, tip; carry null, 'sapling' or 'can'; boat: standing in his boat
    poseidon: { kind: 'poseidon', visible: false, x: 0, y: GROUND, dir: 1, rise: 0, reach: 0, wag: 0, hold: false, state: 'free' },
    mermaids: { kind: 'mermaids', visible: false, x: 0, y: GROUND, dir: 1, view: 0, peek: 0, dive: 0, state: 'free' },
    ranger: { kind: 'ranger', visible: false, x: 0, y: GROUND, dir: 1, phase: 0, state: 'free', pose: 'stand', carry: null, boat: false },
    hog: { kind: 'hog', visible: false, x: 0, y: GROUND, dir: -1, phase: 0, state: 'free', pose: 'stand', cutlery: false, eyes: 'open' },
    // the air drop: an old biplane, and a shark (water: its waterline, bite 0..1 opens its jaws)
    plane: { kind: 'plane', visible: false, x: 0, y: 40, dir: 1, phase: 0, state: 'free' },
    shark: { kind: 'shark', visible: false, x: 0, y: 0, dir: 1, phase: 0, state: 'free', water: null, ang: 0, bite: 0 }
  },
  bubbles: {},
  parts: [],
  // the ship on the horizon (dir 1 sails right, -1 left), and a second one that only a story brings
  // on (hidden until then): the one it runs into
  ship: { x: -40, near: 0, speed: null, dir: 1, sink: 0, tilt: 0 },
  ship2: { x: 0, near: 0, speed: 0, dir: -1, sink: 0, tilt: 0, hidden: true, livery: 'red' },
  sky: { flares: [], letters: [], glow: 0 }
};
const view = { s: 1, px: 1, pw: 320, ph: 180, vw: 320, vh: 180, left: 0, right: 320, top: 0, bottom: 180 };

function art() { return ART[W.time] || ART.day; }
// The palm sways around the point where the art's trunk was cut; angle in radians.
function palmAngle() { return W.palm.sway * 0.035 + (typeof palmFall === 'function' ? palmFall().ang : 0); }
function rotAround(p, o, a) { const c = Math.cos(a), s = Math.sin(a), dx = p.x - o.x, dy = p.y - o.y; return { x: o.x + dx * c - dy * s, y: o.y + dx * s + dy * c }; }
// Where the coconut that falls hangs in the palm.
function palmTop() { const a = art(); return a.nut ? palmXf(a.nut) : { x: PALM_BASE.x, y: 70 }; }
// The tide follows the clock (two high tides a day, about 12 h 25 min apart); low for a third of the time.
// ?tide=low or ?tide=high fixes it.
function currentTide() {
  const f = params.get('tide'); if (f === 'low' || f === 'high') return f;
  const phase = (Date.now() / 3.6e6 % 12.42) / 12.42;
  return Math.cos(phase * TAU) < -0.5 ? 'low' : 'high';
}
// The island's own clock (time "auto"): it starts at day or night at random (NIGHT_CHANCE), and a day
// lasts ISLAND_DAY minutes and a night ISLAND_NIGHT (each picked in that range), so about 65% of the
// time is day. The scene changes over at the next story, through a fade, like any change of time.
const NIGHT_CHANCE = 0.35, ISLAND_DAY = [10, 16], ISLAND_NIGHT = [5, 9];
const islandClock = { night: Math.random() < NIGHT_CHANCE, until: 0 };
function islandPhase(night) { const r = night ? ISLAND_NIGHT : ISLAND_DAY; return (r[0] + Math.random() * (r[1] - r[0])) * 60000; }
islandClock.until = Date.now() + islandPhase(islandClock.night);
function isNight() {
  if (timeMode === 'day' || timeMode === 'night') return timeMode === 'night';
  if (timeMode === 'clock') { const h = new Date(realNow()).getHours(); return h >= 19 || h < 7; }
  // a slow frame or a sleeping PC can skip a phase; the clock catches up a phase at a time
  while (Date.now() >= islandClock.until) { islandClock.night = !islandClock.night; islandClock.until += islandPhase(islandClock.night); }
  return islandClock.night;
}
