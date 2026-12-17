// Happy New Year: a ship passes close by in the night. Wilson fires his rescue flare, which
// bursts into sparks that spell "HAPPY NEW YEAR". The ship cheerfully answers with fireworks,
// spelling it back, and sails on. Wilson is left on his own, sad.
// Episode data: each object passed in is plain JSON.
castawayEpisode({
  "id": "happy-new-year",
  "title": "Happy New Year",
  "time": "night",
  "weight": 1.5,
  "script": [
    { "do": "rise" },
    { "do": "walk", "to": { "random": [155, 160] } },
    { "do": "face", "dir": "left" },
    { "do": "ship", "x": "L+6", "near": true, "speed": 8 },
    { "do": "anim", "anim": "stare", "for": 3 },
    { "comment": "a ship! close by!" },
    { "do": "anim", "anim": "startle", "for": 0.6 },
    { "do": "think", "icon": "boat", "for": 1.4 },
    { "do": "anim", "anim": "wave", "for": 1.6 },
    { "comment": "the rescue flare: out of nowhere, aimed at the sky, fired" },
    { "do": "fetch", "what": "flaregun" },
    { "do": "tweak", "what": "ship", "speed": 3, "for": 2 },
    { "do": "anim", "anim": "aim", "for": 1.1 },
    {
      "together": [
        { "do": "anim", "anim": "fire", "for": 0.6 },
        { "do": "flare", "text": "HAPPY NEW YEAR", "time": 1.6 }
      ]
    },
    { "do": "stow", "what": "flaregun" },
    { "do": "anim", "anim": "lookUp", "for": 3.4 },
    { "comment": "that is not what it was supposed to say" },
    { "do": "anim", "anim": "stare", "for": 1.4 },
    { "do": "anim", "anim": "dazed", "for": 1.2 },
    { "comment": "the ship thinks it is lovely and answers in kind" },
    { "do": "tweak", "what": "ship", "speed": 1.5, "for": 1 },
    {
      "together": [
        { "do": "fireworks", "from": "ship", "count": 9, "for": 5.5, "text": "HAPPY NEW YEAR!" },
        {
          "then": [
            { "do": "anim", "anim": "lookUp", "for": 2.5 },
            { "do": "anim", "anim": "startle", "for": 0.6 },
            { "do": "anim", "anim": "lookUp", "for": 2.4 }
          ]
        }
      ]
    },
    { "do": "anim", "anim": "lookUp", "for": 5 },
    { "comment": "and off it goes, leaving him on his own" },
    { "do": "tweak", "what": "ship", "speed": 9, "for": 2 },
    { "do": "anim", "anim": "stare", "for": 1.6 },
    { "do": "anim", "anim": "wave", "for": 1.6 },
    {
      "together": [
        { "do": "anim", "anim": "sad", "for": 3 },
        { "then": [ { "do": "wait", "for": 0.5 }, { "do": "say", "text": "...happy new year", "for": 2.4 } ] }
      ]
    },
    { "do": "anim", "anim": "sitDown", "for": 0.5 },
    { "do": "anim", "anim": "sadSit", "for": 3.5 }
  ]
});
