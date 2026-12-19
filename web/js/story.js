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
  fish: 0,                     // fish caught and not yet eaten
  mood: 'calm',                // calm, grumpy (he got hurt and someone will pay), happy
  bonks: 0,                    // things that have landed on Wilson's head
  pinches: 0,                  // times a crab has hung from him (nose or seat)
  forest_met: false,           // Forest has washed up and has a face (washed-up.js); for this run only, see ARRIVALS
  goldfish: false,             // Santa's goldfish lives in its bowl on the beach (xmas-palm.js); for this run only
  mummy_gull: false,           // the gull Wilson taped up is out there, drifting (doctor-on-call.js)
  help_sent: false,            // his HELP! letter is out at sea in a bottle (bottle-help.js, bottle-deja-vu.js)
  hive: false,                 // a beehive hangs in the palm (honey-trap, wildlife.js)
  stings: 0,                   // bee stings, all on the behind
  sore_seat: 0,                // stories left before he can sit down again after a sting
  turtle_nest: false,          // a turtle's eggs are buried on the beach (turtle-night)
  turtles: 0                   // baby turtles he has seen safely to the sea
};
const STATE_KEY = 'state';
// Arrivals (Marco, 12-19): Forest and the goldfish are not on the island when the screensaver starts.
// One of the stories brings them (Washed Up, O Christmas Palm), and from then on they stay, in every
// story, until the screensaver stops. So these keys are never saved or loaded, and once true they
// stay true: an episode cut short does not take them away again (abandonEpisode).
// Marco, 12-19 later: a run may also START with them already there (no waiting for those stories),
// at the odds below. A run that starts without one stays without until its arrival story has played.
const ARRIVALS = ['forest_met', 'goldfish'];
const ARRIVAL_ODDS = { forest_met: 0.6, goldfish: 0.5 };   // chance a run starts with Forest / the goldfish
function saveState(s) {
  const values = Object.assign({}, s.values);
  for (const k of ARRIVALS) delete values[k];
  store.set(STATE_KEY, JSON.stringify(Object.assign({}, s, { values })));
}

// Bookkeeping kept next to the story state: how many episodes have played,
// and for each episode how often it played and when it last did.
function freshState() {
  return { v: 1, values: Object.assign({}, STATE_DEFAULTS), episodes: 0, played: {}, last: {}, recent: [], kinds: {}, lastSpecial: null };
}
function loadState() {
  let s = null;
  try { s = JSON.parse(store.get(STATE_KEY) || 'null'); } catch (e) { s = null; }
  const f = freshState();
  if (!s || s.v !== 1) return f;
  // each run starts without Forest and the goldfish, whatever an older save says (see ARRIVALS)
  if (s.values) for (const k of ARRIVALS) delete s.values[k];
  // Saves from before everyday activities counted "last" in all episodes, not per kind: start that afresh.
  if (!s.kinds) s.last = {};
  return { v: 1, values: Object.assign(f.values, s.values), episodes: s.episodes || 0, played: s.played || {}, last: s.last || {}, recent: s.recent || [],
    kinds: s.kinds || {}, lastSpecial: s.lastSpecial || null };
}

