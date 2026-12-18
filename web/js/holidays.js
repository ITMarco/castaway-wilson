'use strict';
/* Castaway Wilson - days that follow the real calendar and the real clock.

   Christmas Day (25 December, all day): the island lies under snow, it keeps snowing, the palm is
   decorated, and a wooden sign with snow on top is stuck in the sand: BE BACK AFTER CHRISTMAS.
   No Wilson (and no Forest, and no briefcase: he took them along). Nothing else plays that day.

   New Year's Eve: from NYE_BEFORE seconds to midnight, by the computer's own clock, whatever is on
   is cut short. Wilson sits down against the palm and the stars count down the last minutes; he
   shouts the last ten seconds. At midnight the sky fills with fireworks, every so often bursting into
   HAPPY <the new year>, worked out from the clock. That goes on until NYE_AFTER past midnight, then
   island life carries on. Played from the story picker (or ?ep=) at any other time, it runs a short
   rehearsal: a 30 second countdown and two minutes of fireworks.

   Testing: ?date=2026-12-25 for Christmas Day; ?now=2026-12-31T23:56:30 sets the clock (it runs on
   from there), see realNow in core.js.

   Blocks (for these two episodes): { "do": "christmasAway", "for": [150, 240] } and { "do": "newYear" }.
   W.snow: "fall" 0..1 how hard it snows, "cover" 0..1 snow lying on the sand and the palm. */

const NYE_BEFORE = 180, NYE_AFTER = 15 * 60;   // seconds before and after midnight
const XMAS_SIGN = { dx: -26, w: 40, h: 19, post: 11 };   // the sign: left of the palm, board size, post height

W.snow = { fall: 0, cover: 0 };
W.sign = { state: 'hidden', x: 0 };
W.nye = null;

function resetHolidays() {
  Object.assign(W.snow, { fall: 0, cover: 0 });
  W.sign.state = 'hidden';
  W.stash.hidden = false;
  W.nye = null;
}

/* ------------------------------------------------------- the calendar */
function isChristmasDay() { const d = today(); return d.getMonth() === 11 && d.getDate() === 25; }
// Seconds to midnight on New Year's Eve (negative after it, on New Year's Day), and the year it
// turns into. Null on any other day.
function nyeClock() {
  const d = new Date(realNow()), m = d.getMonth(), day = d.getDate();
  if (m === 11 && day === 31) return { left: (new Date(d.getFullYear() + 1, 0, 1) - d) / 1000, year: d.getFullYear() + 1 };
  if (m === 0 && day === 1) return { left: (new Date(d.getFullYear(), 0, 1) - d) / 1000, year: d.getFullYear() };
  return null;
}
function nyeOn() { const c = nyeClock(); return !!c && c.left <= NYE_BEFORE && c.left > -NYE_AFTER; }
// The episode the calendar insists on right now, if any (story.js plays nothing else meanwhile).
function holidayEpisode() {
  if (nyeOn()) return EPISODES.find(e => e.id === 'new-years-eve');
  if (isChristmasDay()) return EPISODES.find(e => e.id === 'christmas-day');
  return null;
}
// Checked a few times a second from updateWorld: when the calendar's moment comes (three minutes to
// midnight, or Christmas morning), it takes over straight away instead of waiting for a story to end.
let holidayCheck = 0;
function updateHolidays(dt) {
  holidayCheck -= dt;
  if (holidayCheck <= 0) {
    holidayCheck = 0.25;
    const h = holidayEpisode();
    // (not while a story picked from the menu is playing: that is testing)
    const testing = typeof picked !== 'undefined' && picked;
    if (h && current !== h && !testing) playEpisode(h);
  }
  if (W.nye) updateNye(dt);
}

/* --------------------------------------------------- Christmas Day: away */
EXTRA_BLOCKS.christmasAway = (s) => {
  const T = Array.isArray(s.for) ? lerp(s.for[0], s.for[1], Math.random()) : s.for || 180;
  let t = 0, started = false, real = false;
  return { update(dt) {
    if (!started) {
      started = true; real = isChristmasDay();
      const g = W.wilson; g.away = true; g.ride = null; W.bubbles = {};
      W.stash.hidden = true; W.props.forest.state = 'hidden';
      Object.assign(W.props.xmastree, { state: 'rest', lights: 1, baubles: 6, star: 1, tilt: 0, tinsel: 1, on: 1, flicker: 0 });
      Object.assign(W.snow, { fall: 1, cover: 1 });
      Object.assign(W.sign, { state: 'rest', x: PALM_BASE.x + XMAS_SIGN.dx });
    }
    t += dt;
    // on the day itself he stays away until it is over; a rehearsal (story picker) just runs its time
    if (real && !isChristmasDay()) return true;
    return t >= T;
  } };
};

