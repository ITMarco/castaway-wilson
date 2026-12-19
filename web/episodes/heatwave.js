// Heatwave (seasonal, summer days): the sun glares down, the palm droops, and Wilson tries
// everything: fanning himself, a palm-leaf parasol, sunbathing (bad idea: he goes lobster red). In
// the end he runs into the sea, and the sea hisses. SSSSSS. A cloud of steam.
castawayEpisode({
  "id": "heatwave",
  "title": "Heatwave",
  "time": "day",
  "weight": 1.5,
  "rest": 5,
  "requires": { "season": "summer" },
  "script": [
    { "do": "place", "x": 140, "face": "left", "anim": "idle" },
    { "together": [
      { "do": "weather", "glare": 1, "for": 3 },
      { "do": "palm", "dry": 0.5, "for": 4 },
      { "do": "anim", "anim": "pant", "for": 3 }
    ] },
    { "do": "expression", "is": "exhausted", "for": 4 },
    { "do": "anim", "anim": "fan", "for": 3 },
    { "do": "think", "text": "HOT", "for": 1.4 },
    { "comment": "lie down and enjoy it, then" },
    { "do": "walk", "to": 118 },
    { "do": "face", "dir": "right" },
    { "do": "anim", "anim": "sitDown", "for": 0.6 },
    { "together": [
      { "do": "anim", "anim": "sunbathe", "for": 7 },
      { "do": "tweak", "what": "wilson", "flush": 1, "for": 7 },
      { "then": [{ "do": "say", "kind": "zzz", "for": 3 }, { "do": "wait", "for": 2.4 }, { "do": "say", "text": "SIZZLE", "for": 1.4 }] }
    ] },
    { "do": "anim", "anim": "sitIdle", "for": 0.4 },
    { "together": [
      { "do": "expression", "is": "surprised", "for": 1.4 },
      { "do": "anim", "anim": "eek", "for": 1.2 },
      { "do": "say", "text": "OUCH!", "for": 1.2 }
    ] },
    { "do": "rise" },
    { "comment": "the only cool place left: the sea" },
    { "do": "face", "dir": "left" },
    { "do": "run", "to": 76, "anim": "panic" },
    { "do": "walk", "to": 68 },
    { "together": [
      { "do": "fx", "kind": "splash", "at": "wilson" },
      { "do": "say", "text": "SSSSSSS!", "for": 2 },
      { "do": "tweak", "what": "wilson", "flush": 0, "for": 2.4 },
      { "do": "fx", "kind": "dust", "at": { "at": "wilson", "dy": -10 } }
    ] },
    { "do": "fx", "kind": "dust", "at": { "at": "wilson", "dy": -16 } },
    { "do": "face", "dir": "camera" },
    { "together": [
      { "do": "anim", "anim": "happy", "for": 3 },
      { "do": "expression", "is": "happy", "for": 3 }
    ] },
    { "do": "walk", "to": 120 },
    { "together": [
      { "do": "weather", "glare": 0, "for": 3 },
      { "do": "palm", "dry": 0, "for": 3 },
      { "do": "anim", "anim": "idle", "for": 2 }
    ] }
  ]
});
