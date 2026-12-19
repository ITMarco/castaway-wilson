'use strict';
/* Castaway Wilson - QA: the episode lint. ?qa=lint plays every episode flat out, unseen, and lists
   what breaks the illusion up close (?qa=lint&ep=fishing for one, &runs=3 to play each three times,
   since stories pick variants at random). tools/qa/lint.js runs the same thing headless for CI.

   What it looks for:
     error     the story threw, or never finished
     gear      a tool turned up in his hands with nothing to fetch it (shovel, bucket, paddle...)
     snap      "pickup" pulled a prop into his hand from further away than he can reach
     pop       "show" or "hide" made something appear or vanish in plain sight
     swimmer   a swimmer (shark, dolphin...) on the sand: the island's sand mask says its waterline is ashore
     route     a swimmer's scripted path crosses the beach, and the engine kept it at sea (worth a look)
     leftover  something still in his hand, or a visitor still on screen, after the story ended
   ?qa=mask plays the stories as normal with the sand mask over them (land in red, swimmers' waterline
   points as dots: green at sea, red ashore). Later phases add grip checks. */

const QA_STEP = 0.05, QA_MAX_T = 420;   // seconds of story time per episode before it counts as stuck
const QA_REACH = 6;                      // world units: further than this from his hand is a snap
const QA_LEVEL = { error: 3, gear: 2, snap: 2, swimmer: 2, route: 1, leftover: 1, pop: 1 };

// What the current step is, so a finding can say where in the story it happened.
let qaRun = null;
const qaBuild = build;
build = function (s) {   // eslint-disable-line no-global-assign
  if (qaRun && s && typeof s === 'object') qaWatchStep(s);
  return qaBuild(s);
};
function qaStepLabel(s) {
  if (!s) return '';
  const bits = ['do', 'what', 'who', 'anim', 'with', 'to'].filter(k => s[k] != null && typeof s[k] !== 'object').map(k => `${k}:${s[k]}`);
  return bits.join(' ') || Object.keys(s).join('/');
}
function qaFind(kind, msg) {
  const r = qaRun, key = kind + '|' + msg;
  if (r.seen.has(key)) { const f = r.seen.get(key); f.n++; return f; }
  const f = { kind, level: QA_LEVEL[kind] || 1, t: Math.round(r.t * 10) / 10, step: qaStepLabel(r.step), note: r.note || '', msg, n: 1 };
  r.seen.set(key, f); r.findings.push(f);
  return f;
}
function qaVisibleX(x) { return x > view.left - 2 && x < view.right + 2; }
function qaWatchStep(s) {
  const r = qaRun;
  if (s.comment) r.note = s.comment;
  if (!s.do || s.do === 'wait') return;
  r.step = s;
  if (s.do === 'pickup' && W.props[s.what] && !wantsGrab(s)) {   // a reach (stash.js) walks him over and bends
    const p = W.props[s.what], h = W.wilson.rig.armR.e;
    if (p.state !== 'hidden') {
      const d = Math.hypot(p.x - h.x, p.y - h.y);
      if (d > QA_REACH) qaFind('snap', `${s.what} jumps ${d.toFixed(0)} units into his hand`);
    } else qaFind('snap', `${s.what} appears in his hand from nowhere`);
  }
  // (a raft still inside its building cloud, flotsam not yet washed in or all used up, or the ghost
  // galleon melted away into the fog, can't be seen)
  const unseen = p => p && (p.building || (p.kind === 'flotsam' && (p.wash <= 0 || p.take >= 1)) || (p.kind === 'galleon' && p.fade >= 0.99));
  if ((s.do === 'show' || s.do === 'hide') && s.what && !unseen(W.props[s.what])) {
    const p = W.props[s.what], a = W.animals[s.what];
    if (s.do === 'show' && p && p.state === 'hidden') {
      const x = s.at ? resolvePt(s.at).x : p.x;
      if (qaVisibleX(x) && W.fade < 0.5) qaFind('pop', `${s.what} pops into view`);
    }
    if (s.do === 'hide' && W.fade < 0.5) {
      const x = p && p.state !== 'hidden' ? p.x : a && a.visible ? a.x : null;
      if (x != null && qaVisibleX(x)) qaFind('pop', `${s.what} vanishes in plain sight`);
    }
  }
}

const QA_GEAR_WORDS = { shovel: 'a shovel', bucket: 'a bucket', paddle: 'a paddle', binoculars: 'binoculars', flaregun: 'a flare gun', axe: 'an axe', blanket: 'a blanket' };

