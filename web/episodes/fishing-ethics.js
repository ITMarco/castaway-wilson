// Fishing Ethics (Marco's idea): Wilson goes fishing with the goldfish's bowl right behind him on the
// sand. Every catch gets a look from the bowl. The first: pure horror (a fish on a plate). The
// second, a whopper: a family photo, the goldfish and its cousin, fin in fin. The third, a tiddler:
// the goldfish faints on the bottom of its bowl. Each one goes gently back into the sea. Dinner is a
// coconut, cracked open on his own head, eaten next to a very satisfied goldfish... until his mind
// wanders back to fish, and he gets The Look again.
// Needs the goldfish (state goldfish, from O Christmas Palm).
// Episode data: plain JSON.
castawayEpisode({
  "id": "fishing-ethics",
  "title": "Fishing Ethics",
  "time": "day",
  "weight": 2,
  "requires": { "goldfish": true },
  "scene": { "props": { "forest": { "x": 214 }, "anvil": { "x": 226 } } },
  "script": [
    { "do": "place", "x": 132, "face": "left", "anim": "idle" },
    { "do": "show", "what": "fishbowl", "at": [104, 133] },
    { "do": "tweak", "what": "fishbowl", "pose": "swim", "mood": null },
    { "do": "wait", "for": 0.8 },
    { "together": [ { "do": "anim", "anim": "nod", "for": 2.4 }, { "do": "think", "icon": "fishdinner", "for": 2.4 } ] },

    { "comment": "out to the water's edge, with an audience" },
    { "do": "fish", "at": 91, "for": 2.6, "catch": "none" },
    { "do": "tweak", "what": "fishbowl", "pose": "stare", "side": -1, "mood": null },
    { "do": "anim", "anim": "fish", "for": 1.4 },

    { "comment": "one: a fish! and from the bowl, pure horror" },
    { "do": "tweak", "what": "fish", "size": 1 },
    { "do": "rod", "bite": 1, "for": 0.3 },
    { "do": "anim", "anim": "reel", "for": 2.4 },
    { "do": "drop", "what": "fish", "from": "bob", "onto": "wilson.hand", "time": 0.7, "catch": true },
    { "do": "rod", "cast": null },
    { "together": [
      { "do": "anim", "anim": "cheer", "for": 1.4 },
      { "then": [ { "do": "wait", "for": 0.5 }, { "do": "tweak", "what": "fishbowl", "pose": "stare", "side": -1, "mood": "gasp" }, { "do": "think", "who": "goldfish", "icon": "fishdinner", "for": 2.6 } ] }
    ] },
    { "do": "face", "dir": "right" },
    { "do": "anim", "anim": "stare", "for": 1.6 },
    { "do": "expression", "is": "sad", "for": 3 },
    { "do": "face", "dir": "left" },
    { "together": [
      { "do": "anim", "anim": "pickUp", "for": 0.9 },
      { "then": [ { "do": "wait", "for": 0.45 }, { "do": "drop", "what": "fish", "from": "wilson.hand", "onto": { "at": "wilson", "dx": -9, "dy": 1 }, "time": 0.4, "exit": true } ] }
    ] },
    { "do": "fx", "kind": "splash", "at": { "at": "wilson", "dx": -9, "dy": 1 } },
    { "do": "tweak", "what": "fishbowl", "mood": "happy" },

    { "comment": "two: a whopper. the goldfish has a photo to show him" },
    { "together": [ { "do": "anim", "anim": "cast", "for": 0.8 }, { "then": [ { "do": "wait", "for": 0.36 }, { "do": "rod", "cast": { "at": "wilson", "dx": -46, "dy": 15 } } ] } ] },
    { "do": "tweak", "what": "fishbowl", "mood": null },
    { "do": "anim", "anim": "fish", "for": 2.4 },
    { "do": "tweak", "what": "fish", "size": 1.45 },
    { "do": "rod", "bite": 1, "for": 0.3 },
    { "together": [ { "do": "anim", "anim": "reel", "for": 3.2 }, { "do": "shake", "strength": 0.3, "for": 3 } ] },
    { "do": "drop", "what": "fish", "from": "bob", "onto": "wilson.hand", "time": 0.8, "catch": true },
    { "do": "rod", "cast": null },
    { "together": [ { "do": "anim", "anim": "triumph", "for": 1.6 }, { "do": "expression", "is": "happy", "for": 1.6 } ] },
    { "do": "tweak", "what": "fishbowl", "pose": "stare", "side": -1, "mood": "sad" },
    { "together": [
      { "do": "think", "who": "goldfish", "icon": "cousin", "for": 3.4 },
      { "then": [ { "do": "wait", "for": 0.6 }, { "do": "face", "dir": "right" }, { "do": "anim", "anim": "stare", "for": 2.8 } ] }
    ] },
    { "do": "expression", "is": "sad", "for": 3 },
    { "do": "anim", "anim": "sigh", "for": 1.4 },
    { "do": "face", "dir": "left" },
    { "together": [
      { "do": "anim", "anim": "pickUp", "for": 0.9 },
      { "then": [ { "do": "wait", "for": 0.45 }, { "do": "drop", "what": "fish", "from": "wilson.hand", "onto": { "at": "wilson", "dx": -9, "dy": 1 }, "time": 0.4, "exit": true } ] }
    ] },
    { "do": "fx", "kind": "splash", "at": { "at": "wilson", "dx": -9, "dy": 1 } },
    { "do": "tweak", "what": "fishbowl", "pose": "spin", "mood": "happy" },
    { "do": "wait", "for": 0.8 },

    { "comment": "three: a tiddler, surely that one doesn't count. it counts: the goldfish faints" },
    { "together": [ { "do": "anim", "anim": "cast", "for": 0.8 }, { "then": [ { "do": "wait", "for": 0.36 }, { "do": "rod", "cast": { "at": "wilson", "dx": -46, "dy": 15 } } ] } ] },
    { "do": "tweak", "what": "fishbowl", "pose": "stare", "side": -1, "mood": "angry" },
    { "do": "anim", "anim": "fish", "for": 2 },
    { "do": "tweak", "what": "fish", "size": 0.6 },
    { "do": "rod", "bite": 1, "for": 0.3 },
    { "do": "anim", "anim": "reel", "for": 1.6 },
    { "do": "drop", "what": "fish", "from": "bob", "onto": "wilson.hand", "time": 0.6, "catch": true },
    { "do": "rod", "cast": null },
    { "do": "face", "dir": "right" },
    { "together": [ { "do": "anim", "anim": "shrug", "for": 1.4 }, { "do": "say", "text": "Tiny!", "for": 1.4 } ] },
    { "do": "tweak", "what": "fishbowl", "pose": "flop", "mood": "gasp" },
    { "do": "wait", "for": 0.6 },
    { "do": "expression", "is": "surprised", "for": 2 },
    { "do": "anim", "anim": "startle", "for": 0.6 },
    { "do": "face", "dir": "left" },
    { "together": [
      { "do": "anim", "anim": "pickUp", "for": 0.6 },
      { "then": [ { "do": "wait", "for": 0.3 }, { "do": "drop", "what": "fish", "from": "wilson.hand", "onto": { "at": "wilson", "dx": -9, "dy": 1 }, "time": 0.3, "exit": true } ] }
    ] },
    { "do": "fx", "kind": "splash", "at": { "at": "wilson", "dx": -9, "dy": 1 } },
    { "do": "face", "dir": "right" },
    { "do": "tweak", "what": "fishbowl", "pose": "swim", "mood": "smug" },
    { "do": "say", "who": "goldfish", "icon": "blub", "for": 1.4 },

    { "comment": "fine. FINE. coconut for dinner" },
    { "do": "expression", "is": "sad" },
    { "do": "stow", "what": "rod" },
    { "do": "hide", "what": "rod" },
    { "do": "walk", "to": "palm", "offset": -9 },
    { "do": "face", "dir": "right" },
    { "together": [ { "do": "anim", "anim": "shake", "for": 1.6 }, { "do": "shake", "who": "palm", "strength": 0.8, "for": 1.6 } ] },
    { "do": "drop", "what": "coconut", "from": "palm.top", "onto": "wilson.head", "time": 0.9 },
    { "do": "fx", "kind": "bonk", "at": "wilson.head" },
    { "do": "hide", "what": "coconut" },
    { "do": "show", "what": "cocodinner", "at": { "at": "wilson", "dx": -5, "dy": -1 } },
    { "do": "anim", "anim": "dazed", "for": 1.6 },
    { "do": "expression", "is": null },
    { "do": "pickup", "what": "cocodinner" },
    { "do": "walk", "to": 116 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "sitDown", "for": 0.6 },
    { "do": "tweak", "what": "fishbowl", "pose": "stare", "side": 1, "mood": "love" },
    { "together": [ { "do": "anim", "anim": "eat", "for": 4 }, { "then": [ { "do": "wait", "for": 1 }, { "do": "say", "who": "goldfish", "icon": "blubheart", "for": 2 } ] } ] },

    { "comment": "his mind wanders... and the bowl knows" },
    { "do": "tweak", "what": "fishbowl", "mood": null },
    { "together": [ { "do": "anim", "anim": "sitIdle", "for": 2.2 }, { "do": "think", "icon": "fishdinner", "for": 2.2 } ] },
    { "do": "tweak", "what": "fishbowl", "mood": "angry" },
    { "do": "expression", "is": "surprised", "for": 1.4 },
    { "together": [ { "do": "anim", "anim": "sitIdle", "for": 1.4 }, { "do": "say", "who": "goldfish", "text": "!!", "for": 1.2 } ] },
    { "together": [ { "do": "anim", "anim": "eat", "for": 3.2 }, { "do": "think", "icon": "cocodream", "for": 3 } ] },
    { "do": "tweak", "what": "fishbowl", "pose": "swim", "mood": "happy" },
    { "do": "tweak", "what": "cocodinner", "bites": 5 },
    { "comment": "the empty shell goes over his shoulder" },
    { "do": "drop", "what": "cocodinner", "from": "wilson.hand", "onto": { "at": "wilson", "dx": 16, "dy": 0 }, "time": 0.7 },
    { "do": "anim", "anim": "sadSit", "for": 2 }
  ]
});
