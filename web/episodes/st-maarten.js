// Sinte Maarten (10-11 November, nights): Wilson lights a paper lantern and goes door to door, which
// on this island means the crab's rocks and the gull. He sings for a treat: the crab hands over half
// a coconut shell, the gull drops a fish on his head. Both count.
castawayEpisode({
  "id": "st-maarten",
  "title": "Sinte Maarten",
  "time": "night",
  "weight": 6,
  "rest": 2,
  "requires": { "holiday": "stmaarten" },
  "script": [
    { "do": "place", "x": 150, "face": "right", "anim": "idle" },
    { "do": "think", "text": "11-11", "for": 1.6 },
    { "comment": "a paper lantern on a stick, and the candle lit" },
    { "do": "show", "what": "paperlantern", "at": { "at": "wilson", "dx": 6 } },
    { "do": "anim", "anim": "pickUp", "for": 0.5 },
    { "do": "pickup", "what": "paperlantern" },
    { "together": [
      { "do": "tweak", "what": "paperlantern", "lit": 1, "for": 1.6 },
      { "do": "expression", "is": "happy", "for": 2 },
      { "do": "anim", "anim": "idle", "for": 1.6 }
    ] },
    { "comment": "first door: the crab's rocks" },
    { "do": "walk", "to": 196 },
    { "do": "move", "who": "crab", "path": [["R+10", 134], [214, 133]], "time": 2.2 },
    { "together": [
      { "do": "anim", "anim": "nod", "for": 3 },
      { "do": "say", "text": "SINTE MAARTEN,\nDE KOEIEN HEBBEN\nSTAARTEN...", "for": 3 }
    ] },
    { "do": "tweak", "what": "crab", "snap": 1, "for": 0 },
    { "do": "show", "what": "shell", "at": { "at": "crab", "dx": -6 } },
    { "do": "tweak", "what": "crab", "snap": 0, "for": 0 },
    { "do": "move", "who": "crab", "path": [{ "at": "crab" }, ["R+10", 134]], "time": 1.6, "exit": true },
    { "do": "anim", "anim": "stare", "for": 1 },
    { "do": "say", "text": "HALF A\nCOCONUT.\nTHANKS.", "for": 2 },
    { "comment": "second door: the gull" },
    { "do": "face", "dir": "left" },
    { "do": "walk", "to": 124 },
    { "do": "move", "who": "gull", "path": [["L-20", 60], [90, 80], [108, 90]], "time": 3 },
    { "together": [
      { "do": "anim", "anim": "lookUp", "for": 3 },
      { "do": "say", "text": "...DE MEISJES\nHEBBEN ROKJES\nAAN!", "for": 3 }
    ] },
    { "do": "drop", "what": "fish", "from": { "at": "gull" }, "onto": { "at": "wilson", "dx": -2 }, "time": 0.7 },
    { "do": "fx", "kind": "bonk", "at": "wilson.head" },
    { "together": [
      { "do": "anim", "anim": "dazed", "for": 1.4 },
      { "do": "move", "who": "gull", "path": [{ "at": "gull" }, [160, 70], ["R+20", 50]], "time": 3, "exit": true }
    ] },
    { "do": "anim", "anim": "pickUp", "for": 0.6 },
    { "do": "hide", "what": "fish" },
    { "together": [
      { "do": "anim", "anim": "happy", "for": 2.4 },
      { "do": "say", "text": "SCORE!", "for": 1.4 }
    ] },
    { "do": "put", "what": "paperlantern", "on": "wilson" },
    { "do": "anim", "anim": "sitDown", "for": 0.6 },
    { "do": "anim", "anim": "sitIdle", "for": 3 }
  ]
});
