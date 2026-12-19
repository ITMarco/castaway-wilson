// Everyday island life: short activities that play between the stories, picking up from wherever
// Wilson is. They chain loosely through the island's state.
// Episode data: each object passed in is plain JSON.
castawayEpisode({
  "id": "stroll",
  "title": "A Stroll",
  "kind": "everyday",
  "quiet": true,
  "weight": 2,
  "script": [
    {
      "do": "rise"
    },
    {
      "do": "walk",
      "to": {
        "random": [
          95,
          205
        ]
      }
    },
    {
      "do": "face",
      "dir": "left"
    },
    {
      "do": "anim",
      "anim": "stare",
      "for": [
        1.5,
        3
      ]
    },
    {
      "if": {
        "chance": 0.4
      },
      "then": [
        {
          "do": "anim",
          "anim": "stretch",
          "for": 1.6
        }
      ]
    },
    {
      "do": "walk",
      "to": {
        "random": [
          120,
          200
        ]
      }
    },
    {
      "do": "anim",
      "anim": "idle",
      "for": 0.5
    }
  ]
});
castawayEpisode({
  "id": "ship-ahoy",
  "title": "Ship Ahoy",
  "kind": "everyday",
  "quiet": true,
  "weight": 1,
  "time": "day",
  "script": [
    {
      "do": "rise"
    },
    { "do": "fetch", "what": "binoculars", "back": false },
    {
      "do": "walk",
      "to": {
        "random": [
          108,
          120
        ]
      }
    },
    {
      "do": "face",
      "dir": "left"
    },
    {
      "do": "ship",
      "x": "L-30",
      "near": true
    },
    {
      "comment": "scanning the horizon through binoculars (out of nowhere) until he spots it"
    },
    {
      "do": "anim",
      "anim": "binoculars",
      "for": 3.5
    },
    {
      "do": "anim",
      "anim": "startle",
      "for": 0.5
    },
    {
      "do": "anim",
      "anim": "wave",
      "for": [
        2,
        3
      ]
    },
    {
      "do": "anim",
      "anim": "jumpingJack",
      "for": 3.5
    },
    {
      "do": "anim",
      "anim": "wave",
      "for": 2.5
    },
    {
      "do": "anim",
      "anim": "jumpingJack",
      "for": 2
    },
    {
      "do": "anim",
      "anim": "stare",
      "for": 2.2
    },
    {
      "do": "anim",
      "anim": "sigh",
      "for": 1.4
    },
    {
      "if": {
        "chance": 0.5
      },
      "then": [
        {
          "together": [
            {
              "do": "anim",
              "anim": "hop",
              "for": 1.4
            },
            {
              "do": "say",
              "kind": "grawlix",
              "for": 1.4
            }
          ]
        }
      ]
    },
    {
      "do": "face",
      "dir": "right"
    },
    {
      "do": "walk",
      "to": {
        "random": [
          140,
          170
        ]
      }
    },
    { "do": "stow", "what": "binoculars" }
  ]
});
castawayEpisode({
  "id": "nap",
  "title": "Forty Winks",
  "kind": "everyday",
  "quiet": true,
  "weight": 1.5,
  "script": [
    {
      "do": "rise"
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
      "together": [
        {
          "do": "anim",
          "anim": "sleep"
        },
        {
          "do": "say",
          "kind": "zzz",
          "for": [
            6,
            10
          ]
        }
      ]
    },
    {
      "do": "anim",
      "anim": "wake",
      "for": 0.8
    },
    {
      "do": "anim",
      "anim": "sitIdle",
      "for": [
        1,
        2
      ]
    }
  ]
});
castawayEpisode({
  "id": "forest-chat",
  "title": "A Word with Forest",
  "kind": "everyday",
  "quiet": true,
  "weight": 1.5,
  "requires": {
    "mood": [
      "calm",
      "happy"
    ]
  },
  "script": [
    {
      "do": "rise"
    },
    {
      "do": "walk",
      "to": "forest",
      "offset": 9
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
      "for": 1.6
    },
    {
      "do": "anim",
      "anim": "nod",
      "for": 1.2
    },
    {
      "if": {
        "chance": 0.5
      },
      "then": [
        {
          "do": "think",
          "icon": "heart",
          "for": 2
        }
      ],
      "else": [
        {
          "do": "anim",
          "anim": "shrug",
          "for": 1.4
        }
      ]
    },
    {
      "do": "anim",
      "anim": "idle",
      "for": 0.4
    }
  ]
});
castawayEpisode({
  "id": "fishing",
  "title": "Gone Fishing",
  "kind": "everyday",
  "quiet": true,
  "weight": 2,
  "script": [
    {
      "do": "rise"
    },
    {
      "do": "walk",
      "to": {
        "random": [
          89,
          96
        ]
      }
    },
    {
      "do": "face",
      "dir": "left"
    },
    {
      "do": "anim",
      "anim": "cast",
      "for": 0.8
    },
    {
      "do": "rod",
      "cast": {
        "at": "wilson",
        "dx": -46,
        "dy": 15
      }
    },
    {
      "do": "anim",
      "anim": "fish",
      "for": [
        4,
        8
      ]
    },
    {
      "do": "rod",
      "bite": 1,
      "for": 0.3
    },
    {
      "do": "anim",
      "anim": "reel",
      "for": 2.6
    },
    {
      "if": {
        "chance": 0.45
      },
      "then": [
        {
          "do": "drop",
          "what": "fish",
          "from": "bob",
          "onto": "wilson.hand",
          "time": 0.7,
          "catch": true
        },
        {
          "do": "rod",
          "cast": null
        },
        {
          "do": "anim",
          "anim": "cheer",
          "for": 1.4
        },
        {
          "do": "set",
          "values": {
            "fish": {
              "add": 1
            }
          }
        }
      ],
      "else": [
        {
          "if": {
            "chance": 0.5
          },
          "then": [
            {
              "do": "drop",
              "what": "boot",
              "from": "bob",
              "onto": "wilson.hand",
              "time": 0.7,
              "catch": true
            },
            {
              "do": "rod",
              "cast": null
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
              "together": [
                {
                  "do": "anim",
                  "anim": "ouch",
                  "for": 1.2
                },
                {
                  "do": "say",
                  "kind": "grawlix",
                  "for": 1.2
                }
              ]
            },
            {
              "do": "face",
              "dir": "left"
            },
            {
              "together": [
                {
                  "do": "anim",
                  "anim": "windUp",
                  "for": 0.5
                },
                {
                  "then": [
                    {
                      "do": "wait",
                      "for": 0.35
                    },
                    {
                      "do": "drop",
                      "what": "boot",
                      "from": "wilson.hand",
                      "onto": {
                        "at": "wilson",
                        "dx": -45,
                        "dy": 14
                      },
                      "time": 1,
                      "exit": true
                    }
                  ]
                }
              ]
            },
            {
              "do": "fx",
              "kind": "splash",
              "at": {
                "at": "wilson",
                "dx": -45,
                "dy": 14
              }
            }
          ],
          "else": [
            {
              "do": "rod",
              "bite": 0,
              "for": 0.3
            },
            {
              "do": "anim",
              "anim": "fish",
              "for": 2
            },
            {
              "do": "rod",
              "cast": null
            },
            {
              "do": "anim",
              "anim": "shrug",
              "for": 1.4
            }
          ]
        }
      ]
    },
    {
      "do": "hide",
      "what": "rod"
    },
    {
      "do": "anim",
      "anim": "idle",
      "for": 0.4
    }
  ]
});
castawayEpisode({
  "id": "cookout",
  "title": "Catch of the Day",
  "kind": "everyday",
  "quiet": true,
  "weight": 2,
  "script": [
    {
      "do": "rise"
    },
    {
      "do": "walk",
      "to": {
        "random": [
          89,
          96
        ]
      }
    },
    {
      "do": "face",
      "dir": "left"
    },
    {
      "do": "anim",
      "anim": "cast",
      "for": 0.8
    },
    {
      "do": "rod",
      "cast": {
        "at": "wilson",
        "dx": -46,
        "dy": 15
      }
    },
    {
      "do": "anim",
      "anim": "fish",
      "for": [
        3,
        6
      ]
    },
    {
      "do": "rod",
      "bite": 1,
      "for": 0.3
    },
    {
      "do": "anim",
      "anim": "reel",
      "for": 2.6
    },
    {
      "do": "drop",
      "what": "fish",
      "from": "bob",
      "onto": "wilson.hand",
      "time": 0.7,
      "catch": true
    },
    {
      "do": "rod",
      "cast": null
    },
    {
      "do": "hide",
      "what": "rod"
    },
    {
      "do": "anim",
      "anim": "cheer",
      "for": 1.4
    },
    {
      "do": "walk",
      "to": {
        "random": [
          126,
          138
        ]
      }
    },
    {
      "do": "face",
      "dir": "right"
    },
    {
      "do": "show",
      "what": "fire",
      "at": {
        "at": "wilson",
        "dx": 17,
        "dy": 0
      }
    },
    {
      "do": "anim",
      "anim": "pickUp",
      "for": 0.5
    },
    {
      "do": "grow",
      "what": "fire",
      "to": 1,
      "for": 1.5
    },
    {
      "do": "anim",
      "anim": "sitDown",
      "for": 0.6
    },
    {
      "do": "show",
      "what": "fish",
      "at": {
        "at": "fire",
        "dy": -7
      }
    },
    {
      "do": "anim",
      "anim": "sitIdle",
      "for": [
        3,
        5
      ]
    },
    {
      "do": "pickup",
      "what": "fish"
    },
    {
      "do": "anim",
      "anim": "eat",
      "for": 4.8
    },
    {
      "do": "hide",
      "what": "fish"
    },
    {
      "do": "set",
      "values": {
        "hunger": "full"
      }
    },
    {
      "do": "anim",
      "anim": "sitIdle",
      "for": 1.5
    },
    {
      "do": "grow",
      "what": "fire",
      "to": 0,
      "for": 2
    }
  ]
});
castawayEpisode({
  "id": "reading",
  "title": "A Good Book",
  "kind": "everyday",
  "quiet": true,
  "weight": 1.5,
  "time": "day",
  "script": [
    {
      "do": "rise"
    },
    { "do": "fetch", "what": "book", "back": false },
    {
      "do": "walk",
      "to": {
        "random": [
          146,
          160
        ]
      }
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
      "anim": "read",
      "for": [
        5,
        9
      ]
    },
    {
      "if": {
        "chance": 0.4
      },
      "then": [
        {
          "together": [
            {
              "do": "anim",
              "anim": "read",
              "for": 2.2
            },
            {
              "do": "move",
              "who": "gull",
              "path": [
                [
                  "R+20",
                  40
                ],
                [
                  200,
                  90
                ],
                {
                  "at": "book",
                  "dy": -2
                },
                [
                  110,
                  70
                ],
                [
                  "L-20",
                  30
                ]
              ],
              "time": 3.2,
              "grab": "book",
              "grabAt": 2,
              "exit": true
            }
          ]
        },
        {
          "do": "anim",
          "anim": "wake",
          "for": 0.3
        },
        {
          "together": [
            {
              "do": "anim",
              "anim": "sitIdle",
              "for": 1.6
            },
            {
              "do": "say",
              "kind": "grawlix",
              "for": 1.6
            }
          ]
        }
      ],
      "else": [
        {
          "together": [
            {
              "do": "anim",
              "anim": "sleep"
            },
            {
              "do": "say",
              "kind": "zzz",
              "for": [
                3,
                5
              ]
            }
          ]
        },
        {
          "do": "anim",
          "anim": "wake",
          "for": 0.8
        }
      ]
    }
  ]
});
castawayEpisode({
  "id": "beach-dig",
  "title": "Treasure Hunting",
  "kind": "everyday",
  "quiet": true,
  "weight": 1,
  "script": [
    {
      "do": "rise"
    },
    {
      "do": "walk",
      "to": {
        "random": [
          110,
          200
        ]
      }
    },
    {
      "do": "dig",
      "with": "hands",
      "for": [
        2.5,
        4
      ]
    },
    {
      "do": "anim",
      "anim": "peek",
      "for": 1
    },
    {
      "if": {
        "chance": 0.35
      },
      "then": [
        {
          "do": "show",
          "what": "shell",
          "at": {
            "at": "hole",
            "dy": -1.5
          }
        },
        {
          "do": "anim",
          "anim": "cheer",
          "for": 1.2
        }
      ],
      "else": [
        {
          "do": "anim",
          "anim": "shrug",
          "for": 1.2
        }
      ]
    },
    {
      "do": "anim",
      "anim": "idle",
      "for": 0.4
    }
  ]
});
castawayEpisode({
  "id": "coconut-snack",
  "title": "A Snack",
  "kind": "everyday",
  "quiet": true,
  "weight": 1.5,
  "script": [
    {
      "do": "rise"
    },
    {
      "do": "walk",
      "to": "palm",
      "offset": -9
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
          "for": 1.6
        },
        {
          "do": "shake",
          "who": "palm",
          "strength": 0.8,
          "for": 1.6
        }
      ]
    },
    {
      "if": {
        "chance": 0.25
      },
      "then": [
        {
          "do": "drop",
          "what": "coconut",
          "from": "palm.top",
          "onto": "wilson.head",
          "time": 0.9
        },
        {
          "do": "fx",
          "kind": "bonk",
          "at": "wilson.head"
        },
        {
          "do": "anim",
          "anim": "dazed",
          "for": 2
        },
        {
          "do": "set",
          "values": {
            "bonks": {
              "add": 1
            },
            "mood": "grumpy"
          }
        }
      ],
      "else": [
        {
          "do": "drop",
          "what": "coconut",
          "from": "palm.top",
          "onto": {
            "at": "wilson",
            "dx": -6,
            "dy": -2
          },
          "time": 0.9
        },
        {
          "do": "wait",
          "for": 0.5
        },
        {
          "do": "pickup",
          "what": "coconut"
        },
        {
          "do": "anim",
          "anim": "cheer",
          "for": 1.2
        },
        {
          "do": "hide",
          "what": "coconut"
        },
        {
          "do": "anim",
          "anim": "nod",
          "for": 1
        },
        {
          "do": "set",
          "values": {
            "hunger": "normal"
          }
        }
      ]
    }
  ]
});
castawayEpisode({
  "id": "exercise",
  "title": "Keeping Fit",
  "kind": "everyday",
  "quiet": true,
  "weight": 1,
  "time": "day",
  "script": [
    {
      "do": "rise"
    },
    {
      "do": "run",
      "to": {
        "random": [
          100,
          118
        ]
      }
    },
    {
      "do": "run",
      "to": {
        "random": [
          190,
          208
        ]
      }
    },
    {
      "do": "run",
      "to": {
        "random": [
          110,
          130
        ]
      }
    },
    {
      "do": "anim",
      "anim": "stretch",
      "for": [
        1.6,
        2.2
      ]
    },
    {
      "do": "anim",
      "anim": "sigh",
      "for": 1.4
    },
    {
      "do": "set",
      "values": {
        "energy": "tired"
      }
    }
  ]
});
castawayEpisode({
  "id": "stargazing",
  "title": "Stargazing",
  "kind": "everyday",
  "quiet": true,
  "weight": 2,
  "time": "night",
  "script": [
    {
      "do": "rise"
    },
    {
      "do": "walk",
      "to": {
        "random": [
          100,
          130
        ]
      }
    },
    {
      "do": "face",
      "dir": "left"
    },
    {
      "do": "anim",
      "anim": "lookUp",
      "for": [
        3,
        5
      ]
    },
    {
      "if": {
        "chance": 0.5
      },
      "then": [
        {
          "do": "think",
          "icon": "heart",
          "for": 2.2
        }
      ]
    },
    {
      "do": "anim",
      "anim": "sitDown",
      "for": 0.6
    },
    {
      "do": "anim",
      "anim": "sitIdle",
      "for": [
        3,
        5
      ]
    }
  ]
});
