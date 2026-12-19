// Weather and wildlife: stories and everyday activities with the island's animals and its weather
// (props, animals and anims in web/js/wildlife.js).
// Episode data: each object passed in is plain JSON.

// Honey Trap: a beehive in the palm. He pokes it with a stick, catches the honey in half a coconut
// and licks his fingers, until a bee wants its honey back and stings him on the behind. He can't sit
// for three stories after (state sore_seat). Endings: the bee flies off ("sting"), or the whole swarm
// comes out and chases him into the sea, where he ducks under until they give up ("swarm").
castawayEpisode({
  "id": "honey-trap",
  "title": "Honey Trap",
  "time": "day",
  "weight": 1.2,
  "script": [
    { "do": "place", "x": 200, "face": "left", "anim": "idle" },
    { "do": "show", "what": "hive" },
    { "do": "tweak", "what": "hive", "buzz": 1 },
    { "do": "show", "what": "stick", "at": [118, 132.4] },
    { "do": "show", "what": "shell", "at": [134, 132] },
    { "do": "wait", "for": 1.5 },
    { "comment": "buzzing up in the palm: what is that?" },
    { "do": "walk", "to": 176 },
    { "do": "anim", "anim": "lookUp", "for": 2 },
    { "do": "anim", "anim": "startle", "for": 0.5 },
    { "together": [
      { "do": "anim", "anim": "lookUp", "for": 2.8 },
      { "do": "think", "icon": "honey", "for": 2.8 },
      { "do": "expression", "is": "happy", "for": 2.8 }
    ] },
    { "comment": "a stick to reach it with" },
    { "do": "pickup", "what": "stick" },
    { "do": "walk", "to": "hive", "offset": 2 },
    { "do": "face", "dir": "right" },
    { "together": [
      { "do": "anim", "anim": "poke", "for": 2.6 },
      { "do": "tweak", "what": "hive", "jab": 1, "buzz": 2, "for": 0.4 }
    ] },
    { "do": "tweak", "what": "hive", "jab": 0, "drip": 1, "for": 0.3 },
    { "do": "anim", "anim": "lookUp", "for": 0.8 },
    { "do": "anim", "anim": "startle", "for": 0.5 },
    { "do": "put", "what": "stick", "on": "wilson" },
    { "comment": "quick, something to catch it in" },
    { "do": "pickup", "what": "shell" },
    { "do": "walk", "to": "hive", "offset": 4 },
    { "do": "face", "dir": "right" },
    { "do": "anim", "anim": "cradle", "for": 4.5 },
    { "do": "tweak", "what": "hive", "drip": 0, "buzz": 1.2, "for": 0.5 },
    { "do": "tweak", "what": "shell", "honey": 1, "for": 0.5 },
    { "do": "walk", "to": 140 },
    { "do": "face", "dir": "left" },
    { "together": [
      { "do": "anim", "anim": "lick", "for": 5 },
      { "then": [ { "do": "wait", "for": 0.8 }, { "do": "say", "text": "Mmmm!", "for": 1.6 } ] },
      { "comment": "a bee comes down for its honey, round behind him" },
      { "do": "move", "who": "bee", "path": [{ "at": "hive" }, { "at": "hive", "dx": 10, "dy": 6 }, { "at": "wilson", "dx": 18, "dy": -30 }, { "at": "wilson.seat", "dx": 10, "dy": -3 }, { "at": "wilson.seat", "dx": 5, "dy": 0 }], "time": 4.6 }
    ] },
    { "do": "tweak", "what": "bee", "sting": true },
    { "do": "move", "who": "bee", "path": [{ "at": "wilson.seat", "dx": 5 }, { "at": "wilson.seat", "dx": 1 }], "time": 0.3 },
    { "comment": "ZZZT" },
    { "do": "fx", "kind": "bonk", "at": "wilson.seat" },
    { "do": "set", "values": { "sore_seat": 3, "hive": true, "stings": { "add": 1 } } },
    { "do": "drop", "what": "shell", "from": "wilson.hand", "onto": [118, 132], "time": 0.8 },
    { "together": [
      { "do": "anim", "anim": "yowch", "for": 1 },
      { "do": "tweak", "what": "wilson", "swell": 1, "for": 0.4 },
      { "do": "say", "kind": "grawlix", "for": 1.6 },
      { "do": "move", "who": "bee", "path": [{ "at": "wilson.seat", "dx": 1 }, { "at": "wilson.seat", "dx": 8, "dy": -10 }, { "at": "wilson.seat", "dx": 14, "dy": -8 }], "time": 1 }
    ] },
    {
      "if": { "variant": "swarm", "chance": 0.5 },
      "then": [
        { "comment": "and it has told the others" },
        { "do": "tweak", "what": "hive", "buzz": 3 },
        { "do": "hide", "what": "bee" },
        { "do": "move", "who": "swarm", "path": [{ "at": "hive" }, { "at": "hive", "dx": -8, "dy": 10 }, { "at": "wilson.head", "dx": 10, "dy": -10 }], "time": 1.4 },
        { "do": "tweak", "what": "swarm", "chase": true },
        { "do": "face", "dir": "right" },
        { "together": [ { "do": "anim", "anim": "startle", "for": 0.7 }, { "do": "expression", "is": "surprised", "for": 1.5 } ] },
        { "do": "face", "dir": "left" },
        { "do": "run", "to": "shore", "offset": -18, "anim": "panic" },
        { "do": "anim", "anim": "swim", "for": 0.2 },
        { "do": "fx", "kind": "splash", "at": { "at": "wilson", "dy": 1, "sea": true } },
        { "do": "tweak", "what": "wilson", "under": 1, "for": 0.4 },
        { "comment": "they hang about over the spot where he went under" },
        { "do": "tweak", "what": "swarm", "chase": false },
        { "do": "wait", "for": 4 },
        { "do": "tweak", "what": "swarm", "giveup": true },
        { "do": "wait", "for": 3 },
        { "do": "hide", "what": "swarm" },
        { "do": "tweak", "what": "hive", "buzz": 0.6 },
        { "do": "tweak", "what": "wilson", "under": 0.3, "for": 0.8 },
        { "do": "wait", "for": 1 },
        { "do": "tweak", "what": "wilson", "under": 0, "for": 0.5 },
        { "do": "anim", "anim": "swim", "for": 0.5 },
        { "do": "say", "text": "Phew.", "for": 1.4 },
        { "do": "face", "dir": "right" },
        { "do": "walk", "to": 110, "anim": "swim", "speed": 4.6 },
        { "do": "walk", "to": 128 }
      ],
      "else": [
        { "do": "hide", "what": "bee" },
        { "do": "tweak", "what": "hive", "buzz": 0.6 },
        { "do": "anim", "anim": "rubSeat", "for": 2.5 }
      ]
    },
    { "comment": "he could do with a sit down" },
    { "do": "face", "dir": "left" },
    { "do": "expression", "is": "exhausted", "for": 1.5 },
    { "do": "anim", "anim": "sitDown", "for": 0.45 },
    { "together": [
      { "do": "fx", "kind": "bonk", "at": "wilson.seat" },
      { "do": "anim", "anim": "yowch", "for": 1 },
      { "do": "say", "text": "YOWCH!", "for": 1.4 }
    ] },
    { "do": "anim", "anim": "rubSeat", "for": 2 },
    { "together": [ { "do": "anim", "anim": "sigh", "for": 1.6 }, { "do": "expression", "is": "sad", "for": 3 } ] },
    { "do": "anim", "anim": "idle", "for": 1.5 }
  ]
});

