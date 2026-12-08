# Castaway Wilson

A desert-island comedy screensaver. Castaway Wilson (ex-office worker, round glasses, loosened red tie) is stranded on a tiny island with a palm tree, a volleyball called Forest, and a cast of animals that never make his day easier.

Inspired by the 1990s screensaver genre, with original characters, art and stories.

## How it fits together

| Part | Folder | What it does |
| --- | --- | --- |
| Engine | `web/js/` | HTML5 canvas engine: world, Wilson's pose rig, director, renderer |
| Skins | `web/js/skins.js` | Pixel look (640x360 buffer, fixed palette, nearest-neighbour) and fresh look (full resolution, lighting, parallax) |
| Episodes | `web/episodes/` | One file per mini story: scene setup plus a script of action blocks |
| Windows host | `host/CastawayWilson/` | C# WinForms + WebView2 `.scr` that handles `/s`, `/p` and `/c` |

Design doc: [Castaway screensaver: engine design](https://claude.ai/artifact/B2hG9HY1GWjjHUkWZbVmJG)

## Run it in a browser

Open `web/index.html` directly (no build step, no web server needed).

| Key | Action |
| --- | --- |
| T | Toggle pixel / fresh look |
| R | Toggle pixel resolution (640x360 / 320x180) |
| N | Next episode |

URL options: `?skin=pixel|fresh`, `?res=360|180`, `?scr=1` (screensaver mode: no UI, any input exits), `?speed=4` (fast-forward while writing episodes).

## Build the Windows screensaver

Requirements: .NET 8 SDK, Windows 10 or 11 (the WebView2 Runtime ships with both).

```powershell
./build.ps1                 # framework-dependent, needs the .NET 8 Desktop Runtime
./build.ps1 -SelfContained  # larger, runs on any x64 Windows 10/11 PC
```

Output goes to `dist/`. Right-click `CastawayWilson.scr` and choose **Install**, keeping the `web` folder next to it. Settings are stored in `HKCU\Software\CastawayWilson`.

## Write an episode

Add a file to `web/episodes/`, then add a `<script>` line for it in `web/index.html`. The object passed to `castawayEpisode` is plain JSON:

```js
castawayEpisode({
  "id": "my-story",
  "title": "My Story",
  "weight": 1,
  "scene": { "props": { "forest": { "x": 116 }, "anvil": { "x": 140 } } },
  "script": [
    { "do": "place", "x": 191, "face": "left", "anim": "sleep" },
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
| `pickup`, `put` | `what`, `on` | Props: `coconut`, `shell` |
| `drop` | `what`, `from` (anchor or `sky`), `onto`, `time` | Ballistic arc that always hits its target |
| `move` | `who` (`gull`, `crab`), `path`, `time`, `grab`, `grabAt`, `exit` | Animals enter, act and leave along a smooth path |
| `attach`, `detach` | `who` | Crab on Wilson's nose |
| `shake` | `who: "palm"`, `strength`, `for` | |
| `fx` | `kind` (`bonk`, `dust`, `feathers`), `at` | |
| `show`, `hide`, `wait` | | |
| `together`, `then` | list of blocks | Run in parallel / in sequence |

Anchors usable in `at`, `onto`, `from` and paths: `wilson.head`, `wilson.nose`, `palm.top`, `anvil`, `hole`, any prop or animal name.

## Planned

Shovel digging, more animals, time of day, a weighted random episode picker, and a small in-browser episode editor.
