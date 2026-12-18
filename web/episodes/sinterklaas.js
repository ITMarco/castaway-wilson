// Sinterklaas (seasonal, 20 November to 5 December, nights): Wilson puts his shoe by the palm with a
// carrot in it for the horse, and sings the shoe song to the stars. He falls asleep, and a red
// steamboat glides past on the horizon, singing. Morning: the carrot is gone, and in its place a
// chocolate letter W and a handful of pepernoten. Props: shoetreat (seasons.js) in the boot.
castawayEpisode({
  "id": "sinterklaas",
  "title": "The Shoe by the Palm",
  "time": "night",
  "weight": 4,
  "rest": 3,
  "requires": { "holiday": "sinterklaas" },
  "script": [
    { "do": "place", "x": 128, "face": "right", "anim": "idle" },
    { "do": "tweak", "what": "shoetreat", "stage": "carrot" },
    { "comment": "his one good shoe, by the palm, with a carrot for the horse" },
    { "do": "walk", "to": 150 },
    { "do": "face", "dir": "right" },
    { "do": "anim", "anim": "pickUp", "for": 0.7 },
    { "do": "show", "what": "boot", "at": [158, 133] },
    { "do": "show", "what": "shoetreat" },
    { "do": "fx", "kind": "dust", "at": "boot" },
    { "do": "face", "dir": "camera" },
    { "together": [
      { "do": "anim", "anim": "sway", "for": 5 },
      { "then": [
        { "do": "say", "text": "SINTERKLAAS\nKAPOENTJE...", "for": 2.4 },
        { "do": "say", "text": "...GOOI WAT IN\nMIJN SCHOENTJE!", "for": 2.4 }
      ] }
    ] },
    { "do": "anim", "anim": "nod", "for": 0.8 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "sitDown", "for": 0.6 },
    { "comment": "he falls asleep; a red steamboat sails past far out, singing" },
    { "together": [
      { "do": "anim", "anim": "sleep", "for": 16 },
      { "then": [
        { "do": "say", "kind": "zzz", "for": 2 },
        { "do": "ship", "which": 2, "x": "L-20", "speed": 9, "livery": "red" },
        { "do": "wait", "for": 4 },
        { "do": "say", "who": "ship2", "text": "ZIE GINDS KOMT\nDE STOOMBOOT...", "for": 3 },
        { "do": "say", "kind": "zzz", "for": 2 },
        { "do": "say", "who": "ship2", "text": "...UIT SPANJE\nWEER AAN!", "for": 3 },
        { "do": "say", "kind": "zzz", "for": 2 }
      ] }
    ] },
    { "do": "fade", "to": 1, "for": 1 },
    { "do": "clock", "time": "day" },
    { "do": "tweak", "what": "shoetreat", "stage": "letter" },
    { "do": "tweak", "what": "ship2", "hidden": true },
    { "do": "fade", "to": 0, "for": 1 },
    { "comment": "morning: the carrot is gone. Something else is in the shoe." },
    { "do": "anim", "anim": "wake", "for": 0.8 },
    { "do": "rise" },
    { "do": "anim", "anim": "stretch", "for": 1.4 },
    { "do": "face", "dir": "right" },
    { "do": "anim", "anim": "stare", "for": 1.2 },
    { "together": [
      { "do": "expression", "is": "surprised", "for": 1.2 },
      { "do": "anim", "anim": "startle", "for": 0.6 }
    ] },
    { "do": "walk", "to": 151 },
    { "do": "face", "dir": "right" },
    { "do": "anim", "anim": "pickUp", "for": 0.7 },
    { "do": "face", "dir": "camera" },
    { "together": [
      { "do": "anim", "anim": "cheer", "for": 1.4 },
      { "do": "expression", "is": "happy", "for": 2 },
      { "do": "say", "text": "A W!", "for": 2 }
    ] },
    { "do": "think", "text": "DANK U\nSINT!", "for": 2 },
    { "do": "face", "dir": "right" },
    { "do": "anim", "anim": "sitDown", "for": 0.6 },
    { "do": "anim", "anim": "happy", "for": 3 },
    { "do": "hide", "what": "shoetreat" },
    { "do": "fx", "kind": "dust", "at": "boot" },
    { "do": "hide", "what": "boot" }
  ]
});
