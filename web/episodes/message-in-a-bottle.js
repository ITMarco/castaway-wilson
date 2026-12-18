// Return to Sender: a bottle bobs in on the tide. Rescue at last? Inside is a pizza flyer: "We deliver
// ANYWHERE!*", and the magnifier finds the small print: "*except islands". So Wilson writes his own
// SOS on the back, corks it and hurls it out to sea. A dolphin brings it back, delighted with the new
// game. He throws it further; the dolphin is faster. The third time the bottle comes back at speed and
// bonks him flat. The cork pops by itself, the letter slides out, and his SOS now carries a big red
// stamp: RETURN TO SENDER, insufficient postage. Sets bottle_returned.
// Uses the bottle and letter props (web/js/adventures.js) and the dolphin carrying a prop.
castawayEpisode({
  "id": "message-in-a-bottle",
  "title": "Return to Sender",
  "time": "day",
  "weight": 1,
  "rest": 5,
  "scene": { "props": { "forest": { "x": 206 }, "anvil": { "x": 218 } } },
  "script": [
    { "do": "place", "x": 128, "face": "left", "anim": "lounge" },

    { "comment": "something glinting on the water" },
    { "together": [
      { "do": "move", "who": "bottle", "path": [["L+8", 132], [40, 140], [62, 146], [74, 148]], "time": 7, "float": true },
      { "then": [
        { "do": "anim", "anim": "lounge", "for": 4 },
        { "do": "anim", "anim": "sitIdle", "for": 0.8 },
        { "do": "think", "icon": "?", "for": 1.6 }
      ] }
    ] },
    { "comment": "a wave drops it on the sand" },
    { "together": [
      { "do": "fx", "kind": "splash", "at": "bottle" },
      { "do": "move", "who": "bottle", "path": [{ "at": "bottle", "sea": true }, [86, 128], [94, 131.7]], "time": 0.8 }
    ] },
    { "do": "fx", "kind": "dust", "at": "bottle" },

    { "comment": "a message! rescue!" },
    { "do": "rise" },
    { "do": "expression", "is": "surprised", "for": 1 },
    { "do": "anim", "anim": "startle", "for": 0.6 },
    { "do": "run", "to": "bottle", "offset": 12 },
    { "do": "face", "at": "bottle" },
    { "do": "pickup", "what": "bottle" },
    { "do": "face", "dir": "camera" },
    { "together": [
      { "do": "anim", "anim": "cheer", "for": 1.4 },
      { "do": "fx", "kind": "sparkle", "at": "wilson.hand" }
    ] },
    { "do": "face", "dir": "right" },

    { "comment": "the cork, with some effort" },
    { "together": [
      { "do": "anim", "anim": "shake", "for": 1.2 },
      { "do": "tweak", "what": "bottle", "tilt": 0.25 }
    ] },
    { "do": "tweak", "what": "bottle", "cork": 1, "tilt": 0 },
    { "do": "fx", "kind": "pop", "at": "wilson.hand" },
    { "do": "anim", "anim": "startle", "for": 0.4 },
    { "together": [
      { "do": "anim", "anim": "shake", "for": 1 },
      { "do": "tweak", "what": "bottle", "scroll": 1, "for": 1 }
    ] },

    { "comment": "PIZZA PALACE: WE DELIVER ANYWHERE!*" },
    { "do": "tweak", "what": "letter", "page": "pizza", "fine": 0, "ink": 0, "stamp": 0 },
    { "do": "tweak", "what": "letter", "zoom": 1, "for": 0.7 },
    { "do": "anim", "anim": "idle", "for": 2.4 },
    { "together": [
      { "do": "expression", "is": "happy", "for": 2.2 },
      { "do": "think", "icon": "!", "for": 1.4 }
    ] },
    { "do": "anim", "anim": "nod", "for": 0.8 },
    { "comment": "...*except islands" },
    { "do": "tweak", "what": "letter", "fine": 1, "for": 0.9 },
    { "do": "anim", "anim": "idle", "for": 2.2 },
    { "do": "tweak", "what": "letter", "zoom": 0, "for": 0.4 },
    { "do": "face", "dir": "camera" },
    { "do": "anim", "anim": "stare", "for": 2 },
    { "together": [
      { "do": "expression", "is": "angry", "for": 1.6 },
      { "do": "anim", "anim": "ouch", "for": 1.4 },
      { "do": "say", "kind": "grawlix", "for": 1.4 }
    ] },

    { "comment": "two can play at that: his own message, on the back" },
    { "do": "face", "dir": "right" },
    { "do": "think", "text": "SOS", "for": 1.4 },
    { "do": "tweak", "what": "letter", "page": "sos", "fine": 0, "ink": 0 },
    { "do": "tweak", "what": "letter", "zoom": 1, "for": 0.5 },
    { "together": [
      { "do": "anim", "anim": "paint", "for": 3 },
      { "do": "tweak", "what": "letter", "ink": 1, "for": 3 }
    ] },
    { "do": "anim", "anim": "idle", "for": 0.8 },
    { "do": "anim", "anim": "nod", "for": 0.8 },
    { "do": "tweak", "what": "letter", "zoom": 0, "for": 0.4 },
    { "together": [
      { "do": "anim", "anim": "shake", "for": 0.8 },
      { "do": "tweak", "what": "bottle", "scroll": 0, "for": 0.7 }
    ] },
    { "do": "tweak", "what": "bottle", "cork": 0 },
    { "do": "fx", "kind": "dust", "at": "wilson.hand" },

    { "comment": "and off it goes, out to sea" },
    { "do": "walk", "to": 98 },
    { "do": "face", "dir": "left" },
    { "together": [
      { "do": "anim", "anim": "windUp", "for": 0.6 },
      { "then": [{ "do": "wait", "for": 0.4 }, { "do": "drop", "what": "bottle", "from": "wilson.hand", "onto": [38, 124], "time": 1.4, "exit": true }] }
    ] },
    { "do": "fx", "kind": "splash", "at": [38, 124] },
    { "do": "tweak", "what": "bottle", "state": "float", "x": 38, "y": 124, "rot": 0 },
    { "do": "anim", "anim": "cheer", "for": 1.2 },
    { "do": "walk", "to": 116 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "sitDown", "for": 0.6 },
    { "together": [
      { "do": "anim", "anim": "lounge", "for": 3.4 },
      { "do": "think", "icon": "boat", "for": 2.6 }
    ] },

    { "comment": "a dolphin finds it: a new game!" },
    { "together": [
      { "do": "move", "who": "dolphin", "path": [["L-10", 132], [24, 130], [36, 128], [38, 127]], "time": 2.6, "water": 124.5, "grab": "bottle", "grabAt": 0.92 },
      { "do": "anim", "anim": "sitIdle", "for": 2.6 }
    ] },
    { "together": [
      { "do": "move", "who": "dolphin", "path": [{ "at": "dolphin" }, [48, 132], [58, 140], [64, 146]], "time": 2.2, "water": 145 },
      { "then": [{ "do": "wait", "for": 1 }, { "do": "think", "icon": "?", "for": 1.2 }] }
    ] },
    { "together": [
      { "do": "move", "who": "dolphin", "path": [{ "at": "dolphin" }, [66, 134], [70, 140], [64, 150]], "time": 0.9, "water": 145 },
      { "then": [{ "do": "wait", "for": 0.35 }, { "do": "tweak", "what": "bottle", "state": "fly" }, { "do": "drop", "what": "bottle", "from": "bottle", "onto": { "at": "wilson", "dx": -8, "dy": -1.3 }, "time": 0.9, "bounce": -8 }] }
    ] },
    { "together": [
      { "do": "anim", "anim": "stare", "for": 1.6 },
      { "do": "move", "who": "dolphin", "path": [{ "at": "dolphin" }, [60, 152], [40, 154], ["L-20", 156]], "time": 1.6, "water": 145, "exit": true }
    ] },

    { "comment": "again, further" },
    { "do": "rise" },
    { "do": "pickup", "what": "bottle" },
    { "do": "walk", "to": 96 },
    { "do": "face", "dir": "left" },
    { "together": [
      { "do": "anim", "anim": "windUp", "for": 0.7 },
      { "then": [{ "do": "wait", "for": 0.45 }, { "do": "drop", "what": "bottle", "from": "wilson.hand", "onto": [14, 118], "time": 1.6, "exit": true }] }
    ] },
    { "do": "fx", "kind": "splash", "at": [14, 118] },
    { "do": "tweak", "what": "bottle", "state": "float", "x": 14, "y": 118, "rot": 0 },
    { "do": "anim", "anim": "nod", "for": 0.8 },
    { "do": "face", "dir": "camera" },
    { "do": "anim", "anim": "shrug", "for": 1 },
    { "comment": "...and the dolphin is faster" },
    { "together": [
      { "do": "move", "who": "dolphin", "path": [[60, 140], [30, 124], [16, 119], [14, 118.5]], "time": 1.8, "water": 118.5, "grab": "bottle", "grabAt": 0.9 },
      { "do": "anim", "anim": "idle", "for": 1.8 }
    ] },
    { "together": [
      { "do": "move", "who": "dolphin", "path": [{ "at": "dolphin" }, [26, 110], [40, 126], [58, 128], [70, 116], [80, 142]], "time": 2.2, "water": 136 },
      { "then": [{ "do": "wait", "for": 1.3 }, { "do": "face", "dir": "left" }, { "do": "expression", "is": "surprised", "for": 1 }] }
    ] },
    { "comment": "special delivery" },
    { "do": "tweak", "what": "bottle", "state": "fly" },
    { "together": [
      { "do": "drop", "what": "bottle", "from": "bottle", "onto": "wilson.head", "time": 0.45, "bounce": 10 },
      { "do": "move", "who": "dolphin", "path": [{ "at": "dolphin" }, [70, 150], [60, 152]], "time": 0.6, "water": 140 }
    ] },
    { "together": [
      { "do": "fx", "kind": "bonk", "at": "wilson.head" },
      { "do": "anim", "anim": "flop", "for": 1.8 }
    ] },
    { "do": "fx", "kind": "dust", "at": "wilson" },
    { "do": "wait", "for": 0.6 },

    { "comment": "the cork pops by itself" },
    { "do": "tweak", "what": "bottle", "cork": 1 },
    { "do": "fx", "kind": "pop", "at": "bottle" },
    { "do": "tweak", "what": "bottle", "scroll": 1, "for": 0.8 },
    { "do": "anim", "anim": "sitIdle", "for": 0.8 },
    { "do": "tweak", "what": "letter", "page": "return", "ink": 1, "stamp": 0 },
    { "do": "tweak", "what": "letter", "zoom": 1, "for": 0.6 },
    { "do": "anim", "anim": "sitIdle", "for": 1.2 },
    { "together": [
      { "do": "tweak", "what": "letter", "stamp": 1, "for": 0.35 },
      { "do": "fx", "kind": "bonk", "at": { "at": "wilson", "dx": 24, "dy": -50 } }
    ] },
    { "do": "anim", "anim": "sitIdle", "for": 2.4 },
    { "do": "tweak", "what": "letter", "zoom": 0, "for": 0.4 },
    { "do": "face", "dir": "camera" },
    { "do": "anim", "anim": "sitIdle", "for": 1.8 },
    { "together": [
      { "do": "move", "who": "dolphin", "path": [[56, 150], [44, 128], [30, 150]], "time": 1.4, "water": 138, "exit": true },
      { "do": "say", "kind": "grawlix", "for": 1.6 },
      { "do": "expression", "is": "angry", "for": 2 }
    ] },
    { "do": "set", "values": { "bottle_returned": true } },
    { "do": "anim", "anim": "sadSit", "for": 2.4 }
  ]
});
