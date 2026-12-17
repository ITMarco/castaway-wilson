// Episode data: the object passed in is plain JSON.
castawayEpisode({
  "id": "x-marks-the-spot",
  "title": "X Marks the Spot",
  "weight": 1,
  "scene": {
    "props": {
      "forest": {
        "x": 98
      },
      "anvil": {
        "x": 203
      }
    }
  },
  "script": [
    {
      "do": "place",
      "x": 157,
      "face": "left",
      "anim": "sleep"
    },
    {
      "do": "say",
      "kind": "zzz",
      "for": 2.5
    },
    {
      "do": "anim",
      "anim": "wake",
      "for": 0.6
    },
    {
      "do": "think",
      "icon": "x",
      "for": 2.2
    },
    {
      "do": "anim",
      "anim": "standUp",
      "for": 0.6
    },
    {
      "do": "anim",
      "anim": "cheer",
      "for": 0.9
    },
    {
      "do": "run",
      "to": 142
    },
    { "do": "fetch", "what": "shovel" },
    {
      "do": "dig",
      "with": "shovel",
      "for": 3.6
    },
    { "do": "stow", "what": "shovel" },
    {
      "if": {
        "pinches": ">0"
      },
      "then": [
        {
          "do": "face",
          "dir": "camera"
        },
        {
          "do": "anim",
          "anim": "stare",
          "for": 1.6
        },
        {
          "do": "face",
          "at": "hole"
        }
      ]
    },
    {
      "do": "anim",
      "anim": "peek",
      "for": 1.2
    },
    {
      "do": "move",
      "who": "crab",
      "path": [
        {
          "at": "hole",
          "dy": 3
        },
        {
          "at": "hole",
          "dy": -2
        }
      ],
      "time": 0.4
    },
    {
      "do": "anim",
      "anim": "startle",
      "for": 0.5
    },
    {
      "do": "move",
      "who": "crab",
      "path": [
        {
          "at": "hole",
          "dy": -2
        },
        {
          "at": "wilson.nose",
          "dy": -2
        },
        {
          "at": "wilson.nose"
        }
      ],
      "time": 0.35
    },
    {
      "do": "attach",
      "who": "crab",
      "to": "wilson.nose"
    },
    {
      "do": "set",
      "values": {
        "pinches": {
          "add": 1
        }
      }
    },
    {
      "together": [
        {
          "then": [
            {
              "do": "run",
              "to": 196,
              "anim": "panic",
              "speed": 46
            },
            {
              "do": "run",
              "to": 106,
              "anim": "panic",
              "speed": 46
            },
            {
              "do": "run",
              "to": 150,
              "anim": "panic",
              "speed": 46
            }
          ]
        },
        {
          "do": "say",
          "kind": "grawlix",
          "for": 4.2
        }
      ]
    },
    {
      "do": "detach",
      "who": "crab"
    },
    {
      "do": "anim",
      "anim": "rubNose",
      "for": 1
    },
    {
      "together": [
        {
          "do": "move",
          "who": "crab",
          "path": [
            {
              "at": "crab"
            },
            [
              120,
              134
            ],
            [
              "L-20",
              138
            ]
          ],
          "time": 3.2,
          "exit": true
        },
        {
          "then": [
            {
              "do": "face",
              "at": "crab"
            },
            {
              "do": "anim",
              "anim": "idle",
              "for": 1.2
            },
            {
              "do": "face",
              "dir": "camera"
            },
            {
              "do": "anim",
              "anim": "stare",
              "for": 2
            }
          ]
        }
      ]
    },
    {
      "do": "walk",
      "to": 118
    },
    {
      "do": "face",
      "at": "forest"
    },
    {
      "do": "say",
      "who": "forest",
      "kind": "speech",
      "text": "...",
      "for": 1.8
    },
    {
      "do": "anim",
      "anim": "nod",
      "for": 1.4
    },
    {
      "do": "face",
      "dir": "right"
    },
    {
      "do": "walk",
      "to": 157
    },
    {
      "do": "face",
      "dir": "left"
    },
    {
      "do": "anim",
      "anim": "sitDown",
      "for": 0.6
    },
    {
      "do": "set",
      "values": {
        "mood": "grumpy"
      }
    },
    {
      "do": "anim",
      "anim": "sleep"
    },
    {
      "do": "say",
      "kind": "zzz",
      "for": 4
    }
  ]
});
