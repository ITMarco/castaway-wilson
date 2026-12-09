# Write your own story

[Back to the README](README.md) · [The stories so far](README.md#the-stories) · [Story bible](docs/episodes.md) · [Action block reference](README.md#write-an-episode)

Wilson has been on this island a long time and he is running out of ways to get hurt. This guide is for anyone who wants to give him new ones: a story idea, a whole episode, some art, or a fix.

You do not need to know JavaScript. An episode is a JSON script of action blocks ("walk here", "think of a coconut", "a gull flies off with it"), and an AI assistant can write most of it for you with the prompt below.

## Ways to help

| You have | Do this |
| --- | --- |
| An idea, nothing more | Open an issue titled `Story idea: <name>`. Describe what happens in five or six beats and how it ends. That is enough. |
| An idea and an hour | Write the episode yourself with the steps below and open a pull request. |
| Art | Painted characters and props make the biggest difference. A PNG of a character on a transparent (or even checkerboard) background can be cut into parts the same way the mermaids were. See `docs/TODO.md`. |
| A bug | Open an issue with the episode id, the URL options or `testwilson.ps1` command you used, and what you saw. |

## The house rules for stories

These come from the [story bible](docs/episodes.md). Read section 2 there once; it is short and it is the whole sense of humour of the project.

1. **Wilson never speaks.** Faces, body language, thought clouds, grawlix (`#@!*`), pauses. A sign or a phone screen is fine when the joke needs it.
2. **Problem, idea, success, disaster, punchline.** Most stories follow it. Some should not, so the viewer never knows which kind is coming.
3. **Cartoon physics.** One meal makes him enormous, a swim makes him thin again, a thought cloud can rain for real.
4. **The delayed punchline.** Wilson looks at the thing. Looks at the viewer. Looks back. Waits. Then it happens.
5. **The island remembers.** A story may leave a mark (a damaged island, a grudge, a bonk count) that later stories react to.
6. **Wilson never escapes for good.** He can leave, he can even be rescued, but he always ends up back on the island.
7. **Original work only.** This screensaver is inspired by the 1990s desert-island screensavers, not a copy of one. Do not use characters, names, art, sounds or storylines from any existing screensaver or game. In particular, never dress Wilson in a white captain's hat with an all-white outfit.
8. **The quick change behind the palm** (`"do": "change"`) is a good gag. Keep it a treat: only when the story really calls for a costume.

## Add a story in eight steps

1. **Fork and branch.** Fork the repository, clone it, and make a branch such as `story/message-in-a-bottle`.
2. **Pick the kind.**
   - A **special** is a story with a title card. It sets up its own scene (`"scene"`), starts from a fixed spot (`"do": "place"`), and may run a minute or two.
   - An **everyday** activity (`"kind": "everyday"`) is short, has no title card, starts with `{ "do": "rise" }` and continues from wherever Wilson already is. It should leave nothing lying around. Add it to `web/episodes/everyday.js` or a file of its own.
3. **Create the file** `web/episodes/<your-id>.js`. Start from the closest existing episode; `x-marks-the-spot.js` is a good small special, `crab-rematch.js` a good small everyday one. Begin the file with a two or three line comment that tells the story in plain words.
4. **Register it.** Add `<script src="episodes/<your-id>.js"></script>` to `web/index.html`, next to the other episodes.
5. **Make it testable.** Add your id to the `ValidateSet` of `-Episode` in `testwilson.ps1`, so it tab-completes.
6. **Decide when it may play** with the optional fields `weight`, `time`, `requires`, `once`, `rest`, `fade`, `saga`/`part` (see [What plays next](README.md#what-plays-next)). If it should change the island, `set` some state at the end and let other stories read it with `requires` or `if` (see [The island remembers](README.md#the-island-remembers)).
7. **Watch it** until it is funny:

   ```powershell
   .\testwilson.ps1 -Episode <your-id> -Local                # this working copy
   .\testwilson.ps1 -Episode <your-id> -Local -Speed 4       # fast-forward
   .\testwilson.ps1 -Episode <your-id> -Local -Time night -Skin pixel
   .\testwilson.ps1 -Episode <your-id> -Local -State "island_damage:50"
   ```

   Not on Windows? Open `web/index.html?ep=<your-id>&state=fresh` in any browser. Press **I** to see why an episode may or may not play.
8. **Open a pull request** with a one-paragraph summary of the story, a screenshot or two, and the state it reads or changes.

## Let an AI assistant write the first draft

Copy the prompt below into Claude (or another assistant that can read files), fill in the part in angle brackets, and attach or paste these files: `README.md`, `docs/episodes.md` (section 2 is enough), and one or two episodes from `web/episodes/` that are close to your idea. If the assistant can open the repository itself, just point it at the repo.

```text
You are helping me write a new episode for Castaway Wilson, an HTML5 canvas desert-island
comedy screensaver. I have attached the README (engine overview and the full action block
reference), the story bible's comedy rules, and example episodes.

My story idea:
<Describe what happens, in a few sentences. Say whether it is a special (a story with a
title card) or an everyday activity (short, no title card, follows on from wherever Wilson is),
whether it is day or night, and whether it should leave a mark on the island.>

Please:
1. Retell the idea as 6 to 12 numbered beats, following the house rules: Wilson never speaks;
   problem, idea, success, disaster, punchline (or a deliberate twist on it); cartoon physics;
   a delayed punchline with a look at the camera; Wilson never escapes for good. Keep it
   original: no characters, names or storylines from any existing screensaver or game.
2. Write the complete file web/episodes/<id>.js: a short comment that tells the story, then
   one castawayEpisode({...}) call whose argument is plain JSON (double-quoted keys, no
   functions, no trailing commas).
3. Use only action blocks, anims, props, animals, anchors, icons, outfits and state keys that
   appear in the README or the example episodes. If the story truly needs something the
   engine does not have yet (a new animal, prop or animation), do not invent it in the JSON:
   use the closest existing thing and list what is missing under "Engine work needed".
4. Keep Wilson on the sand: x roughly between 100 and 200 on the beach, with "sea": true for
   points in the water. Give timings with "for" in seconds; use ranges such as [2, 4] in
   everyday activities so they never look quite the same.
5. Specials: set the scene with "scene": { "props": ... } and start with a "place" block.
   Everyday activities: start with { "do": "rise" } and tidy up anything left on the sand.
6. Pick sensible scheduler fields (weight, time, requires, rest, once) and any "set" of island
   state, and explain in one line each why.
7. Finish with the exact lines to add to web/index.html and to the -Episode ValidateSet in
   testwilson.ps1, and the command to test it:
   .\testwilson.ps1 -Episode <id> -Local
```

Then run it, and tell the assistant what you saw ("the gull arrives too early", "he walks into the sea at 8 seconds"). Timing is where most of the comedy lives, so expect a few rounds.

## Before you open the pull request

- [ ] The episode plays from start to end with `-State fresh`, by day and, unless it is day-only, by night.
- [ ] It looks right in both skins (`-Skin fresh` and `-Skin pixel`, or the **T** key).
- [ ] Wilson stays on the sand, nothing is left lying around after an everyday activity, and nothing floats in mid-air.
- [ ] If it changes the island's state, something can undo it or make use of it later.
- [ ] Nothing in it is copied from an existing screensaver or game.
- [ ] The file starts with a comment that tells the story, and the id is in `web/index.html` and `testwilson.ps1`.
- [ ] You added your story, with a one-line funny description, to [the stories in the README](README.md#the-stories).

## Changing the engine

When a story needs something new, keep the engine change in its own commit:

| To add | Look in |
| --- | --- |
| An action block | `web/js/director.js` |
| An animation for Wilson | `ANIMS` in `web/js/wilson.js` (`testwilson.ps1 -Poses <name>` shows it side by side with others) |
| A facial expression | `web/js/expressions.js` |
| An outfit for the quick change | `OUTFITS` in `web/js/outfits.js` |
| A prop or an animal | Drawn in `web/js/sprites.js`, set up and moved in `web/js/world.js` |
| An island state key | `STATE_DEFAULTS` in `web/js/story.js` |
| Scene art | `art/art.json` and `make-art.ps1` (see [Change the scene art](README.md#change-the-scene-art)) |

Then document the new block or prop in the README's [action block reference](README.md#write-an-episode), so the next storyteller (and the next AI prompt) knows it exists.
