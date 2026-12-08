'use strict';
/* Castaway Wilson - skins: the painted backdrop, character colours, and the fresh and pixel looks */

/* --------------------------------------------------------------- colours */
// Colours of everything the engine draws itself. The backdrop and palm come from Marco's art.
const DAY_COLORS = {
  ink: '#1b1420',
  sand: '#f1cf86', sandDark: '#d9a85c', hole: '#7a5428', holeDeep: '#4f3518',
  coconut: '#8a4a1c', coconutDark: '#5a2c0c', flesh: '#fbf3e0',
  // Classic Wilson: ex-office worker
  skin: '#f6b98c', skinDark: '#d98d5e', shirt: '#fbfbf6', shirtShade: '#c8d2de',
  tie: '#e0453a', pants: '#d0ad72', pantsDark: '#a5834a', hair: '#4e3020', lens: '#dff1ff',
  // Goofy Wilson (from the goofy castaway sheet)
  gSkin: '#f19057', gSkinDark: '#cc6a34', gHair: '#e8a23a', gHairDark: '#a8621c', gBeard: '#c98a3c',
  vest: '#dcbc80', vestDark: '#a98a52', denim: '#6f86bc', denimDark: '#4a5d8e', rope: '#d9ac5c', eyeWhite: '#fbf8ef', tooth: '#fffdf4',
  gull: '#ffffff', gullDark: '#9aa6b4', beak: '#f5a83a',
  crab: '#e2401f', crabDark: '#9c2a14',
  rock: '#bba483', rockDark: '#8a7458', ball: '#fafafa', ballSeam: '#9aa6b2',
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
  ctx.drawImage(im, x0, y0, w, h);
  const pad = (sx, sy, sw, sh, dx, dy, dw, dh, fx, fy) => {
    ctx.save(); ctx.translate(dx + (fx ? dw : 0), dy + (fy ? dh : 0)); ctx.scale(fx ? -1 : 1, fy ? -1 : 1);
    ctx.drawImage(im, sx, sy, sw, sh, 0, 0, dw, dh); ctx.restore();
  };
  const W0 = a.size[0], H0 = a.size[1];
  if (v.left < x0) { const ew = Math.min(w, x0 - v.left + 1); pad(0, 0, ew * k, H0, x0 - ew, y0, ew, h, true, false); }
  if (v.right > x0 + w) { const ew = Math.min(w, v.right - x0 - w + 1); pad(W0 - ew * k, 0, ew * k, H0, x0 + w - 0.02, y0, ew, h, true, false); }
  if (v.top < y0) { const eh = Math.min(h, y0 - v.top + 1); pad(0, 0, W0, eh * k, x0, y0 - eh, w, eh, false, true); }
  if (v.bottom > y0 + h) { const eh = Math.min(h, v.bottom - y0 - h + 1); pad(0, H0 - eh * k, W0, eh * k, x0, y0 + h - 0.02, w, eh, false, true); }
}
// The palm from the art, swaying around where its trunk was cut.
function drawPalmArt(ctx) {
  const a = art(), p = a.palm;
  if (!p.img.complete || !p.img.naturalWidth) return;
  const k = a.k, o = a.pivot;
  ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(palmAngle());
  ctx.drawImage(p.img, (p.x - p.px) / k, (p.y - p.py) / k, p.w / k, p.h / k);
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
    ink() { return 0.42; },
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
