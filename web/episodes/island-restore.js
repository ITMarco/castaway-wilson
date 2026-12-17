// Episode data: the object passed in is plain JSON.
// After the rain left the island half its size, Wilson puts it right himself, which can't be done:
// he shovels the sea away, bails it out with a bucket, or (at night) digs up sand and throws it
// back onto the beach. Any of these (or the sun, in "After the Rain") brings the island back.
castawayEpisode({
  "id": "shovel-the-sea",
  "title": "Shovelling the Sea",
  "weight": 3,
  "rest": 0,
  "urgent": true,
  "requires": { "island_damage": ">0" },
  "scene": { "props": { "forest": { "x": 205 } } },
  "script": [
    { "do": "rise" },
    { "do": "walk", "to": 96 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "stare", "for": 1.6 },
    { "do": "anim", "anim": "sigh", "for": 1.2 },
    { "do": "anim", "anim": "rubNose", "for": 1.4 },
    { "comment": "a shovel turns up from nowhere, and he starts throwing the sea back where it belongs" },
    { "do": "fetch", "what": "shovel" },
    { "do": "scoop", "with": "shovel", "what": "water", "to": 25, "for": 7 },
    { "do": "anim", "anim": "pant", "for": 1.4 },
    { "do": "scoop", "with": "shovel", "what": "water", "to": 0, "for": 7 },
    { "do": "stow", "what": "shovel" },
    { "do": "set", "values": { "island_damage": 0 } },
    { "do": "face", "dir": "camera" },
    { "do": "anim", "anim": "nod", "for": 1.2 },
    { "do": "anim", "anim": "cheer", "for": 1.8 },
    { "do": "face", "dir": "right" },
    { "do": "walk", "to": 157 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "sitDown", "for": 0.6 },
    { "do": "anim", "anim": "sleep", "for": 2 },
    { "do": "say", "kind": "zzz", "for": 3 }
  ]
});

castawayEpisode({
  "id": "bail-out",
  "title": "Bailing Out",
  "weight": 3,
  "rest": 0,
  "urgent": true,
  "requires": { "island_damage": ">0" },
  "scene": { "props": { "forest": { "x": 205 } } },
  "script": [
    { "do": "rise" },
    { "do": "walk", "to": 98 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "stare", "for": 1.4 },
    { "do": "anim", "anim": "shrug", "for": 1.2 },
    { "comment": "a bucket from nowhere: bucket by bucket, the sea goes back out" },
    { "do": "fetch", "what": "bucket" },
    { "do": "scoop", "with": "bucket", "what": "water", "to": 30, "for": 7.5 },
    { "do": "anim", "anim": "pant", "for": 1.6 },
    { "do": "anim", "anim": "rubNose", "for": 0.8 },
    { "do": "scoop", "with": "bucket", "what": "water", "to": 0, "for": 7.5 },
    { "do": "stow", "what": "bucket" },
    { "do": "set", "values": { "island_damage": 0 } },
    { "do": "anim", "anim": "triumph", "for": 0.1 },
    { "do": "anim", "anim": "cheer", "for": 1.6 },
    { "do": "anim", "anim": "jumpingJack", "for": 2 },
    { "do": "face", "dir": "right" },
    { "do": "walk", "to": 150 },
    { "do": "anim", "anim": "stretch", "for": 1.6 }
  ]
});

castawayEpisode({
  "id": "sand-by-moonlight",
  "title": "Sand by Moonlight",
  "weight": 3,
  "rest": 0,
  "urgent": true,
  "time": "night",
  "requires": { "island_damage": ">0" },
  "scene": { "props": { "forest": { "x": 140 } } },
  "script": [
    { "do": "rise" },
    { "do": "walk", "to": 185 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "stare", "for": 1.4 },
    { "do": "face", "dir": "right" },
    { "comment": "he digs behind the palm and throws it all over his shoulder, past the palm, onto the new beach" },
    { "do": "fetch", "what": "shovel" },
    { "do": "scoop", "with": "shovel", "what": "sand", "to": 0, "for": 14 },
    { "do": "stow", "what": "shovel" },
    { "do": "set", "values": { "island_damage": 0 } },
    { "do": "anim", "anim": "pant", "for": 1.4 },
    { "comment": "the island is whole again, and he is standing in a very big hole" },
    { "do": "face", "dir": "camera" },
    { "do": "anim", "anim": "lookUp", "for": 1.2 },
    { "do": "anim", "anim": "shrug", "for": 1.2 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "sitDown", "for": 0.6 },
    { "do": "anim", "anim": "sleep", "for": 2 },
    { "do": "say", "kind": "zzz", "for": 3 }
  ]
});
