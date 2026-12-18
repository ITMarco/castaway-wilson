// The Rival (Marco's story): a gull lands by the bowl with dinner on its mind. Wilson ducks behind
// the palm and comes out a hunter (blaze-orange cap and vest), takes the landing net from the
// briefcase and creeps up while the goldfish keeps the gull busy. One swing and the gull is in the
// net. Man and fish shake on it (a hand on the rim, a fin over it). The gull goes on the spit, and
// when it is done Wilson eats... and saves the fish a piece. They caught it together.
// Needs the goldfish (state goldfish, from O Christmas Palm).
// Episode data: plain JSON.
castawayEpisode({
  "id": "the-rival",
  "title": "The Rival",
  "time": "day",
  "weight": 2,
  "requires": { "goldfish": true },
  "scene": { "props": { "forest": { "x": 210 }, "anvil": { "x": 222 } } },
  "script": [
    { "do": "place", "x": 150, "face": "left", "anim": "sitIdle" },
    { "do": "show", "what": "fishbowl", "at": [106, 133] },
    { "do": "tweak", "what": "fishbowl", "pose": "swim", "mood": null },
    { "do": "tweak", "what": "gull", "sit": 0, "hurt": 0, "daze": 0, "bandage": 0, "tilt": 0, "hop": false, "float": false },
    { "do": "wait", "for": 1 },

    { "comment": "a gull drops in, and it has seen the fish" },
    { "together": [
      { "do": "move", "who": "gull", "path": [["L-15", 60], [92, 100], [121, 131]], "time": 3.4 },
      { "then": [ { "do": "wait", "for": 2.6 }, { "do": "anim", "anim": "startle", "for": 0.5 }, { "do": "anim", "anim": "sitIdle", "for": 0.6 } ] }
    ] },
    { "do": "tweak", "what": "gull", "dir": -1 },
    { "do": "tweak", "what": "gull", "sit": 1, "for": 0.4 },
    { "together": [
      { "do": "think", "who": "gull", "icon": "fishdinner", "for": 3 },
      { "then": [ { "do": "wait", "for": 0.8 }, { "do": "tweak", "what": "fishbowl", "pose": "stare", "side": 1, "mood": "scared" }, { "do": "tweak", "what": "fishbowl", "slosh": 0.35, "for": 0.4 } ] }
    ] },
    { "do": "tweak", "what": "fishbowl", "slosh": 0, "for": 1 },

    { "comment": "this calls for the proper outfit" },
    { "do": "rise" },
    { "do": "think", "icon": "net", "for": 2 },
    { "do": "change", "into": "hunter", "side": 1, "for": 3.2 },
    { "do": "fetch", "what": "net" },
    { "do": "walk", "to": 150 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "netReady", "for": 0.6 },

    { "comment": "the fish keeps the gull talking" },
    { "together": [
      { "do": "walk", "to": 142, "anim": "netSneak", "speed": 4 },
      { "then": [
        { "do": "tweak", "what": "fishbowl", "pose": "top", "side": 1, "mood": "smug" },
        { "do": "say", "who": "goldfish", "icon": "blub", "for": 2 },
        { "do": "say", "who": "gull", "text": "?", "for": 1.2 }
      ] }
    ] },
    { "do": "anim", "anim": "netReady", "for": 0.4 },
    { "together": [
      { "do": "anim", "anim": "netSwing", "for": 0.9 },
      { "then": [
        { "do": "wait", "for": 0.5 },
        { "do": "hide", "what": "gull" },
        { "do": "tweak", "what": "wilson", "netCatch": "gull" },
        { "do": "fx", "kind": "feathers", "at": [121, 126] },
        { "do": "fx", "kind": "dust", "at": [121, 132] }
      ] }
    ] },
    { "do": "tweak", "what": "fishbowl", "pose": "spin", "mood": "happy" },
    { "together": [ { "do": "anim", "anim": "netHold", "for": 1.8 }, { "do": "say", "who": "goldfish", "icon": "blublaugh", "for": 1.8 } ] },
    { "do": "tweak", "what": "fishbowl", "pose": "swim" },

    { "comment": "plucked over the fire (a blizzard), then onto the spit" },
    { "do": "walk", "to": 140 },
    { "do": "face", "dir": "right" },
    { "do": "show", "what": "fire", "at": { "at": "wilson", "dx": 20, "dy": 0 } },
    { "do": "grow", "what": "fire", "to": 1, "for": 1 },
    { "do": "tweak", "what": "spit", "bare": true },
    { "do": "show", "what": "spit", "at": { "at": "fire" } },
    { "together": [
      { "do": "anim", "anim": "netShake", "for": 1.8 },
      { "then": [
        { "do": "fx", "kind": "feathers", "at": { "at": "fire", "dy": -8 } }, { "do": "wait", "for": 0.4 },
        { "do": "fx", "kind": "feathers", "at": { "at": "fire", "dx": 3, "dy": -10 } }, { "do": "wait", "for": 0.4 },
        { "do": "fx", "kind": "feathers", "at": { "at": "fire", "dx": -2, "dy": -9 } }, { "do": "wait", "for": 0.4 },
        { "do": "fx", "kind": "feathers", "at": { "at": "fire", "dy": -7 } }
      ] }
    ] },
    { "do": "tweak", "what": "wilson", "netCatch": null },
    { "do": "show", "what": "bird", "at": { "at": "fire", "dy": -12.4 } },
    { "do": "fx", "kind": "dust", "at": { "at": "fire", "dy": -2 } },
    { "do": "stow", "what": "net" },
    { "comment": "while it roasts: partners shake on it" },
    { "do": "walk", "to": "fishbowl", "offset": 14 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "bowlKneel", "for": 0.6 },
    { "do": "tweak", "what": "fishbowl", "pose": "shake", "side": 1, "mood": "happy" },
    { "together": [ { "do": "anim", "anim": "shakeFin", "for": 2 }, { "then": [ { "do": "wait", "for": 0.6 }, { "do": "fx", "kind": "sparkle", "at": { "at": "fishbowl", "dy": -11 } } ] } ] },
    { "do": "tweak", "what": "fishbowl", "pose": "swim" },
    { "do": "anim", "anim": "idle", "for": 0.3 },

    { "do": "walk", "to": 140 },
    { "do": "face", "dir": "right" },
    { "do": "anim", "anim": "sitDown", "for": 0.6 },
    { "together": [
      { "do": "anim", "anim": "sitIdle", "for": 2.4 },
      { "do": "tweak", "what": "bird", "cooked": 1, "for": 2.2 }
    ] },

    { "comment": "partner first: he tears a whole drumstick off for the fish" },
    { "do": "rise" },
    { "do": "walk", "to": 151 },
    { "do": "face", "dir": "right" },
    { "do": "tweak", "what": "bird", "torn": true },
    { "do": "show", "what": "morsel", "at": { "at": "bird", "dx": 3.6, "dy": 1.8 } },
    { "do": "tweak", "what": "morsel", "rot": 0.6 },
    { "do": "fx", "kind": "dust", "at": { "at": "bird", "dx": 3, "dy": 1 } },
    { "do": "pickup", "what": "morsel" },
    { "together": [ { "do": "anim", "anim": "cheer", "for": 1 }, { "do": "think", "icon": "fishdinner", "for": 1.8 } ] },
    { "do": "walk", "to": "fishbowl", "offset": 11 },
    { "do": "face", "dir": "left" },
    { "do": "tweak", "what": "fishbowl", "pose": "top", "side": 1, "mood": "happy" },
    { "do": "anim", "anim": "pour", "for": 0.6 },
    { "do": "move", "who": "morsel", "path": [{ "at": "wilson.hand" }, { "at": "fishbowl", "dx": 1, "dy": -12 }, { "at": "fishbowl", "dx": 0.5, "dy": -7.2 }], "time": 0.6 },
    { "do": "fx", "kind": "splash", "at": { "at": "fishbowl", "dy": -8 } },
    { "do": "tweak", "what": "fishbowl", "pose": "gulp", "side": 1 },
    { "together": [ { "do": "anim", "anim": "stare", "for": 2 }, { "do": "expression", "is": "happy", "for": 2 }, { "do": "tweak", "what": "morsel", "eaten": 1, "for": 2 } ] },
    { "do": "hide", "what": "morsel" },
    { "do": "tweak", "what": "fishbowl", "pose": "swim", "mood": "love" },
    { "do": "say", "who": "goldfish", "icon": "blubheart", "for": 2 },

    { "comment": "then his own dinner" },
    { "do": "walk", "to": 140 },
    { "do": "face", "dir": "right" },
    { "do": "pickup", "what": "bird" },
    { "do": "walk", "to": 140 },
    { "do": "face", "dir": "right" },
    { "do": "anim", "anim": "sitDown", "for": 0.6 },
    { "together": [ { "do": "anim", "anim": "eat", "for": 3.6 }, { "do": "tweak", "what": "wilson", "fat": 0.15, "for": 3.6 } ] },
    { "do": "hide", "what": "bird" },
    { "do": "grow", "what": "fire", "to": 0, "for": 1 },
    { "do": "hide", "what": "spit" },
    { "do": "rise" },
    { "together": [
      { "do": "anim", "anim": "cheer", "for": 1.4 },
      { "do": "think", "icon": "heart", "for": 2.6 },
      { "then": [ { "do": "wait", "for": 0.6 }, { "do": "tweak", "what": "fishbowl", "pose": "spin", "mood": "happy" }, { "do": "say", "who": "goldfish", "icon": "blubheart", "for": 2 }, { "do": "tweak", "what": "fishbowl", "pose": "swim" } ] }
    ] },
    { "do": "change", "into": null, "side": -1, "for": 2.8 },
    { "do": "walk", "to": 150 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "sitDown", "for": 0.6 },
    { "do": "anim", "anim": "sitIdle", "for": 1.4 }
  ]
});
