// The Great Escape (Marco's story, with extras): the goldfish thinks its bowl is a prison (bars, and
// the days scratched off on the wall); Wilson thinks it is a lovely aquarium. While he naps the fish
// digs its tunnel (it shoves the pebble along), spins up speed, flips over the rim and is off into the
// open sea... where the shark from Special Delivery finds it and starts to circle. One very fast swim
// home, one leap into the bowl, and the prison is suddenly home sweet home. Wilson wakes up, taps the
// glass and notices nothing at all.
// Needs the goldfish (state goldfish, from O Christmas Palm).
// Episode data: plain JSON.
castawayEpisode({
  "id": "the-great-escape",
  "title": "The Great Escape",
  "time": "day",
  "weight": 2,
  "requires": { "goldfish": true },
  "scene": { "props": { "forest": { "x": 210 }, "anvil": { "x": 222 } } },
  "script": [
    { "do": "place", "x": 126, "face": "left", "anim": "sitIdle" },
    { "do": "show", "what": "fishbowl", "at": [106, 133] },
    { "do": "tweak", "what": "fishbowl", "pose": "swim", "mood": null },
    { "do": "wait", "for": 1 },

    { "comment": "two ways of looking at the same bowl" },
    { "together": [
      { "then": [ { "do": "anim", "anim": "happy", "for": 3.4 } ] },
      { "do": "think", "icon": "aquarium", "for": 3.4 },
      { "then": [
        { "do": "wait", "for": 0.6 },
        { "do": "tweak", "what": "fishbowl", "pose": "stare", "side": -1, "mood": "sad" },
        { "do": "think", "who": "goldfish", "icon": "prison", "for": 3.8 }
      ] }
    ] },
    { "do": "anim", "anim": "sitIdle", "for": 0.8 },

    { "comment": "he dozes off; the fish has a plan" },
    { "do": "nap", "at": 150, "face": "left", "for": 2, "wake": false },
    { "together": [
      { "do": "say", "kind": "zzz", "for": 9 },
      { "then": [
        { "do": "tweak", "what": "fishbowl", "mood": "smug" },
        { "do": "think", "who": "goldfish", "icon": "plan", "for": 2.8 },
        { "do": "tweak", "what": "fishbowl", "pose": "push", "mood": "angry" },
        { "do": "tweak", "what": "fishbowl", "pebble": 0.85, "for": 2.6 },
        { "do": "tweak", "what": "fishbowl", "pose": "spin", "mood": "smug" },
        { "do": "wait", "for": 1.6 },
        { "comment": "over the top" },
        { "do": "tweak", "what": "fishbowl", "empty": true },
        { "do": "fx", "kind": "splash", "at": [106, 124] },
        { "do": "tweak", "what": "goldfish", "mood": "happy", "flop": 0 },
        { "do": "move", "who": "goldfish", "path": [[106, 127], [102, 113], [94, 109], [86, 121], [80, 138]], "time": 1.3, "water": 134, "land": true },
        { "do": "fx", "kind": "splash", "at": [80, 134] }
      ] }
    ] },

    { "comment": "free! a leap for joy, and away" },
    { "together": [
      { "do": "say", "kind": "zzz", "for": 5.6 },
      { "do": "move", "who": "goldfish", "path": [[80, 138], [66, 137], [58, 127], [50, 137], [30, 138]], "time": 4, "water": 134 },
      { "then": [ { "do": "wait", "for": 2.4 }, { "do": "think", "who": "goldfish", "icon": "freedom", "for": 3 } ] }
    ] },

    { "comment": "a fin" },
    { "together": [
      { "do": "say", "kind": "zzz", "for": 3 },
      { "do": "move", "who": "shark", "path": [["L-30", 140.5], [-20, 140.5], [8, 140.5]], "water": 134, "time": 3 },
      { "then": [ { "do": "wait", "for": 1.6 }, { "do": "tweak", "what": "goldfish", "mood": "scared" }, { "do": "think", "who": "goldfish", "icon": "shark", "for": 1.4 } ] }
    ] },
    { "comment": "round and round, closer each time (the same trick it pulled on Wilson)" },
    { "together": [
      { "do": "say", "kind": "zzz", "for": 4.5 },
      { "do": "circle", "who": "shark", "around": "goldfish", "r": 18, "rTo": 8, "time": 4.5, "depth": 3 },
      { "do": "move", "who": "goldfish", "path": [[30, 138], [32, 137.5], [29, 138.5], [31, 138]], "time": 4.5, "water": 134 },
      { "then": [ { "do": "wait", "for": 3.4 }, { "do": "tweak", "what": "shark", "bite": 1, "for": 0.6 } ] }
    ] },

    { "comment": "home, as fast as fins go, and in over the rim" },
    { "together": [
      { "do": "move", "who": "goldfish", "path": [[31, 138], [52, 137], [72, 136], [82, 126], [92, 110], [100, 112], [106, 126]], "time": 2.2, "water": 134, "land": true },
      { "do": "move", "who": "shark", "path": [{ "at": "shark" }, [44, 140.5], [70, 140.5], [80, 140.5]], "water": 134, "time": 2 },
      { "do": "tweak", "what": "shark", "bite": 0, "for": 2 }
    ] },
    { "do": "hide", "what": "goldfish" },
    { "do": "tweak", "what": "fishbowl", "empty": false, "pose": "spin", "mood": "scared", "fx": 106, "fy": 124 },
    { "do": "fx", "kind": "splash", "at": [106, 124] },
    { "do": "tweak", "what": "fishbowl", "slosh": 0.5 },
    { "together": [
      { "do": "tweak", "what": "fishbowl", "slosh": 0, "for": 1.4 },
      { "do": "tweak", "what": "shark", "bite": 1, "for": 0.25 },
      { "do": "fx", "kind": "splash", "at": [84, 134] }
    ] },
    { "do": "tweak", "what": "shark", "bite": 0, "for": 0.4 },
    { "together": [
      { "do": "move", "who": "shark", "path": [{ "at": "shark" }, [40, 141], ["L-30", 142]], "water": 134, "time": 3.2, "exit": true },
      { "then": [
        { "do": "tweak", "what": "fishbowl", "pose": "swim", "mood": "love" },
        { "do": "think", "who": "goldfish", "icon": "bowlheart", "for": 3 }
      ] }
    ] },

    { "comment": "and Wilson? Slept through the lot." },
    { "do": "anim", "anim": "wake", "for": 0.8 },
    { "do": "anim", "anim": "sitIdle", "for": 0.6 },
    { "do": "rise" },
    { "do": "walk", "to": "fishbowl", "offset": 10 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "bowlPeer", "for": 1.6 },
    { "do": "tweak", "what": "fishbowl", "pose": "stare", "side": 1, "mood": "love" },
    { "together": [ { "do": "anim", "anim": "bowlPeer", "for": 2.4 }, { "do": "say", "who": "goldfish", "icon": "blubheart", "for": 2.4 } ] },
    { "do": "anim", "anim": "idle", "for": 0.3 },
    { "together": [ { "do": "anim", "anim": "cheer", "for": 1.2 }, { "do": "think", "icon": "aquarium", "for": 3 } ] },
    { "do": "tweak", "what": "fishbowl", "pose": "swim" },
    { "do": "anim", "anim": "idle", "for": 1 }
  ]
});
