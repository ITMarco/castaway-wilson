// Episode data: the object passed in is plain JSON.
castawayEpisode({
  "id": "x-marks-the-spot",
  "title": "X Marks the Spot",
  "weight": 1,
  "scene": {
    "props": {
      "forest": {
        "x": 116
      },
      "anvil": {
        "x": 140
      }
    }
  },
  "script": [
    {
      "do": "place",
      "x": 191,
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
      "to": 133
    },
    {
      "do": "dig",
      "with": "hands",
      "for": 3.6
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
      "together": [
        {
          "then": [
            {
              "do": "run",
              "to": 190,
              "anim": "panic",
              "speed": 46
            },
            {
              "do": "run",
              "to": 112,
              "anim": "panic",
              "speed": 46
            },
            {
              "do": "run",
              "to": 158,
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
      "to": 128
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
      "to": 191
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
