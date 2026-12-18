// Trick or Treat (Marco's story, 12-18; Halloween week, nights only): Wilson carves a coconut into a
// jack-o'-lantern and lights it. Cobwebs creep across the palm, spiders let themselves down, bats
// circle the moon, and one spider drops right in front of his nose. Then a rowing boat full of
// children in costume (a witch, a ghost, a pumpkin) comes round the island: TRICK OR TREAT! No
// sweets... except the office candy jar in his briefcase. They get the lot and row off happy.
//   seconds (50%): a second boatload turns up (a vampire, a mummy, a cat). The jar is empty. He blows
//                  out the lantern and plays dead, which does not fool them: TRICK! A boot, on the head.
// Props and animals: web/js/halloween.js. Test the variant with ?variant=seconds (none: ?variant=none).
castawayEpisode({
  "id": "trick-or-treat",
  "title": "Trick or Treat",
  "time": "night",
  "weight": 4,
  "rest": 3,
  "requires": { "holiday": "halloween" },
  "scene": { "props": { "forest": { "x": 206 } } },
  "script": [
    { "do": "place", "x": 128, "face": "left", "anim": "idle" },
    { "do": "show", "what": "spooky" },
    { "do": "show", "what": "lantern", "at": [117, 133] },
    { "do": "tweak", "what": "candy", "fill": 1 },

    { "comment": "a coconut, a sharp shell, a face" },
    { "do": "anim", "anim": "stare", "for": 1 },
    { "together": [
      { "do": "anim", "anim": "paint", "for": 4 },
      { "do": "tweak", "what": "lantern", "carve": 1, "for": 4 },
      { "do": "tweak", "what": "spooky", "webs": 1, "for": 6 }
    ] },
    { "do": "anim", "anim": "idle", "for": 0.5 },
    { "do": "anim", "anim": "nod", "for": 0.8 },
    { "together": [
      { "do": "anim", "anim": "paint", "for": 1.2 },
      { "then": [{ "do": "wait", "for": 0.8 }, { "do": "fx", "kind": "sparkle", "at": "lantern" }, { "do": "tweak", "what": "lantern", "lit": 1, "for": 0.6 }] }
    ] },
    { "do": "face", "dir": "camera" },
    { "together": [
      { "do": "anim", "anim": "cheer", "for": 1.2 },
      { "do": "expression", "is": "happy", "for": 1.6 }
    ] },
    { "do": "walk", "to": 134 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "sitDown", "for": 0.6 },

    { "comment": "meanwhile, the island gets itself ready too" },
    { "together": [
      { "do": "anim", "anim": "sitIdle", "for": 9 },
      { "do": "tweak", "what": "spooky", "webs": 3, "for": 9 },
      { "do": "tweak", "what": "spooky", "bats": 6, "for": 7 },
      { "do": "tweak", "what": "spooky", "spiders": 3, "for": 8 },
      { "then": [{ "do": "wait", "for": 4 }, { "do": "think", "icon": "?", "for": 1.6 }] }
    ] },
    { "comment": "one spider comes down for a closer look" },
    { "do": "move", "who": "spider", "path": [{ "at": "wilson.nose", "dx": -5, "dy": -46 }, { "at": "wilson.nose", "dx": -5, "dy": -2 }], "time": 2.4 },
    { "do": "wait", "for": 0.6 },
    { "together": [
      { "do": "anim", "anim": "eek", "for": 1.4 },
      { "do": "expression", "is": "surprised", "for": 1.6 },
      { "do": "say", "kind": "grawlix", "for": 1.2 }
    ] },
    { "do": "move", "who": "spider", "path": [{ "at": "spider" }, { "at": "spider", "dy": -46 }], "time": 1.6, "exit": true },
    { "do": "anim", "anim": "pant", "for": 1.2 },

    { "comment": "a boat full of little monsters" },
    { "do": "show", "what": "kidsboat", "at": ["L-50", 134] },
    { "together": [
      { "do": "move", "who": "kidsboat", "path": [["L-50", 134], [30, 134], [52, 134]], "time": 7, "float": true },
      { "then": [{ "do": "wait", "for": 4 }, { "do": "anim", "anim": "stare", "for": 2.6 }] }
    ] },
    { "do": "rise" },
    { "together": [
      { "do": "tweak", "what": "kidsboat", "beg": 1, "for": 0.6 },
      { "do": "say", "who": "kids", "text": "TRICK OR\nTREAT!", "for": 2 }
    ] },
    { "do": "anim", "anim": "startle", "for": 0.6 },
    { "do": "face", "dir": "camera" },
    { "do": "anim", "anim": "patPockets", "for": 1.6 },
    { "do": "anim", "anim": "shrug", "for": 1 },
    { "do": "say", "who": "kids", "text": "TRICK OR\nTREAT!!", "for": 1.6 },
    { "together": [
      { "do": "think", "icon": "!", "for": 1.2 },
      { "do": "expression", "is": "happy", "for": 1.4 }
    ] },

    { "comment": "the office candy jar: saved for a special occasion" },
    { "do": "fetch", "what": "candy", "back": false },
    { "do": "walk", "to": 80 },
    { "do": "face", "dir": "left" },
    { "together": [
      { "do": "anim", "anim": "shake", "for": 2.2 },
      { "do": "tweak", "what": "kidsboat", "treat": 1, "for": 2.2 },
      { "do": "tweak", "what": "candy", "fill": 0, "for": 2.2 }
    ] },
    { "together": [
      { "do": "tweak", "what": "kidsboat", "cheer": 1, "for": 0.4 },
      { "do": "say", "who": "kids", "text": "THANK YOU,\nMISTER!", "for": 2 },
      { "do": "anim", "anim": "idle", "for": 2 }
    ] },
    { "do": "tweak", "what": "kidsboat", "cheer": 0, "beg": 0, "for": 0.5 },
    { "together": [
      { "do": "move", "who": "kidsboat", "path": [{ "at": "kidsboat", "sea": true }, [30, 136], ["L-60", 137]], "time": 7, "float": true },
      { "do": "anim", "anim": "wave", "for": 3 }
    ] },
    { "do": "hide", "what": "kidsboat" },
    { "do": "face", "dir": "camera" },
    { "do": "anim", "anim": "stare", "for": 1.2 },
    { "do": "expression", "is": "sad", "for": 1.6 },
    { "do": "anim", "anim": "sigh", "for": 1.4 },

    { "if": { "variant": "seconds", "chance": 0.5 }, "then": [
      { "comment": "seconds. The jar is empty." },
      { "do": "show", "what": "kidsboat2", "at": ["L-50", 134] },
      { "together": [
        { "do": "move", "who": "kidsboat2", "path": [["L-50", 134], [30, 134], [52, 134]], "time": 6, "float": true },
        { "then": [{ "do": "wait", "for": 3.4 }, { "do": "face", "dir": "left" }, { "do": "anim", "anim": "stare", "for": 2.4 }] }
      ] },
      { "together": [
        { "do": "tweak", "what": "kidsboat2", "beg": 1, "for": 0.6 },
        { "do": "say", "who": "kids2", "text": "TRICK OR\nTREAT!", "for": 2 }
      ] },
      { "do": "expression", "is": "surprised", "for": 1.2 },
      { "do": "stow", "what": "candy", "back": false },
      { "comment": "nobody home: lights out, and play dead" },
      { "do": "walk", "to": 122 },
      { "do": "face", "dir": "left" },
      { "do": "anim", "anim": "blow", "for": 1 },
      { "do": "tweak", "what": "lantern", "lit": 0, "for": 0.3 },
      { "do": "anim", "anim": "sitDown", "for": 0.6 },
      { "do": "anim", "anim": "sleep", "for": 2.6 },
      { "do": "say", "who": "kids2", "text": "NOBODY\nHOME?", "for": 1.8 },
      { "do": "anim", "anim": "sleep", "for": 1.2 },
      { "do": "say", "who": "kids2", "text": "TRICK!", "for": 1.2 },
      { "do": "drop", "what": "boot", "from": { "at": "kidsboat2", "dy": -18 }, "onto": "wilson.head", "time": 1.1, "bounce": 6 },
      { "together": [
        { "do": "fx", "kind": "bonk", "at": "wilson.head" },
        { "do": "anim", "anim": "flop", "for": 1.8 },
        { "do": "tweak", "what": "kidsboat2", "cheer": 1, "beg": 0, "for": 0.4 }
      ] },
      { "together": [
        { "do": "move", "who": "kidsboat2", "path": [{ "at": "kidsboat2", "sea": true }, [30, 136], ["L-60", 137]], "time": 6, "float": true },
        { "do": "say", "kind": "grawlix", "for": 1.6 },
        { "do": "expression", "is": "angry", "for": 2.2 }
      ] },
      { "do": "hide", "what": "kidsboat2" },
      { "comment": "and the boot goes after them" },
      { "do": "rise" },
      { "do": "walk", "to": "boot", "offset": 7 },
      { "do": "face", "dir": "left" },
      { "together": [
        { "do": "anim", "anim": "kick", "for": 0.8 },
        { "then": [{ "do": "wait", "for": 0.3 }, { "do": "drop", "what": "boot", "from": "boot", "onto": ["L-20", 110], "time": 1.2, "exit": true }] }
      ] },
      { "do": "walk", "to": 130 },
      { "do": "face", "dir": "left" },
      { "do": "anim", "anim": "sitDown", "for": 0.6 },
      { "do": "anim", "anim": "sadSit", "for": 2 }
    ], "else": [
      { "do": "stow", "what": "candy", "back": false },
      { "do": "walk", "to": 130 },
      { "do": "face", "dir": "left" },
      { "do": "anim", "anim": "sitDown", "for": 0.6 },
      { "together": [
        { "do": "anim", "anim": "happy", "for": 3 },
        { "do": "think", "text": "BOO", "for": 2 }
      ] }
    ] },
    { "comment": "the bats call it a night" },
    { "together": [
      { "do": "tweak", "what": "spooky", "scatter": 1, "for": 3 },
      { "do": "anim", "anim": "sitIdle", "for": 3 }
    ] }
  ]
});
