// Sand and Hearts (seasonal, 10 to 14 February, daytime): Wilson draws a big heart in the sand with a
// stick, W + F in the middle, and gives Forest a valentine card. Forest says nothing (he is a
// volleyball), until a wave washes the heart away... then the card blows onto Forest's face.
// Forest: "AWW." Props: sandheart and card (seasons.js).
castawayEpisode({
  "id": "valentine",
  "title": "Sand and Hearts",
  "time": "day",
  "weight": 4,
  "rest": 3,
  "requires": { "holiday": "valentine" },
  "scene": { "props": { "forest": { "x": 98 } } },
  "script": [
    { "do": "place", "x": 150, "face": "left", "anim": "idle" },
    { "do": "tweak", "what": "sandheart", "x": 120, "draw": 0, "wash": 0 },
    { "do": "anim", "anim": "stare", "for": 1.2 },
    { "together": [
      { "do": "think", "icon": "heart", "for": 1.8 },
      { "do": "expression", "is": "happy", "for": 2 }
    ] },
    { "comment": "a stick, a heart in the sand" },
    { "do": "walk", "to": 132 },
    { "do": "face", "dir": "left" },
    { "do": "show", "what": "sandheart" },
    { "together": [
      { "do": "anim", "anim": "paint", "for": 4.5 },
      { "do": "tweak", "what": "sandheart", "draw": 1, "for": 4.5 }
    ] },
    { "do": "anim", "anim": "nod", "for": 0.8 },
    { "comment": "and a card, out of the briefcase, for Forest" },
    { "do": "fetch", "what": "card" },
    { "do": "walk", "to": 108 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "shrug", "for": 0.8 },
    { "do": "put", "what": "card", "on": "forest" },
    { "do": "anim", "anim": "pickUp", "for": 0.6 },
    { "do": "anim", "anim": "idle", "for": 1.6 },
    { "do": "say", "text": "WILL YOU BE\nMY VALENTINE?", "for": 2.4 },
    { "do": "anim", "anim": "idle", "for": 2.4 },
    { "do": "face", "dir": "camera" },
    { "together": [
      { "do": "anim", "anim": "sigh", "for": 1.6 },
      { "do": "expression", "is": "sad", "for": 1.8 }
    ] },
    { "comment": "a wave smooths the heart away" },
    { "together": [
      { "do": "tweak", "what": "sandheart", "wash": 1, "for": 2 },
      { "do": "fx", "kind": "splash", "at": [120, 135] },
      { "then": [{ "do": "wait", "for": 0.6 }, { "do": "face", "dir": "right" }, { "do": "anim", "anim": "startle", "for": 0.6 }] }
    ] },
    { "do": "expression", "is": "sad", "for": 2 },
    { "do": "anim", "anim": "stare", "for": 1.6 },
    { "comment": "...but Forest has an answer after all" },
    { "do": "face", "dir": "left" },
    { "do": "say", "who": "forest", "text": "AWW.", "for": 2 },
    { "together": [
      { "do": "expression", "is": "surprised", "for": 1 },
      { "do": "anim", "anim": "startle", "for": 0.6 }
    ] },
    { "together": [
      { "do": "anim", "anim": "cheer", "for": 1.6 },
      { "do": "expression", "is": "happy", "for": 3 },
      { "do": "fx", "kind": "sparkle", "at": "forest" }
    ] },
    { "do": "pickup", "what": "card" },
    { "do": "walk", "to": 112 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "sitDown", "for": 0.6 },
    { "together": [
      { "do": "anim", "anim": "happy", "for": 3 },
      { "do": "think", "icon": "heart", "for": 2.4 }
    ] },
    { "do": "stow", "what": "card", "from": "pocket" },
    { "do": "hide", "what": "sandheart" }
  ]
});
