// Santa Claus (Marco's story, December nights only): sleigh bells over the island. Santa's sleigh
// crosses the sky and one of three things happens:
//   present  (35%)         a present floats down on a little parachute, with a Santa hat in it.
//                          Wilson wears it from then on, now and then, every December.
//   ride     (25%)         Santa comes back, lands on the beach and takes Wilson for a spin round the
//                          sky. They come back over the island, a big sack is thrown out on a
//                          parachute, and when it lands... Wilson is in the sack.
//   (neither, 40%)         Santa flies straight past. Naughty list?
// (The ride branch has chance 0.385 because it is only reached in the 65% that got no present.)
// Test a variant with ?variant=present or ?variant=ride (?variant=none for the fly-past).
// Episode data: plain JSON.
castawayEpisode({
  "id": "santa-claus",
  "title": "Sleigh Bells",
  "time": "night",
  "weight": 3,
  "requires": { "month": 12 },
  "scene": {
    "props": { "forest": { "x": 100 } }
  },
  "script": [
    { "do": "place", "x": 135, "face": "right", "anim": "sleep" },
    { "do": "wait", "for": 2 },

    { "comment": "sleigh bells: a sleigh and its reindeer come in high over the sea" },
    { "do": "show", "what": "sleigh", "at": ["R+90", 46] },
    { "together": [
      { "do": "move", "who": "sleigh", "path": [["R+90", 46], [250, 42], [180, 40]], "time": 4.6 },
      { "then": [
        { "do": "wait", "for": 1.4 },
        { "do": "say", "who": "santa", "text": "HO HO HO!", "for": 1.8 },
        { "do": "anim", "anim": "wake", "for": 0.7 },
        { "do": "rise" },
        { "do": "anim", "anim": "startle", "for": 0.6 },
        { "do": "anim", "anim": "lookUp", "for": 0.6 }
      ] }
    ] },

    { "if": { "variant": "present", "chance": 0.35 }, "then": [
      { "comment": "a present! on its own little parachute" },
      { "together": [
        { "do": "move", "who": "sleigh", "path": [[180, 40], [110, 41], [40, 44], ["L-90", 39]], "time": 4.6 },
        { "do": "anim", "anim": "wave", "for": 2.4 },
        { "then": [
          { "do": "wait", "for": 0.5 },
          { "do": "show", "what": "present", "at": { "at": "sleigh", "dx": 14, "dy": 2 } },
          { "together": [
            { "do": "tweak", "what": "present", "chute": 1, "for": 0.8 },
            { "do": "move", "who": "present", "path": [{ "at": "present" }, [198, 64], [184, 100], [192, 133]], "time": 6 }
          ] },
          { "do": "fx", "kind": "dust", "at": [192, 132] },
          { "do": "tweak", "what": "present", "chute": 0, "for": 0.8 }
        ] }
      ] },
      { "do": "hide", "what": "sleigh" },
      { "do": "anim", "anim": "stare", "for": 1 },
      { "do": "anim", "anim": "cheer", "for": 1.4 },
      { "do": "walk", "to": "present", "offset": 13 },
      { "do": "face", "at": "present" },
      { "do": "anim", "anim": "pickUp", "for": 0.6 },
      { "do": "tweak", "what": "present", "open": true },
      { "do": "fx", "kind": "sparkle", "at": { "at": "present", "dy": -8 } },
      { "do": "tweak", "what": "present", "hat": 1, "for": 1.2 },
      { "do": "anim", "anim": "stare", "for": 1.2 },
      { "comment": "a hat! he puts it on" },
      { "do": "anim", "anim": "pickUp", "for": 0.5 },
      { "do": "tweak", "what": "present", "hat": 0 },
      { "do": "hat", "kind": "santa" },
      { "do": "fx", "kind": "sparkle", "at": "wilson.head" },
      { "do": "expression", "is": "happy", "for": 6 },
      { "do": "anim", "anim": "cheer", "for": 1.6 },
      { "do": "face", "dir": "left" },
      { "do": "anim", "anim": "wave", "for": 2 },
      { "do": "walk", "to": "forest", "offset": 14 },
      { "do": "face", "at": "forest" },
      { "do": "anim", "anim": "sitDown", "for": 0.5 },
      { "together": [ { "do": "anim", "anim": "happy", "for": 3.5 }, { "do": "think", "icon": "heart", "for": 3 } ] },
      { "do": "set", "values": { "santa_hat": true, "mood": "happy" } }
    ], "else": [

      { "if": { "variant": "ride", "chance": 0.385 }, "then": [
        { "comment": "he waves like mad; the sleigh turns round and comes down to the beach" },
        { "together": [
          { "do": "move", "who": "sleigh", "path": [[180, 40], [110, 41], [40, 45], ["L-90", 50]], "time": 3.6 },
          { "do": "anim", "anim": "jumpingJack", "for": 3.6 }
        ] },
        { "do": "anim", "anim": "stare", "for": 1.2 },
        { "do": "anim", "anim": "shrug", "for": 1.2 },
        { "together": [
          { "do": "move", "who": "sleigh", "path": [["L-90", 50], [60, 54], [150, 68], [188, 100], [200, 123.3]], "time": 5 },
          { "then": [ { "do": "wait", "for": 1.2 }, { "do": "anim", "anim": "startle", "for": 0.6 }, { "do": "face", "dir": "right" }, { "do": "anim", "anim": "stare", "for": 2.6 } ] }
        ] },
        { "do": "tweak", "what": "sleigh", "dir": 1 },
        { "do": "fx", "kind": "dust", "at": [200, 133] },
        { "do": "say", "who": "santa", "text": "HO HO HO!", "for": 1.8 },
        { "do": "anim", "anim": "cheer", "for": 1.2 },
        { "do": "walk", "to": "sleigh", "offset": 21, "speed": 22 },
        { "do": "anim", "anim": "hop", "for": 0.4 },
        { "do": "board", "what": "sleigh" },
        { "do": "anim", "anim": "happy", "for": 1 },

        { "comment": "up, up and away, round the sky" },
        { "together": [
          { "do": "move", "who": "sleigh", "path": [[200, 123.3], [240, 100], [268, 64], [250, 46], [170, 41], [90, 47], [30, 59], ["L-90", 50]], "time": 8 },
          { "then": [ { "do": "anim", "anim": "eek", "for": 2.4 }, { "do": "anim", "anim": "triumph", "for": 5.6 } ] }
        ] },
        { "comment": "Forest, alone on the beach" },
        { "do": "tweak", "what": "wilson", "away": true },
        { "do": "wait", "for": 2.5 },
        { "do": "say", "who": "forest", "text": "...", "for": 2 },
        { "do": "wait", "for": 1 },

        { "comment": "back they come, high over the island; and out goes the sack" },
        { "do": "tweak", "what": "wilson", "away": false },
        { "do": "move", "who": "sleigh", "path": [["R+90", 45], [260, 48], [190, 52]], "time": 4 },
        { "do": "anim", "anim": "triumph", "for": 0.8 },
        { "do": "say", "who": "santa", "text": "MERRY CHRISTMAS!", "for": 1.6 },
        { "do": "fx", "kind": "pop", "at": { "at": "sleigh", "dx": 12, "dy": -12 } },
        { "do": "tweak", "what": "wilson", "away": true },
        { "do": "board", "what": null },
        { "do": "tweak", "what": "sleigh", "cargo": false },
        { "do": "show", "what": "sack", "at": { "at": "sleigh", "dx": 14, "dy": 4 } },
        { "together": [
          { "do": "move", "who": "sleigh", "path": [[190, 52], [120, 46], [40, 40], ["L-90", 33]], "time": 4 },
          { "do": "tweak", "what": "sack", "chute": 1, "for": 1 },
          { "do": "tweak", "what": "sack", "wiggle": 0.4, "for": 1 },
          { "do": "move", "who": "sack", "path": [{ "at": "sack" }, [212, 70], [196, 104], [200, 133]], "time": 7 }
        ] },
        { "do": "hide", "what": "sleigh" },
        { "do": "fx", "kind": "dust", "at": [200, 132] },
        { "do": "tweak", "what": "sack", "chute": 0, "wiggle": 0, "for": 1 },
        { "do": "wait", "for": 1.2 },

        { "comment": "something in the sack wants out" },
        { "do": "tweak", "what": "sack", "wiggle": 1, "for": 0.6 },
        { "do": "wait", "for": 1.6 },
        { "do": "tweak", "what": "sack", "wiggle": 0, "for": 0.4 },
        { "do": "wait", "for": 0.8 },
        { "do": "tweak", "what": "sack", "wiggle": 1, "for": 0.3 },
        { "do": "wait", "for": 1 },
        { "do": "fx", "kind": "pop", "at": [200, 116] },
        { "do": "place", "x": 200, "face": "left", "anim": "dazed" },
        { "do": "hat", "kind": "santa" },
        { "do": "tweak", "what": "wilson", "away": false, "depth": 0 },
        { "do": "tweak", "what": "sack", "worn": true, "wiggle": 0 },
        { "do": "anim", "anim": "dazed", "for": 1.8 },
        { "do": "expression", "is": "happy", "for": 8 },
        { "do": "anim", "anim": "cheer", "for": 1.2 },

        { "comment": "a sack race back to Forest" },
        { "do": "walk", "to": "forest", "offset": 22, "anim": "sackHop", "speed": 7 },
        { "do": "tweak", "what": "sack", "worn": false, "empty": true },
        { "do": "walk", "to": "forest", "offset": 14, "speed": 10 },
        { "do": "face", "at": "forest" },
        { "do": "anim", "anim": "sitDown", "for": 0.5 },
        { "together": [ { "do": "anim", "anim": "happy", "for": 3.5 }, { "do": "think", "icon": "heart", "for": 3 } ] },
        { "do": "set", "values": { "santa_hat": true, "sleigh_rides": { "add": 1 }, "mood": "happy" } }
      ], "else": [

        { "comment": "straight past" },
        { "together": [
          { "do": "move", "who": "sleigh", "path": [[180, 40], [110, 41], [40, 44], ["L-90", 39]], "time": 4.2 },
          { "do": "anim", "anim": "wave", "for": 4 }
        ] },
        { "do": "hide", "what": "sleigh" },
        { "do": "anim", "anim": "stare", "for": 1.4 },
        { "do": "face", "dir": "camera" },
        { "do": "anim", "anim": "stare", "for": 1 },
        { "do": "think", "icon": "naughty", "for": 2.8 },
        { "do": "anim", "anim": "shrug", "for": 1.2 },
        { "do": "anim", "anim": "sitDown", "for": 0.5 },
        { "do": "anim", "anim": "sadSit", "for": 3 }
      ] }
    ] }
  ]
});
