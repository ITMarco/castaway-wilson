'use strict';
/* Castaway Wilson - main: rendering, loop, UI, screensaver input */
/* ------------------------------------------------------------- render */
const cv = document.getElementById('c'), out = cv.getContext('2d');
const low = document.createElement('canvas'), lctx = low.getContext('2d', { willReadFrequently: true });
let skinId = pick('skin', ['pixel', 'fresh'], 'pixel');

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(1, Math.round(innerWidth * dpr)), h = Math.max(1, Math.round(innerHeight * dpr));
  cv.width = w; cv.height = h;
  if (SKINS[skinId].lowRes) {
    const px = Math.max(1, Math.floor(h / PIXEL_ROWS));
    low.width = Math.ceil(w / px); low.height = Math.ceil(h / px);
    view.px = px; view.pw = low.width; view.ph = low.height;
  } else { view.px = 1; view.pw = w; view.ph = h; }
  layoutView();
}
// Fits VIEW_H world units on screen and slides the view sideways so it stays on the art,
// which puts the island right of centre the way Marco painted it.
function layoutView() {
  view.s = Math.min(view.ph / VIEW_H, view.pw / VIEW_MIN_W);
  view.vw = view.pw / view.s; view.vh = view.ph / view.s;
  view.top = VIEW_MID - view.vh / 2; view.bottom = view.top + view.vh;
  const a = art();
  let cx = ISLAND.x;
  if (a && a.k) {
    const left = ISLAND.x - a.island.cx / a.k, right = left + a.size[0] / a.k;
    // When the view is wider than the painting, the extra width goes to the left (open sea and sky
    // mirrored); the right edge of the painting is too close to the island to mirror.
    cx = view.vw >= right - left ? right - view.vw / 2 : clamp(ISLAND.x, left + view.vw / 2, right - view.vw / 2);
  }
  view.left = cx - view.vw / 2; view.right = view.left + view.vw;
}

/* Pixel skin post-process: snap every pixel to the scene's palette (Marco's art reduced to 40 colours)
   plus the character colours. The backdrop pass is ordered-dithered, the characters are not. */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - 0.47) * 22);
const luts = {};
function lut() {
  const gal = galleonPaletteOn(), key = W.time + (gal ? '-galleon' : '');   // the ghost galleon brings its greens
  if (luts[key]) return luts[key];
  const dim = h => W.time === 'night' ? '#' + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * CHAR_NIGHT).toString(16).padStart(2, '0')).join('') : h;
  const hex = [...new Set([...(art().palette || []), ...((CHAR && CHAR.palette) || []).map(dim), ...Object.values(COLORS[W.time]).filter(c => c[0] === '#'), ...(gal ? GAL_PALETTE : [])])];
  const pal = hex.map(h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
  const L = new Uint32Array(32768);
  for (let i = 0; i < 32768; i++) {
    const r = ((i >> 10) << 3) + 4, g = (((i >> 5) & 31) << 3) + 4, b = ((i & 31) << 3) + 4;
    let best = 0, bd = Infinity;
    for (let j = 0; j < pal.length; j++) {
      const c = pal[j], dr = c[0] - r, dg = c[1] - g, db = c[2] - b;
      const d = dr * dr * 3 + dg * dg * 4 + db * db * 2;
      if (d < bd) { bd = d; best = j; }
    }
    L[i] = (pal[best][0] << 16) | (pal[best][1] << 8) | pal[best][2];
  }
  return (luts[key] = L);
}
function quantize(ctx, w, h, dither) {
  const img = ctx.getImageData(0, 0, w, h), d = img.data, L = lut();
  for (let y = 0, i = 0; y < h; y++) {
    const row = (y & 3) << 2;
    for (let x = 0; x < w; x++, i += 4) {
      const o = dither ? BAYER[row | (x & 3)] : 0;
      const r = clamp(d[i] + o, 0, 255) >> 3, g = clamp(d[i + 1] + o, 0, 255) >> 3, b = clamp(d[i + 2] + o, 0, 255) >> 3;
      const v = L[(r << 10) | (g << 5) | b];
      d[i] = v >> 16; d[i + 1] = (v >> 8) & 255; d[i + 2] = v & 255; d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
}

function shadow(ctx, C, sk, x, y, w) {
  if (sk.lowRes) { ctx.globalAlpha = 0.35; ell(ctx, x, y, w, w * 0.22, '#6e4a22'); ctx.globalAlpha = 1; return; }
  const g = ctx.createRadialGradient(x, y, 0, x, y, w);
  g.addColorStop(0, W.time === 'night' ? 'rgba(10,14,40,0.45)' : 'rgba(110,70,30,0.38)'); g.addColorStop(1, 'rgba(110,70,30,0)');
  ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.25); ctx.translate(-x, -y);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, w, 0, TAU); ctx.fill(); ctx.restore();
}

