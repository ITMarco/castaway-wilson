'use strict';
/* Castaway Wilson - the smartphone that washes ashore.
   The phone is a prop (W.props.phone). "screen" says what it shows, and a zoom balloon ("zoom",
   0..1) blows the screen up beside it so the story can be followed:
     boot, nosignal, search, wifi, sos, update, restart, battery0, dead, video.
   "progress" (0..1) drives the screens that move on: letters typed on sos, updates on update. */

const PHONE_UPDATES = 247;

// Where the phone is: in Wilson's hand, in a dolphin's mouth, or wherever it lies.
function phonePos() {
  const p = W.props.phone;
  if (p.state === 'held') { const h = W.wilson.rig.armR.e; return { x: h.x, y: h.y - 1.2 }; }
  return { x: p.x, y: p.y };
}
// Carried by a dolphin, it is held up in front of its face (see the props loop in world.js).
function phoneOnDolphin(p, a) { p.x = a.x + a.dir * 9.6 * PROP_SCALE; p.y = a.y - 2.6 * PROP_SCALE; }

function screenLit(s) { return s && s !== 'dead'; }
// The phone itself: a small dark slab with a lit screen (it glows at night).
function drawPhone(ctx, C) {
  const p = W.props.phone;
  if (p.state === 'hidden' || !drawNow(p)) return;
  const at = phonePos(), w = 1.5 * WILSON_SCALE, h = 2.7 * WILSON_SCALE, lit = screenLit(p.screen);
  ctx.save();
  if (p.water) { ctx.beginPath(); ctx.rect(view.left, view.top, view.vw, SEA_Y + 0.3 - view.top); ctx.clip(); }
  ctx.translate(at.x, at.y);
  if (p.state !== 'held' && !W.animals[p.state]) ctx.rotate(p.state === 'rest' ? Math.PI / 2 : p.rot || 0);
  if (lit && !INK) { ctx.globalAlpha = W.time === 'night' ? 0.45 : 0.2; ell(ctx, 0, 0, w * 1.6, h * 1.1, '#9fd8ff'); ctx.globalAlpha = 1; }
  ctx.fillStyle = '#1b1e24'; ctx.strokeStyle = '#05070a'; ctx.lineWidth = 0.3;
  rrect(ctx, -w / 2, -h / 2, w, h, 0.45); ctx.fill(); ctx.stroke();
  ctx.fillStyle = lit ? (p.screen === 'battery0' || p.screen === 'restart' ? '#14161c' : '#7cc4f2') : '#0a0c10';
  rrect(ctx, -w / 2 + 0.25, -h / 2 + 0.35, w - 0.5, h - 0.7, 0.2); ctx.fill();
  if (lit && !INK) { ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-w / 2 + 0.35, -h / 2 + 0.45, 0.3, h - 0.9); }
  ctx.restore();
}
function rrect(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
}

/* --------------------------------------------------------- the zoom balloon */
// A big rounded screen beside the phone, joined to it by a cone, like a magnifier in a comic.
const ZOOM_W = 30, ZOOM_H = 44;
function drawPhoneZoom(ctx, C) {
  const p = W.props.phone, k = ease(clamp(p.zoom || 0, 0, 1));
  if (p.state === 'hidden' || k < 0.02 || INK) return;
  if (p.screen !== p.shown) { p.shown = p.screen; p.since = W.t; }
  const at = phonePos(), side = at.x < (view.left + view.right) / 2 ? 1 : -1;
  const w = ZOOM_W * k, h = ZOOM_H * k;
  const cx = clamp(at.x + side * (w / 2 + 14), view.left + w / 2 + 3, view.right - w / 2 - 3);
  const cy = clamp(at.y - h / 2 - 6, view.top + h / 2 + 3, view.bottom - h / 2 - 3);
  // the cone from the phone to the balloon
  ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.strokeStyle = 'rgba(20,24,30,0.55)'; ctx.lineWidth = 0.4;
  const ex = cx - side * w / 2;
  ctx.beginPath(); ctx.moveTo(at.x, at.y); ctx.lineTo(ex, cy - h * 0.32); ctx.lineTo(ex, cy + h * 0.32); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(ex, cy - h * 0.32); ctx.lineTo(at.x, at.y); ctx.lineTo(ex, cy + h * 0.32); ctx.stroke();
  ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
  // the phone, big: a black body with a screen inside
  ctx.fillStyle = '#16181d'; rrect(ctx, -ZOOM_W / 2, -ZOOM_H / 2, ZOOM_W, ZOOM_H, 4); ctx.fill();
  ctx.strokeStyle = '#05070a'; ctx.lineWidth = 0.8; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 0.4; rrect(ctx, -ZOOM_W / 2 + 0.6, -ZOOM_H / 2 + 0.6, ZOOM_W - 1.2, ZOOM_H - 1.2, 3.5); ctx.stroke();
  const sw = ZOOM_W - 3, sh = ZOOM_H - 6;
  ctx.save(); rrect(ctx, -sw / 2, -sh / 2, sw, sh, 2); ctx.clip();
  drawScreen(ctx, p, sw, sh, W.t - (p.since || 0));
  ctx.restore();
  ctx.fillStyle = '#05070a'; rrect(ctx, -4, -ZOOM_H / 2 + 1.2, 8, 1.4, 0.7); ctx.fill();   // the notch
  ctx.restore();
}

