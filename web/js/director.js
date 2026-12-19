'use strict';
/* Castaway Wilson - director: anchors and action blocks */
/* ------------------------------------------------------ anchors */
function anchor(name) {
  const r = W.wilson.rig;
  switch (name) {
    case 'palm.top': return palmTop();
    case 'wilson.head': return { x: r.head.x, y: r.head.y - 3.5 * WILSON_SCALE };
    case 'wilson.nose': return { x: r.nose.x, y: r.nose.y };
    case 'wilson.eye': return { x: r.eye ? r.eye.x : r.nose.x, y: r.eye ? r.eye.y : r.nose.y - 1 };
    case 'wilson.mouth': { const m = r.mouth || r.nose; return { x: m.x, y: m.y }; }
    case 'wilson.hand': return { x: r.armR.e.x, y: r.armR.e.y };
    case 'wilson.seat': return r.seat ? { x: r.seat.x, y: r.seat.y } : { x: r.hip.x, y: r.hip.y };
    case 'wilson.belly': return r.belly ? { x: r.belly.x, y: r.belly.y } : { x: r.hip.x, y: r.hip.y - 5 };
    case 'bob': { const c = W.props.rod.cast; return c ? { x: c.x, y: c.y } : anchor('wilson.hand'); }
    case 'wilson': return { x: W.wilson.x, y: GROUND };
    case 'anvil': return { x: W.anvil.x, y: W.anvil.y - 3.2 * 1.1 };
    case 'hole': return { x: W.props.hole.x, y: W.props.hole.y };
    case 'palm': return { x: PALM_BASE.x, y: GROUND };
    case 'shore': return { x: shoreEdge(), y: GROUND };   // where the sand meets the sea
    case 'cloud': { const b = W.bubbles.wilson; return b && b.free ? { x: b.free.x, y: b.free.y } : b && b.box ? { x: b.box.x, y: b.box.y } : thoughtHome('wilson'); }
    default: {
      if (W.props[name]) return { x: W.props[name].x, y: W.props[name].y };
      if (W.animals[name]) return { x: W.animals[name].x, y: W.animals[name].y };
      return { x: 160, y: GROUND };
    }
  }
}
// A spot in a story's script that lands on the stone (scripts were written as if it weren't there):
// he stops beside it instead, on the side he comes from, so he doesn't stand on top of it to work.
// He still steps up and over it on the way somewhere else (wilson.js). "rock": true on a walk keeps
// the spot, for standing on it on purpose.
function offRock(tx, from) {
  const an = W.anvil; if (typeof rockHeight !== 'function' || !an || (an.sunk || 0) > 0) return tx;
  let on = false; for (let k = -3; k <= 3; k++) if (rockHeight(tx + k) > 1) on = true;
  if (!on) return tx;
  const lo = an.x - 7.2 * 1.1 - 3.5, hi = an.x + 7.3 * 1.1 + 3.5;
  if (from <= lo) return lo; if (from >= hi) return hi;
  return tx - lo < hi - tx ? lo : hi;
}
function resolveX(x) {
  if (typeof x === 'number') return islandX(x);
  // { "random": [100, 190] }: somewhere in that stretch, picked when the block starts
  if (x && x.random) return islandX(lerp(x.random[0], x.random[1], Math.random()));
  const m = /^([LR])([+-]\d+)?$/.exec(x);
  if (m) return (m[1] === 'L' ? view.left : view.right) + Number(m[2] || 0);
  return anchor(x).x;
}
function resolvePt(p) {
  if (Array.isArray(p)) return { x: resolveX(p[0]), y: p[1] };
  const a = anchor(p.at), pt = { x: a.x + (p.dx || 0), y: a.y + (p.dy || 0) };
  // set down on the beach: on a smaller island, on the sand that is left rather than in the sea
  // ("sea": true for a point that is meant to be in the water)
  if (Math.abs(pt.y - GROUND) < 4 && !p.sea) pt.x = onSand(pt.x);
  return pt;
}
const DIRS = { left: -1, right: 1, camera: 0 };
// More blocks, added by other files: EXTRA_BLOCKS.name = s => ({ update(dt) { ...; return done; } }).
const EXTRA_BLOCKS = {};
function cr(p0, p1, p2, p3, t) { const t2 = t * t, t3 = t2 * t; return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3); }

