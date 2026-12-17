# Where we are

A running list of what is done and what is next, so work can pick up after a break.

## Done (December 2026)

- Upscaled backgrounds: the 3072px day scene and the matching night scene, calibrated in
  `art/art.json` (rebuild with `./make-art.ps1`).
- Painted mermaids from Marco's example (`art/source/mermaid.png`, rebuild with
  `./tools/make-mermaids.ps1`): copper hair and violet tail, blonde and sea-teal, dark and gold.
- Binocular view shows the painting itself, magnified.
- Palm cut-out and the gap it leaves when chopped down, on the new art.
- Poseidon repainted: shaded torso and arms, hair in strands, gold crown and trident.
- Campfire repainted (flame tongues, hot heart, sparks, shaded stones and logs).
- Forester and his launch repainted; finer outlines on all engine-drawn props.
- New everyday episode: Green Thumb (the thought that sprouts something).
- New episode: The Rematch (the crab returns; plays once pinches >= 1).
- Gull and ship repainted.
- New episode: Sleigh Bells (December nights): Santa's sleigh and reindeer, a present with a Santa hat, or a sleigh ride that ends with Wilson in a sack on a parachute. `?variant=` / `-Variant` forces a branch.
- New episode: O Christmas Palm (`xmas-palm`, December nights): the palm decorated as a Christmas tree, Santa steps out of Wilson's dream cloud with a present, which turns out to be a goldfish in a bowl. Sets `goldfish` (nothing reads it yet).
- New everyday episode: Best of Three (crab round three; plays after The Rematch): coconut nose guard (`noseGuard`), `taunt` anim, crab can `attach` to `wilson.seat`.

## Finesse pass (Marco, 17 December 2026)

Plan: https://claude.ai/artifact/LfMCWAS1YW4QikBTYfX5rD

1. QA harness and lint: `?qa=1`, `?qa=lint`, `tools/qa/` (done on `test`). Shovel pulled forward from 4 (done).
2. Sea mask and swimmers (shark through the island): `landMask`/`onLand`/`keepAtSea`, `?qa=mask` (done on `test`).
3. Grip hands and one-handed props (fish outside the fist, rod): held props drawn in his fist, behind the fingers; rod and stick across the fist (done on `test`).
4. Two-handed gear placed by the action, keyframed shovel, paddle and cast: one canoe paddle (`PADDLE_KEYS`, near side, J-stroke, splash at the catch), cast float flies out in an arc (done on `test`). Axe, bucket and blanket still fit between his hands (they already touch both); move them to `tool` only if they look off.
5. Fetch and stow: gear comes from somewhere. His briefcase by the palm (`stash.js`, `fetch`/`stow` blocks), every story's gear fetched and stowed, lint `gear` at 0 (done on `test`). Cigarette, tape and ketchup now come from his pocket and the book from the briefcase. Still to do: the fishbowl (Santa's present, leave it), and the lint `snap` findings (props jumping into his hand from a distance) need a reach-and-grip `pickup`.
6. Motion pass. Front crawl done on `test` (`crawlArm`, `CRAWL_T`: pull under water, high-elbow recovery, breath every other stroke, a splash at each hand entry). Anticipation and settle done (`antic()`/`crouch()` in wilson.js: a dip before cheer, jumping jacks, hop and pounce, knees that give on every landing, from `finishPose`). Reach-and-grab pickups done (lint snap 19 to 3; the gull pounce, Forest dive and Santa's fishbowl are hand-overs on purpose). Still to do: contact timing (feet sliding while turning), small props from the pocket (see 5). Original note (Marco, 12-17): the swim stroke. The arms windmill stiffly (reads as a swastika); make it a real front crawl: one arm recovering over the water with a bent elbow while the other pulls underneath, hand entering ahead of the head, head turning to breathe.

## Next

1. Polish pass, painted standard for everything the engine still draws flat:
   Forest's sparkles,
   flung clothes in the costume change, the low-tide band (check it at night too).
2. The night backdrop is still 1536px. When Marco has an upscaled night picture, drop it in
   `art/source/night.jpg` and recalibrate the night block of `art/art.json`.
3. More of the Crab Saga from docs/episodes.md (the theft, the war, the peace treaty).
4. Painted art from Marco makes the biggest difference. Any character can be cut the same way as
   the mermaid (a PNG, even on a checkerboard): Poseidon, the forester, the dolphin.
