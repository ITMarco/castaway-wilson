// Episode data: the object passed in is plain JSON.
// Marco's story: Wilson wishes for rain, and gets far too much of it.
castawayEpisode({
  "id": "the-drought",
  "title": "The Drought",
  "weight": 1.5,
  "rest": 6,
  "requires": {
    "island_damage": 0
  },
  "scene": {
    "props": {
      "forest": {
        "x": 198
      },
      "anvil": {
        "x": 214
      }
    }
  },
  "script": [
    {
      "do": "palm",
      "dry": 1
    },
    {
      "do": "place",
      "x": 138,
      "face": "right",
      "anim": "idle"
    },
    {
      "do": "anim",
      "anim": "sigh",
      "for": 1.4
    },
    {
      "do": "anim",
      "anim": "dazed",
      "for": 1.6
    },
    {
      "do": "walk",
      "to": 148
    },
    {
      "do": "face",
      "dir": "right"
    },
    {
      "do": "anim",
      "anim": "lookUp",
      "for": 1.4
    },
    {
      "do": "face",
      "dir": "camera"
    },
    {
      "do": "anim",
      "anim": "stare",
      "for": 1.8
    },
    {
      "do": "anim",
      "anim": "lookUp",
      "for": 1.0
    },
    {
      "together": [
        {
          "do": "anim",
          "anim": "lookUp",
          "for": 2.6
        },
        {
          "do": "think",
          "icon": "rain",
          "keep": true,
          "for": 2.6
        }
      ]
    },
    {
      "do": "cloud",
      "rain": 0.12
    },
    {
      "do": "anim",
      "anim": "stare",
      "for": 2.2
    },
    {
      "do": "anim",
      "anim": "peek",
      "for": 1.0
    },
    {
      "do": "anim",
      "anim": "startle",
      "for": 0.5
    },
    {
      "do": "anim",
      "anim": "stare",
      "for": 1.4
    },
    {
      "together": [
        {
          "do": "anim",
          "anim": "cheer",
          "for": 1.6
        },
        {
          "do": "cloud",
          "rain": 0.5,
          "for": 1.6
        }
      ]
    },
    {
      "together": [
        {
          "then": [
            {
              "do": "anim",
              "anim": "lookUp",
              "for": 1.2
            },
            {
              "do": "anim",
              "anim": "startle",
              "for": 0.6
            },
            {
              "do": "anim",
              "anim": "stare",
              "for": 1.4
            }
          ]
        },
        {
          "do": "cloud",
          "size": 1.5,
          "storm": 1,
          "rain": 8,
          "at": [
            146,
            70
          ],
          "for": 3
        },
        {
          "do": "weather",
          "dark": 0.55,
          "rain": 0.12,
          "for": 3
        }
      ]
    },
    {
      "together": [
        {
          "do": "weather",
          "rain": 0.25,
          "for": 1.2
        },
        {
          "do": "run",
          "to": "palm",
          "offset": -8,
          "anim": "panic",
          "speed": 46
        }
      ]
    },
    {
      "do": "face",
      "dir": "right"
    },
    {
      "together": [
        {
          "do": "anim",
          "anim": "shake",
          "for": 8
        },
        {
          "do": "shake",
          "who": "palm",
          "strength": 0.55,
          "for": 8
        },
        {
          "do": "flood",
          "to": 50,
          "for": 7
        },
        {
          "then": [
            {
              "do": "wait",
              "for": 5
            },
            {
              "do": "show",
              "what": "stick",
              "at": {
                "at": "palm",
                "dx": -20,
                "dy": -0.6
              }
            }
          ]
        }
      ]
    },
    {
      "do": "set",
      "values": {
        "island_damage": 50
      }
    },
    {
      "together": [
        {
          "do": "weather",
          "rain": 0,
          "dark": 0,
          "for": 2.5
        },
        {
          "do": "cloud",
          "size": 1,
          "storm": 0,
          "rain": 0,
          "at": "home",
          "for": 2.5
        },
        {
          "do": "palm",
          "dry": 0,
          "for": 3
        },
        {
          "do": "anim",
          "anim": "dazed",
          "for": 2.5
        }
      ]
    },
    {
      "do": "face",
      "dir": "left"
    },
    {
      "do": "anim",
      "anim": "stare",
      "for": 1.8
    },
    {
      "do": "face",
      "dir": "camera"
    },
    {
      "do": "anim",
      "anim": "sigh",
      "for": 1.4
    },
    {
      "do": "face",
      "dir": "right"
    },
    {
      "together": [
        {
          "do": "anim",
          "anim": "peek",
          "for": 2
        },
        {
          "then": [
            {
              "do": "show",
              "what": "sprout",
              "at": {
                "at": "palm",
                "dx": 14
              }
            },
            {
              "do": "grow",
              "what": "sprout",
              "to": 1,
              "for": 1.6
            },
            {
              "do": "fx",
              "kind": "sparkle",
              "at": "sprout"
            }
          ]
        }
      ]
    },
    {
      "do": "set",
      "values": {
        "sprout": true,
        "palm": "healthy"
      }
    },
    {
      "do": "anim",
      "anim": "idle",
      "for": 0.3
    },
    {
      "do": "face",
      "dir": "camera"
    },
    {
      "do": "anim",
      "anim": "cheer",
      "for": 1.2
    },
    {
      "do": "anim",
      "anim": "idle",
      "for": 0.6
    },
    {
      "do": "fx",
      "kind": "rain",
      "at": "cloud"
    },
    {
      "do": "anim",
      "anim": "stare",
      "for": 0.6
    },
    {
      "do": "anim",
      "anim": "startle",
      "for": 0.5
    },
    {
      "do": "anim",
      "anim": "ouch",
      "for": 1.2
    },
    {
      "do": "walk",
      "to": "stick",
      "offset": 6
    },
    {
      "do": "anim",
      "anim": "pickUp",
      "for": 0.5
    },
    {
      "do": "pickup",
      "what": "stick"
    },
    {
      "do": "face",
      "dir": "camera"
    },
    {
      "together": [
        {
          "do": "anim",
          "anim": "windUp",
          "for": 1.1
        },
        {
          "then": [
            {
              "do": "wait",
              "for": 0.7
            },
            {
              "do": "cloud",
              "pop": true
            }
          ]
        }
      ]
    },
    {
      "do": "anim",
      "anim": "stare",
      "for": 1.6
    },
    {
      "do": "anim",
      "anim": "nod",
      "for": 1.2
    },
    {
      "do": "put",
      "what": "stick",
      "on": "wilson"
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
      "do": "say",
      "kind": "zzz",
      "for": 3.5
    }
  ]
});
