// Mermaid Sighting (Marco's idea): Wilson's binoculars find two lovely mermaids on a rock far out
// at sea. Then the sea god himself rises up in front of them, glaring down the lenses. A moment
// later he rises beside the island for real, plucks the binoculars off Wilson's face, and sinks
// away with them. Our own mermaids and our own sea god.
// Episode data: each object passed in is plain JSON.
castawayEpisode({
  "id": "mermaid-sighting",
  "title": "Mermaid Sighting",
  "time": "day",
  "weight": 1,
  "rest": 6,
  "scene": { "props": { "forest": { "x": 196 }, "anvil": { "x": 150 } } },
  "script": [
    { "do": "place", "x": 110, "face": "left" },
    { "do": "move", "who": "mermaids", "time": 0.01, "path": [["L+30", 100], ["L+30", 100]] },
    { "do": "tweak", "what": "mermaids", "visible": true, "for": 0 },
    { "do": "anim", "anim": "stare", "for": 1.6 },
    { "do": "think", "icon": "?", "for": 1.2 },
    { "comment": "a closer look" },
    { "do": "fetch", "what": "binoculars" },
    {
      "together": [
        { "do": "anim", "anim": "binoculars", "for": 10.4 },
        {
          "then": [
            { "do": "wait", "for": 0.8 },
            { "do": "tweak", "what": "mermaids", "view": 1, "for": 0.5 },
            { "do": "wait", "for": 1.6 },
            { "do": "think", "icon": "heart", "for": 1.8 },
            { "comment": "something rises in front of them" },
            { "do": "tweak", "what": "mermaids", "peek": 1, "for": 1.8 },
            { "do": "wait", "for": 1.8 },
            { "do": "tweak", "what": "mermaids", "dive": 1, "for": 1.2 },
            { "do": "tweak", "what": "mermaids", "view": 0, "for": 0.4 }
          ]
        }
      ]
    },
    { "do": "tweak", "what": "mermaids", "visible": false, "for": 0 },
    { "comment": "and here he is for real, right in front of the lenses" },
    { "do": "move", "who": "poseidon", "time": 0.01, "path": [{ "at": "shore", "dx": -16, "sea": true }, { "at": "shore", "dx": -16, "sea": true }] },
    { "do": "tweak", "what": "poseidon", "visible": true, "rise": 0, "dir": 1, "for": 0 },
    {
      "together": [
        { "do": "anim", "anim": "binoculars", "for": 6.4 },
        {
          "then": [
            { "do": "tweak", "what": "poseidon", "rise": 1, "for": 2.6 },
            { "do": "tweak", "what": "poseidon", "wag": 1, "for": 0.2 },
            { "do": "say", "who": "poseidon", "kind": "grawlix", "for": 1.8 },
            { "do": "tweak", "what": "poseidon", "wag": 0, "for": 0.2 },
            { "comment": "confiscated" },
            { "do": "tweak", "what": "poseidon", "reach": 1, "for": 1.2 },
            { "do": "stow", "what": "binoculars", "lost": true }
          ]
        }
      ]
    },
    {
      "together": [
        { "do": "tweak", "what": "poseidon", "reach": 0, "for": 0.9 },
        { "do": "anim", "anim": "peerEmpty", "for": 1.6 }
      ]
    },
    { "do": "anim", "anim": "startle", "for": 0.6 },
    { "do": "tweak", "what": "poseidon", "wag": 1, "for": 0.2 },
    { "do": "wait", "for": 1.2 },
    { "do": "tweak", "what": "poseidon", "wag": 0, "rise": 0, "for": 2.4 },
    { "do": "tweak", "what": "poseidon", "visible": false, "for": 0 },
    { "comment": "empty-handed" },
    { "do": "anim", "anim": "shrug", "for": 1.4 },
    { "do": "anim", "anim": "sad", "for": 2.2 }
  ]
});
