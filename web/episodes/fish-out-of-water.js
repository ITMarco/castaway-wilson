// Fish Out of Water: a squall rocks the bowl until the water is all over the beach and the goldfish
// is flapping on the bottom. Wilson runs to the sea and back with water in his cupped hands, again
// and again, and most of it runs out between his fingers on the way. Then he looks up at his hat.
// One hatful later the fish is swimming laps... and the hat goes back on his head, still wet.
// Needs the goldfish (state goldfish, from O Christmas Palm).
// Episode data: plain JSON.
castawayEpisode({
  "id": "fish-out-of-water",
  "title": "Fish Out of Water",
  "time": "day",
  "weight": 2,
  "requires": { "goldfish": true },
  "scene": { "hat": "captain", "props": { "forest": { "x": 210 }, "anvil": { "x": 222 } } },
  "script": [
    { "do": "place", "x": 150, "face": "left", "anim": "sitIdle" },
    { "do": "show", "what": "fishbowl", "at": [112, 133] },
    { "do": "tweak", "what": "fishbowl", "pose": "swim", "mood": null, "water": 1 },
    { "do": "wait", "for": 1.2 },

    { "comment": "a squall" },
    { "together": [
      { "do": "weather", "rain": 1, "dark": 0.55, "for": 2 },
      { "do": "shake", "strength": 1, "for": 6 },
      { "do": "tweak", "what": "fishbowl", "slosh": 1, "for": 1.6 },
      { "then": [ { "do": "wait", "for": 1.2 }, { "do": "tweak", "what": "fishbowl", "pose": "spin", "mood": "scared" }, { "do": "tweak", "what": "fishbowl", "water": 0.1, "for": 4.4 } ] },
      { "then": [ { "do": "anim", "anim": "startle", "for": 0.5 }, { "do": "anim", "anim": "eek", "for": 5.5 } ] }
    ] },
    { "together": [
      { "do": "weather", "rain": 0, "dark": 0, "for": 2.4 },
      { "do": "tweak", "what": "fishbowl", "slosh": 0, "for": 1.6 },
      { "do": "anim", "anim": "sitIdle", "for": 1.4 }
    ] },
    { "do": "tweak", "what": "fishbowl", "mood": "gasp" },
    { "together": [ { "do": "anim", "anim": "stare", "for": 1.6 }, { "do": "say", "who": "goldfish", "icon": "blubq", "for": 1.6 } ] },
    { "do": "rise" },
    { "do": "expression", "is": "surprised" },

    { "comment": "water! in his hands, at a run" },
    { "do": "run", "to": 92, "anim": "panic" },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "scoopUp", "for": 0.8 },
    { "do": "tweak", "what": "wilson", "cup": 1 },
    { "do": "face", "dir": "right" },
    { "do": "walk", "to": 120, "anim": "cupRun", "speed": 12 },
    { "do": "face", "dir": "left" },
    { "together": [ { "do": "anim", "anim": "cup", "for": 1 }, { "do": "tweak", "what": "wilson", "cup": 0, "for": 0.9 }, { "do": "tweak", "what": "fishbowl", "water": 0.13, "for": 1 } ] },
    { "do": "anim", "anim": "stare", "for": 1 },
    { "comment": "again" },
    { "do": "run", "to": 92, "anim": "panic" },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "scoopUp", "for": 0.8 },
    { "do": "tweak", "what": "wilson", "cup": 1 },
    { "do": "face", "dir": "right" },
    { "do": "walk", "to": 120, "anim": "cupRun", "speed": 13 },
    { "do": "face", "dir": "left" },
    { "together": [ { "do": "anim", "anim": "cup", "for": 1 }, { "do": "tweak", "what": "wilson", "cup": 0, "for": 0.9 }, { "do": "tweak", "what": "fishbowl", "water": 0.16, "for": 1 } ] },
    { "do": "expression", "is": "exhausted" },
    { "do": "anim", "anim": "pant", "for": 1.6 },

    { "comment": "then the penny drops (so does the hat)" },
    { "do": "think", "icon": "hatful", "for": 2.4 },
    { "do": "expression", "is": null },
    { "together": [
      { "do": "anim", "anim": "hatOn", "for": 0.7 },
      { "then": [ { "do": "wait", "for": 0.38 }, { "do": "hat", "kind": "hair" }, { "do": "tweak", "what": "hatful", "state": "held", "fill": 0, "pour": 0 } ] }
    ] },
    { "do": "anim", "anim": "cheer", "for": 0.8 },
    { "do": "run", "to": 92, "anim": "run" },
    { "do": "face", "dir": "left" },
    { "together": [ { "do": "anim", "anim": "scoopUp", "for": 0.8 }, { "then": [ { "do": "wait", "for": 0.4 }, { "do": "fx", "kind": "splash", "at": [86, 134] }, { "do": "tweak", "what": "hatful", "fill": 1 } ] } ] },
    { "do": "face", "dir": "right" },
    { "do": "walk", "to": 135, "speed": 11 },
    { "do": "face", "dir": "left" },
    { "together": [
      { "do": "anim", "anim": "pour", "for": 2.6 },
      { "then": [ { "do": "wait", "for": 0.3 }, { "do": "tweak", "what": "hatful", "pour": 1, "for": 0.6 } ] },
      { "then": [ { "do": "wait", "for": 0.6 }, { "do": "tweak", "what": "fishbowl", "water": 1, "for": 1.8 } ] }
    ] },
    { "do": "tweak", "what": "hatful", "pour": 0, "fill": 0, "for": 0.4 },

    { "comment": "saved" },
    { "do": "tweak", "what": "fishbowl", "pose": "spin", "mood": "happy" },
    { "together": [ { "do": "anim", "anim": "cheer", "for": 1.4 }, { "do": "fx", "kind": "sparkle", "at": { "at": "fishbowl", "dy": -6 } } ] },
    { "do": "tweak", "what": "fishbowl", "pose": "swim" },
    { "comment": "and the hat goes back where it belongs" },
    { "together": [
      { "do": "anim", "anim": "hatOn", "for": 0.7 },
      { "then": [ { "do": "wait", "for": 0.38 }, { "do": "tweak", "what": "hatful", "state": "hidden" }, { "do": "hat", "kind": "captain" }, { "do": "tweak", "what": "wilson", "wetHead": 1 } ] }
    ] },
    { "do": "anim", "anim": "stare", "for": 1.4 },
    { "do": "tweak", "what": "fishbowl", "pose": "top", "side": 1, "mood": "laugh" },
    { "together": [ { "do": "anim", "anim": "shrug", "for": 1.6 }, { "do": "say", "who": "goldfish", "icon": "blublaugh", "for": 2.6 } ] },
    { "do": "expression", "is": null },
    { "do": "tweak", "what": "fishbowl", "pose": "swim", "mood": null },
    { "do": "walk", "to": 150 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "sitDown", "for": 0.6 },
    { "do": "anim", "anim": "sitIdle", "for": 1.4 }
  ]
});
