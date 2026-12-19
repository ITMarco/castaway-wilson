// Another Tie (Father's Day weekend, daytime): a present washes up. Inside: a tie. He already has a
// tie. He has had the same tie for years. So he knots it on Forest instead. Suits him.
castawayEpisode({
  "id": "fathers-day",
  "title": "Another Tie",
  "time": "day",
  "weight": 6,
  "rest": 2,
  "requires": { "holiday": "fathersday", "forest_met": true },
  "scene": { "props": { "forest": { "x": 198 } } },
  "script": [
    { "do": "place", "x": 150, "face": "left", "anim": "idle" },
    { "do": "show", "what": "present", "at": [70, 136] },
    { "do": "move", "who": "present", "path": [[60, 138], [84, 134], [96, 133]], "time": 3, "float": true },
    { "do": "fx", "kind": "splash", "at": [92, 136] },
    { "do": "anim", "anim": "startle", "for": 0.6 },
    { "do": "walk", "to": "present", "offset": 10 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "pickUp", "for": 0.5 },
    { "do": "tweak", "what": "present", "open": true },
    { "do": "fx", "kind": "dust", "at": "present" },
    { "do": "show", "what": "gifttie", "at": { "at": "present" } },
    { "do": "pickup", "what": "gifttie" },
    { "do": "face", "dir": "camera" },
    { "do": "anim", "anim": "stare", "for": 1.4 },
    { "do": "say", "text": "A TIE.", "for": 1.4 },
    { "do": "anim", "anim": "stare", "for": 1 },
    { "together": [
      { "do": "expression", "is": "frown", "for": 2 },
      { "do": "say", "text": "JUST WHAT\nI NEEDED.", "for": 2 }
    ] },
    { "comment": "but somebody on this island has never had one" },
    { "do": "think", "icon": "?", "for": 1 },
    { "do": "face", "dir": "right" },
    { "do": "walk", "to": "forest", "offset": -12 },
    { "do": "face", "dir": "right" },
    { "do": "anim", "anim": "pickUp", "for": 0.8 },
    { "do": "hide", "what": "gifttie" },
    { "do": "tweak", "what": "foresthat", "hat": "tie" },
    { "do": "show", "what": "foresthat" },
    { "do": "anim", "anim": "nod", "for": 0.8 },
    { "together": [
      { "do": "expression", "is": "happy", "for": 2.4 },
      { "do": "say", "text": "SUITS YOU,\nKID.", "for": 2 }
    ] },
    { "do": "face", "dir": "camera" },
    { "do": "say", "text": "HAPPY FATHER'S\nDAY TO ME.", "for": 2.2 }
  ]
});
