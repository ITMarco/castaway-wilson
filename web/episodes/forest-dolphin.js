// Episode data: the object passed in is plain JSON.
// Forest saga: Wilson's best friend drifts out to sea, and a dolphin brings him home.
castawayEpisode({
  "id": "forest-dolphin",
  "title": "A Friend at Sea",
  "weight": 1.5,
  "rest": 6,
  "requires": {
    "played": "forest-kick"
  },
  "scene": {
    "props": {
      "forest": {
        "x": 124
      },
      "anvil": {
        "x": 208
      }
    }
  },
  "script": [
    {
      "do": "place",
      "x": 138,
      "face": "left",
      "anim": "wake"
    },
    {
      "together": [
        {
          "do": "anim",
          "anim": "wake",
          "for": 2.8
        },
        {
          "do": "think",
          "icon": "heart",
          "for": 2.8
        }
      ]
    },
    {
      "do": "say",
      "who": "forest",
      "kind": "speech",
      "text": "...",
      "for": 1.6
    },
    {
      "do": "anim",
      "anim": "nod",
      "for": 1.2
    },
    {
      "do": "anim",
      "anim": "sleep",
      "for": 0.2
    },
    {
      "together": [
        {
          "do": "say",
          "kind": "zzz",
          "for": 5.5
        },
        {
          "do": "move",
          "who": "crab",
          "path": [
            [
              "R+20",
              135
            ],
            [
              170,
              135
            ],
            {
              "at": "forest",
              "dx": 5,
              "dy": 1.5
            }
          ],
          "time": 5
        }
      ]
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
              104,
              136
            ],
            [
              94,
              137
            ]
          ],
          "time": 2.4
        },
        {
          "do": "move",
          "who": "forest",
          "path": [
            {
              "at": "forest"
            },
            [
              110,
              128
            ],
            [
              90,
              129
            ]
          ],
          "time": 2.4
        }
      ]
    },
    {
      "together": [
        {
          "do": "move",
          "who": "forest",
          "path": [
            {
              "at": "forest"
            },
            [
              72,
              145
            ],
            [
              52,
              147
            ],
            [
              "L+30",
              148
            ]
          ],
          "time": 5,
          "float": true
        },
        {
          "do": "move",
          "who": "crab",
          "path": [
            {
              "at": "crab"
            },
            [
              120,
              136
            ],
            [
              "R+20",
              135
            ]
          ],
          "time": 4,
          "exit": true
        },
        {
          "do": "say",
          "kind": "zzz",
          "for": 3
        }
      ]
    },
    {
      "do": "anim",
      "anim": "wake",
      "for": 0.8
    },
    {
      "do": "face",
      "at": "forest"
    },
    {
      "do": "anim",
      "anim": "wake",
      "for": 1.2
    },
    {
      "do": "anim",
      "anim": "standUp",
      "for": 0.6
    },
    {
      "do": "anim",
      "anim": "startle",
      "for": 0.5
    },
    {
      "do": "run",
      "to": 96,
      "anim": "panic",
      "speed": 46
    },
    {
      "do": "face",
      "dir": "left"
    },
    {
      "do": "anim",
      "anim": "stare",
      "for": 1.6
    },
    {
      "together": [
        {
          "do": "anim",
          "anim": "ouch",
          "for": 1.6
        },
        {
          "do": "say",
          "kind": "grawlix",
          "for": 1.6
        }
      ]
    },
    {
      "do": "anim",
      "anim": "sigh",
      "for": 1.8
    },
    {
      "do": "anim",
      "anim": "sitDown",
      "for": 0.6
    },
    {
      "together": [
        {
          "do": "anim",
          "anim": "wake",
          "for": 3
        },
        {
          "do": "think",
          "icon": "heart",
          "for": 2.4
        }
      ]
    },
    {
      "together": [
        {
          "do": "move",
          "who": "forest",
          "path": [
            {
              "at": "forest"
            },
            [
              "L+45",
              147
            ],
            [
              76,
              146
            ],
            [
              88,
              144
            ]
          ],
          "time": 5.5,
          "float": true
        },
        {
          "do": "move",
          "who": "dolphin",
          "path": [
            [
              "L+12",
              151
            ],
            [
              "L+32",
              150
            ],
            [
              "L+52",
              150
            ],
            [
              72,
              150
            ],
            [
              82,
              149
            ]
          ],
          "time": 5.5,
          "water": 146.5
        },
        {
          "then": [
            {
              "do": "wait",
              "for": 3.5
            },
            {
              "do": "anim",
              "anim": "startle",
              "for": 0.5
            },
            {
              "do": "anim",
              "anim": "wake",
              "for": 1.5
            }
          ]
        }
      ]
    },
    {
      "together": [
        {
          "do": "drop",
          "what": "forest",
          "from": "forest",
          "onto": {
            "at": "wilson",
            "dx": -10,
            "dy": -5
          },
          "time": 0.9,
          "bounce": -10
        },
        {
          "do": "move",
          "who": "dolphin",
          "path": [
            {
              "at": "dolphin"
            },
            [
              78,
              138
            ],
            [
              70,
              136
            ],
            [
              62,
              144
            ],
            [
              56,
              153
            ]
          ],
          "time": 1.4,
          "water": 146.5
        }
      ]
    },
    {
      "do": "anim",
      "anim": "standUp",
      "for": 0.6
    },
    {
      "do": "anim",
      "anim": "cheer",
      "for": 1.4
    },
    {
      "do": "walk",
      "to": "forest",
      "offset": 7
    },
    {
      "do": "face",
      "at": "forest"
    },
    {
      "do": "anim",
      "anim": "pickUp",
      "for": 0.5
    },
    {
      "do": "pickup",
      "what": "forest"
    },
    {
      "together": [
        {
          "do": "anim",
          "anim": "cheer",
          "for": 2.2
        },
        {
          "do": "move",
          "who": "dolphin",
          "path": [
            [
              "L+20",
              154
            ],
            [
              "L+34",
              130
            ],
            [
              "L+48",
              154
            ]
          ],
          "time": 1.4,
          "water": 146.5,
          "exit": true
        }
      ]
    },
    {
      "do": "set",
      "values": {
        "dolphin": true,
        "mood": "happy"
      }
    },
    {
      "do": "walk",
      "to": 130
    },
    {
      "do": "anim",
      "anim": "pickUp",
      "for": 0.5
    },
    {
      "do": "put",
      "what": "forest",
      "on": "wilson"
    },
    {
      "do": "walk",
      "to": 146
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
      "together": [
        {
          "do": "anim",
          "anim": "sleep"
        },
        {
          "do": "think",
          "icon": "heart",
          "for": 3
        }
      ]
    }
  ]
});