/* -------------------------------------------------- New Year's Eve */
EXTRA_BLOCKS.newYear = () => {
  let started = false;
  return { update() {
    if (!started) {
      started = true;
      const c = nyeOn() ? null : { from: W.t };   // a rehearsal outside the real moment (on island time, so ?speed works)
      W.nye = { rehearsal: c, said: null, midnight: false, next: 0, nextText: 0, cheer: 0, year: 0, left: 0 };
      setAnim(W.wilson, 'sitIdle');
      updateNye(0);
    }
    const n = W.nye;
    if (!n) return true;
    if (n.rehearsal) return n.left <= -120;
    return !nyeOn();
  } };
};
function updateNye(dt) {
  const n = W.nye, g = W.wilson;
  if (n.rehearsal) { n.left = 30 - (W.t - n.rehearsal.from); n.year = new Date(realNow()).getFullYear() + 1; }
  else { const c = nyeClock(); if (!c) return; n.left = c.left; n.year = c.year; }
  if (n.left > 0) {
    // the last ten seconds, out loud
    const s = Math.ceil(n.left);
    if (s <= 10 && n.said !== s) { n.said = s; W.bubbles.wilson = { kind: 'speech', text: s + '!', t: 0, zt: 0 }; }
    if (s > 10 && g.anim !== 'sitIdle' && g.anim !== 'lounge') setAnim(g, 'sitIdle');
    if (s > 10 && s % 40 === 0 && g.anim === 'sitIdle') setAnim(g, 'lounge');
    return;
  }
  if (!n.midnight) {
    // midnight!
    n.midnight = true; n.next = 0; n.nextText = 0; n.cheer = 5;
    W.bubbles.wilson = { kind: 'speech', text: 'HAPPY ' + n.year + '!', t: 0, zt: 0 };
    setAnim(g, 'happy');
    for (let i = 0; i < 8; i++) nyeRocket(false);
  }
  // fireworks: a barrage for the first two minutes, then a steady show; the year every so often
  const since = -n.left, rate = since < 120 ? 4 : 1.8;
  n.next -= dt; n.nextText -= dt;
  if (n.nextText <= 0) { n.nextText = lerp(28, 45, Math.random()); nyeRocket(true); }
  while (n.next <= 0) { n.next += (0.4 + Math.random() * 1.2) / rate; nyeRocket(false); }
  // he sits back and enjoys it, now and then beaming
  n.cheer -= dt;
  if (n.cheer <= 0) {
    if (W.bubbles.wilson && W.bubbles.wilson.kind === 'speech') delete W.bubbles.wilson;
    if (g.anim === 'happy') { setAnim(g, 'lounge'); n.cheer = lerp(14, 26, Math.random()); }
    else { setAnim(g, 'happy'); n.cheer = lerp(3, 5, Math.random()); }
  }
}
// One rocket from far out at sea (just over the horizon), bursting somewhere over the island; with
// text, a big one in the middle of the sky that writes HAPPY <year>.
function nyeRocket(text) {
  const n = W.nye, x = text ? lerp(view.left + view.vw * 0.35, view.left + view.vw * 0.65, Math.random()) : lerp(view.left + 12, view.right - 12, Math.random());
  const col = text ? '#ffd34a' : undefined;
  launchShell({ kind: 'rocket', x, y: HORIZON + 1, vx: text ? 0 : (Math.random() - 0.5) * 10,
    top: view.top + (text ? 26 : 14 + Math.random() * 44), time: text ? 1.7 : 1.1 + Math.random() * 0.6, text: text ? 'HAPPY ' + n.year : undefined, col });
}

