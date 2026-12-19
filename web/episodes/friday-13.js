// Friday the 13th (any Friday the 13th, daytime): Wilson knows what day it is. He knocks on wood for
// luck. The palm is wood. A coconut. He steps round a crack in the sand and onto the crab. He goes
// back to bed, and a ship sails past while he sleeps. Of course it does.
castawayEpisode({
  "id": "friday-13",
  "title": "Friday the 13th",
  "time": "day",
  "weight": 6,
  "rest": 2,
  "requires": { "holiday": "friday13" },
  "script": [
    { "do": "place", "x": 140, "face": "right", "anim": "idle" },
    { "do": "think", "text": "FRI 13", "for": 1.6 },
    { "do": "expression", "is": "frown", "for": 2 },
    { "comment": "knock on wood" },
    { "do": "walk", "to": 160 },
    { "do": "face", "dir": "right" },
    { "do": "anim", "anim": "tap", "for": 1.2 },
    { "do": "say", "text": "KNOCK ON\nWOOD...", "for": 1.4 },
    { "do": "drop", "what": "coconut", "from": "palm.top", "onto": { "at": "wilson", "dx": 3, "dy": -2 }, "time": 0.8 },
    { "do": "fx", "kind": "bonk", "at": "wilson.head" },
    { "do": "anim", "anim": "dazed", "for": 1.8 },
    { "comment": "careful now: round the crack in the sand..." },
    { "do": "face", "dir": "left" },
    { "do": "move", "who": "crab", "path": [["L-10", 134], [110, 133]], "time": 2.4 },
    { "do": "walk", "to": 124, "speed": 12 },
    { "do": "attach", "who": "crab", "to": "wilson.seat" },
    { "together": [
      { "do": "anim", "anim": "eek", "for": 1.2 },
      { "do": "say", "text": "YOWCH!", "for": 1.2 }
    ] },
    { "do": "run", "to": 188, "anim": "panic" },
    { "do": "detach", "who": "crab" },
    { "do": "move", "who": "crab", "path": [{ "at": "crab" }, [214, 133], ["R+10", 134]], "time": 2, "exit": true },
    { "comment": "that's it. Back to bed." },
    { "do": "face", "dir": "camera" },
    { "do": "say", "text": "WAKE ME\nTOMORROW.", "for": 1.8 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "sitDown", "for": 0.6 },
    { "do": "anim", "anim": "sleep", "for": 2 },
    { "together": [
      { "do": "ship", "x": "L-40", "near": true, "speed": 14 },
      { "do": "anim", "anim": "sleep", "for": 9 },
      { "do": "say", "kind": "zzz", "for": 3 },
      { "then": [{ "do": "wait", "for": 4 }, { "do": "say", "who": "ship", "text": "ANYONE\nTHERE?", "for": 2 }] }
    ] },
    { "do": "anim", "anim": "sleep", "for": 3 }
  ]
});