// Butterfly: he sits a while and a butterfly comes by, dances round his head and lands on his nose.
// He goes cross-eyed looking at it, then either sneezes it off ("sneeze") or it moves on to the top
// of his head, where he can't see it at all ("head").
castawayEpisode({
  "id": "butterfly",
  "title": "Butterfly",
  "kind": "everyday",
  "time": "day",
  "weight": 1.5,
  "script": [
    { "do": "rise" },
    { "do": "walk", "to": { "random": [146, 158] } },
    { "do": "face", "dir": "right" },
    { "do": "anim", "anim": "sitDown", "for": 0.6 },
    { "do": "anim", "anim": "sitIdle", "for": [2, 4] },
    { "do": "tweak", "what": "butterfly", "col": 1 },
    { "if": { "chance": 0.5 }, "then": [ { "do": "tweak", "what": "butterfly", "col": 0 } ] },
    { "together": [
      { "do": "move", "who": "butterfly", "path": [["R+10", 98], [205, 112], [185, 96], { "at": "wilson.head", "dx": 14, "dy": -10 }, { "at": "wilson.head", "dx": -8, "dy": -4 }, { "at": "wilson.head", "dx": 6, "dy": -12 }, { "at": "wilson.nose", "dx": 4, "dy": -4 }, { "at": "wilson.nose", "dx": 1, "dy": -1.4 }], "time": 8 },
      { "then": [
        { "do": "anim", "anim": "sitIdle", "for": 2.5 },
        { "do": "anim", "anim": "startle", "for": 0.4 },
        { "do": "anim", "anim": "sitIdle", "for": 0.6 },
        { "do": "expression", "is": "happy", "for": 3 },
        { "do": "anim", "anim": "sitIdle", "for": 4.5 }
      ] }
    ] },
    { "do": "tweak", "what": "butterfly", "perch": "nose" },
    { "do": "anim", "anim": "crossEyed", "for": 3.5 },
    {
      "if": { "variant": "sneeze", "chance": 0.55 },
      "then": [
        { "do": "anim", "anim": "sneezeSit", "for": 1.2 },
        { "do": "say", "text": "Ah... ah...", "for": 1 },
        { "do": "tweak", "what": "butterfly", "perch": null },
        { "together": [
          { "do": "anim", "anim": "sneezeSit", "for": 1 },
          { "do": "say", "text": "ATCHOO!", "for": 1.2 },
          { "do": "move", "who": "butterfly", "path": [{ "at": "wilson.nose", "dx": 1, "dy": -1.4 }, { "at": "wilson.nose", "dx": 10, "dy": -6 }, { "at": "wilson.nose", "dx": 18, "dy": -2 }], "time": 0.6 }
        ] },
        { "do": "move", "who": "butterfly", "path": [{ "at": "wilson.nose", "dx": 18, "dy": -2 }, { "at": "wilson.nose", "dx": 26, "dy": -12 }, ["R+20", 80]], "time": 6, "exit": true },
        { "do": "anim", "anim": "sitIdle", "for": 1 },
        { "do": "expression", "is": "sad", "for": 2.5 },
        { "do": "anim", "anim": "sitIdle", "for": 2.5 }
      ],
      "else": [
        { "do": "tweak", "what": "butterfly", "perch": null },
        { "do": "move", "who": "butterfly", "path": [{ "at": "wilson.nose", "dx": 1, "dy": -1.4 }, { "at": "wilson.head", "dx": 6, "dy": -10 }, { "at": "wilson.head", "dx": 0, "dy": -8 }], "time": 1.5 },
        { "do": "tweak", "what": "butterfly", "perch": "head" },
        { "comment": "where did it go?" },
        { "do": "face", "dir": "left" },
        { "do": "anim", "anim": "sitIdle", "for": 1.2 },
        { "do": "face", "dir": "right" },
        { "do": "anim", "anim": "sitIdle", "for": 1.2 },
        { "do": "think", "icon": "?", "for": 1.8 },
        { "do": "anim", "anim": "sitIdle", "for": 4 },
        { "do": "tweak", "what": "butterfly", "perch": null },
        { "do": "move", "who": "butterfly", "path": [{ "at": "wilson.head", "dx": 0, "dy": -8 }, { "at": "wilson.head", "dx": -12, "dy": -20 }, ["L-20", 70]], "time": 7, "exit": true }
      ]
    },
    { "do": "anim", "anim": "sitIdle", "for": 1.5 }
  ]
});

