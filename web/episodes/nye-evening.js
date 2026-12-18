// Last Night of the Year (31 December, evening): a party hat on, a paper crown on Forest, two coconut
// cups. Wilson toasts the year that was: the crab, the gull, the ships that never stopped. A lonely
// "CHEERS, FOREST", a little speech, then he nods off. It ends well before the midnight countdown
// (new-years-eve, holidays.js), which wakes him up properly.
castawayEpisode({
  "id": "nye-evening",
  "title": "Last Night of the Year",
  "time": "night",
  "weight": 8,
  "rest": 2,
  "requires": { "holiday": "newyear", "month": 12, "forest_met": true },
  "scene": { "props": { "forest": { "x": 112 } } },
  "script": [
    { "do": "place", "x": 150, "face": "left", "anim": "idle" },
    { "do": "anim", "anim": "lookUp", "for": 1.2 },
    { "do": "think", "text": "31 DEC", "for": 1.8 },
    { "do": "expression", "is": "happy", "for": 2 },
    { "comment": "dressing up for it: a party hat for him, a paper crown for Forest" },
    { "do": "hat", "kind": "party" },
    { "do": "walk", "to": "forest", "offset": 12 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "pickUp", "for": 0.5 },
    { "do": "tweak", "what": "foresthat", "hat": "crown" },
    { "do": "show", "what": "foresthat" },
    { "do": "anim", "anim": "nod", "for": 0.8 },
    { "do": "say", "text": "YOUR\nMAJESTY.", "for": 1.6 },
    { "comment": "a cup of coconut milk" },
    { "do": "show", "what": "cococup", "at": { "at": "wilson", "dx": -4 } },
    { "do": "pickup", "what": "cococup" },
    { "do": "anim", "anim": "sitDown", "for": 0.6 },
    { "together": [
      { "do": "anim", "anim": "toastSit", "for": 2.4 },
      { "do": "say", "text": "CHEERS,\nFOREST!", "for": 1.8 }
    ] },
    { "do": "anim", "anim": "sitIdle", "for": 1.6 },
    { "do": "think", "icon": "crab", "for": 1.6 },
    { "do": "say", "text": "TO THE\nCRAB...", "for": 1.6 },
    { "do": "think", "icon": "boat", "for": 1.6 },
    { "do": "say", "text": "TO EVERY SHIP\nTHAT DIDN'T STOP...", "for": 2 },
    { "together": [
      { "do": "anim", "anim": "toastSit", "for": 2.4 },
      { "do": "say", "text": "AND TO YOU,\nPAL.", "for": 1.8 }
    ] },
    { "do": "anim", "anim": "sadSit", "for": 2 },
    { "do": "think", "text": "NEXT YEAR,\nRESCUE.", "for": 2 },
    { "do": "anim", "anim": "sitIdle", "for": 1 },
    { "do": "anim", "anim": "sleep", "for": 2 },
    { "do": "say", "kind": "zzz", "for": 2 },
    { "do": "put", "what": "cococup", "on": "wilson" }
  ]
});
