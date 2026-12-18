// Mermaid Connection: Wilson takes the goldfish down to the water's edge for some sea air, and a
// mermaid comes up to say hello. To the fish, not to him. The two of them chat away in bubbles and
// giggle, and Wilson, left out, sulks. Then he has an idea: a hollow reed from the grass at the foot
// of the palm, and he blows bubbles down it into the sea, to join in. Whatever he said, she is not
// amused: a slap of her tail soaks him and she is gone. The fish translates. With feeling.
// Needs the goldfish (state goldfish, from O Christmas Palm).
// Episode data: plain JSON.
castawayEpisode({
  "id": "mermaid-connection",
  "title": "Mermaid Connection",
  "time": "day",
  "weight": 2,
  "requires": { "goldfish": true },
  "scene": { "props": { "forest": { "x": 210 }, "anvil": { "x": 222 } } },
  "script": [
    { "do": "place", "x": 150, "face": "left", "anim": "sitIdle" },
    { "do": "show", "what": "fishbowl", "at": [128, 133] },
    { "do": "show", "what": "reed", "at": [165, 133] },
    { "do": "tweak", "what": "fishbowl", "pose": "swim", "mood": null },
    { "do": "wait", "for": 1 },

    { "comment": "a bit of sea air for the fish" },
    { "do": "rise" },
    { "do": "pickup", "what": "fishbowl" },
    { "do": "walk", "to": 117 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "pickUp", "for": 0.3 },
    { "do": "put", "what": "fishbowl", "on": "wilson.hand" },
    { "do": "move", "who": "fishbowl", "path": [{ "at": "fishbowl" }, [111, 133]], "time": 0.3 },
    { "do": "walk", "to": 102 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "sitDown", "for": 0.6 },
    { "do": "tweak", "what": "fishbowl", "pose": "stare", "side": -1, "mood": "happy" },
    { "do": "anim", "anim": "sitIdle", "for": 1.4 },

    { "comment": "someone comes up to say hello" },
    { "do": "fx", "kind": "splash", "at": [68, 134] },
    { "do": "tweak", "what": "mermaid", "visible": true, "which": "blonde", "dir": 1, "x": 68, "y": 134.5, "rise": 0, "wave": 0, "laugh": 0, "slap": 0 },
    { "together": [ { "do": "tweak", "what": "mermaid", "rise": 1, "for": 1.6 }, { "then": [ { "do": "wait", "for": 1 }, { "do": "anim", "anim": "startle", "for": 0.6 } ] } ] },
    { "do": "tweak", "what": "mermaid", "wave": 1, "for": 0.4 },
    { "together": [
      { "do": "anim", "anim": "happy", "for": 1.8 },
      { "do": "say", "text": "Hi!", "for": 1.6 }
    ] },
    { "do": "tweak", "what": "mermaid", "wave": 0, "for": 0.4 },
    { "comment": "...not to him" },
    { "do": "say", "who": "mermaid", "icon": "blub", "for": 2.2 },
    { "do": "say", "who": "goldfish", "icon": "blub", "for": 2 },
    { "together": [
      { "do": "say", "who": "mermaid", "icon": "blublaugh", "for": 2 },
      { "do": "tweak", "what": "mermaid", "laugh": 1, "for": 0.3 },
      { "then": [ { "do": "wait", "for": 0.4 }, { "do": "tweak", "what": "fishbowl", "mood": "laugh", "pose": "spin" } ] }
    ] },
    { "do": "tweak", "what": "mermaid", "laugh": 0, "for": 0.4 },
    { "do": "tweak", "what": "fishbowl", "mood": "happy", "pose": "stare" },
    { "together": [ { "do": "anim", "anim": "sitIdle", "for": 2 }, { "do": "say", "text": "...and me?", "for": 2 } ] },
    { "do": "say", "who": "goldfish", "icon": "blubheart", "for": 2 },
    { "do": "say", "who": "mermaid", "icon": "blubheart", "for": 2 },
    { "do": "anim", "anim": "sadSit", "for": 2.4 },

    { "comment": "he can talk bubble too" },
    { "do": "think", "icon": "!", "for": 1.2 },
    { "do": "rise" },
    { "do": "walk", "to": 150 },
    { "do": "pickup", "what": "reed" },
    { "do": "walk", "to": 96 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "bowlKneel", "for": 0.4 },
    { "do": "anim", "anim": "blowReed", "for": 3.2 },
    { "do": "anim", "anim": "idle", "for": 0.4 },
    { "do": "tweak", "what": "mermaid", "laugh": 0 },
    { "do": "anim", "anim": "stare", "for": 0.8 },
    { "do": "say", "who": "mermaid", "text": "!!", "for": 1 },

    { "comment": "whatever he said, it was the wrong thing" },
    { "do": "tweak", "what": "mermaid", "rise": 0, "for": 0.5 },
    { "together": [
      { "do": "tweak", "what": "mermaid", "slap": 1, "for": 0.9 },
      { "then": [ { "do": "wait", "for": 0.6 }, { "do": "fx", "kind": "splash", "at": [80, 134] }, { "do": "fx", "kind": "splash", "at": [86, 126] }, { "do": "tweak", "what": "wilson", "wetHead": 1 }, { "do": "anim", "anim": "eek", "for": 0.1 } ] }
    ] },
    { "do": "tweak", "what": "mermaid", "visible": false, "slap": 0 },
    { "do": "drop", "what": "reed", "from": "wilson.hand", "onto": [100, 133], "time": 0.5 },
    { "do": "anim", "anim": "sitDown", "for": 0.4 },
    { "do": "anim", "anim": "sprawl", "for": 1.4 },
    { "do": "tweak", "what": "fishbowl", "pose": "top", "side": 1, "mood": "smug" },
    { "together": [ { "do": "anim", "anim": "sitIdle", "for": 2.4 }, { "do": "say", "who": "goldfish", "kind": "grawlix", "for": 2.4 } ] },
    { "do": "tweak", "what": "fishbowl", "mood": "laugh" },
    { "together": [ { "do": "anim", "anim": "sadSit", "for": 2.4 }, { "do": "say", "who": "goldfish", "icon": "blublaugh", "for": 2.4 } ] },
    { "do": "tweak", "what": "fishbowl", "pose": "swim", "mood": null },
    { "do": "anim", "anim": "sitIdle", "for": 1 }
  ]
});
