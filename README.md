# Castaway Wilson

A desert-island comedy screensaver. Castaway Wilson (ex-office worker, round glasses, loosened red tie) is stranded on a tiny island with a palm tree, a volleyball called Forest, and a cast of animals that never make his day easier. By default he wears his goofy look from Marco's character sheet: wild straw hair, a scruffy beard, a burlap vest and frayed denim shorts. The original look (round glasses, red tie) is still there as "classic".

The island, sea, sky and palm are Marco's painted day and night scenes. Goofy Wilson is a cut-out puppet: his head, torso, legs and forearms are cut from Marco's character sheet and pinned to the engine's skeleton. Forest (a volleyball with a red painted face and a tuft of beach grass) and the animals are outlined cartoon sprites drawn by the engine.

Inspired by the 1990s screensaver genre, with original characters, art and stories.

## How it fits together

| Part | Folder | What it does |
| --- | --- | --- |
| Engine | `web/js/` | HTML5 canvas engine: world, Wilson's pose rig, director, renderer |
| Scene art | `art/` | Marco's day and night scenes (`art/source/`) and their calibration (`art/art.json`) |
| Art tool | `tools/ArtTool/`, `make-art.ps1` | Cuts the palm and a coconut out of each scene, fills the hole behind them, cuts Wilson's body parts out of the character sheet, builds the pixel palettes and writes `web/art/art.js` |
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
| L | Wilson's look: goofy (default), classic, mix (picked per episode) |
| R | Toggle pixel resolution (640x360 / 320x180) |
| N | Next episode |

URL options: `?skin=pixel|fresh`, `?res=360|180`, `?time=auto|day|night`, `?look=goofy|classic|mix`, `?zoom=0.66` (how close the island is, see `SCENE_SCALE`), `?scr=1` (screensaver mode: no UI, any input exits), and for writing episodes `?speed=4` (fast-forward), `?ep=1` (start with that episode) and `?skip=12` (start 12 seconds in).

## Change the scene art

1. Put the new image in `art/source/` (any size; 3:2 or wider works best).
2. In `art/art.json`, measure for each scene: the horizon row, the island's walking line (`cx`, `cy`: the middle of the sand; `rx`: half the sand width there), a box around the palm whose bottom edge cuts the trunk just above the sand, a point on the trunk, and the coconut that falls.
3. Run `./make-art.ps1` (needs the .NET 8 SDK). `./make-art.ps1 -PreviewPath <folder>` also writes the cut-outs as PNG files to check.

4. Wilson's parts: `character` in `art/art.json` names the sheet (`art/source/wilson-sheet.png`), a polygon around each part and its anchor points (hip, foot, neck, elbow, hand, eyes, mouth) in sheet pixels. The engine lines the anchors up with the skeleton, so a part only has to be cut cleanly and its anchors put on the joints.

The art is embedded in `web/art/art.js` as data URIs, so `index.html` still works straight from disk.

How close the island looks is one number: `SCENE_SCALE` in `web/js/core.js` (0.66 now; 1 fills the screen with the island). Everything scales with it, and the sky above and the sea in front of the painting are filled in from its edges.

## Build the Windows screensaver

Requirements: .NET 8 SDK, Windows 10 or 11 (the WebView2 Runtime ships with both).

```powershell
./build.ps1                 # framework-dependent, needs the .NET 8 Desktop Runtime
./build.ps1 -SelfContained  # larger, runs on any x64 Windows 10/11 PC
```

Output goes to `dist/`. Right-click `CastawayWilson.scr` and choose **Install**, keeping the `web` folder next to it. Settings (look, pixel resolution, time of day, Wilson's look) are stored in `HKCU\Software\CastawayWilson`.

## Write an episode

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
| `dig` | `with` (`hands`), `for` | Creates and grows a hole in front of Wilson |
| `pickup`, `put` | `what`, `on` | Props: `coconut` (the one from the painted palm), `shell` |
| `drop` | `what`, `from` (anchor or `sky`), `onto`, `time` | Ballistic arc that always hits its target |
| `move` | `who` (`gull`, `crab`), `path`, `time`, `grab`, `grabAt`, `exit` | Animals enter, act and leave along a smooth path |
| `attach`, `detach` | `who` | Crab on Wilson's nose |
| `shake` | `who: "palm"`, `strength`, `for` | |
| `fx` | `kind` (`bonk`, `dust`, `feathers`), `at` | |
| `show`, `hide`, `wait` | | |
| `together`, `then` | list of blocks | Run in parallel / in sequence |

Anchors usable in `at`, `onto`, `from` and paths: `wilson.head`, `wilson.nose`, `palm.top`, `anvil`, `hole`, any prop or animal name.

## Planned

Shovel digging, more animals, a weighted random episode picker, and a small in-browser episode editor.
