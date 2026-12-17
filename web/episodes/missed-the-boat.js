// Missed the Boat: the ship he has waited for all these years finally comes close, slows right
// down and sounds its horn. Wilson is busy. Napping under the palm, he mumbles "five more minutes"
// at it; fishing, he shushes it for scaring the fish. It gives up and sails on, and he never knows.
// Variants (testwilson.ps1 -Variant): nap, fish. Uses the nap and fish blocks.
// Episode data: each object passed in is plain JSON.
castawayEpisode({
  "id": "missed-the-boat",
  "title": "Missed the Boat",
  "time": "day",
  "weight": 1,
  "scene": { "hat": "hair" },
  "script": [
    { "do": "rise" },
    {
      "if": { "variant": "nap", "chance": 0.5 },
      "then": [
        { "comment": "a nap in the shade, the best time of the day" },
        { "do": "nap", "for": 3, "wake": false },
        { "comment": "the ship that never stops finally stops, and toots" },
        {
          "together": [
            {
              "then": [
                { "do": "say", "kind": "zzz", "for": 10.5 },
                { "do": "say", "text": "mmf... five more\nminutes...", "for": 2.6 },
                { "do": "say", "kind": "zzz", "for": 11 }
              ]
            },
            {
              "then": [
                { "comment": "it steams in from the left and stops right off the beach" },
                { "do": "ship", "x": "L-40", "near": true, "speed": 0 },
                { "do": "tweak", "what": "ship", "x": 78, "for": 7 },
                { "do": "say", "who": "ship", "text": "TOOT!", "for": 1.3 },
                { "do": "wait", "for": 0.8 },
                { "do": "say", "who": "ship", "text": "TOOT TOOOOT!", "for": 1.8 },
                { "do": "wait", "for": 3 },
                { "do": "say", "who": "ship", "text": "HELLO?", "for": 1.6 },
                { "do": "wait", "for": 1.6 },
                { "do": "say", "who": "ship", "text": "...", "for": 1.4 },
                { "do": "tweak", "what": "ship", "speed": 30, "for": 2.5 },
                { "do": "wait", "for": 6 }
              ]
            }
          ]
        },
        { "comment": "he wakes up refreshed, to an empty sea" },
        { "do": "anim", "anim": "wake", "for": 0.8 },
        { "do": "anim", "anim": "standUp", "for": 0.6 },
        { "do": "anim", "anim": "stretch", "for": 1.6 },
        { "do": "face", "dir": "left" },
        { "do": "fetch", "what": "binoculars" },
        { "do": "anim", "anim": "binoculars", "for": 3 },
        { "do": "stow", "what": "binoculars" },
        { "do": "anim", "anim": "stare", "for": 1 },
        { "do": "think", "icon": "boat", "for": 2.4 },
        { "comment": "what a lovely dream that was" },
        { "do": "expression", "is": "happy", "for": 2.6 },
        { "do": "anim", "anim": "nod", "for": 1.4 },
        { "do": "anim", "anim": "idle", "for": 1.2 }
      ],
      "else": [
        { "comment": "out fishing, eyes on the float, nothing else exists" },
        { "do": "fish", "at": 92, "for": 2.5, "catch": "none" },
        {
          "together": [
            { "do": "anim", "anim": "fish", "for": 24 },
            {
              "then": [
                { "comment": "it steams in from the left and stops right in front of him" },
                { "do": "ship", "x": "L-40", "near": true, "speed": 0 },
                { "do": "tweak", "what": "ship", "x": 50, "for": 6 },
                { "do": "say", "who": "ship", "text": "TOOT!", "for": 1.3 },
                { "do": "wait", "for": 0.6 },
                { "comment": "the horn scares the fish, and he is not having it" },
                { "do": "say", "text": "SHHH!", "for": 1.6 },
                { "do": "wait", "for": 1 },
                { "do": "say", "who": "ship", "text": "toot?", "for": 1.4 },
                { "do": "wait", "for": 0.8 },
                { "do": "say", "text": "Shh!!", "for": 1.4 },
                { "do": "wait", "for": 1 },
                { "do": "say", "who": "ship", "text": "...", "for": 1.4 },
                { "do": "tweak", "what": "ship", "speed": 30, "for": 2.5 },
                { "comment": "its wake bobs the float, which is far more exciting" },
                { "do": "wait", "for": 1.5 },
                { "do": "rod", "bite": 0.5, "for": 0.3 },
                { "do": "rod", "bite": 0, "for": 0.4 },
                { "do": "rod", "bite": 0.4, "for": 0.3 },
                { "do": "rod", "bite": 0, "for": 0.4 },
                { "do": "wait", "for": 3 }
              ]
            }
          ]
        },
        { "comment": "something drifts in on the ship's wake, and takes the hook" },
        { "do": "move", "who": "hat", "time": 5, "float": true,
          "path": [
            { "at": "wilson", "dx": -120, "dy": 1, "sea": true },
            { "at": "wilson", "dx": -80, "dy": 1, "sea": true },
            { "at": "wilson", "dx": -46, "dy": 1, "sea": true }
          ] },
        { "do": "rod", "bite": 1, "for": 0.3 },
        {
          "together": [
            { "do": "anim", "anim": "reel", "for": 2.6 },
            { "do": "move", "who": "hat", "time": 2.6, "float": true,
              "path": [
                { "at": "wilson", "dx": -46, "dy": 1, "sea": true },
                { "at": "wilson", "dx": -14, "dy": 1, "sea": true }
              ] }
          ]
        },
        { "do": "hide", "what": "hat" },
        { "do": "rod", "cast": null },
        { "do": "stow", "what": "rod" },
        { "do": "hide", "what": "rod" },
        { "do": "face", "dir": "camera" },
        { "do": "anim", "anim": "stare", "for": 1.4 },
        { "comment": "a captain's hat! well, he is the captain of this island" },
        { "do": "hat", "kind": "captain" },
        { "do": "fx", "kind": "sparkle", "at": "wilson.head" },
        { "do": "expression", "is": "happy", "for": 3 },
        { "do": "anim", "anim": "cheer", "for": 1.6 },
        { "do": "face", "dir": "left" },
        { "do": "anim", "anim": "stare", "for": 1.4 },
        { "do": "anim", "anim": "shrug", "for": 1.4 },
        { "do": "anim", "anim": "idle", "for": 1 }
      ]
    }
  ]
});
