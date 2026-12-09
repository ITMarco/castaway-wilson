# Castaway Wilson

A desert-island comedy screensaver. Castaway Wilson (shaggy black hair and beard, a faded light-blue office shirt in tatters, a loose red tie, ragged khaki shorts, bare feet, from Marco's walking castaway) is stranded on a tiny island with a palm tree, a volleyball called Forest, and a cast of animals that never make his day easier.

The island, sea, sky and palm are Marco's painted day and night scenes. Wilson is a cut-out puppet: his head, torso, arms, legs and feet are cut from Marco's walking castaway picture, recoloured into the office outfit and pinned to the engine's skeleton. Each episode he wears something different on his head: plain hair (most often), a red headband, a coconut cap, a white sun hat or, now and then, a navy captain's hat. Forest (a volleyball with a red painted face and a tuft of beach grass) and the animals are outlined cartoon sprites drawn by the engine.

Inspired by the 1990s screensaver genre, with original characters, art and stories.

**[The stories](#the-stories)** · **[Write your own story](CONTRIBUTING.md)** · [Story bible](docs/episodes.md) · [Where we are](docs/TODO.md) · [Run it](#run-it-in-a-browser) · [Build the screensaver](#build-the-windows-screensaver)

![Wilson daydreaming on his island](docs/screenshots/day-thought.jpg)

## The stories

The island runs on two kinds of episode. **Specials** are proper stories with a title card. **Everyday** activities are short bits of island life that play in between, two to five at a time, and pick up wherever Wilson happens to be. The island remembers what happened, so one story can unlock (or ruin) the next. The id in brackets is what you pass to `testwilson.ps1 -Episode` or `?ep=` to watch it straight away.

### Specials

| Story | What happens |
| --- | --- |
| **The Coconut Economy** (`coconut-economy`) | Wilson dreams of a coconut, shakes the palm, kicks the palm, gives up, and gets one on the head anyway. He finally cracks it on his anvil, just as a gull swoops in and leaves with the profits. He goes to bed grumpy, and the sky drops a shell on him for good measure. |
| **X Marks the Spot** (`x-marks-the-spot`) | A dream of buried treasure, a shovel from nowhere, a promising hole. The treasure is a crab, and it would like a word with Wilson's nose. Forest has no comment. |
| **The Drought** (`the-drought`) | The island is parched, so Wilson wishes for rain. His thought cloud obliges, then keeps obliging until the downpour washes half the island into the sea. Be careful what you think about. |
| **After the Rain** (`the-sun-returns`) | The sun comes out, the floodwater steams away and the island is whole again. Wilson takes full credit. Plays only once the island is damaged. |
| **Shovelling the Sea** (`shovel-the-sea`) | Wilson tries to fix the shrunken island by shovelling the ocean away. The ocean is unmoved. |
| **Bailing Out** (`bail-out`) | Same problem, new strategy: a bucket. The odds remain roughly one Wilson against one ocean. |
| **Sand by Moonlight** (`sand-by-moonlight`) | Night shift: digging up sand and throwing it back onto the beach, one heroic handful at a time. |
| **Blame It on Forest** (`forest-kick`) | Still sore from his last bonk, Wilson takes it out on the nearest volleyball. A gull returns Forest, at speed, to Wilson's head. Plays when Wilson is grumpy. |
| **A Friend at Sea** (`forest-dolphin`) | While Wilson naps, a crab rolls Forest out to sea. Tears, a broken heart, then a dolphin heads Forest back to shore. Best friends again. Plays after Blame It on Forest. |
| **The Great Feast** (`the-great-feast`) | A starving Wilson catches a gull, a fish and a wild hog that brought its own knife and fork. He eats the lot, swells up, pops a button at a passing gull and sinks the rescue lifeboat with his own weight. He swims home thin again, just as another hog shows up. |
| **Special Delivery** (`special-delivery`) | An old red biplane drops a crate of food and an inflatable dinghy. Wilson eats first, blows the boat up by mouth until his head matches the plane, sleeps it off and paddles to freedom. A shark takes a bite out of the plan. |
| **The Wi-Fi Connection** (`wifi-connection`) | A smartphone washes ashore with 1% battery. Wilson wades out until he finds Wi-Fi, types an SOS, and the phone starts installing 247 updates. Day becomes night becomes day. The phone dies, goes in the sea, and a dolphin catches it and watches videos. |
| **Timber!** (`timber`) | Wilson chops down his only palm for one enormous signal fire. Rescue arrives: a forester, who gives him a talking-to, plants a new palm on the stump and sails off without him. |
| **Dressed for the Job** (`dressed-for-the-job`) | The campfire gets ideas. Wilson ducks behind the palm, limbs and laundry fly out both sides, and out steps a fully equipped firefighter with a bucket. Job done, quick change back. |
| **Mermaid Sighting** (`mermaid-sighting`) | Wilson's binoculars find a rock full of lovely mermaids far out at sea. Then the sea god rises into the view and glares down the lenses. A moment later he rises next to the island for real and confiscates the binoculars. |
| **Happy New Year** (`happy-new-year`) | A ship passes close by at night. Wilson fires his rescue flare, which spells HAPPY NEW YEAR across the sky. The ship cheerfully fires the greeting back and sails on. |

### Everyday life

| Activity | What happens |
| --- | --- |
| **A Stroll** (`stroll`) | A walk around the island. It does not take long. |
| **Ship Ahoy** (`ship-ahoy`) | A ship passes close by. Wilson waves, jumps and does jumping jacks. The ship does not notice, and sometimes that makes him hopping mad. Daytime only. |
| **Forty Winks** (`nap`) | A nap under the palm. Nothing falls on him. Probably. |
| **A Word with Forest** (`forest-chat`) | A heart-to-heart with the volleyball. Forest is a good listener. When Wilson is calm or happy. |
| **Gone Fishing** (`fishing`) | Rod, line, patience. Sometimes dinner, sometimes an old boot. |
| **Catch of the Day** (`cookout`) | Whatever got caught goes on the fire. Wilson is happiest while eating. |
| **A Good Book** (`reading`) | A quiet read in the shade until a gull has opinions. Daytime only. |
| **Treasure Hunting** (`beach-dig`) | Digging on hands and knees. The treasure is a shell. Again. |
| **A Snack** (`coconut-snack`) | He shakes the palm for a coconut and eats it. One time in four it is delivered directly to his head first. |
| **Keeping Fit** (`exercise`) | A workout on a beach that is twelve steps wide. Daytime only. |
| **Stargazing** (`stargazing`) | Lying back under the night sky, thinking warm thoughts. Night only. |
| **Smoke Break** (`smoke-break`) | Wilson lights up, enjoys it, then decides he hates it and throws it in the sea. A crab walks out of the water with it, blowing smoke rings. |
| **Green Thumb** (`green-thumb`) | A daydream about rain makes a sprout pop up from the sand. He wants more, so the cloud pours on him instead, and a sprout pops up on his head. |
| **The Rematch** (`crab-rematch`) | The nose-pinching crab is back. Wilson pounces and misses, changes behind the palm into a policeman to arrest it, and gets his police nose pinched. Only after a crab has pinched him before. |

On top of all that, the island lives its own life: day and night follow the clock, the tide comes and goes, gulls, dolphins and planes pass by, and seasons and holidays come from the date. Want to add a story of your own? See **[CONTRIBUTING.md](CONTRIBUTING.md)**.

## How it fits together

| Part | Folder | What it does |
| --- | --- | --- |
| Engine | `web/js/` | HTML5 canvas engine: world, Wilson's pose rig, director, renderer |
| Scene art | `art/` | Marco's day and night scenes (`art/source/`) and their calibration (`art/art.json`) |
| Art tool | `tools/ArtTool/`, `make-art.ps1` | Cuts the palm and a coconut out of each scene, fills the hole behind them, cuts Wilson's body parts out of the castaway picture and tints his clothes, builds the pixel palettes and writes `web/art/art.js` |
| Skins | `web/js/skins.js` | Fresh look (full resolution, lighting) and pixel look (640x360 buffer, the scene reduced to 40 colours with ordered dithering, 1-pixel outlines) |
| Episodes | `web/episodes/` | One file per mini story: scene setup plus a script of action blocks |
| Windows host | `host/CastawayWilson/` | C# WinForms + WebView2 `.scr` that handles `/s`, `/p` and `/c` |

Design doc: [Castaway screensaver: engine design](https://claude.ai/artifact/B2hG9HY1GWjjHUkWZbVmJG)

## Run it in a browser

Open `web/index.html` directly (no build step, no web server needed).

| Key | Action |
| --- | --- |
| T | Toggle pixel / fresh look |
| D | Time of day: auto (night from 19:00 to 7:00), day, night |
| R | Toggle pixel resolution (640x360 / 320x180) |
| N | Next episode (the scheduler picks it) |
| I | Island state: what the island remembers, and which episodes may play now or why not |

URL options: `?skin=pixel|fresh`, `?res=360|180`, `?time=auto|day|night`, `?zoom=0.66` (how close the island is, see `SCENE_SCALE`), `?hat=hair|headband|coconut|sunhat|captain` (fix Wilson's headwear instead of picking one per episode), `?scr=1` (screensaver mode: no UI, any input exits), and for writing episodes `?speed=4` (fast-forward), `?ep=x-marks-the-spot` or `?ep=1` (start with that episode, whatever its requirements), `?state=fresh` (a brand-new island), `?state=crabs:hostile,island_damage:50` (start with these values set), `?state=reset` (wipe the saved island state for good) and `?skip=12` (start 12 seconds in).

## Change the scene art

1. Put the new image in `art/source/` (any size; 3:2 or wider works best).
2. In `art/art.json`, measure for each scene: the horizon row, the island's walking line (`cx`, `cy`: the middle of the sand; `rx`: half the sand width there), a box around the palm whose bottom edge cuts the trunk just above the sand, a point on the trunk, and the coconut that falls.
3. Run `./make-art.ps1` (needs the .NET 8 SDK). `./make-art.ps1 -PreviewPath <folder>` also writes the cut-outs as PNG files to check.

4. Wilson's parts: `character` in `art/art.json` names the picture (`art/source/castaway-walk.png`, a side view on a transparent background), a polygon around each part and its anchor points (hip, ankle, sole, neck, shoulder, elbow, hand, eye, nose, mouth, tie) in picture pixels. A part's `tint` boxes `[x1,y1,x2,y2,r,g,b]` multiply the near-white cloth inside them by that colour, which is how the white clothes become the blue shirt and khaki shorts. `captainHat` is the picture's own cap, tinted navy; the other hats and the hair are drawn by the engine (`headwear` in `web/js/wilson.js`). The engine lines the anchors up with the skeleton, so a part only has to be cut cleanly and its anchors put on the joints.

The art is embedded in `web/art/art.js` as data URIs, so `index.html` still works straight from disk.

How close the island looks is one number: `SCENE_SCALE` in `web/js/core.js` (0.66 now; 1 fills the screen with the island). Everything scales with it, and the sky above and the sea in front of the painting are filled in from its edges.

## Build the Windows screensaver

Requirements: .NET 8 SDK, Windows 10 or 11 (the WebView2 Runtime ships with both).

```powershell
./build.ps1                 # framework-dependent, needs the .NET 8 Desktop Runtime
./build.ps1 -SelfContained  # larger, runs on any x64 Windows 10/11 PC
```

Output goes to `dist/`. Right-click `CastawayWilson.scr` and choose **Install**, keeping the `web` folder next to it. Settings (skin, pixel resolution, time of day) are stored in `HKCU\Software\CastawayWilson`.

## Write an episode

New here? [CONTRIBUTING.md](CONTRIBUTING.md) walks through adding a story step by step, with a ready-made prompt for an AI assistant. This section is the reference.

Add a file to `web/episodes/`, then add a `<script>` line for it in `web/index.html`. The object passed to `castawayEpisode` is plain JSON:

```js
castawayEpisode({
  "id": "my-story",
  "title": "My Story",
  "weight": 1,
  "scene": { "props": { "forest": { "x": 102 }, "anvil": { "x": 128 } } },
  "script": [
    { "do": "place", "x": 157, "face": "left", "anim": "sleep" },
    { "do": "say", "kind": "zzz", "for": 3 },
    { "do": "anim", "anim": "standUp", "for": 0.6 },
    { "do": "run", "to": 133 },
    { "do": "dig", "with": "hands", "for": 3 },
    { "together": [
      { "do": "anim", "anim": "ouch", "for": 1.5 },
      { "do": "say", "kind": "grawlix", "for": 1.5 }
    ] }
  ]
});
```

### Action blocks

| Block | Fields | Notes |
| --- | --- | --- |
| `place` | `x`, `face`, `anim` | Put Wilson somewhere instantly |
| `walk`, `run` | `to` (x, prop name, `L-30`/`R+20`), `offset`, `speed`, `anim` | `anim: "panic"` runs with arms flailing |
| `face` | `dir` (`left`, `right`, `camera`) or `at` (prop or animal) | |
| `anim` | `anim`, `for` | See `ANIMS` in `web/js/wilson.js` |
| `say`, `think` | `who`, `kind` (`zzz`, `grawlix`, `speech`), `icon`, `text`, `for` | `who: "forest"` lets the volleyball speak |

| `dig` | `with` (`hands`: on hands and knees, or `shovel`: standing, the shovel turns up from nowhere), `for` | Creates and grows a hole in front of Wilson |
| `pickup`, `put` | `what`, `on` | Props: `coconut` (the one from the painted palm), `shell`, `forest`, `stick`, `sprout`, `fish`, `boot`, `book`, `fire`, and for the stories `cutlery`, `bird`, `spit`, `button`, `lifeboat`, `hat`, `crate`, `sandwich`, `dinghy` |
| `drop` | `what`, `from` (anchor, point or `sky`), `onto` (anchor or point), `time`, `bounce`, `exit` | Ballistic arc that always hits its target. `exit` for a kick or throw off screen |
| `move` | `who` (`gull`, `crab`, `dolphin`, `hog`, `plane`, `shark`, or a prop), `path`, `time`, `grab`, `grabAt`, `exit`, `water`, `float` | Animals enter, act and leave along a smooth path. A swimmer with `water` (the sea's surface y) shows only above it and splashes as it breaks through. A prop rolls along the path; `"float": true` leaves it bobbing in the sea |
| `attach`, `detach` | `who` | Crab on Wilson's nose |
| `shake` | `who: "palm"`, `strength`, `for` | |
| `fx` | `kind` (`bonk`, `dust`, `feathers`, `rain`, `splash`, `pop`, `sparkle`), `at` | |
| `show`, `hide`, `wait` | | |
| `together`, `then` | list of blocks | Run in parallel / in sequence |
| `cloud` | `size`, `storm` (0..1), `rain` (0..1), `at` (a point, or `home`), `pop`, `for` | Works on the thought cloud of a `think` block with `"keep": true`: grow it, darken it, make it rain, send it off, pop it |
| `weather` | `rain` (0..1), `dark` (0..1), `for` | A downpour over the whole scene; dark storms flash with lightning |
| `palm` | `dry` (0..1), `for` | The palm parches (straw-coloured, drooping) and recovers |
| `flood` | `to` (island damage 0..100), `for` | The sea takes the island from the left, with splashes along the shore; pair it with a `set` of `island_damage` |
| `grow` | `what`, `to` (0..1), `for` | A prop growing in place, such as the `sprout` or the `fire` |
| `rise` | | Gets Wilson on his feet if the activity before left him sitting or asleep; does nothing otherwise |
| `rod` | `cast` (a point in the sea, or `null` to reel in), or `bite` (0..1) with `for` | The fishing rod in his hand, its line and float |
| `ship` | `x`, `near`, `speed` | Puts the ship on the horizon somewhere (`"L+12"`: just in from the left); `"near": true` sends it past much closer, big enough to wave at; `speed` (units a second) slows or holds it, and `tweak` with `"what": "ship"` changes it later |
| `flare` | `text`, `time`, `height` | Wilson's flare gun (anims `aim`, `fire`) sends a red flare up; it bursts after `time` seconds and, with `text`, writes those words across the sky |
| `fireworks` | `from` (`ship` or a point), `count`, `for` | Rockets go up and burst in coloured sparks |
| `clock` | `time` (`day` or `night`) | Time flies: the scene turns to night or day mid-story, best behind a `fade`; the next story goes back to the real clock |
| `tweak` | `what` (a prop, an animal or `wilson`), any values, `for` | Numbers ease over `for`, anything else is set at once: `{ "what": "wilson", "fat": 1, "for": 3 }`, `{ "what": "dinghy", "inflate": 1, "for": 4 }`, `{ "what": "wilson", "flush": 1 }` (his head goes red), `{ "what": "shark", "bite": 1 }` |
| `board` | `what` (a boat prop, or `null` to get out) | Wilson sits in the boat and goes where it goes |
| `hat`, `fade` | `kind` / `to` (0..1) | Swap his headwear mid-story; fade the screen to black and back |
| `set` | `values` | Change the island's state: `{ "do": "set", "values": { "crabs": "hostile", "bonks": { "add": 1 } } }` |
| `if` | a condition, `then`, `else` | `{ "if": { "pinches": ">0" }, "then": [...], "else": [...] }` |

A `think` bubble is a comic cloud with a trail of shrinking puffs. It is built to act in a scene later: the bubble object exposes `box` (where the cloud is), `free = { x, y }` lets it drift loose from Wilson's head to that spot, and `rain` (a chance per frame, such as 0.5) makes it rain on whatever is under it.

Anchors usable in `at`, `onto`, `from` and paths: `wilson`, `wilson.head`, `wilson.nose`, `wilson.mouth`, `wilson.eye`, `wilson.belly`, `palm`, `palm.top`, `cloud`, `anvil`, `hole`, `shore` (where the sand meets the sea on the left), any prop or animal name. A point on the beach is kept on the sand when the island is smaller; add `"sea": true` to a point meant to be in the water.

The phone (`phone`) shows a `screen` (`boot`, `nosignal`, `search`, `wifi`, `sos`, `update`, `restart`, `battery0`, `dead`, `video`); `tweak` its `zoom` (0..1) to blow the screen up in a balloon beside it, and its `progress` (0..1) to type the SOS or count through the 247 updates. A dolphin can carry it (`move` with `grab`).

The cigarette (`cig`, picked up from nowhere; `tweak` `lit`) smokes while lit, the `smoke` anim draws on it and breathes out, and `cough` coughs it up; a crab with `"cig": true` has one in its mouth, and with `"puff": true` blows smoke rings.

His face: `{ "do": "expression", "is": "happy" }` (or `sad`, `angry`, `surprised`, `exhausted`; `null` clears it; add `"for": 3` to make it pass). Each sets his eyes and mouth over the art, and angry also flushes him red and lets off steam, exhausted makes him sweat and pant, and sad lets a tear fall. With none set, some animations bring their own face (`ANIM_EXPRESSION` in `web/js/expressions.js`: happy eating or cheering, sad crying, surprised when startled). An animation's own closed eyes or open mouth still win.

Mermaids and the sea god (`web/js/mermaids.js`): `mermaids` (an animal: `tweak` `view` 0..1 opens the binocular view of them up close, `peek` 0..1 raises the sea god in that view, `dive` sends them under) sit on a rock out at the horizon; `poseidon` (`rise` 0..1 out of the sea, `wag` his finger, `reach` 0..1 for the binoculars at Wilson's eyes, which he takes) can be put anywhere in the sea with `move`. The `peerEmpty` anim is `binoculars` with nothing in his hands.

A quick change behind the palm: `{ "do": "change", "into": "firefighter", "side": -1, "for": 3.2 }`. Wilson ducks behind the trunk, arms, legs, a shirt and a sock fly out on either side (some clothes are flung up and land on the sand), and he steps out on `side` (-1 left, 1 right) wearing `into`; `"into": null` puts him back in his own clothes. An outfit is a name from `OUTFITS` in `web/js/outfits.js` (`firefighter`, `doctor`, `chef`, `lifeguard`, `police`, `sailor`) or an object of its own: `coat` (shirt colour, shading kept), `stripes` (reflective bands), `hat` (any headwear kind, plus `firehelmet`, `headmirror`, `chefhat`, `cap` with `hatColor`), `tie: false`, and `extra` (`stethoscope`, `badge`, `apron`). Use it now and then where a scene calls for it. `testwilson.ps1 -Outfit doctor` dresses him in that outfit wherever an episode changes.

The palm can be cut down: the `chop` anim swings the axe level, two-handed, from behind his shoulder into the trunk (each stroke shakes the palm, throws chips and deepens the notch, `W.palm.notch`), `tweak` `palm` `fall` (0..1) topples it into the sea, `gone` takes it away leaving the stump, and `grow` (0..1) grows it back from a sapling. The fire takes `big` for a bonfire, and the `signal` anim waves a blanket over it to send up puffs of smoke. The forester (`ranger`, poses `stand`, `walk`, `wave`, `scold`, `plant`, `water`, `tip`; `carry` a `sapling` or `can`) arrives in his boat (`rangerboat`, `dir` 1 or -1) and rides it while `boat` is set.

Any `for` can be a range, `"for": [3, 6]`, and any x a stretch, `"to": { "random": [100, 190] }`: picked each time the block starts, so everyday activities never look quite the same. `drop` with `"catch": true` lands the prop in Wilson's hand. Extra anchors: `wilson.hand`, `bob` (the fishing float).

`think` icons: `coconut`, `x`, `rain`, `heart`, `brokenheart`, `drumstick`, `boat`, or any short text.

When the island is damaged (`island_damage` > 0), x positions in scripts between the old left edge and the palm are squeezed onto the sand that is left, so every episode still fits on a smaller island.

### The island remembers

Episodes leave things behind. `W.state` holds the island's memory (a damaged island, an angry crab, how often Wilson has been bonked); the keys and their starting values are listed in `STATE_DEFAULTS` in `web/js/story.js`, and an episode may add its own. `set` blocks change it, `if` blocks and `requires` read it. The state is saved (in the browser's local storage, which the `.scr` keeps in its own WebView2 folder) when an episode finishes, so an episode cut short by the screensaver closing leaves no trace and simply happens again later. With `?ep=` or `?state=` in the URL, and in the Control Panel preview, nothing is saved.

A condition is an object whose tests must all pass: a value (`"crabs": "hostile"`), a list of allowed values (`"weight": ["overweight", "enormous"]`), a comparison (`"island_damage": ">0"`, `"palm": "!=missing"`), what has played before (`"played": "crab-theft"`, `"unplayed": [...]`), a fact about the world (`"time"`, `"tide"`, `"season"`, `"holiday"`, `"month"`), or, in `if` blocks, `"chance": 0.4`.

### Everyday life and stories

Like the old screensavers, the island runs on two kinds of episode. **Everyday** activities (`"kind": "everyday"`, all in `web/episodes/everyday.js`: a stroll, fishing, a cookout, a nap, reading, digging, a coconut snack, keeping fit, jumping and waving at a ship that passes close by, a word with Forest, stargazing) are short, have no title card, and follow on from wherever Wilson is; they start with a `rise` block and should leave nothing lying about (what they do leave is tidied away). They chain loosely through the state: a coconut on the head makes him grumpy, which lets Blame It on Forest play. After a run of two to five of them (`EVERYDAY_RUN` in `story.js`) the scheduler drops in a **special**: a story with a title card that sets up its own scene.

A scene change fades through black: when the clock has turned to night or day, when the tide has turned, before some specials at random (`FADE_CHANCE` in `world.js`) and before any episode with `"fade": true`. After a fade an everyday activity finds Wilson somewhere new (asleep under the palm, at night).

Layers that run on their own and overlap with whatever Wilson is doing:
- **Time of day** follows the clock (or the D key).
- **Tide** follows the clock too, low a third of the time: a wide band of wet sand around the island. `?tide=low` or `?tide=high` fixes it.
- **Season and holidays** come from the date (`?date=2026-12-24` pretends): episodes can require `"season": "winter"` or `"holiday": "christmas"`.
- **Visitors** come and go every 20 to 45 seconds: a gull crossing the sky, a dolphin leaping far out, a plane.

### What plays next

The scheduler in `web/js/story.js` picks the next episode at random, by `weight`, from those that may play now. Episode fields it reads, all optional:

| Field | Meaning |
| --- | --- |
| `weight` | How likely it is picked, compared with the others that may play (default 1) |
| `time` | `day` or `night`: only then |
| `requires` | A condition that must hold |
| `once` | Plays only once, ever |
| `saga`, `part`, `sagaTitle` | A story told in order: part 2 waits for part 1, each part plays once, and two parts of one saga never play back to back |
| `rest` | Sit out this many others of its kind after playing (default 2) |
| `kind` | `everyday` for a short everyday activity; anything else is a special |
| `fade` | Always start after a fade through black |

Press I in the browser to see the state and why each episode may or may not play.

## Planned

Shovel digging, more animals, the story episodes from `docs/episodes.md`, and a small in-browser episode editor.
