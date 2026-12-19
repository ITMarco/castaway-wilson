'use strict';
/* Castaway Wilson - world: reset, episode scheduling, simulation */
// How high a prop's centre sits above the sand when it lies there.
const REST_HEIGHT = { shell: 1, ball: 3.4 * PROP_SCALE, stick: 0.6, fish: 1.2, boot: 2.2, book: 0.6, fire: 0, rangerboat: 0, sapling: 0, rod: 0, cig: 0.3, phone: 0.5, sprout: 0, bird: 2, button: 1, cutlery: 0, hat: 0, crate: 0, sandwich: 1.2, dinghy: 0, sleigh: 0, present: 0, sack: 0, ketchup: 0.4, tape: 0.9, fishbowl: 0, xmasbox: 0, xmastree: 0 };
function restHeight(p) { return REST_HEIGHT[p.kind] ?? coconutHalfHeight(); }
function resetWorld() {
  const P = W.props;
  // the goldfish's bowl stays where the last story left it (see placeBowl)
  if (P.fishbowl.state === 'rest') W.bowlHome = { x: P.fishbowl.x, y: P.fishbowl.y };
  Object.assign(P.coconut, { state: 'palm', rot: 0 });
  Object.assign(P.shell, { state: 'hidden' });
  Object.assign(P.hole, { state: 'hidden', size: 0 });
  Object.assign(W.animals.gull, { visible: false, sit: 0, hurt: 0, daze: 0, bandage: 0, hop: false, tilt: 0, float: false }); W.animals.crab.visible = false; W.animals.crab.snap = 0; W.animals.crab.cig = false; Object.assign(P.cig, { state: 'hidden', lit: 0 }); Object.assign(P.phone, { state: 'hidden', screen: null, zoom: 0, progress: 0, rot: 0 }); W.animals.dolphin.visible = false;
  Object.assign(W.animals.hog, { visible: false, pose: 'stand', cutlery: false, eyes: 'open' });
  for (const k of ['cutlery', 'bird', 'spit', 'button', 'lifeboat', 'hat']) Object.assign(P[k], { state: 'hidden', cooked: 0, eaten: 0, sink: 0, far: 0, bare: false, torn: false });
  Object.assign(W.stash, { open: 0, emerge: 1, busy: false }); Object.assign(W.wilson, { carry: null, stashAct: null, fat: 0, under: 0, ride: null, y: GROUND, popped: false, flush: 0, noseGuard: 0 }); P.fish.cooked = 0;
  Object.assign(P.crate, { state: 'hidden', chute: 0, open: false }); Object.assign(P.sandwich, { state: 'hidden', bites: 0 }); P.bird.bites = 0; P.fish.bites = 0;
  Object.assign(P.dinghy, { state: 'hidden', chute: 0, packed: true, inflate: 0, hose: false, tow: false, drape: false, bitten: false, rot: 0, sink: 0, water: null });
  Object.assign(W.animals.plane, { visible: false }); Object.assign(W.animals.shark, { visible: false, bite: 0, ang: 0, front: false });
  Object.assign(P.sleigh, { state: 'hidden', cargo: true, tilt: 0, lx: null, ly: null }); Object.assign(P.present, { state: 'hidden', chute: 0, open: false, hat: 0 });
  Object.assign(P.sack, { state: 'hidden', chute: 0, wiggle: 0, worn: false, empty: false });
  Object.assign(P.forest, { rot: 0, water: null, face: 1, hair: 1 }); P.ketchup.state = 'hidden'; Object.assign(P.tape, { state: 'hidden', line: null, taut: 0 });
  // Forest is only on the island once he has washed up (washed-up.js)
  if (!W.state.forest_met) P.forest.state = 'hidden';
  resetSky(); W.ship.speed = null;
  // after a wreck: a fresh ship (sunk ones are replaced), and the second one goes away
  if (W.ship.sink || W.ship.tilt) { Object.assign(W.ship, { sink: 0, tilt: 0, near: 0 }); newShip(true); }
  Object.assign(W.ship2, { hidden: true, sink: 0, tilt: 0, near: 0, speed: 0 });
  W.bubbles = {}; W.palm.shake = 0; W.palm.dry = 0; Object.assign(W.palm, { fall: 0, grow: 1, gone: false, notch: 0 });
  Object.assign(W.animals.poseidon, { visible: false, rise: 0, reach: 0, wag: 0, hold: false }); Object.assign(W.animals.mermaids, { visible: false, view: 0, peek: 0, dive: 0 });
  Object.assign(W.animals.ranger, { visible: false, pose: 'stand', carry: null, boat: false }); P.rangerboat.state = 'hidden'; P.sapling.state = 'hidden'; P.fire.big = 1;
  Object.assign(P.stick, { state: 'hidden' }); resetRaft(); resetGalleon(); resetXmas(); resetGoldfish(); resetWreck(); resetAdventures(); resetGoldfish2(); resetHolidays(); resetHalloween(); resetKingsday(); resetSeasons(); resetSeasons2(); resetWildlife();
  if (W.wilson.hatBefore != null) W.hat = W.wilson.hatBefore;
  W.outfit = null; W.change = null; W.changeFrom = null; Object.assign(W.wilson, { away: false, hatBefore: null, expr: null, exprUntil: null });
  Object.assign(W.weather, { rain: 0, dark: 0, flash: 0, glare: 0 });
  // What earlier stories left behind.
  W.island.damage = Number(W.state.island_damage) || 0;
  Object.assign(P.sprout, W.state.sprout ? { state: 'rest', size: 1, x: PALM_BASE.x + 14, y: GROUND } : { state: 'hidden', size: 0 });
  placeBowl();
  settleOnShore();
}
// Once the goldfish has arrived (O Christmas Palm sets "goldfish"), its bowl is on the beach in every
// story and every bit of island life until the screensaver stops (Marco, 12-19), not only in its own
// stories. A new scene puts it next to Forest (setupScene); island life leaves it where it was.
const BOWL_HOME = [106, GROUND];
function placeBowl() {
  if (!W.state.goldfish) return;
  const h = W.bowlHome || resolvePt(BOWL_HOME);
  Object.assign(W.props.fishbowl, { state: 'rest', x: h.x, y: h.y });
}
// Where the bowl stands in a new scene: where the story's opening "show" puts it (the goldfish
// stories), otherwise beside Forest, on the side away from whatever stands to his right.
function bowlSpot(ep) {
  const first = (ep.script || []).slice(0, 4).find(b => b && b.do === 'show' && b.what === 'fishbowl' && b.at);
  if (first) return resolvePt(first.at);
  const fo = W.props.forest;
  if (fo.state !== 'rest') return resolvePt(BOWL_HOME);
  // (12 apart: side by side, the bowl's glass just clear of him)
  return { x: onSand(fo.x + (fo.x > 150 ? -12 : 12)), y: GROUND };
}

