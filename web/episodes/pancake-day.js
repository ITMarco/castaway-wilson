// Pancake Day (Shrove Tuesday, daytime): a flat stone on the fire, a pancake on the stone. The first
// toss: perfect. The second, showing off: on his head. The third: the gull was watching.
castawayEpisode({
  "id": "pancake-day",
  "title": "Pancake Day",
  "time": "day",
  "weight": 6,
  "rest": 2,
  "requires": { "holiday": "pancake" },
  "script": [
    { "do": "place", "x": 150, "face": "left", "anim": "idle" },
    { "do": "think", "text": "PANCAKES!", "for": 1.6 },
    { "do": "walk", "to": 136 },
    { "do": "face", "dir": "left" },
    { "do": "show", "what": "fire", "at": { "at": "wilson", "dx": -14 } },
    { "do": "anim", "anim": "pickUp", "for": 0.5 },
    { "do": "grow", "what": "fire", "to": 0.7, "for": 1.2 },
    { "do": "show", "what": "pancake", "at": { "at": "wilson", "dx": -14 } },
    { "do": "anim", "anim": "pickUp", "for": 0.5 },
    { "together": [
      { "do": "tweak", "what": "pancake", "cook": 0.5, "for": 3 },
      { "do": "anim", "anim": "stare", "for": 3 }
    ] },
    { "comment": "toss one: a perfect flip" },
    { "do": "anim", "anim": "windUp", "for": 0.3 },
    { "together": [
      { "do": "anim", "anim": "cheer", "for": 1 },
      { "do": "tweak", "what": "pancake", "flip": 1, "for": 1 }
    ] },
    { "do": "tweak", "what": "pancake", "flip": 0 },
    { "do": "say", "text": "TA-DA!", "for": 1.2 },
    { "together": [
      { "do": "tweak", "what": "pancake", "cook": 0.8, "for": 2 },
      { "do": "anim", "anim": "nod", "for": 2 }
    ] },
    { "comment": "toss two: higher, showing off" },
    { "do": "tweak", "what": "pancake", "land": "head", "h": 44 },
    { "do": "anim", "anim": "windUp", "for": 0.3 },
    { "together": [
      { "do": "anim", "anim": "lookUp", "for": 1.4 },
      { "do": "tweak", "what": "pancake", "flip": 1, "for": 1.4 }
    ] },
    { "together": [
      { "do": "anim", "anim": "stare", "for": 2 },
      { "do": "expression", "is": "frown", "for": 2 }
    ] },
    { "do": "say", "text": "...", "for": 1 },
    { "do": "anim", "anim": "pickUp", "for": 0.5 },
    { "do": "tweak", "what": "pancake", "flip": 0, "land": "stone", "h": 30 },
    { "comment": "toss three: someone has been watching" },
    { "do": "tweak", "what": "pancake", "land": "gull" },
    { "together": [
      { "do": "move", "who": "gull", "path": [["L-20", 50], [70, 70], [100, 86], [140, 60], ["R+20", 40]], "time": 4.4, "exit": true },
      { "then": [
        { "do": "wait", "for": 1 },
        { "do": "anim", "anim": "windUp", "for": 0.3 },
        { "together": [
          { "do": "anim", "anim": "lookUp", "for": 1 },
          { "do": "tweak", "what": "pancake", "flip": 1, "for": 0.9 }
        ] },
        { "do": "anim", "anim": "startle", "for": 0.6 },
        { "do": "face", "dir": "right" },
        { "do": "anim", "anim": "stare", "for": 1.2 }
      ] }
    ] },
    { "do": "hide", "what": "pancake" },
    { "together": [
      { "do": "anim", "anim": "ouch", "for": 1.6 },
      { "do": "expression", "is": "angry", "for": 2 },
      { "do": "say", "kind": "grawlix", "for": 1.6 }
    ] },
    { "do": "grow", "what": "fire", "to": 0, "for": 1.4 },
    { "do": "hide", "what": "fire" },
    { "do": "anim", "anim": "sigh", "for": 1.4 }
  ]
});