function render() {
  const sk = SKINS[skinId], C = COLORS[W.time], v = view, t = W.t;
  const ctx = sk.lowRes ? lctx : out;
  INK_W = sk.ink(v); INK_COL = C.ink;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, v.pw, v.ph);
  ctx.setTransform(v.s, 0, 0, v.s, -v.left * v.s, -v.top * v.s);
  // Backdrop: Marco's scene, a ship, glints on the water and the swaying palm.
  const at = sk.lowRes ? Math.floor(t * 4) / 4 : t;  // the pixel look animates in steps
  drawBackdrop(ctx, v);
  drawPalmHole(ctx);
  drawFlood(ctx, at);
  drawLowTide(ctx, at);
  drawSnowCover(ctx);   // snow lying on the sand (holidays.js)
  drawShip(ctx, C); drawShip(ctx, C, W.ship2);
  drawGalleon(ctx, C);   // the pirate galleon (galleon.js)
  drawMermaidsWorld(ctx);
  drawVisitors(ctx, C);
  drawGlints(ctx, C, at, sk);
  drawChange(ctx);
  drawPalm(ctx, C);
  if (sk.lowRes) { quantize(lctx, low.width, low.height, true); ctx.setTransform(v.s, 0, 0, v.s, -v.left * v.s, -v.top * v.s); }
  drawXmasTree(ctx, C);   // the palm's Christmas decorations, if it has any
  drawHalloweenPalm(ctx, C);   // cobwebs and spiders in the palm (halloween.js)
  drawKingsdayPalm(ctx, C);   // the Dutch flag on its pole (kingsday.js)
  drawWildlifeMid(ctx, C);   // a beehive in the palm, a turtle's nest (wildlife.js)
  // Cast and props: cartoon sprites with outlines.
  drawHole(ctx, C);
  drawSeasonsGround(ctx, C);   // a heart in the sand, Easter eggs, the Sinterklaas shoe (seasons.js)
  drawStash(ctx, C);   // his briefcase by the palm
  drawSprout(ctx, C);
  drawFire(ctx, C);
  drawRaft(ctx, C);
  drawXmasBox(ctx, C);
  drawXmasSign(ctx);   // BE BACK AFTER CHRISTMAS (holidays.js)
  drawAnvil(ctx, C);
  drawHalloweenProps(ctx, C);   // the coconut lantern, the candy jar
  drawKingsdayProps(ctx, C);   // the beer crate, a bottle
  const fo = W.props.forest;
  if (fo.state !== 'hidden' && drawNow(fo)) {
    if (fo.water) {
      // bobbing in the sea: only the top half shows, in a ring of foam
      ctx.save(); ctx.beginPath(); ctx.rect(v.left, v.top, v.vw, fo.y + 0.8 - v.top); ctx.clip(); drawForest(ctx, C); ctx.restore();
      ctx.globalAlpha = 0.75; ell(ctx, fo.x, fo.y + 0.9, 6, 1.1, C.foam); ctx.globalAlpha = 1;
    } else {
      if (fo.y > GROUND - 12) shadow(ctx, C, sk, fo.x, GROUND + 0.3, 6 * clamp(1 - (GROUND - 5.1 - fo.y) / 12, 0.3, 1));
      drawForest(ctx, C);
    }
  }
  drawSeasons2Props(ctx, C);   // a pancake on its stone, a paper lantern, a tie (seasons2.js)
  drawSeasonsProps(ctx, C);   // a valentine card, a coconut cup, Forest's hat
  drawSpit(ctx, C);
  const hog = W.animals.hog; if (hog.visible) drawHog(ctx, C, hog);
  const sk2 = W.animals.shark; if (sk2.visible && !sk2.front) drawShark(ctx, C, sk2);
  drawCrate(ctx, C);
  drawTrap(ctx, C);   // the crate trap (adventures.js)
  drawPresent(ctx, C);
  drawPalace(ctx, C);   // the goldfish's luxury porthole (goldfish2.js)
  drawSack(ctx, C, false);
  const g = W.wilson, wet = wilsonWet();
  if (!wet && !g.away) shadow(ctx, C, sk, g.x + g.pose.dx * WILSON_SCALE, GROUND + 0.5 - (g.climb || 0), 11 - Math.min(4, g.pose.lift * 1.5));
  // in the sea only the part of him above the water shows, in a ring of foam
  // (standing on the grand raft he is clear of the water, and as far off, and as small, as it is)
  if (wet) { ctx.save(); ctx.beginPath(); ctx.rect(v.left, v.top, v.vw, (g.ride === 'ark' ? v.bottom : SEA_Y) - v.top); ctx.clip(); }
  drawNearMermaid(ctx);   // a mermaid close in to the shore (goldfish.js)
  drawPoseidonWorld(ctx, 'body');
  drawLifeboat(ctx, C, 'back'); drawDinghy(ctx, C, 'back');   // the far side of a life raft he sits in
  const sz = g.size || 1;
  if (sz !== 1) { ctx.save(); ctx.translate(g.x, g.y); ctx.scale(sz, sz); ctx.translate(-g.x, -g.y); }
  drawWilson(ctx, C);
  drawSwell(ctx);   // a bee sting on his behind (wildlife.js)
  if (sz !== 1) ctx.restore();
  drawArkFront(ctx, C);
  drawRaftCloud(ctx, C);
  drawPalaceCloud(ctx, C);
  drawFishbowl(ctx, C);
  drawGoldfishFree(ctx, C);
  drawFishTalesProps(ctx, C);
  drawAdventureProps(ctx, C);   // bottle, palm leaf, stolen hat (adventures.js)
  drawCocoDinner(ctx, C);   // half a coconut, for dinner (goldfish2.js)
  drawPoseidonWorld(ctx, 'arm');
  drawCutlery(ctx, C);
  drawSack(ctx, C, true);
  if (wet) { ctx.restore(); if (!g.ride && g.under < 0.9) { ctx.globalAlpha = 0.75; ell(ctx, g.x, SEA_Y, 8, 1.2, C.foam); ctx.globalAlpha = 1; } }
  drawSapling(ctx, C);
  if (W.animals.ranger.visible && !W.animals.ranger.boat) drawRanger(ctx, C, W.animals.ranger);
  drawLifeboat(ctx, C);
  drawDinghy(ctx, C);
  drawWilsonGearFront(ctx);   // his paddle, outside the boat's hull
  const rg = W.animals.ranger; if (rg.visible && rg.boat) drawRanger(ctx, C, rg);
  drawRangerBoat(ctx, C);
  drawSleigh(ctx, C);   // after Wilson, so he sits in it
  drawHalloweenFront(ctx, C);   // trick-or-treaters, a spider, bats
  drawSeasons2Front(ctx, C);   // a pancake in the air or on his head
  drawSeasonsFront(ctx, C);   // a chick, confetti
  if (sk2.visible && sk2.front) drawShark(ctx, C, sk2);   // round the front of the boat, or leaping at it
  drawSandwich(ctx, C);
  drawFloatingHat(ctx, C);
  drawBird(ctx, C);
  drawButton(ctx, C);
  drawStick(ctx, C);
  drawRod(ctx, C);
  drawCig(ctx, C);
  drawPhone(ctx, C);
  drawSmallProps(ctx, C);
  for (const key of ['coconut', 'shell']) {
    const p = W.props[key];
    if (p.state !== 'hidden' && p.state !== 'palm' && drawNow(p)) drawCoconut(ctx, C, p.x, p.y, p.rot, p.kind);
  }
  const cb = W.animals.crab; if (cb.visible) drawCrab(ctx, C, cb, t);
  const dp = W.animals.dolphin; if (dp.visible) drawDolphin(ctx, C, dp);
  const gl = W.animals.gull; if (gl.visible) drawGull(ctx, C, gl);
  drawAdventureAnimals(ctx, C);
  const pl = W.animals.plane; if (pl.visible) drawPlane(ctx, C, pl);
  drawWildlifeFront(ctx, C); drawVisitorsFront(ctx, C);   // bees, butterflies, fireflies (wildlife.js)
  drawParts(ctx, C, sk);
  drawSnowfall(ctx);
  if (QA_MASK) drawLandOverlay(ctx);   // ?qa=mask
  drawWeatherTint(ctx);
  drawGalleonGlow(ctx);   // the cursed galleon's green glow, fog and gloom (galleon.js)
  drawFlung(ctx);
  drawBinoView(ctx);
  drawSky(ctx, C);
  drawNyeCountdown(ctx);
  drawBubbles(ctx, C, t, sk);
  drawClaus(ctx, C);   // after the bubbles: he steps out of a dream cloud
  drawBowlCam(ctx);    // the view from inside the goldfish bowl (goldfish.js)
  drawAdventuresFront(ctx, C);   // lightning, the letter in the bottle (adventures.js)
  sk.light(ctx, v, t);
  drawPhoneZoom(ctx, C);
  if (W.fade > 0) { ctx.fillStyle = `rgba(0,0,0,${ease(W.fade)})`; ctx.fillRect(v.left, v.top, v.vw, v.vh); }

  if (sk.lowRes) {
    quantize(lctx, low.width, low.height, false);
    out.setTransform(1, 0, 0, 1, 0, 0);
    out.imageSmoothingEnabled = false;
    out.drawImage(low, 0, 0, low.width * v.px, low.height * v.px);
  }
  drawLens(out);   // rain on the glass in a downpour (lens.js)
}

