// Wrong Way Wilson: two ships on the horizon, one sailing each way, toot at each other, neither
// gives way, and KRUNCH. Both go down. What is left of them washes up on his beach: doors, planks,
// barrels, a lifebuoy, a crate and a ship's wheel. Wilson can hardly believe his luck. Days of
// hammering later there is the raft of his dreams: a deck of cabin doors on barrels, a striped
// awning for a sail and a proper ship's wheel. He launches her, waves the island goodbye and
// steers for home... but the wheel is on backwards. One big circle later he runs aground on the
// same beach. He looks at the raft, shrugs, and uses it as a beach chair.
// Episode data: each object passed in is plain JSON. The flotsam and the raft are in js/wreck.js.
castawayEpisode({
  "id": "wrong-way-wilson",
  "title": "Wrong Way Wilson",
  "time": "day",
  "weight": 1,
  "rest": 5,
  "requires": { "island_damage": 0 },
  "scene": { "hat": "hair", "props": { "forest": { "x": 206 } } },
  "script": [
    { "do": "place", "x": 150, "face": "left" },
    { "comment": "two ships on the horizon, one coming each way" },
    { "do": "ship", "x": "L-60", "dir": 1, "near": true, "speed": 0 },
    { "do": "ship", "which": 2, "x": 150, "dir": -1, "near": true, "speed": 0, "livery": "red" },
    {
      "together": [
        { "do": "tweak", "what": "ship", "x": 12, "for": 13 },
        { "do": "tweak", "what": "ship2", "x": 48, "for": 13 },
        {
          "then": [
            { "do": "anim", "anim": "idle", "for": 1.5 },
            { "do": "anim", "anim": "stretch", "for": 1.6 },
            { "do": "think", "icon": "boat", "for": 1.6 },
            { "do": "fetch", "what": "binoculars" },
            { "do": "face", "dir": "left" },
            { "do": "anim", "anim": "binoculars", "for": 6 }
          ]
        },
        {
          "then": [
            { "do": "wait", "for": 7 },
            { "do": "say", "who": "ship", "text": "TOOT!", "for": 1.2 },
            { "do": "say", "who": "ship2", "text": "TOOT TOOT!", "for": 1.3 },
            { "do": "wait", "for": 0.6 },
            { "do": "say", "who": "ship", "text": "TOOOOT!!", "for": 1.3 },
            { "do": "say", "who": "ship2", "text": "TOOOOOOT!!!", "for": 1.4 }
          ]
        }
      ]
    },
    { "comment": "neither gives way" },
    {
      "together": [
        { "do": "fx", "kind": "bonk", "at": [30, 92] },
        { "do": "say", "who": "ship2", "text": "KRUNCH!", "for": 1.4 },
        { "do": "tweak", "what": "ship", "tilt": 0.45, "x": 16, "for": 1.2 },
        { "do": "tweak", "what": "ship2", "tilt": 0.35, "x": 44, "for": 1.2 },
        { "do": "anim", "anim": "binoculars", "for": 1.2 }
      ]
    },
    {
      "together": [
        { "do": "tweak", "what": "ship", "sink": 1, "tilt": 0.7, "for": 5 },
        { "do": "tweak", "what": "ship2", "sink": 1, "tilt": 0.55, "for": 5.6 },
        {
          "then": [
            { "do": "fx", "kind": "splash", "at": [20, 105] }, { "do": "wait", "for": 1.2 },
            { "do": "fx", "kind": "splash", "at": [40, 105] }, { "do": "wait", "for": 1.6 },
            { "do": "fx", "kind": "splash", "at": [26, 105] }, { "do": "wait", "for": 1.6 },
            { "do": "fx", "kind": "splash", "at": [36, 105] }
          ]
        },
        { "do": "anim", "anim": "binoculars", "for": 5.6 }
      ]
    },
    { "do": "face", "dir": "camera" },
    { "do": "expression", "is": "sad", "for": 2.2 },
    { "do": "anim", "anim": "stare", "for": 2.2 },
    { "do": "stow", "what": "binoculars" },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "shrug", "for": 1.2 },
    { "comment": "and then the sea brings him presents" },
    { "do": "show", "what": "flotsam", "at": [0, 96] },
    {
      "together": [
        { "do": "tweak", "what": "flotsam", "wash": 1, "for": 17 },
        {
          "then": [
            { "do": "walk", "to": 112 },
            { "do": "face", "dir": "left" },
            { "do": "anim", "anim": "idle", "for": 3.5 },
            { "do": "anim", "anim": "startle", "for": 0.6 },
            { "do": "anim", "anim": "peek", "for": 1.6 },
            { "do": "think", "icon": "!", "for": 1 },
            { "do": "expression", "is": "happy", "for": 9 },
            { "do": "anim", "anim": "cheer", "for": 1.4 },
            { "do": "run", "to": 176 },
            { "do": "anim", "anim": "hop", "for": 1 },
            { "do": "run", "to": 108 },
            { "do": "face", "dir": "camera" },
            { "do": "anim", "anim": "hop", "for": 1.2 }
          ]
        }
      ]
    },
    { "comment": "a door, a door, planks, barrels... a WHEEL. he knows exactly what this is" },
    { "do": "face", "dir": "left" },
    { "do": "think", "icon": "boat", "for": 2.2 },
    { "do": "anim", "anim": "cheer", "for": 1.2 },
    { "do": "walk", "to": 132 },
    { "comment": "days of hard work, the cartoon way" },
    { "do": "tweak", "what": "ark", "building": true },
    { "do": "show", "what": "ark", "at": [124, 133] },
    { "do": "tweak", "what": "wilson", "away": true },
    { "do": "fx", "kind": "dust", "at": "wilson" },
    {
      "together": [
        { "do": "tweak", "what": "ark", "cloud": 1, "for": 0.4 },
        { "do": "tweak", "what": "flotsam", "take": 1, "for": 4 }
      ]
    },
    { "do": "hide", "what": "flotsam" },
    { "do": "fade", "to": 1 },
    { "do": "wait", "for": 1.4 },
    { "do": "clock", "time": "night" },
    { "do": "fade", "to": 0 },
    { "do": "wait", "for": 3.2 },
    { "do": "fade", "to": 1 },
    { "do": "wait", "for": 1.4 },
    { "do": "clock", "time": "day" },
    { "do": "fade", "to": 0 },
    { "do": "wait", "for": 2.4 },
    { "do": "fade", "to": 1 },
    { "do": "wait", "for": 1.4 },
    { "do": "clock", "time": "night" },
    { "do": "fade", "to": 0 },
    { "do": "wait", "for": 2.6 },
    { "do": "fade", "to": 1 },
    { "do": "wait", "for": 1.4 },
    { "do": "clock", "time": "day" },
    { "do": "fade", "to": 0 },
    { "do": "wait", "for": 1.6 },
    { "do": "tweak", "what": "ark", "building": false },
    { "do": "place", "x": 156, "face": "left" },
    { "do": "tweak", "what": "wilson", "away": false },
    { "do": "tweak", "what": "ark", "cloud": 0, "for": 0.6 },
    { "comment": "tired, and very proud" },
    { "do": "expression", "is": "exhausted", "for": 2 },
    { "do": "anim", "anim": "pant", "for": 1.8 },
    { "do": "face", "dir": "camera" },
    { "do": "anim", "anim": "stare", "for": 0.8 },
    { "do": "expression", "is": "happy", "for": 3 },
    { "do": "anim", "anim": "cheer", "for": 1.4 },
    { "comment": "a captain needs a hat" },
    { "do": "fx", "kind": "pop", "at": "wilson.head" },
    { "do": "hat", "kind": "captain" },
    { "do": "anim", "anim": "nod", "for": 1.2 },
    { "comment": "launch day: he shoves her down the beach and into the sea" },
    { "do": "walk", "to": 150 },
    { "do": "face", "dir": "left" },
    {
      "together": [
        { "do": "walk", "to": 110, "anim": "push", "speed": 5 },
        { "do": "move", "who": "ark", "path": [[124, 133], [104, 133], [84, 134]], "time": 6 }
      ]
    },
    { "do": "fx", "kind": "splash", "at": [84, 134] },
    { "do": "anim", "anim": "hop", "for": 0.7 },
    { "do": "board", "what": "ark" },
    { "comment": "goodbye, island" },
    { "do": "tweak", "what": "ark", "steer": 0 },
    { "do": "face", "dir": "right" },
    { "do": "anim", "anim": "wave", "for": 1 },
    { "do": "say", "text": "So long,\nisland!", "for": 2 },
    { "do": "anim", "anim": "wave", "for": 1.2 },
    { "do": "tweak", "what": "ark", "steer": 1 },
    { "comment": "full steam ahead. he turns the wheel; the raft turns the other way. and keeps turning" },
    {
      "together": [
        { "do": "move", "who": "ark", "path": [[85, 134], [62, 141], [28, 147], [-6, 141], [-18, 126], [-6, 112], [22, 105], [52, 107], [76, 116], [92, 126], [100, 133]], "time": 22, "float": true },
        { "do": "tweak", "what": "ark", "wheel": 14, "for": 22 },
        {
          "then": [
            { "do": "anim", "anim": "steer", "for": 4 },
            { "do": "anim", "anim": "cheer", "for": 1.4 },
            { "do": "anim", "anim": "steer", "for": 12 },
            { "do": "anim", "anim": "stare", "for": 2.2 },
            { "do": "anim", "anim": "steer", "for": 1.6 }
          ]
        }
      ]
    },
    { "comment": "THUNK: aground. on the same beach" },
    { "do": "fx", "kind": "dust", "at": { "at": "ark", "dx": 14 } },
    { "do": "fx", "kind": "bonk", "at": "wilson.head" },
    { "do": "anim", "anim": "startle", "for": 0.6 },
    { "do": "board", "what": null },
    { "do": "anim", "anim": "dazed", "for": 1.2 },
    { "do": "face", "dir": "right" },
    { "do": "anim", "anim": "stare", "for": 1.4 },
    { "do": "face", "dir": "camera" },
    { "do": "anim", "anim": "stare", "for": 1.6 },
    { "comment": "he looks at the wheel. it is on backwards. of course it is" },
    { "do": "face", "dir": "right" },
    { "do": "anim", "anim": "peek", "for": 1.4 },
    { "do": "think", "icon": "?", "for": 1.4 },
    { "do": "face", "dir": "camera" },
    { "do": "anim", "anim": "shrug", "for": 1.6 },
    { "comment": "well, it does make a lovely beach chair" },
    { "do": "tweak", "what": "ark", "chair": 1, "steer": 0 },
    { "do": "board", "what": "ark" },
    { "do": "face", "dir": "right" },
    { "do": "anim", "anim": "lounge", "for": 1.2 },
    { "do": "say", "text": "Ahhh.", "for": 1.6 },
    { "do": "expression", "is": "happy", "for": 4 },
    { "do": "anim", "anim": "lounge", "for": 3.6 },
    { "do": "fade", "to": 1 },
    { "do": "wait", "for": 1.3 },
    { "do": "board", "what": null },
    { "do": "hide", "what": "ark" }
  ]
});
