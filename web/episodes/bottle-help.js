// Help Wanted (Marco's idea, 12-18): a bottle bobs in on the tide, and this time it is empty. No
// pizza flyer, no message, nothing. Wilson peers through it like a telescope, then has an idea: he
// fetches a clean sheet from his briefcase and writes HELP! on it, with a map of the island and a big
// X out in the ocean, signed. Rolled up, corked, hurled out to sea, and he watches it drift off,
// hopeful. Sets help_sent, which lets Deja Vu (bottle-deja-vu.js) bring it back one day.
// Uses the bottle and letter props (web/js/adventures.js: "empty", page "help", "mark").
castawayEpisode({
  "id": "bottle-help",
  "title": "Help Wanted",
  "time": "day",
  "weight": 1,
  "rest": 5,
  "requires": { "help_sent": false },
  "scene": { "props": { "forest": { "x": 206 } } },
  "script": [
    { "do": "place", "x": 126, "face": "left", "anim": "lounge" },
    { "do": "tweak", "what": "bottle", "empty": true, "cork": 0, "scroll": 0 },

    { "comment": "something glinting on the water" },
    { "together": [
      { "do": "move", "who": "bottle", "path": [["L+8", 132], [40, 140], [62, 146], [74, 148]], "time": 7, "float": true },
      { "then": [
        { "do": "anim", "anim": "lounge", "for": 4.4 },
        { "do": "anim", "anim": "sitIdle", "for": 0.8 },
        { "do": "think", "icon": "?", "for": 1.4 }
      ] }
    ] },
    { "together": [
      { "do": "fx", "kind": "splash", "at": "bottle" },
      { "do": "move", "who": "bottle", "path": [{ "at": "bottle", "sea": true }, [86, 128], [94, 131.7]], "time": 0.8 }
    ] },
    { "do": "fx", "kind": "dust", "at": "bottle" },

    { "comment": "a message! at last!" },
    { "do": "rise" },
    { "do": "expression", "is": "surprised", "for": 1 },
    { "do": "anim", "anim": "startle", "for": 0.6 },
    { "do": "run", "to": "bottle", "offset": 12 },
    { "do": "face", "at": "bottle" },
    { "do": "pickup", "what": "bottle" },
    { "do": "face", "dir": "right" },
    { "together": [
      { "do": "anim", "anim": "shake", "for": 1.2 },
      { "do": "tweak", "what": "bottle", "tilt": 0.25 }
    ] },
    { "do": "tweak", "what": "bottle", "cork": 1, "tilt": 0 },
    { "do": "fx", "kind": "pop", "at": "wilson.hand" },
    { "do": "anim", "anim": "startle", "for": 0.4 },

    { "comment": "...nothing in it. Upside down: still nothing. Through it, like a telescope: nothing" },
    { "together": [
      { "do": "anim", "anim": "shake", "for": 1.4 },
      { "do": "tweak", "what": "bottle", "tilt": 2.4, "for": 0.4 }
    ] },
    { "do": "tweak", "what": "bottle", "tilt": 0, "for": 0.3 },
    { "do": "face", "dir": "camera" },
    { "do": "anim", "anim": "stare", "for": 1.4 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "peerEmpty", "for": 1.8 },
    { "do": "face", "dir": "camera" },
    { "together": [
      { "do": "anim", "anim": "shrug", "for": 1.2 },
      { "do": "expression", "is": "sad", "for": 1.6 }
    ] },

    { "comment": "an idea: if nobody writes to him, he will write to them" },
    { "together": [
      { "do": "think", "icon": "!", "for": 1.2 },
      { "do": "expression", "is": "happy", "for": 1.4 }
    ] },
    { "do": "fetch", "what": "letter" },
    { "do": "face", "dir": "right" },
    { "do": "tweak", "what": "letter", "page": "help", "ink": 0, "mark": 0, "fine": 0, "stamp": 0 },
    { "do": "tweak", "what": "letter", "zoom": 1, "for": 0.6 },
    { "together": [
      { "do": "anim", "anim": "paint", "for": 4.2 },
      { "do": "tweak", "what": "letter", "ink": 1, "for": 4.2 }
    ] },
    { "do": "anim", "anim": "idle", "for": 0.6 },
    { "comment": "and the most important part: X marks the spot" },
    { "together": [
      { "do": "anim", "anim": "paint", "for": 1.4 },
      { "do": "tweak", "what": "letter", "mark": 1, "for": 1.4 }
    ] },
    { "do": "anim", "anim": "nod", "for": 0.8 },
    { "do": "anim", "anim": "idle", "for": 1.2 },
    { "do": "tweak", "what": "letter", "zoom": 0, "for": 0.4 },
    { "do": "tweak", "what": "letter", "state": "hidden" },

    { "comment": "rolled up, in it goes, cork back in" },
    { "do": "tweak", "what": "bottle", "empty": false, "scroll": 1 },
    { "together": [
      { "do": "anim", "anim": "shake", "for": 0.8 },
      { "do": "tweak", "what": "bottle", "scroll": 0, "for": 0.7 }
    ] },
    { "do": "tweak", "what": "bottle", "cork": 0 },
    { "do": "fx", "kind": "dust", "at": "wilson.hand" },

    { "comment": "and off it goes, as far as he can throw it" },
    { "do": "walk", "to": 98 },
    { "do": "face", "dir": "left" },
    { "together": [
      { "do": "anim", "anim": "windUp", "for": 0.7 },
      { "then": [{ "do": "wait", "for": 0.45 }, { "do": "drop", "what": "bottle", "from": "wilson.hand", "onto": [30, 122], "time": 1.5, "exit": true }] }
    ] },
    { "do": "fx", "kind": "splash", "at": [30, 122] },
    { "do": "tweak", "what": "bottle", "state": "float", "x": 30, "y": 122, "rot": 0 },
    { "do": "anim", "anim": "cheer", "for": 1.2 },
    { "together": [
      { "do": "move", "who": "bottle", "path": [{ "at": "bottle", "sea": true }, [18, 112], ["L-10", 104]], "time": 9, "float": true },
      { "then": [
        { "do": "anim", "anim": "wave", "for": 2.4 },
        { "do": "walk", "to": 112 },
        { "do": "face", "dir": "left" },
        { "do": "anim", "anim": "sitDown", "for": 0.6 },
        { "do": "anim", "anim": "sitIdle", "for": 4 }
      ] }
    ] },
    { "do": "hide", "what": "bottle" },
    { "together": [
      { "do": "anim", "anim": "lounge", "for": 3.4 },
      { "do": "think", "icon": "boat", "for": 2.8 }
    ] },
    { "do": "set", "values": { "help_sent": true } },
    { "do": "anim", "anim": "lounge", "for": 1.6 }
  ]
});