const PH_FONT = 'Arial, Helvetica, sans-serif';
function phText(ctx, s, x, y, size, col, bold = true, align = 'center') {
  ctx.fillStyle = col; ctx.font = `${bold ? 'bold ' : ''}${size}px ${PH_FONT}`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y);
}
// The battery: an outline with a sliver of charge, and its percentage.
function phBattery(ctx, x, y, s, pct, blink) {
  const red = pct <= 5, col = red ? '#ff3b30' : '#ffffff';
  ctx.strokeStyle = col; ctx.lineWidth = 0.35 * s; rrect(ctx, x, y - 1.1 * s, 4.4 * s, 2.2 * s, 0.5 * s); ctx.stroke();
  ctx.fillStyle = col; ctx.fillRect(x + 4.5 * s, y - 0.5 * s, 0.5 * s, 1 * s);
  if (pct > 0) ctx.fillRect(x + 0.4 * s, y - 0.7 * s, Math.max(0.35, 3.6 * pct / 100) * s, 1.4 * s);
  if (!blink || Math.sin(W.t * 7) > 0) phText(ctx, pct + '%', x - 0.6 * s, y + 0.05 * s, 2 * s, col, true, 'right');
}
function phBars(ctx, x, y, n, s = 1) {
  for (let i = 0; i < 4; i++) { ctx.fillStyle = i < n ? '#ffffff' : 'rgba(255,255,255,0.3)'; ctx.fillRect(x + i * 1 * s, y - (0.6 + i * 0.5) * s, 0.7 * s, (0.6 + i * 0.5) * s); }
}
function phWifi(ctx, x, y, r, col) {
  ctx.strokeStyle = col; ctx.lineWidth = r * 0.16; ctx.lineCap = 'round';
  for (let i = 1; i <= 3; i++) { ctx.beginPath(); ctx.arc(x, y, r * i / 3, -Math.PI * 0.75, -Math.PI * 0.25); ctx.stroke(); }
  ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r * 0.1, 0, TAU); ctx.fill();
}
// The status bar along the top: signal (or "No Service"), the clock, the battery.
function phStatus(ctx, sw, sh, o) {
  const y = -sh / 2 + 2.6;
  if (o.wifi) phWifi(ctx, -sw / 2 + 3, y + 0.9, 1.8, '#ffffff');
  else if (o.bars != null) phBars(ctx, -sw / 2 + 1.6, y + 1, o.bars, 0.9);
  else phText(ctx, 'No Service', -sw / 2 + 1.4, y, 1.8, '#ffffff', true, 'left');
  phBattery(ctx, sw / 2 - 6.4, y, 0.75, o.battery ?? 1, o.blink);
}
function phWallpaper(ctx, sw, sh) {
  const g = ctx.createLinearGradient(0, -sh / 2, 0, sh / 2);
  g.addColorStop(0, '#2b6cb8'); g.addColorStop(0.6, '#5aa7d8'); g.addColorStop(1, '#f0c27a');
  ctx.fillStyle = g; ctx.fillRect(-sw / 2, -sh / 2, sw, sh);
  // a palm island on the wallpaper, of course
  ctx.fillStyle = 'rgba(255,230,170,0.9)'; ctx.beginPath(); ctx.ellipse(4, sh / 2 - 3, 7, 1.8, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#5a3d22'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(5, sh / 2 - 3.5); ctx.quadraticCurveTo(5.8, sh / 2 - 8, 4.6, sh / 2 - 11); ctx.stroke();
  ctx.fillStyle = '#2e7d3a'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(4.6 + Math.cos(i * 1.6) * 2, sh / 2 - 11 + Math.sin(i * 1.6) * 0.6, 2.4, 0.7, i * 0.8, 0, TAU); ctx.fill(); }
}
function drawScreen(ctx, p, sw, sh, t) {
  const s = p.screen, pr = clamp(p.progress || 0, 0, 1);
  const dark = () => { ctx.fillStyle = '#000000'; ctx.fillRect(-sw / 2, -sh / 2, sw, sh); };
  const panel = (y, hh) => { ctx.fillStyle = 'rgba(255,255,255,0.9)'; rrect(ctx, -sw / 2 + 2, y - hh / 2, sw - 4, hh, 1.6); ctx.fill(); };
  if (!s || s === 'dead') { dark(); ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(-sw / 2, -sh / 2, sw * 0.3, sh); return; }
  if (s === 'boot') {
    dark(); const a = clamp(t / 0.8, 0, 1);
    ctx.globalAlpha = a; phText(ctx, 'hello', 0, -1, 6, '#ffffff', false); ctx.globalAlpha = 1;
    return;
  }
  if (s === 'restart') {
    dark();
    for (let i = 0; i < 8; i++) { ctx.globalAlpha = ((i - t * 10) % 8 + 8) % 8 / 8; line(ctx, Math.cos(i / 8 * TAU) * 1.4, Math.sin(i / 8 * TAU) * 1.4, Math.cos(i / 8 * TAU) * 2.8, Math.sin(i / 8 * TAU) * 2.8, 0.7, '#ffffff'); }
    ctx.globalAlpha = 1; phText(ctx, 'Restarting...', 0, 6, 2.4, '#cccccc', false);
    return;
  }
  if (s === 'battery0') {
    dark();
    ctx.save(); ctx.translate(-1, -2); phBattery(ctx, 0, 0, 2.5, 0, true); ctx.restore();
    phText(ctx, 'Battery empty', 0, 6, 2.4, '#ff6b60');
    return;
  }
  if (s === 'video') {
    // the dolphin's video: a volleyball doing tricks on a beach, with a play bar
    ctx.fillStyle = '#000'; ctx.fillRect(-sw / 2, -sh / 2, sw, sh);
    const vy = -4, vh = 16;
    const g = ctx.createLinearGradient(0, vy - vh / 2, 0, vy + vh / 2); g.addColorStop(0, '#62b6f0'); g.addColorStop(0.65, '#2d7fc4'); g.addColorStop(0.66, '#f2d48a'); g.addColorStop(1, '#e2b968');
    ctx.fillStyle = g; ctx.fillRect(-sw / 2, vy - vh / 2, sw, vh);
    const bx = Math.sin(t * 1.3) * 7, by = vy + 4 - Math.abs(Math.sin(t * 4)) * 8;
    ell(ctx, bx, vy + 5.5, 2, 0.5, 'rgba(0,0,0,0.25)'); ell(ctx, bx, by, 2, 2, '#f6f2e8');
    ctx.strokeStyle = '#c8402a'; ctx.lineWidth = 0.35; ctx.beginPath(); ctx.arc(bx, by, 2, -0.5 + t * 3, 1.5 + t * 3); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(-sw / 2 + 2, vy + vh / 2 + 2, sw - 4, 0.6);
    ctx.fillStyle = '#ff3b30'; ctx.fillRect(-sw / 2 + 2, vy + vh / 2 + 2, (sw - 4) * ((t * 0.05) % 1), 0.6);
    ell(ctx, -sw / 2 + 2 + (sw - 4) * ((t * 0.05) % 1), vy + vh / 2 + 2.3, 0.7, 0.7, '#ff3b30');
    phText(ctx, 'ball does a flip', -sw / 2 + 2, vy + vh / 2 + 5, 2.1, '#ffffff', true, 'left');
    phText(ctx, '2.4M views', -sw / 2 + 2, vy + vh / 2 + 8, 1.8, '#9a9a9a', false, 'left');
    phText(ctx, 'LOL', 6, vy + vh / 2 + 12.5, 3.2, '#ffd34a');
    return;
  }
  phWallpaper(ctx, sw, sh);
  if (s === 'nosignal') {
    phStatus(ctx, sw, sh, { battery: 1, blink: true });
    phText(ctx, '12:00', 0, -sh / 2 + 10, 7, '#ffffff', false);
    panel(3, 10);
    phText(ctx, 'No Service', 0, 0.8, 3, '#222');
    phText(ctx, 'Battery 1%', 0, 5, 2.4, '#ff3b30');
  } else if (s === 'search') {
    const n = Math.floor(t * 3) % 5, bars = [0, 1, 0, 1, 0][n];
    phStatus(ctx, sw, sh, { bars, battery: 1, blink: true });
    phText(ctx, '12:01', 0, -sh / 2 + 10, 7, '#ffffff', false);
    panel(3, 10);
    phText(ctx, 'Searching' + '...'.slice(0, Math.floor(t * 3) % 4), -7, 1, 2.8, '#222', true, 'left');
    phBars(ctx, -2.2, 6, bars, 1.4);
  } else if (s === 'wifi') {
    phStatus(ctx, sw, sh, { wifi: true, battery: 1, blink: true });
    panel(2, 18);
    phWifi(ctx, 0, -1.2 + Math.sin(t * 6) * 0.2, 5, '#1e7cf2');
    phText(ctx, 'Wi-Fi found!', 0, 3.4, 2.8, '#222');
    phText(ctx, 'SHIP_GUEST_FREE', 0, 7, 2, '#1e7cf2');
  } else if (s === 'sos') {
    phStatus(ctx, sw, sh, { wifi: true, battery: 1, blink: true });
    ctx.fillStyle = '#f4f4f6'; ctx.fillRect(-sw / 2, -sh / 2 + 5, sw, sh - 5);
    phText(ctx, 'New message', 0, -sh / 2 + 7.5, 2.2, '#222');
    phText(ctx, 'To: anyone', -sw / 2 + 2, -sh / 2 + 11, 2, '#888', false, 'left');
    const typed = 'SOS!!!'.slice(0, Math.floor(pr * 6.99));
    ctx.fillStyle = '#1e7cf2'; rrect(ctx, sw / 2 - 16, -3, 14, 6, 2.4); ctx.fill();
    phText(ctx, typed + (pr < 1 && Math.sin(t * 9) > 0 ? '|' : ''), sw / 2 - 9, 0, 3.4, '#ffffff');
    if (pr >= 1) phText(ctx, 'Sending' + '...'.slice(0, Math.floor(t * 3) % 4), sw / 2 - 2, 5.5, 1.9, '#888', false, 'right');
    // the keyboard
    ctx.fillStyle = '#d1d4da'; ctx.fillRect(-sw / 2, sh / 2 - 11, sw, 11);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 7; c++) { ctx.fillStyle = '#ffffff'; rrect(ctx, -sw / 2 + 1 + c * 3.6 + r * 0.8, sh / 2 - 10 + r * 3.3, 3, 2.7, 0.5); ctx.fill(); }
  } else if (s === 'update') {
    const n = Math.min(PHONE_UPDATES, 1 + Math.floor(pr * PHONE_UPDATES)), each = (pr * PHONE_UPDATES) % 1;
    phStatus(ctx, sw, sh, { wifi: true, battery: 1, blink: true });
    panel(2, 24);
    phText(ctx, 'Software Update', 0, -7, 2.8, '#222');
    phText(ctx, 'Installing update', 0, -3, 2.2, '#555', false);
    phText(ctx, `${n} of ${PHONE_UPDATES}`, 0, 1.2, 3.6, '#1e7cf2');
    ctx.fillStyle = '#ddd'; ctx.fillRect(-10, 5, 20, 1.4); ctx.fillStyle = '#1e7cf2'; ctx.fillRect(-10, 5, 20 * (pr >= 1 ? 1 : each), 1.4);
    phText(ctx, pr >= 1 ? 'Done! Restart now' : 'Do not turn off', 0, 9, 1.9, pr >= 1 ? '#1a9a3a' : '#888', false);
  }
}
