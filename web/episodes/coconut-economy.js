// Episode data: the object passed in is plain JSON.
castawayEpisode({
  "id": "coconut-economy",
  "title": "The Coconut Economy",
  "weight": 1,
  "scene": {
    "props": {
      "forest": {
        "x": 102
      },
      "anvil": {
        "x": 128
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
      "for": 4
    },
    {
      "do": "anim",
      "anim": "wake",
      "for": 0.8
    },
    {
      "do": "think",
      "icon": "coconut",
      "for": 2.4
    },
    {
      "do": "anim",
      "anim": "standUp",
      "for": 0.6
    },
    {
      "do": "face",
      "dir": "right"
    },
    {
      "do": "anim",
      "anim": "lookUp",
      "for": 1.2
    },
    {
      "together": [
        {
          "do": "anim",
          "anim": "shake",
          "for": 2
        },
        {
          "do": "shake",
          "who": "palm",
          "strength": 1,
          "for": 2
        }
      ]
    },
    {
      "do": "anim",
      "anim": "lookUp",
      "for": 1.4
    },
    {
      "together": [
        {
          "do": "anim",
          "anim": "kick",
          "for": 0.5
        },
        {
          "then": [
            {
              "do": "wait",
              "for": 0.15
            },
            {
              "do": "shake",
              "who": "palm",
              "strength": 0.4,
              "for": 0.35
            }
          ]
        }
      ]
    },
    {
      "together": [
        {
          "do": "anim",
          "anim": "hop",
          "for": 2.2
        },
        {
          "do": "say",
          "kind": "grawlix",
          "for": 2.2
        }
      ]
    },
    {
      "do": "anim",
      "anim": "idle",
      "for": 0.3
    },
    {
      "do": "walk",
      "to": 192
    },
    {
      "do": "anim",
      "anim": "sigh",
      "for": 1
    },
    {
      "do": "drop",
      "what": "coconut",
      "from": "palm.top",
      "onto": "wilson.head",
      "time": 1
    },
    {
      "do": "fx",
      "kind": "bonk",
      "at": "wilson.head"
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
      "anim": "dazed",
      "for": 2.2
    },
    {
      "do": "walk",
      "to": "coconut",
      "offset": 12
    },
    {
      "do": "anim",
      "anim": "pickUp",
      "for": 0.5
    },
    {
      "do": "pickup",
      "what": "coconut"
    },
    {
      "do": "anim",
      "anim": "cheer",
      "for": 1.6
    },
    {
      "do": "walk",
      "to": 144
    },
    {
      "do": "face",
      "dir": "left"
    },
    {
      "do": "anim",
      "anim": "pickUp",
      "for": 0.4
    },
    {
      "do": "put",
      "what": "coconut",
      "on": "anvil"
    },
    {
      "together": [
        {
          "then": [
            {
              "do": "anim",
              "anim": "windUp",
              "for": 2.3
            },
            {
              "do": "anim",
              "anim": "slam",
              "for": 0.3
            },
            {
              "do": "fx",
              "kind": "bonk",
              "at": "anvil"
            }
          ]
        },
        {
          "then": [
            {
              "do": "wait",
              "for": 0.7
            },
            {
              "do": "move",
              "who": "gull",
              "path": [
                [
                  "R+20",
                  30
                ],
                [
                  178,
                  78
                ],
                {
                  "at": "anvil",
                  "dy": -3
                },
                [
                  108,
                  92
                ],
                [
                  "L-30",
                  36
                ]
              ],
              "time": 3,
              "grabAt": 2,
              "grab": "coconut",
              "exit": true
            }
          ]
        }
      ]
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
      "anim": "lookUp",
      "for": 1
    },
    {
      "do": "face",
      "dir": "camera"
    },
    {
      "do": "anim",
      "anim": "stare",
      "for": 2.4
    },
    {
      "do": "anim",
      "anim": "shrug",
      "for": 1.4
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
      "do": "anim",
      "anim": "sleep"
    },
    {
      "do": "set",
      "values": {
        "mood": "grumpy"
      }
    },
    {
      "together": [
        {
          "do": "say",
          "kind": "zzz",
          "for": 5
        },
        {
          "then": [
            {
              "do": "wait",
              "for": 1.6
            },
            {
              "do": "drop",
              "what": "shell",
              "from": "sky",
              "onto": "wilson.head",
              "time": 0.9
            },
            {
              "do": "fx",
              "kind": "bonk",
              "at": "wilson.head"
            },
            {
              "do": "set",
              "values": {
                "bonks": {
                  "add": 1
                }
              }
            }
          ]
        }
      ]
    }
  ]
});
