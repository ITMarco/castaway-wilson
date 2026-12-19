// Hi Mom (Mother's Day weekend, daytime): Wilson writes HI MOM in big letters in the sand, adds a
// heart, and waves at the sky, just in case. The sea takes it, as the sea does. Then he remembers
// what she'd say, and puts his hat on.
castawayEpisode({
  "id": "mothers-day",
  "title": "Hi Mom",
  "time": "day",
  "weight": 6,
  "rest": 2,
  "requires": { "holiday": "mothersday" },
  "script": [
    { "do": "place", "x": 150, "face": "left", "anim": "idle" },
    { "do": "tweak", "what": "sandheart", "x": 196, "text": "HI MOM", "heart": false, "draw": 0, "wash": 0 },
    { "do": "anim", "anim": "stare", "for": 1.2 },
    { "together": [
      { "do": "think", "icon": "heart", "for": 1.8 },
      { "do": "expression", "is": "happy", "for": 2 }
    ] },
    { "do": "walk", "to": 220 },
    { "do": "face", "dir": "left" },
    { "do": "show", "what": "sandheart" },
    { "together": [
      { "do": "anim", "anim": "paint", "for": 4 },
      { "do": "tweak", "what": "sandheart", "draw": 1, "for": 4 }
    ] },
    { "do": "anim", "anim": "paint", "for": 1.2 },
    { "do": "tweak", "what": "sandheart", "heart": true },
    { "do": "anim", "anim": "nod", "for": 0.8 },
    { "comment": "big enough to see from a plane, he hopes" },
    { "do": "face", "dir": "camera" },
    { "together": [
      { "do": "anim", "anim": "wave", "for": 2.4 },
      { "do": "say", "text": "MOM, IF YOU\nCAN SEE THIS...", "for": 2.4 }
    ] },
    { "do": "face", "dir": "left" },
    { "together": [
      { "do": "tweak", "what": "sandheart", "wash": 1, "for": 2.6 },
      { "do": "anim", "anim": "stare", "for": 2.6 }
    ] },
    { "do": "hide", "what": "sandheart" },
    { "do": "anim", "anim": "sigh", "for": 1.4 },
    { "comment": "what would she say? put a hat on, you'll burn" },
    { "do": "think", "text": "WEAR A\nHAT!", "for": 2 },
    { "do": "anim", "anim": "patPockets", "for": 1 },
    { "do": "hat", "kind": "sunhat" },
    { "do": "fx", "kind": "dust", "at": "wilson.head" },
    { "together": [
      { "do": "anim", "anim": "happy", "for": 2 },
      { "do": "say", "text": "YES, MOM.", "for": 1.6 }
    ] }
  ]
});
