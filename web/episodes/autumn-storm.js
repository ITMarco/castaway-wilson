// Blown Away (autumn days): a gale gets up. Wilson walks into it, leaning, and goes nowhere: the wind
// pushes him back across the sand, past the rock, nearly into the sea. He crawls back and hangs on
// to the palm for dear life, legs flapping. Then the wind stops dead, and he falls flat on his face.
castawayEpisode({
  "id": "autumn-storm",
  "title": "Blown Away",
  "time": "day",
  "weight": 1.2,
  "rest": 5,
  "requires": { "season": "autumn" },
  "script": [
    { "do": "place", "x": 150, "face": "right", "anim": "idle" },
    { "together": [
      { "do": "weather", "wind": 1, "dark": 0.35, "rain": 0.25, "for": 3 },
      { "do": "anim", "anim": "stare", "for": 3 }
    ] },
    { "do": "expression", "is": "frown", "for": 2 },
    { "do": "think", "text": "BREEZY", "for": 1.4 },
    { "comment": "walking into it: legs going, getting nowhere, then sliding backwards" },
    { "together": [
      { "do": "anim", "anim": "push", "for": 6 },
      { "do": "tweak", "what": "wilson", "x": 96, "for": 6 },
      { "do": "say", "text": "WHOOOA!", "for": 1.8 }
    ] },
    { "together": [
      { "do": "anim", "anim": "panic", "for": 1.2 },
      { "do": "expression", "is": "surprised", "for": 1.6 }
    ] },
    { "comment": "back to the palm, the one thing on this island bolted down" },
    { "together": [
      { "do": "anim", "anim": "push", "for": 6 },
      { "do": "tweak", "what": "wilson", "x": 160, "for": 6 }
    ] },
    { "do": "anim", "anim": "push", "for": 2 },
    { "together": [
      { "do": "anim", "anim": "push", "for": 3 },
      { "do": "say", "kind": "grawlix", "for": 1.6 }
    ] },
    { "comment": "and then it stops. Just like that." },
    { "do": "weather", "wind": 0, "dark": 0, "rain": 0, "for": 0.3 },
    { "do": "anim", "anim": "push", "for": 0.5 },
    { "together": [
      { "do": "anim", "anim": "flop", "for": 1.6 },
      { "do": "fx", "kind": "dust", "at": "wilson" }
    ] },
    { "do": "anim", "anim": "dazed", "for": 1.6 },
    { "do": "rise" },
    { "do": "face", "dir": "camera" },
    { "do": "anim", "anim": "shrug", "for": 1.2 }
  ]
});