// Passing Shower: a rain cloud drifts over and stops right above him. He holds out a hand; then
// either drinks it in, head back ("drink"), or runs for it and the cloud follows him ("run").
// It moves on and leaves a rainbow over the sea.
castawayEpisode({
  "id": "passing-shower",
  "title": "Passing Shower",
  "kind": "everyday",
  "time": "day",
  "weight": 1.3,
  "script": [
    { "do": "rise" },
    { "do": "walk", "to": { "random": [125, 150] } },
    { "do": "face", "dir": "left" },
    { "do": "tweak", "what": "raincloud", "size": 1.6 },
    { "together": [
      { "do": "move", "who": "raincloud", "path": [["L-40", 48], ["L+60", 58], { "at": "wilson", "dx": 4, "dy": -54 }], "time": 12 },
      { "then": [ { "do": "anim", "anim": "stare", "for": 6 }, { "do": "anim", "anim": "idle", "for": 6 } ] }
    ] },
    { "do": "tweak", "what": "raincloud", "rain": 1, "for": 1 },
    { "do": "anim", "anim": "palmUp", "for": 1.6 },
    { "do": "anim", "anim": "lookUp", "for": 1.2 },
    {
      "if": { "variant": "drink", "chance": 0.5 },
      "then": [
        { "together": [ { "do": "anim", "anim": "drink", "for": 4 }, { "do": "expression", "is": "happy", "for": 4 } ] },
        { "do": "anim", "anim": "idle", "for": 1 }
      ],
      "else": [
        { "do": "expression", "is": "angry", "for": 1.2 },
        { "do": "face", "dir": "right" },
        { "together": [
          { "do": "run", "to": 196 },
          { "do": "move", "who": "raincloud", "path": [{ "at": "raincloud" }, [198, 78]], "time": 2.2 }
        ] },
        { "do": "anim", "anim": "lookUp", "for": 1.2 },
        { "do": "anim", "anim": "shrug", "for": 1.6 },
        { "do": "face", "dir": "left" },
        { "together": [
          { "do": "run", "to": 120 },
          { "do": "move", "who": "raincloud", "path": [{ "at": "raincloud" }, [122, 78]], "time": 2.6 }
        ] },
        { "do": "anim", "anim": "sigh", "for": 1.6 }
      ]
    },
    { "do": "tweak", "what": "raincloud", "rain": 0, "for": 1.5 },
    { "do": "show", "what": "rainbow", "at": ["L+70", 96] },
    { "together": [
      { "do": "move", "who": "raincloud", "path": [{ "at": "raincloud" }, ["R+20", 46], ["R+70", 40]], "time": 10, "exit": true },
      { "do": "tweak", "what": "rainbow", "show": 1, "for": 4 },
      { "then": [
        { "do": "face", "dir": "left" },
        { "do": "anim", "anim": "idle", "for": 2 },
        { "do": "anim", "anim": "startle", "for": 0.4 },
        { "together": [ { "do": "anim", "anim": "stare", "for": 4 }, { "do": "expression", "is": "happy", "for": 4 } ] }
      ] }
    ] },
    { "do": "tweak", "what": "rainbow", "show": 0, "for": 4 },
    { "do": "hide", "what": "rainbow" }
  ]
});

// Fireflies: at night a cloud of fireflies drifts round the palm. He watches, then catches one in
// his cupped hands, has a look at it glowing between his fingers, and lets it go.
castawayEpisode({
  "id": "fireflies",
  "title": "Fireflies",
  "kind": "everyday",
  "time": "night",
  "weight": 1.5,
  "script": [
    { "do": "rise" },
    { "do": "walk", "to": { "random": [190, 200] } },
    { "do": "face", "dir": "left" },
    { "do": "show", "what": "flies", "at": [150, 112] },
    { "do": "anim", "anim": "idle", "for": 2 },
    { "together": [ { "do": "anim", "anim": "stare", "for": 5 }, { "do": "expression", "is": "happy", "for": 5 } ] },
    { "do": "walk", "to": 160 },
    { "do": "anim", "anim": "catchFly", "for": 1.3 },
    { "do": "tweak", "what": "flies", "caught": 1, "for": 0.3 },
    { "do": "anim", "anim": "cupped", "for": 4 },
    { "do": "think", "icon": "firefly", "for": 2.5 },
    { "do": "anim", "anim": "cupped", "for": 1.5 },
    { "comment": "off you go" },
    { "together": [
      { "do": "anim", "anim": "wave", "for": 2 },
      { "do": "tweak", "what": "flies", "caught": 0, "for": 0.6 },
      { "do": "fx", "kind": "sparkle", "at": "wilson.hand" }
    ] },
    { "do": "anim", "anim": "stare", "for": 4 },
    { "do": "hide", "what": "flies" }
  ]
});

// Whale Watching: binoculars out of the briefcase, a long look at the empty sea, and then a whale
// surfaces, blows and waves its flukes as it dives.
castawayEpisode({
  "id": "whale-watching",
  "title": "Whale Watching",
  "kind": "everyday",
  "time": "day",
  "weight": 1,
  "script": [
    { "do": "rise" },
    { "do": "fetch", "what": "binoculars", "back": false },
    { "do": "walk", "to": { "random": [108, 118] } },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "binoculars", "for": [3, 5] },
    { "do": "tweak", "what": "whale", "play": "surface", "at": "L+110" },
    { "do": "anim", "anim": "binoculars", "for": 2 },
    { "do": "anim", "anim": "startle", "for": 0.5 },
    { "do": "anim", "anim": "binoculars", "for": 5 },
    { "together": [ { "do": "anim", "anim": "cheer", "for": 2.2 }, { "do": "expression", "is": "happy", "for": 3 } ] },
    { "do": "tweak", "what": "whale", "play": "surface", "at": "L+80" },
    { "do": "anim", "anim": "binoculars", "for": 7 },
    { "do": "stow", "what": "binoculars" }
  ]
});

