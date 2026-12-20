/* ------------------------------------------------------------ story picker
 * M key (or the Stories button) opens a menu of every story, with a speed of 1x, 2x, 4x or 8x.
 * ?menu=1 opens it at start; the .exe does that, so testing is: start the .exe, pick a story.
 * A story picked here plays whatever its requirements (Forest, December, crabs...) at its own time
 * of day, and the menu comes back when it ends. Picker mode is test mode: nothing is saved.
 * Never in screensaver mode (?scr). */
const SPEEDS = [1, 2, 4, 8];
const menuEl = document.getElementById('menu');
let picked = null, timeBeforePick = null;

// Labelled branches of a story ("variant": "nap"), found in its script, for the variant buttons.
function variantsOf(ep) {
  const found = new Set();
  JSON.stringify(ep.script || [], (k, v) => { if (k === 'variant' && typeof v === 'string') found.add(v); return v; });
  return [...found];
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function buildMenu() {
  const button = ep => {
    const vars = variantsOf(ep);
    const when = ep.time ? ` · ${ep.time} only` : '';
    const chips = vars.length ? `<span class="vars">${[...vars, 'other'].map(v =>
      `<button type="button" class="chip" data-ep="${esc(ep.id)}" data-variant="${esc(v === 'other' ? 'none' : v)}">${esc(v)}</button>`).join('')}</span>` : '';
    return `<div class="ep"><button type="button" data-ep="${esc(ep.id)}"><span>${esc(ep.title || ep.id)}</span><small>${esc(ep.id)}${when}</small></button>${chips}</div>`;
  };
  // Each list A-Z by the title shown (case and accents ignored, "Day 2" before "Day 10"), so a story is easy to find.
  const byTitle = (a, b) => String(a.title || a.id).localeCompare(String(b.title || b.id), undefined, { sensitivity: 'base', numeric: true });
  const specials = EPISODES.filter(ep => kindOf(ep) === 'special').sort(byTitle);
  const everyday = EPISODES.filter(ep => kindOf(ep) !== 'special').sort(byTitle);
  menuEl.querySelector('.box').innerHTML =
    `<h2>Pick a story</h2><div class="muted">Click a story to play it; the menu comes back when it ends. Small buttons force a branch. ` +
    `Keys: M menu · Esc close · 1-4 speed · N next. Test mode: nothing is saved.</div>` +
    `<h3>Speed</h3><div class="row">${SPEEDS.map(s => `<button type="button" class="speed" data-speed="${s}">${s}x</button>`).join('')}` +
    `<button type="button" id="menuRandom">Let the island decide</button></div>` +
    `<h3>Stories (${specials.length})</h3><div class="eps">${specials.map(ep => button(ep)).join('')}</div>` +
    `<h3>Everyday (${everyday.length})</h3><div class="eps">${everyday.map(ep => button(ep)).join('')}</div>`;
  markSpeed();
}
function markSpeed() { menuEl.querySelectorAll('.speed').forEach(b => b.classList.toggle('on', Number(b.dataset.speed) === SPEED)); }
function setSpeed(s) { SPEED = s; markSpeed(); }
function openMenu() { buildMenu(); menuEl.classList.remove('off'); }
function closeMenu() { menuEl.classList.add('off'); }
function toggleMenu() { if (menuEl.classList.contains('off')) openMenu(); else closeMenu(); }

function restoreTime() {
  if (timeBeforePick !== null) { timeMode = timeBeforePick; timeBeforePick = null; }
}
function pickStory(id, variant) {
  const ep = EPISODES.find(e => e.id === id); if (!ep) return;
  restoreTime();
  forcedVariant = variant || null;
  // A day-only or night-only story is shown at its own time of day, for this story only.
  if (ep.time && ep.time !== desiredTime()) { timeBeforePick = timeMode; timeMode = ep.time; }
  // Stories with Forest in them need him washed up first; the picker skips that wait (not saved).
  if (usesForest(ep) && !W.state.forest_met) W.state.forest_met = true;
  picked = ep;
  closeMenu();
  playEpisode(ep, { now: true });
}

menuEl.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) { if (e.target === menuEl) closeMenu(); return; }
  e.stopPropagation();
  if (b.dataset.speed) setSpeed(Number(b.dataset.speed));
  else if (b.id === 'menuRandom') { restoreTime(); forcedVariant = null; picked = null; closeMenu(); nextEpisode(); }
  else if (b.dataset.ep) pickStory(b.dataset.ep, b.dataset.variant);
});

if (!SCR) {
  document.getElementById('btnMenu').addEventListener('click', toggleMenu);
  addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if (k === 'm') toggleMenu();
    else if (k === 'escape') closeMenu();
    else if (k >= '1' && k <= '4') setSpeed(SPEEDS[Number(k) - 1]);
  });
  // The picked story ended (or N skipped it): put the time of day back and show the menu again.
  setInterval(() => {
    if (picked && current !== picked) { picked = null; forcedVariant = params.get('variant'); restoreTime(); openMenu(); }
  }, 250);
  if (MENU) openMenu();
} else {
  document.getElementById('btnMenu').style.display = 'none';
}