/* ------------------------------------------------------------- drawing */
// Falling snow: two layers of flakes, the near ones bigger and quicker, drifting in the wind.
function drawSnowfall(ctx) {
  const f = W.snow.fall; if (!(f > 0.01)) return;
  const v = view, t = W.t, n = Math.round(160 * f), night = W.time === 'night';
  ctx.fillStyle = night ? '#c8d4f0' : '#ffffff';
  for (let i = 0; i < n; i++) {
    const near = i % 3 === 0, sp = near ? 16 : 9, r = near ? 0.55 : 0.32;
    const sx = seeded(i * 7 + 1), sy = seeded(i * 7 + 2), ph = seeded(i * 7 + 3) * TAU;
    const y = v.top + ((sy * (v.vh + 10) + t * sp) % (v.vh + 10)) - 5;
    const x = v.left + (((sx * v.vw + Math.sin(t * 0.9 + ph) * 3 + t * 2.5) % v.vw) + v.vw) % v.vw;
    ctx.globalAlpha = near ? 0.95 : 0.7;
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
// Snow lying on the sand: the island's land mask (island.js) painted white, a little uneven, with
// a soft edge where it meets the surf.
const snowCache = { key: null, c: null };
function drawSnowCover(ctx) {
  // while it snows the sky is a winter one: grey and low by day, hazy by night
  const f = W.snow.fall, v = view;
  if (f > 0.01) {
    const day = W.time !== 'night', g = ctx.createLinearGradient(0, v.top, 0, v.bottom);
    g.addColorStop(0, day ? `rgba(200,208,222,${0.7 * f})` : `rgba(70,80,110,${0.3 * f})`);
    g.addColorStop(clamp((HORIZON - v.top) / v.vh, 0, 1), day ? `rgba(225,230,238,${0.55 * f})` : `rgba(90,100,130,${0.2 * f})`);
    g.addColorStop(1, day ? `rgba(160,172,190,${0.25 * f})` : `rgba(20,24,40,${0.15 * f})`);
    ctx.fillStyle = g; ctx.fillRect(v.left, v.top, v.vw, v.vh);
  }
  const cov = W.snow.cover; if (!(cov > 0.01)) return;
  const m = landMask(); if (!m) return;
  const night = W.time === 'night';
  if (snowCache.key !== m.key) {
    const c = document.createElement('canvas'); c.width = m.w; c.height = m.h;
    const g = c.getContext('2d'), img = g.createImageData(m.w, m.h), d = img.data;
    const top = night ? [196, 208, 236] : [250, 252, 255], low = night ? [150, 164, 205] : [214, 226, 242];
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
      const i = y * m.w + x; if (!m.land[i]) continue;
      // how far in from the edge: thin and patchy at the water, thick inland
      let edge = 0; for (let k = 1; k <= 4; k++) if (!m.land[i - k] || !m.land[i + k] || !m.land[i + k * m.w]) { edge = 5 - k; break; }
      const n = seeded(i), shade = clamp(0.25 + 0.5 * n + (y / m.h) * 0.3, 0, 1);
      const j = i * 4;
      d[j] = lerp(top[0], low[0], shade); d[j + 1] = lerp(top[1], low[1], shade); d[j + 2] = lerp(top[2], low[2], shade);
      d[j + 3] = 255 * (edge ? clamp(1 - edge * 0.22 - n * 0.3, 0, 1) : 0.93 + 0.07 * n);
    }
    g.putImageData(img, 0, 0);
    Object.assign(snowCache, { key: m.key, c });
  }
  ctx.save(); ctx.globalAlpha = cov; ctx.imageSmoothingEnabled = true;
  ctx.drawImage(snowCache.c, m.X0, m.Y0, m.w / LAND_S, m.h / LAND_S);
  ctx.restore();
}
// Snow on the palm: every painted pixel of the fronds with open sky just above it gets a cap of
// snow, so it sits on the tops of the leaves and the coconuts. Drawn in the palm's own frame, right
// after the palm (skins.js), so it sways with it.
const palmSnowCache = new Map();
function drawPalmSnow(ctx, p, k) {
  const cov = W.snow.cover; if (!(cov > 0.01) || !p.img.naturalWidth) return;
  const key = p.img.src.length + ':' + W.time;
  let c = palmSnowCache.get(key);
  if (!c) {
    const w = p.img.naturalWidth, h = p.img.naturalHeight, src = document.createElement('canvas');
    src.width = w; src.height = h; const sg = src.getContext('2d'); sg.drawImage(p.img, 0, 0);
    const a = sg.getImageData(0, 0, w, h).data;
    c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'), img = g.createImageData(w, h), d = img.data;
    const cap = Math.max(4, Math.round(h / 38)), night = W.time === 'night';
    const col = night ? [200, 212, 240] : [252, 253, 255];
    for (let x = 0; x < w; x++) {
      let open = 99;   // rows of sky since the last painted pixel, going down the column
      for (let y = 0; y < h; y++) {
        const i = (y * w + x) * 4, solid = a[i + 3] > 120;
        if (!solid) { open++; continue; }
        // a cap where there was sky just above, but not on the bare trunk (low down, narrow)
        if (open >= 2 && y < h * 0.62) for (let k2 = 0; k2 < cap && y + k2 < h; k2++) {
          const j = ((y + k2) * w + x) * 4; if (a[j + 3] <= 120) break;
          d[j] = col[0]; d[j + 1] = col[1]; d[j + 2] = col[2]; d[j + 3] = 250 - k2 * 15;
        }
        open = 0;
      }
    }
    g.putImageData(img, 0, 0); palmSnowCache.set(key, c);
  }
  ctx.globalAlpha = cov;
  ctx.drawImage(c, (p.x - p.px) / k, (p.y - p.py) / k, p.w / k, p.h / k);
  ctx.globalAlpha = 1;
}
// The wooden sign: two planks nailed to a post, painted by hand, with snow on top.
function drawXmasSign(ctx) {
  const S = W.sign; if (S.state === 'hidden') return;
  const night = W.time === 'night', c = h => night ? mixHex(h, '#040818', 0.3) : h;
  const { w, h, post } = XMAS_SIGN, x = S.x, base = GROUND + 0.5, top = base - post - h;
  ctx.save();
  // shadow, post, planks
  ctx.fillStyle = 'rgba(40,30,30,0.25)'; ctx.beginPath(); ctx.ellipse(x + 1.5, base, 6, 0.9, 0, 0, TAU); ctx.fill();
  ctx.lineWidth = 0.35; ctx.strokeStyle = c('#2a1608');
  ctx.fillStyle = c('#7a4e26'); ctx.fillRect(x - 1.2, top + 2, 2.4, post + h - 2); ctx.strokeRect(x - 1.2, top + 2, 2.4, post + h - 2);
  const plank = (y, ph, tilt) => {
    ctx.save(); ctx.translate(x, y + ph / 2); ctx.rotate(tilt);
    ctx.fillStyle = lin(ctx, 0, -ph / 2, 0, ph / 2, [[0, c('#b98450')], [1, c('#8a5a2e')]]);
    ctx.beginPath(); ctx.rect(-w / 2, -ph / 2, w, ph); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = c('#6a4220'); ctx.lineWidth = 0.15;   // wood grain
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-w / 2 + 1, -ph / 4 + i * ph / 4); ctx.bezierCurveTo(-w / 6, -ph / 4 + i * ph / 4 + 0.4, w / 6, -ph / 4 + i * ph / 4 - 0.4, w / 2 - 1, -ph / 4 + i * ph / 4); ctx.stroke(); }
    ctx.fillStyle = c('#2a2a2a'); for (const nx of [-w / 2 + 1.4, w / 2 - 1.4]) { ctx.beginPath(); ctx.arc(nx, 0, 0.3, 0, TAU); ctx.fill(); }
    ctx.restore(); ctx.strokeStyle = c('#2a1608'); ctx.lineWidth = 0.35;
  };
  plank(top, h * 0.5, -0.02); plank(top + h * 0.5, h * 0.5, 0.015);
  // hand-painted words
  ctx.fillStyle = night ? '#e0503a' : '#8a1410'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = 'bold 4px "Comic Sans MS", "Trebuchet MS", sans-serif';
  ctx.save(); ctx.translate(x, top + h * 0.27); ctx.rotate(-0.02); ctx.fillText('BE BACK AFTER', 0, 0); ctx.restore();
  ctx.font = 'bold 5px "Comic Sans MS", "Trebuchet MS", sans-serif';
  ctx.save(); ctx.translate(x, top + h * 0.76); ctx.rotate(0.015); ctx.fillText('CHRISTMAS', 0, 0); ctx.restore();
  // snow on top of the sign and in a heap round the post
  const snow = night ? '#c8d4f0' : '#fbfdff', shade = night ? '#9aaad0' : '#d6e2f2';
  ctx.fillStyle = snow; ctx.strokeStyle = shade; ctx.lineWidth = 0.25;
  ctx.beginPath(); ctx.moveTo(x - w / 2 - 0.8, top + 0.6);
  for (let i = 0; i <= 8; i++) { const u = i / 8; ctx.lineTo(x - w / 2 - 0.8 + u * (w + 1.6), top - 1.2 - 1.1 * Math.sin(u * Math.PI) - 0.5 * seeded(i + 40)); }
  ctx.lineTo(x + w / 2 + 0.8, top + 0.6);
  // a couple of drips over the front edge
  ctx.quadraticCurveTo(x + w / 2 - 2, top + 1.4, x + w / 2 - 3.5, top + 0.5);
  ctx.quadraticCurveTo(x - w / 4, top + 1.6, x - w / 4 - 2, top + 0.5);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x, base - 0.3, 4.5, 1.4, 0, Math.PI, TAU); ctx.fill();
  ctx.restore();
}
// The countdown: the last minutes written in the stars (m:ss), the last ten seconds big.
function drawNyeCountdown(ctx) {
  const n = W.nye; if (!n || !(n.left > 0)) return;
  const s = Math.ceil(n.left), big = s <= 10, text = big ? String(s) : Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  const x = view.left + view.vw / 2, y = view.top + view.vh * 0.2, pulse = 1 - (n.left % 1);
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `bold ${big ? 22 + 4 * pulse : 14}px "Trebuchet MS", Arial, sans-serif`;
  ctx.shadowColor = '#ffd34a'; ctx.shadowBlur = big ? 6 : 3;
  ctx.globalAlpha = big ? 0.55 + 0.45 * pulse : 0.85;
  ctx.fillStyle = '#fff6d0'; ctx.fillText(text, x, y);
  ctx.restore();
}