// Turtle Night (part 1): a sea turtle comes ashore in the dark, digs a pit, lays her eggs, covers
// them and goes back to the sea. Wilson keeps his distance and waves her off. Sets turtle_nest.
castawayEpisode({
  "id": "turtle-night",
  "title": "Turtle Night",
  "time": "night",
  "saga": "turtle", "part": 1, "sagaTitle": "Turtle Beach",
  "weight": 1.2,
  "scene": { "props": { "anvil": { "x": 206 }, "forest": { "x": 194 } } },
  "script": [
    { "do": "place", "x": 185, "face": "left", "anim": "idle" },
    { "do": "wait", "for": 1.5 },
    { "do": "move", "who": "turtle", "path": [["L+10", 142], { "at": "shore", "dx": -34, "dy": 3, "sea": true }, { "at": "shore", "dx": -10, "dy": 1, "sea": true }], "water": 134, "land": true, "time": 9 },
    { "do": "tweak", "what": "turtle", "crawl": true },
    { "do": "move", "who": "turtle", "path": [{ "at": "shore", "dx": -10, "dy": 1, "sea": true }, { "at": "shore", "dx": 6, "dy": -0.5 }, { "at": "shore", "dx": 24, "dy": -1 }], "water": 134, "land": true, "time": 9 },
    { "do": "tweak", "what": "turtle", "crawl": false },
    { "do": "anim", "anim": "startle", "for": 0.5 },
    { "do": "think", "icon": "?", "for": 1.5 },
    { "do": "walk", "to": "turtle", "offset": 26, "anim": "sneak", "speed": 8 },
    { "do": "face", "at": "turtle" },
    { "comment": "dinner?" },
    { "together": [ { "do": "think", "icon": "soup", "for": 3 }, { "then": [ { "do": "wait", "for": 1 }, { "do": "anim", "anim": "lick", "for": 1.6 } ] } ] },
    { "comment": "the body pit: front flippers sweep, sand flies, she settles in" },
    { "together": [
      { "do": "tweak", "what": "turtle", "pose": "pit" },
      { "do": "tweak", "what": "turtle", "sink": 0.6, "for": 6 },
      { "do": "anim", "anim": "stare", "for": 6 }
    ] },
    { "comment": "the egg chamber: rear flippers take turns scooping it out" },
    { "do": "show", "what": "nest", "at": { "at": "turtle", "dx": -11.5, "dy": 1.5 } },
    { "together": [
      { "do": "tweak", "what": "turtle", "pose": "chamber" },
      { "do": "tweak", "what": "nest", "hole": 1, "for": 6 },
      { "then": [ { "do": "anim", "anim": "stare", "for": 3 }, { "do": "think", "icon": "?", "for": 1.6 }, { "do": "anim", "anim": "stare", "for": 1.4 } ] }
    ] },
    { "do": "tweak", "what": "turtle", "pose": "lay", "tear": true },
    { "together": [
      { "do": "tweak", "what": "nest", "eggs": 1, "for": 6 },
      { "then": [ { "do": "anim", "anim": "stare", "for": 1 }, { "do": "think", "icon": "turtle", "for": 2.6 }, { "do": "think", "icon": "nosoup", "for": 2.2 }, { "do": "expression", "is": "happy", "for": 2.5 } ] }
    ] },
    { "comment": "covering up: rear flippers sweep the sand back and pat it down, then a few flings to hide the spot" },
    { "do": "tweak", "what": "turtle", "tear": false, "pose": "cover" },
    { "do": "tweak", "what": "nest", "cover": 1, "for": 4 },
    { "do": "tweak", "what": "nest", "mound": 1, "for": 1.5 },
    { "do": "tweak", "what": "turtle", "pose": null },
    { "do": "tweak", "what": "turtle", "sink": 0, "for": 1.2 },
    { "do": "tweak", "what": "turtle", "crawl": true },
    { "together": [
      { "do": "move", "who": "turtle", "path": [{ "at": "turtle" }, { "at": "shore", "dx": 4, "dy": 0 }, { "at": "shore", "dx": -12, "dy": 2, "sea": true }], "water": 134, "land": true, "time": 9 },
      { "then": [ { "do": "wait", "for": 5 }, { "do": "anim", "anim": "wave", "for": 3 } ] }
    ] },
    { "do": "tweak", "what": "turtle", "crawl": false },
    { "do": "move", "who": "turtle", "path": [{ "at": "turtle" }, { "at": "shore", "dx": -30, "dy": 6, "sea": true }, ["L+20", 150]], "water": 134, "time": 7, "exit": true },
    { "do": "set", "values": { "turtle_nest": true } },
    { "do": "anim", "anim": "idle", "for": 1.5 }
  ]
});

// The Great Dash (part 2): the nest hatches. Wilson wakes to a stream of baby turtles running for
// the sea; a gull swoops in for a snack and he chases it off, then waves the last one out.
castawayEpisode({
  "id": "turtle-dash",
  "title": "The Great Dash",
  "time": "night",
  "saga": "turtle", "part": 2, "sagaTitle": "Turtle Beach",
  "requires": { "turtle_nest": true },
  "weight": 1.2,
  "scene": { "props": { "anvil": { "x": 206 }, "forest": { "x": 194 } } },
  "script": [
    { "do": "place", "x": 157, "face": "left", "anim": "sleep" },
    { "do": "show", "what": "nest", "at": [116, 134.5] },
    { "do": "tweak", "what": "nest", "mound": 1 },
    { "do": "say", "kind": "zzz", "for": 3 },
    { "do": "tweak", "what": "nest", "hatch": 1, "for": 1.5 },
    { "do": "fx", "kind": "dust", "at": "nest" },
    { "do": "show", "what": "hatchlings", "at": { "at": "nest" } },
    { "do": "tweak", "what": "nest", "mound": 0, "for": 1 },
    { "together": [
      { "do": "tweak", "what": "hatchlings", "go": 1, "for": 16 },
      { "then": [
        { "do": "anim", "anim": "wake", "for": 0.8 },
        { "do": "anim", "anim": "standUp", "for": 0.6 },
        { "do": "anim", "anim": "startle", "for": 0.5 },
        { "do": "expression", "is": "surprised", "for": 1.5 },
        { "comment": "a gull has seen them too" },
        { "together": [
          { "do": "move", "who": "gull", "path": [["R+20", 40], [180, 70], [124, 108], [108, 124]], "time": 3.5 },
          { "do": "run", "to": 128, "anim": "panic" }
        ] },
        { "together": [
          { "do": "anim", "anim": "shoo", "for": 2.4 },
          { "do": "say", "kind": "grawlix", "for": 1.6 },
          { "do": "move", "who": "gull", "path": [[108, 124], [116, 108], [150, 70], ["R+30", 30]], "time": 3, "exit": true }
        ] },
        { "do": "face", "dir": "left" },
        { "do": "anim", "anim": "stare", "for": 2.5 },
        { "do": "anim", "anim": "wave", "for": 3 }
      ] }
    ] },
    { "together": [ { "do": "anim", "anim": "cheer", "for": 2 }, { "do": "expression", "is": "happy", "for": 3 } ] },
    { "do": "set", "values": { "turtle_nest": false, "turtles": { "add": 6 } } },
    { "do": "hide", "what": "hatchlings" },
    { "do": "hide", "what": "nest" },
    { "do": "anim", "anim": "idle", "for": 1.5 }
  ]
});

