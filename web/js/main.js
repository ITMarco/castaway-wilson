'use strict';
/* Castaway Wilson - main: rendering, loop, UI, screensaver input */
/* ------------------------------------------------------------- render */
const cv = document.getElementById('c'), out = cv.getContext('2d');
const low = document.createElement('canvas'), lctx = low.getContext('2d', { willReadFrequently: true });
let skinId = ['pixel', 'fresh'].includes(params.get('skin')) ? params.get('skin') : (store.get('skin') === 'fresh' ? 'fresh' : 'pixel');

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(1, Math.round(innerWidth * dpr)), h = Math.max(1, Math.round(innerHeight * dpr));
  cv.width = w; cv.height = h;
  const sk = SKINS[skinId];
  if (sk.lowRes) {
    const k = PIXEL_ROWS / 180;
    const px = Math.max(1, Math.floor(Math.min(h / PIXEL_ROWS, w / (250 * k))));
    low.width = Math.ceil(w / px); low.height = Math.ceil(h / px);
    view.px = px; view.pw = low.width; view.ph = low.height;
  } else { view.px = 1; view.pw = w; view.ph = h; }
  view.s = Math.min(view.ph / 180, view.pw / 250);
  view.vw = view.pw / view.s;
  const vh = view.ph / view.s;
  view.left = 160 - view.vw / 2; view.right = view.left + view.vw;
  view.top = 90 - vh / 2; view.bottom = view.top + vh;
  skyCache = null; qcache.clear();
}

// Pixel skin post-process: snap every pixel to the fixed palette.
const PAL = [...new Set(Object.values(PIXEL_COLORS))].map(hx => [parseInt(hx.slice(1, 3), 16), parseInt(hx.slice(3, 5), 16), parseInt(hx.slice(5, 7), 16)]);
const qcache = new Map();
function quantize(ctx, w, h) {
  const img = ctx.getImageData(0, 0, w, h), d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const key = (d[i] << 16) | (d[i + 1] << 8) | d[i + 2];
    let v = qcache.get(key);
    if (v === undefined) {
      let best = 0, bd = Infinity;
      for (let j = 0; j < PAL.length; j++) {
        const c = PAL[j], dr = c[0] - d[i], dg = c[1] - d[i + 1], db = c[2] - d[i + 2];
        const dist = dr * dr * 3 + dg * dg * 4 + db * db * 2;
        if (dist < bd) { bd = dist; best = j; }
      }
      v = (PAL[best][0] << 16) | (PAL[best][1] << 8) | PAL[best][2];
      if (qcache.size > 200000) qcache.clear();
      qcache.set(key, v);
    }
    d[i] = v >> 16; d[i + 1] = (v >> 8) & 255; d[i + 2] = v & 255; d[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
}

function render() {
  const sk = SKINS[skinId], C = sk.c, v = view, t = W.t;
  const ctx = sk.lowRes ? lctx : out;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingEnabled = !sk.lowRes;
  ctx.setTransform(v.s, 0, 0, v.s, -v.left * v.s, -v.top * v.s);
  const drift = sk.parallax ? Math.sin(t * 0.07) * 5 + Math.sin(t * 0.031) * 3 : 0;
  const layer = (depth, fn) => { ctx.save(); ctx.translate(drift * depth, 0); fn(); ctx.restore(); };

  layer(0.1, () => sk.sky(ctx, v, t));
  layer(0.25, () => sk.clouds(ctx, v, t, 0));
  if (sk.parallax) layer(0.6, () => sk.clouds(ctx, v, t, 1));
  layer(0.4, () => { sk.sea(ctx, v, t); drawFarStuff(ctx, C, v, t); });
  layer(1, () => {
    drawIsland(ctx, C, t, sk);
    drawPalm(ctx, C, t);
    if (W.props.forest.state !== 'hidden') { sk.shadow(ctx, W.props.forest.x, GROUND + 0.3, 4); drawForest(ctx, C, t); }
    const g = W.wilson;
    sk.shadow(ctx, g.x + g.pose.dx, GROUND + 0.5, 7 - Math.min(3, g.pose.lift));
    drawWilson(ctx, C);
    for (const key of ['coconut', 'shell']) {
      const p = W.props[key];
      if (p.state !== 'hidden' && p.state !== 'palm') drawCoconut(ctx, C, p.x, p.y, p.rot, p.kind);
    }
    const cb = W.animals.crab; if (cb.visible) drawCrab(ctx, C, cb, t);
    const gl = W.animals.gull; if (gl.visible) drawGull(ctx, C, gl);
    drawParts(ctx, C, sk);
    drawBubbles(ctx, C, t);
  });
  sk.light(ctx, v, t);

  if (sk.lowRes) {
    quantize(lctx, low.width, low.height);
    out.setTransform(1, 0, 0, 1, 0, 0);
    out.imageSmoothingEnabled = false;
    out.drawImage(low, 0, 0, low.width * v.px, low.height * v.px);
  }
}

/* ------------------------------------------------------------- loop */
let last = performance.now(), acc = 0;
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000); last = now; acc += dt;
  const step = 1 / (PREVIEW ? 10 : SKINS[skinId].fps); // the Control Panel preview runs slower
  if (acc >= step) { const d = Math.min(acc, 0.1) * SPEED; acc = 0; let r = d; while (r > 0) { updateWorld(Math.min(r, 0.05)); r -= 0.05; } render(); }
  requestAnimationFrame(frame);
}

