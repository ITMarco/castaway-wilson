// Something Fishy: how the goldfish turns up the rest of the year (Marco, 12-20; in December Santa
// brings it in O Christmas Palm). Wilson sits by the palm dreaming of fish for dinner, and a fishbowl
// comes bobbing in on the tide, goldfish and all. A wave sets it down on the beach without spilling
// a drop. He kneels for a closer look, licking his lips; the fish reads his mind, and turns on the
// big sad eyes. He cannot do it. The bowl goes up the beach to a nice spot, and the fish, now safe,
// is insufferably smug about it. Sets goldfish: from then on the bowl stays until the screensaver stops.
// The script never names Forest, so it can play whether he has washed up yet or not.
// Episode data: plain JSON.
castawayEpisode({
  "id": "something-fishy",
  "title": "Something Fishy",
  "time": "day",
  "weight": 3,
  "requires": { "goldfish": false, "month": "!=12" },
  "scene": { "props": { "forest": { "x": 116 } } },
  "script": [
    { "do": "place", "x": 150, "face": "left", "anim": "sitIdle" },

    { "comment": "lunchtime on a desert island: he dreams of fish" },
    { "together": [ { "do": "anim", "anim": "sitIdle", "for": 3 }, { "do": "think", "icon": "fishdinner", "for": 2.8 } ] },
    { "do": "anim", "anim": "sigh", "for": 1.6 },

    { "comment": "something glints out on the water and comes in on the tide" },
    { "do": "show", "what": "fishbowl", "at": ["L-12", 152] },
    { "do": "tweak", "what": "fishbowl", "pose": "top", "side": 1, "mood": null },
    { "together": [
      { "do": "move", "who": "fishbowl", "path": [["L-12", 152], [40, 151], [62, 149]], "time": 6.5, "float": true },
      { "then": [
        { "do": "wait", "for": 2.6 },
        { "do": "anim", "anim": "wake", "for": 0.5 },
        { "do": "face", "at": "fishbowl" },
        { "do": "think", "icon": "?", "for": 1.6 },
        { "do": "anim", "anim": "stare", "for": 1.4 }
      ] }
    ] },
    { "comment": "a wave sets it down on the sand, upright, not a drop spilled" },
    { "together": [
      { "do": "fx", "kind": "splash", "at": "fishbowl" },
      { "do": "move", "who": "fishbowl", "path": [{ "at": "fishbowl" }, [72, 140], [84, 133]], "time": 1.1 },
      { "do": "tweak", "what": "fishbowl", "slosh": 1, "for": 0.5 },
      { "do": "anim", "anim": "startle", "for": 0.6 }
    ] },
    { "do": "tweak", "what": "fishbowl", "slosh": 0, "pose": "swim", "for": 1.2 },

    { "comment": "a closer look" },
    { "do": "rise" },
    { "do": "walk", "to": "fishbowl", "offset": 11 },
    { "do": "face", "at": "fishbowl" },
    { "do": "anim", "anim": "bowlPeer", "for": 0.4 },
    { "do": "tweak", "what": "fishbowl", "pose": "stare", "side": 1, "mood": "gasp" },
    { "together": [ { "do": "anim", "anim": "bowlPeer", "for": 2 }, { "do": "say", "who": "goldfish", "kind": "speech", "icon": "blubq", "for": 1.8 } ] },

    { "comment": "dinner! the fish reads his mind" },
    { "do": "expression", "is": "happy" },
    { "together": [ { "do": "anim", "anim": "bowlKneel", "for": 2.4 }, { "do": "think", "icon": "fishdinner", "for": 2.2 } ] },
    { "do": "tweak", "what": "fishbowl", "mood": "scared" },
    { "do": "think", "who": "goldfish", "icon": "fishdinner", "for": 1.8 },
    { "do": "tweak", "what": "fishbowl", "slosh": 0.3, "for": 0.3 },
    { "do": "tweak", "what": "fishbowl", "slosh": 0, "mood": "sad", "for": 0.4 },
    { "comment": "the big sad eyes" },
    { "together": [ { "do": "anim", "anim": "bowlPeer", "for": 2.6 }, { "do": "say", "who": "goldfish", "kind": "speech", "icon": "blubheart", "for": 2.4 } ] },
    { "do": "expression", "is": "sad" },
    { "do": "anim", "anim": "sigh", "for": 1.4 },
    { "do": "anim", "anim": "shrug", "for": 1.2 },
    { "do": "expression", "is": null },
    { "do": "think", "icon": "heart", "for": 1.6 },
    { "do": "tweak", "what": "fishbowl", "mood": "happy", "pose": "spin" },

    { "comment": "a proper spot for a proper pet, up the beach" },
    { "do": "pickup", "what": "fishbowl" },
    { "do": "walk", "to": 92 },
    { "do": "face", "dir": "right" },
    { "do": "anim", "anim": "pickUp", "for": 0.3 },
    { "do": "put", "what": "fishbowl", "on": "wilson.hand" },
    { "do": "move", "who": "fishbowl", "path": [{ "at": "fishbowl" }, [99, 133]], "time": 0.3 },
    { "do": "tweak", "what": "fishbowl", "pose": "swim", "mood": null },
    { "do": "anim", "anim": "idle", "for": 0.6 },
    { "do": "say", "kind": "speech", "text": "Welcome aboard.\nNo fishing jokes.", "for": 3 },
    { "do": "tweak", "what": "fishbowl", "pose": "top", "side": 1, "mood": "smug" },
    { "do": "say", "who": "goldfish", "kind": "speech", "icon": "blublaugh", "for": 2 },
    { "do": "set", "values": { "goldfish": true, "mood": "happy" } },
    { "do": "walk", "to": "palm", "offset": -11 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "sitDown", "for": 0.6 },
    { "together": [ { "do": "anim", "anim": "happy", "for": 3 }, { "do": "think", "icon": "bowlheart", "for": 2.6 } ] },
    { "do": "tweak", "what": "fishbowl", "pose": "swim", "mood": null }
  ]
});