/* ------------------------------------------------------------- loop */
let last = performance.now(), acc = 0;
// Frames per second and the time a frame takes to draw, shown with the island state (I).
const FPS = { n: 0, t: 0, fps: 0, ms: 0, msAcc: 0, frames: 0,
  track(dt) { this.t += dt; this.n++; if (this.t >= 1) { this.fps = this.n / this.t; this.ms = this.frames ? this.msAcc / this.frames : 0; this.t = 0; this.n = 0; this.msAcc = 0; this.frames = 0; } },
  draw(ms) { this.msAcc += ms; this.frames++; }
};
function frame(now) {
  // The story runs on real time, however slowly frames are drawn: a slow frame is caught up in
  // steps of at most 0.05 s (only a stall of over half a second, such as a hidden window, is skipped).
  const dt = Math.min(0.5, (now - last) / 1000); last = now; acc += dt; FPS.track(dt);
  const step = 1 / (PREVIEW ? 10 : SKINS[skinId].fps); // the Control Panel preview runs slower
  if (acc >= step) { const d = acc * SPEED; acc = 0; let r = d; while (r > 0) { updateWorld(Math.min(r, 0.05)); r -= 0.05; } const t0 = performance.now(); render(); FPS.draw(performance.now() - t0); }
  requestAnimationFrame(frame);
}

