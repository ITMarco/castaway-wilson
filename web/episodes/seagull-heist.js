// The Seagull Job: Wilson has laid a fresh fish on the rock for later (a washed-up banana crate lies
// further along the beach). Up on the palm, a gull in a
// burglar's mask makes a plan. Its partner swoops down and steals his captain's hat; while Wilson
// chases it round the island, the boss lifts the fish. The hat comes back, the fish does not, and the
// boss swallows it in front of him. Wilson's turn to plan: a crate propped on a stick, a new fish for
// bait, a string to pull from behind the palm. The boss walks right in. SLAM! Got it! He lifts the
// edge to look... out it bursts with the fish, he falls over and the crate comes down on him. The gang
// eat on the roof while the crate shuffles about underneath, and the boss leaves wearing his hat.
// Uses gull2, the gulls' masks and riding, the stolen hat (swag) and the crate trap (adventures.js).
castawayEpisode({
  "id": "seagull-heist",
  "title": "The Seagull Job",
  "time": "day",
  "weight": 1,
  "rest": 5,
  "scene": { "hat": "captain", "props": { "forest": { "x": 104 }, "anvil": { "x": 206 } } },
  "script": [
    { "do": "place", "x": 190, "face": "right", "anim": "idle" },
    { "do": "put", "what": "fish", "on": "anvil" },
    { "do": "show", "what": "trap", "at": [244, 133.3] },
    { "do": "tweak", "what": "gull", "mask": true, "sit": 0 },
    { "do": "tweak", "what": "gull2", "sit": 0 },

    { "comment": "a nice fish, for later" },
    { "together": [
      { "do": "anim", "anim": "nod", "for": 1 },
      { "do": "think", "icon": "fishdinner", "for": 1.8 }
    ] },

    { "comment": "the gang arrives" },
    { "together": [
      { "do": "move", "who": "gull", "path": [["L-20", 60], [110, 52], [150, 60], { "at": "palm.top", "dx": -6, "dy": -3 }], "time": 4 },
      { "then": [{ "do": "wait", "for": 1.2 }, { "do": "move", "who": "gull2", "path": [["L-20", 72], [100, 62], [140, 66], { "at": "palm.top", "dx": 8, "dy": -2 }], "time": 3.2 }] },
      { "do": "walk", "to": 160 },
      { "then": [{ "do": "wait", "for": 2.6 }, { "do": "face", "dir": "camera" }, { "do": "anim", "anim": "stretch", "for": 1.6 }] }
    ] },
    { "do": "tweak", "what": "gull", "sit": 1, "dir": 1 },
    { "do": "tweak", "what": "gull2", "sit": 1, "dir": -1 },
    { "do": "think", "who": "gull", "icon": "plan", "for": 2.2 },
    { "do": "say", "who": "gull2", "kind": "speech", "text": "!", "for": 1 },

    { "comment": "the distraction: his hat" },
    { "do": "tweak", "what": "gull2", "sit": 0 },
    { "together": [
      { "do": "move", "who": "gull2", "path": [{ "at": "gull2" }, { "at": "wilson.head", "dx": 8, "dy": -14 }, { "at": "wilson.head", "dx": 0, "dy": -4 }], "time": 1.1 },
      { "do": "anim", "anim": "idle", "for": 1.1 }
    ] },
    { "do": "hat", "kind": "hair" },
    { "do": "tweak", "what": "swag", "state": "gull2" },
    { "do": "fx", "kind": "feathers", "at": "wilson.head" },
    { "together": [
      { "do": "move", "who": "gull2", "path": [{ "at": "gull2" }, [130, 92], [100, 98], [70, 84], ["L-30", 70]], "time": 3.2, "exit": true },
      { "then": [
        { "do": "expression", "is": "surprised", "for": 1 },
        { "do": "anim", "anim": "startle", "for": 0.6 },
        { "together": [
          { "do": "run", "to": 94, "anim": "panic" },
          { "do": "say", "kind": "grawlix", "for": 1.4 }
        ] }
      ] }
    ] },

    { "comment": "...while the boss lifts the fish" },
    { "do": "tweak", "what": "gull", "sit": 0 },
    { "together": [
      { "do": "move", "who": "gull", "path": [{ "at": "gull" }, [214, 98], { "at": "fish", "dy": -4 }, [190, 92], { "at": "palm.top", "dx": -6, "dy": -3 }], "time": 3.4, "grab": "fish", "grabAt": 0.5 },
      { "do": "anim", "anim": "shake", "for": 2.4 }
    ] },
    { "do": "tweak", "what": "gull", "sit": 1, "dir": -1 },

    { "comment": "the hat comes back" },
    { "do": "tweak", "what": "swag", "state": "fly" },
    { "together": [
      { "do": "move", "who": "gull2", "path": [["L-30", 60], [60, 76], [90, 70], { "at": "palm.top", "dx": 9, "dy": -2 }], "time": 3 },
      { "then": [{ "do": "wait", "for": 1 }, { "do": "drop", "what": "swag", "from": [70, 78], "onto": "wilson.head", "time": 0.8 }] }
    ] },
    { "do": "tweak", "what": "swag", "state": "hidden" },
    { "do": "hat", "kind": "captain" },
    { "do": "tweak", "what": "gull2", "sit": 1, "dir": -1 },
    { "do": "anim", "anim": "cheer", "for": 1.2 },

    { "comment": "where's my fish?" },
    { "do": "walk", "to": "anvil", "offset": 15 },
    { "do": "face", "at": "anvil" },
    { "do": "anim", "anim": "stare", "for": 1.6 },
    { "do": "face", "dir": "camera" },
    { "do": "anim", "anim": "stare", "for": 1.4 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "lookUp", "for": 1 },
    { "do": "fx", "kind": "feathers", "at": "fish" },
    { "do": "hide", "what": "fish" },
    { "do": "say", "who": "gull", "kind": "speech", "text": "BURP", "for": 1.4 },
    { "together": [
      { "do": "expression", "is": "angry", "for": 2.4 },
      { "do": "anim", "anim": "growl", "for": 1.8 },
      { "do": "say", "kind": "grawlix", "for": 1.6 }
    ] },
    { "do": "think", "icon": "plan", "for": 1.8 },

    { "comment": "the trap: a crate from behind the palm" },
    { "do": "walk", "to": 262 },
    { "do": "face", "dir": "left" },
    { "do": "tweak", "what": "trap", "push": true },
    { "do": "walk", "to": 156, "anim": "push", "speed": 12 },
    { "do": "tweak", "what": "trap", "push": false },
    { "do": "anim", "anim": "idle", "for": 0.3 },
    { "together": [
      { "do": "anim", "anim": "paint", "for": 1.4 },
      { "do": "tweak", "what": "trap", "prop": 1, "for": 1.2 }
    ] },
    { "comment": "bait" },
    { "do": "fish", "at": 94, "for": [3, 4], "catch": "fish" },
    { "do": "walk", "to": 118 },
    { "do": "face", "dir": "right" },
    { "do": "anim", "anim": "pickUp", "for": 0.6 },
    { "do": "put", "what": "fish", "on": "trap" },
    { "do": "tweak", "what": "fish", "x": 134 },
    { "do": "tweak", "what": "trap", "string": true },
    { "do": "walk", "to": 184, "anim": "sneak", "speed": 8 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "peek", "for": 1.6 },

    { "comment": "the boss walks right in" },
    { "do": "tweak", "what": "gull", "sit": 0 },
    { "do": "move", "who": "gull", "path": [{ "at": "gull" }, [120, 96], [100, 118], [104, 133]], "time": 2.2 },
    { "do": "tweak", "what": "gull", "sit": 1, "hop": true, "dir": 1 },
    { "do": "move", "who": "gull", "path": [[104, 133], [116, 133]], "time": 1.2 },
    { "do": "tweak", "what": "gull", "hop": false },
    { "do": "say", "who": "gull", "kind": "speech", "text": "...", "for": 1.6 },
    { "do": "anim", "anim": "peek", "for": 0.6 },
    { "do": "tweak", "what": "gull", "hop": true },
    { "do": "move", "who": "gull", "path": [[116, 133], [130, 133]], "time": 1.2 },
    { "do": "tweak", "what": "gull", "hop": false },
    { "comment": "SLAM" },
    { "together": [
      { "do": "anim", "anim": "kick", "for": 0.5 },
      { "do": "tweak", "what": "trap", "prop": 0, "string": false, "for": 0.15 }
    ] },
    { "do": "tweak", "what": "gull", "visible": false },
    { "do": "hide", "what": "fish" },
    { "do": "fx", "kind": "dust", "at": "trap" },
    { "do": "fx", "kind": "feathers", "at": { "at": "trap", "dy": -6 } },
    { "do": "tweak", "what": "trap", "rattle": 1 },
    { "together": [
      { "do": "anim", "anim": "triumph", "for": 1.6 },
      { "do": "expression", "is": "happy", "for": 1.6 }
    ] },
    { "do": "tweak", "what": "trap", "rattle": 0 },

    { "comment": "let's have a look at you, then" },
    { "do": "walk", "to": "trap", "offset": 24 },
    { "do": "face", "at": "trap" },
    { "together": [
      { "do": "anim", "anim": "pickUp", "for": 0.8 },
      { "do": "tweak", "what": "trap", "lift": 0.55, "for": 0.6 }
    ] },
    { "do": "anim", "anim": "peek", "for": 0.6 },
    { "do": "tweak", "what": "gull", "visible": true, "sit": 0, "dir": 1 },
    { "together": [
      { "do": "move", "who": "gull", "path": [{ "at": "trap", "dy": -6 }, { "at": "wilson.head", "dx": -2, "dy": -2 }, [190, 70], { "at": "palm.top", "dx": -6, "dy": -3 }], "time": 1.6, "grab": "fish", "grabAt": 0.05 },
      { "do": "fx", "kind": "feathers", "at": "wilson.head" },
      { "do": "anim", "anim": "flop", "for": 0.4 }
    ] },
    { "comment": "...and the crate comes down" },
    { "do": "tweak", "what": "wilson", "away": true },
    { "do": "tweak", "what": "trap", "lift": 0, "over": true },
    { "do": "fx", "kind": "dust", "at": "trap" },
    { "do": "fx", "kind": "bonk", "at": { "at": "trap", "dy": -16 } },
    { "do": "anim", "anim": "idle" },
    { "do": "tweak", "what": "gull", "sit": 1, "dir": -1 },
    { "together": [
      { "do": "tweak", "what": "trap", "rattle": 1 },
      { "do": "say", "kind": "grawlix", "for": 1.6 }
    ] },
    { "do": "tweak", "what": "trap", "rattle": 0 },

    { "comment": "dinner on the roof" },
    { "do": "tweak", "what": "gull", "sit": 0 },
    { "do": "tweak", "what": "gull2", "sit": 0 },
    { "together": [
      { "do": "move", "who": "gull", "path": [{ "at": "gull" }, { "at": "trap", "dx": -6, "dy": -30 }, { "at": "trap", "dx": -6, "dy": -17 }], "time": 1.4 },
      { "do": "move", "who": "gull2", "path": [{ "at": "gull2" }, { "at": "trap", "dx": 8, "dy": -32 }, { "at": "trap", "dx": 6, "dy": -17 }], "time": 1.6 }
    ] },
    { "do": "tweak", "what": "gull", "sit": 1, "ride": "trap", "seat": -0.5, "dir": 1 },
    { "do": "tweak", "what": "gull2", "sit": 1, "ride": "trap", "seat": 0.5, "dir": -1 },
    { "do": "fx", "kind": "feathers", "at": { "at": "trap", "dy": -18 } },
    { "do": "hide", "what": "fish" },
    { "do": "say", "who": "gull2", "kind": "speech", "text": "BURP", "for": 1.2 },
    { "comment": "the crate goes for a walk, with passengers" },
    { "do": "walk", "to": 132, "speed": 7 },
    { "do": "tweak", "what": "trap", "rattle": 0.6 },
    { "do": "walk", "to": 150, "speed": 7 },
    { "do": "tweak", "what": "trap", "rattle": 0 },

    { "comment": "out he comes. The boss leaves in style" },
    { "do": "tweak", "what": "gull", "ride": null, "sit": 0 },
    { "do": "tweak", "what": "gull2", "ride": null, "sit": 0 },
    { "together": [
      { "do": "move", "who": "gull", "path": [{ "at": "gull" }, [120, 92], [80, 80], ["L-30", 70]], "time": 2.6, "exit": true },
      { "do": "move", "who": "gull2", "path": [{ "at": "gull2" }, [190, 90], [230, 76], ["R+30", 66]], "time": 2.4, "exit": true }
    ] },
    { "do": "tweak", "what": "trap", "over": false, "state": "hidden" },
    { "do": "tweak", "what": "wilson", "away": false },
    { "do": "fx", "kind": "dust", "at": "wilson" },
    { "do": "anim", "anim": "dazed", "for": 1.4 },
    { "do": "hat", "kind": "hair" },
    { "do": "tweak", "what": "swag", "state": "gull", "worn": true },
    { "do": "move", "who": "gull", "path": [["L-30", 74], [100, 70], [180, 66], ["R+30", 60]], "time": 4, "exit": true },
    { "do": "face", "dir": "camera" },
    { "do": "anim", "anim": "stare", "for": 2 },
    { "do": "tweak", "what": "swag", "state": "hidden", "worn": false },
    { "together": [
      { "do": "expression", "is": "angry", "for": 2 },
      { "do": "say", "kind": "grawlix", "for": 1.6 }
    ] },
    { "do": "set", "values": { "gull_gang": { "add": 1 } } }
  ]
});