// Dolphin Volley (Marco's idea): a pod of dolphins leaps past, so Wilson throws Forest out to
// them. A dolphin comes up under the ball and noses it straight back, twice. The second time it is
// either a clean catch ("catch") or a header right onto his head ("bonk"). Forest stories need
// forest_met, which this one gets by mentioning "forest".
castawayEpisode({
  "id": "dolphin-volley",
  "title": "Dolphin Volley",
  "kind": "everyday",
  "time": "day",
  "weight": 1.2,
  "script": [
    { "do": "rise" },
    { "do": "walk", "to": "forest", "offset": 7 },
    { "do": "pickup", "what": "forest" },
    { "do": "walk", "to": "shore", "offset": 12 },
    { "do": "face", "dir": "left" },
    { "do": "tweak", "what": "pod", "play": "come" },
    { "do": "anim", "anim": "idle", "for": 3 },
    { "do": "anim", "anim": "startle", "for": 0.5 },
    { "together": [ { "do": "anim", "anim": "cheer", "for": 2 }, { "do": "expression", "is": "happy", "for": 2.5 } ] },
    { "comment": "catch, Flipper!" },
    { "do": "anim", "anim": "windUp", "for": 0.5 },
    { "do": "drop", "what": "forest", "from": "wilson.hand", "onto": { "at": "shore", "dx": -34, "dy": 3, "sea": true }, "time": 1.3 },
    { "do": "move", "who": "forest", "path": [{ "at": "forest" }, { "at": "forest" }], "time": 0.05, "float": true },
    { "do": "anim", "anim": "stare", "for": 0.8 },
    { "together": [
      { "do": "move", "who": "dolphin", "path": [{ "at": "forest", "dx": -9, "dy": 7, "sea": true }, { "at": "forest", "dx": -1, "dy": 1.5, "sea": true }, { "at": "forest", "dx": 5, "dy": -9, "sea": true }], "water": 136.5, "time": 0.9 },
      { "then": [ { "do": "wait", "for": 0.5 }, { "do": "drop", "what": "forest", "from": "forest", "onto": "wilson.hand", "time": 1.4, "catch": true } ] }
    ] },
    { "do": "move", "who": "dolphin", "path": [{ "at": "dolphin" }, { "at": "dolphin", "dx": 8, "dy": 16, "sea": true }], "water": 136.5, "time": 0.7, "exit": true },
    { "together": [ { "do": "anim", "anim": "cheer", "for": 1.6 }, { "do": "say", "text": "Again!", "for": 1.4 } ] },
    { "do": "anim", "anim": "windUp", "for": 0.5 },
    { "do": "drop", "what": "forest", "from": "wilson.hand", "onto": { "at": "shore", "dx": -42, "dy": 4, "sea": true }, "time": 1.4 },
    { "do": "move", "who": "forest", "path": [{ "at": "forest" }, { "at": "forest" }], "time": 0.05, "float": true },
    { "do": "anim", "anim": "stare", "for": 1 },
    {
      "if": { "variant": "bonk", "chance": 0.4 },
      "then": [
        { "together": [
          { "do": "move", "who": "dolphin", "path": [{ "at": "forest", "dx": -9, "dy": 7, "sea": true }, { "at": "forest", "dx": -1, "dy": 1.5, "sea": true }, { "at": "forest", "dx": 6, "dy": -12, "sea": true }], "water": 137.5, "time": 0.9 },
          { "then": [ { "do": "wait", "for": 0.5 }, { "do": "drop", "what": "forest", "from": "forest", "onto": "wilson.head", "time": 1.1, "bounce": 18 } ] }
        ] },
        { "do": "fx", "kind": "bonk", "at": "wilson.head" },
        { "do": "set", "values": { "bonks": { "add": 1 } } },
        { "together": [
          { "do": "anim", "anim": "dazed", "for": 2.2 },
          { "do": "move", "who": "dolphin", "path": [{ "at": "dolphin" }, { "at": "dolphin", "dx": 8, "dy": 16, "sea": true }], "water": 137.5, "time": 0.7, "exit": true }
        ] },
        { "do": "anim", "anim": "rubNose", "for": 1.2 }
      ],
      "else": [
        { "together": [
          { "do": "move", "who": "dolphin", "path": [{ "at": "forest", "dx": -9, "dy": 7, "sea": true }, { "at": "forest", "dx": -1, "dy": 1.5, "sea": true }, { "at": "forest", "dx": 5, "dy": -9, "sea": true }], "water": 137.5, "time": 0.9 },
          { "then": [ { "do": "wait", "for": 0.5 }, { "do": "drop", "what": "forest", "from": "forest", "onto": "wilson.hand", "time": 1.5, "catch": true } ] }
        ] },
        { "do": "move", "who": "dolphin", "path": [{ "at": "dolphin" }, { "at": "dolphin", "dx": 8, "dy": 16, "sea": true }], "water": 137.5, "time": 0.7, "exit": true },
        { "do": "anim", "anim": "cheer", "for": 1.4 }
      ]
    },
    { "comment": "and off they go" },
    { "together": [ { "do": "anim", "anim": "wave", "for": 3.5 }, { "do": "say", "who": "forest", "text": "Bye!", "for": 1.5 } ] },
    { "do": "anim", "anim": "stare", "for": 2.5 }
  ]
});