/* ------------------------------------------------------------ test mode */
// Test mode never saves. It is on when the URL asks for a particular episode or state:
//   ?state=fresh                        a brand-new island
//   ?state=island_damage:50,crabs:hostile  start from saved state with these values set
//   ?state=reset                        wipe the saved state for good, then play normally
//   ?ep=x-marks-the-spot or ?ep=1       start with that episode, whatever its requirements
//   ?menu=1                             the story picker (M key) is open at start
// The Control Panel preview window never saves either.
const STATE_PARAM = params.get('state');
const TEST = !!(STATE_PARAM && STATE_PARAM !== 'reset') || params.has('ep') || params.has('qa') || MENU;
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
  // Forest and the goldfish: there from the start, or not yet (ARRIVAL_ODDS). ?state=forest_met:false
  // (or :true) fixes it; ?state=fresh rolls the dice like a real start.
  for (const k of ARRIVALS) if (!new RegExp('(^|,)\\s*' + k + '\\s*:').test(STATE_PARAM || '')) s.values[k] = Math.random() < ARRIVAL_ODDS[k];
  // Every session starts on the whole island: a washout left over from last time (the drought
  // ends with island_damage 50) is put right overnight. Saved, or the next finished episode would
  // read the old damage back from storage. ?state=island_damage:50 still starts on a damaged island.
  if (!/(^|,)\s*island_damage\s*:/.test(STATE_PARAM || '') && s.values.island_damage) {
    s.values.island_damage = 0;
    if (SAVES) saveState(s);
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
// Some keys are facts about the world rather than story state:
//   "time": "day"/"night", "tide": "high"/"low", "season": "winter"/"spring"/"summer"/"autumn",
//   "holiday": "christmas"/"newyear"/"halloween"/"valentine"/"kingsday"/"sinterklaas"/"easter"/
//   "carnival"/"pancake"/"aprilfools"/"midsummer"/"leapday"/"stmaarten"/"liberation"/"mothersday"/
//   "fathersday"/"spring"/"school"/"friday13"/"none", "month": 1..12
// And "chance": 0.3 passes that often (use it in "if" blocks for variety, not in "requires").
// "variant": "name" labels an "if" for testing: with ?variant=name in the URL that branch is taken
// (and every other labelled one skipped) whatever its chance; without it, "variant" is ignored.
// ?date=2026-12-24 pretends it is that day, to test holidays.
function today() { const d = params.get('date'); return d && !isNaN(Date.parse(d)) ? new Date(d + 'T12:00') : new Date(realNow()); }
// King's Day (Koningsdag): 27 April, or the 26th when the 27th is a Sunday, and the week before it
// (Marco, 12-18): "holiday": "kingsday" holds from 7 days before up to the day itself.
function kingsDay(d) {
  if (d.getMonth() !== 3) return false;
  const day = new Date(d.getFullYear(), 3, 27).getDay() === 0 ? 26 : 27;
  return d.getDate() >= day - 7 && d.getDate() <= day;
}
// More days for seasonal stories (seasons.js). Easter by the Gregorian computus; Carnival (carnaval)
// runs from the Saturday to the Tuesday before Ash Wednesday, 46 days before Easter.
function easterSunday(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(y, month - 1, day);
}
// The nth Sunday of a month (n from 1), for Mother's Day (2nd Sunday of May) and Father's Day (3rd of June).
function nthSunday(y, m, n) { const first = new Date(y, m - 1, 1), d = 1 + (7 - first.getDay()) % 7; return new Date(y, m - 1, d + 7 * (n - 1)); }
function seasonalHoliday(d) {
  const m = d.getMonth() + 1, day = d.getDate(), y = d.getFullYear();
  const at = new Date(y, m - 1, day), days = o => Math.round((at - o) / 864e5);
  const e = days(easterSunday(y));
  if (e >= -2 && e <= 1) return 'easter';            // Good Friday to Easter Monday
  if (m === 2 && day === 29) return 'leapday';
  if (e === -47) return 'pancake';                   // Shrove Tuesday: pancakes (the last day of carnival)
  if (e >= -50 && e <= -48) return 'carnival';       // Saturday to Monday before Ash Wednesday
  if ((m === 11 && day >= 20) || (m === 12 && day <= 5)) return 'sinterklaas';   // from the steamboat to pakjesavond
  if (m === 2 && day >= 10 && day <= 14) return 'valentine';
  if (m === 4 && day === 1) return 'aprilfools';
  if (m === 11 && (day === 10 || day === 11)) return 'stmaarten';               // Sint Maarten, the evening of the 11th
  if (m === 5 && day === 5) return 'liberation';                                // Bevrijdingsdag
  const mum = days(nthSunday(y, 5, 2)), dad = days(nthSunday(y, 6, 3));
  if (mum >= -2 && mum <= 0) return 'mothersday';                               // the weekend up to the Sunday
  if (dad >= -2 && dad <= 0) return 'fathersday';
  if (m === 6 && day >= 20 && day <= 24) return 'midsummer';
  if (m === 3 && (day === 20 || day === 21)) return 'spring';                    // the first day of spring
  if (m === 9 && day <= 7 && d.getDay() >= 1 && d.getDay() <= 5) return 'school';   // the first school week
  if (day === 13 && d.getDay() === 5) return 'friday13';
  return 'none';
}
function facts() {
  const d = today(), m = d.getMonth() + 1, day = d.getDate();
  const season = [0, 'winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'][m];
  const holiday = (m === 12 && day >= 18 && day <= 26) ? 'christmas' : ((m === 12 && day === 31) || (m === 1 && day === 1)) ? 'newyear'
    : (m === 10 && day >= 25) ? 'halloween' : kingsDay(d) ? 'kingsday' : seasonalHoliday(d);
  return { time: desiredTime(), tide: currentTide(), season, holiday, month: m };
}
const FACT_KEYS = ['time', 'tide', 'season', 'holiday', 'month'];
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
let forcedVariant = params.get('variant');   // the story picker's variant buttons set it too
function conditionHolds(cond) {
  if (!cond) return true;
  const forced = forcedVariant;
  if (forced && cond.variant) { if (cond.variant !== forced) return false; cond = Object.assign({}, cond); delete cond.chance; }
  for (const key in cond) {
    if (key === 'variant') continue;
    if (key === 'played') { if (!listOf(cond.played).every(id => story.played[id])) return false; continue; }
    if (key === 'unplayed') { if (listOf(cond.unplayed).some(id => story.played[id])) return false; continue; }
    if (key === 'chance') { if (Math.random() >= cond.chance) return false; continue; }
    if (FACT_KEYS.includes(key)) { if (!testValue(facts()[key], cond[key])) return false; continue; }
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
  for (const k of ARRIVALS) s.values[k] = !!W.state[k];   // this run's, never read back from storage
  s.episodes++;
  const kind = kindOf(ep);
  s.kinds[kind] = (s.kinds[kind] || 0) + 1;
  s.played[ep.id] = (s.played[ep.id] || 0) + 1;
  s.last[ep.id] = s.kinds[kind];
  if (kind === 'special') s.lastSpecial = ep.id;
  lasted[ep.id] = W.t - episodeStart;
  if (!isQuiet(ep)) { lastSpecialAt = W.t; gapNeed = null; }   // the quiet time starts when it ENDS
  s.recent = [ep.id, ...s.recent.filter(id => id !== ep.id)].slice(0, 6);
  if (typeof soreSeatTick === 'function') soreSeatTick(ep, s.values);   // a bee-stung behind heals one story at a time (wildlife.js)
  if (SAVES) {
    saveState(s);
    Object.assign(story, s); W.state = story.values;
  }
}
// An episode that is cut short (N key, or another one picked) leaves no trace: its live changes are undone.
let valuesAtStart = null;
function beginEpisode() { pendingChanges = []; valuesAtStart = Object.assign({}, story.values); episodeStart = W.t; }
let episodeStart = 0;
const lasted = {};   // how long each episode took last time (s), so a wait is filled with things that fit
function abandonEpisode() {
  pendingChanges = [];
  // ...except an arrival: once Forest or the goldfish has turned up, they stay (see ARRIVALS)
  const arrived = ARRIVALS.filter(k => W.state[k]);
  if (valuesAtStart) { story.values = W.state = valuesAtStart; valuesAtStart = null; }
  for (const k of arrived) W.state[k] = true;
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
//   "rest": 3          after playing, sit out this many others of its kind (default 2)
//   "kind": "everyday" a short bit of island life between the stories (see world.js)
//   "fade": true       always start after a fade through black
//   "urgent": true     plays after just one everyday activity once it may (putting the island right)
const kindOf = ep => ep.kind === 'everyday' ? 'everyday' : 'special';
// Pacing (Marco's cadence, 12-19): a story, then two to four little stories, then the next story:
//   story, 30-60 s of island life, small story, 30-60 s, small story (... SMALL_RUN of them), 60 s, story ...
// "Island life" is the QUIET everyday activities ("quiet": true: a stroll, fishing, a nap...); a little
// story is any other everyday one (a crab, a butterfly, a pelican), with no title card. Each wait is
// timed from the END of the last story and filled with quiet activities (at least one). ?gap=1 (minutes)
// sets every wait to that for testing; ?gap=0 drops them.
const SMALL_RUN = [2, 4], SMALL_GAP = [30, 60], STORY_GAP = 60, GAP_SLACK = 10;   // seconds
const GAP_PARAM = params.get('gap'), GAP_FIXED = GAP_PARAM != null && !isNaN(Number(GAP_PARAM)) ? Number(GAP_PARAM) * 60 : null;
const isQuiet = ep => ep.kind === 'everyday' && !!ep.quiet;
// smallLeft: little stories still to come before the next big one; sinceSpecial: quiet activities since the last story
let smallLeft = 0, sinceSpecial = 0, lastSpecialAt = null, gapNeed = null;
function nextGap() { return GAP_FIXED ?? (smallLeft > 0 ? lerp(SMALL_GAP[0], SMALL_GAP[1], Math.random()) : STORY_GAP); }
// Seconds of island life still to go before the next story may play (0: it may).
function quietLeft() {
  if (gapNeed == null) gapNeed = nextGap();
  return Math.max(0, gapNeed - (W.t - (lastSpecialAt ?? 0)));
}
const sagaParts = {};
for (const ep of EPISODES) if (ep.saga) (sagaParts[ep.saga] = sagaParts[ep.saga] || []).push(ep);

// Forest has to wash up (washed-up.js, which sets forest_met) before a story with him in its
// script may play. Placing him in "scene" alone does not count: he is simply not there yet.
const FOREST_DEBUT = 'washed-up';
const forestCast = new Map();
function usesForest(ep) {
  if (ep.id === FOREST_DEBUT) return false;
  if (!forestCast.has(ep)) forestCast.set(ep, JSON.stringify(ep.script || []).includes('"forest"'));
  return forestCast.get(ep);
}
// The goldfish's stories ask for it ("requires": { "goldfish": true }); the one that brings it sets it.
const usesGoldfish = ep => !!(ep.requires && ep.requires.goldfish === true);
const bringsGoldfish = ep => JSON.stringify(ep.script || []).includes('"goldfish":true');
const HOLIDAY_REST = 6;
function whyNot(ep) {
  if (ep.calendar && holidayEpisode() !== ep) return 'only on its day (holidays.js)';
  if (ep.time && ep.time !== desiredTime()) return 'wrong time of day';
  if (!W.state.forest_met && usesForest(ep)) return 'Forest has not washed up yet';
  if ((ep.once || ep.saga) && story.played[ep.id]) return 'already played';
  if (ep.saga) {
    const earlier = sagaParts[ep.saga].filter(o => (o.part || 0) < (ep.part || 0));
    if (earlier.some(o => !story.played[o.id])) return 'earlier part of the saga first';
    const prev = EPISODES.find(o => o.id === story.lastSpecial);
    if (prev && prev.saga === ep.saga) return 'saga just played';
  }
  if (!conditionHolds(ep.requires)) return 'requirements not met';
  // a story for a special day comes back at most every HOLIDAY_REST stories, however heavily it is weighted
  const minRest = ep.requires && ep.requires.holiday ? HOLIDAY_REST : 0;
  const kind = kindOf(ep), rest = Math.min(Math.max(ep.rest ?? 2, minRest), EPISODES.filter(o => kindOf(o) === kind).length - 1);
  if (story.last[ep.id] != null && (story.kinds[kind] || 0) - story.last[ep.id] < rest) return 'resting';
  return null;
}
function pickEpisode() {
  // Christmas Day and the turn of the year follow the real calendar, and nothing else plays then
  const h = holidayEpisode(); if (h) return h;
  // island life until the wait is over, then a little story or a big one (see the cadence above)
  const ok = EPISODES.filter(ep => !whyNot(ep));
  const specials = ok.filter(ep => kindOf(ep) === 'special'), quiet = ok.filter(isQuiet);
  const minors = ok.filter(ep => kindOf(ep) === 'everyday' && !isQuiet(ep));
  // (a few seconds short is close enough: a whole stroll more would overshoot by far more)
  const left = quietLeft(), storyDue = sinceSpecial >= 1 && left <= GAP_SLACK;
  let pool;
  if (!storyDue) {
    pool = quiet.length ? quiet : ok.filter(ep => kindOf(ep) === 'everyday');
    // near the end of a wait, something short enough to fit (going by how long it took last time)
    const fits = pool.filter(ep => lasted[ep.id] == null || lasted[ep.id] <= left + GAP_SLACK);
    if (fits.length) pool = fits;
  }
  else if (smallLeft > 0) pool = minors.length ? minors : specials.length ? specials : quiet;
  else pool = specials.length ? specials : minors.length ? minors : quiet;
  // "urgent": true (putting the island right) comes after one everyday activity, not a whole run
  const urgent = ok.filter(ep => ep.urgent);
  if (urgent.length && sinceSpecial >= 1) pool = urgent;
  // Nothing may play: relax the resting rule rather than stand still.
  if (!pool.length) pool = EPISODES.filter(ep => { const w = whyNot(ep); return !w || w === 'resting'; });
  // (still never Forest's or the goldfish's stories before they have arrived)
  if (!pool.length) pool = EPISODES.filter(ep => (!ep.time || ep.time === desiredTime()) && (W.state.forest_met || !usesForest(ep)) && (W.state.goldfish || !usesGoldfish(ep)));
  if (!pool.length) pool = EPISODES;
  const ep = weighted(pool);
  if (isQuiet(ep)) sinceSpecial++;
  else {
    sinceSpecial = 0;
    if (kindOf(ep) === 'special' && !ep.urgent) smallLeft = SMALL_RUN[0] + Math.floor(Math.random() * (SMALL_RUN[1] - SMALL_RUN[0] + 1));
    else if (smallLeft > 0) smallLeft--;
  }
  return ep;
}
function weighted(pool) {
  const total = pool.reduce((a, ep) => a + (ep.weight ?? 1), 0);
  let r = Math.random() * total;
  for (const ep of pool) { r -= ep.weight ?? 1; if (r <= 0) return ep; }
  return pool[pool.length - 1];
}
function findEpisode(key) {
  if (key == null || key === '') return null;
  return EPISODES.find(ep => ep.id === key) || EPISODES[clamp(Number(key) || 0, 0, EPISODES.length - 1)];
}
