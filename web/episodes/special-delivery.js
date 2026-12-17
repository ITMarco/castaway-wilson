// Special Delivery (Marco's story): an old red biplane drops a crate of food and an inflatable
// dinghy. Wilson eats first, then blows the boat up by mouth until his head is as red as the plane,
// sleeps it off, and paddles away to freedom... until a shark takes a bite out of the plan.
// Episode data: plain JSON.
castawayEpisode({
  "id": "special-delivery",
  "title": "Special Delivery",
  "time": "day",
  "weight": 3,
  "requires": { "island_damage": 0 },
  "scene": {
    "props": { "forest": { "x": 214 }, "anvil": { "x": 226 } }
  },
  "script": [
    { "do": "place", "x": 150, "face": "left", "anim": "sitIdle" },
    { "do": "wait", "for": 1.2 },

    { "comment": "a red biplane comes in low over the island and drops two parcels" },
    { "together": [
      { "do": "move", "who": "plane", "path": [["L-50", 36], [100, 50], [170, 48], ["R+50", 30]], "time": 7 },
      { "then": [
        { "do": "wait", "for": 0.9 },
        { "do": "anim", "anim": "startle", "for": 0.5 },
        { "do": "anim", "anim": "lookUp", "for": 1 },
        { "do": "face", "dir": "right" },
        { "do": "anim", "anim": "wave", "for": 3 }
      ] },
      { "then": [
        { "do": "wait", "for": 2.4 },
        { "do": "show", "what": "crate", "at": { "at": "plane", "dy": 5 } },
        { "together": [
          { "do": "tweak", "what": "crate", "chute": 1, "for": 0.8 },
          { "do": "move", "who": "crate", "path": [{ "at": "crate" }, [118, 96], [112, 133]], "time": 4.5 }
        ] },
        { "do": "fx", "kind": "dust", "at": [112, 132] },
        { "do": "tweak", "what": "crate", "chute": 0, "for": 0.8 }
      ] },
      { "then": [
        { "do": "wait", "for": 4.4 },
        { "do": "show", "what": "dinghy", "at": { "at": "plane", "dy": 5 } },
        { "together": [
          { "do": "tweak", "what": "dinghy", "chute": 1, "for": 0.8 },
          { "do": "move", "who": "dinghy", "path": [{ "at": "dinghy" }, [186, 96], [192, 133]], "time": 4.5 }
        ] },
        { "do": "fx", "kind": "dust", "at": [192, 132] },
        { "do": "tweak", "what": "dinghy", "chute": 0, "for": 0.8 }
      ] }
    ] },
    { "do": "hide", "what": "plane" },
    { "do": "anim", "anim": "cheer", "for": 1.2 },

    { "comment": "first things first: the food (a sandwich, then another)" },
    { "do": "walk", "to": "crate", "offset": 15 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "pickUp", "for": 0.5 },
    { "do": "tweak", "what": "crate", "open": true },
    { "do": "fx", "kind": "dust", "at": { "at": "crate", "dy": -8 } },
    { "do": "show", "what": "sandwich", "at": { "at": "crate", "dy": -6 } },
    { "do": "pickup", "what": "sandwich" },
    { "do": "anim", "anim": "cheer", "for": 1 },
    { "do": "anim", "anim": "sitDown", "for": 0.6 },
    { "together": [ { "do": "anim", "anim": "eat", "for": 4.8 }, { "do": "tweak", "what": "wilson", "fat": 0.15, "for": 4.8 } ] },
    { "do": "hide", "what": "sandwich" },
    { "do": "anim", "anim": "sitIdle", "for": 0.5 },
    { "do": "tweak", "what": "sandwich", "bites": 0 },
    { "do": "show", "what": "sandwich" },
    { "do": "pickup", "what": "sandwich" },
    { "together": [ { "do": "anim", "anim": "eat", "for": 4.8 }, { "do": "tweak", "what": "wilson", "fat": 0.25, "for": 4.8 } ] },
    { "do": "hide", "what": "sandwich" },
    { "together": [ { "do": "anim", "anim": "happy", "for": 2.6 }, { "do": "think", "icon": "boat", "for": 2.6 } ] },

    { "comment": "then the boat: there is no pump, only a tube and his lungs" },
    { "do": "rise" },
    { "do": "walk", "to": "dinghy", "offset": 30 },
    { "do": "face", "dir": "right" },
    { "do": "anim", "anim": "pickUp", "for": 0.5 },
    { "do": "tweak", "what": "dinghy", "packed": false },
    { "do": "fx", "kind": "dust", "at": [192, 131] },
    { "do": "anim", "anim": "stare", "for": 1.4 },
    { "do": "tweak", "what": "dinghy", "hose": true },
    { "together": [
      { "do": "anim", "anim": "blow", "for": 4.2 },
      { "do": "tweak", "what": "dinghy", "inflate": 0.4, "for": 4.2 },
      { "do": "tweak", "what": "wilson", "flush": 0.5, "for": 4.2 }
    ] },
    { "do": "anim", "anim": "pant", "for": 1.8 },
    { "together": [
      { "do": "anim", "anim": "blow", "for": 4.2 },
      { "do": "tweak", "what": "dinghy", "inflate": 1, "for": 4.2 },
      { "do": "tweak", "what": "wilson", "flush": 1, "for": 4.2 }
    ] },
    { "do": "tweak", "what": "dinghy", "hose": false },
    { "do": "anim", "anim": "dazed", "for": 1.4 },
    { "do": "anim", "anim": "sitDown", "for": 0.5 },
    { "together": [
      { "do": "anim", "anim": "flop", "for": 3.2 },
      { "then": [
        { "do": "fx", "kind": "smoke", "at": "wilson.head" }, { "do": "wait", "for": 0.5 },
        { "do": "fx", "kind": "smoke", "at": "wilson.head" }, { "do": "wait", "for": 0.5 },
        { "do": "fx", "kind": "smoke", "at": "wilson.head" }
      ] }
    ] },
    { "together": [ { "do": "anim", "anim": "sleep", "for": 3 }, { "do": "tweak", "what": "wilson", "flush": 0.3, "for": 3 } ] },

    { "comment": "after a while" },
    { "do": "fade", "to": 1 },
    { "do": "wait", "for": 1.3 },
    { "do": "tweak", "what": "wilson", "flush": 0 },
    { "do": "fade", "to": 0 },
    { "do": "anim", "anim": "sleep", "for": 1.4 },
    { "do": "anim", "anim": "wake", "for": 0.7 },
    { "do": "rise" },
    { "do": "anim", "anim": "cheer", "for": 1.2 },

    { "comment": "down to the water, and away" },
    { "do": "tweak", "what": "dinghy", "tow": true },
    { "together": [
      { "do": "walk", "to": 92, "speed": 8, "anim": "tow" },
      { "do": "move", "who": "dinghy", "path": [[192, 133], [150, 133], [114, 133]], "time": 7.4 }
    ] },
    { "do": "tweak", "what": "dinghy", "tow": false },
    { "do": "face", "dir": "right" },
    { "do": "anim", "anim": "pickUp", "for": 0.5 },
    { "do": "face", "dir": "left" },
    { "do": "move", "who": "dinghy", "path": [[114, 133], [82, 134], [62, 134]], "time": 1.8, "float": true },
    { "do": "fetch", "what": "paddle" },
    { "do": "walk", "to": "dinghy", "speed": 7 },
    { "do": "board", "what": "dinghy" },
    { "do": "face", "dir": "left" },
    { "together": [
      { "do": "anim", "anim": "paddle", "for": 9 },
      { "do": "move", "who": "dinghy", "path": [[62, 134], [36, 134], ["L+24", 134]], "time": 9, "float": true }
    ] },
    { "do": "anim", "anim": "triumph", "for": 1.6 },

    { "comment": "a fin" },
    { "together": [
      { "do": "move", "who": "shark", "path": [["L-30", 140.5], { "at": "dinghy", "dx": -14, "dy": 6.5 }, { "at": "dinghy", "dx": 12, "dy": 6.5 }], "water": 134, "time": 3 },
      { "then": [ { "do": "wait", "for": 1.8 }, { "do": "anim", "anim": "eek", "for": 1.2 } ] }
    ] },
    { "comment": "round the back of the boat, then round the front, closer" },
    { "together": [
      { "do": "move", "who": "shark", "path": [{ "at": "dinghy", "dx": 12, "dy": 6.5 }, { "at": "dinghy", "dx": 30, "dy": 6.5 }, { "at": "dinghy", "dx": 44, "dy": 6.5 }], "water": 134, "time": 2.4 },
      { "do": "anim", "anim": "eek", "for": 2.4 }
    ] },
    { "do": "tweak", "what": "shark", "front": true },
    { "together": [
      { "do": "move", "who": "shark", "path": [{ "at": "dinghy", "dx": 44, "dy": 7 }, { "at": "dinghy", "dx": 48, "dy": 7.5 }, { "at": "dinghy", "dx": 38, "dy": 7.5 }, { "at": "dinghy", "dx": 30, "dy": 7.5 }], "water": 134, "time": 3 },
      { "do": "anim", "anim": "eek", "for": 3 }
    ] },
    { "comment": "CHOMP" },
    { "together": [
      { "do": "move", "who": "shark", "path": [{ "at": "dinghy", "dx": 30, "dy": 7.5 }, { "at": "dinghy", "dx": 24, "dy": -5 }, { "at": "dinghy", "dx": 14, "dy": -8 }], "water": 134, "time": 0.55 },
      { "do": "tweak", "what": "shark", "bite": 1, "for": 0.45 }
    ] },
    { "do": "tweak", "what": "shark", "bite": 0, "for": 0.12 },
    { "do": "fx", "kind": "bonk", "at": { "at": "dinghy", "dy": -5 } },
    { "do": "tweak", "what": "dinghy", "bitten": true },
    { "do": "stow", "what": "paddle", "lost": true },
    { "do": "board", "what": null },
    { "together": [
      { "do": "move", "who": "shark", "path": [{ "at": "dinghy", "dx": 14, "dy": -8 }, { "at": "dinghy", "dx": 2, "dy": 0 }, { "at": "dinghy", "dx": -10, "dy": 14 }], "water": 134, "time": 0.6 },
      { "do": "fx", "kind": "splash", "at": { "at": "wilson", "dy": 1 } },
      { "do": "anim", "anim": "swim", "for": 0.1 },
      { "do": "tweak", "what": "wilson", "under": 0.6, "for": 0.3 }
    ] },

    { "comment": "pfffffft: the dinghy goes off like a balloon" },
    { "together": [
      { "do": "move", "who": "dinghy", "path": [{ "at": "dinghy", "dx": 0, "dy": 0 }, { "at": "dinghy", "dx": -12, "dy": -22 }, { "at": "dinghy", "dx": 16, "dy": -42 }, { "at": "dinghy", "dx": -18, "dy": -64 }, { "at": "dinghy", "dx": 20, "dy": -86 }, ["L-30", 18]], "time": 3 },
      { "do": "tweak", "what": "dinghy", "inflate": 0.1, "for": 3 },
      { "then": [ { "do": "wait", "for": 0.8 }, { "do": "tweak", "what": "wilson", "under": 0, "for": 0.5 }, { "do": "anim", "anim": "swim", "for": 1.7 } ] }
    ] },
    { "do": "hide", "what": "dinghy" },
    { "do": "tweak", "what": "shark", "front": false },

    { "comment": "and he swims for it, the fin circling him all the way" },
    { "do": "face", "dir": "right" },
    { "together": [
      { "do": "walk", "to": 84, "anim": "swim", "speed": 4.6 },
      { "do": "circle", "who": "shark", "around": "wilson", "r": 26, "rTo": 14, "depth": 3, "speed": 14, "water": 134, "time": 30, "untilAshore": true }
    ] },
    { "together": [
      { "do": "run", "to": "palm", "offset": -11, "anim": "panic" },
      { "do": "circle", "who": "shark", "around": { "at": "shore", "dx": -12, "sea": true }, "r": 10, "depth": 2.5, "speed": 18, "water": 134, "time": 3.4, "exit": "L-30" }
    ] },
    { "do": "hide", "what": "shark" },
    { "do": "face", "dir": "left" },
    { "do": "expression", "is": "exhausted" },
    { "do": "anim", "anim": "sitDown", "for": 0.6 },
    { "do": "anim", "anim": "sitIdle", "for": 1 },

    { "comment": "what is left of the dinghy comes back down" },
    { "do": "tweak", "what": "dinghy", "inflate": 0.04 },
    { "do": "show", "what": "dinghy", "at": [150, -20] },
    { "do": "move", "who": "dinghy", "path": [[150, -20], [172, 30], [146, 80], { "at": "wilson.head", "dy": 3 }], "time": 4.5 },
    { "do": "tweak", "what": "dinghy", "drape": true },
    { "do": "fx", "kind": "splash", "at": "wilson.head" },
    { "do": "anim", "anim": "sitIdle", "for": 1.2 },
    { "do": "anim", "anim": "sitIdle", "for": 2 },
    { "do": "fade", "to": 1 },
    { "do": "wait", "for": 1.4 },

    { "do": "set", "values": { "hunger": "full", "energy": "tired", "shark": "hungry" } }
  ]
});
