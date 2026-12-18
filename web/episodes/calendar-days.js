// Days that follow the real calendar (see holidays.js): on Christmas Day nothing else plays, and
// from three minutes to midnight on New Year's Eve nothing else does either. "calendar": true keeps
// the scheduler from picking them on any other day; the story picker can still play a rehearsal.
// Episode data: each object passed in is plain JSON.
castawayEpisode({
  "id": "christmas-day",
  "title": "Gone for Christmas",
  "calendar": true,
  "card": false,
  "script": [
    { "comment": "an easter egg: snow, the palm decorated, a sign, and no Wilson. Plays in stretches all day, so day and night still turn" },
    { "do": "christmasAway", "for": [150, 240] }
  ]
});
castawayEpisode({
  "id": "new-years-eve",
  "title": "New Year's Eve",
  "calendar": true,
  "fade": true,
  "script": [
    { "do": "clock", "time": "night" },
    { "do": "rise" },
    { "do": "walk", "to": "palm", "offset": -11 },
    { "do": "face", "dir": "left" },
    { "do": "anim", "anim": "sitDown", "for": 0.6 },
    { "comment": "the countdown to midnight by the real clock, then fireworks until a quarter past" },
    { "do": "newYear" }
  ]
});
