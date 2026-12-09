'use strict';
/* Castaway Wilson - the pose sheet: ?poses=1 (or ?poses=walk,run,eat) shows every animation side by
   side, each tile playing live, to check arms and legs at a glance. F flips the way he faces,
   D day/night, Space pauses, H changes the hat. Some tiles repeat a pose with a full belly. */
const POSE_EXTRA = [
  { name: 'sitIdle', fat: 0.6, label: 'sitIdle · full' },
  { name: 'lounge', fat: 1, label: 'lounge · stuffed' },
  { name: 'lounge', fat: 1, popped: true, label: 'lounge · popped' },
  { name: 'cutlerySit', fat: 0.8, label: 'cutlerySit · full' },
  { name: 'waddle', fat: 0.9, label: 'waddle · full', walk: true },
  { name: 'eat', fat: 0.4, label: 'eat · half full' }
];
const WALKERS = ['walk', 'run', 'panic', 'sneak', 'waddle', 'tow', 'swim'];

function startPoseSheet(filter) {
  document.querySelectorAll('.ui').forEach(e => { e.style.display = 'none'; });
  const want = filter && filter !== '1' && filter !== 'all' ? filter.split(',') : null;
  let tiles = Object.keys(ANIMS).map(name => ({ name, label: name, walk: WALKERS.includes(name) }));
  tiles = tiles.concat(POSE_EXTRA);
  if (want) tiles = tiles.filter(t => want.includes(t.name));
  const cv = document.querySelector('canvas'), ctx = cv.getContext('2d');
  const g = W.wilson, hats = HATS;
  let dir = -1, paused = false, clock = 0, last = performance.now(), hatI = 0;
  W.hat = 'hair';
  addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if (k === 'f') dir = -dir;
    else if (k === ' ') paused = !paused;
    else if (k === 'd') W.time = W.time === 'night' ? 'day' : 'night';
    else if (k === 'h') W.hat = hats[++hatI % hats.length];
    e.stopImmediatePropagation(); e.preventDefault();
  }, true);
  const draw = now => {
    const dt = Math.min(0.1, (now - last) / 1000); last = now; if (!paused) clock += dt;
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
      g.pose = Object.assign({}, BASE, ANIMS[tile.name](g.at, g));
      finishPose(tile, g.pose, dt, clock);
      g.rig = rig(g);
      ctx.setTransform(sc, 0, 0, sc, cx, by);
      W.t = clock;
      drawWilson(ctx, C);
    });
    requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
}