// Gone with the Wind: a gust takes his hat. Either it lands in the sea, drifts off, and the next
// wave hands it back soaked ("sea"), or it lands on the sand on top of a hermit crab, which walks
// off with it ("crab") until Wilson pounces. Bareheaded (hair or headband) he puts on his sun hat first.
castawayEpisode({
  "id": "gone-with-the-wind",
  "title": "Gone with the Wind",
  "time": "day",
  "weight": 1,
  "scene": { "props": { "anvil": { "x": 206 }, "forest": { "x": 194 } } },
  "script": [
    { "if": { "hat": ["hair", "headband"] }, "then": [ { "do": "hat", "kind": "sunhat" } ] },
    { "do": "rise" },
    { "do": "walk", "to": 134 },
    { "do": "face", "dir": "camera" },
    { "do": "anim", "anim": "stretch", "for": 2.2 },
    { "do": "weather", "wind": 0.4, "for": 1.5 },
    { "do": "anim", "anim": "idle", "for": 1 },
    { "comment": "here it comes" },
    { "do": "weather", "wind": 1, "for": 0.4 },
    { "do": "show", "what": "blownhat", "at": "wilson.head" },
    { "do": "hat", "kind": "hair" },
    {
      "if": { "variant": "crab", "chance": 0.45 },
      "then": [
        { "together": [
          { "do": "move", "who": "blownhat", "path": [{ "at": "wilson.head" }, { "at": "wilson", "dx": -6, "dy": -34 }, { "at": "wilson", "dx": -18, "dy": -16 }, [112, 133]], "time": 2.2 },
          { "then": [ { "do": "anim", "anim": "eek", "for": 1.2 }, { "do": "face", "dir": "left" }, { "do": "anim", "anim": "stare", "for": 1 } ] }
        ] },
        { "do": "weather", "wind": 0.2, "for": 1.5 },
        { "do": "move", "who": "hermit", "path": [[112, 133.4], [112, 133.4]], "time": 0.05 },
        { "do": "tweak", "what": "blownhat", "ride": "hermit" },
        { "do": "walk", "to": 118 },
        { "together": [
          { "do": "anim", "anim": "pickUp", "for": 0.8 },
          { "then": [ { "do": "wait", "for": 0.3 }, { "do": "move", "who": "hermit", "path": [[112, 133.4], [104, 134]], "time": 1.4 } ] }
        ] },
        { "do": "anim", "anim": "stare", "for": 1 },
        { "do": "face", "dir": "camera" },
        { "do": "think", "icon": "?", "for": 1.4 },
        { "do": "face", "dir": "left" },
        { "together": [
          { "do": "walk", "to": 110 },
          { "do": "move", "who": "hermit", "path": [[104, 134], [96, 134.5]], "time": 1.6 }
        ] },
        { "do": "anim", "anim": "stare", "for": 0.6 },
        { "together": [
          { "do": "run", "to": 102 },
          { "do": "move", "who": "hermit", "path": [[96, 134.5], [91, 135]], "time": 1 }
        ] },
        { "comment": "got you" },
        { "together": [
          { "do": "anim", "anim": "pounce", "for": 1 },
          { "then": [ { "do": "wait", "for": 0.5 }, { "do": "tweak", "what": "blownhat", "ride": null } ] }
        ] },
        { "do": "move", "who": "hermit", "path": [[91, 135], [86, 137], [80, 139]], "time": 1.4, "exit": true },
        { "do": "anim", "anim": "pickUp", "for": 0.6 },
        { "do": "tweak", "what": "wilson", "rehat": true },
        { "do": "anim", "anim": "hatOn", "for": 1 },
        { "do": "face", "dir": "camera" },
        { "together": [ { "do": "anim", "anim": "triumph", "for": 1.6 }, { "do": "say", "text": "Mine.", "for": 1.4 } ] }
      ],
      "else": [
        { "together": [
          { "do": "move", "who": "blownhat", "path": [{ "at": "wilson.head" }, { "at": "wilson", "dx": -10, "dy": -38 }, { "at": "wilson", "dx": -30, "dy": -26 }, { "at": "shore", "dx": -24, "dy": 5, "sea": true }], "time": 2.8, "float": true },
          { "then": [ { "do": "anim", "anim": "eek", "for": 1.2 }, { "do": "face", "dir": "left" } ] }
        ] },
        { "do": "fx", "kind": "splash", "at": "blownhat" },
        { "do": "run", "to": "shore", "offset": 4 },
        { "together": [ { "do": "anim", "anim": "panic", "for": 1.6 }, { "do": "say", "kind": "grawlix", "for": 1.4 } ] },
        { "do": "weather", "wind": 0, "for": 2 },
        { "together": [
          { "do": "move", "who": "blownhat", "path": [{ "at": "blownhat" }, { "at": "shore", "dx": -44, "dy": 7, "sea": true }], "time": 5, "float": true },
          { "then": [ { "do": "anim", "anim": "stare", "for": 2.5 }, { "do": "anim", "anim": "sigh", "for": 2.5 } ] }
        ] },
        { "do": "face", "dir": "camera" },
        { "do": "anim", "anim": "shrug", "for": 1.4 },
        { "do": "face", "dir": "right" },
        { "do": "walk", "to": "R+12" },
        { "comment": "the sea gives it back" },
        { "do": "move", "who": "blownhat", "path": [{ "at": "blownhat" }, { "at": "shore", "dx": -14, "dy": 5, "sea": true }, { "at": "shore", "dx": 3, "dy": 0 }], "time": 3.5 },
        { "do": "fx", "kind": "splash", "at": "blownhat" },
        { "do": "face", "dir": "left" },
        { "do": "anim", "anim": "startle", "for": 0.6 },
        { "do": "walk", "to": "blownhat", "offset": 5 },
        { "do": "anim", "anim": "pickUp", "for": 0.6 },
        { "do": "tweak", "what": "wilson", "rehat": true },
        { "do": "anim", "anim": "hatOn", "for": 1 },
        { "do": "face", "dir": "camera" },
        { "together": [ { "do": "anim", "anim": "shake", "for": 1.4 }, { "do": "fx", "kind": "splash", "at": "wilson.head", "small": true } ] },
        { "together": [ { "do": "anim", "anim": "stare", "for": 1.6 }, { "do": "say", "text": "Soggy.", "for": 1.4 } ] }
      ]
    }
  ]
});

