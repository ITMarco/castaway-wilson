'use strict';
/* Castaway Wilson - the pose sheet: ?poses=1 (or ?poses=walk,run,eat) shows every animation side by
   side, each tile playing live, to check arms and legs at a glance. F flips the way he faces,
   D day/night, Space pauses, H changes the hat. Some tiles repeat a pose with a full belly.
   ?qa=1 is the same sheet for checking hands: each pose holds what it holds in the stories (the rod
   when fishing, the fish when eating...), with the hands marked (G hides the marks). ?qa=props shows
   only the tiles with something in hand. &at=1.2 freezes every tile at that second, &dir=1 faces right
   (for screenshots: tools/qa/snap.js). */
const POSE_EXTRA = [
  { name: 'sitIdle', fat: 0.6, label: 'sitIdle · full' },
  { name: 'lounge', fat: 1, label: 'lounge · stuffed' },
  { name: 'lounge', fat: 1, popped: true, label: 'lounge · popped' },
  { name: 'cutlerySit', fat: 0.8, label: 'cutlerySit · full' },
  { name: 'waddle', fat: 0.9, label: 'waddle · full', walk: true },
  { name: 'eat', fat: 0.4, label: 'eat · half full' }
];
const WALKERS = ['walk', 'run', 'panic', 'sneak', 'waddle', 'tow', 'swim'];
// What each pose holds in the stories (?qa=1), and extra tiles for props held in an ordinary pose.
const POSE_HOLDS = { cast: 'rod', fish: 'rod', reel: 'rod', eat: 'fish', smoke: 'cig', read: 'book', phone: 'phone', tap: 'phone', phoneUp: 'phone' };
const QA_EXTRA = [
  { name: 'idle', hold: 'fish', label: 'idle · fish' },
  { name: 'cheer', hold: 'fish', label: 'cheer · fish' },
  { name: 'stare', hold: 'boot', label: 'stare · boot' },
  { name: 'idle', hold: 'stick', label: 'idle · stick' },
  { name: 'walk', hold: 'fish', label: 'walk · fish', walk: true }
];
let POSE_SHEET = false;   // gear that aims at something in the world (the axe at the trunk) doesn't, on the sheet
// Puts whatever the tile holds in his hand (before his rig is worked out: a rod turns his wrist);
// drawWilson draws it in his fist, from the same code the stories use. The cigarette sits between
// his fingers in front, so it is drawn after him.
const HELD_KINDS = ['rod', 'fish', 'boot', 'book', 'cig', 'phone', 'stick'];
function holdFor(tile, dir) {
  for (const k of HELD_KINDS) W.props[k].state = 'hidden';
  const k = tile.hold; if (!k) return;
  const p = W.props[k]; p.state = 'held'; p.bites = 0;
  if (k === 'rod') { p.cast = tile.name === 'cast' ? null : { x: dir * 34, y: 6 }; p.bite = tile.name === 'reel' ? 1 : 0; }
  if (k === 'cig') p.lit = 1;
}
function drawHeldAfter(ctx, C) { drawCig(ctx, C); for (const k of HELD_KINDS) W.props[k].state = 'hidden'; }
// The hands, marked: near hand cyan, far hand magenta, elbows as small rings. Later phases add the
// grip points of whatever is held, and paint them red when a hand misses its grip.
function drawHandMarks(ctx, r, sc) {
  const u = 1 / sc * (devicePixelRatio || 1), dot = (q, col, rad) => { ctx.beginPath(); ctx.arc(q.x, q.y, rad * u, 0, TAU); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 1 * u; ctx.strokeStyle = '#000'; ctx.stroke(); };
  const ring = (q, col) => { ctx.beginPath(); ctx.arc(q.x, q.y, 3 * u, 0, TAU); ctx.lineWidth = 1.5 * u; ctx.strokeStyle = col; ctx.stroke(); };
  if (r.armR.elbow) ring(r.armR.elbow, '#00e5ff'); if (r.armL.elbow) ring(r.armL.elbow, '#ff3df2');
  dot(r.armL.e, '#ff3df2', 3.5); dot(r.armR.e, '#00e5ff', 3.5);
}

