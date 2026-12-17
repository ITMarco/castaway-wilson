// Doctor on Call: a gull washes up on the tide, dazed, one wing hanging. Wilson ducks behind the palm,
// limbs and laundry fly out either side, and out steps a doctor, head mirror and stethoscope and all.
// He listens to its chest, takes a roll of tape from his coat and straps up the wing... and keeps going
// until the patient is a mummy with a beak. It hops off towards the sea, topples in, and the tide
// takes it, still on the end of his tape. A tug of war, which the sea wins: the roll is yanked out of
// his hand and he lands flat on his back. Behind the palm once more, and out comes Wilson in his own
// clothes and a head bandage. Sets mummy_gull: from then on the wrapped gull sometimes drifts past
// far out at sea during everyday life (the 'mummy' visitor in island.js).
// Uses the quick change ("do": "change"), the tape prop and the gull's sit, float, hurt, daze,
// bandage, hop and tilt.
// Episode data: plain JSON.
castawayEpisode({
  "id": "doctor-on-call",
  "title": "Doctor on Call",
  "time": "day",
  "weight": 1,
  "rest": 4,
  "scene": { "props": { "forest": { "x": 204 }, "anvil": { "x": 214 } } },
  "script": [
    { "do": "place", "x": 140, "face": "left", "anim": "sitIdle" },
    { "do": "tweak", "what": "gull", "sit": 1, "hurt": 1, "daze": 1, "bandage": 0, "tilt": 0, "hop": false, "float": true },

    { "comment": "something white bobs in on the tide" },
    { "together": [
      { "do": "move", "who": "gull", "path": [["L+10", 152], [40, 151], [66, 149]], "time": 6 },
      { "then": [
        { "do": "anim", "anim": "lounge", "for": 3 },
        { "do": "anim", "anim": "sitIdle", "for": 0.6 },
        { "do": "think", "icon": "?", "for": 1.6 }
      ] }
    ] },
    { "comment": "a wave dumps it on the sand" },
    { "together": [
      { "do": "fx", "kind": "splash", "at": "gull" },
      { "do": "tweak", "what": "gull", "float": false },
      { "do": "move", "who": "gull", "path": [{ "at": "gull", "sea": true }, [82, 124], [98, 133]], "time": 0.9 },
      { "do": "anim", "anim": "eek", "for": 0.9 }
    ] },
    { "do": "fx", "kind": "feathers", "at": { "at": "gull", "dy": -4 } },
    { "do": "fx", "kind": "dust", "at": "gull" },
    { "do": "wait", "for": 0.6 },

    { "comment": "one wing hanging, seeing stars" },
    { "do": "rise" },
    { "do": "walk", "to": "gull", "offset": 19 },
    { "do": "face", "at": "gull" },
    { "do": "anim", "anim": "peek", "for": 1.6 },
    { "do": "expression", "is": "surprised", "for": 1.2 },
    { "together": [
      { "do": "anim", "anim": "startle", "for": 0.6 },
      { "do": "think", "icon": "medic", "for": 1.6 }
    ] },

    { "comment": "this calls for a professional" },
    { "do": "run", "to": 166 },
    { "do": "change", "into": "doctor", "side": -1, "for": 3.2 },
    { "do": "anim", "anim": "nod", "for": 0.8 },
    { "do": "walk", "to": "gull", "offset": 19 },
    { "do": "face", "at": "gull" },

    { "comment": "the examination" },
    { "do": "anim", "anim": "peek", "for": 2.2 },
    { "do": "think", "icon": "...", "for": 1.2 },
    { "do": "anim", "anim": "nod", "for": 0.9 },

    { "comment": "a roll of tape from the doctor's coat" },
    { "do": "anim", "anim": "patPockets", "for": 1.4 },
    { "do": "fetch", "what": "tape", "from": "pocket" },
    { "do": "anim", "anim": "idle", "for": 0.5 },

    { "comment": "strap up the wing" },
    { "do": "tweak", "what": "tape", "line": "gull", "taut": 0 },
    { "together": [
      { "do": "anim", "anim": "paint", "for": 3.2 },
      { "do": "tweak", "what": "gull", "bandage": 1, "for": 3 },
      { "do": "tweak", "what": "gull", "hurt": 0, "for": 1.2 },
      { "do": "tweak", "what": "gull", "daze": 0, "for": 2.4 }
    ] },
    { "do": "anim", "anim": "idle", "for": 0.5 },
    { "do": "expression", "is": "happy", "for": 1.5 },
    { "do": "anim", "anim": "nod", "for": 0.8 },

    { "comment": "...and a little more, to be on the safe side" },
    { "do": "think", "icon": "!", "for": 1 },
    { "together": [
      { "do": "anim", "anim": "paint", "for": 3.6 },
      { "do": "tweak", "what": "gull", "bandage": 2, "for": 3.4 }
    ] },
    { "do": "anim", "anim": "idle", "for": 0.3 },
    { "do": "anim", "anim": "cheer", "for": 1.2 },

    { "comment": "the patient tries a step, towards the sea" },
    { "do": "tweak", "what": "gull", "hop": true },
    { "do": "move", "who": "gull", "path": [{ "at": "gull" }, { "at": "shore", "dx": 4 }], "time": 1.8 },
    { "do": "tweak", "what": "gull", "hop": false },
    { "do": "tweak", "what": "gull", "tilt": 0.35, "for": 0.3 },
    { "do": "tweak", "what": "gull", "tilt": -0.3, "for": 0.4 },
    { "together": [
      { "do": "tweak", "what": "gull", "tilt": 1.5, "for": 0.35 },
      { "do": "anim", "anim": "startle", "for": 0.6 }
    ] },
    { "do": "fx", "kind": "splash", "at": "gull" },
    { "do": "tweak", "what": "gull", "float": true, "tilt": 0 },

    { "comment": "and the tide takes it, still on the end of the tape" },
    { "together": [
      { "do": "move", "who": "gull", "path": [{ "at": "gull", "sea": true }, { "at": "shore", "dx": -14, "dy": 8, "sea": true }, { "at": "shore", "dx": -34, "dy": 14, "sea": true }], "time": 3.4 },
      { "do": "tweak", "what": "tape", "taut": 1, "for": 3 },
      { "then": [
        { "do": "anim", "anim": "stare", "for": 1.4 },
        { "do": "think", "icon": "?", "for": 1.2 },
        { "do": "anim", "anim": "shake", "for": 0.8 }
      ] }
    ] },
    { "comment": "tug of war: the sea wins" },
    { "together": [
      { "do": "move", "who": "gull", "path": [{ "at": "gull", "sea": true }, { "at": "shore", "dx": -40, "dy": 16, "sea": true }], "time": 1.6 },
      { "do": "walk", "to": { "random": [112, 116] }, "anim": "shake", "speed": 4 }
    ] },
    { "together": [
      { "do": "tweak", "what": "tape", "line": null },
      { "do": "drop", "what": "tape", "from": "wilson.hand", "onto": { "at": "gull", "sea": true }, "time": 0.7, "exit": true },
      { "do": "anim", "anim": "flop", "for": 0.6 }
    ] },
    { "do": "fx", "kind": "bonk", "at": "wilson.head" },
    { "do": "fx", "kind": "dust", "at": "wilson" },
    { "do": "anim", "anim": "flop", "for": 1.4 },

    { "comment": "off it goes, to see the world" },
    { "together": [
      { "do": "move", "who": "gull", "path": [{ "at": "gull", "sea": true }, [30, 152], ["L-20", 154]], "time": 6, "exit": true },
      { "then": [
        { "do": "anim", "anim": "standUp", "for": 0.6 },
        { "do": "face", "dir": "left" },
        { "do": "anim", "anim": "wave", "for": 1.8 },
        { "do": "expression", "is": "sad", "for": 2 },
        { "do": "anim", "anim": "sigh", "for": 2 }
      ] }
    ] },
    { "do": "set", "values": { "mummy_gull": true } },
    { "do": "tweak", "what": "gull", "sit": 0, "hurt": 0, "daze": 0, "tilt": 0, "bandage": 0, "float": false },
    { "do": "face", "dir": "camera" },
    { "do": "anim", "anim": "stare", "for": 1.6 },

    { "comment": "physician, heal thyself" },
    { "do": "walk", "to": 166 },
    { "do": "change", "into": { "hat": "bandage" }, "side": -1, "for": 2.8 },
    { "do": "face", "dir": "camera" },
    { "do": "expression", "is": "exhausted", "for": 2 },
    { "do": "anim", "anim": "stare", "for": 2.4 }
  ]
});
