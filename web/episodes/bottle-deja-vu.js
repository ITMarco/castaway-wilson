// Deja Vu (Marco's idea, 12-18), after Help Wanted: a bottle washes up with a letter in it. Somebody
// needs help! There is a map! With an X! Treasure! Wilson rolls up his sleeves and wades out to where
// the X is... then has another look at the map. That island looks familiar. That palm. That little
// man. The magnifier finds the signature: Wilson. It is his own letter. He throws it back out, harder.
// Needs help_sent (from bottle-help) and clears it, so Help Wanted can happen again some day.
castawayEpisode({
  "id": "bottle-deja-vu",
  "title": "Deja Vu",
  "time": "day",
  "weight": 1.5,
  "rest": 5,
  "requires": { "help_sent": true, "played": "bottle-help" },
  "scene": { "props": { "forest": { "x": 206 } } },
  "script": [
    { "do": "place", "x": 140, "face": "left", "anim": "sitIdle" },
    { "do": "tweak", "what": "bottle", "empty": false, "cork": 0, "scroll": 0 },

    { "comment": "a bottle, with a letter in it this time" },
    { "together": [
      { "do": "move", "who": "bottle", "path": [["L+8", 130], [40, 140], [62, 146], [74, 148]], "time": 7, "float": true },
      { "then": [
        { "do": "anim", "anim": "sitIdle", "for": 4.2 },
        { "do": "anim", "anim": "stare", "for": 1.2 },
        { "do": "think", "icon": "!", "for": 1.2 }
      ] }
    ] },
    { "together": [
      { "do": "fx", "kind": "splash", "at": "bottle" },
      { "do": "move", "who": "bottle", "path": [{ "at": "bottle", "sea": true }, [86, 128], [94, 131.7]], "time": 0.8 }
    ] },
    { "do": "fx", "kind": "dust", "at": "bottle" },
    { "do": "rise" },
    { "do": "run", "to": "bottle", "offset": 12 },
    { "do": "face", "at": "bottle" },
    { "do": "pickup", "what": "bottle" },
    { "do": "face", "dir": "camera" },
    { "together": [
      { "do": "anim", "anim": "cheer", "for": 1.4 },
      { "do": "fx", "kind": "sparkle", "at": "wilson.hand" }
    ] },
    { "do": "face", "dir": "right" },
    { "together": [
      { "do": "anim", "anim": "shake", "for": 1.2 },
      { "do": "tweak", "what": "bottle", "tilt": 0.25 }
    ] },
    { "do": "tweak", "what": "bottle", "cork": 1, "tilt": 0 },
    { "do": "fx", "kind": "pop", "at": "wilson.hand" },
    { "together": [
      { "do": "anim", "anim": "shake", "for": 1 },
      { "do": "tweak", "what": "bottle", "scroll": 1, "for": 1 }
    ] },

    { "comment": "HELP! Someone out there needs him. And a map. With an X on it." },
    { "do": "tweak", "what": "letter", "page": "help", "ink": 1, "mark": 1, "fine": 0, "stamp": 0 },
    { "do": "tweak", "what": "letter", "zoom": 1, "for": 0.7 },
    { "do": "anim", "anim": "idle", "for": 2.2 },
    { "together": [
      { "do": "expression", "is": "surprised", "for": 1.4 },
      { "do": "think", "icon": "x", "for": 1.6 }
    ] },
    { "do": "tweak", "what": "letter", "zoom": 0, "for": 0.4 },
    { "do": "face", "dir": "camera" },
    { "together": [
      { "do": "anim", "anim": "cheer", "for": 1.6 },
      { "do": "expression", "is": "happy", "for": 2 },
      { "do": "say", "text": "TREASURE!", "for": 1.6 }
    ] },

    { "comment": "the X is out at sea: he wades out to it, map held high" },
    { "do": "face", "dir": "left" },
    { "do": "walk", "to": 70 },
    { "do": "walk", "to": 56 },
    { "do": "anim", "anim": "stare", "for": 1.2 },
    { "do": "tweak", "what": "letter", "zoom": 1, "for": 0.5 },
    { "do": "anim", "anim": "idle", "for": 1.6 },
    { "comment": "hang on. That island. That palm. That little man." },
    { "do": "face", "dir": "right" },
    { "do": "anim", "anim": "stare", "for": 1.2 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "stare", "for": 0.8 },
    { "do": "face", "dir": "right" },
    { "do": "anim", "anim": "stare", "for": 0.6 },
    { "do": "face", "dir": "left" },
    { "do": "tweak", "what": "letter", "fine": 1, "for": 1 },
    { "do": "anim", "anim": "idle", "for": 2 },
    { "do": "face", "dir": "camera" },
    { "together": [
      { "do": "expression", "is": "surprised", "for": 1.2 },
      { "do": "anim", "anim": "startle", "for": 0.6 }
    ] },
    { "do": "anim", "anim": "stare", "for": 1.6 },
    { "do": "tweak", "what": "letter", "zoom": 0, "for": 0.4 },
    { "together": [
      { "do": "expression", "is": "angry", "for": 2 },
      { "do": "anim", "anim": "ouch", "for": 1.6 },
      { "do": "say", "kind": "grawlix", "for": 1.6 }
    ] },

    { "comment": "back in the bottle, and back out to sea, harder this time" },
    { "do": "face", "dir": "right" },
    { "together": [
      { "do": "anim", "anim": "shake", "for": 0.8 },
      { "do": "tweak", "what": "bottle", "scroll": 0, "for": 0.7 }
    ] },
    { "do": "tweak", "what": "bottle", "cork": 0 },
    { "do": "face", "dir": "left" },
    { "together": [
      { "do": "anim", "anim": "windUp", "for": 0.7 },
      { "then": [{ "do": "wait", "for": 0.45 }, { "do": "drop", "what": "bottle", "from": "wilson.hand", "onto": ["L+4", 110], "time": 1.6, "exit": true }] }
    ] },
    { "do": "fx", "kind": "splash", "at": ["L+4", 110] },
    { "do": "hide", "what": "bottle" },
    { "do": "anim", "anim": "pant", "for": 1.2 },
    { "do": "walk", "to": 120 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "sitDown", "for": 0.6 },
    { "together": [
      { "do": "anim", "anim": "sadSit", "for": 3.4 },
      { "do": "think", "text": "...", "for": 2.4 }
    ] },
    { "comment": "...somebody will find it. Probably him." },
    { "do": "set", "values": { "help_sent": false } },
    { "do": "anim", "anim": "sitIdle", "for": 1.4 }
  ]
});