/* --------------------------------------------------------------- UI */
const ui = [...document.querySelectorAll('.ui')];
const btnSkin = document.getElementById('btnSkin'), btnRes = document.getElementById('btnRes');
const btnTime = document.getElementById('btnTime');
const cap = s => s[0].toUpperCase() + s.slice(1);
let uiTimer = 0, cardTimer = 0;
function setSkin(id) {
  skinId = id; store.set('skin', id);
  btnSkin.textContent = 'Look: ' + SKINS[id].label;
  btnRes.style.display = SKINS[id].lowRes ? '' : 'none';
  resize();
}
function setRes(rows) {
  PIXEL_ROWS = rows; btnRes.textContent = 'Res: ' + Math.round(rows * 16 / 9) + 'x' + rows;
  btnRes.style.display = SKINS[skinId].lowRes ? '' : 'none';
  resize();
}
function setTime(mode) {
  timeMode = mode; store.set('time', mode); btnTime.textContent = 'Time: ' + cap(mode);
  applyTime(); layoutView();
}
// I key: what the island remembers, and which episodes may play now (and why not).
const info = document.getElementById('info');
function drawInfo() {
  if (info.classList.contains('off')) return;
  const v = W.state, mode = SAVES ? 'saved' : PREVIEW ? 'preview, not saved' : 'test mode, not saved';
  const rows = Object.keys(v).map(k => `${k}: <b>${v[k]}</b>`).join('<br>');
  const eps = EPISODES.map(ep => { const w = whyNot(ep); return `${ep === current ? '&#9654; ' : ''}${ep.kind === 'everyday' ? '&middot; ' : ''}${ep.id} <i>${w || 'may play'}</i> (${story.played[ep.id] || 0}x)`; }).join('<br>');
  const f = facts(), world = Object.keys(f).map(k => `${k}: <b>${f[k]}</b>`).join(' · ');
  info.innerHTML = `<b>Speed</b> ${FPS.fps.toFixed(0)} fps, a frame takes ${FPS.ms.toFixed(1)} ms to draw (${SKINS[skinId].label} look)<br><br><b>World</b><br>${world}<br>next: ${smallLeft > 0 ? 'a little story (' + smallLeft + ' to go)' : 'a big story'} in ${Math.ceil(quietLeft())} s of island life<br><br>` +
    `<b>Island state</b> (${mode}, ${story.episodes} episodes)<br>${rows}<br><br><b>Episodes</b><br>${eps}`;
}
function toggleInfo() { info.classList.toggle('off'); drawInfo(); }
setInterval(drawInfo, 500);
const next = (list, cur) => list[(list.indexOf(cur) + 1) % list.length];
function showUI() {
  if (SCR) return;
  ui.forEach(el => el.classList.remove('hidden'));
  clearTimeout(uiTimer); uiTimer = setTimeout(() => ui.forEach(el => el.classList.add('hidden')), 3500);
}
function showCard(ep) {
  document.getElementById('epTitle').textContent = ep.title;
  document.getElementById('epSub').textContent = ep.saga ? (ep.sagaTitle || ep.saga) + ', part ' + ep.part : 'Castaway Wilson';
  const card = document.getElementById('card');
  card.classList.remove('hidden'); clearTimeout(cardTimer);
  cardTimer = setTimeout(() => card.classList.add('hidden'), 4000);
}
btnRes.addEventListener('click', () => setRes(PIXEL_ROWS === 180 ? 360 : 180));
btnSkin.addEventListener('click', () => setSkin(skinId === 'pixel' ? 'fresh' : 'pixel'));
btnTime.addEventListener('click', () => setTime(next(TIME_OPTIONS, timeMode)));
document.getElementById('btnNext').addEventListener('click', () => nextEpisode());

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
    const k = e.key.toLowerCase();
    if (k === 't') setSkin(skinId === 'pixel' ? 'fresh' : 'pixel');
    if (k === 'n') nextEpisode();
    if (k === 'i') toggleInfo();
    if (k === 'r' && SKINS[skinId].lowRes) setRes(PIXEL_ROWS === 180 ? 360 : 180);
    if (k === 'd') setTime(next(TIME_OPTIONS, timeMode));
    showUI();
  });
}

