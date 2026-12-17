// Timber!: Wilson gets out an axe and chops down his palm for one enormous fire, then makes smoke
// signals with a blanket. A boat comes: a forester. He gives Wilson a talking-to, plants a new
// coconut palm on the stump (and it is exactly the one he had), and sails off again, leaving
// Wilson on his own.
// Episode data: each object passed in is plain JSON.
castawayEpisode({
  "id": "timber",
  "title": "Timber!",
  "time": "day",
  "weight": 1.2,
  "rest": 6,
  "scene": { "props": { "forest": { "x": 96 }, "anvil": { "x": 112 } } },
  "script": [
    { "do": "place", "x": 140, "face": "right" },
    { "do": "anim", "anim": "stare", "for": 1.6 },
    { "do": "think", "icon": "boat", "for": 1.8 },
    { "comment": "a fire big enough to be seen from anywhere. Wood: one palm." },
    { "do": "fetch", "what": "axe", "back": false },
    { "do": "walk", "to": 151 },
    { "do": "face", "dir": "right" },
    { "do": "anim", "anim": "chop", "for": 6.8 },
    { "comment": "a creak: the palm leans away from the notch... and goes" },
    {
      "together": [
        { "do": "tweak", "what": "palm", "fall": 0.3, "for": 1.6 },
        { "do": "anim", "anim": "lookUp", "for": 1.8 }
      ]
    },
    {
      "together": [
        { "do": "tweak", "what": "palm", "fall": 1, "for": 2 },
        { "do": "anim", "anim": "startle", "for": 0.6 },
        { "do": "say", "text": "TIMBER!", "for": 1.8 }
      ]
    },
    { "do": "fx", "kind": "dust", "at": { "at": "palm", "dx": 28 } },
    { "do": "fx", "kind": "splash", "at": { "at": "palm", "dx": 58, "dy": 1, "sea": true } },
    { "do": "anim", "anim": "cheer", "for": 1.4 },
    { "do": "stow", "what": "axe" },
    { "comment": "chopped up, piled up, set alight: a bonfire" },
    { "do": "fade", "to": 1 },
    { "do": "wait", "for": 1.2 },
    { "do": "tweak", "what": "palm", "gone": true, "fall": 0, "for": 0 },
    { "do": "show", "what": "fire", "at": { "at": "palm", "dx": -30 } },
    { "do": "tweak", "what": "fire", "size": 1, "big": 2.8, "for": 0 },
    { "do": "place", "x": 160, "face": "left" },
    { "do": "fade", "to": 0 },
    { "do": "anim", "anim": "cheer", "for": 1.4 },
    { "comment": "smoke signals with a blanket" },
    { "do": "fetch", "what": "blanket" },
    { "do": "anim", "anim": "signal", "for": 9.8 },
    { "do": "anim", "anim": "lookUp", "for": 1.4 },
    { "comment": "a boat! a little green one" },
    { "do": "tweak", "what": "ranger", "visible": true, "boat": true, "pose": "wave", "dir": 1, "for": 0 },
    { "do": "tweak", "what": "rangerboat", "dir": 1, "for": 0 },
    {
      "together": [
        { "do": "move", "who": "rangerboat", "float": true, "time": 6, "path": [
          ["L-30", 135], ["L+20", 135], { "at": "shore", "dx": -16, "dy": 2, "sea": true }
        ] },
        {
          "then": [
            { "do": "anim", "anim": "stare", "for": 1.5 },
            { "do": "anim", "anim": "startle", "for": 0.6 },
            { "do": "anim", "anim": "wave", "for": 3.9 }
          ]
        }
      ]
    },
    { "comment": "out steps a forester, and he is not pleased" },
    { "do": "tweak", "what": "ranger", "boat": false, "pose": "stand", "for": 0 },
    { "do": "move", "who": "ranger", "time": 2.6, "path": [
      { "at": "ranger", "sea": true }, { "at": "shore", "dx": 6 }, { "at": "palm", "dx": -46 }
    ] },
    { "do": "tweak", "what": "ranger", "dir": 1, "pose": "scold", "for": 0 },
    {
      "together": [
        { "do": "anim", "anim": "sad", "for": 2.6 },
        { "do": "say", "who": "ranger", "kind": "grawlix", "for": 2.4 }
      ]
    },
    { "do": "anim", "anim": "shrug", "for": 1.4 },
    { "comment": "Wilson steps aside; the forester puts a sapling on the stump and waters it" },
    { "do": "tweak", "what": "ranger", "pose": "stand", "for": 0 },
    {
      "together": [
        { "do": "walk", "to": 198 },
        { "then": [ { "do": "wait", "for": 0.4 }, { "do": "move", "who": "ranger", "time": 2.4, "path": [ { "at": "ranger" }, { "at": "palm", "dx": -9 } ] } ] }
      ]
    },
    { "do": "face", "dir": "left" },
    { "do": "tweak", "what": "ranger", "dir": 1, "carry": "sapling", "pose": "plant", "for": 0 },
    { "do": "wait", "for": 1 },
    { "do": "show", "what": "sapling", "at": { "at": "palm", "dy": -16.4 } },
    { "do": "tweak", "what": "ranger", "carry": "can", "pose": "stand", "for": 0 },
    { "do": "wait", "for": 0.6 },
    { "do": "tweak", "what": "ranger", "pose": "water", "for": 0 },
    { "do": "wait", "for": 2.4 },
    { "comment": "and up it comes: the very same palm" },
    { "do": "tweak", "what": "ranger", "pose": "stand", "carry": null, "for": 0 },
    { "do": "hide", "what": "sapling" },
    { "do": "tweak", "what": "palm", "gone": false, "grow": 0.05, "for": 0 },
    {
      "together": [
        { "do": "tweak", "what": "palm", "grow": 1, "for": 1.4 },
        { "do": "fx", "kind": "sparkle", "at": { "at": "palm", "dy": -20 } },
        { "do": "anim", "anim": "startle", "for": 0.6 }
      ]
    },
    { "do": "fx", "kind": "sparkle", "at": "palm.top" },
    { "do": "anim", "anim": "stare", "for": 1.8 },
    { "do": "tweak", "what": "fire", "size": 0, "for": 2 },
    { "do": "hide", "what": "fire" },
    { "comment": "a tip of the hat, and off he goes" },
    { "do": "tweak", "what": "ranger", "dir": -1, "pose": "tip", "for": 0 },
    { "do": "wait", "for": 1.2 },
    { "do": "tweak", "what": "ranger", "pose": "stand", "for": 0 },
    { "do": "move", "who": "ranger", "time": 3.4, "path": [
      { "at": "ranger" }, { "at": "shore", "dx": 6 }, { "at": "rangerboat", "dx": 3, "dy": -4, "sea": true }
    ] },
    { "do": "tweak", "what": "ranger", "boat": true, "dir": -1, "pose": "wave", "for": 0 },
    { "do": "tweak", "what": "rangerboat", "dir": -1, "for": 0 },
    {
      "together": [
        { "do": "move", "who": "rangerboat", "float": true, "time": 5, "path": [
          { "at": "rangerboat", "sea": true }, ["L+10", 135], ["L-40", 135]
        ] },
        { "then": [ { "do": "walk", "to": 160 }, { "do": "face", "dir": "left" }, { "do": "anim", "anim": "wave", "for": 2.4 } ] }
      ]
    },
    { "do": "hide", "what": "ranger" },
    { "do": "hide", "what": "rangerboat" },
    { "do": "stow", "what": "blanket" },
    { "comment": "alone again" },
    { "do": "anim", "anim": "sad", "for": 2 },
    { "do": "anim", "anim": "sitDown", "for": 0.5 },
    { "do": "anim", "anim": "sadSit", "for": 3.5 }
  ]
});