/* ---------------------------------------------- director: action blocks */
// sitting down: one of these anims, or a reach or a hand to his pocket made sitting (stash.js)
function isSitting(g) { return SITTING.includes(g.anim) || (g.anim === 'grab' && g.grabSeated) || (g.anim === 'pocket' && g.pocketSeated); }
const SITTING = ['sleep', 'wake', 'sitDown', 'read', 'eat', 'sitIdle', 'cry', 'happy', 'lounge', 'growlSit', 'wiggle', 'triumph', 'cutlerySit', 'flop', 'paddle', 'eek', 'sadSit'];
function build(s) {
  // "for": [3, 6] lasts a random time in that range, picked when the block starts.
  if (Array.isArray(s.for)) s = Object.assign({}, s, { for: lerp(s.for[0], s.for[1], Math.random()) });
  // Get Wilson on his feet, whatever the activity before left him doing.
  if (s.do === 'rise') {
    const a = W.wilson.anim;
    if (!isSitting(W.wilson)) return sequence([]);
    return sequence([...(a === 'sleep' ? [{ do: 'anim', anim: 'wake', for: 0.7 }] : []), { do: 'anim', anim: 'standUp', for: 0.6 }, { do: 'anim', anim: 'idle', for: 0.2 }]);
  }
  if (s.do === 'nap') return sequence(napBlocks(s));
  if (s.do === 'fish') return sequence(fishBlocks(s));
  if (s.do === 'fetch' || s.do === 'stow') return sequence(stashBlocks(s));   // stash.js
  if (s.do === 'pickup' && wantsGrab(s)) return sequence(grabBlocks(s));       // walk over, bend, take it (stash.js)
  if (s.comment && !s.do) return sequence([]);   // { "comment": "..." } just labels a part of the script
  if (s.together) return together(s.together);
  if (s.if) return branch(s);
  if (s.then) return sequence(s.then);
  const g = W.wilson;
  let t = 0, started = false;
  const once = fn => ({ update() { fn(); return true; } });
  const timed = (start, tick, end) => ({
    update(dt) {
      if (!started) { started = true; start && start(); }
      t += dt; tick && tick(dt, t);
      if (s.for == null || t >= s.for) { end && end(); return true; }
      return false;
    }
  });
  switch (s.do) {
    case 'wait': return timed();
    case 'set': return once(() => setState(s.values));
    case 'reset': return once(resetWorld);
    case 'place': return once(() => {
      g.x = islandX(s.x); if (!s.rock) g.x = offRock(g.x, g.x); g.dir = DIRS[s.face] ?? -1; setAnim(g, s.anim || 'idle', true);
      if (isSitting(g)) {   // sat by the palm: against it (and from the open sand too, Forest coming along)
        const l = palmBackSpot(g, g.dir), ctx = !l && openSit(g);
        if (l) g.x = l.x;
        else if (ctx) {
          const fo = W.props.forest, x = PALM_BASE.x - PALM_LEAN;
          if (ctx === 'forest') fo.x = x + (fo.x - g.x);
          g.x = x;
        }
      }
      updateWilson(0);
    });
    case 'face': return once(() => {
      if (s.at) g.dir = Math.sign(resolveX(s.at) - g.x) || 1; else g.dir = DIRS[s.dir];
      g.from = null; updateWilson(0);
    });
    case 'anim': {
      // sitting down by the palm: his back goes against the trunk. A step or two off, he shuffles
      // back onto it; facing the trunk, he walks round to its other side first and sits there.
      if (s.anim === 'sitDown' && !s.here) {
        const spot = palmBackSpot(g, g.dir), pre = [];
        let dir = g.dir;
        if (spot && spot.walk) pre.push({ do: 'walk', to: 'palm', offset: spot.x - PALM_BASE.x }, { do: 'face', dir: g.dir < 0 ? 'left' : 'right' });
        else {
          // a quiet sit somewhere on the open sand: he goes and sits against the palm instead, and if
          // Forest was keeping him company he brings Forest along and puts him down in the same place
          const move = sitAtPalm(g);
          if (move) { pre.push(...move, { do: 'face', dir: 'left' }); dir = -1; }
        }
        // Forest in his hands: put down beside him, in front, before he sits
        if (W.props.forest.state === 'held') pre.push({ do: 'show', what: 'forest', at: { at: 'wilson', dx: dir * 14, dy: -restHeight(W.props.forest) } });
        if (pre.length) return sequence([...pre, Object.assign({}, s, { here: true })]);
      }
      let x0, lean = null;
      return timed(() => { setAnim(g, s.anim); x0 = g.x; if (s.anim === 'sitDown') { const sp = palmBackSpot(g, g.dir); lean = sp && !sp.walk ? sp.x : null; } },
        (dt, tt) => { if (lean != null) g.x = lerp(x0, lean, ease(clamp(tt / (s.for || 0.6), 0, 1))); },
        () => { if (lean != null) g.x = lean; });
    }
    case 'grab': return grabStep(s);
    case 'stash': return stashStep(s);   // one rummage in the briefcase or a hand to his pocket (fetch, stow)
    case 'say': case 'think': {
      const who = s.who || 'wilson';
      // "keep": true leaves the bubble up after the block, for cloud blocks to play with.
      let mine;
      return timed(() => { mine = W.bubbles[who] = { kind: s.do === 'think' ? 'thought' : (s.kind || 'speech'), icon: s.icon, text: s.text, t: 0, zt: 0 }; },
        null, () => { if (!s.keep && W.bubbles[who] === mine) delete W.bubbles[who]; });
    }
    case 'walk': case 'run': {
      let tx;
      return {
        update(dt) {
          if (!started) {
            started = true;
            if (s.to === 'coconut' || (typeof s.to === 'string' && W.props[s.to])) {
              const c = anchor(s.to); const side = Math.sign(g.x - c.x) || 1; tx = c.x + side * (s.offset || 0);
            } else { tx = resolveX(s.to) + (s.offset || 0); if (!s.rock && (typeof s.to === 'number' || (s.to && s.to.random))) tx = offRock(tx, g.x); }
            if (Math.abs(tx - g.x) < 0.01) return true;
            g.dir = tx > g.x ? 1 : -1;
            setAnim(g, s.anim || s.do);
          }
          const speed = (s.speed || (s.do === 'run' ? 42 : 17)) * 1.3, step = speed * dt, dx = tx - g.x;
          if (Math.abs(dx) <= step) { g.x = tx; if (!s.keepAnim) setAnim(g, 'idle'); return true; }
          g.x += Math.sign(dx) * step; g.walkPhase += step * (s.do === 'run' ? 0.3 : 0.42) / WILSON_SCALE;
          return false;
        }
      };
    }
    case 'shake': return timed(() => { W.palm.shake = s.strength ?? 1; }, null, () => { W.palm.shake = 0; });
    case 'drop': {
      const p = W.props[s.what]; let T, x0, y0, vx, vy;
      return {
        update(dt) {
          if (!started) {
            started = true; T = s.time || 1;
            const target = typeof s.onto === 'string' ? anchor(s.onto) : resolvePt(s.onto);
            const from = s.from === 'sky' ? { x: target.x + 4, y: view.top - 12 } : typeof s.from === 'string' ? anchor(s.from) : resolvePt(s.from);
            x0 = from.x; y0 = from.y; vx = (target.x - x0) / T; vy = (target.y - y0 - 0.5 * G * T * T) / T;
            p.state = 'fly'; p.water = null;
          }
          t = Math.min(T, t + dt);
          p.x = x0 + vx * t; p.y = y0 + vy * t + 0.5 * G * t * t; p.rot += dt * 6;
          // "exit": true for a throw or kick that leaves the screen: the prop is gone afterwards.
          if (t >= T) { if (s.exit) p.state = 'hidden'; else if (s.catch) p.state = 'held'; else { p.state = 'bounce'; p.vx = (s.bounce ?? (g.dir || 1) * 22); p.vy = -70; } return true; }
          return false;
        }
      };
    }
    // Wilson's thought cloud: grow it ("size"), darken it ("storm"), make it rain ("rain", 0..1),
    // send it somewhere ("at": a point, or "home" back above his head) and "pop" it. "icon" changes
    // the picture in it; "trail": true keeps the puffs back to his head while it is loose (a dream).
    case 'cloud': {
      const b = () => W.bubbles.wilson; let from;
      return timed(() => {
        const c = b(); if (!c) return;
        if ('icon' in s) c.icon = s.icon;
        if ('trail' in s) c.trail = s.trail;
        const box = c.box || thoughtHome('wilson');
        from = { size: c.size || 1, storm: c.storm || 0, rain: c.rain || 0, x: c.free ? c.free.x : box.x, y: c.free ? c.free.y : box.y };
      }, (dt, tt) => {
        const c = b(); if (!c || !from) return;
        const e = s.for ? ease(clamp(tt / s.for, 0, 1)) : 1;
        if (s.size != null) c.size = lerp(from.size, s.size, e);
        if (s.storm != null) c.storm = lerp(from.storm, s.storm, e);
        if (s.rain != null) c.rain = lerp(from.rain, s.rain, e);
        if (s.at) { const to = s.at === 'home' ? thoughtHome('wilson') : resolvePt(s.at); c.free = { x: lerp(from.x, to.x, e), y: lerp(from.y, to.y, e) }; }
      }, () => {
        const c = b(); if (!c) return;
        if (s.at === 'home') delete c.free;
        if (s.pop) { fx('pop', c.box ? { x: c.box.x, y: c.box.y } : thoughtHome('wilson')); delete W.bubbles.wilson; }
      });
    }
    // Weather over the whole scene: "rain" (0..1 downpour), "dark" (0..1) and "glare" (0..1, a blazing sun), eased over "for".
    case 'weather': return tween(W.weather, s, ['rain', 'dark', 'glare', 'wind']);
    // The palm drying out ("dry": 1) or recovering ("dry": 0).
    case 'palm': return tween(W.palm, s, ['dry']);
    // The sea taking the island ("to": damage 0..100, as drawn); waves splash along the new shore.
    // Pair it with a set block for island_damage so the island stays that way.
    case 'flood': {
      let from, spray = 0;
      return timed(() => { from = W.island.damage; }, (dt, tt) => {
        W.island.damage = lerp(from, s.to, s.for ? ease(clamp(tt / s.for, 0, 1)) : 1);
        spray -= dt;
        if (spray <= 0) {
          spray = 0.08;
          // "steam": true for the sun drying the water out: it rises off the sea where the sand comes back
          if (s.steam) fx('smoke', { x: lerp(ISLAND.x - ISLAND.rx, shoreX(W.island.damage) + 4, rnd()), y: SHORE.cy + (rnd() - 0.5) * 1.6 * SHORE.ry });
          else fx('splash', { x: shoreX(W.island.damage) + rnd() * 4, y: SHORE.cy + (rnd() - 0.5) * 2 * SHORE.ry });
        }
      });
    }
    // A prop growing in place ("to" 0..1), such as the sprout.
    // The fishing rod: "hold": true puts it in his hand with the line in; "cast" to a point in the sea
    // (the float flies out in an arc and lands with a splash) or null to reel in; "bite" (0..1) pulls the float under.
    case 'rod': {
      const p = W.props.rod;
      if (s.hold) return once(() => { p.state = 'held'; p.cast = null; p.bite = 0; });   // in his hand, line in
      if ('cast' in s && !s.cast) return once(() => { p.state = 'held'; p.cast = null; p.bite = 0; });
      // the float flies out from the rod's tip in an arc (ROD_FLY seconds) and lands with a splash
      if ('cast' in s) { let t = 0, go = false; return { update(dt) {
        if (!go) { go = true; p.state = 'held'; p.flyFrom = rodTip(); p.cast = resolvePt(s.cast); p.fly = 0; p.bite = 0; }
        t += dt; p.fly = Math.min(1, t / ROD_FLY);
        if (p.fly < 1) return false;
        fx('splash', p.cast); return true;
      } }; }
      return tween(p, s, ['bite']);
    }
    // The ship on the horizon: put it somewhere ("x": "L-10" to start it at the left edge).
    // "near": true sends it past much closer in, big enough to wave at.
    // "speed" (units a second) holds it there or slows it down; left out, it goes at its own pace.
    // "dir": -1 sails it right to left (default 1, left to right); "which": 2 is the second ship,
    // the one only a story brings on ("livery": "red" or "grey"; the first is grey).
    case 'ship': return once(() => {
      const sh = s.which === 2 ? W.ship2 : W.ship;
      sh.x = typeof s.x === 'number' ? s.x : resolveX(s.x); sh.near = s.near ? 1 : 0; sh.speed = s.speed ?? (s.which === 2 ? 2.5 : null);
      sh.dir = s.dir || 1; sh.sink = 0; sh.tilt = 0; sh.hidden = false; if (s.livery) sh.livery = s.livery;
    });
    // Wilson fires his flare gun (see the aim and fire anims): a red flare climbs high and bursts;
    // with "text" it writes those words across the sky. The block lasts until it bursts.
    case 'flare': {
      const T = s.time || 1.5;
      return { update(dt) {
        if (!started) { started = true; const m = gunMuzzle(); launchShell({ kind: 'flare', x: m.x, y: m.y, vx: (g.dir || 1) * 6, top: view.top + (s.height ?? 32), time: T, text: s.text }); fx('smoke', m); W.parts.push({ k: 'flash', x: m.x, y: m.y, life: 0.15, max: 0.15 }); }
        t += dt; return t >= T;
      } };
    }
    // His face: "is" happy, sad, angry, surprised or exhausted (expressions.js), or null; with
    // "for" it lasts that long, otherwise until changed.
    case 'expression': return once(() => { g.expr = s.is || null; g.exprUntil = s.is && s.for ? W.t + s.for : null; });
    // A quick change behind the palm: he ducks behind the trunk, arms, legs and clothes fly out
    // either side for "for" seconds, and he steps out ("side": -1 left, 1 right) wearing "into":
    // an outfit name from OUTFITS (outfits.js), an outfit object, or null for his own clothes.
    case 'change': {
      const T = s.for || 3.2;
      return { update(dt) {
        if (!started) { started = true; W.changeFrom = W.outfit; g.away = true; g.x = stumpTop().x; startChange(T); fx('dust', { x: g.x, y: GROUND }); }
        t += dt; if (t < T) return false;
        if (g.hatBefore == null) g.hatBefore = W.hat;
        const want = params.get('outfit');   // testing: ?outfit=doctor dresses him in that instead
        W.outfit = s.into && want && OUTFITS[want] ? want : s.into ?? null; const o = outfitOf();
        W.hat = o && o.hat ? o.hat : g.hatBefore; if (!o) g.hatBefore = null;
        const side = s.side || -1;
        g.away = false; g.x = islandX(stumpTop().x + side * 13); g.dir = side;
        if (W.change) W.change.done = true;
        fx('sparkle', { x: g.x, y: GROUND - 16 });
        return true;
      } };
    }
    // Time flies: the scene turns to "night" or "day" mid-story (best behind a fade); the next
    // story goes back to the clock.
    case 'clock': return once(() => {
      // the day and night paintings have the palm in slightly different places: one leaning on it stays leaning
      const off = g.x - PALM_BASE.x, leaning = isSitting(g) && (Math.abs(off + PALM_LEAN) < 0.5 || Math.abs(off - PALM_LEAN_R) < 0.5);
      W.time = s.time === 'night' && ART.night ? 'night' : 'day'; const a = art(); HORIZON = a.horizonY; PALM_BASE.x = a.base.x;
      if (leaning) g.x = PALM_BASE.x + off;
    });
    // Fireworks from "from" (the ship, or a point): "count" rockets over "for" seconds; with
    // "text", the last one bursts into those words.
    case 'fireworks': {
      let next = 0, n = 0;
      return timed(null, (dt, tt) => {
        next -= dt;
        if (next <= 0 && n < (s.count || 6)) {
          n++; next = (s.for || 5) / (s.count || 6) * (0.6 + rnd() * 0.8);
          const sh = s.from === 'ship2' ? W.ship2 : W.ship, o = s.from === 'ship' || s.from === 'ship2' ? { x: sh.x + (rnd() - 0.5) * 10, y: HORIZON + 9 * (sh.near || 0) - 8 } : resolvePt(s.from);
          const last = n === (s.count || 6) && s.text;
          launchShell({ kind: 'rocket', x: o.x, y: o.y, vx: last ? 0 : (rnd() - 0.5) * 14, top: view.top + (last ? 30 : 18 + rnd() * 40), time: last ? 1.6 : 1 + rnd() * 0.5, text: last ? s.text : undefined });
        }
      });
    }
    case 'grow': return tween(W.props[s.what], { for: s.for, size: s.to }, ['size']);
    // "from" (a bolt out of a little cloud: "from": "cloud") and "small" go along to the effect.
    case 'fx': return once(() => { const at = Object.assign({}, typeof s.at === 'string' ? anchor(s.at) : resolvePt(s.at)); if (s.from) at.from = typeof s.from === 'string' ? anchor(s.from) : resolvePt(s.from); if (s.small) at.small = true; fx(s.kind, at); });
    case 'pickup': return once(() => { W.props[s.what].state = 'held'; W.props[s.what].water = null; });
    case 'put': return once(() => { const p = W.props[s.what], a = anchor(s.on); p.state = 'rest'; p.water = null; p.x = a.x; p.y = a.y - restHeight(p) + (p.kind === 'coconut' ? 0.5 : 0); });
    case 'show': return once(() => { const p = W.props[s.what]; p.state = 'rest'; p.water = null; if (s.at) { const a = resolvePt(s.at); p.x = a.x; p.y = a.y; } });
    case 'hide': return once(() => { if (W.props[s.what]) W.props[s.what].state = 'hidden'; if (W.animals[s.what]) W.animals[s.what].visible = false; });
    case 'dig': {
      // "with": "hands" on hands and knees, or "shovel" standing (the shovel turns up from nowhere)
      const h = W.props.hole, shovel = s.with === 'shovel'; let spawn = 0;
      return timed(() => {
        setAnim(g, shovel ? 'shovel' : 'dig');
        if (h.state === 'hidden') {
          const k = (shovel ? 7.2 : 12) * WILSON_SCALE;
          // no digging in the sea: on a smaller island he turns round and digs on the sand
          if (onSand(g.x + g.dir * k, 2) !== g.x + g.dir * k) { g.dir = -g.dir; updateWilson(0); }
          h.state = 'rest'; h.size = 0; h.x = g.x + g.dir * k; h.y = GROUND + 0.5;
        }
      }, dt => {
        h.size = Math.min(1, h.size + dt / s.for);
        spawn -= dt;
        // by hand, sand flies all the time; with the shovel, a puff where the blade bites (the
        // shovelful itself leaves the blade at the toss, see updateWilson)
        const c = (g.at % SHOVEL_T) / SHOVEL_T, bite = c > 0.26 && c < 0.5;
        if (spawn <= 0 && (!shovel || bite)) { spawn = shovel ? 0.1 : 0.12; fx('sand', { x: h.x, y: h.y - 1, vx: (shovel ? g.dir * 0.4 : -g.dir) * (25 + rnd() * 25) }); }
      });
    }
    // Moving the sea by hand: "with": "shovel" or "bucket", "what": "water" (flung far out to sea)
    // or "sand" (dug up and thrown onto the beach), while the island grows back to damage "to"
    // over "for" seconds. Impossible, of course.
    case 'scoop': {
      let from, last = -1;
      const bucket = s.with === 'bucket', period = bucket ? BAIL_T : SHOVEL_T, sand = s.what === 'sand';
      return timed(() => {
        from = W.island.damage; setAnim(g, bucket ? 'bail' : 'shovel');
        if (sand) { const h = W.props.hole; h.state = 'rest'; h.size = 0.2; h.x = g.x + g.dir * 7.2 * WILSON_SCALE; h.y = GROUND + 0.5; }
        g.scooping = !bucket; g.scoopWet = !sand;
      }, (dt, tt) => {
        W.island.damage = lerp(from, s.to ?? 0, s.for ? ease(clamp(tt / s.for, 0, 1)) : 1);
        const n = Math.floor((g.at - period * (bucket ? 0.55 : SHOVEL_TOSS)) / period);
        if (n > last && n >= 0) {
          last = n;
          const H = bucket ? g.rig.armR.e : shovelTip(g.rig), d = g.dir;
          if (sand) {
            // over his shoulder, landing on the new beach at the edge
            const e = shoreX(W.island.damage) + 2 + rnd() * 6;
            fx('fling', { what: 'sand', x: H.x, y: H.y - 2, vx: (e - H.x) / 0.95, vy: -82, floor: GROUND });
            const h = W.props.hole; h.size = Math.min(1.4, h.size + 0.06);
          } else fx('fling', { what: 'water', x: H.x + d * 4, y: H.y - 1, vx: d * (34 + rnd() * 16), vy: -48 - rnd() * 14, floor: SEA_Y + 1 });
        }
        if (!sand) {
          // he follows the water out as the beach grows, so the shovel or bucket stays in the sea
          const want = shoreX(W.island.damage) + 6;
          if (g.x > want) g.x += (want - g.x) * Math.min(1, dt * 1.5);
          if (rnd() < dt * 3) fx('splash', { x: g.x + g.dir * 9 * WILSON_SCALE, y: SEA_Y });
        }
      }, () => { g.scooping = false; g.scoopWet = false; });
    }
    // A swimmer circling someone: { "do": "circle", "who": "shark", "around": "wilson", "r": 24, "rTo": 12,
    // "time": 14 }. It orbits the spot (which may move: "wilson" follows him as he swims), passing in
    // front of him and behind ("depth": how far nearer and further, default 3), "r" easing to "rTo"
    // over the time, "speed" in turns a minute (default 13), "spin": -1 the other way round. Never over
    // the sand (it hugs the shore). "untilAshore": true ends it once Wilson stops swimming or is out of the water;
    // "exit": "L-30" then swims off to that x. "water" as for move.
    case 'circle': {
      const a = W.animals[s.who], dep = s.depth ?? 3, spin = s.spin ?? 1, w = (s.speed ?? 13) / 60 * TAU;
      const centre = () => typeof s.around === 'string' ? anchor(s.around) : resolvePt(s.around);
      let ang = 0, w0, off, from = null, leaving = null, lt = 0;
      return {
        update(dt) {
          if (!started) {
            started = true; w0 = s.water ?? a.water ?? SEA_Y; off = a.visible && a.water != null ? a.y - a.water : 6.5;
            // join the circle where it already is (or behind him, coming in from the left)
            const c = centre();
            if (a.visible) { ang = Math.atan2(clamp((a.water - w0) / dep, -1, 1), (a.x - c.x) / (s.r || 20)); from = { x: a.x, w: a.water ?? w0 }; }
            else ang = Math.PI * 0.9;
            a.visible = true; a.state = 'free'; a.water = w0;
          }
          t += dt;
          if (leaving) {
            lt += dt; const k = ease(clamp(lt / leaving.time, 0, 1));
            a.x = lerp(leaving.x0, leaving.x1, k); a.water = lerp(leaving.w, w0 + dep, k); a.y = a.water + off;
            a.dir = leaving.x1 > leaving.x0 ? 1 : -1; a.ang = 0; a.front = false;
            const q = keepAtSea(a.x, a.water); a.x = q.x;
            return k >= 1;
          }
          const u = s.time ? clamp(t / s.time, 0, 1) : 0, r = lerp(s.r ?? 20, s.rTo ?? s.r ?? 20, u), c = centre();
          ang += dt * w * spin;
          let x = c.x + Math.cos(ang) * r, wl = w0 + Math.sin(ang) * dep;
          if (from) { const k = ease(clamp(t / 1.2, 0, 1)); x = lerp(from.x, x, k); wl = lerp(from.w, wl, k); if (k >= 1) from = null; }
          const q = keepAtSea(x, wl); x = q.x;
          if (Math.abs(x - a.x) > 0.01) a.dir = x > a.x ? 1 : -1;
          a.x = x; a.water = wl; a.y = wl + off; a.ang = 0;
          a.front = Math.sin(ang) > 0;   // the near half of the circle: drawn in front of him
          const over = (s.time != null && t >= s.time) || (s.untilAshore && t > 1 && (!wilsonWet() || W.wilson.anim !== 'swim'));
          if (!over) return false;
          if (s.exit == null) { a.front = false; return true; }
          const x1 = resolveX(s.exit);
          leaving = { x0: a.x, x1, w: a.water, time: s.exitTime ?? Math.max(1.5, Math.abs(x1 - a.x) / 30) };
          return false;
        }
      };
    }
    case 'move': {
      // A prop can be moved along a path too: it rolls as it goes, and "float": true leaves it
      // bobbing in the sea (drawn half under water).
      if (W.props[s.who]) {
        const p = W.props[s.who]; let pts, px;
        return {
          update(dt) {
            if (!started) { started = true; pts = s.path.map(resolvePt); p.state = 'moving'; p.water = s.float ? true : null; px = pts[0].x; }
            t += dt;
            const u = clamp(t / s.time, 0, 1), n = pts.length - 1, f = u * n, i = Math.min(n - 1, Math.floor(f)), k = f - i;
            const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n, i + 2)];
            p.x = cr(p0.x, p1.x, p2.x, p3.x, k); p.y = cr(p0.y, p1.y, p2.y, p3.y, k);
            p.rot = (p.rot || 0) + (p.x - px) / (p.kind === 'ball' ? 5 : 3) * (s.float ? 0.15 : 1); px = p.x;
            if (u >= 1) { p.state = s.float ? 'float' : 'rest'; return true; }
            return false;
          }
        };
      }
      const a = W.animals[s.who]; let pts, grabbed = false;
      return {
        update(dt) {
          if (!started) { started = true; pts = s.path.map(resolvePt); a.visible = true; a.state = 'free'; a.x = pts[0].x; a.y = pts[0].y; if ('water' in a) a.water = s.water ?? null; }
          t += dt;
          const u = clamp(t / s.time, 0, 1), n = pts.length - 1, f = u * n, i = Math.min(n - 1, Math.floor(f)), k = f - i;
          const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n, i + 2)];
          const nx = cr(p0.x, p1.x, p2.x, p3.x, k), ny = cr(p0.y, p1.y, p2.y, p3.y, k);
          if (Math.abs(nx - a.x) > 0.01) a.dir = nx > a.x ? 1 : -1;
          // Swimmers (with a waterline) point along their path and splash where they break the surface.
          if (a.water != null) {
            if (Math.hypot(nx - a.x, ny - a.y) > 0.01) a.ang = Math.atan2(ny - a.y, Math.abs(nx - a.x));
            if ((a.y - a.water) * (ny - a.water) < 0) fx('splash', { x: nx, y: a.water });
          }
          a.x = nx; a.y = ny;
          // a swimmer never crosses the beach: where the path runs over sand it hugs the shore instead
          // (s.land: true lets one come ashore on purpose)
          if (a.water != null && !s.land) {
            const q = keepAtSea(a.x, a.water);
            if (q.x !== a.x) { a.x = q.x; a.rerouted = true; }
          }
          if (s.grab && !grabbed && f >= (s.grabAt || 0)) { grabbed = true; W.props[s.grab].state = s.who; W.props[s.grab].water = null; if (s.who === 'gull') fx('feathers', { x: nx, y: ny }); }
          if (u >= 1) { if (s.exit) { a.visible = false; if (grabbed) W.props[s.grab].state = 'hidden'; } return true; }
          return false;
        }
      };
    }
    // Ease numbers on a prop, an animal or Wilson ("what": "wilson") over "for"; anything else is set
    // at the start: { "do": "tweak", "what": "lifeboat", "sink": 1, "for": 2 }, { "what": "hog", "pose": "beg" }.
    case 'tweak': {
      const o = s.what === 'wilson' ? g : s.what === 'ship' ? W.ship : s.what === 'ship2' ? W.ship2 : s.what === 'palm' ? W.palm : W.props[s.what] || W.animals[s.what];
      const keys = Object.keys(s).filter(k => !['do', 'what', 'for'].includes(k));
      const nums = keys.filter(k => typeof s[k] === 'number');
      for (const k of keys) if (!nums.includes(k)) o[k] = s[k];
      return tween(o, s, nums);
    }
    // What Wilson wears on his head: "captain", "sunhat", "hair"...
    case 'hat': return once(() => { W.hat = s.kind; });
    // Wilson sits in a boat (a prop) and goes where it goes; "what": null gets him out again.
    case 'board': return once(() => { g.ride = s.what || null; if (!s.what) { g.y = GROUND; } else { setAnim(g, 'sitIdle'); if (W.props[s.what].kind !== 'sleigh' && (W.props[s.what].kind !== 'ark' || W.props[s.what].water)) fx('splash', { x: g.x, y: SEA_Y }); } });
    // Fade the screen to black ("to": 1) and back ("to": 0).
    case 'fade': return once(() => { fadeTarget = s.to ?? 1; });
    // The crab clamps on: to his nose (the default) or, with "to": "wilson.seat", the seat of his shorts.
    case 'attach': return once(() => { const a = W.animals[s.who], seat = s.to === 'wilson.seat'; a.state = seat ? 'seat' : 'nose'; a.snap = 1; fx('bonk', anchor(seat ? 'wilson.seat' : 'wilson.nose')); });
    case 'detach': return once(() => { const a = W.animals[s.who]; a.state = 'fall'; a.vy = -30; a.snap = 0; });
    default:
      if (EXTRA_BLOCKS[s.do]) return EXTRA_BLOCKS[s.do](s);   // blocks other files add (holidays.js)
      console.warn('Unknown block', s); return once(() => {});
  }
}
// Ease some numbers of obj from where they are to the block's values over s.for seconds.
function tween(obj, s, keys) {
  let t = 0, from = null;
  return {
    update(dt) {
      if (!from) { from = {}; for (const k of keys) from[k] = obj[k] || 0; }
      t += dt; const e = s.for ? ease(clamp(t / s.for, 0, 1)) : 1;
      for (const k of keys) if (s[k] != null) obj[k] = lerp(from[k], s[k], e);
      return !s.for || t >= s.for;
    }
  };
}
/* ------------------------------------------- composite blocks: nap and fish */
// These expand into ordinary blocks, so a story can drop in a whole nap or fishing trip in one line
// and run other blocks alongside it in a "together".
// { "do": "nap", "at": 157, "for": [6, 10], "face": "left", "wake": true }: he walks to "at" (the
// palm's shade by default), sits down and sleeps with a Zzz for "for" seconds, then wakes and sits a
// moment. "wake": false leaves him asleep for whatever comes next. Already asleep, he just sleeps on.
function napBlocks(s) {
  const g = W.wilson, asleep = g.anim === 'sleep';
  // already sitting against the palm (and that is where the nap is): he just nods off
  const there = s.at == null && isSitting(g) && g.dir === -1 && Math.abs(g.x - (PALM_BASE.x - PALM_LEAN)) < 1;
  return [
    ...(asleep || there ? [] : [
      { do: 'rise' },
      s.at == null ? { do: 'walk', to: 'palm', offset: -PALM_LEAN } : { do: 'walk', to: s.at },
      { do: 'face', dir: s.face || 'left' },
      { do: 'anim', anim: 'sitDown', for: 0.6 }
    ]),
    { together: [{ do: 'anim', anim: 'sleep' }, { do: 'say', kind: 'zzz', for: s.for ?? [6, 10] }] },
    ...(s.wake === false ? [] : [{ do: 'anim', anim: 'wake', for: 0.8 }, { do: 'anim', anim: 'sitIdle', for: [1, 2] }])
  ];
}
// { "do": "fish", "at": 92, "for": [4, 8], "catch": "random" }: he walks to the water's edge ("at",
// default a spot near the shore), casts and watches the float for "for" seconds. Then a bite, he
// reels in and "catch" decides what comes up: "fish" (into his hand, and the island's fish count
// goes up), "boot" (thrown back with feeling), "nothing" (a shrug), or "random" (the default: about
// half the time a fish). "catch": "none" skips the bite and leaves the line out, so the story can
// carry on with its own rod blocks (bite, reel, and "rod" with "cast": null to reel in).
const FISH_CAST = { at: 'wilson', dx: -46, dy: 15 };
function fishBlocks(s) {
  let c = s.catch || 'random';
  if (c === 'random') { const r = Math.random(); c = r < 0.45 ? 'fish' : r < 0.725 ? 'boot' : 'nothing'; }
  const start = [
    { do: 'rise' },
    { do: 'fetch', what: 'rod', back: false },   // out of the briefcase (stash.js)
    { do: 'walk', to: s.at ?? { random: [89, 96] } },
    { do: 'face', dir: 'left' },
    // the line goes out as the rod whips forward (the cast anim's forward swing starts at 0.3 s)
    { together: [{ do: 'anim', anim: 'cast', for: 0.8 }, { then: [{ do: 'wait', for: 0.36 }, { do: 'rod', cast: FISH_CAST }] }] },
    { do: 'anim', anim: 'fish', for: s.for ?? [4, 8] }
  ];
  if (c === 'none') return start;
  const splash = { at: 'wilson', dx: -45, dy: 14 };
  const ending = {
    fish: [
      { do: 'drop', what: 'fish', from: 'bob', onto: 'wilson.hand', time: 0.7, catch: true },
      { do: 'rod', cast: null },
      { do: 'anim', anim: 'cheer', for: 1.4 },
      { do: 'set', values: { fish: { add: 1 } } },
      { do: 'stow', what: 'rod' }
    ],
    boot: [
      { do: 'drop', what: 'boot', from: 'bob', onto: 'wilson.hand', time: 0.7, catch: true },
      { do: 'rod', cast: null },
      { do: 'stow', what: 'rod' },
      { do: 'face', dir: 'camera' },
      { do: 'anim', anim: 'stare', for: 1.6 },
      { together: [{ do: 'anim', anim: 'ouch', for: 1.2 }, { do: 'say', kind: 'grawlix', for: 1.2 }] },
      { do: 'face', dir: 'left' },
      { together: [
        { do: 'anim', anim: 'windUp', for: 0.5 },
        { then: [{ do: 'wait', for: 0.35 }, { do: 'drop', what: 'boot', from: 'wilson.hand', onto: splash, time: 1, exit: true }] }
      ] },
      { do: 'fx', kind: 'splash', at: splash }
    ],
    nothing: [
      { do: 'rod', bite: 0, for: 0.3 },
      { do: 'anim', anim: 'fish', for: 2 },
      { do: 'rod', cast: null },
      { do: 'anim', anim: 'shrug', for: 1.4 },
      { do: 'stow', what: 'rod' }
    ]
  }[c] || [];
  return [...start, { do: 'rod', bite: 1, for: 0.3 }, { do: 'anim', anim: 'reel', for: 2.6 }, ...ending, { do: 'hide', what: 'rod' }];
}

