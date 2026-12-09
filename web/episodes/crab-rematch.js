// The Rematch: the crab that once hung from Wilson's nose strolls out of the sea again, snapping
// its claws at him. Wilson pounces and misses; then has an idea, ducks behind the palm and comes
// out as a policeman to arrest it. The crab is not impressed, and pinches the police nose too.
// Episode data: each object passed in is plain JSON.
castawayEpisode({
  "id": "crab-rematch",
  "title": "The Rematch",
  "kind": "everyday",
  "weight": 1,
  "rest": 6,
  "requires": { "pinches": ">=1" },
  "script": [
    { "do": "rise" },
    { "do": "walk", "to": 140 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "idle", "for": 0.8 },
    { "comment": "the old enemy walks out of the sea, snapping its claws" },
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
    { "do": "expression", "is": "angry", "for": 5 },
    { "together": [ { "do": "anim", "anim": "growl", "for": 1.6 }, { "do": "say", "kind": "grawlix", "for": 1.6 } ] },
    { "comment": "he pounces, and the crab nips back into the surf" },
    { "do": "walk", "to": "crab", "offset": 14, "speed": 10 },
    {
      "together": [
        { "do": "anim", "anim": "pounce", "for": 0.8 },
        { "then": [
          { "do": "wait", "for": 0.15 },
          { "do": "move", "who": "crab", "time": 0.6, "path": [ { "at": "crab" }, { "at": "shore", "dx": -4, "dy": -1.5, "sea": true }, { "at": "shore", "dx": -12, "dy": -1.5, "sea": true } ] }
        ] }
      ]
    },
    { "do": "fx", "kind": "dust", "at": "wilson" },
    { "do": "anim", "anim": "dazed", "for": 1.2 },
    { "comment": "it pops back up and taunts him" },
    { "together": [ { "do": "tweak", "what": "crab", "snap": 1, "for": 0 }, { "do": "anim", "anim": "stare", "for": 1.6 } ] },
    { "do": "tweak", "what": "crab", "snap": 0, "for": 0 },
    { "do": "think", "icon": "!", "for": 1.2 },
    { "comment": "a quick change behind the palm: the law has arrived" },
    { "do": "change", "into": "police", "side": -1, "for": 3.2 },
    { "do": "walk", "to": "shore", "offset": 14 },
    { "do": "face", "dir": "left" },
    { "do": "say", "text": "STOP!", "for": 1.4 },
    { "do": "move", "who": "crab", "time": 2, "path": [ { "at": "crab" }, { "at": "shore", "dx": -3, "dy": -1.5, "sea": true }, { "at": "wilson", "dx": -9, "dy": -1.5 } ] },
    { "do": "anim", "anim": "nod", "for": 1 },
    { "comment": "...and the crab goes straight for the nose again" },
    { "do": "move", "who": "crab", "time": 0.35, "path": [ { "at": "crab" }, { "at": "wilson.nose", "dy": -2 }, { "at": "wilson.nose" } ] },
    { "do": "attach", "who": "crab", "to": "wilson.nose" },
    { "do": "set", "values": { "pinches": { "add": 1 } } },
    {
      "together": [
        { "then": [
          { "do": "run", "to": 190, "anim": "panic", "speed": 46 },
          { "do": "run", "to": 110, "anim": "panic", "speed": 46 },
          { "do": "run", "to": 145, "anim": "panic", "speed": 46 }
        ] },
        { "do": "say", "kind": "grawlix", "for": 4 }
      ]
    },
    { "do": "detach", "who": "crab" },
    { "do": "anim", "anim": "rubNose", "for": 1 },
    { "do": "wait", "for": 0.6 },
    {
      "together": [
        { "do": "move", "who": "crab", "time": 3, "path": [ { "at": "crab" }, { "at": "shore", "dx": 2, "dy": -1.5 }, { "at": "shore", "dx": -24, "dy": -1.5, "sea": true } ], "exit": true },
        { "then": [ { "do": "face", "at": "crab" }, { "do": "anim", "anim": "stare", "for": 2.6 } ] }
      ]
    },
    { "do": "change", "into": null, "side": 1, "for": 2.6 },
    { "do": "face", "dir": "camera" },
    { "do": "anim", "anim": "shrug", "for": 1.6 },
    { "do": "anim", "anim": "idle", "for": 0.6 }
  ]
});
