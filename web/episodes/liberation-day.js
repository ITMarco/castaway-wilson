// Freedom Day (5 May, Liberation Day, daytime): the Dutch flag goes up (no orange pennant today),
// a moment of quiet, and then the festival: confetti and dancing. A party boat thumps past, music
// blaring. Wilson shouts that he needs rescuing. Nobody can hear a thing.
castawayEpisode({
  "id": "liberation-day",
  "title": "Freedom Day",
  "time": "day",
  "weight": 6,
  "rest": 2,
  "requires": { "holiday": "liberation" },
  "script": [
    { "do": "place", "x": 140, "face": "left", "anim": "idle" },
    { "do": "think", "text": "5 MAY", "for": 1.6 },
    { "do": "tweak", "what": "nlflag", "wimpel": false },
    { "do": "fetch", "what": "nlflag", "back": false },
    { "do": "walk", "to": 156 },
    { "do": "face", "dir": "right" },
    { "together": [
      { "do": "anim", "anim": "hoist", "for": 2 },
      { "do": "tweak", "what": "nlflag", "pole": 1, "for": 1.4 }
    ] },
    { "do": "tweak", "what": "nlflag", "state": "rest" },
    { "do": "fx", "kind": "dust", "at": "palm" },
    { "do": "walk", "to": 128 },
    { "do": "face", "dir": "right" },
    { "together": [
      { "do": "tweak", "what": "nlflag", "unfurl": 1, "for": 1.6 },
      { "do": "anim", "anim": "lookUp", "for": 2.4 }
    ] },
    { "do": "anim", "anim": "nod", "for": 1.4 },
    { "comment": "and then: party" },
    { "do": "face", "dir": "camera" },
    { "do": "say", "text": "FREEDOM!", "for": 1.4 },
    { "do": "show", "what": "confetti" },
    { "together": [
      { "do": "tweak", "what": "confetti", "on": 1, "for": 2 },
      { "do": "anim", "anim": "dance", "for": 4 },
      { "do": "expression", "is": "happy", "for": 4 }
    ] },
    { "comment": "a party boat, music thumping" },
    { "do": "ship", "x": "L-40", "near": true, "speed": 9 },
    { "together": [
      { "do": "anim", "anim": "dance", "for": 4 },
      { "then": [{ "do": "wait", "for": 1.5 }, { "do": "say", "who": "ship", "text": "BOOM TSS\nBOOM TSS", "for": 2.4 }] }
    ] },
    { "do": "face", "dir": "left" },
    { "together": [
      { "do": "anim", "anim": "wave", "for": 2 },
      { "do": "say", "text": "HEY! I NEED\nRESCUING!", "for": 2 }
    ] },
    { "do": "say", "who": "ship", "text": "WHAT?! CAN'T\nHEAR YOU!", "for": 2.2 },
    { "do": "say", "who": "ship", "text": "WOOOO!\nFREEDOM!", "for": 2 },
    { "do": "anim", "anim": "stare", "for": 2.4 },
    { "do": "face", "dir": "camera" },
    { "do": "anim", "anim": "shrug", "for": 1.2 },
    { "together": [
      { "do": "anim", "anim": "dance", "for": 3 },
      { "do": "tweak", "what": "confetti", "on": 0, "for": 3 }
    ] }
  ]
});
