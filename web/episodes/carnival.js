// Carnaval (seasonal, the Saturday to the Tuesday before Ash Wednesday, daytime): Wilson changes behind
// the palm into a blue farmer's smock with a party hat, the confetti comes down, and he starts a
// polonaise round the island. The crab joins in behind him, then the gull, flapping low. Then they
// overtake him and he ends up at the back of his own polonaise.
castawayEpisode({
  "id": "carnival",
  "title": "Carnaval",
  "time": "day",
  "weight": 4,
  "rest": 3,
  "requires": { "holiday": "carnival" },
  "script": [
    { "do": "place", "x": 140, "face": "left", "anim": "idle" },
    { "do": "anim", "anim": "stare", "for": 1 },
    { "do": "think", "text": "ALAAF!", "for": 1.6 },
    { "do": "change", "into": { "coat": "#2a4aa8", "hat": "party", "tie": false }, "side": -1, "for": 3.2 },
    { "do": "show", "what": "confetti" },
    { "together": [
      { "do": "tweak", "what": "confetti", "on": 1, "for": 2 },
      { "do": "anim", "anim": "dance", "for": 3 },
      { "do": "expression", "is": "happy", "for": 3 }
    ] },
    { "do": "say", "text": "POLONAISE!", "for": 1.6 },
    { "comment": "the crab and the gull turn up for it and fall in behind him" },
    { "together": [
      { "do": "walk", "to": 120, "anim": "waddle" },
      { "do": "move", "who": "crab", "path": [["L-10", 134], [84, 133]], "time": 3.4 },
      { "then": [{ "do": "wait", "for": 0.8 }, { "do": "move", "who": "gull", "path": [["L-20", 60], [70, 84], [66, 92]], "time": 3 }] }
    ] },
    { "do": "face", "dir": "right" },
    { "do": "anim", "anim": "wave", "for": 1 },
    { "comment": "off round the island, the three of them in a row" },
    { "together": [
      { "do": "walk", "to": 210, "anim": "waddle" },
      { "do": "move", "who": "crab", "path": [{ "at": "crab" }, [190, 133]], "time": 4.6 },
      { "do": "move", "who": "gull", "path": [{ "at": "gull" }, [176, 92]], "time": 4.7 }
    ] },
    { "do": "face", "dir": "left" },
    { "comment": "and on the way back they take over" },
    { "together": [
      { "do": "move", "who": "crab", "path": [{ "at": "crab" }, [128, 133]], "time": 3.4 },
      { "do": "move", "who": "gull", "path": [{ "at": "gull" }, [150, 86], [142, 92]], "time": 3.4 },
      { "then": [{ "do": "wait", "for": 1 }, { "do": "walk", "to": 160, "anim": "waddle" }] }
    ] },
    { "do": "anim", "anim": "stare", "for": 1 },
    { "do": "face", "dir": "camera" },
    { "do": "anim", "anim": "shrug", "for": 1.2 },
    { "together": [
      { "do": "anim", "anim": "dance", "for": 4 },
      { "do": "move", "who": "crab", "path": [{ "at": "crab" }, [90, 133], ["L-20", 134]], "time": 4, "exit": true },
      { "do": "move", "who": "gull", "path": [{ "at": "gull" }, [100, 80], ["L-20", 60]], "time": 4, "exit": true }
    ] },
    { "do": "tweak", "what": "confetti", "on": 0, "for": 3 },
    { "do": "change", "into": null, "side": 1, "for": 3 },
    { "do": "anim", "anim": "pant", "for": 1.4 }
  ]
});
