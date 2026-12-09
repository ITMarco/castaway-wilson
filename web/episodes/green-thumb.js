// Green Thumb: a daydream that sprouts something. Wilson dreams of rain on a little palm; the
// thought cloud drifts off and waters the sand, and a sprout pops up. Delighted, he wants more,
// so the cloud comes back and pours on him instead, and a sprout pops up on his head.
// Episode data: each object passed in is plain JSON.
castawayEpisode({
  "id": "green-thumb",
  "title": "Green Thumb",
  "kind": "everyday",
  "weight": 1,
  "script": [
    { "do": "rise" },
    { "do": "walk", "to": { "random": [128, 138] } },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "idle", "for": 0.8 },
    { "comment": "a daydream: a rain cloud watering a little palm" },
    { "together": [ { "do": "anim", "anim": "lookUp", "for": 2.6 }, { "do": "think", "icon": "rain", "keep": true, "for": 2.6 } ] },
    { "comment": "the cloud wanders off over the sand and starts to drizzle" },
    { "together": [
      { "do": "anim", "anim": "stare", "for": 2.2 },
      { "do": "cloud", "at": { "at": "wilson", "dx": -18, "dy": -44 }, "size": 0.8, "for": 2.2 }
    ] },
    { "together": [
      { "do": "anim", "anim": "stare", "for": 3.4 },
      { "then": [
        { "do": "cloud", "rain": 0.25, "for": 0.6 },
        { "do": "wait", "for": 1.2 },
        { "do": "show", "what": "sprout", "at": { "at": "wilson", "dx": -16 } },
        { "do": "grow", "what": "sprout", "to": 1, "for": 1.4 },
        { "do": "fx", "kind": "sparkle", "at": "sprout" }
      ] }
    ] },
    { "do": "cloud", "rain": 0, "for": 0.4 },
    { "do": "expression", "is": "happy", "for": 3 },
    { "do": "anim", "anim": "cheer", "for": 2 },
    { "comment": "more! he waves the cloud over, and it comes to him" },
    { "do": "anim", "anim": "wave", "for": 1.4 },
    { "together": [
      { "do": "anim", "anim": "lookUp", "for": 2 },
      { "do": "cloud", "at": { "at": "wilson", "dx": 0, "dy": -58 }, "size": 1.1, "for": 2 }
    ] },
    { "comment": "and lets it all go, right on top of him" },
    { "together": [
      { "do": "anim", "anim": "stare", "for": 3 },
      { "do": "cloud", "rain": 1.6, "storm": 0.5, "for": 0.8 }
    ] },
    { "do": "cloud", "rain": 0, "storm": 0, "for": 0.6 },
    { "do": "expression", "is": "angry", "for": 2.4 },
    { "do": "anim", "anim": "dazed", "for": 1 },
    { "comment": "a sprout pops up on his head" },
    { "do": "show", "what": "sprout", "at": { "at": "wilson", "dy": -44 } },
    { "do": "tweak", "what": "sprout", "size": 0, "for": 0 },
    { "together": [
      { "do": "grow", "what": "sprout", "to": 1, "for": 1.2 },
      { "do": "anim", "anim": "stare", "for": 1.6 }
    ] },
    { "do": "fx", "kind": "sparkle", "at": "sprout" },
    { "comment": "(a speech bubble would replace the cloud, so the cloud goes first)" },
    { "do": "cloud", "at": "home", "size": 0.3, "for": 1, "pop": true },
    { "do": "say", "text": "?!", "for": 1.4 },
    { "do": "anim", "anim": "shrug", "for": 1.6 },
    { "do": "grow", "what": "sprout", "to": 0, "for": 0.6 },
    { "do": "hide", "what": "sprout" },
    { "do": "anim", "anim": "idle", "for": 0.6 }
  ]
});
