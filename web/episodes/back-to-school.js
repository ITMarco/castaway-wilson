// Back to School (the first school week of September, weekdays, daytime): Wilson opens the island
// school. The pupils: Forest and the crab. The lesson: 1 + 1 written in the sand. Forest says
// nothing. The crab holds up two claws. Close enough. Then the tide wipes the board.
castawayEpisode({
  "id": "back-to-school",
  "title": "Back to School",
  "time": "day",
  "weight": 6,
  "rest": 2,
  "requires": { "holiday": "school", "forest_met": true },
  "scene": { "props": { "forest": { "x": 150 } } },
  "script": [
    { "do": "place", "x": 200, "face": "left", "anim": "idle" },
    { "do": "tweak", "what": "sandheart", "x": 192, "text": "1+1=?", "heart": false, "draw": 0, "wash": 0 },
    { "do": "think", "text": "SEPTEMBER", "for": 1.6 },
    { "do": "say", "text": "CLASS IS IN\nSESSION!", "for": 1.8 },
    { "do": "move", "who": "crab", "path": [["L-10", 134], [136, 133]], "time": 3 },
    { "do": "walk", "to": 218 },
    { "do": "face", "dir": "left" },
    { "do": "show", "what": "sandheart" },
    { "together": [
      { "do": "anim", "anim": "paint", "for": 3.4 },
      { "do": "tweak", "what": "sandheart", "draw": 1, "for": 3.4 }
    ] },
    { "do": "say", "text": "ANYONE?", "for": 1.4 },
    { "do": "anim", "anim": "stare", "for": 1.6 },
    { "do": "say", "text": "FOREST?", "for": 1.2 },
    { "do": "anim", "anim": "stare", "for": 1.6 },
    { "comment": "the crab: two claws up" },
    { "do": "tweak", "what": "crab", "snap": 1, "for": 0 },
    { "together": [
      { "do": "anim", "anim": "cheer", "for": 1.2 },
      { "do": "expression", "is": "happy", "for": 2 },
      { "do": "say", "text": "TWO! GOLD\nSTAR!", "for": 1.8 }
    ] },
    { "do": "tweak", "what": "crab", "snap": 0, "for": 0 },
    { "comment": "and the tide wipes the board" },
    { "together": [
      { "do": "tweak", "what": "sandheart", "wash": 1, "for": 2.4 },
      { "do": "anim", "anim": "stare", "for": 2.4 }
    ] },
    { "do": "hide", "what": "sandheart" },
    { "do": "move", "who": "crab", "path": [{ "at": "crab" }, ["L-10", 134]], "time": 2.2, "exit": true },
    { "do": "face", "dir": "camera" },
    { "do": "anim", "anim": "shrug", "for": 1.2 },
    { "do": "say", "text": "CLASS\nDISMISSED.", "for": 1.8 }
  ]
});
