// Best of Three: the crab is back for round three, but this time Wilson is ready. He ties half a
// coconut over his nose, and the crab bounces off it twice. Wilson celebrates by turning round and
// wiggling his behind at it. The crab takes the seat of his shorts instead. Crab 3, Wilson 0.
// Episode data: each object passed in is plain JSON.
castawayEpisode({
  "id": "crab-best-of-three",
  "title": "Best of Three",
  "kind": "everyday",
  "weight": 1,
  "rest": 8,
  "requires": { "played": "crab-rematch", "palm": "!=missing" },
  "script": [
    { "do": "rise" },
    { "do": "walk", "to": 140 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "idle", "for": 0.8 },
    { "comment": "round three: out of the sea it comes, snapping" },
    {
      "do": "move", "who": "crab", "time": 3,
      "path": [
        { "at": "shore", "dx": -22, "dy": -1.5, "sea": true },
        { "at": "shore", "dx": -6, "dy": -1.5, "sea": true },
        { "at": "shore", "dx": 8, "dy": -1.5 }
      ]
    },
    { "together": [ { "do": "anim", "anim": "startle", "for": 0.6 }, { "do": "tweak", "what": "crab", "snap": 1, "for": 0 } ] },
    { "do": "anim", "anim": "rubNose", "for": 1.2 },
    { "do": "tweak", "what": "crab", "snap": 0, "for": 0 },
    { "comment": "not this time: an idea" },
    { "do": "think", "icon": "!", "for": 1 },
    { "do": "think", "icon": "coconut", "for": 1.4 },
    { "do": "walk", "to": "palm", "offset": -9 },
    { "do": "face", "dir": "right" },
    { "together": [ { "do": "anim", "anim": "shake", "for": 1.4 }, { "do": "shake", "who": "palm", "strength": 0.8, "for": 1.4 } ] },
    { "do": "drop", "what": "coconut", "from": "palm.top", "onto": { "at": "wilson", "dx": -6, "dy": -2 }, "time": 0.9 },
    { "do": "anim", "anim": "pickUp", "for": 0.5 },
    { "do": "pickup", "what": "coconut" },
    { "do": "anim", "anim": "slam", "for": 0.5 },
    { "do": "fx", "kind": "pop", "at": "wilson.hand" },
    { "do": "hide", "what": "coconut" },
    { "together": [ { "do": "tweak", "what": "wilson", "noseGuard": 1, "for": 0.6 }, { "do": "anim", "anim": "nod", "for": 1 } ] },
    { "comment": "armoured, he strolls back to meet it" },
    { "do": "face", "dir": "left" },
    { "do": "expression", "is": "happy", "for": 6 },
    { "do": "walk", "to": "crab", "offset": 15, "speed": 12 },
    { "do": "anim", "anim": "idle", "for": 0.6 },
    { "do": "tweak", "what": "crab", "snap": 1, "for": 0 },
    { "do": "move", "who": "crab", "time": 0.35, "path": [ { "at": "crab" }, { "at": "wilson.nose", "dx": -3, "dy": -3 }, { "at": "wilson.nose" } ] },
    { "do": "fx", "kind": "bonk", "at": "wilson.nose" },
    { "do": "detach", "who": "crab" },
    { "do": "anim", "anim": "nod", "for": 1.2 },
    { "comment": "again: same result" },
    { "do": "move", "who": "crab", "time": 0.6, "path": [ { "at": "crab" }, { "at": "wilson", "dx": -10, "dy": -1.5 } ] },
    { "do": "tweak", "what": "crab", "snap": 1, "for": 0 },
    { "do": "move", "who": "crab", "time": 0.3, "path": [ { "at": "crab" }, { "at": "wilson.nose", "dx": -3, "dy": -3 }, { "at": "wilson.nose" } ] },
    { "do": "fx", "kind": "bonk", "at": "wilson.nose" },
    { "do": "detach", "who": "crab" },
    { "do": "anim", "anim": "cheer", "for": 1.4 },
    { "comment": "victory dance: back to the crab, behind wiggling" },
    { "do": "face", "dir": "right" },
    {
      "together": [
        { "do": "anim", "anim": "taunt", "for": 2.6 },
        { "do": "move", "who": "crab", "time": 2.2, "path": [ { "at": "crab" }, { "at": "wilson", "dx": -9, "dy": -1.5 }, { "at": "wilson", "dx": -6, "dy": -1.5 } ] }
      ]
    },
    { "comment": "the delayed punchline: he realises where his nose isn't" },
    { "do": "expression", "is": null },
    { "do": "face", "dir": "camera" },
    { "do": "anim", "anim": "stare", "for": 1.4 },
    { "do": "face", "dir": "right" },
    { "do": "move", "who": "crab", "time": 0.3, "path": [ { "at": "crab" }, { "at": "wilson.seat", "dy": 2 }, { "at": "wilson.seat" } ] },
    { "do": "attach", "who": "crab", "to": "wilson.seat" },
    { "do": "set", "values": { "pinches": { "add": 1 }, "crabs": "hostile" } },
    { "do": "expression", "is": "surprised", "for": 4.5 },
    {
      "together": [
        { "then": [
          { "do": "anim", "anim": "hop", "for": 0.8 },
          { "do": "run", "to": 195, "anim": "panic", "speed": 46 },
          { "do": "run", "to": 110, "anim": "panic", "speed": 46 },
          { "do": "run", "to": 150, "anim": "panic", "speed": 46 }
        ] },
        { "do": "say", "kind": "grawlix", "for": 4.5 }
      ]
    },
    { "do": "detach", "who": "crab" },
    { "do": "anim", "anim": "ouch", "for": 1 },
    {
      "together": [
        { "do": "move", "who": "crab", "time": 3, "path": [ { "at": "crab" }, { "at": "shore", "dx": 2, "dy": -1.5 }, { "at": "shore", "dx": -24, "dy": -1.5, "sea": true } ], "exit": true },
        { "then": [ { "do": "face", "at": "crab" }, { "do": "anim", "anim": "stare", "for": 2.6 } ] }
      ]
    },
    { "comment": "the score so far" },
    { "do": "face", "dir": "camera" },
    { "do": "think", "icon": "0 : 3", "for": 2.2 },
    { "together": [ { "do": "anim", "anim": "sigh", "for": 1.6 }, { "do": "tweak", "what": "wilson", "noseGuard": 0, "for": 1 } ] },
    { "do": "anim", "anim": "shrug", "for": 1.4 },
    { "do": "anim", "anim": "idle", "for": 0.6 }
  ]
});
