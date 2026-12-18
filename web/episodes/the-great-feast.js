// The Great Feast (Marco's story): a starving Wilson catches a gull, a fish and finally a wild hog
// (which had its own ideas about dinner), eats the lot, grows enormous, sinks a lifeboat with his
// weight and swims home thin again... just as another hog turns up.
// Episode data: plain JSON.
castawayEpisode({
  "id": "the-great-feast",
  "title": "The Great Feast",
  "time": "day",
  "weight": 3,
  "requires": { "island_damage": 0 },
  "scene": {
    "hat": "captain",
    "props": { "forest": { "x": 212 }, "anvil": { "x": 224 } }
  },
  "script": [
    { "do": "place", "x": 150, "face": "left", "anim": "sitIdle" },
    { "do": "wait", "for": 0.6 },

    { "together": [ { "do": "anim", "anim": "growlSit", "for": 1.6 }, { "do": "think", "icon": "drumstick", "for": 3.2 } ] },
    { "do": "anim", "anim": "sitIdle", "for": 1.6 },

    { "comment": "a gull lands on the beach..." },
    { "together": [
      { "do": "move", "who": "gull", "path": [["R+15", 60], [140, 96], [114, 127]], "time": 3.2 },
      { "then": [ { "do": "wait", "for": 2.2 }, { "do": "anim", "anim": "startle", "for": 0.5 } ] }
    ] },
    { "do": "rise" },
    { "do": "walk", "to": 128, "anim": "sneak", "speed": 5 },
    { "together": [ { "do": "anim", "anim": "pounce", "for": 0.6 }, { "do": "run", "to": 117, "speed": 32, "keepAnim": true } ] },
    { "do": "fx", "kind": "feathers", "at": [114, 125] },
    { "do": "hide", "what": "gull" },
    { "do": "pickup", "what": "bird" },
    { "do": "anim", "anim": "cheer", "for": 1.2 },
    { "do": "show", "what": "bird", "at": { "at": "wilson", "dx": 6, "dy": -1.8 } },

    { "comment": "...then a fish" },
    { "do": "walk", "to": 92 },
    { "do": "face", "dir": "left" },
    { "do": "fetch", "what": "rod" },
    { "together": [ { "do": "anim", "anim": "cast", "for": 0.8 }, { "then": [ { "do": "wait", "for": 0.36 }, { "do": "rod", "cast": { "at": "wilson", "dx": -46, "dy": 15 } } ] } ] },
    { "do": "anim", "anim": "fish", "for": 2.5 },
    { "do": "rod", "bite": 1, "for": 0.3 },
    { "do": "anim", "anim": "reel", "for": 2.6 },
    { "do": "drop", "what": "fish", "from": "bob", "onto": "wilson.hand", "time": 0.7, "catch": true },
    { "do": "rod", "cast": null },
    { "do": "stow", "what": "rod" },
    { "do": "hide", "what": "rod" },
    { "do": "anim", "anim": "cheer", "for": 1 },
    { "do": "walk", "to": 112 },
    { "do": "show", "what": "fish", "at": { "at": "wilson", "dx": 3, "dy": -1.2 } },

    { "comment": "a wild hog. Knife and fork, both of them." },
    { "do": "move", "who": "hog", "path": [["R+20", 133], [192, 133]], "time": 2.4 },
    { "do": "face", "dir": "right" },
    { "do": "anim", "anim": "stare", "for": 1.6 },
    { "do": "fetch", "what": "cutlery", "from": "pocket" },
    { "do": "anim", "anim": "cutlery", "for": 1.4 },
    { "do": "tweak", "what": "hog", "pose": "beg", "cutlery": true },
    { "do": "anim", "anim": "cutlery", "for": 1.8 },
    { "do": "tweak", "what": "hog", "eyes": "wide" },
    { "do": "anim", "anim": "cutlery", "for": 1.2 },
    { "do": "tweak", "what": "hog", "pose": "stand", "cutlery": false },

    { "comment": "the chase: off to the right, back across the beach, cornered at the water" },
    { "together": [
      { "do": "move", "who": "hog", "path": [[192, 133], [225, 133], ["R+25", 133]], "time": 1.1 },
      { "then": [ { "do": "wait", "for": 0.3 }, { "do": "run", "to": "R+12" } ] }
    ] },
    { "do": "hide", "what": "cutlery" },
    { "do": "wait", "for": 0.7 },
    { "together": [
      { "do": "move", "who": "hog", "path": [["R+25", 133], [160, 133], [98, 133]], "time": 2.2 },
      { "then": [ { "do": "wait", "for": 0.5 }, { "do": "run", "to": 112, "anim": "panic" } ] }
    ] },
    { "do": "tweak", "what": "hog", "dir": 1 },
    { "together": [ { "do": "anim", "anim": "pounce", "for": 0.6 }, { "do": "run", "to": 101, "speed": 32, "keepAnim": true } ] },
    { "together": [
      { "do": "fx", "kind": "dust", "at": [100, 130] },
      { "do": "fx", "kind": "dust", "at": [104, 128] },
      { "do": "fx", "kind": "bonk", "at": [101, 120] },
      { "do": "anim", "anim": "ouch", "for": 1.2 }
    ] },
    { "do": "hide", "what": "hog" },
    { "do": "fx", "kind": "dust", "at": [100, 131] },
    { "do": "anim", "anim": "cheer", "for": 1.2 },

    { "comment": "the cooking" },
    { "do": "walk", "to": 127 },
    { "do": "face", "dir": "right" },
    { "do": "show", "what": "fire", "at": { "at": "wilson", "dx": 18, "dy": 0 } },
    { "do": "anim", "anim": "pickUp", "for": 0.5 },
    { "do": "grow", "what": "fire", "to": 1, "for": 1.2 },
    { "do": "show", "what": "spit", "at": { "at": "fire" } },
    { "do": "show", "what": "bird", "at": { "at": "fire", "dx": -7, "dy": -1.5 } },
    { "do": "show", "what": "fish", "at": { "at": "fire", "dx": 7, "dy": -1 } },
    { "do": "anim", "anim": "sitDown", "for": 0.6 },
    { "together": [
      { "do": "anim", "anim": "sitIdle", "for": 4 },
      { "do": "tweak", "what": "bird", "cooked": 1, "for": 3.5 },
      { "do": "tweak", "what": "fish", "cooked": 1, "for": 3 },
      { "do": "tweak", "what": "spit", "cooked": 1, "for": 4 }
    ] },

    { "comment": "and the eating" },
    { "do": "pickup", "what": "bird" },
    { "together": [ { "do": "anim", "anim": "eat", "for": 4.8 }, { "do": "tweak", "what": "wilson", "fat": 0.3, "for": 4.8 } ] },
    { "do": "hide", "what": "bird" },
    { "do": "pickup", "what": "fish" },
    { "together": [ { "do": "anim", "anim": "eat", "for": 4.8 }, { "do": "tweak", "what": "wilson", "fat": 0.5, "for": 4.8 } ] },
    { "do": "hide", "what": "fish" },
    { "together": [
      { "do": "anim", "anim": "eat", "for": 3.6 },
      { "do": "tweak", "what": "spit", "eaten": 1, "for": 3.4 },
      { "do": "tweak", "what": "wilson", "fat": 1, "for": 3.6 }
    ] },
    { "do": "anim", "anim": "sitIdle", "for": 0.6 },
    { "together": [
      { "do": "move", "who": "gull", "path": [["L-12", 98], [100, 94], ["R+12", 92]], "time": 4.4 },
      { "then": [
        { "do": "wait", "for": 1.2 },
        { "do": "tweak", "what": "wilson", "popped": true },
        { "do": "drop", "what": "button", "from": "wilson.belly", "onto": [100, 94], "time": 0.7, "exit": true },
        { "do": "fx", "kind": "bonk", "at": [100, 94] },
        { "do": "fx", "kind": "feathers", "at": [100, 94] }
      ] },
      { "then": [ { "do": "wait", "for": 1.2 }, { "do": "anim", "anim": "startle", "for": 0.4 }, { "do": "anim", "anim": "sitIdle", "for": 1.4 } ] }
    ] },
    { "do": "hide", "what": "gull" },
    { "together": [ { "do": "grow", "what": "fire", "to": 0, "for": 1.5 }, { "do": "anim", "anim": "sitIdle", "for": 1.5 } ] },
    { "do": "hide", "what": "spit" },

    { "comment": "enormous, he leans against the palm" },
    { "do": "anim", "anim": "standUp", "for": 0.9 },
    { "do": "walk", "to": "palm", "offset": -11, "anim": "waddle", "speed": 7 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "sitDown", "for": 0.6 },
    { "do": "anim", "anim": "lounge", "for": 2 },

    { "comment": "an empty lifeboat: his chance to escape!" },
    { "do": "show", "what": "lifeboat", "at": ["L-35", 134] },
    { "together": [
      { "do": "move", "who": "lifeboat", "path": [["L-35", 134], [40, 134], [58, 134]], "time": 5, "float": true },
      { "then": [ { "do": "anim", "anim": "lounge", "for": 2.6 }, { "do": "anim", "anim": "startle", "for": 0.5 }, { "do": "anim", "anim": "cheer", "for": 1.6 } ] }
    ] },
    { "do": "fetch", "what": "paddle", "back": false },
    { "do": "walk", "to": 74, "anim": "waddle", "speed": 10 },
    { "do": "board", "what": "lifeboat" },
    { "do": "face", "dir": "left" },
    { "comment": "he paddles well out to sea before the boat starts to give" },
    { "together": [
      { "do": "anim", "anim": "paddle", "for": 10 },
      { "do": "move", "who": "lifeboat", "path": [[58, 134], [32, 134], ["L+24", 134]], "time": 10, "float": true }
    ] },
    { "do": "tweak", "what": "lifeboat", "sink": 0.25, "for": 0.8 },
    { "do": "anim", "anim": "wiggle", "for": 1.2 },
    { "do": "tweak", "what": "lifeboat", "sink": 0.5, "for": 1 },
    { "together": [ { "do": "anim", "anim": "triumph", "for": 2 }, { "do": "tweak", "what": "lifeboat", "sink": 0.75, "for": 2 } ] },
    { "together": [
      { "do": "tweak", "what": "lifeboat", "sink": 1.3, "for": 1.2 },
      { "do": "fx", "kind": "splash", "at": { "at": "lifeboat", "dy": 1 } },
      { "then": [ { "do": "wait", "for": 0.6 }, { "do": "tweak", "what": "wilson", "under": 1, "for": 0.7 } ] }
    ] },
    { "do": "stow", "what": "paddle", "lost": true },
    { "do": "board", "what": null },
    { "do": "hat", "kind": "hair" },
    { "do": "show", "what": "hat", "at": { "at": "wilson", "dx": 0, "dy": 0 } },
    { "do": "hide", "what": "lifeboat" },
    { "do": "fx", "kind": "splash", "at": { "at": "wilson", "dx": 2, "dy": 1 } },
    { "do": "wait", "for": 2.2 },

    { "comment": "he comes up, grabs the hat, and swims all the way back" },
    { "do": "anim", "anim": "swim", "for": 0.1 },
    { "together": [ { "do": "tweak", "what": "wilson", "under": 0, "for": 0.8 }, { "do": "fx", "kind": "splash", "at": { "at": "wilson", "dy": 1 } } ] },
    { "do": "hide", "what": "hat" },
    { "do": "hat", "kind": "captain" },
    { "do": "face", "dir": "right" },
    { "together": [
      { "do": "walk", "to": 92, "anim": "swim", "speed": 4 },
      { "do": "tweak", "what": "wilson", "fat": 0, "for": 20 }
    ] },
    { "do": "expression", "is": "exhausted" },
    { "do": "walk", "to": "palm", "offset": -11, "speed": 9 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "sitDown", "for": 0.6 },
    { "do": "anim", "anim": "sitIdle", "for": 1.8 },
    { "do": "expression", "is": null },
    { "do": "anim", "anim": "sleep", "for": 1.6 },
    { "do": "anim", "anim": "wake", "for": 0.5 },
    { "together": [ { "do": "anim", "anim": "growlSit", "for": 1.4 }, { "do": "think", "icon": "drumstick", "for": 2.4 } ] },

    { "comment": "another lifeboat, far out. And another hog." },
    { "do": "tweak", "what": "lifeboat", "far": 1, "sink": 0 },
    { "do": "show", "what": "lifeboat", "at": [40, 91] },
    { "together": [ { "do": "move", "who": "lifeboat", "path": [[40, 91], [70, 91]], "time": 6, "float": true }, { "do": "anim", "anim": "sitIdle", "for": 2 } ] },
    { "do": "move", "who": "hog", "path": [["R+20", 133], [212, 133]], "time": 2.4 },
    { "do": "tweak", "what": "hog", "eyes": "open" },
    { "comment": "round to the other side of the palm, so he faces the hog with his back to the trunk" },
    { "do": "rise" },
    { "do": "walk", "to": "palm", "offset": 12 },
    { "do": "face", "dir": "right" },
    { "do": "anim", "anim": "sitDown", "for": 0.6 },
    { "do": "fetch", "what": "cutlery", "from": "pocket" },
    { "do": "anim", "anim": "cutlerySit", "for": 3 },
    { "do": "fade", "to": 1 },
    { "do": "wait", "for": 1.4 },

    { "do": "set", "values": { "weight": "skinny", "hunger": "starving", "lifeboat_destroyed": true } }
  ]
});
