'use strict';
/* Castaway Wilson - skins: pixel and fresh looks */
/* ------------------------------------------------------------------ skins */
const PIXEL_COLORS = {
  skyTop: '#2f6fd8', skyMid: '#4f8eea', skyLow: '#7fb2f4', skyHaze: '#b4d6fa',
  sun: '#fff07a', cloud: '#ffffff', cloudShade: '#c4d8f2',
  seaFar: '#1c4f9c', sea: '#2466b8', seaNear: '#2f78c8', seaLight: '#6aa8e8', foam: '#eaf4ff',
  farLand: '#2a6a5a',
  sand: '#f0d58c', sandDark: '#c9a75e', sandWet: '#a88650', hole: '#6e5530',
  trunk: '#a0703c', trunkDark: '#6e4a24', leaf: '#3caa3c', leafDark: '#1e7a2e',
  coconut: '#7a4a1e', coconutDark: '#4e2e10', flesh: '#f8f4e8',
  skin: '#f4b88a', skinDark: '#d08a5c', shirt: '#f4f4f4', shirtShade: '#b8c4d0',
  tie: '#d82828', pants: '#c8a060', pantsDark: '#97743e', hair: '#5a3418', ink: '#141414', lens: '#cfe8ff',
  gull: '#ffffff', gullDark: '#8a96a4', beak: '#f0a020',
  crab: '#e04a2a', crabDark: '#9c2a14',
  rock: '#8c8c8c', rockDark: '#5c5c5c', ball: '#fafafa', ballSeam: '#9aa6b2',
  bubble: '#ffffff', star: '#ffe040', ship: '#30343c'
};
const FRESH_COLORS = Object.assign({}, PIXEL_COLORS, {
  sun: '#fff6d6', cloud: '#ffffff', cloudShade: '#dbe6f5',
  farLand: '#3f7f86',
  sand: '#f7dfae', sandDark: '#e6c287', sandWet: '#cfa96f', hole: '#7d6038',
  trunk: '#a8794a', trunkDark: '#7f5733', leaf: '#45b36b', leafDark: '#2a8a52',
  coconut: '#80522a', coconutDark: '#5a3618',
  skin: '#f2bd94', skinDark: '#d9956b', shirt: '#fbfbf8', shirtShade: '#c9d3de',
  tie: '#e0453a', pants: '#cfae76', pantsDark: '#a5854f', hair: '#4e3020', ink: '#1d1f24', lens: '#dff1ff',
  gullDark: '#7c8a99', beak: '#f5a83a', crab: '#f05a3a', crabDark: '#a8331f',
  rock: '#9a9ea6', rockDark: '#6c717a', star: '#ffd84a', ship: '#3a4250'
});

let skyCache = null;