addEventListener('resize', resize);
setSkin(skinId);
setRes(PIXEL_ROWS);
setTime(timeMode);
const firstEp = findEpisode(params.get('ep'));
if (firstEp) playEpisode(firstEp); else nextEpisode();
updateWilson(0);
// Dev aid: ?skip=12 starts 12 seconds into the episode.
for (let r = clamp(Number(params.get('skip')) || 0, 0, 600); r > 0; r -= 0.05) updateWorld(Math.min(r, 0.05));
// Dev aid: ?poses=1 shows every pose side by side instead of an episode (js/poses.js).
if (params.get('poses')) startPoseSheet(params.get('poses'));
// Dev aid: ?qa=1 the pose sheet with props in hand and the hands marked, ?qa=lint the episode lint (js/qa.js).
else if (params.get('qa') && startQA(params.get('qa'))) { /* the QA page runs itself */ }
else { showUI(); requestAnimationFrame(frame); }

// Exposed for tinkering from the dev console.
window.castaway = {
  W, ART, EPISODES, SKINS, setSkin, setTime, story,
  play: id => playEpisode(findEpisode(id)),  // castaway.play('x-marks-the-spot')
  next: nextEpisode,
  set: setState                               // castaway.set({ crabs: 'hostile' }), kept if the episode finishes
};
