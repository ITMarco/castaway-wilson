// Bowl Cam: the island as the goldfish sees it. Wilson crouches by the bowl for a closer look, and
// we cut to the view from inside: his face, enormous and bent by the glass, tapping (TOK! TOK!),
// grinning, puffing out his cheeks, sticking his tongue out, kissing the glass. The fish is not
// impressed. Then it blows him one great bubble, he jumps out of his skin, and back outside he is
// flat on his back in the sand while the fish laughs.
// Needs the goldfish (state goldfish, from O Christmas Palm).
// Episode data: plain JSON.
castawayEpisode({
  "id": "bowl-cam",
  "title": "Bowl Cam",
  "time": "day",
  "weight": 2,
  "requires": { "goldfish": true },
  "scene": { "props": { "forest": { "x": 210 }, "anvil": { "x": 222 } } },
  "script": [
    { "do": "place", "x": 150, "face": "left", "anim": "sitIdle" },
    { "do": "show", "what": "fishbowl", "at": [112, 133] },
    { "do": "tweak", "what": "fishbowl", "pose": "swim", "mood": null },
    { "do": "wait", "for": 1.2 },
    { "do": "rise" },
    { "do": "walk", "to": "fishbowl", "offset": 11 },
    { "do": "face", "dir": "left" },
    { "do": "tweak", "what": "fishbowl", "pose": "stare", "side": 1 },
    { "do": "anim", "anim": "bowlPeer", "for": 1.2 },

    { "comment": "inside the bowl" },
    { "do": "tweak", "what": "bowlcam", "state": "rest", "expr": "stare", "face": 0, "tap": 0, "blow": 0, "recoil": 0, "kiss": 0, "smudge": 0, "fishX": -0.35, "fishY": 0.15, "fishDir": 1, "mood": null },
    { "together": [ { "do": "tweak", "what": "bowlcam", "on": 1, "for": 1 }, { "do": "anim", "anim": "bowlPeer", "for": 1 } ] },
    { "together": [ { "do": "tweak", "what": "bowlcam", "face": 1, "for": 1.6 }, { "do": "anim", "anim": "bowlPeer", "for": 1.6 } ] },
    { "do": "wait", "for": 1 },
    { "comment": "TOK TOK" },
    { "do": "tweak", "what": "bowlcam", "tap": 1, "for": 0.4 },
    { "do": "wait", "for": 1.6 },
    { "do": "tweak", "what": "bowlcam", "tap": 0, "for": 0.4 },
    { "do": "tweak", "what": "bowlcam", "mood": "angry" },
    { "do": "tweak", "what": "bowlcam", "expr": "grin" },
    { "do": "wait", "for": 1.4 },
    { "do": "tweak", "what": "bowlcam", "expr": "puff", "mood": "smug" },
    { "do": "tweak", "what": "bowlcam", "fy": 0.15, "fx": -0.2, "for": 0.6 },
    { "do": "wait", "for": 1.2 },
    { "do": "tweak", "what": "bowlcam", "expr": "tongue" },
    { "do": "tweak", "what": "bowlcam", "fishX": 0.05, "fishY": 0.0, "for": 0.8 },
    { "do": "wait", "for": 1.2 },
    { "do": "tweak", "what": "bowlcam", "expr": "kiss", "mood": "gasp" },
    { "do": "tweak", "what": "bowlcam", "kiss": 1, "fx": -0.5, "for": 0.5 },
    { "do": "wait", "for": 1.2 },
    { "do": "tweak", "what": "bowlcam", "expr": "grin", "fx": 0, "fy": 0 , "for": 0.5 },
    { "do": "tweak", "what": "bowlcam", "mood": "smug" },
    { "do": "wait", "for": 0.8 },

    { "comment": "the fish has had enough" },
    { "do": "tweak", "what": "bowlcam", "blow": 1, "for": 1.4 },
    { "do": "tweak", "what": "bowlcam", "expr": "shock" },
    { "do": "wait", "for": 0.4 },
    { "do": "tweak", "what": "bowlcam", "recoil": 1, "for": 0.4 },
    { "do": "tweak", "what": "bowlcam", "mood": "laugh", "blow": 0, "for": 0.3 },
    { "do": "wait", "for": 0.5 },

    { "comment": "back outside" },
    { "do": "anim", "anim": "sprawl", "for": 0.1 },
    { "do": "fx", "kind": "dust", "at": "wilson" },
    { "do": "tweak", "what": "fishbowl", "pose": "top", "side": 1, "mood": "laugh" },
    { "together": [ { "do": "tweak", "what": "bowlcam", "on": 0, "for": 0.8 }, { "do": "anim", "anim": "sprawl", "for": 0.8 } ] },
    { "do": "tweak", "what": "bowlcam", "state": "hidden" },
    { "together": [ { "do": "anim", "anim": "sprawl", "for": 2.6 }, { "do": "say", "who": "goldfish", "icon": "blublaugh", "for": 2.6 } ] },
    { "do": "tweak", "what": "fishbowl", "pose": "swim", "mood": "smug" },
    { "do": "anim", "anim": "sitIdle", "for": 0.8 },
    { "do": "rise" },
    { "do": "walk", "to": 150 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "sitDown", "for": 0.6 },
    { "do": "anim", "anim": "sitIdle", "for": 1.4 }
  ]
});
