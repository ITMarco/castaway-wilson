// Dark and Stormy: a night under the palm, until the rain starts. Wilson shakes down a palm leaf and
// makes himself an umbrella, rather pleased with himself, until the wind gets up, turns it inside out
// and takes it. Then the gale starts rolling Forest towards the sea; a dive, a save, a hug. Lightning
// hits the palm and drops a coconut on his head. Morning: calm, sunny, birds. Every cloud has gone but
// one, a small dark one, right over Wilson, raining on him alone. He looks at it. He looks at us. It
// zaps him.
// Uses weather "wind", fx "bolt" (also "from": "cloud"), the palm leaf, wilson "soot" (adventures.js).
castawayEpisode({
  "id": "storm-night",
  "title": "Dark and Stormy",
  "time": "night",
  "weight": 1,
  "rest": 5,
  "fade": true,
  "requires": { "forest_met": true },
  "scene": { "props": { "forest": { "x": 128 }, "anvil": { "x": 214 } } },
  "script": [
    { "do": "place", "x": 150, "face": "left", "anim": "sleep" },
    { "together": [
      { "do": "say", "kind": "zzz", "for": 4 },
      { "do": "weather", "dark": 0.7, "for": 4 }
    ] },
    { "comment": "plip... plip... then the lot" },
    { "together": [
      { "do": "weather", "rain": 0.35, "for": 2 },
      { "do": "say", "kind": "zzz", "for": 2 }
    ] },
    { "do": "anim", "anim": "wake", "for": 0.8 },
    { "do": "expression", "is": "surprised", "for": 1.2 },
    { "together": [
      { "do": "anim", "anim": "sitIdle", "for": 1.6 },
      { "do": "think", "icon": "rain", "for": 1.6 },
      { "do": "weather", "rain": 0.8, "for": 1.6 }
    ] },
    { "do": "think", "icon": "!", "for": 1 },

    { "comment": "an umbrella, the island way" },
    { "do": "rise" },
    { "do": "walk", "to": 162 },
    { "do": "face", "dir": "right" },
    { "together": [
      { "do": "anim", "anim": "kick", "for": 0.7 },
      { "then": [{ "do": "wait", "for": 0.3 }, { "do": "shake", "who": "palm", "strength": 1, "for": 0.8 }] }
    ] },
    { "do": "show", "what": "leaf", "at": { "at": "palm.top" } },
    { "do": "tweak", "what": "leaf", "rot": 0.4 },
    { "together": [
      { "do": "drop", "what": "leaf", "from": "palm.top", "onto": { "at": "wilson", "dx": -14, "dy": -0.4 }, "time": 1.4, "bounce": 0 },
      { "do": "anim", "anim": "lookUp", "for": 1.4 }
    ] },
    { "do": "tweak", "what": "leaf", "rot": 0, "state": "rest", "y": 132.6 },
    { "do": "face", "dir": "left" },
    { "do": "pickup", "what": "leaf" },
    { "do": "walk", "to": 136, "anim": "umbrella", "keepAnim": true },
    { "do": "anim", "anim": "umbrella", "for": 0.8 },
    { "do": "face", "dir": "camera" },
    { "together": [
      { "do": "anim", "anim": "umbrella", "for": 2.4 },
      { "do": "expression", "is": "happy", "for": 2.4 }
    ] },

    { "comment": "the wind gets up" },
    { "together": [
      { "do": "weather", "wind": 1, "rain": 1, "dark": 0.66, "for": 2.4 },
      { "do": "anim", "anim": "umbrella", "for": 2.4 },
      { "then": [{ "do": "wait", "for": 1.2 }, { "do": "expression", "is": "surprised", "for": 1.4 }] }
    ] },
    { "do": "tweak", "what": "leaf", "flip": 1, "for": 0.25 },
    { "do": "face", "dir": "left" },
    { "together": [
      { "do": "walk", "to": 120, "anim": "umbrella", "speed": 22 },
      { "do": "say", "kind": "grawlix", "for": 1.2 }
    ] },
    { "comment": "and it's gone" },
    { "do": "tweak", "what": "leaf", "state": "fly", "flip": 0 },
    { "together": [
      { "do": "move", "who": "leaf", "path": [{ "at": "wilson.hand" }, [96, 86], [60, 70], ["L-30", 54]], "time": 2.4 },
      { "do": "anim", "anim": "stare", "for": 2.4 }
    ] },
    { "do": "hide", "what": "leaf" },
    { "do": "expression", "is": "sad", "for": 2 },
    { "do": "anim", "anim": "sigh", "for": 1.6 },

    { "comment": "Forest!" },
    { "together": [
      { "do": "move", "who": "forest", "path": [{ "at": "forest" }, [110, 130], [92, 131], [80, 133]], "time": 2.6 },
      { "then": [{ "do": "wait", "for": 0.8 }, { "do": "face", "dir": "left" }, { "do": "expression", "is": "surprised", "for": 1 }, { "do": "anim", "anim": "startle", "for": 0.6 }] }
    ] },
    { "do": "run", "to": "forest", "offset": 9, "anim": "panic" },
    { "together": [
      { "do": "anim", "anim": "flop", "for": 0.5 },
      { "do": "fx", "kind": "splash", "at": [80, 133] }
    ] },
    { "do": "pickup", "what": "forest", "snap": true },
    { "do": "anim", "anim": "flop", "for": 0.6 },
    { "do": "anim", "anim": "standUp", "for": 0.6 },
    { "do": "face", "dir": "camera" },
    { "together": [
      { "do": "anim", "anim": "happy", "for": 1.6 },
      { "do": "think", "icon": "heart", "for": 1.6 }
    ] },

    { "comment": "shelter by the palm... the tallest thing on the island" },
    { "do": "walk", "to": 156 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "sitDown", "for": 0.6 },
    { "do": "anim", "anim": "sitIdle", "for": 1.2 },
    { "together": [
      { "do": "fx", "kind": "bolt", "at": "palm.top" },
      { "do": "shake", "who": "palm", "strength": 1.4, "for": 0.6 },
      { "do": "anim", "anim": "eek", "for": 0.8 }
    ] },
    { "do": "drop", "what": "coconut", "from": "palm.top", "onto": "wilson.head", "time": 0.7, "bounce": -14 },
    { "together": [
      { "do": "fx", "kind": "bonk", "at": "wilson.head" },
      { "do": "anim", "anim": "dazed", "for": 1.8 }
    ] },
    { "do": "anim", "anim": "sitIdle", "for": 0.6 },

    { "comment": "the next morning" },
    { "do": "fade", "to": 1 },
    { "do": "wait", "for": 1.4 },
    { "do": "clock", "time": "day" },
    { "do": "weather", "rain": 0, "wind": 0, "dark": 0 },
    { "do": "hide", "what": "coconut" },
    { "do": "tweak", "what": "forest", "state": "rest", "x": 140, "y": 127.9 },
    { "do": "anim", "anim": "sleep" },
    { "do": "fade", "to": 0 },
    { "together": [
      { "do": "say", "kind": "zzz", "for": 2.4 },
      { "do": "move", "who": "gull", "path": [["R+20", 70], [190, 64], [120, 72], ["L-20", 62]], "time": 6, "exit": true }
    ] },
    { "do": "anim", "anim": "wake", "for": 0.8 },
    { "together": [
      { "do": "anim", "anim": "sitIdle", "for": 1.4 },
      { "do": "expression", "is": "happy", "for": 1.4 }
    ] },

    { "comment": "every cloud has gone. Nearly" },
    { "do": "think", "keep": true, "for": 0.1 },
    { "do": "cloud", "size": 1.25, "storm": 1, "trail": false, "at": { "at": "wilson.head", "dy": -24 }, "for": 0.6 },
    { "do": "cloud", "rain": 1, "for": 0.5 },
    { "do": "anim", "anim": "sitIdle", "for": 1.2 },
    { "do": "face", "dir": "camera" },
    { "do": "anim", "anim": "sitIdle", "for": 2 },
    { "together": [
      { "do": "fx", "kind": "bolt", "at": "wilson.head", "from": "cloud", "small": true },
      { "do": "tweak", "what": "wilson", "soot": 1 },
      { "do": "expression", "is": "surprised", "for": 3.4 },
      { "do": "anim", "anim": "eek", "for": 0.9 }
    ] },
    { "do": "anim", "anim": "sitIdle", "for": 1.6 },
    { "do": "cloud", "rain": 0, "pop": true, "for": 0.3 },
    { "together": [
      { "do": "say", "kind": "grawlix", "for": 1.6 },
      { "do": "anim", "anim": "sadSit", "for": 2.4 }
    ] },
    { "do": "set", "values": { "storms": { "add": 1 } } }
  ]
});
