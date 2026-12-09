// The Wi-Fi Connection: a smartphone washes ashore, and it still works. No service, 1% battery.
// Wilson wades into the sea holding it up and finds Wi-Fi, types an SOS, and the phone starts
// installing 247 updates. Day turns into night and night into day. Updates done, he wades back
// to land, and the phone dies. He throws it in the sea; a dolphin catches it and watches videos.
// The zoom balloon beside the phone shows what is on its screen (see js/phone.js).
// Episode data: each object passed in is plain JSON.
castawayEpisode({
  "id": "wifi-connection",
  "title": "The Wi-Fi Connection",
  "time": "day",
  "weight": 1.5,
  "rest": 5,
  "scene": { "props": { "forest": { "x": 196 } } },
  "script": [
    { "do": "place", "x": 150, "face": "left" },
    { "comment": "something floats in" },
    {
      "together": [
        { "do": "anim", "anim": "stare", "for": 5.5 },
        {
          "then": [
            { "do": "move", "who": "phone", "float": true, "time": 4, "path": [
              { "at": "shore", "dx": -40, "dy": 1.2, "sea": true },
              { "at": "shore", "dx": -22, "dy": 1.2, "sea": true },
              { "at": "shore", "dx": -6, "dy": 1.2, "sea": true }
            ] },
            { "do": "move", "who": "phone", "time": 1.2, "path": [
              { "at": "shore", "dx": -6, "dy": 1.2, "sea": true },
              { "at": "shore", "dx": 5, "dy": -0.5 }
            ] }
          ]
        }
      ]
    },
    { "do": "anim", "anim": "startle", "for": 0.6 },
    { "do": "think", "icon": "?", "for": 1.2 },
    { "do": "walk", "to": "phone", "offset": 9 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "pickUp", "for": 0.5 },
    { "do": "pickup", "what": "phone" },
    { "comment": "it still works! no service, 1% battery" },
    { "do": "anim", "anim": "phone", "for": 0.4 },
    { "do": "tweak", "what": "phone", "screen": "boot", "zoom": 1, "for": 0.6 },
    { "do": "anim", "anim": "phone", "for": 1.6 },
    { "do": "tweak", "what": "phone", "screen": "nosignal", "for": 0 },
    { "do": "anim", "anim": "phone", "for": 2.8 },
    { "do": "anim", "anim": "startle", "for": 0.5 },
    { "comment": "looking for a signal: up high, here, there... out in the water" },
    { "do": "tweak", "what": "phone", "screen": "search", "for": 0 },
    { "do": "anim", "anim": "phoneUp", "for": 2.2 },
    { "do": "walk", "to": 178 },
    { "do": "anim", "anim": "phoneUp", "for": 2 },
    { "do": "walk", "to": "shore", "offset": 4 },
    { "do": "anim", "anim": "phoneUp", "for": 1.6 },
    { "do": "walk", "to": "shore", "offset": -8 },
    { "do": "anim", "anim": "phoneUp", "for": 1.4 },
    { "do": "tweak", "what": "phone", "screen": "wifi", "for": 0 },
    { "do": "anim", "anim": "phoneUp", "for": 1.4 },
    { "do": "say", "text": "Wi-Fi!", "for": 1.6 },
    { "comment": "SOS" },
    { "do": "tweak", "what": "phone", "screen": "sos", "progress": 0, "for": 0 },
    {
      "together": [
        { "do": "anim", "anim": "tap", "for": 2.6 },
        { "do": "tweak", "what": "phone", "progress": 1, "for": 2.4 }
      ]
    },
    { "do": "anim", "anim": "phone", "for": 1.8 },
    { "comment": "...and the updates start: 247 of them. Day turns into night, night into day." },
    { "do": "tweak", "what": "phone", "screen": "update", "progress": 0, "for": 0 },
    {
      "together": [
        { "do": "tweak", "what": "phone", "progress": 1, "for": 19 },
        {
          "then": [
            { "do": "anim", "anim": "phone", "for": 2.4 },
            { "do": "say", "text": "247?!", "for": 1.6 },
            { "do": "anim", "anim": "sigh", "for": 1.5 },
            { "do": "anim", "anim": "phone", "for": 1.5 },
            { "do": "fade", "to": 1 },
            { "do": "wait", "for": 1.4 },
            { "do": "clock", "time": "night" },
            { "do": "fade", "to": 0 },
            { "do": "anim", "anim": "phone", "for": 1.4 },
            { "do": "say", "kind": "zzz", "for": 3 },
            { "do": "fade", "to": 1 },
            { "do": "wait", "for": 1.4 },
            { "do": "clock", "time": "day" },
            { "do": "fade", "to": 0 },
            { "do": "anim", "anim": "phone", "for": 2 }
          ]
        }
      ]
    },
    { "do": "anim", "anim": "phone", "for": 1.2 },
    { "do": "anim", "anim": "cheer", "for": 1.6 },
    { "do": "tweak", "what": "phone", "screen": "restart", "for": 0 },
    { "comment": "back to dry land to call for help... and it dies" },
    { "do": "walk", "to": 150 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "phone", "for": 1 },
    { "do": "tweak", "what": "phone", "screen": "battery0", "for": 0 },
    { "do": "anim", "anim": "phone", "for": 2 },
    { "do": "tweak", "what": "phone", "screen": "dead", "for": 0 },
    { "do": "anim", "anim": "stare", "for": 1.2 },
    { "do": "anim", "anim": "shake", "for": 1.4 },
    { "do": "tweak", "what": "phone", "zoom": 0, "for": 0.4 },
    { "do": "say", "kind": "grawlix", "for": 1.4 },
    { "comment": "into the ocean with it, and a dolphin catches it" },
    {
      "together": [
        { "do": "anim", "anim": "cast", "for": 1.6 },
        {
          "then": [
            { "do": "wait", "for": 0.35 },
            { "do": "drop", "what": "phone", "from": "wilson.hand", "onto": { "at": "shore", "dx": -50, "dy": -4, "sea": true }, "time": 1.1, "exit": true }
          ]
        },
        {
          "then": [
            { "do": "wait", "for": 0.8 },
            { "do": "move", "who": "dolphin", "water": 146.5, "time": 1.4, "grab": "phone", "grabAt": 0.5, "path": [
              { "at": "shore", "dx": -66, "dy": 21, "sea": true },
              { "at": "shore", "dx": -50, "dy": -5, "sea": true },
              { "at": "shore", "dx": -38, "dy": 17, "sea": true }
            ] }
          ]
        }
      ]
    },
    { "do": "anim", "anim": "startle", "for": 0.6 },
    { "do": "move", "who": "dolphin", "water": 146.5, "time": 1.8, "grab": "phone", "path": [
      { "at": "shore", "dx": -38, "dy": 17, "sea": true },
      { "at": "shore", "dx": -32, "dy": 15, "sea": true },
      { "at": "shore", "dx": -28, "dy": 13.5, "sea": true }
    ] },
    { "comment": "the dolphin unlocks it and watches videos" },
    { "do": "tweak", "what": "phone", "screen": "video", "zoom": 1, "for": 0.6 },
    { "do": "anim", "anim": "stare", "for": 4 },
    { "do": "say", "text": "?!", "for": 1.4 },
    { "do": "anim", "anim": "sigh", "for": 1.8 },
    { "do": "tweak", "what": "phone", "zoom": 0, "for": 0.4 },
    { "do": "move", "who": "dolphin", "water": 146.5, "time": 2, "exit": true, "path": [
      { "at": "shore", "dx": -28, "dy": 13.5, "sea": true },
      { "at": "shore", "dx": -50, "dy": 16, "sea": true },
      { "at": "shore", "dx": -80, "dy": 22, "sea": true }
    ] },
    { "do": "hide", "what": "phone" },
    { "do": "tweak", "what": "phone", "screen": null, "for": 0 },
    { "do": "set", "values": { "dolphin_phone": true } },
    { "do": "anim", "anim": "shrug", "for": 1.4 }
  ]
});
