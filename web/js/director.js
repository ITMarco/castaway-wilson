'use strict';
/* Castaway Wilson - director: anchors and action blocks */
/* ------------------------------------------------------ anchors */
function anchor(name) {
  const r = W.wilson.rig;
  switch (name) {
    case 'palm.top': return palmTop();
    case 'wilson.head': return { x: r.head.x, y: r.head.y - 3.5 * WILSON_SCALE };
    case 'wilson.nose': return { x: r.nose.x, y: r.nose.y };
    case 'wilson': return { x: W.wilson.x, y: GROUND };
    case 'anvil': return { x: W.anvil.x, y: W.anvil.y - 3.2 * 1.1 };
    case 'hole': return { x: W.props.hole.x, y: W.props.hole.y };
    case 'palm': return { x: PALM_BASE.x, y: GROUND };
    default: {
      if (W.props[name]) return { x: W.props[name].x, y: W.props[name].y };
      if (W.animals[name]) return { x: W.animals[name].x, y: W.animals[name].y };
      return { x: 160, y: GROUND };
    }
  }
}
function resolveX(x) {
  if (typeof x === 'number') return x;
  const m = /^([LR])([+-]\d+)?$/.exec(x);
  if (m) return (m[1] === 'L' ? view.left : view.right) + Number(m[2] || 0);
  return anchor(x).x;
}
function resolvePt(p) {
  if (Array.isArray(p)) return { x: resolveX(p[0]), y: p[1] };
  const a = anchor(p.at); return { x: a.x + (p.dx || 0), y: a.y + (p.dy || 0) };
}
const DIRS = { left: -1, right: 1, camera: 0 };
function cr(p0, p1, p2, p3, t) { const t2 = t * t, t3 = t2 * t; return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3); }

/* ---------------------------------------------- director: action blocks */
function build(s) {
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
    case 'place': return once(() => { g.x = s.x; g.dir = DIRS[s.face] ?? -1; setAnim(g, s.anim || 'idle', true); updateWilson(0); });
    case 'face': return once(() => {
      if (s.at) g.dir = Math.sign(resolveX(s.at) - g.x) || 1; else g.dir = DIRS[s.dir];
      g.from = null; updateWilson(0);
    });
    case 'anim': return timed(() => setAnim(g, s.anim));
    case 'say': case 'think': {
      const who = s.who || 'wilson';
      return timed(() => { W.bubbles[who] = { kind: s.do === 'think' ? 'thought' : (s.kind || 'speech'), icon: s.icon, text: s.text, t: 0, zt: 0 }; },
        null, () => { delete W.bubbles[who]; });
    }
    case 'walk': case 'run': {
      let tx;
      return {
        update(dt) {
          if (!started) {
            started = true;
            if (s.to === 'coconut' || (typeof s.to === 'string' && W.props[s.to])) {
              const c = anchor(s.to); const side = Math.sign(g.x - c.x) || 1; tx = c.x + side * (s.offset || 0);
            } else tx = resolveX(s.to) + (s.offset || 0);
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
            const target = anchor(s.onto);
            const from = s.from === 'sky' ? { x: target.x + 4, y: view.top - 12 } : anchor(s.from);
            x0 = from.x; y0 = from.y; vx = (target.x - x0) / T; vy = (target.y - y0 - 0.5 * G * T * T) / T;
            p.state = 'fly';
          }
          t = Math.min(T, t + dt);
          p.x = x0 + vx * t; p.y = y0 + vy * t + 0.5 * G * t * t; p.rot += dt * 6;
          if (t >= T) { p.state = 'bounce'; p.vx = (g.dir || 1) * 22; p.vy = -70; return true; }
          return false;
        }
      };
    }
    case 'fx': return once(() => fx(s.kind, anchor(s.at)));
    case 'pickup': return once(() => { W.props[s.what].state = 'held'; });
    case 'put': return once(() => { const p = W.props[s.what], a = anchor(s.on); p.state = 'rest'; p.x = a.x; p.y = a.y - coconutHalfHeight() + 0.5; });
    case 'show': return once(() => { const p = W.props[s.what]; p.state = 'rest'; if (s.at) { const a = resolvePt(s.at); p.x = a.x; p.y = a.y; } });
    case 'hide': return once(() => { if (W.props[s.what]) W.props[s.what].state = 'hidden'; if (W.animals[s.what]) W.animals[s.what].visible = false; });
    case 'dig': {
      const h = W.props.hole; let spawn = 0;
      return timed(() => {
        setAnim(g, 'dig');
        if (h.state === 'hidden') { h.state = 'rest'; h.size = 0; h.x = g.x + g.dir * 9 * WILSON_SCALE; h.y = GROUND + 0.5; }
      }, dt => {
        h.size = Math.min(1, h.size + dt / s.for);
        spawn -= dt;
        if (spawn <= 0) { spawn = 0.12; fx('sand', { x: h.x, y: h.y - 1, vx: -g.dir * (25 + rnd() * 25) }); }
      });
    }
    case 'move': {
      const a = W.animals[s.who]; let pts, grabbed = false;
      return {
        update(dt) {
          if (!started) { started = true; pts = s.path.map(resolvePt); a.visible = true; a.state = 'free'; a.x = pts[0].x; a.y = pts[0].y; }
          t += dt;
          const u = clamp(t / s.time, 0, 1), n = pts.length - 1, f = u * n, i = Math.min(n - 1, Math.floor(f)), k = f - i;
          const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n, i + 2)];
          const nx = cr(p0.x, p1.x, p2.x, p3.x, k), ny = cr(p0.y, p1.y, p2.y, p3.y, k);
          if (Math.abs(nx - a.x) > 0.01) a.dir = nx > a.x ? 1 : -1;
          a.x = nx; a.y = ny;
          if (s.grab && !grabbed && f >= s.grabAt) { grabbed = true; W.props[s.grab].state = s.who; fx('feathers', { x: nx, y: ny }); }
          if (u >= 1) { if (s.exit) { a.visible = false; if (grabbed) W.props[s.grab].state = 'hidden'; } return true; }
          return false;
        }
      };
    }
    case 'attach': return once(() => { const a = W.animals[s.who]; a.state = 'nose'; a.snap = 1; fx('bonk', anchor('wilson.nose')); });
    case 'detach': return once(() => { const a = W.animals[s.who]; a.state = 'fall'; a.vy = -30; a.snap = 0; });
    default: console.warn('Unknown block', s); return once(() => {});
  }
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
function castawayEpisode(ep) { EPISODES.push(ep); }