// The Pelican Brief: he lands a fish, and a pelican swoops in and takes it out of his hand. It
// stands on the sand looking pleased with itself. Then it either gulps it down and flies off
// ("snatch", the island's fish count goes back down) or drops it on his head on the way out ("bonk").
castawayEpisode({
  "id": "pelican-brief",
  "title": "The Pelican Brief",
  "kind": "everyday",
  "time": "day",
  "weight": 0.8,
  "script": [
    { "do": "fish", "catch": "fish", "for": [3, 5] },
    { "do": "walk", "to": 148 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "idle", "for": 0.6 },
    { "comment": "incoming" },
    { "together": [
      { "do": "move", "who": "pelican", "path": [{ "at": "wilson", "dx": -90, "dy": -50 }, { "at": "wilson", "dx": -30, "dy": -20 }, { "at": "wilson.hand" }, { "at": "wilson", "dx": 14, "dy": -12 }, { "at": "wilson", "dx": 20, "dy": -4 }], "time": 2.6, "grab": "fish", "grabAt": 2 },
      { "then": [ { "do": "wait", "for": 1.3 }, { "do": "anim", "anim": "startle", "for": 0.7 } ] }
    ] },
    { "do": "tweak", "what": "pelican", "stand": true, "dir": -1 },
    { "do": "face", "dir": "right" },
    { "do": "anim", "anim": "stare", "for": 1.4 },
    { "together": [ { "do": "anim", "anim": "growl", "for": 1.8 }, { "do": "say", "kind": "grawlix", "for": 1.6 } ] },
    { "do": "anim", "anim": "stare", "for": 1 },
    {
      "if": { "variant": "bonk", "chance": 0.4 },
      "then": [
        { "do": "tweak", "what": "pelican", "stand": false },
        { "together": [
          { "do": "move", "who": "pelican", "path": [{ "at": "pelican" }, { "at": "wilson", "dx": 2, "dy": -26 }, { "at": "wilson", "dx": -40, "dy": -45 }, { "at": "wilson", "dx": -130, "dy": -70 }], "time": 3, "exit": true },
          { "then": [
            { "do": "wait", "for": 0.8 },
            { "do": "tweak", "what": "pelican", "full": false },
            { "do": "drop", "what": "fish", "from": { "at": "wilson", "dx": 2, "dy": -26 }, "onto": "wilson.head", "time": 0.6, "bounce": 12 }
          ] }
        ] },
        { "do": "fx", "kind": "bonk", "at": "wilson.head" },
        { "do": "set", "values": { "bonks": { "add": 1 } } },
        { "do": "anim", "anim": "dazed", "for": 2 },
        { "do": "pickup", "what": "fish" },
        { "do": "face", "dir": "camera" },
        { "together": [ { "do": "anim", "anim": "stare", "for": 1.8 }, { "do": "say", "text": "Thanks. I think.", "for": 1.8 } ] }
      ],
      "else": [
        { "comment": "gulp" },
        { "do": "tweak", "what": "pelican", "full": false },
        { "do": "anim", "anim": "stare", "for": 0.8 },
        { "do": "tweak", "what": "pelican", "stand": false },
        { "do": "move", "who": "pelican", "path": [{ "at": "pelican" }, { "at": "wilson", "dx": 40, "dy": -30 }, { "at": "wilson", "dx": 160, "dy": -60 }], "time": 2.6, "exit": true },
        { "do": "set", "values": { "fish": { "add": -1 } } },
        { "do": "face", "dir": "camera" },
        { "together": [ { "do": "anim", "anim": "sad", "for": 2.4 }, { "do": "say", "text": "That was MY fish.", "for": 2 } ] }
      ]
    }
  ]
});

// Shell Game: a hermit crab crawls out of a whelk shell that has got too tight and sits there
// shivering. Wilson offers it his half coconut. It moves in and struts off ("move"), or tries it on
// and goes back to the old whelk after all ("reject"). Either way he gets to listen to a shell.
castawayEpisode({
  "id": "shell-game",
  "title": "Shell Game",
  "kind": "everyday",
  "time": "day",
  "weight": 0.8,
  "script": [
    { "do": "show", "what": "shell", "at": [142, 133] },
    { "do": "rise" },
    { "do": "clear", "what": "forest", "from": [80, 124], "to": 157 },
    { "do": "walk", "to": 112 },
    { "do": "face", "dir": "left" },
    { "do": "move", "who": "hermit", "path": [[84, 138], [90, 136], [96, 134.8]], "time": 4 },
    { "do": "anim", "anim": "stare", "for": 1 },
    { "comment": "too tight" },
    { "do": "tweak", "what": "hermit", "shed": true },
    { "do": "move", "who": "hermit", "path": [[96, 134.8], [99, 134.6]], "time": 1.4 },
    { "do": "anim", "anim": "stare", "for": 1.2 },
    { "do": "face", "dir": "camera" },
    { "do": "think", "icon": "?", "for": 1.4 },
    { "together": [ { "do": "anim", "anim": "nod", "for": 1 }, { "do": "say", "text": "Hang on.", "for": 1.2 } ] },
    { "do": "pickup", "what": "shell" },
    { "do": "walk", "to": 113 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "pickUp", "for": 0.5 },
    { "do": "drop", "what": "shell", "from": "wilson.hand", "onto": [102.5, 134.2], "time": 0.5 },
    { "do": "anim", "anim": "stare", "for": 1.2 },
    { "do": "move", "who": "hermit", "path": [[99, 134.6], [102, 134.4]], "time": 1.2 },
    { "do": "tweak", "what": "hermit", "shell": "coconut" },
    { "do": "anim", "anim": "stare", "for": 1 },
    {
      "if": { "variant": "reject", "chance": 0.35 },
      "then": [
        { "do": "move", "who": "hermit", "path": [[102, 134.4], [98.5, 134.6]], "time": 1.2 },
        { "do": "tweak", "what": "hermit", "shell": "none" },
        { "do": "show", "what": "shell", "at": [101.5, 134.4] },
        { "do": "move", "who": "hermit", "path": [[98.5, 134.6], [96, 134.8]], "time": 1.4 },
        { "do": "tweak", "what": "hermit", "shed": false, "shell": "whelk" },
        { "do": "move", "who": "hermit", "path": [[96, 134.8], [90, 136.5], [84, 139.5]], "time": 4, "exit": true },
        { "do": "face", "dir": "camera" },
        { "together": [ { "do": "anim", "anim": "shrug", "for": 1.6 }, { "do": "say", "text": "Suit yourself.", "for": 1.6 } ] },
        { "do": "pickup", "what": "shell" },
        { "do": "anim", "anim": "pocket", "for": 1 },
        { "do": "hide", "what": "shell" }
      ],
      "else": [
        { "do": "move", "who": "hermit", "path": [[102, 134.4], [95, 136], [89, 138], [83, 140]], "time": 6, "exit": true },
        { "together": [ { "do": "anim", "anim": "cheer", "for": 1.6 }, { "do": "expression", "is": "happy", "for": 2.5 } ] },
        { "do": "walk", "to": 103 },
        { "do": "face", "dir": "left" },
        { "do": "anim", "anim": "pickUp", "for": 0.6 },
        { "do": "tweak", "what": "hermit", "shed": false },
        { "do": "face", "dir": "camera" },
        { "together": [ { "do": "anim", "anim": "phone", "for": 2.4 }, { "do": "think", "text": "...woooosh", "for": 2.2 } ] }
      ]
    }
  ]
});

