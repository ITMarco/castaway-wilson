// April Fool (seasonal, 1 April, daytime): a ship! Close! It stops! Wilson packs his briefcase, puts
// on his captain's hat, waves goodbye to the palm and wades out... and the ship hoots: APRIL FOOL!
// and steams off. He stands there up to his waist. Then he fetches the flare gun and writes his
// answer across the sky.
castawayEpisode({
  "id": "april-fools",
  "title": "April Fool",
  "time": "day",
  "weight": 5,
  "rest": 2,
  "requires": { "holiday": "aprilfools" },
  "script": [
    { "do": "place", "x": 140, "face": "left", "anim": "sitIdle" },
    { "do": "ship", "x": "L-40", "near": true, "speed": 0 },
    { "together": [
      { "do": "tweak", "what": "ship", "x": 64, "for": 7 },
      { "then": [{ "do": "anim", "anim": "sitIdle", "for": 3 }, { "do": "anim", "anim": "stare", "for": 1.2 }, { "do": "expression", "is": "surprised", "for": 1.4 }, { "do": "anim", "anim": "startle", "for": 0.6 }] }
    ] },
    { "do": "say", "who": "ship", "text": "TOOT TOOT!\nALL ABOARD!", "for": 2.2 },
    { "together": [
      { "do": "anim", "anim": "cheer", "for": 1.6 },
      { "do": "expression", "is": "happy", "for": 6 },
      { "do": "say", "text": "RESCUED!", "for": 1.6 }
    ] },
    { "comment": "packed in a hurry: the captain's hat on, a wave goodbye to the palm" },
    { "do": "hat", "kind": "captain" },
    { "do": "fx", "kind": "dust", "at": "wilson" },
    { "do": "face", "dir": "right" },
    { "do": "anim", "anim": "wave", "for": 1.6 },
    { "do": "say", "text": "BYE, PALM!", "for": 1.4 },
    { "do": "face", "dir": "left" },
    { "do": "run", "to": 74 },
    { "do": "walk", "to": 62 },
    { "do": "anim", "anim": "wave", "for": 1.4 },
    { "do": "say", "who": "ship", "text": "APRIL\nFOOL!!", "for": 2.2 },
    { "do": "tweak", "what": "ship", "speed": 30, "for": 2.5 },
    { "do": "anim", "anim": "stare", "for": 2.6 },
    { "do": "face", "dir": "camera" },
    { "together": [
      { "do": "expression", "is": "angry", "for": 2.4 },
      { "do": "anim", "anim": "ouch", "for": 1.6 },
      { "do": "say", "kind": "grawlix", "for": 1.6 }
    ] },
    { "comment": "two can play at that" },
    { "do": "walk", "to": 120 },
    { "do": "hat", "kind": "hair" },
    { "do": "fetch", "what": "flaregun" },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "aim", "for": 1.1 },
    { "together": [
      { "do": "anim", "anim": "fire", "for": 0.6 },
      { "do": "flare", "text": "VERY FUNNY", "time": 1.6 }
    ] },
    { "do": "stow", "what": "flaregun" },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "sitDown", "for": 0.6 },
    { "together": [
      { "do": "anim", "anim": "sadSit", "for": 3 },
      { "do": "think", "icon": "boat", "for": 2.4 }
    ] }
  ]
});
