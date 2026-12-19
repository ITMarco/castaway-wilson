'use strict';
/* Castaway Wilson - skins: the painted backdrop, character colours, and the fresh and pixel looks */

/* --------------------------------------------------------------- colours */
// Colours of everything the engine draws itself. The backdrop and palm come from Marco's art.
const DAY_COLORS = {
  ink: '#1b1420',
  sand: '#f1cf86', sandDark: '#d9a85c', hole: '#7a5428', holeDeep: '#4f3518',
  coconut: '#8a4a1c', coconutDark: '#5a2c0c', flesh: '#fbf3e0',
  grawlix: '#e0453a',
  gull: '#ffffff', gullDark: '#9aa6b4', beak: '#f5a83a',
  crab: '#e2401f', crabDark: '#9c2a14',
  rock: '#bba483', rockDark: '#8a7458', ball: '#f4efe2', ballSeam: '#8f8a80', paint: '#c42a1e',
  dolphin: '#6d8fb3', dolphinDark: '#4a6a8f', dolphinBelly: '#dfe8f0',
  bubble: '#ffffff', star: '#ffd84a', ship: '#2c3440', shipLight: '#ffe9a0', foam: '#ffffff', glint: '#fff8dc'
};
// At night everything the moon lights is pulled towards the sky's navy.
function mixHex(a, b, k) {
  const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const x = p(a), y = p(b);
  return '#' + x.map((v, i) => Math.round(lerp(v, y[i], k)).toString(16).padStart(2, '0')).join('');
}
const NIGHT_COLORS = Object.fromEntries(Object.entries(DAY_COLORS).map(([k, v]) => [k, mixHex(v, '#0c1840', 0.42)]));
Object.assign(NIGHT_COLORS, { ink: '#070a18', bubble: '#f4f6ff', star: '#ffe680', shipLight: '#ffe080', glint: '#e8f2ff', foam: '#dfe8ff' });
const COLORS = { day: DAY_COLORS, night: NIGHT_COLORS };

