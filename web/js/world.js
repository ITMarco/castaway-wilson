'use strict';
/* Castaway Wilson - world: reset, episode scheduling, simulation */
// How high a prop's centre sits above the sand when it lies there.
function restHeight(p) { return p.kind === 'shell' ? 1 : p.kind === 'ball' ? 3.4 * PROP_SCALE : p.kind === 'stick' ? 0.6 : coconutHalfHeight(); }
function resetWorld() {
  const P = W.props;
  Object.assign(P.coconut, { state: 'palm', rot: 0 });
  Object.assign(P.shell, { state: 'hidden' });
  Object.assign(P.hole, { state: 'hidden', size: 0 });
  W.animals.gull.visible = false; W.animals.crab.visible = false; W.animals.crab.snap = 0; W.animals.dolphin.visible = false;
  P.forest.rot = 0; P.forest.water = null;
  W.bubbles = {}; W.palm.shake = 0; W.palm.dry = 0;
  Object.assign(P.stick, { state: 'hidden' });
  Object.assign(W.weather, { rain: 0, dark: 0, flash: 0, glare: 0 });
  // What earlier stories left behind.
  W.island.damage = Number(W.state.island_damage) || 0;
  Object.assign(P.sprout, W.state.sprout ? { state: 'rest', size: 1, x: PALM_BASE.x + 14, y: GROUND } : { state: 'hidden', size: 0 });
  settleOnShore();
}

let current = null, director = null;

// Scene setup block of an episode: positions of fixed props for this story.
function applyScene(scene) {
  const props = (scene && scene.props) || {};
  if (props.forest) { W.props.forest.x = islandX(props.forest.x); W.props.forest.state = props.forest.hidden ? 'hidden' : 'rest'; }
  if (props.anvil) { W.anvil.x = islandX(props.anvil.x); W.anvil.sunk = 0; }
}
// The time of day is settled at the start of each episode.
function applyTime() {
  W.time = isNight() && ART.night ? 'night' : 'day';
  const a = art();
  HORIZON = a.horizonY; PALM_BASE.x = a.base.x;
}
// Play one episode. Picking another before it ends (N key) undoes what it changed so far.
function playEpisode(ep) {
  if (current) abandonEpisode();
  current = ep;
  applyTime();
  resetWorld();
  W.hat = pickHat();
  applyScene(ep.scene);
  beginEpisode();
  director = sequence([...ep.script, { do: 'wait', for: 2 }]);
  showCard(ep);
}
// Let the scheduler choose what happens next on the island (see story.js).
function nextEpisode() { applyTime(); playEpisode(pickEpisode()); }

/* ----------------------------------------------------------- simulate */
function updateWorld(dt) {
  W.t += dt;
  if (director && director.update(dt)) { finishEpisode(current); current = null; nextEpisode(); }
  updateWilson(dt);
  const pm = W.palm; pm.amt += (pm.shake - pm.amt) * Math.min(1, dt * 10);
  pm.sway = Math.sin(W.t * 0.9) * 0.35 + pm.amt * Math.sin(W.t * 32);
  // props
  for (const key in W.props) {
    const p = W.props[key];
    if (p.state === 'bounce') {
      p.vy += G * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vx * dt * 0.3;
      const rest = GROUND - restHeight(p);
      if (p.y >= rest) { p.y = rest; if (Math.abs(p.vy) > 40) { p.vy *= -0.35; p.vx *= 0.6; } else p.state = 'rest'; }
    } else if (p.state === 'held') {
      const h = W.wilson.rig.armR.e; p.x = h.x; p.y = h.y - restHeight(p) + 0.8;
    } else if (W.animals[p.state]) {
      const a = W.animals[p.state]; p.x = a.x; p.y = a.y + (p.kind === 'ball' ? 6.5 : 3.5) * PROP_SCALE;
    } else if (p.state === 'float') {
      p.y += Math.sin(W.t * 2.4) * 0.03;
    }
  }
  // animals
  const gl = W.animals.gull; gl.phase += dt * 13;
  const cb = W.animals.crab; cb.phase += dt * 18;
  W.animals.dolphin.phase += dt * 12;
  if (cb.state === 'nose') { const n = W.wilson.rig.nose; cb.x = n.x + (W.wilson.dir || 1) * 1.5 * PROP_SCALE; cb.y = n.y + 3.8 * PROP_SCALE + Math.sin(W.t * 14) * 0.6; }
  else if (cb.state === 'fall') { cb.vy += G * dt; cb.y += cb.vy * dt; if (cb.y >= GROUND - 1.5) { cb.y = GROUND - 1.5; cb.state = 'free'; } }
  if (cb.snap > 0 && cb.state !== 'nose') cb.snap = Math.max(0, cb.snap - dt);
  // tears while he cries
  if (W.wilson.anim === 'cry' && Math.random() < dt * 9) {
    const h = W.wilson.rig.head, d = W.wilson.rig.d || 1;
    fx('tear', { x: h.x + d * (0.8 + Math.random() * 1.5) * WILSON_SCALE, y: h.y + 0.5 * WILSON_SCALE, vx: d * (6 + Math.random() * 10) });
  }
  // bubbles: Zzz emits drifting z's
  for (const who in W.bubbles) {
    const b = W.bubbles[who]; b.t += dt;
    if (b.kind === 'zzz') { b.zt -= dt; if (b.zt <= 0) { b.zt = 0.9; const a = bubbleAnchor(who); fx('z', { x: a.x - 2, y: a.y - 2 }); } }
  }
  updateWeather(dt);
  updateShore(dt);
  // background life
  W.ship.x += dt * 2.5; if (W.ship.x > view.right + 200) W.ship.x = view.left - 40;
  updateParts(dt);
}