function sequence(list) {
  let i = 0, cur = null;
  return {
    update(dt) {
      while (i < list.length) {
        if (!cur) cur = build(list[i]);
        if (!cur.update(dt)) return false;
        cur = null; i++; dt = 0;
      }
      return true;
    }
  };
}
// { "if": {condition}, "then": [...], "else": [...] }: the condition (see story.js) is checked
// when the block is reached, so it sees changes made earlier in the same episode.
function branch(s) {
  let chosen = null;
  return { update(dt) { if (!chosen) chosen = sequence(conditionHolds(s.if) ? (s.then || []) : (s.else || [])); return chosen.update(dt); } };
}
function together(list) {
  const kids = list.map(build), done = kids.map(() => false);
  return { update(dt) { let all = true; kids.forEach((k, j) => { if (!done[j]) done[j] = k.update(dt); if (!done[j]) all = false; }); return all; } };
}

/* --------------------------------------------------------- episode registry */
// Episode files call castawayEpisode({...}) with a plain JSON object.
const EPISODES = [];
function castawayEpisode(ep) { leanOnPalm(ep.script); EPISODES.push(ep); }

/* ------------------------------------------------- sitting against the palm */
// Where he sits with his back against the trunk: PALM_LEAN units left of where it meets the sand,
// facing left (out to sea). The trunk is in a slightly different place by day and by night, and it
// does not move when the sea takes part of the island, so a spot by the palm is always measured
// from the palm itself, never written down as a number.
const PALM_LEAN = 11, PALM_LEAN_R = 12, PALM_NEAR = 26;
function palmStanding() { const p = W.palm; return !(p.gone || (p.fall || 0) > 0.05 || (p.grow ?? 1) < 0.9); }
// Where he should sit, by the palm, facing dir (-1 left, 1 right), so his back is on the trunk:
// PALM_LEAN left of it facing left (out to sea), or PALM_LEAN_R right of it facing right. Null when
// he is not by the palm (further than PALM_NEAR from it) or already there; walk: true when it is more
// than a shuffle (on the other side of the trunk, or a good few steps off).
function palmBackSpot(g, dir) {
  if (!dir || g.ride || g.away || !palmStanding()) return null;
  const d = g.x - PALM_BASE.x;
  if (Math.abs(d) > PALM_NEAR) return null;
  const x = dir < 0 ? PALM_BASE.x - PALM_LEAN : PALM_BASE.x + PALM_LEAN_R;
  if (Math.abs(g.x - x) < 0.3) return null;
  const across = Math.sign(d || -dir) !== Math.sign(x - PALM_BASE.x);
  return { x, walk: across || Math.abs(g.x - x) > 9 };
}
// Sitting down out on the open sand, facing left, with nothing there to sit by: he sits against the
// palm instead (Marco: "he should lean against the tree every time"). Returns 'free', 'forest' (Forest
// is right there with him: he comes along) or null when the spot is meant: something else is there
// (the fire, the goldfish bowl, a crate, a lantern, an animal...), he is at the water's edge
// (OPEN_SIT: too far from the palm, watching the sea) or wet, or not facing out to sea.
const OPEN_SIT = 62;
function openSit(g) {
  if (g.dir !== -1 || g.ride || g.away || wilsonWet() || !palmStanding()) return null;
  const d = PALM_BASE.x - g.x;
  if (d <= PALM_NEAR || d > OPEN_SIT) return null;
  let forest = false;
  for (const k in W.props) {
    const p = W.props[k];
    if (!p || !p.state || p.state === 'hidden' || p.state === 'palm' || Math.abs(p.x - g.x) > 24) continue;
    if (k === 'forest' && p.state === 'held') continue;   // in his hands: he brings him anyway
    if (k === 'forest' && p.state === 'rest' && !p.water) { forest = true; continue; }
    return null;
  }
  for (const k in W.animals) { const a = W.animals[k]; if (a.visible && Math.abs(a.x - g.x) < 32 && Math.abs(a.y - GROUND) < 20) return null; }
  return forest ? 'forest' : 'free';
}
// The blocks that take him (and Forest) from an open-sand sit to the palm, or null.
function sitAtPalm(g) {
  const ctx = openSit(g); if (!ctx) return null;
  const walk = { do: 'walk', to: 'palm', offset: -PALM_LEAN };
  if (ctx === 'free') return [walk];
  const fo = W.props.forest, off = fo.x - g.x;   // keep Forest where he was relative to Wilson
  return [{ do: 'pickup', what: 'forest' }, walk, { do: 'show', what: 'forest', at: { at: 'palm', dx: -PALM_LEAN + off, dy: -restHeight(fo) } }];
}
// Old scripts walk to a number near the palm (150, 156, 157...) and sit down facing left: that left
// him sitting a step or two in front of the trunk, not against it. Such a walk is pointed at the
// palm itself instead, and so is a nap there. Spots further off (by the fire, next to Forest) stay.
function leanOnPalm(list) {
  if (!Array.isArray(list)) return;
  const nearPalm = x => typeof x === 'number' && x >= 145 && x <= 168;
  list.forEach((b, i) => {
    if (!b || typeof b !== 'object') return;
    for (const k of ['then', 'else', 'together']) leanOnPalm(b[k]);
    if (b.do === 'nap' && nearPalm(b.at) && (b.face || 'left') === 'left') delete b.at;
    const f = list[i + 1], a = list[i + 2];
    if (b.do === 'walk' && nearPalm(b.to) && !b.offset && f && f.do === 'face' && f.dir === 'left'
      && a && a.do === 'anim' && ['sitDown', 'lounge', 'sleep', 'sitIdle'].includes(a.anim)) { b.to = 'palm'; b.offset = -PALM_LEAN; }
  });
}