/* ---------------------------------------------------------------- backdrop */
// Draws the scene image so its island sits on the world's island. Where the view is wider or taller
// than the art, the edges are mirrored outwards so the sea and sky simply carry on.
function drawBackdrop(ctx, v) {
  const a = art(), im = a.backdropImg;
  if (!im.complete || !im.naturalWidth) return;
  const k = a.k, x0 = ISLAND.x - a.island.cx / k, y0 = ISLAND.y - a.island.cy / k, w = a.size[0] / k, h = a.size[1] / k;
  const W0 = a.size[0];
  // Columns sx..sx+sw of the painting at world x dx, optionally mirrored; below the painting the same
  // columns again, upside down, for the sea in front.
  // The copies overlap their neighbours by a couple of screen pixels on every side: two images that
  // merely touch at a fractional pixel are each drawn half see-through there (GPU edge anti-aliasing),
  // and the black behind showed through as a thin dark stripe on wide screens. The painting itself
  // stays exactly in place; only the copies drawn over its edges stretch by that sliver.
  const e = 2 / v.s;
  const cols = (sx, sw, dx, flip, pad) => {
    const dw = sw / k;
    if (dx > v.right || dx + dw < v.left) return;
    for (let j = 0; j <= 1; j++) {
      if (j && v.bottom <= y0 + h) break;
      ctx.save(); ctx.translate(dx + (flip ? dw : 0), y0 + (j ? 2 * h : 0)); ctx.scale(flip ? -1 : 1, j ? -1 : 1);
      const px = pad ? e : 0, py = j ? e : 0;
      ctx.drawImage(im, sx, 0, sw, a.size[1], -px, -py, dw + 2 * px, h + py); ctx.restore();
    }
  };
  cols(0, W0, x0, false, false);
  // Wide screens: a strip of open sea and sky from the painting's edge, mirrored back and forth.
  // The strips stop short of the moon (left, at night) and the island (right).
  const sl = Math.min(180, W0), sr = Math.max(40, W0 - (a.island.cx + a.island.rx) - 8);
  for (let n = 1; x0 - (n - 1) * sl / k > v.left; n++) cols(0, sl, x0 - n * sl / k, n % 2 === 1, true);
  for (let n = 1; x0 + w + (n - 1) * sr / k < v.right; n++) cols(W0 - sr, sr, x0 + w + (n - 1) * sr / k, n % 2 === 1, true);
  // Above the painting: open sky in the colour of its top edge, blended in.
  if (v.top < y0 + 16 && a.skyTop) {
    const [r, g, b] = a.skyTop, deep = `rgb(${r * 0.82 | 0},${g * 0.82 | 0},${b * 0.9 | 0})`;
    const gr = ctx.createLinearGradient(0, v.top, 0, y0 + 16);
    gr.addColorStop(0, deep);
    gr.addColorStop(clamp((y0 - v.top) / (y0 + 16 - v.top), 0, 1), `rgb(${r},${g},${b})`);
    gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
    ctx.fillStyle = gr; ctx.fillRect(v.left, v.top, v.vw, y0 + 16 - v.top);
    if (W.time === 'night') {
      for (let s = 0; s < 40; s++) {
        const sx = v.left + (Math.sin(s * 12.9898) * 43758.5453 % 1 + 1) % 1 * v.vw;
        const sy = v.top + ((Math.sin(s * 78.233) * 12543.11 % 1 + 1) % 1) * (y0 + 6 - v.top);
        const tw = 0.5 + 0.5 * Math.sin(W.t * (1 + s % 3) + s);
        ctx.fillStyle = `rgba(255,255,240,${(0.35 + 0.5 * tw) * clamp((y0 + 6 - sy) / 10, 0, 1)})`;
        ctx.fillRect(sx, sy, 0.45, 0.45);
      }
    }
  }
  // The sea in front gets a little deeper towards the viewer.
  if (v.bottom > y0 + h - 12) {
    const gr = ctx.createLinearGradient(0, y0 + h - 12, 0, v.bottom);
    gr.addColorStop(0, 'rgba(4,30,60,0)'); gr.addColorStop(1, 'rgba(4,30,60,0.35)');
    ctx.fillStyle = gr; ctx.fillRect(v.left, y0 + h - 12, v.vw, v.bottom - y0 - h + 12);
  }
}
// The palm from the art, swaying around where its trunk was cut.
function drawPalmArt(ctx) {
  const a = art(), p = a.palm;
  if (!p.img.complete || !p.img.naturalWidth) return;
  const k = a.k, o = a.pivot;
  // felled (fall), chopped up and gone (gone), or growing back from the stump (grow): see forester.js
  if (W.palm.gone) return;
  const g = W.palm.grow ?? 1; if (g <= 0.01) return;
  ctx.save(); ctx.translate(o.x, o.y + palmFall().drop); ctx.rotate(palmAngle()); if (g !== 1) ctx.scale(g, g);
  // A parched palm (drought): fronds go straw-coloured and droop a little.
  const dry = W.palm.dry;
  if (dry > 0) { ctx.filter = `sepia(${0.85 * dry}) saturate(${1 - 0.35 * dry}) brightness(${1 + 0.06 * dry})`; ctx.scale(1, 1 - 0.035 * dry); }
  ctx.drawImage(p.img, (p.x - p.px) / k, (p.y - p.py) / k, p.w / k, p.h / k);
  ctx.filter = 'none';
  if (W.snow && W.snow.cover > 0) drawPalmSnow(ctx, p, k);   // holidays.js
  if ((W.palm.notch || 0) > 0) drawNotch(ctx);
  ctx.restore();
}
// The coconut from the art. Size in world units comes from the art's scale.
function drawCoconutArt(ctx, x, y, rot) {
  const a = art(), c = a.coconut;
  if (!c || !c.img.complete || !c.img.naturalWidth) return false;
  const w = c.w / a.k, h = c.h / a.k;
  if (INK) return true; // the painted coconut needs no outline
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.drawImage(c.img, -w / 2, -h / 2, w, h); ctx.restore();
  return true;
}
// Half the coconut's height in world units, for resting it on the sand.
function coconutHalfHeight() { const a = art(); return a.coconut ? a.coconut.h / a.k / 2 - 0.4 : 2.6; }

/* ------------------------------------------------------------------ skins */
const SKINS = {
  pixel: {
    id: 'pixel', label: 'Pixel', lowRes: true, fps: 20, particleAlpha: false, font: 'monospace',
    ink(v) { return 1 / v.s; },   // one buffer pixel
    light() {}
  },
  fresh: {
    id: 'fresh', label: 'Fresh', lowRes: false, fps: 30, particleAlpha: true, font: '"Segoe UI", system-ui, sans-serif',
    ink() { return 0.26; },   // a fine line, like the painted art, not a thick cartoon outline
    light(ctx, v) {
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
      const night = W.time === 'night';
      const vg = ctx.createRadialGradient(v.pw * 0.6, v.ph * 0.55, v.ph * 0.35, v.pw * 0.6, v.ph * 0.55, Math.max(v.pw, v.ph) * 0.8);
      vg.addColorStop(0, 'rgba(6,12,36,0)'); vg.addColorStop(1, night ? 'rgba(2,6,22,0.45)' : 'rgba(6,20,60,0.22)');
      ctx.fillStyle = vg; ctx.fillRect(0, 0, v.pw, v.ph);
      ctx.restore();
    }
  }
};