let current = null, director = null, firstScene = true;

// Scene setup block of an episode: positions of fixed props for this story.
function applyScene(scene) {
  const props = (scene && scene.props) || {};
  if (props.forest) { W.props.forest.x = islandX(props.forest.x); W.props.forest.state = props.forest.hidden || !W.state.forest_met ? 'hidden' : 'rest'; }
  if (props.anvil) { W.anvil.x = islandX(props.anvil.x); W.anvil.sunk = 0; }
  if (scene && scene.hat) W.hat = scene.hat;
}
// What the clock says the scene should show (see isNight and currentTide).
function desiredTime() { return isNight() && ART.night ? 'night' : 'day'; }
function applyTime() {
  W.time = desiredTime();
  const a = art();
  HORIZON = a.horizonY; PALM_BASE.x = a.base.x;
}
// A fresh scene: the time of day and the tide catch up with the clock, a new hat, props in place.
function setupScene(ep) {
  applyTime(); W.tide = currentTide();
  resetWorld();
  W.hat = pickHat();
  applyScene(ep.scene);
  if (W.state.goldfish && !bringsGoldfish(ep)) { W.bowlHome = bowlSpot(ep); placeBowl(); }
  else if (bringsGoldfish(ep)) W.props.fishbowl.state = 'hidden';   // (forced again from the picker)
  // asleep or sitting by the palm when the scene opens (the very first one starts him asleep there)
  const g = W.wilson, l = isSitting(g) && palmBackSpot(g, g.dir); if (l) g.x = l.x;
}
// After an everyday activity (or one cut short): put away what it left lying about.
// Wilson stays where he is, and so does Forest.
const EVERYDAY_PROPS = ['rod', 'fish', 'boot', 'book', 'fire'];
function tidyWorld() {
  resetWorld();
  for (const k of EVERYDAY_PROPS) Object.assign(W.props[k], { state: 'hidden', size: 0, cast: null, bite: 0 });
}

