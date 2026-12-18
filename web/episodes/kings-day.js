// King's Day (Marco's story, 12-18; Koningsdag, 27 April, or the 26th when that is a Sunday, and the
// week before it): Wilson
// wakes up, remembers what day it is, and changes behind the palm into full orange, paper crown and
// all. Out of the briefcase comes the Dutch flag with its orange pennant (wimpel), and up it goes on
// a pole lashed to the palm, sticking out at an angle the way Dutch houses fly theirs. Then, as if
// on cue, a crate of beer washes up. PROOST! A song, another beer, and a nap under the flag.
// Props and anims: web/js/kingsday.js.
castawayEpisode({
  "id": "kings-day",
  "title": "King's Day",
  "time": "day",
  "weight": 6,
  "rest": 2,
  "requires": { "holiday": "kingsday" },
  "scene": { "props": { "forest": { "x": 206 } } },
  "script": [
    { "do": "place", "x": 150, "face": "right", "anim": "sleep" },
    { "do": "say", "kind": "zzz", "for": 2.4 },
    { "do": "anim", "anim": "wake", "for": 0.8 },
    { "do": "rise" },
    { "do": "anim", "anim": "stretch", "for": 1.6 },
    { "do": "anim", "anim": "stare", "for": 1.2 },
    { "comment": "what day is it? ...it is THAT day" },
    { "together": [
      { "do": "think", "icon": "nlflag", "for": 2 },
      { "do": "expression", "is": "surprised", "for": 1.2 }
    ] },
    { "do": "face", "dir": "camera" },
    { "together": [
      { "do": "anim", "anim": "cheer", "for": 1.4 },
      { "do": "expression", "is": "happy", "for": 1.6 }
    ] },

    { "comment": "dressed for the occasion: orange from top to toe" },
    { "do": "change", "into": { "coat": "#f08a1a", "hat": "crown" }, "side": -1, "for": 3.2 },
    { "do": "face", "dir": "camera" },
    { "do": "anim", "anim": "triumph", "for": 1.6 },

    { "comment": "the flag, out of the briefcase, up on the palm" },
    { "do": "fetch", "what": "nlflag", "back": false },
    { "do": "walk", "to": 156 },
    { "do": "face", "dir": "right" },
    { "together": [
      { "do": "anim", "anim": "hoist", "for": 2 },
      { "do": "tweak", "what": "nlflag", "pole": 1, "for": 1.4 }
    ] },
    { "do": "tweak", "what": "nlflag", "state": "rest" },
    { "do": "fx", "kind": "dust", "at": "palm" },
    { "do": "walk", "to": 128 },
    { "do": "face", "dir": "right" },
    { "together": [
      { "do": "tweak", "what": "nlflag", "unfurl": 1, "for": 1.6 },
      { "do": "anim", "anim": "lookUp", "for": 1.6 }
    ] },
    { "together": [
      { "do": "anim", "anim": "cheer", "for": 1.6 },
      { "do": "fx", "kind": "sparkle", "at": { "at": "palm", "dx": -18, "dy": -58 } }
    ] },
    { "do": "anim", "anim": "lookUp", "for": 1.4 },

    { "comment": "and the sea delivers" },
    { "together": [
      { "do": "move", "who": "beercrate", "path": [["L-20", 136], [30, 140], [58, 146], [72, 147]], "time": 7, "float": true },
      { "then": [
        { "do": "anim", "anim": "idle", "for": 4 },
        { "do": "face", "dir": "left" },
        { "do": "anim", "anim": "stare", "for": 2 },
        { "do": "think", "text": "BIER?", "for": 1.4 }
      ] }
    ] },
    { "together": [
      { "do": "fx", "kind": "splash", "at": "beercrate" },
      { "do": "move", "who": "beercrate", "path": [{ "at": "beercrate", "sea": true }, [84, 130], [92, 133]], "time": 0.9 }
    ] },
    { "do": "run", "to": "beercrate", "offset": 11 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "pickUp", "for": 0.6 },
    { "do": "tweak", "what": "beercrate", "taken": 1 },
    { "do": "tweak", "what": "beer", "state": "held", "open": false, "level": 1 },
    { "do": "face", "dir": "camera" },
    { "do": "anim", "anim": "cheer", "for": 1 },
    { "do": "face", "dir": "right" },
    { "together": [
      { "do": "anim", "anim": "shake", "for": 0.6 },
      { "then": [{ "do": "wait", "for": 0.4 }, { "do": "tweak", "what": "beer", "open": true }, { "do": "fx", "kind": "pop", "at": "wilson.hand" }] }
    ] },
    { "do": "say", "text": "PROOST!", "for": 1.4 },
    { "together": [
      { "do": "anim", "anim": "drink", "for": 4.4 },
      { "do": "tweak", "what": "beer", "level": 0.4, "for": 4.4 },
      { "do": "tweak", "what": "wilson", "flush": 0.35, "for": 4.4 }
    ] },
    { "comment": "a song for the king" },
    { "together": [
      { "do": "anim", "anim": "sway", "for": 5 },
      { "then": [
        { "do": "say", "text": "LANG ZAL HIJ\nLEVEN...", "for": 2.4 },
        { "do": "say", "text": "...IN DE\nGLORIA!", "for": 2.4 }
      ] }
    ] },
    { "together": [
      { "do": "anim", "anim": "drink", "for": 2.2 },
      { "do": "tweak", "what": "beer", "level": 0, "for": 2.2 }
    ] },
    { "comment": "one more, then" },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "pickUp", "for": 0.6 },
    { "do": "tweak", "what": "beercrate", "taken": 2 },
    { "do": "tweak", "what": "beer", "open": true, "level": 1 },
    { "do": "fx", "kind": "pop", "at": "wilson.hand" },
    { "do": "walk", "to": 150, "anim": "sway" },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "sitDown", "for": 0.6 },
    { "together": [
      { "do": "anim", "anim": "drinkSit", "for": 4.4 },
      { "do": "tweak", "what": "beer", "level": 0.2, "for": 4.4 },
      { "do": "tweak", "what": "wilson", "flush": 0.6, "for": 4.4 }
    ] },
    { "do": "think", "icon": "nlflag", "for": 1.8 },
    { "do": "put", "what": "beer", "on": { "at": "wilson", "dx": -9 } },
    { "do": "nap", "at": 150, "for": 7, "face": "left" },
    { "do": "tweak", "what": "wilson", "flush": 0, "for": 2 },
    { "do": "anim", "anim": "sitIdle", "for": 1.4 }
  ]
});
