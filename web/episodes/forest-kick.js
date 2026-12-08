// Episode data: the object passed in is plain JSON.
// Forest saga, part of Marco's idea: Wilson is still sore from getting hurt, takes it out on Forest, and a gull brings Forest back.
castawayEpisode({
  "id": "forest-kick",
  "title": "Blame It on Forest",
  "weight": 2,
  "rest": 5,
  "requires": {
    "mood": "grumpy"
  },
  "scene": {
    "props": {
      "forest": {
        "x": 128
      },
      "anvil": {
        "x": 208
      }
    }
  },
  "script": [
    {
      "do": "place",
      "x": 150,
      "face": "left",
      "anim": "idle"
    },
    { "do": "expression", "is": "angry" },
    {
      "together": [
        {
          "do": "anim",
          "anim": "rubNose",
          "for": 1.8
        },
        {
          "do": "say",
          "kind": "grawlix",
          "for": 1.8
        }
      ]
    },
    {
      "do": "anim",
      "anim": "sigh",
      "for": 1.2
    },
    {
      "do": "say",
      "who": "forest",
      "kind": "speech",
      "text": "...",
      "for": 1.6
    },
    {
      "do": "face",
      "at": "forest"
    },
    {
      "do": "anim",
      "anim": "stare",
      "for": 1.6
    },
    {
      "do": "face",
      "dir": "camera"
    },
    {
      "do": "anim",
      "anim": "stare",
      "for": 1.4
    },
    {
      "do": "face",
      "at": "forest"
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
      "together": [
        {
          "do": "anim",
          "anim": "kick",
          "for": 0.6
        },
        {
          "then": [
            {
              "do": "wait",
              "for": 0.16
            },
            {
              "do": "fx",
              "kind": "bonk",
              "at": "forest"
            },
            {
              "do": "drop",
              "what": "forest",
              "from": "forest",
              "onto": [
                "L-30",
                30
              ],
              "time": 1.4,
              "exit": true
            }
          ]
        }
      ]
    },
    {
      "do": "anim",
      "anim": "nod",
      "for": 1.4
    },
    {
      "do": "anim",
      "anim": "idle",
      "for": 0.8
    },
    {
      "do": "face",
      "dir": "left"
    },
    {
      "do": "anim",
      "anim": "stare",
      "for": 2
    },
    {
      "do": "anim",
      "anim": "sigh",
      "for": 1.8
    },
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
      "do": "walk",
      "to": 100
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
          "anim": "wake",
          "for": 3.4
        },
        {
          "do": "think",
          "icon": "heart",
          "for": 2.6
        }
      ]
    },
    {
      "together": [
        {
          "do": "anim",
          "anim": "wake",
          "for": 3
        },
        {
          "do": "move",
          "who": "gull",
          "path": [
            [
              "L-20",
              36
            ],
            [
              78,
              58
            ],
            {
              "at": "wilson.head",
              "dx": -2,
              "dy": -26
            }
          ],
          "time": 3,
          "grab": "forest",
          "grabAt": 0
        }
      ]
    },
    {
      "together": [
        {
          "do": "drop",
          "what": "forest",
          "from": "gull",
          "onto": "wilson.head",
          "time": 0.55,
          "bounce": -18
        },
        {
          "do": "move",
          "who": "gull",
          "path": [
            {
              "at": "gull"
            },
            [
              150,
              60
            ],
            [
              "R+20",
              30
            ]
          ],
          "time": 2.6,
          "exit": true
        },
        {
          "then": [
            {
              "do": "wait",
              "for": 0.55
            },
            {
              "do": "fx",
              "kind": "bonk",
              "at": "wilson.head"
            },
            {
              "do": "anim",
              "anim": "startle",
              "for": 0.5
            }
          ]
        }
      ]
    },
    {
      "do": "set",
      "values": {
        "bonks": {
          "add": 1
        }
      }
    },
    {
      "do": "anim",
      "anim": "standUp",
      "for": 0.6
    },
    {
      "do": "anim",
      "anim": "dazed",
      "for": 1.6
    },
    {
      "do": "face",
      "at": "forest"
    },
    {
      "do": "anim",
      "anim": "stare",
      "for": 1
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
      "do": "anim",
      "anim": "cheer",
      "for": 1.8
    },
    {
      "do": "set",
      "values": {
        "mood": "calm",
        "forest_kicked": {
          "add": 1
        }
      }
    },
    {
      "do": "walk",
      "to": 134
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
      "to": 150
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
      "for": 3
    }
  ]
});
