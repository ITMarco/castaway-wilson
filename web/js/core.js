'use strict';
/* Castaway Wilson - core: constants, primitives, world state */
/* ==========================================================================
   Castaway Wilson - prototype engine
   Layers: episodes (data) -> director (action blocks) -> world -> renderer -> skin
   World units: 320 x 180, island centred on x = 160.
   ========================================================================== */
const TAU = Math.PI * 2;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = t => t * t * (3 - 2 * t);

const HORIZON = 100, GROUND = 133, G = 320;
const PALM_BASE = { x: 200, y: 134 };

const params = new URLSearchParams(location.search);
const SCR = params.has('scr');            // started by the .scr host: no UI, any input exits
const PREVIEW = params.has('preview');    // tiny Control Panel preview window
// Pixel skin buffer height in rows. 360 = 640x360 (default, Marco's pick), 180 = 320x180 (extra chunky).
// Single config value; ?res=360 or the Res button switches it at runtime.
const PIXEL_ROWS_OPTIONS = [180, 360];
let PIXEL_ROWS = PIXEL_ROWS_OPTIONS.includes(Number(params.get('res'))) ? Number(params.get('res')) : 360;
const SPEED = clamp(Number(params.get('speed')) || 1, 0.25, 8); // dev aid: ?speed=4
const store = {
  get(k) { try { return localStorage.getItem('castaway.' + k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem('castaway.' + k, v); } catch (e) { /* sandboxed */ } }
};

/* ------------------------------------------------------------ primitives */
function mod(a, n) { return ((a % n) + n) % n; }
function ell(ctx, x, y, rx, ry, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), 0, 0, TAU); ctx.fill(); }
function rect(ctx, x, y, w, h, col) { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); }
function line(ctx, x1, y1, x2, y2, w, col) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
function star(ctx, x, y, r, col) {
  ctx.fillStyle = col; ctx.beginPath();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? r * 0.38 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  ctx.closePath(); ctx.fill();
}
function cloudShape(ctx, x, y, s, col, shade, soft) {
  ell(ctx, x + 2 * s, y + 3 * s, 12 * s, 3.4 * s, shade);
  ell(ctx, x, y, 8 * s, 4.8 * s, col);
  ell(ctx, x + 8 * s, y - 2 * s, 7 * s, 5.6 * s, col);
  ell(ctx, x + 15 * s, y + 1 * s, 6 * s, 3.8 * s, col);
  if (soft) ell(ctx, x + 6 * s, y - 3.5 * s, 4 * s, 2.2 * s, 'rgba(255,255,255,0.6)');
}

/* ----------------------------------------------------------------- world */
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

const W = {
  t: 0,
  clouds: Array.from({ length: 6 }, (_, i) => ({ x: rnd() * 500, y: 14 + rnd() * 40, s: 0.7 + rnd() * 0.6, sp: 0.7 + rnd() * 0.6 })),
  wilson: { x: 191, y: GROUND, dir: -1, anim: 'sleep', at: 0, pose: null, from: null, blend: 1, walkPhase: 0, rig: null },
  palm: { shake: 0, amt: 0, sway: 0 },
  props: {
    coconut: { kind: 'coconut', state: 'palm', x: 0, y: 0, vx: 0, vy: 0, rot: 0 },
    shell: { kind: 'shell', state: 'hidden', x: 0, y: 0, vx: 0, vy: 0, rot: 0 },
    hole: { kind: 'hole', state: 'hidden', x: 0, y: GROUND, size: 0 },
    forest: { kind: 'ball', state: 'rest', x: 116, y: GROUND - 3.4, rot: 0 }
  },
  anvil: { x: 140, y: 131 },
  animals: {
    gull: { kind: 'gull', visible: false, x: 0, y: 0, dir: 1, phase: 0, state: 'free' },
    crab: { kind: 'crab', visible: false, x: 0, y: 0, dir: 1, phase: 0, state: 'free', vy: 0, snap: 0 }
  },
  bubbles: {},
  parts: [],
  ship: { x: -40 }
};
const view = { s: 1, px: 1, pw: 320, ph: 180, vw: 320, left: 0, right: 320, top: 0, bottom: 180 };

function palmTop() { const sw = W.palm.sway; return { x: 212 + sw * 5, y: 61 + Math.abs(sw) * 0.6 }; }

