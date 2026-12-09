// Episode data: the object passed in is plain JSON.
// The Drought, continued: the sun comes out, the water steams away and the island is whole again.
castawayEpisode({
  "id": "the-sun-returns",
  "title": "After the Rain",
  "weight": 4,
  "rest": 0,
  "urgent": true,
  "time": "day",
  "requires": {
    "island_damage": ">0"
  },
  "scene": {
    "props": {
      "forest": {
        "x": 196
      },
      "anvil": {
        "x": 212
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
      "together": [
        {
          "do": "anim",
          "anim": "wake",
          "for": 1
        },
        {
          "do": "weather",
          "glare": 1,
          "for": 3
        }
      ]
    },
    {
      "do": "anim",
      "anim": "standUp",
      "for": 0.6
    },
    {
      "do": "face",
      "dir": "camera"
    },
    {
      "do": "anim",
      "anim": "lookUp",
      "for": 1.2
    },
    {
      "do": "anim",
      "anim": "dazed",
      "for": 2
    },
    {
      "do": "anim",
      "anim": "sigh",
      "for": 1.2
    },
    {
      "do": "face",
      "dir": "left"
    },
    {
      "together": [
        {
          "do": "flood",
          "to": 0,
          "for": 10,
          "steam": true
        },
        {
          "then": [
            {
              "do": "anim",
              "anim": "stare",
              "for": 1.6
            },
            {
              "do": "anim",
              "anim": "startle",
              "for": 0.5
            },
            {
              "do": "walk",
              "to": 130
            },
            {
              "do": "anim",
              "anim": "stare",
              "for": 1.4
            },
            {
              "do": "walk",
              "to": 112
            },
            {
              "do": "anim",
              "anim": "stare",
              "for": 1.2
            },
            {
              "do": "walk",
              "to": 96
            },
            {
              "do": "anim",
              "anim": "idle",
              "for": 1
            }
          ]
        }
      ]
    },
    {
      "do": "set",
      "values": {
        "island_damage": 0
      }
    },
    {
      "together": [
        {
          "do": "weather",
          "glare": 0,
          "for": 2.5
        },
        {
          "do": "anim",
          "anim": "cheer",
          "for": 1.8
        }
      ]
    },
    {
      "do": "anim",
      "anim": "jumpingJack",
      "for": 2.2
    },
    {
      "do": "face",
      "dir": "camera"
    },
    {
      "do": "anim",
      "anim": "nod",
      "for": 1.2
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