/* --------------------------------------------------------------- UI */
const ui = [...document.querySelectorAll('.ui')];
const btnSkin = document.getElementById('btnSkin');
let uiTimer = 0, cardTimer = 0;
function setSkin(id) {
  skinId = id; store.set('skin', id);
  btnSkin.textContent = 'Look: ' + SKINS[id].label;
  document.getElementById('btnRes').style.display = SKINS[id].lowRes ? '' : 'none';
  resize();
}
function showUI() {
  if (SCR) return;
  ui.forEach(el => el.classList.remove('hidden'));
  clearTimeout(uiTimer); uiTimer = setTimeout(() => ui.forEach(el => el.classList.add('hidden')), 3500);
}
function showCard(title) {
  document.getElementById('epTitle').textContent = title;
  const card = document.getElementById('card');
  card.classList.remove('hidden'); clearTimeout(cardTimer);
  cardTimer = setTimeout(() => card.classList.add('hidden'), 4000);
}
const btnRes = document.getElementById('btnRes');
function setRes(rows) {
  PIXEL_ROWS = rows; btnRes.textContent = 'Res: ' + Math.round(rows * 16 / 9) + 'x' + rows;
  btnRes.style.display = SKINS[skinId].lowRes ? '' : 'none';
  resize();
}
btnRes.addEventListener('click', () => setRes(PIXEL_ROWS === 180 ? 360 : 180));
btnSkin.addEventListener('click', () => setSkin(skinId === 'pixel' ? 'fresh' : 'pixel'));
document.getElementById('btnNext').addEventListener('click', () => startEpisode(epIndex + 1));

if (SCR) {
  // Screensaver mode: any real input asks the host to close.
  ui.forEach(el => el.classList.add('hidden'));
  document.body.style.cursor = 'none';
  let origin = null;
  const quit = () => { if (window.chrome && window.chrome.webview) window.chrome.webview.postMessage('exit'); else window.close(); };
  addEventListener('mousemove', e => { if (!origin) { origin = [e.clientX, e.clientY]; return; } if (Math.hypot(e.clientX - origin[0], e.clientY - origin[1]) > 8) quit(); });
  addEventListener('keydown', quit); addEventListener('mousedown', quit);
} else {
  addEventListener('mousemove', showUI);
  addEventListener('keydown', e => {
    if (e.key === 't' || e.key === 'T') setSkin(skinId === 'pixel' ? 'fresh' : 'pixel');
    if (e.key === 'n' || e.key === 'N') startEpisode(epIndex + 1);
    if ((e.key === 'r' || e.key === 'R') && SKINS[skinId].lowRes) setRes(PIXEL_ROWS === 180 ? 360 : 180);
    showUI();
  });
}

addEventListener('resize', resize);
setSkin(skinId);
setRes(PIXEL_ROWS);
startEpisode(0);
updateWilson(0);
showUI();
requestAnimationFrame(frame);

// Exposed for tinkering from the dev console.
window.castaway = { W, EPISODES, SKINS, startEpisode, setSkin };
