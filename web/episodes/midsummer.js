// Midsummer Night (seasonal, 20-24 June, nights): the shortest night of the year. Wilson puts on a
// crown of flowers, lights a proper bonfire and dances round it, then lies down by the embers to
// watch the stars... and before his eyes are even shut, the sun is back up. "ALREADY?!"
castawayEpisode({
  "id": "midsummer",
  "title": "Midsummer Night",
  "time": "night",
  "weight": 5,
  "rest": 3,
  "requires": { "holiday": "midsummer" },
  "script": [
    { "do": "place", "x": 150, "face": "right", "anim": "idle" },
    { "do": "anim", "anim": "lookUp", "for": 1.4 },
    { "do": "think", "text": "SHORTEST\nNIGHT!", "for": 1.8 },
    { "comment": "flowers in his hair" },
    { "do": "anim", "anim": "pickUp", "for": 0.5 },
    { "do": "hat", "kind": "flowers" },
    { "do": "expression", "is": "happy", "for": 2 },
    { "do": "anim", "anim": "nod", "for": 0.8 },
    { "comment": "a bonfire, the big kind" },
    { "do": "walk", "to": 188 },
    { "do": "face", "dir": "right" },
    { "do": "show", "what": "fire", "at": { "at": "wilson", "dx": 16, "dy": 0 } },
    { "do": "tweak", "what": "fire", "big": 1.5 },
    { "do": "anim", "anim": "pickUp", "for": 0.5 },
    { "do": "grow", "what": "fire", "to": 1, "for": 2 },
    { "together": [
      { "do": "anim", "anim": "cheer", "for": 1.4 },
      { "do": "say", "text": "HAPPY\nMIDSUMMER!", "for": 1.6 }
    ] },
    { "comment": "round and round the fire" },
    { "do": "anim", "anim": "dance", "for": 3 },
    { "do": "walk", "to": 222, "anim": "waddle" },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "dance", "for": 2 },
    { "do": "walk", "to": 188, "anim": "waddle" },
    { "do": "face", "dir": "right" },
    { "do": "anim", "anim": "dance", "for": 2.4 },
    { "comment": "lie down and watch the stars" },
    { "do": "anim", "anim": "pant", "for": 1.2 },
    { "do": "anim", "anim": "sitDown", "for": 0.6 },
    { "together": [
      { "do": "anim", "anim": "lounge", "for": 5 },
      { "do": "grow", "what": "fire", "to": 0.35, "for": 5 },
      { "then": [{ "do": "wait", "for": 1 }, { "do": "think", "icon": "star", "for": 2.4 }] }
    ] },
    { "do": "anim", "anim": "sleep", "for": 1.4 },
    { "do": "say", "kind": "zzz", "for": 1.2 },
    { "comment": "and that was the night" },
    { "do": "fade", "to": 1, "for": 0.8 },
    { "do": "clock", "time": "day" },
    { "do": "grow", "what": "fire", "to": 0.12, "for": 0.1 },
    { "do": "fade", "to": 0, "for": 0.8 },
    { "do": "anim", "anim": "sleep", "for": 0.8 },
    { "together": [
      { "do": "anim", "anim": "startle", "for": 0.8 },
      { "do": "expression", "is": "surprised", "for": 1.6 }
    ] },
    { "do": "say", "text": "ALREADY?!", "for": 1.8 },
    { "do": "rise" },
    { "do": "anim", "anim": "sigh", "for": 1.4 },
    { "do": "grow", "what": "fire", "to": 0, "for": 1.2 },
    { "do": "hide", "what": "fire" },
    { "do": "hat", "kind": "hair" }
  ]
});
