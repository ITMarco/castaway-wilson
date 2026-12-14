// Doctor on Call: a gull washes up on the tide, dazed, one wing hanging. Wilson ducks behind the palm,
// limbs and laundry fly out either side, and out steps a doctor, head mirror and stethoscope and all.
// He listens to its chest, straps up the wing... and keeps going until the patient is a mummy with a
// beak. It hops, wobbles, topples, and bursts out of the lot, right as rain. Off it flies, and comes
// back with the doctor's fee: a fish, dropped on his head from a great height. Behind the palm once
// more, and out comes Wilson in his own clothes and a head bandage, fish in hand, to look at you.
// Uses the quick change ("do": "change") and the gull's sit, hurt, daze, bandage, hop and tilt.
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

    { "comment": "strap up the wing" },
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

    { "comment": "the patient tries a step" },
    { "do": "tweak", "what": "gull", "hop": true },
    { "do": "move", "who": "gull", "path": [{ "at": "gull" }, { "at": "gull", "dx": -8 }], "time": 1.4 },
    { "do": "tweak", "what": "gull", "hop": false },
    { "do": "tweak", "what": "gull", "tilt": 0.35, "for": 0.3 },
    { "do": "tweak", "what": "gull", "tilt": -0.3, "for": 0.4 },
    { "do": "tweak", "what": "gull", "tilt": 1.5, "for": 0.35 },
    { "do": "fx", "kind": "dust", "at": "gull" },
    { "do": "anim", "anim": "stare", "for": 1.3 },
    { "do": "think", "icon": "?", "for": 1.3 },

    { "comment": "it wriggles, and bursts out of the lot" },
    { "do": "tweak", "what": "gull", "tilt": 0, "for": 0.4 },
    { "together": [
      { "do": "tweak", "what": "gull", "hop": true },
      { "do": "wait", "for": 0.8 }
    ] },
    { "together": [
      { "do": "fx", "kind": "unravel", "at": { "at": "gull", "dy": -4 } },
      { "do": "fx", "kind": "pop", "at": { "at": "gull", "dy": -4 } },
      { "do": "fx", "kind": "feathers", "at": { "at": "gull", "dy": -4 } },
      { "do": "tweak", "what": "gull", "bandage": 0, "hop": false, "sit": 0 },
      { "do": "anim", "anim": "startle", "for": 0.6 }
    ] },
    { "do": "move", "who": "gull", "path": [{ "at": "gull", "dy": -4 }, [104, 108], [128, 84], [180, 58], ["R+20", 36]], "time": 3.2, "exit": true },
    { "do": "tweak", "what": "gull", "sit": 0, "hurt": 0, "daze": 0, "tilt": 0 },
    { "do": "face", "dir": "right" },
    { "do": "anim", "anim": "wave", "for": 1.4 },
    { "do": "expression", "is": "happy", "for": 2 },
    { "do": "anim", "anim": "nod", "for": 1 },

    { "comment": "back to the surgery... and here comes the fee" },
    { "do": "walk", "to": 150 },
    { "together": [
      { "do": "move", "who": "gull", "path": [["R+20", 40], [200, 52], [156, 60], [110, 52], ["L-20", 30]], "time": 3.6, "exit": true },
      { "then": [
        { "do": "anim", "anim": "idle", "for": 0.6 },
        { "do": "face", "dir": "right" },
        { "do": "anim", "anim": "lookUp", "for": 0.8 },
        { "do": "drop", "what": "fish", "from": "gull", "onto": "wilson.head", "time": 0.8, "bounce": -18 },
        { "do": "fx", "kind": "bonk", "at": "wilson.head" },
        { "do": "anim", "anim": "dazed", "for": 1.8 }
      ] }
    ] },
    { "do": "face", "dir": "camera" },
    { "do": "anim", "anim": "stare", "for": 1.6 },

    { "comment": "physician, heal thyself" },
    { "do": "walk", "to": 166 },
    { "do": "change", "into": { "hat": "bandage" }, "side": -1, "for": 2.8 },
    { "do": "walk", "to": "fish", "offset": 6 },
    { "do": "anim", "anim": "pickUp", "for": 0.5 },
    { "do": "pickup", "what": "fish" },
    { "do": "face", "dir": "camera" },
    { "do": "expression", "is": "exhausted", "for": 2 },
    { "do": "anim", "anim": "stare", "for": 2.4 }
  ]
});