function startPoseSheet(filter, qa = false) {
  document.querySelectorAll('.ui').forEach(e => { e.style.display = 'none'; });
  POSE_SHEET = true;
  const propsOnly = qa && filter === 'props';
  const want = filter && filter !== '1' && filter !== 'all' && filter !== 'props' ? filter.split(',') : null;
  let tiles = Object.keys(ANIMS).map(name => ({ name, label: name, walk: WALKERS.includes(name) }));
  tiles = tiles.concat(POSE_EXTRA);
  if (qa) {
    tiles.forEach(t => { if (!t.hold && POSE_HOLDS[t.name] && !t.fat) { t.hold = POSE_HOLDS[t.name]; t.label += ' · ' + t.hold; } });
    tiles = tiles.concat(QA_EXTRA);
  }
  if (want) tiles = tiles.filter(t => want.includes(t.name));
  if (propsOnly) tiles = tiles.filter(t => t.hold || (ANIMS[t.name](0.5, { walkPhase: 0 }).gear));
  const frozen = params.has('at') ? Number(params.get('at')) || 0 : null;
  let marks = qa;
  const cv = document.querySelector('canvas'), ctx = cv.getContext('2d');
  const g = W.wilson, hats = HATS;
  let dir = params.get('dir') === '1' ? 1 : -1, paused = frozen != null, clock = 0, last = performance.now(), hatI = 0;
  W.hat = 'hair';
  addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if (k === 'f') dir = -dir;
    else if (k === ' ') paused = !paused;
    else if (k === 'd') W.time = W.time === 'night' ? 'day' : 'night';
    else if (k === 'h') W.hat = hats[++hatI % hats.length];
    else if (k === 'g') marks = !marks;
    e.stopImmediatePropagation(); e.preventDefault();
  }, true);
  const draw = now => {
    const dt = Math.min(0.1, (now - last) / 1000); last = now; if (!paused) clock += dt;
    if (frozen != null) clock = frozen;
    const w = innerWidth, h = innerHeight, dpr = devicePixelRatio || 1;
    if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px'; }
    // the most columns that keep the tiles about 3:4
    let best = 1, bestS = 0;
    for (let c = 1; c <= tiles.length; c++) { const s = Math.min(w / c, h / Math.ceil(tiles.length / c) * 0.72); if (s > bestS) { bestS = s; best = c; } }
    const cols = best, rows = Math.ceil(tiles.length / cols), tw = w / cols, th = h / rows;
    const sc = Math.min((th - 22) / 50, tw / 36) * dpr;   // world units to pixels
    const night = W.time === 'night', C = COLORS[W.time];
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = night ? '#1a2436' : '#cfe3ee'; ctx.fillRect(0, 0, cv.width, cv.height);
    tiles.forEach((tile, i) => {
      const cx = (i % cols + 0.5) * tw * dpr, by = (Math.floor(i / cols) + 1) * th * dpr - 22 * dpr;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = night ? '#3a3326' : '#ead9b0'; ctx.fillRect((i % cols) * tw * dpr + 2, by, tw * dpr - 4, 16 * dpr);
      ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.strokeRect((i % cols) * tw * dpr + 0.5, Math.floor(i / cols) * th * dpr + 0.5, tw * dpr - 1, th * dpr - 1);
      ctx.fillStyle = night ? '#cfd8e8' : '#203040'; ctx.font = `${12 * dpr}px sans-serif`; ctx.textAlign = 'center';
      ctx.fillText(tile.label, cx, by + 12.5 * dpr);
      // one Wilson, posed for this tile
      Object.assign(g, { x: 0, y: 0, dir, face: dir, anim: tile.name, at: clock % (tile.name === 'eat' ? EAT_BITE * 3 : 3.2), from: null, blend: 1, fat: tile.fat || 0, popped: !!tile.popped, depth: 0, under: 0, flush: 0 });
      g.walkPhase = tile.walk ? clock * 5.2 : 0;
      if (qa) holdFor(tile, dir);
      g.pose = Object.assign({}, BASE, ANIMS[tile.name](g.at, g));
      finishPose(tile, g.pose, dt, clock);
      g.rig = rig(g);
      ctx.setTransform(sc, 0, 0, sc, cx, by);
      W.t = clock;
      drawWilson(ctx, C); drawWilsonGearFront(ctx);
      if (qa) drawHeldAfter(ctx, C);
      if (marks) drawHandMarks(ctx, g.rig, sc);
    });
    document.body.dataset.ready = '1';   // tools/qa/snap.js waits for the first frame
    requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
}