// Full House: a flock of migrating swallows stops off in the palm. Wilson whistles at them, and four
// of them come down and settle on him: his head, both shoulders and his hand. He stands stock still.
// Then either he sneezes and they all scatter ("sneeze"), or he lifts the one on his hand up to
// his face for a good look, and they leave in their own time ("hand").
castawayEpisode({
  "id": "full-house",
  "title": "Full House",
  "kind": "everyday",
  "time": "day",
  "weight": 0.8,
  "script": [
    { "do": "rise" },
    { "do": "walk", "to": "palm", "offset": -12 },
    { "do": "face", "dir": "camera" },
    { "do": "anim", "anim": "stretch", "for": 1.6 },
    { "do": "tweak", "what": "migrants", "play": "come" },
    { "do": "anim", "anim": "idle", "for": 4 },
    { "do": "anim", "anim": "lookUp", "for": 2.4 },
    { "together": [ { "do": "anim", "anim": "happy", "for": 1.6 }, { "do": "say", "text": "♪ fweet fweet ♪", "for": 1.6 } ] },
    { "do": "tweak", "what": "migrants", "play": "wilson" },
    { "together": [ { "do": "anim", "anim": "palmUp", "for": 4.5 }, { "do": "expression", "is": "happy", "for": 4.5 } ] },
    { "comment": "don't. move." },
    { "together": [ { "do": "anim", "anim": "palmUp", "for": 2.5 }, { "do": "think", "icon": "!", "for": 2 } ] },
    {
      "if": { "variant": "sneeze", "chance": 0.5 },
      "then": [
        { "do": "anim", "anim": "palmUp", "for": 1 },
        { "together": [
          { "do": "anim", "anim": "sneeze", "for": 1.6 },
          { "then": [ { "do": "wait", "for": 0.9 }, { "do": "tweak", "what": "migrants", "play": "go" } ] }
        ] },
        { "do": "anim", "anim": "stare", "for": 1.4 },
        { "do": "anim", "anim": "sigh", "for": 2 }
      ],
      "else": [
        { "do": "anim", "anim": "palmUp", "for": 2 },
        { "together": [ { "do": "anim", "anim": "happy", "for": 1.4 }, { "do": "say", "text": "Hello, you.", "for": 1.4 } ] },
        { "do": "tweak", "what": "migrants", "play": "go" },
        { "do": "anim", "anim": "wave", "for": 3 },
        { "do": "anim", "anim": "stare", "for": 1.5 }
      ]
    }
  ]
});

// Turtle Taxi: a big sea turtle swims up to the beach and waits. Wilson wades out, climbs on and
// rides her round the bay, waving. Then she either dives with him still on board and he swims
// back, spluttering ("dive"), or she drops him back at the beach like a proper taxi ("home").
castawayEpisode({
  "id": "turtle-taxi",
  "title": "Turtle Taxi",
  "time": "day",
  "weight": 0.9,
  "scene": { "props": { "anvil": { "x": 206 } } },
  "script": [
    { "do": "rise" },
    { "do": "walk", "to": "shore", "offset": 10 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "stretch", "for": 2 },
    { "do": "show", "what": "seaturtle", "at": [-140, 136] },
    { "do": "move", "who": "seaturtle", "path": [[-140, 136], [-40, 135.5], [30, 135], [72, 135]], "time": 10, "float": true },
    { "do": "anim", "anim": "startle", "for": 0.6 },
    { "do": "think", "icon": "turtle", "for": 1.6 },
    { "together": [ { "do": "anim", "anim": "cheer", "for": 1.4 }, { "do": "expression", "is": "happy", "for": 2 } ] },
    { "do": "walk", "to": 76 },
    { "do": "board", "what": "seaturtle" },
    { "do": "anim", "anim": "sitIdle", "for": 1 },
    { "comment": "giddy-up" },
    { "together": [
      { "do": "move", "who": "seaturtle", "path": [[72, 135], [30, 135.3], [-30, 135.6], [-80, 136]], "time": 9, "float": true },
      { "then": [ { "do": "anim", "anim": "sitIdle", "for": 2.5 }, { "together": [ { "do": "anim", "anim": "sitIdle", "for": 2.5 }, { "do": "say", "text": "Yee-haw!", "for": 1.8 } ] }, { "do": "anim", "anim": "sitIdle", "for": 3 } ] }
    ] },
    { "do": "move", "who": "seaturtle", "path": [[-80, 136], [-96, 136.5], [-84, 137], [-50, 136.5]], "time": 4.5, "float": true },
    {
      "if": { "variant": "dive", "chance": 0.5 },
      "then": [
        { "do": "anim", "anim": "sitIdle", "for": 0.8 },
        { "do": "tweak", "what": "seaturtle", "sink": 1, "for": 1.4 },
        { "do": "fx", "kind": "splash", "at": "seaturtle" },
        { "do": "hide", "what": "seaturtle" },
        { "do": "board" },
        { "do": "anim", "anim": "swim", "for": 0.1 },
        { "together": [ { "do": "anim", "anim": "swim", "for": 1.6 }, { "do": "say", "kind": "grawlix", "for": 1.4 } ] },
        { "do": "walk", "to": 84, "anim": "swim", "speed": 4.6 },
        { "do": "walk", "to": 98 },
        { "do": "face", "dir": "camera" },
        { "do": "anim", "anim": "shake", "for": 1.4 },
        { "together": [ { "do": "anim", "anim": "stare", "for": 2 }, { "do": "say", "text": "One star.", "for": 1.8 } ] }
      ],
      "else": [
        { "do": "move", "who": "seaturtle", "path": [[-50, 136.5], [10, 135.5], [72, 135]], "time": 8, "float": true },
        { "do": "board" },
        { "do": "walk", "to": 96 },
        { "do": "face", "dir": "left" },
        { "together": [
          { "do": "anim", "anim": "wave", "for": 3 },
          { "do": "move", "who": "seaturtle", "path": [[72, 135], [30, 135.5], [-40, 136.5], [-110, 137]], "time": 7, "float": true }
        ] },
        { "do": "hide", "what": "seaturtle" },
        { "do": "face", "dir": "camera" },
        { "together": [ { "do": "anim", "anim": "happy", "for": 2 }, { "do": "say", "text": "Same time tomorrow?", "for": 2 } ] }
      ]
    }
  ]
});
