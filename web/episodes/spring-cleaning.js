// Spring Cleaning (20-21 March, the first day of spring, daytime): Wilson sweeps the whole island
// with a palm frond, polishes the rock, dusts off Forest and straightens the briefcase. Spotless.
// Then a puff of wind blows all the sand back.
castawayEpisode({
  "id": "spring-cleaning",
  "title": "Spring Cleaning",
  "time": "day",
  "weight": 6,
  "rest": 2,
  "requires": { "holiday": "spring" },
  "script": [
    { "do": "place", "x": 150, "face": "left", "anim": "idle" },
    { "do": "anim", "anim": "stretch", "for": 2 },
    { "do": "say", "text": "SPRING\nCLEANING!", "for": 1.6 },
    { "comment": "sweeping, left side first" },
    { "do": "walk", "to": 116 },
    { "do": "face", "dir": "left" },
    { "together": [
      { "do": "anim", "anim": "paint", "for": 3 },
      { "then": [{ "do": "fx", "kind": "dust", "at": { "at": "wilson", "dx": -10 } }, { "do": "wait", "for": 1 }, { "do": "fx", "kind": "dust", "at": { "at": "wilson", "dx": -14 } }, { "do": "wait", "for": 1 }, { "do": "fx", "kind": "dust", "at": { "at": "wilson", "dx": -9 } }] }
    ] },
    { "comment": "polishing the rock" },
    { "do": "walk", "to": 98 },
    { "do": "face", "dir": "right" },
    { "do": "anim", "anim": "tap", "for": 2 },
    { "do": "fx", "kind": "sparkle", "at": "anvil" },
    { "do": "anim", "anim": "nod", "for": 0.8 },
    { "comment": "the right side" },
    { "do": "walk", "to": 198 },
    { "do": "face", "dir": "right" },
    { "together": [
      { "do": "anim", "anim": "paint", "for": 3 },
      { "then": [{ "do": "fx", "kind": "dust", "at": { "at": "wilson", "dx": 10 } }, { "do": "wait", "for": 1.2 }, { "do": "fx", "kind": "dust", "at": { "at": "wilson", "dx": 14 } }] }
    ] },
    { "do": "walk", "to": 150 },
    { "do": "face", "dir": "camera" },
    { "together": [
      { "do": "anim", "anim": "triumph", "for": 2 },
      { "do": "expression", "is": "happy", "for": 2 },
      { "do": "say", "text": "SPOTLESS.", "for": 1.6 }
    ] },
    { "comment": "and the wind has opinions" },
    { "together": [
      { "do": "weather", "wind": 0.9, "for": 0.6 },
      { "do": "fx", "kind": "dust", "at": { "at": "wilson", "dx": 20 } },
      { "do": "fx", "kind": "dust", "at": { "at": "wilson", "dx": -20 } },
      { "do": "fx", "kind": "dust", "at": "wilson" },
      { "do": "anim", "anim": "startle", "for": 0.8 }
    ] },
    { "do": "fx", "kind": "dust", "at": { "at": "wilson", "dx": -40 } },
    { "do": "weather", "wind": 0, "for": 1 },
    { "do": "anim", "anim": "stare", "for": 1.6 },
    { "do": "say", "text": "EVERY.\nSINGLE.\nYEAR.", "for": 2.2 }
  ]
});
