// The Curse of Castaway Island: a fan-made nod to The Curse of Monkey Island. A cartoon pirate
// galleon sails along the horizon and heaves to off the beach. Wilson, who has clearly played a
// few adventure games in his office days, has a look through the binoculars and calls out to
// an old friend: "Guybrush, is that really you?" It is not. The sky goes dark, her lanterns burn
// green, her sails rot to rags, a ghostly laugh rolls across the water, and she sails off in a
// wind that is not there, melting away into the fog. Wilson decides his island is fine, really.
// Episode data: each object passed in is plain JSON. The galleon is drawn and rigged in js/galleon.js.
castawayEpisode({
  "id": "ghost-galleon",
  "title": "The Curse of Castaway Island",
  "weight": 1,
  "rest": 4,
  "scene": { "hat": "hair" },
  "script": [
    { "do": "rise" },
    { "comment": "the freighter keeps out of the way: this is a pirate's sea today" },
    { "do": "ship", "x": "R+80", "speed": 0 },
    { "do": "walk", "to": 112 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "stretch", "for": 1.4 },
    {
      "together": [
        {
          "then": [
            { "comment": "a galleon under full sail comes over the horizon and heaves to off the beach" },
            { "do": "galleon", "from": "L-75", "x": "sea", "for": 15 }
          ]
        },
        {
          "then": [
            { "do": "anim", "anim": "idle", "for": 4 },
            { "do": "anim", "anim": "startle", "for": 0.9 },
            { "do": "fetch", "what": "binoculars" },
            { "do": "anim", "anim": "binoculars", "for": 6 },
            { "do": "stow", "what": "binoculars" },
            { "do": "walk", "to": 112 },
            { "do": "face", "dir": "left" },
            { "do": "anim", "anim": "stare", "for": 1.2 }
          ]
        }
      ]
    },
    { "comment": "an old friend from his office lunch breaks, surely" },
    { "do": "expression", "is": "happy", "for": 0.1 },
    { "do": "anim", "anim": "wave", "for": 1.6 },
    { "do": "say", "text": "Guybrush,\nis that really you?", "for": 3.2 },
    { "do": "anim", "anim": "idle", "for": 1.4 },
    { "do": "say", "who": "galleon", "text": "...", "for": 1.6 },
    { "do": "expression", "is": null, "for": 0.1 },
    { "comment": "it is not Guybrush: the curse takes hold, the sky goes dark and everything glows green" },
    {
      "together": [
        { "do": "tweak", "what": "galleon", "ghost": 1, "for": 4 },
        {
          "then": [
            { "do": "wait", "for": 1.6 },
            { "do": "anim", "anim": "startle", "for": 1 },
            { "do": "expression", "is": "surprised", "for": 0.1 },
            { "do": "anim", "anim": "stare", "for": 1.4 }
          ]
        }
      ]
    },
    { "do": "say", "who": "galleon", "text": "HAR HAR HARRR!", "for": 2.6 },
    { "do": "anim", "anim": "shake", "for": 1.6 },
    { "comment": "she fills her rotten sails with a wind that is not there, and melts into the fog" },
    {
      "together": [
        { "do": "tweak", "what": "galleon", "speed": 5, "for": 3 },
        { "do": "anim", "anim": "stare", "for": 3 }
      ]
    },
    {
      "together": [
        { "do": "tweak", "what": "galleon", "fade": 1, "gloom": 0, "for": 6 },
        { "do": "anim", "anim": "stare", "for": 6.5 }
      ]
    },
    { "do": "hide", "what": "galleon" },
    { "comment": "a little island with one palm tree suddenly looks like a fine place to live" },
    { "do": "expression", "is": null, "for": 0.1 },
    { "do": "face", "dir": "camera" },
    { "do": "say", "text": "Glad this isn't\nMonkey Island I am on.", "for": 3.6 },
    { "do": "anim", "anim": "shrug", "for": 1.4 },
    { "do": "anim", "anim": "nod", "for": 1.2 },
    { "do": "anim", "anim": "idle", "for": 1 }
  ]
});
