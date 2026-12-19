// Quiet island life: nothing much happens, and that is the point. These fill the time between the
// stories (see STORY_GAP in story.js) so the island breathes; passing gulls, ships and weather do
// the rest. Episode data: each object passed in is plain JSON.
castawayEpisode({
  "id": "palm-shade",
  "title": "In the Shade",
  "kind": "everyday",
  "quiet": true,
  "weight": 2.5,
  "script": [
    { "do": "rise" },
    { "do": "walk", "to": "palm", "offset": -11 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "sitDown", "for": 0.6 },
    { "do": "anim", "anim": "sitIdle", "for": [5, 9] },
    { "do": "anim", "anim": "lounge", "for": [8, 14] },
    { "if": { "variant": "think", "chance": 0.35 }, "then": [
      { "together": [ { "do": "anim", "anim": "lounge", "for": 2.4 }, { "do": "think", "icon": "boat", "for": 2.4 } ] }
    ] },
    { "if": { "variant": "doze", "chance": 0.4 }, "then": [
      { "do": "nap", "for": [8, 14] }
    ] },
    { "do": "anim", "anim": "sitIdle", "for": [3, 6] }
  ]
});
castawayEpisode({
  "id": "watch-the-waves",
  "title": "Watching the Waves",
  "kind": "everyday",
  "quiet": true,
  "weight": 1.5,
  "script": [
    { "do": "rise" },
    { "do": "walk", "to": { "random": [96, 112] }, "speed": 12 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "stare", "for": [4, 7] },
    { "if": { "chance": 0.5 }, "then": [ { "do": "anim", "anim": "stretch", "for": 1.6 } ] },
    { "do": "anim", "anim": "stare", "for": [3, 5] },
    { "if": { "chance": 0.5 }, "then": [ { "do": "anim", "anim": "shrug", "for": 1.4 } ] },
    { "do": "walk", "to": { "random": [125, 160] }, "speed": 12 },
    { "do": "anim", "anim": "idle", "for": 1 }
  ]
});
castawayEpisode({
  "id": "moonlit-doze",
  "title": "Dozing Off",
  "kind": "everyday",
  "quiet": true,
  "weight": 2,
  "time": "night",
  "script": [
    { "do": "nap", "for": [14, 24] },
    { "do": "anim", "anim": "sitIdle", "for": [4, 7] }
  ]
});
