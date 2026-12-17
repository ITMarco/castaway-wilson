// A smoke break: when there is nothing special on, Wilson lights up and enjoys it, for a bit.
// Then he realises he hates it and throws it in the sea, and a crab walks out of the water with
// it in its mouth, blowing smoke rings.
// Episode data: each object passed in is plain JSON.
castawayEpisode({
  "id": "smoke-break",
  "title": "Smoke Break",
  "kind": "everyday",
  "weight": 1,
  "script": [
    { "do": "rise" },
    { "do": "walk", "to": { "random": [126, 140] } },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "idle", "for": 0.6 },
    { "comment": "a cigarette from nowhere, lit with a little spark" },
    { "do": "fetch", "what": "cig", "from": "pocket" },
    { "do": "anim", "anim": "smoke", "for": 0.5 },
    { "do": "fx", "kind": "sparkle", "at": "wilson.hand" },
    { "do": "tweak", "what": "cig", "lit": 1, "for": 0 },
    { "comment": "he enjoys it: a few long drags" },
    { "do": "anim", "anim": "smoke", "for": 10.2 },
    { "comment": "then the cough, and the realisation" },
    {
      "together": [
        { "do": "anim", "anim": "cough", "for": 2.4 },
        { "do": "tweak", "what": "wilson", "flush": 1, "for": 1.2 }
      ]
    },
    { "do": "anim", "anim": "dazed", "for": 1.2 },
    { "do": "tweak", "what": "wilson", "flush": 0, "for": 0.6 },
    { "do": "anim", "anim": "stare", "for": 0.8 },
    { "do": "say", "kind": "grawlix", "for": 1.4 },
    { "comment": "and into the sea with it" },
    {
      "together": [
        { "do": "anim", "anim": "cast", "for": 1.4 },
        {
          "then": [
            { "do": "wait", "for": 0.35 },
            { "do": "drop", "what": "cig", "from": "wilson.hand", "onto": { "at": "shore", "dx": -14, "dy": 1, "sea": true }, "time": 0.9, "exit": true },
            { "do": "fx", "kind": "splash", "at": { "at": "shore", "dx": -14, "dy": 1, "sea": true } },
            { "do": "fx", "kind": "smoke", "at": { "at": "shore", "dx": -14, "dy": 0, "sea": true } }
          ]
        }
      ]
    },
    { "do": "tweak", "what": "cig", "lit": 0, "for": 0 },
    { "do": "anim", "anim": "nod", "for": 1 },
    { "do": "anim", "anim": "idle", "for": 1.6 },
    { "comment": "a crab walks out of the water, smoking it" },
    { "do": "tweak", "what": "crab", "cig": true, "puff": false, "for": 0 },
    {
      "do": "move", "who": "crab", "time": 3.2,
      "path": [
        { "at": "shore", "dx": -20, "dy": -1.5, "sea": true },
        { "at": "shore", "dx": -6, "dy": -1.5, "sea": true },
        { "at": "shore", "dx": 3, "dy": -1.5 },
        { "at": "wilson", "dx": -11, "dy": -1.5 }
      ]
    },
    { "do": "anim", "anim": "startle", "for": 0.6 },
    { "do": "tweak", "what": "crab", "puff": true, "for": 0 },
    { "do": "anim", "anim": "stare", "for": 3.4 },
    { "do": "say", "text": "?!", "for": 1.4 },
    { "comment": "the crab strolls back into the sea, still smoking, and is gone" },
    {
      "do": "move", "who": "crab", "time": 4,
      "path": [
        { "at": "wilson", "dx": -11, "dy": -1.5 },
        { "at": "shore", "dx": 2, "dy": -1.5 },
        { "at": "shore", "dx": -10, "dy": -1.5, "sea": true },
        { "at": "shore", "dx": -24, "dy": -1.5, "sea": true }
      ]
    },
    { "do": "hide", "what": "crab" },
    { "do": "tweak", "what": "crab", "cig": false, "puff": false, "for": 0 },
    { "do": "anim", "anim": "shrug", "for": 1.4 },
    { "do": "anim", "anim": "idle", "for": 0.6 }
  ]
});