/* ---------------------------------------------------------- what plays next */
// Two kinds of episode take turns, like the old screensavers did:
//   everyday ("kind": "everyday")  short bits of island life (fishing, a nap, a stroll). They follow on
//                                  from wherever Wilson is, without a title card, and chain loosely.
//   specials (everything else)    the stories. Between little stories and quiet life (the cadence, see SMALL_RUN
//                                  in story.js) the scheduler drops one in, with a title card.
// A scene change (the clock has turned to night, the tide has turned) always fades through black;
// a special sometimes does anyway (FADE_CHANCE), and "fade": true on an episode always does.
const FADE_CHANCE = 0.35, FADE_TIME = 1.1;
let fadeTarget = 0;
const call = fn => ({ update() { fn(); return true; } });
const until = fn => ({ update() { return fn(); } });
function playEpisode(ep, opts = {}) {
  if (current) { abandonEpisode(); tidyWorld(); }
  current = ep;
  const everyday = ep.kind === 'everyday';
  const sceneChange = desiredTime() !== W.time || currentTide() !== W.tide;
  const fresh = firstScene || !everyday || sceneChange;
  const fade = !firstScene && !opts.now && (sceneChange || ep.fade || (!everyday && Math.random() < FADE_CHANCE));
  firstScene = false;
  const start = () => {
    if (fresh) {
      setupScene(ep);
      // an everyday activity after a fade picks up Wilson somewhere new
      if (everyday && !ep.script.some(b => b.do === 'place')) {
        const g = W.wilson;
        if (W.time === 'night' && rnd() < 0.6) { g.x = palmStanding() ? PALM_BASE.x - PALM_LEAN : islandX(157); g.dir = -1; setAnim(g, 'sleep', true); }
        else { g.x = islandX(lerp(130, 195, rnd())); g.dir = rnd() < 0.5 ? -1 : 1; setAnim(g, 'idle', true); }
        updateWilson(0);
      }
    }
    // A story with Forest in it that plays before he has washed up (forced with ?ep=, or the
    // scheduler had nothing else): he is there anyway, so the story still makes sense. And since
    // he has now turned up, he stays for the rest of the run (Marco, 12-19).
    const fo = W.props.forest, sp = (ep.scene && ep.scene.props && ep.scene.props.forest) || {};
    if (!W.state.forest_met && usesForest(ep) && fo.state === 'hidden' && !sp.hidden) {
      Object.assign(fo, { state: 'rest', x: islandX(sp.x ?? 102), y: GROUND - restHeight(fo) });
      W.state.forest_met = true;
    }
    // the same for the goldfish: a story with it in it, forced before Santa brought it
    if (!W.state.goldfish && usesGoldfish(ep)) W.state.goldfish = true;
    beginEpisode();
    if (!everyday && ep.card !== false) showCard(ep);
  };
  const steps = [];
  if (fade) steps.push(call(() => { fadeTarget = 1; }), until(() => W.fade >= 1));
  steps.push(call(start));
  steps.push(call(() => { fadeTarget = 0; }));   // (also lifts a fade-out the last episode ended on)
  steps.push(sequence(ep.script));
  steps.push(build({ do: 'wait', for: everyday ? [1, 4] : 2 }));   // a breather before whatever is next
  if (everyday) steps.push(call(tidyWorld));
  let i = 0;
  director = { update(dt) { while (i < steps.length) { if (!steps[i].update(dt)) return false; i++; dt = 0; } return true; } };
}
// Let the scheduler choose what happens next on the island (see story.js).
function nextEpisode() { playEpisode(pickEpisode()); }

