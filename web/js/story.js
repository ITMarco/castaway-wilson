'use strict';
/* Castaway Wilson - story: the island's memory and the episode scheduler */
/* ==========================================================================
   The island remembers. W.state holds everything stories leave behind (a damaged
   island, an angry crab, a sunken lifeboat). Episodes change it with "set" blocks,
   check it with "if" blocks, and declare when they may play with "requires".
   The state is saved when an episode finishes, so an episode cut short by the
   screensaver closing simply happens again later.
   ========================================================================== */

// Every key a story may use, with its value on a brand-new island.
// A story may also use a key that is not listed here; it starts out as undefined.
const STATE_DEFAULTS = {
  hunger: 'normal',            // full, normal, hungry, starving
  weight: 'normal',            // skinny, normal, overweight, enormous
  energy: 'normal',            // exhausted, tired, normal, energetic
  island_damage: 0,            // 0 to 100 percent
  palm: 'healthy',             // healthy, damaged, missing, regrowing
  crabs: 'neutral',            // neutral, hostile, peaceful, allied, island_owners
  octopus: 'undiscovered',     // undiscovered, pet, assistant, manager, island_owner
  shark_romance: false,
  dolphin: false,
  lifeboat_destroyed: false,
  owner: 'wilson',             // wilson, crabs, octopus
  mood: 'calm',                // calm, grumpy (he got hurt and someone will pay), happy
  bonks: 0,                    // things that have landed on Wilson's head
  pinches: 0                   // times a crab has hung from his nose
};
const STATE_KEY = 'state';

// Bookkeeping kept next to the story state: how many episodes have played,
// and for each episode how often it played and when it last did.
function freshState() {
  return { v: 1, values: Object.assign({}, STATE_DEFAULTS), episodes: 0, played: {}, last: {}, recent: [] };
}
function loadState() {
  let s = null;
  try { s = JSON.parse(store.get(STATE_KEY) || 'null'); } catch (e) { s = null; }
  const f = freshState();
  if (!s || s.v !== 1) return f;
  return { v: 1, values: Object.assign(f.values, s.values), episodes: s.episodes || 0, played: s.played || {}, last: s.last || {}, recent: s.recent || [] };
}

/* ------------------------------------------------------------ test mode */
// Test mode never saves. It is on when the URL asks for a particular episode or state:
//   ?state=fresh                        a brand-new island
//   ?state=island_damage:50,crabs:hostile  start from saved state with these values set
//   ?state=reset                        wipe the saved state for good, then play normally
//   ?ep=x-marks-the-spot or ?ep=1       start with that episode, whatever its requirements
// The Control Panel preview window never saves either.
const STATE_PARAM = params.get('state');
const TEST = !!(STATE_PARAM && STATE_PARAM !== 'reset') || params.has('ep');
const SAVES = !TEST && !PREVIEW;
if (STATE_PARAM === 'reset') store.set(STATE_KEY, '');

function parseValue(v) {
  if (v === 'true') return true;
  if (v === 'false') return false;
  if (v !== '' && !isNaN(Number(v))) return Number(v);
  return v;
}
function initialState() {
  const s = STATE_PARAM === 'fresh' ? freshState() : loadState();
  if (STATE_PARAM && STATE_PARAM !== 'fresh' && STATE_PARAM !== 'reset') {
    for (const pair of STATE_PARAM.split(',')) {
      const i = pair.indexOf(':'); if (i > 0) s.values[pair.slice(0, i).trim()] = parseValue(pair.slice(i + 1).trim());
    }
  }
  return s;
}
const story = initialState();
W.state = story.values;

/* ------------------------------------------------------------ conditions */
// A condition is an object of key: test, and all tests must pass. A test is
//   a plain value        equal to it:            "crabs": "hostile", "dolphin": true
//   a list               one of them:            "weight": ["overweight", "enormous"]
//   a comparison string  compared as a number:   "island_damage": ">0", "bonks": ">=3"
//                        ("!=x" also works for words: "palm": "!=missing")
// Two special keys look at what has happened before instead of at the state:
//   "played": "id" or ["id", ...]    those episodes have played at least once
//   "unplayed": "id" or [...]        those episodes have never played
const listOf = v => Array.isArray(v) ? v : [v];
function testValue(have, want) {
  if (Array.isArray(want)) return want.some(w => testValue(have, w));
  if (typeof want === 'string') {
    const m = /^(>=|<=|!=|>|<)(.*)$/.exec(want);
    if (m) {
      const n = Number(m[2]), num = !isNaN(n) && m[2] !== '';
      const a = num ? Number(have || 0) : have, b = num ? n : m[2];
      switch (m[1]) { case '>': return a > b; case '>=': return a >= b; case '<': return a < b; case '<=': return a <= b; default: return a !== b; }
    }
  }
  return have === want;
}
function conditionHolds(cond) {
  if (!cond) return true;
  for (const key in cond) {
    if (key === 'played') { if (!listOf(cond.played).every(id => story.played[id])) return false; continue; }
    if (key === 'unplayed') { if (listOf(cond.unplayed).some(id => story.played[id])) return false; continue; }
    if (!testValue(W.state[key], cond[key])) return false;
  }
  return true;
}

