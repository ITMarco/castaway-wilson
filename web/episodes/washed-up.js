// Washed Up: Forest's debut. On a brand-new island Wilson is alone, and even the crab won't stay.
// Then a plain, blank volleyball drifts in on the tide. A ketchup sachet from his office shirt
// pocket gives it a face, a tuft of beach grass gives it hair, and Wilson has a best friend.
// It plays once, early on a new island ("urgent"), and sets forest_met: until then Forest is not on
// the island, and stories with him in their script wait (see usesForest in story.js). Islands saved
// before this episode existed already know Forest, so it never plays there by itself.
// Episode data: plain JSON.
castawayEpisode({
  "id": "washed-up",
  "title": "Washed Up",
  "weight": 3,
  "once": true,
  "urgent": true,
  "requires": { "forest_met": false },
  "scene": {
    "props": { "forest": { "x": 102, "hidden": true }, "anvil": { "x": 208 } }
  },
  "script": [
    { "do": "place", "x": 150, "face": "left", "anim": "sitIdle" },
    { "do": "tweak", "what": "forest", "face": 0, "hair": 0, "rot": 0 },

    { "comment": "alone on the island; even the crab won't stay" },
    { "together": [
      { "do": "anim", "anim": "sadSit", "for": 3.2 },
      { "do": "move", "who": "crab", "path": [["R+20", 135], [200, 135], [172, 136]], "time": 3.2 }
    ] },
    { "do": "anim", "anim": "wake", "for": 0.5 },
    { "do": "face", "at": "crab" },
    { "do": "rise" },
    { "do": "anim", "anim": "wave", "for": 1.6 },
    { "do": "tweak", "what": "crab", "snap": 1 },
    { "together": [
      { "do": "move", "who": "crab", "path": [{ "at": "crab" }, [200, 135], ["R+20", 135]], "time": 1.3, "exit": true },
      { "do": "anim", "anim": "startle", "for": 0.6 }
    ] },
    { "do": "expression", "is": "sad" },
    { "do": "anim", "anim": "sigh", "for": 1.8 },

    { "comment": "something white bobs in on the tide" },
    { "do": "face", "dir": "left" },
    { "together": [
      { "do": "move", "who": "forest", "path": [["L+20", 151], [40, 150], [58, 148]], "time": 6, "float": true },
      { "then": [
        { "do": "anim", "anim": "idle", "for": 2.4 },
        { "do": "expression", "is": null },
        { "do": "think", "icon": "?", "for": 1.6 },
        { "do": "anim", "anim": "stare", "for": 2 }
      ] }
    ] },
    { "together": [
      { "do": "fx", "kind": "splash", "at": "forest" },
      { "do": "drop", "what": "forest", "from": "forest", "onto": [100, 128], "time": 0.9, "bounce": 10 },
      { "do": "anim", "anim": "startle", "for": 0.6 }
    ] },
    { "do": "wait", "for": 0.8 },

    { "comment": "a volleyball. a blank one." },
    { "do": "walk", "to": "forest", "offset": 14 },
    { "do": "face", "at": "forest" },
    { "together": [
      { "do": "anim", "anim": "peek", "for": 1.6 },
      { "do": "tweak", "what": "forest", "rot": 0, "for": 0.8 }
    ] },
    { "do": "anim", "anim": "idle", "for": 0.3 },
    { "do": "think", "icon": "?", "for": 1.3 },

    { "comment": "an idea, and a ketchup sachet from the office canteen in his shirt pocket" },
    { "do": "anim", "anim": "patPockets", "for": 1.8 },
    { "do": "fetch", "what": "ketchup", "from": "pocket" },
    { "together": [
      { "do": "anim", "anim": "idle", "for": 1.2 },
      { "do": "think", "icon": "!", "for": 1.2 }
    ] },
    { "do": "expression", "is": "happy" },
    { "together": [
      { "do": "anim", "anim": "paint", "for": 3.8 },
      { "do": "tweak", "what": "forest", "face": 1, "for": 3.6 },
      { "do": "tweak", "what": "ketchup", "squeeze": 1, "for": 3.6 }
    ] },
    { "do": "anim", "anim": "idle", "for": 0.4 },
    { "do": "drop", "what": "ketchup", "from": "wilson.hand", "onto": ["R+20", 110], "time": 0.9, "exit": true },
    { "do": "expression", "is": null },

    { "comment": "something's missing" },
    { "do": "think", "icon": "?", "for": 1.3 },
    { "do": "walk", "to": 136 },
    { "together": [
      { "do": "anim", "anim": "pickUp", "for": 0.5 },
      { "do": "fx", "kind": "dust", "at": { "at": "wilson", "dx": -4, "dy": 0 } }
    ] },
    { "do": "walk", "to": "forest", "offset": 14 },
    { "do": "face", "at": "forest" },
    { "together": [
      { "do": "anim", "anim": "paint", "for": 1.4 },
      { "do": "tweak", "what": "forest", "hair": 1, "for": 1.2 }
    ] },
    { "do": "fx", "kind": "sparkle", "at": "forest" },
    { "do": "anim", "anim": "idle", "for": 0.6 },

    { "comment": "introductions" },
    { "do": "think", "icon": "?", "for": 1.4 },
    { "do": "anim", "anim": "idle", "for": 0.4 },
    { "do": "say", "kind": "speech", "text": "I will call you Forest,\nbecause grass grows\nout of you.", "for": 4.5 },
    { "do": "say", "who": "forest", "kind": "speech", "text": "...", "for": 1.8 },
    { "do": "anim", "anim": "cheer", "for": 1.6 },

    { "comment": "a gust: Forest makes a run for it, and Wilson makes a dive for him" },
    { "together": [
      { "do": "move", "who": "forest", "path": [[100, 128], [90, 128], [76, 128]], "time": 1.8 },
      { "then": [
        { "do": "expression", "is": "surprised", "for": 1 },
        { "do": "anim", "anim": "startle", "for": 0.5 },
        { "do": "run", "to": 92, "anim": "panic" }
      ] }
    ] },
    { "do": "face", "at": "forest" },
    { "do": "anim", "anim": "pounce", "for": 0.6 },
    { "do": "pickup", "what": "forest" },
    { "do": "anim", "anim": "pant", "for": 1.4 },

    { "comment": "best friends: they watch the sea together" },
    { "do": "expression", "is": "happy" },
    { "do": "walk", "to": 110 },
    { "do": "anim", "anim": "pickUp", "for": 0.5 },
    { "do": "pickup", "what": "forest", "snap": true },
    { "do": "tweak", "what": "forest", "rot": 0, "for": 0.4 },
    { "comment": "he carries Forest to the palm and puts him down beside him there (see sitDown in director.js)" },
    { "do": "walk", "to": "palm", "offset": -11 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "sitDown", "for": 0.6 },
    { "do": "set", "values": { "forest_met": true, "mood": "happy" } },
    { "together": [
      { "do": "anim", "anim": "happy", "for": 4 },
      { "do": "think", "icon": "heart", "for": 3.2 }
    ] },
    { "do": "say", "who": "forest", "kind": "speech", "text": "...", "for": 1.6 },
    { "do": "anim", "anim": "lounge", "for": 2.5 },
    { "do": "expression", "is": null }
  ]
});
