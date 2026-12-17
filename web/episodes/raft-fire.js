// Up in Smoke: Wilson dreams of a raft, digs where X marks the spot and finds a treasure chest full
// of hardware (and a log far longer than the chest). One dust cloud of hammering later there is a
// raft, with an old office shirt for a sail and a tie flying from the mast. He christens it with a celebratory flare, which comes down on the sail.
// A quick change behind the palm and out runs a firefighter with a bucket. The fire fights back and
// singes him, he wins anyway, and the mast falls on his helmet (which is what helmets are for).
// Then the raft quietly crumbles into a heap of ash. At least the embers are nice and warm.
// Episode data: each object passed in is plain JSON. The raft is in js/raft.js.
castawayEpisode({
  "id": "raft-fire",
  "title": "Up in Smoke",
  "weight": 1,
  "rest": 5,
  "scene": { "props": { "forest": { "x": 200 }, "anvil": { "x": 214 } } },
  "script": [
    { "do": "place", "x": 150, "face": "left" },
    { "comment": "a dream of a raft. one tree on the island, and he is not cutting that down again" },
    { "do": "think", "icon": "boat", "for": 2.4 },
    { "do": "face", "dir": "right" },
    { "do": "anim", "anim": "stare", "for": 1 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "shrug", "for": 1.2 },
    { "comment": "X marks the spot" },
    { "do": "think", "icon": "x", "for": 1.4 },
    { "do": "fetch", "what": "shovel", "back": false },
    { "do": "walk", "to": 126 },
    { "do": "face", "dir": "left" },
    { "do": "dig", "with": "shovel", "for": 3.2 },
    { "do": "stow", "what": "shovel" },
    { "comment": "klonk" },
    { "do": "show", "what": "chest", "at": { "at": "hole" } },
    { "do": "fx", "kind": "bonk", "at": { "at": "hole", "dy": -4 } },
    { "do": "anim", "anim": "startle", "for": 0.6 },
    {
      "together": [
        { "do": "anim", "anim": "pickUp", "for": 1.2 },
        { "do": "tweak", "what": "chest", "rise": 1, "for": 1.2 }
      ]
    },
    { "do": "walk", "to": 134 },
    { "do": "face", "dir": "left" },
    {
      "together": [
        { "do": "tweak", "what": "chest", "open": 1, "for": 0.8 },
        { "do": "fx", "kind": "sparkle", "at": { "at": "chest", "dy": -10 } }
      ]
    },
    { "do": "anim", "anim": "cheer", "for": 1.2 },
    { "do": "anim", "anim": "peek", "for": 1 },
    { "comment": "no gold. hardware. and one log, much longer than the chest" },
    { "do": "anim", "anim": "idle", "for": 0.2 },
    { "do": "tweak", "what": "chest", "pull": 1, "for": 1.8 },
    { "do": "face", "dir": "camera" },
    { "do": "anim", "anim": "stare", "for": 1.4 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "nod", "for": 1 },
    { "comment": "building it, the cartoon way" },
    { "do": "tweak", "what": "raft", "building": true },
    { "do": "show", "what": "raft", "at": [105, 133] },
    { "do": "tweak", "what": "wilson", "away": true },
    { "do": "fx", "kind": "dust", "at": "wilson" },
    { "do": "tweak", "what": "raft", "cloud": 1, "for": 0.4 },
    { "do": "hide", "what": "chest" },
    { "do": "hide", "what": "hole" },
    { "do": "wait", "for": 4.2 },
    { "do": "tweak", "what": "raft", "building": false },
    { "do": "place", "x": 134, "face": "left" },
    { "do": "tweak", "what": "wilson", "away": false },
    { "do": "tweak", "what": "raft", "cloud": 0, "for": 0.6 },
    { "comment": "the proud shipbuilder" },
    { "do": "anim", "anim": "stare", "for": 1 },
    { "do": "think", "icon": "boat", "for": 1.6 },
    { "do": "anim", "anim": "cheer", "for": 1 },
    { "comment": "she needs a proper launch: a flare, aimed up and over the bows" },
    { "do": "fetch", "what": "flaregun" },
    { "do": "anim", "anim": "aim", "for": 1.1 },
    {
      "together": [
        { "do": "anim", "anim": "fire", "for": 0.7 },
        { "do": "flare", "time": 0.8, "height": 78 }
      ]
    },
    { "do": "anim", "anim": "cheer", "for": 1.4 },
    { "comment": "the sparks come down. on the sail. a wisp of smoke. he looks at us. he looks back" },
    { "do": "fx", "kind": "exhale", "at": { "at": "raft", "dx": 2, "dy": -24 } },
    { "do": "anim", "anim": "idle", "for": 0.6 },
    { "do": "fx", "kind": "exhale", "at": { "at": "raft", "dx": -1, "dy": -26 } },
    { "do": "face", "dir": "camera" },
    { "do": "anim", "anim": "stare", "for": 1.4 },
    { "do": "face", "dir": "left" },
    { "do": "tweak", "what": "raft", "burn": 0.25, "sail": 0.9, "for": 1.2 },
    { "comment": "whoosh" },
    {
      "together": [
        { "do": "tweak", "what": "raft", "burn": 1, "sail": 0.7, "for": 1 },
        { "do": "anim", "anim": "startle", "for": 0.6 }
      ]
    },
    { "do": "anim", "anim": "panic", "for": 1.2 },
    { "do": "think", "icon": "!", "for": 1 },
    { "comment": "this calls for a professional" },
    { "do": "run", "to": 166, "anim": "panic" },
    {
      "together": [
        { "do": "change", "into": "firefighter", "side": -1, "for": 3.2 },
        { "do": "tweak", "what": "raft", "sail": 0.4, "char": 0.35, "for": 3.2 }
      ]
    },
    { "do": "anim", "anim": "cheer", "for": 0.8 },
    { "do": "stow", "what": "flaregun" },
    { "do": "fetch", "what": "bucket", "back": false },
    { "do": "run", "to": 131 },
    { "do": "face", "dir": "left" },
    { "comment": "round one" },
    {
      "together": [
        { "do": "anim", "anim": "bail", "for": 3 },
        { "do": "tweak", "what": "raft", "burn": 0.28, "for": 3 },
        {
          "then": [
            { "do": "wait", "for": 0.6 }, { "do": "fx", "kind": "splash", "at": { "at": "raft", "dx": 6, "dy": -6 } },
            { "do": "wait", "for": 1 }, { "do": "fx", "kind": "splash", "at": { "at": "raft", "dx": -2, "dy": -6 } },
            { "do": "wait", "for": 1 }, { "do": "fx", "kind": "splash", "at": { "at": "raft", "dx": -8, "dy": -6 } }
          ]
        }
      ]
    },
    { "do": "anim", "anim": "idle", "for": 0.5 },
    { "comment": "the fire fights back, and singes him" },
    {
      "together": [
        { "do": "tweak", "what": "raft", "burn": 1.3, "sail": 0.15, "for": 0.4 },
        { "do": "anim", "anim": "startle", "for": 0.7 },
        { "do": "tweak", "what": "wilson", "flush": 1, "for": 0.4 }
      ]
    },
    { "do": "fx", "kind": "smoke", "at": "wilson.head" },
    { "do": "expression", "is": "angry", "for": 2.2 },
    { "do": "say", "kind": "grawlix", "for": 1.4 },
    { "comment": "round two, and this time it is personal" },
    {
      "together": [
        { "do": "anim", "anim": "bail", "for": 4.4 },
        { "do": "tweak", "what": "raft", "burn": 0, "sail": 0, "char": 1, "for": 4.4 },
        { "do": "tweak", "what": "wilson", "flush": 0, "for": 3 },
        {
          "then": [
            { "do": "wait", "for": 0.5 }, { "do": "fx", "kind": "splash", "at": { "at": "raft", "dx": 4, "dy": -6 } },
            { "do": "wait", "for": 0.7 }, { "do": "fx", "kind": "splash", "at": { "at": "raft", "dx": -6, "dy": -6 } },
            { "do": "wait", "for": 0.7 }, { "do": "fx", "kind": "splash", "at": { "at": "raft", "dx": 10, "dy": -6 } },
            { "do": "wait", "for": 0.7 }, { "do": "fx", "kind": "splash", "at": { "at": "raft", "dx": -10, "dy": -6 } },
            { "do": "wait", "for": 0.7 }, { "do": "fx", "kind": "splash", "at": { "at": "raft", "dx": 0, "dy": -6 } }
          ]
        }
      ]
    },
    { "do": "stow", "what": "bucket" },
    { "do": "fx", "kind": "smoke", "at": { "at": "raft", "dy": -6 } },
    { "do": "expression", "is": "exhausted", "for": 2 },
    { "do": "anim", "anim": "pant", "for": 1.6 },
    { "do": "anim", "anim": "cheer", "for": 1 },
    { "comment": "the mast has had enough too" },
    { "do": "tweak", "what": "raft", "fall": 1, "for": 0.7 },
    { "do": "fx", "kind": "bonk", "at": "wilson.head" },
    { "do": "set", "values": { "bonks": { "add": 1 } } },
    { "do": "anim", "anim": "dazed", "for": 1.4 },
    { "comment": "but he was wearing his helmet" },
    { "do": "face", "dir": "camera" },
    { "do": "expression", "is": "happy", "for": 1.6 },
    { "do": "anim", "anim": "nod", "for": 1.6 },
    { "comment": "and the raft gives up" },
    {
      "together": [
        { "do": "tweak", "what": "raft", "ash": 1, "for": 1.4 },
        { "then": [{ "do": "fx", "kind": "dust", "at": { "at": "raft", "dx": -6 } }, { "do": "wait", "for": 0.5 }, { "do": "fx", "kind": "dust", "at": { "at": "raft", "dx": 8 } }] }
      ]
    },
    { "do": "anim", "anim": "stare", "for": 1.8 },
    { "do": "face", "dir": "left" },
    { "do": "expression", "is": "sad", "for": 2.4 },
    { "do": "anim", "anim": "sigh", "for": 2 },
    { "comment": "out of uniform, and the bright side" },
    { "do": "walk", "to": 166 },
    { "do": "change", "into": null, "side": 1, "for": 2.6 },
    { "do": "walk", "to": 132 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "sitDown", "for": 0.7 },
    { "do": "anim", "anim": "sitIdle", "for": 1.2 },
    { "do": "think", "icon": "drumstick", "for": 2.4 },
    { "do": "expression", "is": "happy" },
    { "do": "anim", "anim": "happy", "for": 2.4 },
    { "comment": "the embers go out with the scene" },
    { "do": "fade", "to": 1 },
    { "do": "wait", "for": 1.3 },
    { "do": "hide", "what": "raft" }
  ]
});
