// Easter Egg Hunt (seasonal, Good Friday to Easter Monday, daytime): Wilson wakes up to find painted
// eggs all over the island. Who hid them? Never mind: a basket from the briefcase and off he goes,
// one, two, three, four. The last one will not come out of the sand... it wobbles... it cracks... and
// out pops a chick, who decides Wilson is its mother and climbs up onto his head. PEEP.
// Props: eggs and chick (seasons.js).
castawayEpisode({
  "id": "easter-eggs",
  "title": "Egg Hunt",
  "time": "day",
  "weight": 4,
  "rest": 3,
  "requires": { "holiday": "easter" },
  "script": [
    { "do": "place", "x": 150, "face": "left", "anim": "sleep" },
    { "do": "tweak", "what": "eggs", "spots": [98, 114, 198, 220, 124], "found": 0, "hatch": 0, "basket": false },
    { "do": "show", "what": "eggs" },
    { "do": "say", "kind": "zzz", "for": 2 },
    { "do": "anim", "anim": "wake", "for": 0.8 },
    { "do": "rise" },
    { "do": "anim", "anim": "stare", "for": 1.4 },
    { "together": [
      { "do": "expression", "is": "surprised", "for": 1.4 },
      { "do": "think", "text": "EGGS?", "for": 1.8 }
    ] },
    { "do": "face", "dir": "camera" },
    { "do": "anim", "anim": "shrug", "for": 1 },
    { "do": "anim", "anim": "rubNose", "for": 1 },
    { "comment": "a basket, from the briefcase (of course)" },
    { "do": "tweak", "what": "eggs", "basket": true },
    { "do": "think", "icon": "!", "for": 1 },
    { "comment": "the hunt" },
    { "do": "walk", "to": 122 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "pickUp", "for": 0.7 },
    { "do": "tweak", "what": "eggs", "found": 1 },
    { "do": "walk", "to": 106 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "pickUp", "for": 0.7 },
    { "do": "tweak", "what": "eggs", "found": 2 },
    { "do": "anim", "anim": "cheer", "for": 1 },
    { "do": "walk", "to": 190 },
    { "do": "face", "dir": "right" },
    { "do": "anim", "anim": "pickUp", "for": 0.7 },
    { "do": "tweak", "what": "eggs", "found": 3 },
    { "do": "walk", "to": 212 },
    { "do": "face", "dir": "right" },
    { "do": "anim", "anim": "pickUp", "for": 0.7 },
    { "do": "tweak", "what": "eggs", "found": 4 },
    { "do": "face", "dir": "camera" },
    { "together": [
      { "do": "anim", "anim": "triumph", "for": 1.4 },
      { "do": "expression", "is": "happy", "for": 1.6 }
    ] },
    { "comment": "one more, by the rock. It wobbles." },
    { "do": "walk", "to": 134 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "pickUp", "for": 0.5 },
    { "together": [
      { "do": "tweak", "what": "eggs", "hatch": 0.5, "for": 1.6 },
      { "do": "anim", "anim": "startle", "for": 0.6 }
    ] },
    { "do": "anim", "anim": "stare", "for": 1.4 },
    { "together": [
      { "do": "tweak", "what": "eggs", "hatch": 1, "for": 1 },
      { "do": "fx", "kind": "pop", "at": { "at": "wilson", "dx": -10, "dy": -2 } }
    ] },
    { "do": "move", "who": "chick", "path": [{ "at": "wilson", "dx": -10, "dy": 0 }, { "at": "wilson", "dx": -9, "dy": -1 }], "time": 0.6 },
    { "do": "say", "who": "chick", "text": "PEEP!", "for": 1.4 },
    { "together": [
      { "do": "expression", "is": "surprised", "for": 1.6 },
      { "do": "anim", "anim": "stare", "for": 1.6 }
    ] },
    { "comment": "it thinks he is its mother" },
    { "do": "move", "who": "chick", "path": [{ "at": "chick" }, { "at": "wilson", "dx": -4, "dy": -8 }, { "at": "wilson.head", "dy": 1 }], "time": 1.2 },
    { "do": "tweak", "what": "chick", "on": "head" },
    { "do": "face", "dir": "camera" },
    { "do": "anim", "anim": "lookUp", "for": 1.4 },
    { "together": [
      { "do": "anim", "anim": "shrug", "for": 1.2 },
      { "do": "expression", "is": "happy", "for": 2.4 }
    ] },
    { "do": "walk", "to": 150 },
    { "do": "face", "dir": "left" },
    { "do": "tweak", "what": "eggs", "basket": false },
    { "do": "anim", "anim": "sitDown", "for": 0.6 },
    { "do": "anim", "anim": "happy", "for": 3 },
    { "do": "hide", "what": "eggs" }
  ]
});
