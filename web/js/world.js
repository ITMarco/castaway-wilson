'use strict';
/* Castaway Wilson - world: reset, episode scheduling, simulation */
function resetWorld() {
  const P = W.props;
  Object.assign(P.coconut, { state: 'palm', rot: 0 });
  Object.assign(P.shell, { state: 'hidden' });
  Object.assign(P.hole, { state: 'hidden', size: 0 });
  W.animals.gull.visible = false; W.animals.crab.visible = false; W.animals.crab.snap = 0;
  W.bubbles = {}; W.palm.shake = 0;
}

let epIndex = 0, director = null;

// Scene setup block of an episode: positions of fixed props for this story.
function applyScene(scene) {
  const props = (scene && scene.props) || {};
  if (props.forest) { W.props.forest.x = props.forest.x; W.props.forest.state = props.forest.hidden ? 'hidden' : 'rest'; }
  if (props.anvil) W.anvil.x = props.anvil.x;
}
function startEpisode(i) {
  epIndex = mod(i, EPISODES.length);
  const ep = EPISODES[epIndex];
  resetWorld();
  applyScene(ep.scene);
  director = sequence([...ep.script, { do: 'wait', for: 2 }]);
  showCard(ep.title);
}

/* ----------------------------------------------------------- simulate */
function updateWorld(dt) {
  W.t += dt;
  if (director && director.update(dt)) startEpisode(epIndex + 1);
  updateWilson(dt);
  const pm = W.palm; pm.amt += (pm.shake - pm.amt) * Math.min(1, dt * 10);
  pm.sway = Math.sin(W.t * 0.9) * 0.35 + pm.amt * Math.sin(W.t * 32);
  // props
  for (const key in W.props) {
    const p = W.props[key];
    if (p.state === 'bounce') {
      p.vy += G * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vx * dt * 0.3;
      if (p.y >= GROUND - 2.2) { p.y = GROUND - 2.2; if (Math.abs(p.vy) > 40) { p.vy *= -0.35; p.vx *= 0.6; } else p.state = 'rest'; }
    } else if (p.state === 'held') {
      const h = W.wilson.rig.armR.e; p.x = h.x; p.y = h.y - 1.5;
    } else if (W.animals[p.state]) {
      const a = W.animals[p.state]; p.x = a.x; p.y = a.y + 3.5;
    }
  }
  // animals
  const gl = W.animals.gull; gl.phase += dt * 13;
  const cb = W.animals.crab; cb.phase += dt * 18;
  if (cb.state === 'nose') { const n = W.wilson.rig.nose; cb.x = n.x + (W.wilson.dir || 1) * 1.5; cb.y = n.y + 3.8 + Math.sin(W.t * 14) * 0.6; }
  else if (cb.state === 'fall') { cb.vy += G * dt; cb.y += cb.vy * dt; if (cb.y >= GROUND - 1) { cb.y = GROUND - 1; cb.state = 'free'; } }
  if (cb.snap > 0 && cb.state !== 'nose') cb.snap = Math.max(0, cb.snap - dt);
  // bubbles: Zzz emits drifting z's
  for (const who in W.bubbles) {
    const b = W.bubbles[who]; b.t += dt;
    if (b.kind === 'zzz') { b.zt -= dt; if (b.zt <= 0) { b.zt = 0.9; const a = bubbleAnchor(who); fx('z', { x: a.x - 2, y: a.y - 2 }); } }
  }
  // background life
  W.ship.x += dt * 2.5; if (W.ship.x > view.right + 200) W.ship.x = view.left - 40;
  if (SKINS[skinId].particleAlpha && rnd() < dt * 6) fx('sparkle', { x: view.left + rnd() * view.vw, y: HORIZON + 4 + rnd() * 70 });
  updateParts(dt);
}