// Plays one episode to its end, unseen. Returns { id, findings, t }.
function qaLintEpisode(ep) {
  const keep = JSON.stringify(W.state);
  qaRun = { ep, t: 0, step: null, note: '', findings: [], seen: new Map(), gear: null };
  const r = qaRun;
  try {
    playEpisode(ep, { now: true });
    while (current === ep && r.t < QA_MAX_T) {
      updateWorld(QA_STEP); r.t += QA_STEP;
      if (current !== ep) break;
      const g = W.wilson, gear = g.pose && g.pose.gear;
      if (gear && gear !== r.gear && g.gearFrom !== 'carry') qaFind('gear', `${QA_GEAR_WORDS[gear] || gear} appears in his hands (anim ${g.anim})`);
      r.gear = gear || null;
      for (const k in W.animals) {
        const a = W.animals[k];
        if (!a.visible || a.water == null) continue;
        if (a.rerouted) { a.rerouted = false; qaFind('route', `${k}'s path crosses the beach (kept at sea)`); }
        if (a.y >= a.water - 3 && onLand(a.x, a.water)) {
          const f = qaFind('swimmer', `${k} is on the sand`);
          f.x0 = Math.min(f.x0 ?? a.x, a.x); f.x1 = Math.max(f.x1 ?? a.x, a.x);
          f.msg = `${k} is on the sand (x ${f.x0.toFixed(0)} to ${f.x1.toFixed(0)})`;
        }
      }
    }
    if (current === ep) qaFind('error', `still running after ${QA_MAX_T} s`);
    else {
      for (const k in W.props) if (W.props[k].state === 'held') qaFind('leftover', `${k} still in his hand when the story ends`);
      if (W.wilson.carry && !W.wilson.ride) qaFind('leftover', `${W.wilson.carry} still in his hand when the story ends (stow it)`);
    }
  } catch (e) {
    qaFind('error', String(e && e.stack || e).split('\n').slice(0, 3).join(' | '));
  }
  const out = { id: ep.id, title: ep.title || ep.id, t: Math.round(r.t), findings: r.findings.sort((a, b) => b.level - a.level || a.t - b.t) };
  qaRun = null;
  Object.assign(W.state, JSON.parse(keep));
  return out;
}

// ?qa=lint: every episode (or &ep=id), each &runs times, then a report on the page.
function startLint() {
  document.querySelectorAll('.ui').forEach(e => { e.style.display = 'none'; });
  const runs = clamp(Number(params.get('runs')) || 1, 1, 10);
  const only = params.get('ep'), eps = only ? EPISODES.filter(e => e.id === only) : EPISODES.slice();
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;inset:0;overflow:auto;background:#f6efe0;color:#203040;font:13px/1.45 Segoe UI,sans-serif;padding:18px 26px;z-index:9';
  document.body.appendChild(box);
  const results = [];
  let i = 0;
  const next = () => {
    if (i >= eps.length * runs) return done();
    const ep = eps[i % eps.length];
    box.textContent = `Linting ${ep.id} (${i + 1} of ${eps.length * runs})...`;
    results.push(qaLintEpisode(ep)); i++;
    setTimeout(next, 0);
  };
  const done = () => {
    // merge runs of the same episode
    const by = new Map();
    for (const r of results) {
      const m = by.get(r.id) || { id: r.id, title: r.title, t: 0, findings: [], keys: new Set() };
      m.t = Math.max(m.t, r.t);
      for (const f of r.findings) { const k = f.kind + '|' + f.msg; if (!m.keys.has(k)) { m.keys.add(k); m.findings.push(f); } }
      by.set(r.id, m);
    }
    const report = [...by.values()].map(({ keys, ...m }) => m);
    const totals = {};
    report.forEach(m => m.findings.forEach(f => { totals[f.kind] = (totals[f.kind] || 0) + 1; }));
    window.QA_RESULT = { runs, totals, episodes: report };
    const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
    const col = { error: '#b3261e', gear: '#a05a00', snap: '#a05a00', swimmer: '#a05a00', route: '#566', pop: '#566', leftover: '#566' };
    box.innerHTML = `<h2 style="margin:0 0 4px">Castaway Wilson: episode lint</h2>
      <p style="margin:0 0 12px">${report.length} episodes, ${runs} run(s) each. ${Object.entries(totals).map(([k, n]) => `<b style="color:${col[k]}">${k}</b> ${n}`).join(' &middot; ') || 'Nothing found.'}</p>` +
      report.map(m => `<h3 style="margin:14px 0 2px">${esc(m.title)} <small style="font-weight:normal;color:#789">${esc(m.id)}, ${m.t} s</small></h3>` +
        (m.findings.length ? '<table style="border-collapse:collapse">' + m.findings.map(f =>
          `<tr><td style="padding:1px 10px 1px 0;color:${col[f.kind]};font-weight:600">${f.kind}</td><td style="padding:1px 10px 1px 0;color:#789">${f.t} s</td><td style="padding:1px 10px 1px 0">${esc(f.msg)}${f.n > 1 ? ` <span style="color:#789">(${f.kind === 'swimmer' ? (f.n * QA_STEP).toFixed(1) + ' s' : f.n + 'x'})</span>` : ''}</td><td style="color:#789">${esc(f.step)}${f.note ? ' &middot; ' + esc(f.note) : ''}</td></tr>`).join('') + '</table>'
          : '<p style="margin:0;color:#3a7">clean</p>')).join('');
    document.body.dataset.ready = '1';
  };
  setTimeout(next, 50);
}

// ?qa=mask: the sand mask over the scene (drawn from render, see main.js).
let QA_MASK = false;
function drawLandOverlay(ctx) {
  const m = landPicture(); if (!m) return;
  ctx.save(); ctx.imageSmoothingEnabled = false;
  ctx.drawImage(m.canvas, m.X0, m.Y0, m.X1 - m.X0, m.Y1 - m.Y0);
  for (const k in W.animals) {
    const a = W.animals[k]; if (!a.visible || a.water == null) continue;
    ctx.beginPath(); ctx.arc(a.x, a.water, 1.2, 0, TAU); ctx.fillStyle = onLand(a.x, a.water) ? '#ff2020' : '#20e060'; ctx.fill();
    ctx.lineWidth = 0.3; ctx.strokeStyle = '#000'; ctx.stroke();
  }
  ctx.restore();
}

// ?qa=...: the checks instead of the screensaver (except mask, which is the screensaver plus the mask).
function startQA(mode) {
  if (mode === 'lint') startLint();
  else if (mode === 'mask') { QA_MASK = true; return false; }
  else startPoseSheet(mode, true);
  return true;
}
