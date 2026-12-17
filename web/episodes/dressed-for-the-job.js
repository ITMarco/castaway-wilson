// Dressed for the Job: his little fire flares up out of hand. Wilson ducks behind the palm, a sleeve,
// a leg and a sock fly out either side, and out steps a firefighter, helmet and all, who puts it
// out with a bucket. Job done, back behind the palm, and out comes plain old Wilson.
// Shows off the quick change ("do": "change"); any outfit from OUTFITS (js/outfits.js) works.
// Episode data: each object passed in is plain JSON.
castawayEpisode({
  "id": "dressed-for-the-job",
  "title": "Dressed for the Job",
  "time": "day",
  "weight": 1,
  "rest": 4,
  "scene": { "props": { "forest": { "x": 196 }, "anvil": { "x": 100 } } },
  "script": [
    { "do": "place", "x": 142, "face": "left" },
    { "do": "show", "what": "fire", "at": { "at": "wilson", "dx": -18 } },
    { "do": "grow", "what": "fire", "to": 1, "for": 1.2 },
    { "do": "anim", "anim": "stare", "for": 1.4 },
    { "comment": "whoosh" },
    {
      "together": [
        { "do": "tweak", "what": "fire", "big": 2.6, "for": 1 },
        { "do": "anim", "anim": "startle", "for": 0.6 }
      ]
    },
    { "do": "anim", "anim": "panic", "for": 1.2 },
    { "do": "think", "icon": "!", "for": 1 },
    { "comment": "this calls for a professional" },
    { "do": "walk", "to": 166 },
    { "do": "change", "into": "firefighter", "side": -1, "for": 3.2 },
    { "do": "anim", "anim": "cheer", "for": 0.8 },
    { "do": "fetch", "what": "bucket", "back": false },
    { "do": "walk", "to": 141 },
    { "do": "face", "dir": "left" },
    {
      "together": [
        { "do": "anim", "anim": "bail", "for": 3.8 },
        { "do": "tweak", "what": "fire", "big": 1, "size": 0.15, "for": 3.8 },
        {
          "then": [
            { "do": "wait", "for": 0.6 }, { "do": "fx", "kind": "splash", "at": "fire" },
            { "do": "wait", "for": 1.1 }, { "do": "fx", "kind": "splash", "at": "fire" },
            { "do": "wait", "for": 1.1 }, { "do": "fx", "kind": "splash", "at": "fire" }
          ]
        }
      ]
    },
    { "do": "stow", "what": "bucket" },
    { "do": "hide", "what": "fire" },
    { "do": "fx", "kind": "smoke", "at": { "at": "fire", "dy": -3 } },
    { "do": "say", "text": "All in a day's work.", "for": 2 },
    { "comment": "and back into his own rags" },
    { "do": "walk", "to": 166 },
    { "do": "change", "into": null, "side": 1, "for": 2.6 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "stare", "for": 1.5 }
  ]
});