const SKINS = {
  pixel: {
    id: 'pixel', label: 'Pixel', lowRes: true, parallax: false, fps: 20, c: PIXEL_COLORS,
    sky(ctx, v) {
      // Cached, dithered colour bands in buffer pixels.
      if (!skyCache || skyCache.w !== v.pw || skyCache.h !== v.ph) {
        const cv = document.createElement('canvas'); cv.width = v.pw; cv.height = v.ph;
        const c = cv.getContext('2d'); const C = this.c;
        const hz = Math.round((HORIZON - v.top) * v.s);
        const bands = [C.skyTop, C.skyMid, C.skyLow, C.skyHaze];
        const bh = hz / bands.length;
        bands.forEach((col, i) => { c.fillStyle = col; c.fillRect(0, Math.round(i * bh), v.pw, Math.ceil(bh) + 1); });
        for (let i = 1; i < bands.length; i++) {
          const y0 = Math.round(i * bh);
          c.fillStyle = bands[i];
          for (let y = y0 - 2; y < y0; y++) for (let x = y & 1; x < v.pw; x += 2) c.fillRect(x, y, 1, 1);
          c.fillStyle = bands[i - 1];
          for (let y = y0; y < y0 + 2; y++) for (let x = (y + 1) & 1; x < v.pw; x += 2) c.fillRect(x, y, 1, 1);
        }
        skyCache = { w: v.pw, h: v.ph, cv };
      }
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(skyCache.cv, 0, 0); ctx.restore();
      const sx = v.left + v.vw * 0.8;
      ell(ctx, sx, 30, 10, 10, this.c.sun);
    },
    clouds(ctx, v, t) {
      W.clouds.forEach(cl => {
        const span = v.vw + 80, x = Math.round(v.left - 40 + mod(cl.x + t * 2 * cl.sp, span)), y = Math.round(cl.y);
        cloudShape(ctx, x, y, cl.s, this.c.cloud, this.c.cloudShade, false);
      });
    },
    sea(ctx, v, t) {
      const C = this.c, L = v.left - 2, Wd = v.vw + 4;
      rect(ctx, L, HORIZON, Wd, 12, C.seaFar);
      rect(ctx, L, HORIZON + 12, Wd, 26, C.sea);
      rect(ctx, L, HORIZON + 38, Wd, v.bottom - HORIZON - 38 + 2, C.seaNear);
      const st = Math.floor(t * 3) / 3;
      for (let k = 0; k < 70; k++) {
        const row = (k * 37) % 76, y = HORIZON + 3 + row;
        const x = v.left + mod(k * 53.7 + st * (2 + row * 0.12) * ((k & 1) ? 1 : -1), v.vw);
        rect(ctx, Math.round(x), Math.round(y), 2 + (k % 3), 1, row < 12 ? C.sea : C.seaLight);
      }
      const sx = v.left + v.vw * 0.8;
      for (let i = 0; i < 9; i++) {
        const w = 3 + ((i * 7 + Math.floor(t * 4)) % 5);
        rect(ctx, Math.round(sx - w / 2 + ((i * 5) % 3) - 1), HORIZON + 2 + i * 3, w, 1, C.foam);
      }
    },
    shadow(ctx, x, y, w) { ell(ctx, x, y, w, 1.4, this.c.sandDark); },
    light() {},
    particleAlpha: false
  },
  fresh: {
    id: 'fresh', label: 'Fresh', lowRes: false, parallax: true, fps: 30, c: FRESH_COLORS,
    sky(ctx, v) {
      const g = ctx.createLinearGradient(0, v.top, 0, HORIZON);
      g.addColorStop(0, '#2c6bd0'); g.addColorStop(0.55, '#6fb1ee'); g.addColorStop(1, '#ffdcb0');
      ctx.fillStyle = g; ctx.fillRect(v.left - 20, v.top - 2, v.vw + 40, HORIZON - v.top + 3);
      const sx = v.left + v.vw * 0.8, sy = 30;
      const glow = ctx.createRadialGradient(sx, sy, 2, sx, sy, 70);
      glow.addColorStop(0, 'rgba(255,240,190,0.75)'); glow.addColorStop(0.25, 'rgba(255,220,150,0.25)'); glow.addColorStop(1, 'rgba(255,220,150,0)');
      ctx.fillStyle = glow; ctx.fillRect(sx - 70, sy - 70, 140, 140);
      ell(ctx, sx, sy, 8.5, 8.5, this.c.sun);
    },
    clouds(ctx, v, t, layer) {
      W.clouds.forEach((cl, i) => {
        if ((i % 2) !== layer) return;
        const span = v.vw + 100, sp = layer ? 3.2 : 1.3;
        const x = v.left - 50 + mod(cl.x + t * sp * cl.sp, span);
        ctx.globalAlpha = layer ? 0.95 : 0.7;
        cloudShape(ctx, x, cl.y + (layer ? 0 : -4), cl.s * (layer ? 1.15 : 0.8), this.c.cloud, this.c.cloudShade, true);
        ctx.globalAlpha = 1;
      });
    },
    sea(ctx, v, t) {
      const g = ctx.createLinearGradient(0, HORIZON, 0, v.bottom);
      g.addColorStop(0, '#5fb0e0'); g.addColorStop(0.25, '#2a83c6'); g.addColorStop(1, '#134f8f');
      ctx.fillStyle = g; ctx.fillRect(v.left - 20, HORIZON, v.vw + 40, v.bottom - HORIZON + 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 0.6;
      for (let y = HORIZON + 6; y < v.bottom; y += 6) {
        ctx.beginPath();
        for (let x = v.left - 10; x <= v.right + 10; x += 6) {
          const yy = y + Math.sin(x * 0.08 + t * 1.3 + y) * 0.7;
          if (x === v.left - 10) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
        }
        ctx.stroke();
      }
      const sx = v.left + v.vw * 0.8;
      for (let i = 0; i < 16; i++) {
        const a = 0.25 + 0.35 * Math.sin(t * 3 + i * 1.7);
        ctx.fillStyle = `rgba(255,244,210,${clamp(a, 0, 1).toFixed(3)})`;
        const w = 4 + 3 * Math.sin(t * 2 + i);
        ctx.beginPath(); ctx.ellipse(sx + Math.sin(i * 2.3 + t) * 2, HORIZON + 2 + i * 2.6, w, 0.5, 0, 0, TAU); ctx.fill();
      }
    },
    shadow(ctx, x, y, w) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, w);
      g.addColorStop(0, 'rgba(110,70,30,0.35)'); g.addColorStop(1, 'rgba(110,70,30,0)');
      ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.25); ctx.translate(-x, -y);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, w, 0, TAU); ctx.fill(); ctx.restore();
    },
    light(ctx, v) {
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
      const sx = (v.vw * 0.8) * v.s, sy = (30 - v.top) * v.s;
      const warm = ctx.createRadialGradient(sx, sy, 0, sx, sy, v.ph * 1.2);
      warm.addColorStop(0, 'rgba(255,190,110,0.16)'); warm.addColorStop(1, 'rgba(255,190,110,0)');
      ctx.fillStyle = warm; ctx.fillRect(0, 0, v.pw, v.ph);
      const vg = ctx.createRadialGradient(v.pw / 2, v.ph * 0.55, v.ph * 0.4, v.pw / 2, v.ph * 0.55, Math.max(v.pw, v.ph) * 0.75);
      vg.addColorStop(0, 'rgba(8,16,40,0)'); vg.addColorStop(1, 'rgba(8,16,40,0.38)');
      ctx.fillStyle = vg; ctx.fillRect(0, 0, v.pw, v.ph);
      ctx.restore();
    },
    particleAlpha: true
  }
};

