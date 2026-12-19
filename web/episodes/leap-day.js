// Leapfrog (29 February, once every four years, daytime): Wilson works out it's leap day, a whole
// free extra day, and celebrates the only way that makes sense: leapfrog over Forest. Twice is
// fine. The third time he lands on the crab.
castawayEpisode({
  "id": "leap-day",
  "title": "Leapfrog",
  "time": "day",
  "weight": 8,
  "rest": 1,
  "requires": { "holiday": "leapday", "forest_met": true },
  "scene": { "props": { "forest": { "x": 122 } } },
  "script": [
    { "do": "place", "x": 160, "face": "left", "anim": "idle" },
    { "do": "anim", "anim": "stare", "for": 1.2 },
    { "do": "think", "text": "29 FEB?", "for": 1.8 },
    { "together": [
      { "do": "expression", "is": "happy", "for": 2.4 },
      { "do": "say", "text": "A WHOLE\nEXTRA DAY!", "for": 1.8 }
    ] },
    { "do": "think", "text": "LEAP!", "for": 1.4 },
    { "comment": "leapfrog over Forest: a run-up, a hop, and over" },
    { "do": "run", "to": 136 },
    { "together": [
      { "do": "anim", "anim": "hop", "for": 0.8 },
      { "do": "tweak", "what": "wilson", "x": 106, "for": 0.8 },
      { "then": [{ "do": "tweak", "what": "wilson", "y": 118, "for": 0.4 }, { "do": "tweak", "what": "wilson", "y": 133, "for": 0.4 }] }
    ] },
    { "do": "anim", "anim": "cheer", "for": 1 },
    { "do": "face", "dir": "right" },
    { "do": "walk", "to": 104 },
    { "together": [
      { "do": "anim", "anim": "hop", "for": 0.8 },
      { "do": "tweak", "what": "wilson", "x": 140, "for": 0.8 },
      { "then": [{ "do": "tweak", "what": "wilson", "y": 118, "for": 0.4 }, { "do": "tweak", "what": "wilson", "y": 133, "for": 0.4 }] }
    ] },
    { "do": "say", "text": "WHEE!", "for": 1 },
    { "comment": "once more, and the crab has wandered in on the far side" },
    { "do": "face", "dir": "left" },
    { "together": [
      { "do": "walk", "to": 150 },
      { "do": "move", "who": "crab", "path": [["L-10", 134], [104, 133]], "time": 3 }
    ] },
    { "do": "run", "to": 136 },
    { "together": [
      { "do": "anim", "anim": "hop", "for": 0.8 },
      { "do": "tweak", "what": "wilson", "x": 106, "for": 0.8 },
      { "then": [{ "do": "tweak", "what": "wilson", "y": 118, "for": 0.4 }, { "do": "tweak", "what": "wilson", "y": 133, "for": 0.4 }] }
    ] },
    { "do": "tweak", "what": "crab", "snap": 1, "for": 0 },
    { "do": "attach", "who": "crab", "to": "wilson.seat" },
    { "together": [
      { "do": "anim", "anim": "eek", "for": 1.2 },
      { "do": "say", "text": "YEEOWW!", "for": 1.2 },
      { "do": "expression", "is": "surprised", "for": 1.4 }
    ] },
    { "do": "run", "to": 196, "anim": "panic" },
    { "do": "detach", "who": "crab" },
    { "do": "run", "to": 176, "anim": "panic" },
    { "do": "move", "who": "crab", "path": [{ "at": "crab" }, [214, 133], ["R+10", 134]], "time": 2.6, "exit": true },
    { "do": "face", "dir": "camera" },
    { "do": "anim", "anim": "rubNose", "for": 1.2 },
    { "do": "say", "text": "SEE YOU IN\nFOUR YEARS.", "for": 2 }
  ]
});