/* ------------------------------------------------------------ changes */
// A "set" block's values: a plain value replaces, { "add": n } adds (and goes below 0 never).
// Changes show at once (W.state) and are remembered so they can be saved when the episode ends.
let pendingChanges = [];
function applyChange(values, key, change) {
  if (change && typeof change === 'object' && 'add' in change) values[key] = Math.max(0, Number(values[key] || 0) + change.add);
  else values[key] = change;
}
function setState(changes) {
  for (const key in changes) { applyChange(W.state, key, changes[key]); pendingChanges.push([key, changes[key]]); }
}

// The episode ended: write down that it played, and save its changes. The saved state is read
// again first, so two screens running at once each add their own episode instead of overwriting.
function finishEpisode(ep) {
  const changes = pendingChanges; pendingChanges = []; valuesAtStart = null;
  const s = SAVES ? loadState() : story;
  if (SAVES) for (const [key, change] of changes) applyChange(s.values, key, change);
  s.episodes++;
  s.played[ep.id] = (s.played[ep.id] || 0) + 1;
  s.last[ep.id] = s.episodes;
  s.recent = [ep.id, ...s.recent.filter(id => id !== ep.id)].slice(0, 6);
  if (SAVES) {
    store.set(STATE_KEY, JSON.stringify(s));
    Object.assign(story, s); W.state = story.values;
  }
}
// An episode that is cut short (N key, or another one picked) leaves no trace: its live changes are undone.
let valuesAtStart = null;
function beginEpisode() { pendingChanges = []; valuesAtStart = Object.assign({}, story.values); }
function abandonEpisode() {
  pendingChanges = [];
  if (valuesAtStart) { story.values = W.state = valuesAtStart; valuesAtStart = null; }
}

/* ------------------------------------------------------------ scheduler */
// Episode fields the scheduler reads (all optional except id):
//   "weight": 1        how likely it is picked, compared with the others that may play
//   "time": "night"    only at night ("day" only by day); leave out for either
//   "requires": {...}  a condition (see above) that must hold
//   "once": true       plays only once, ever
//   "saga": "crab", "part": 2   part of a story told in order: part 2 waits until part 1 has
//                      played, and each part plays once. Two parts of one saga never play
//                      back to back; ordinary episodes come in between.
//   "rest": 3          after playing, sit out this many episodes (default 2)
const sagaParts = {};
for (const ep of EPISODES) if (ep.saga) (sagaParts[ep.saga] = sagaParts[ep.saga] || []).push(ep);

function whyNot(ep) {
  if (ep.time && ep.time !== W.time) return 'wrong time of day';
  if ((ep.once || ep.saga) && story.played[ep.id]) return 'already played';
  if (ep.saga) {
    const earlier = sagaParts[ep.saga].filter(o => (o.part || 0) < (ep.part || 0));
    if (earlier.some(o => !story.played[o.id])) return 'earlier part of the saga first';
    const prev = EPISODES.find(o => o.id === story.recent[0]);
    if (prev && prev.saga === ep.saga) return 'saga just played';
  }
  if (!conditionHolds(ep.requires)) return 'requirements not met';
  const rest = Math.min(ep.rest ?? 2, EPISODES.length - 1);
  if (story.last[ep.id] != null && story.episodes - story.last[ep.id] < rest) return 'resting';
  return null;
}
function pickEpisode() {
  let pool = EPISODES.filter(ep => !whyNot(ep));
  // Nothing may play: relax the resting rule rather than stand still.
  if (!pool.length) pool = EPISODES.filter(ep => { const w = whyNot(ep); return !w || w === 'resting'; });
  if (!pool.length) pool = EPISODES.filter(ep => !ep.time || ep.time === W.time);
  if (!pool.length) pool = EPISODES;
  const total = pool.reduce((a, ep) => a + (ep.weight ?? 1), 0);
  let r = Math.random() * total;
  for (const ep of pool) { r -= ep.weight ?? 1; if (r <= 0) return ep; }
  return pool[pool.length - 1];
}
function findEpisode(key) {
  if (key == null || key === '') return null;
  return EPISODES.find(ep => ep.id === key) || EPISODES[clamp(Number(key) || 0, 0, EPISODES.length - 1)];
}
