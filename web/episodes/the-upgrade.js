// The Upgrade (Marco's idea): Wilson decides the goldfish deserves better than a plain old bowl and
// builds it a luxury home: a brass porthole from the wreck, set in half a giant coconut, with a
// sandcastle, a treasure chest and a DELUXE plaque. The fish hops across, has a look round... and
// sulks, nose to the glass, staring at its old bowl. A cocktail umbrella, a bubbler and a mirror ball
// later, Wilson gives up and has a nap. The moment he is asleep the fish leaps back into its old bowl,
// delighted. So Wilson catches a new tenant, a fish from the sea, and it loves the place... until the
// crab drags the whole palace back into the sea while he puts his rod away, and the tenant swims off.
// Needs the goldfish (state goldfish, from O Christmas Palm).
// Episode data: plain JSON.
castawayEpisode({
  "id": "the-upgrade",
  "title": "The Upgrade",
  "time": "day",
  "weight": 2,
  "requires": { "goldfish": true },
  "scene": { "props": { "forest": { "x": 214 }, "anvil": { "x": 226 } } },
  "script": [
    { "do": "place", "x": 156, "face": "left", "anim": "sitIdle" },
    { "do": "show", "what": "fishbowl", "at": [140, 133] },
    { "do": "tweak", "what": "fishbowl", "pose": "swim", "mood": null },
    { "do": "wait", "for": 1 },

    { "comment": "a plain glass bowl? for HIS fish? he has a much better idea" },
    { "do": "anim", "anim": "stare", "for": 1.2 },
    { "together": [ { "do": "anim", "anim": "happy", "for": 3 }, { "do": "think", "icon": "palace", "for": 3 } ] },
    { "do": "rise" },
    { "do": "walk", "to": 122 },
    { "do": "face", "dir": "left" },

    { "comment": "building it, the cartoon way" },
    { "do": "tweak", "what": "palace", "building": true },
    { "do": "show", "what": "palace", "at": [108, 133] },
    { "do": "tweak", "what": "wilson", "away": true },
    { "do": "fx", "kind": "dust", "at": "wilson" },
    { "do": "tweak", "what": "palace", "cloud": 1, "for": 0.4 },
    { "together": [
      { "do": "wait", "for": 4 },
      { "then": [ { "do": "wait", "for": 1 }, { "do": "tweak", "what": "fishbowl", "pose": "stare", "side": -1, "mood": "scared" } ] }
    ] },
    { "do": "tweak", "what": "palace", "building": false },
    { "do": "place", "x": 92, "face": "right" },
    { "do": "tweak", "what": "wilson", "away": false },
    { "do": "tweak", "what": "palace", "cloud": 0, "for": 0.6 },
    { "do": "fx", "kind": "sparkle", "at": { "at": "palace", "dy": -14 } },
    { "do": "tweak", "what": "fishbowl", "mood": null },

    { "comment": "ta-da! the fish is curious, and hops across" },
    { "together": [ { "do": "anim", "anim": "cheer", "for": 1.2 }, { "do": "say", "text": "Ta-da!", "for": 1.6 } ] },
    { "do": "anim", "anim": "idle", "for": 0.4 },
    { "do": "tweak", "what": "fishbowl", "pose": "top", "side": -1, "mood": "happy" },
    { "do": "say", "who": "goldfish", "icon": "blubq", "for": 1.4 },
    { "do": "tweak", "what": "fishbowl", "pose": "spin" },
    { "do": "wait", "for": 0.8 },
    { "do": "tweak", "what": "fishbowl", "empty": true },
    { "do": "fx", "kind": "splash", "at": [140, 124] },
    { "do": "tweak", "what": "goldfish", "mood": "happy", "flop": 0 },
    { "do": "move", "who": "goldfish", "path": [[140, 126], [134, 108], [124, 101], [114, 106], [108, 118]], "time": 1.2, "land": true },
    { "do": "hide", "what": "goldfish" },
    { "do": "tweak", "what": "palace", "fish": true, "pose": "spin", "mood": "happy", "fx": 108, "fy": 118 },
    { "do": "fx", "kind": "splash", "at": [108, 113] },
    { "do": "tweak", "what": "fishbowl", "pose": "swim", "mood": null },

    { "comment": "it has a good look round..." },
    { "do": "tweak", "what": "palace", "pose": "look", "mood": null },
    { "together": [ { "do": "anim", "anim": "cheer", "for": 1.2 }, { "then": [ { "do": "wait", "for": 1.2 }, { "do": "anim", "anim": "nod", "for": 3.2 } ] }, { "do": "think", "icon": "aquarium", "for": 3 } ] },
    { "comment": "...and sulks" },
    { "do": "tweak", "what": "palace", "pose": "sulk", "side": 1, "mood": "sad" },
    { "do": "wait", "for": 1.2 },
    { "do": "think", "who": "goldfish", "icon": "bowlheart", "for": 3 },
    { "do": "anim", "anim": "stare", "for": 1.2 },

    { "comment": "it must need something. a cocktail umbrella?" },
    { "do": "walk", "to": 95 },
    { "do": "face", "dir": "right" },
    { "do": "anim", "anim": "pickUp", "for": 0.8 },
    { "together": [ { "do": "tweak", "what": "palace", "parasol": 1, "for": 0.35 }, { "do": "fx", "kind": "sparkle", "at": { "at": "palace", "dx": 6, "dy": -24 } } ] },
    { "do": "tweak", "what": "palace", "side": -1, "mood": null },
    { "do": "wait", "for": 0.9 },
    { "do": "tweak", "what": "palace", "side": 1, "mood": "sad" },
    { "do": "anim", "anim": "stare", "for": 1 },
    { "comment": "bubbles, then" },
    { "do": "anim", "anim": "pickUp", "for": 0.8 },
    { "do": "tweak", "what": "palace", "bubbler": 1, "for": 0.6 },
    { "do": "wait", "for": 1.2 },
    { "do": "say", "who": "goldfish", "icon": "blub", "for": 1.2 },
    { "do": "anim", "anim": "stare", "for": 0.8 },
    { "comment": "the big gun: a mirror ball, and a little dance to sell it" },
    { "do": "anim", "anim": "pickUp", "for": 0.8 },
    { "do": "tweak", "what": "palace", "disco": 1, "for": 0.5 },
    { "together": [
      { "do": "anim", "anim": "wiggle", "for": 3 },
      { "then": [ { "do": "wait", "for": 1.2 }, { "do": "think", "who": "goldfish", "icon": "bowlheart", "for": 1.8 } ] }
    ] },
    { "do": "expression", "is": "sad" },
    { "do": "anim", "anim": "sigh", "for": 1.6 },

    { "comment": "he gives up and has a nap; the fish has been waiting for exactly this" },
    { "do": "tweak", "what": "palace", "disco": 0, "for": 0.4 },
    { "do": "nap", "at": 154, "face": "right", "for": 2, "wake": false },
    { "do": "expression", "is": null },
    { "together": [
      { "do": "say", "kind": "zzz", "for": 6.2 },
      { "then": [
        { "do": "tweak", "what": "palace", "mood": "smug", "side": -1 },
        { "do": "wait", "for": 0.6 },
        { "do": "tweak", "what": "palace", "side": 1 },
        { "do": "wait", "for": 0.5 },
        { "do": "tweak", "what": "palace", "pose": "spin", "mood": "angry" },
        { "do": "wait", "for": 1.2 },
        { "do": "tweak", "what": "palace", "fish": false },
        { "do": "fx", "kind": "splash", "at": [108, 113] },
        { "do": "tweak", "what": "goldfish", "mood": "happy", "flop": 0 },
        { "do": "move", "who": "goldfish", "path": [[108, 116], [114, 104], [124, 99], [134, 106], [140, 124]], "time": 1.2, "land": true },
        { "do": "hide", "what": "goldfish" },
        { "do": "tweak", "what": "fishbowl", "empty": false, "pose": "spin", "mood": "happy", "fx": 140, "fy": 124 },
        { "do": "fx", "kind": "splash", "at": [140, 124] },
        { "do": "tweak", "what": "fishbowl", "slosh": 0.5 },
        { "do": "tweak", "what": "fishbowl", "slosh": 0, "for": 1.2 },
        { "do": "tweak", "what": "fishbowl", "pose": "swim", "mood": "love" },
        { "do": "think", "who": "goldfish", "icon": "bowlheart", "for": 2.4 }
      ] }
    ] },

    { "comment": "he wakes to an empty palace" },
    { "do": "anim", "anim": "wake", "for": 0.8 },
    { "do": "rise" },
    { "do": "walk", "to": "palace", "offset": 16 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "bowlPeer", "for": 1.6 },
    { "do": "face", "dir": "camera" },
    { "do": "expression", "is": "surprised" },
    { "do": "anim", "anim": "stare", "for": 1.2 },
    { "do": "face", "dir": "left" },
    { "do": "tweak", "what": "fishbowl", "pose": "shake", "side": -1, "mood": "happy" },
    { "together": [ { "do": "say", "who": "goldfish", "icon": "blubheart", "for": 2.2 }, { "do": "anim", "anim": "stare", "for": 2.2 } ] },
    { "do": "expression", "is": null },
    { "do": "anim", "anim": "shrug", "for": 1.4 },
    { "do": "tweak", "what": "fishbowl", "pose": "swim", "mood": null },

    { "comment": "an empty palace is a waste. a tenant, then: one fresh from the sea" },
    { "do": "expression", "is": "happy", "for": 1.2 },
    { "do": "anim", "anim": "nod", "for": 1 },
    { "do": "fetch", "what": "rod" },
    { "do": "walk", "to": 91 },
    { "do": "face", "dir": "left" },
    { "together": [ { "do": "anim", "anim": "cast", "for": 0.8 }, { "then": [ { "do": "wait", "for": 0.36 }, { "do": "rod", "cast": { "at": "wilson", "dx": -46, "dy": 15 } } ] } ] },
    { "do": "anim", "anim": "fish", "for": 2.2 },
    { "do": "rod", "bite": 1, "for": 0.3 },
    { "do": "anim", "anim": "reel", "for": 2.2 },
    { "do": "drop", "what": "fish", "from": "bob", "onto": "wilson.hand", "time": 0.7, "catch": true },
    { "do": "rod", "cast": null },
    { "do": "walk", "to": 94 },
    { "do": "face", "dir": "right" },
    { "together": [
      { "do": "anim", "anim": "pickUp", "for": 0.9 },
      { "then": [ { "do": "wait", "for": 0.35 }, { "do": "drop", "what": "fish", "from": "wilson.hand", "onto": [108, 118], "time": 0.45, "exit": true } ] }
    ] },
    { "do": "fx", "kind": "splash", "at": [108, 113] },
    { "do": "tweak", "what": "palace", "guest": true, "disco": 1, "for": 0.3 },
    { "together": [ { "do": "anim", "anim": "cheer", "for": 1.4 }, { "do": "fx", "kind": "sparkle", "at": { "at": "palace", "dy": -14 } } ] },
    { "do": "tweak", "what": "fishbowl", "pose": "stare", "side": -1, "mood": "smug" },

    { "comment": "he puts the rod away; behind his back, the crab has other plans" },
    { "together": [
      { "do": "stow", "what": "rod" },
      { "then": [
        { "do": "wait", "for": 1.2 },
        { "do": "move", "who": "crab", "time": 3, "path": [
          { "at": "shore", "dx": -20, "dy": -1.5, "sea": true },
          { "at": "shore", "dx": -6, "dy": -1.5, "sea": true },
          [95, 131.5]
        ] },
        { "do": "tweak", "what": "crab", "snap": 1, "for": 0 },
        { "do": "wait", "for": 0.6 },
        { "do": "tweak", "what": "crab", "snap": 0, "for": 0 },
        { "comment": "claws on the rim, and heave: the whole palace goes, backwards, into the sea" },
        { "together": [
          { "do": "move", "who": "crab", "time": 5, "path": [[95, 131.5], [84, 131.5], [72, 132], [58, 132.5], [44, 133]] },
          { "do": "move", "who": "palace", "time": 5, "path": [[108, 133], [97, 133], [85, 133], [71, 133], [57, 133]] },
          { "then": [
            { "do": "wait", "for": 1.6 },
            { "do": "tweak", "what": "palace", "pose": "spin" },
            { "do": "wait", "for": 1.4 },
            { "comment": "at the water: the tenant is free, and off it goes" },
            { "do": "tweak", "what": "palace", "guest": false },
            { "do": "tweak", "what": "fish", "size": 1 },
            { "do": "drop", "what": "fish", "from": { "at": "palace", "dy": -16 }, "onto": [48, 134], "time": 0.8, "exit": true },
            { "do": "fx", "kind": "splash", "at": [48, 134] }
          ] }
        ] }
      ] }
    ] },
    { "do": "hide", "what": "rod" },
    { "do": "hide", "what": "palace" },
    { "do": "hide", "what": "crab" },

    { "comment": "too late" },
    { "do": "face", "dir": "left" },
    { "do": "expression", "is": "surprised" },
    { "do": "run", "to": 100, "anim": "panic" },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "stare", "for": 1.6 },
    { "do": "expression", "is": "sad" },
    { "do": "tweak", "what": "fishbowl", "pose": "top", "side": -1, "mood": "laugh" },
    { "together": [ { "do": "anim", "anim": "sigh", "for": 1.6 }, { "do": "say", "who": "goldfish", "icon": "blublaugh", "for": 2.6 } ] },
    { "do": "expression", "is": null },
    { "do": "tweak", "what": "fishbowl", "pose": "swim", "mood": "love" },
    { "do": "anim", "anim": "shrug", "for": 1.4 },
    { "do": "anim", "anim": "idle", "for": 1 }
  ]
});