/* ----------------------------------------------------------- simulate */
// The next ship over the horizon: it goes either way. soon: it shows up straight away at the edge;
// otherwise it waits a while further out (after a near pass, so the sea is empty for a bit).
function newShip(soon) {
  const d = Math.random() < 0.5 ? 1 : -1, off = soon ? 40 : 160;
  Object.assign(W.ship, { dir: d, x: d > 0 ? view.left - off : view.right + off });
}
function updateWorld(dt) {
  W.t += dt;
  if (director && director.update(dt)) { finishEpisode(current); current = null; nextEpisode(); }
  updateWilson(dt);
  const pm = W.palm; pm.amt += (pm.shake - pm.amt) * Math.min(1, dt * 10);
  pm.sway = Math.sin(W.t * 0.9) * 0.35 + pm.amt * Math.sin(W.t * 32);
  // a gale bends it over and makes it thrash (weather wind, adventures.js)
  const wind = W.weather.wind || 0; if (wind > 0) pm.sway += wind * (-1.1 + 0.35 * Math.sin(W.t * 2.3) + 0.15 * Math.sin(W.t * 7.1));
  if (W.gust) pm.sway -= W.gust * (0.7 + 0.25 * Math.sin(W.t * 6.3));   // a passing gust (wildlife.js)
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
      if (p.kind === 'phone' && p.state === 'dolphin') phoneOnDolphin(p, a);
    } else if (p.state === 'float') {
      p.y += Math.sin(W.t * 2.4) * 0.03;
    }
  }
  // animals
  const gl = W.animals.gull; gl.phase += dt * 13;
  const cb = W.animals.crab; cb.phase += dt * 18;
  W.animals.dolphin.phase += dt * 12;
  if (cb.state === 'nose') { const n = W.wilson.rig.nose; cb.x = n.x + (W.wilson.dir || 1) * 1.5 * PROP_SCALE; cb.y = n.y + 3.8 * PROP_SCALE + Math.sin(W.t * 14) * 0.6; }
  else if (cb.state === 'seat') { const n = W.wilson.rig.seat || W.wilson.rig.hip; cb.x = n.x - (W.wilson.dir || 1) * 2.4 * PROP_SCALE + Math.sin(W.t * 9) * 0.5; cb.y = n.y + 2.6 * PROP_SCALE + Math.abs(Math.sin(W.t * 14)) * 0.8; }
  else if (cb.state === 'fall') { cb.vy += G * dt; cb.y += cb.vy * dt; if (cb.y >= GROUND - 1.5) { cb.y = GROUND - 1.5; cb.state = 'free'; } }
  if (cb.snap > 0 && cb.state !== 'nose' && cb.state !== 'seat') cb.snap = Math.max(0, cb.snap - dt);
  // tears while he cries
  if ((W.wilson.anim === 'cry' && Math.random() < dt * 9) || (W.wilson.anim === 'sadSit' && Math.random() < dt * 0.7)) {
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
  updateFeast(dt); updateWreck(dt); updateGalleon(dt);
  updateAirdrop(dt);
  updateSanta(dt); updateXmas(dt); updateGoldfish(dt); updateAdventures(dt); updateGoldfish2(dt); updateHalloween(dt); updateSeasons(dt); updateWildlife(dt); if (typeof updateLens === 'function') updateLens(dt);
  updateCig(dt);
  updateSky(dt);
  updateHolidays(dt);   // Christmas Day, New Year's Eve (holidays.js)
  updateForester(dt); updateChange(dt); updateMermaids(dt); updateExpression(dt);
  updateVisitors(dt);
  W.fade = fadeTarget > W.fade ? Math.min(fadeTarget, W.fade + dt / FADE_TIME) : Math.max(fadeTarget, W.fade - dt / FADE_TIME);
  // background life
  // A near ship sails past faster and then is gone; the far one keeps going round. Each new one
  // that comes over the horizon picks a way to go: left to right or right to left.
  const sh = W.ship, sd = sh.dir || 1;
  sh.x += dt * sd * (sh.speed ?? (sh.near ? 9 : 2.5));   // "speed" set by a story (ship, tweak)
  const gone = sd > 0 ? sh.x - view.right : view.left - sh.x;
  if (sh.near && gone > 40) { sh.near = 0; newShip(false); }
  else if (gone > 200) newShip(true);
  const s2 = W.ship2; if (!s2.hidden) s2.x += dt * (s2.dir || 1) * (s2.speed || 0);
  updateParts(dt);
}

