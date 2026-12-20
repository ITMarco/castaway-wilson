# Contributing to Castaway Wilson

[Back to the README](README.md) · [The stories so far](README.md#the-stories) · [Story bible](docs/episodes.md) · [Where we are](docs/TODO.md) · [Technical reference](#technical-reference) · [Action blocks](#action-blocks) · [Build it](#build-the-windows-screensaver)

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
6. **Decide when it may play** with the optional fields `weight`, `time`, `requires`, `once`, `rest`, `fade`, `saga`/`part` (see [What plays next](#what-plays-next)). If it should change the island, `set` some state at the end and let other stories read it with `requires` or `if` (see [The island remembers](#the-island-remembers)).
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

Copy the prompt below into Claude (or another assistant that can read files), fill in the part in angle brackets, and attach or paste these files: `CONTRIBUTING.md` (its technical reference), `docs/episodes.md` (section 2 is enough), and one or two episodes from `web/episodes/` that are close to your idea. If the assistant can open the repository itself, just point it at the repo.

```text
You are helping me write a new episode for Castaway Wilson, an HTML5 canvas desert-island
comedy screensaver. I have attached CONTRIBUTING.md (engine overview and the full action block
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
   appear in CONTRIBUTING.md or the example episodes. If the story truly needs something the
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
- [ ] The episode lint has nothing new to say about it: `.\testwilson.ps1 -Lint -Episode <id> -Local` (see [Visual QA](#visual-qa)).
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
| Scene art | `art/art.json` and `make-art.ps1` (see [Change the scene art](#change-the-scene-art)) |

Then document the new block or prop in the [action block reference](#write-an-episode), so the next storyteller (and the next AI prompt) knows it exists.

# Technical reference

Everything about how the screensaver is built, for contributors and for keeping it running. Keep this up to date with every engine change.

The island, sea, sky and palm are Marco's painted day and night scenes. Wilson is a cut-out puppet: his head, torso, arms, legs and feet are cut from Marco's walking castaway picture, recoloured into the office outfit and pinned to the engine's skeleton. Each episode he wears something different on his head: plain hair (most often), a red headband, a coconut cap, a white sun hat or, now and then, a navy captain's hat. Forest (a volleyball with a red painted face and a tuft of beach grass) and the animals are outlined cartoon sprites drawn by the engine.

## How it fits together

| Part | Folder | What it does |
| --- | --- | --- |
| Engine | `web/js/` | HTML5 canvas engine: world, Wilson's pose rig, director, renderer |
| Scene art | `art/` | Marco's day and night scenes (`art/source/`) and their calibration (`art/art.json`) |
| Art tool | `tools/ArtTool/`, `make-art.ps1` | Cuts the palm and a coconut out of each scene, fills the hole behind them, cuts Wilson's body parts out of the castaway picture and tints his clothes, builds the pixel palettes and writes `web/art/art.js` |
| Skins | `web/js/skins.js` | Fresh look (full resolution, lighting) and pixel look (640x360 buffer, the scene reduced to 40 colours with ordered dithering, 1-pixel outlines) |
| Episodes | `web/episodes/` | One file per mini story: scene setup plus a script of action blocks |
| Windows host | `host/CastawayWilson/` | C# WinForms + WebView2 `.scr` that handles `/s`, `/p` and `/c`, plus `/menu` (story picker in a normal window, also what the `.exe` does without arguments). With `/s`, Wilson plays on the primary monitor only; every other monitor gets a plain black window (`BlankScreenForm.cs`) |

Design doc: [Castaway screensaver: engine design](https://claude.ai/artifact/B2hG9HY1GWjjHUkWZbVmJG)

## Run it in a browser

Open `web/index.html` directly (no build step, no web server needed).

| Key | Action |
| --- | --- |
| T | Toggle pixel / fresh look |
| D | Time of day: auto (the island's fast clock), clock (night from 19:00 to 7:00), day, night |
| R | Toggle pixel resolution (640x360 / 320x180) |
| N | Next episode (the scheduler picks it) |
| I | Island state: what the island remembers, and which episodes may play now or why not |

URL options: `?skin=pixel|fresh`, `?res=360|180`, `?time=auto|clock|day|night` (auto: the island's own clock starts at day or night at random, 35% night, and turns every 5 to 16 minutes, see `NIGHT_CHANCE`, `ISLAND_DAY` and `ISLAND_NIGHT` in `web/js/core.js`; clock: the real clock), `?zoom=0.66` (how close the island is, see `SCENE_SCALE`), `?hat=hair|headband|coconut|sunhat|captain|santa` (fix Wilson's headwear instead of picking one per episode), `?scr=1` (screensaver mode: no UI, any input exits), `?menu=1` (open the story picker at start: `web/js/menu.js`, M key; both lists sorted A-Z by title; picks play whatever their requirements at their own `time`, set `forest_met` (and `goldfish` for its stories) for the rest of that run, force a `variant`, and the menu returns when the story ends; test mode, nothing saved), and for writing episodes `?speed=4` (fast-forward), `?ep=x-marks-the-spot` or `?ep=1` (start with that episode, whatever its requirements), `?state=fresh` (a brand-new island), `?state=crabs:hostile,island_damage:50` (start with these values set), `?state=reset` (wipe the saved island state for good) `?skip=12` (start 12 seconds in) and `?variant=ride` (take the `if` branches labelled with that `variant`, see below).

## Change the scene art

1. Put the new image in `art/source/` (any size; 3:2 or wider works best).
2. In `art/art.json`, measure for each scene: the horizon row, the island's walking line (`cx`, `cy`: the middle of the sand; `rx`: half the sand width there), a box around the palm whose bottom edge cuts the trunk just above the sand, a point on the trunk, and the coconut that falls.
3. Run `./make-art.ps1` (needs the .NET 10 SDK). `./make-art.ps1 -PreviewPath <folder>` also writes the cut-outs as PNG files to check.

4. Wilson's parts: `character` in `art/art.json` names the picture (`art/source/castaway-walk.png`, a side view on a transparent background), a polygon around each part and its anchor points (hip, ankle, sole, neck, shoulder, elbow, hand, eye, nose, mouth, tie) in picture pixels. A part's `tint` boxes `[x1,y1,x2,y2,r,g,b]` multiply the near-white cloth inside them by that colour, which is how the white clothes become the blue shirt and khaki shorts. `captainHat` is the picture's own cap, tinted navy; the other hats and the hair are drawn by the engine (`headwear` in `web/js/wilson.js`). The engine lines the anchors up with the skeleton, so a part only has to be cut cleanly and its anchors put on the joints.

The art is embedded in `web/art/art.js` as data URIs, so `index.html` still works straight from disk.

How close the island looks is one number: `SCENE_SCALE` in `web/js/core.js` (0.66 now; 1 fills the screen with the island). Everything scales with it, and the sky above and the sea in front of the painting are filled in from its edges.

## Build the Windows screensaver

Requirements: .NET 10 SDK, Windows 10 or 11 (the WebView2 Runtime ships with both).

```powershell
./build.ps1                 # framework-dependent, needs the .NET 10 Desktop Runtime
./build.ps1 -SelfContained  # larger, runs on any x64 Windows 10/11 PC
```

Output goes to `dist/`. Double-click `CastawayWilson.exe` (or run `CastawayWilson.scr /menu`) for the story picker: a normal window with every story and a 1x/2x/4x/8x speed. Right-click `CastawayWilson.scr` and choose **Install**, keeping the `web` folder next to it. Settings (skin, pixel resolution, time of day) are stored in `HKCU\Software\CastawayWilson`.

The app icon (island, palm, Wilson and Forest) is `host/CastawayWilson/castaway.ico`, used for the .exe/.scr (`ApplicationIcon`), the window title bars (embedded resource, `AppIcon.cs`) and the installer (`SetupIconFile`). Its sources are `art/icon/castaway-icon.svg` (48 px and up) and `castaway-icon-small.svg` (16 to 40 px: no sun, cloud or ball, thicker outlines so Wilson survives at 16 px). After changing either SVG, render each size to PNG and pack them into the .ico (16, 20, 24, 32, 40, 48, 64, 96, 128, 256).

## Updates and releases

The screensaver updates itself from [GitHub Releases](https://github.com/ITMarco/castaway-wilson/releases). While it runs it checks the latest release at most once a day; if that is newer, it downloads `CastawayWilson-<version>-win-x64.zip` in the background, checks it against GitHub's SHA-256 digest, and swaps the new files in when the screensaver closes, so the next run is the new version. The settings dialog shows the version and has **Check now** and **Install**, plus a checkbox to turn automatic updates off. The update needs write access to the folder the `.scr` is in (not `C:\Windows\System32`) and a public repository, since it reads the releases without signing in.

To publish a release, push a version tag; `.github/workflows/release.yml` builds the package and creates the release:

```powershell
git tag v1.1.0
git push origin v1.1.0
```

**Runtime guard.** The host targets .NET 10 (LTS, supported until November 2028) with `RollForward=Major`, so it also starts on a newer major Desktop Runtime. `build.ps1` writes `runtime.txt` (the Desktop Runtime major the build needs, or `self-contained`) into the output and the zip. Before the auto-updater copies a staged update over an installed copy, it reads that file and refuses the update while the PC lacks that runtime, with a message pointing at the download page (`Updater.EnsureRuntimeFor`, `DesktopRuntime.cs`). The update stays staged and goes in on the next run once the runtime is there. Copies still on a .NET 8 host (v1.4.0 and older) do not have this guard: install the .NET 10 Desktop Runtime before they update.

The release carries two assets: `CastawayWilson-<version>-win-x64.zip` (what the auto-updater downloads; keep that name) and `CastawayWilson-<version>-setup.exe` (the installer for first-time users). `./build.ps1 -Version 1.1.0 -Zip -Installer` builds both locally.

### Code signing

Unsigned, Windows SmartScreen warns on the first download ("Windows protected your PC"). Signing is optional and off by default; nothing changes until it is configured.

- **Locally:** `./build.ps1 -Installer -Sign` signs `CastawayWilson.exe`, `.scr` and the setup.exe with `signtool` (Windows SDK). Give it a certificate in your store (`-CertificateThumbprint`, also for certificates on a token or in a cloud HSM that shows up in the store), a `.pfx` (`-PfxPath`, password in `$env:CASTAWAY_SIGN_PFX_PASSWORD`; fine for a self-signed test certificate), or Azure Artifact Signing (`-ArtifactSigningMetadata signing.json -ArtifactSigningDlib <path>\Azure.CodeSigning.Dlib.dll`, signed in with `az login`). The same settings can come from `CASTAWAY_SIGN_*` environment variables. `-SkipBuild` packages what is already in `dist`, so files can be signed between the build and the packaging.
- **Releases:** `release.yml` builds, signs the exe and scr with `azure/artifact-signing-action`, packages the zip and installer with `-SkipBuild`, then signs the installer. The signing steps run only when the repository variable `ARTIFACT_SIGNING_ACCOUNT` is set; the workflow file lists the variables and secrets it needs (OIDC sign-in, no password stored).
- **SignPath Foundation (applied 12-18, turned down 12-20 because the project is not yet well known; reapply once it has more stars and downloads):** free signing for open source. Until then releases are unsigned, and `release.yml` writes release notes that say so. `release.yml` also signs through SignPath when the repository variable `SIGNPATH_ORGANIZATION_ID` is set (see the workflow header for the other variables and the `SIGNPATH_API_TOKEN` secret). It uploads exe and scr as a workflow artifact, waits for the signed files, packages, then does the same for the setup.exe. The README's "Code signing policy" section is the policy page SignPath requires; keep it accurate.
- A signature does not buy instant SmartScreen trust: reputation builds up over releases signed with the same identity. EV certificates no longer skip that either.

### The installer

`installer/CastawayWilson.iss` is an [Inno Setup 6](https://jrsoftware.org/isinfo.php) script. `./build.ps1 -Installer` compiles it after publishing; if `ISCC.exe` is not found it installs Inno Setup with `winget install JRSoftware.InnoSetup` first. The `windows-latest` runner has Inno Setup preinstalled, and `.github/workflows/installer-check.yml` builds the installer on every push to `test` that touches `host/`, `installer/` or `build.ps1` (download it from the run's Artifacts).

- Installs **per user** (`PrivilegesRequired=lowest`) into `%LOCALAPPDATA%\Programs\CastawayWilson`, so no UAC prompt and the auto-updater can write to the folder. Do not switch it to Program Files.
- Keep `AppId` unchanged forever; it is how upgrades find the existing install.
- Checks for the .NET 10 Desktop Runtime (or a newer major) (registry, then `C:\Program Files\dotnet\shared`) and the WebView2 Runtime. A missing one is downloaded at the Ready page (Inno's download page; in a silent install, in `PrepareToInstall`) from Microsoft's evergreen links (`aka.ms/dotnet/10.0/windowsdesktop-runtime-win-x64.exe`, the WebView2 bootstrapper) and run in `PrepareToInstall`: the runtime with `/install /quiet /norestart` through `ShellExec` verb `runas` (one UAC prompt; setup itself stays per user, `PrivilegesRequired=lowest`; exit 3010 asks for a restart), WebView2 with `/silent /install` (per user, no prompt). If it is still missing afterwards (offline, UAC declined), setup offers the download page and carries on. The Ready page lists what will be fetched.
- The finish page runs `rundll32 desk.cpl,InstallScreenSaver`, the same as right-click > Install.
- Uninstall removes `web\` and the updater's `*.old` files, clears `SCRNSAVE.EXE` if it still points at us, and asks before deleting `HKCU\Software\CastawayWilson` and `%LOCALAPPDATA%\CastawayWilson` (settings, WebView2 data with the island's memory, logs, staged updates).
- Not code-signed, so SmartScreen warns on first run.

## Write an episode

New here? [Add a story in eight steps](#add-a-story-in-eight-steps) walks through it, with a ready-made prompt for an AI assistant. This section is the reference.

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
| `say`, `think` | `who`, `kind` (`zzz`, `grawlix`, `speech`), `icon`, `text`, `for` | `who: "forest"` lets the volleyball speak; `\n` in `text` breaks a speech bubble into lines |

| `dig` | `with` (`hands`: on hands and knees, or `shovel`: standing, the shovel turns up from nowhere), `for` | Creates and grows a hole in front of Wilson |
| `fetch`, `stow` | `what`, `from` (`case` or `pocket`), `back`, `lost` | Gear comes from somewhere (stash.js). `fetch` walks him to his briefcase by the palm, opens it and pulls the thing out (yes, even a shovel), then walks him back to where he was (`"back": false` leaves him there). Big gear (`shovel`, `bucket`, `paddle`, `axe`, `binoculars`, `flaregun`, `blanket`) is carried in his near fist until an anim uses it, and he keeps holding it after; the `rod` and `book` go into his hand as held props. Small things (`cig`, `phone`, `ketchup`, `tape`, `button`) come from his shorts pocket by default. `stow` puts it back; `"lost": true` just takes it away (dropped in the sea, confiscated). The lint flags any gear anim whose gear he wasn't carrying, and anything still carried at the end |
| `pickup`, `put` | `what`, `on`, `snap` | A `pickup` of a prop lying in view is a reach (stash.js `grabBlocks`): he walks over if it is out of reach, bends (or leans, sitting) and takes it at the bottom of the reach (`grab` anim, `GRAB_T`); something just beyond a sitting reach slides the last bit to his fingers. So don't put a `pickUp` anim before a `pickup` any more (a `wait` if the thing is still falling). `"snap": true` keeps the old instant pickup, for hand-overs. Props: `coconut` (the one from the painted palm), `shell`, `forest`, `stick`, `sprout`, `fish`, `boot`, `book`, `fire`, and for the stories `cutlery`, `bird`, `spit`, `button`, `lifeboat`, `hat`, `crate`, `sandwich`, `dinghy`, `sleigh`, `present`, `sack`, `ketchup`, `raft`, `chest`, `xmastree`, `xmasbox`, `fishbowl` |
| `drop` | `what`, `from` (anchor, point or `sky`), `onto` (anchor or point), `time`, `bounce`, `exit` | Ballistic arc that always hits its target. `exit` for a kick or throw off screen |
| `move` | `who` (`gull`, `crab`, `dolphin`, `hog`, `plane`, `shark`, or a prop), `path`, `time`, `grab`, `grabAt`, `exit`, `water`, `float`, `land` | Animals enter, act and leave along a smooth path. A swimmer with `water` (the sea's surface y) shows only above it and splashes as it breaks through; it never crosses the sand (it hugs the shore instead) unless `"land": true`. A prop rolls along the path; `"float": true` leaves it bobbing in the sea |
| `circle` | `who` (a swimmer), `around` (`"wilson"` follows him, or a point), `r`, `rTo`, `time`, `depth`, `speed` (turns a minute), `spin`, `water`, `untilAshore`, `exit` | A swimmer circles someone, passing in front of him and behind, never over the sand. `untilAshore` ends it when Wilson stops swimming; `exit` then swims off to that x |
| `attach`, `detach` | `who`, `to` | Crab on Wilson's nose, or with `"to": "wilson.seat"` on the seat of his shorts. `detach` drops it (it also knocks a crab off mid-leap, such as one bouncing off his nose guard) |
| `shake` | `who: "palm"`, `strength`, `for` | |
| `fx` | `kind` (`bonk`, `dust`, `feathers`, `rain`, `splash`, `pop`, `sparkle`, `stardust`, `unravel`), `at` | `unravel`: bandage strips bursting off in every direction |
| `show`, `hide`, `wait` | | |
| `together`, `then` | list of blocks | Run in parallel / in sequence |
| `cloud` | `size`, `storm` (0..1), `rain` (0..1), `at` (a point, or `home`), `pop`, `icon`, `trail`, `for` | Works on the thought cloud of a `think` block with `"keep": true`: grow it, darken it, make it rain, send it off, pop it. `icon` swaps the picture in it; `"trail": true` keeps the puffs back to his head while it is loose (a dream) |
| `weather` | `rain` (0..1), `dark` (0..1), `for` | A downpour over the whole scene: every drop at its own depth (near ones long, fast and thick, far ones short and thin, landing nearer the horizon, with a ring or splash where they land), the rain swelling and easing, heavier bands sweeping across, the wind gusting; dark storms flash with lightning |
| `palm` | `dry` (0..1), `for` | The palm parches (straw-coloured, drooping) and recovers |
| `flood` | `to` (island damage 0..100), `for` | The sea takes the island from the left, with splashes along the shore; pair it with a `set` of `island_damage` |
| `grow` | `what`, `to` (0..1), `for` | A prop growing in place, such as the `sprout` or the `fire` |
| `rise` | | Gets Wilson on his feet if the activity before left him sitting or asleep; does nothing otherwise |
| `nap` | `at` (x, default the palm's shade), `for`, `face`, `wake` | A whole nap in one block: walks there, sits down, sleeps with a Zzz for `for`, wakes and sits a moment. `"wake": false` leaves him asleep for the next block; already asleep, he just sleeps on. Run it in a `together` to have things happen while he sleeps |
| `fish` | `at` (x, default near the shore), `for`, `catch` (`fish`, `boot`, `nothing`, `random`, `none`) | A whole fishing trip: walks to the water, casts, watches the float for `for`, then a bite, reels in and lands `catch` (`random`, the default, is a fish about half the time; a fish adds 1 to the `fish` state). `"catch": "none"` stops after the cast and leaves the line out for the story's own `rod` blocks |
| `rod` | `hold: true` (prefer `fetch` with `what: rod`), `cast` (a point in the sea, or `null` to reel in), or `bite` (0..1) with `for` | The fishing rod in his hand, its line and float. `hold` puts it in his hand with the line in (do this before the `cast` anim). A `cast` flies the float out in an arc from the rod's tip (`ROD_FLY`, 0.6 s) and the block ends with the splash, so run it `together` with the `cast` anim, 0.36 s in, when the rod whips forward |
| `ship` | `x`, `near`, `speed`, `dir`, `which`, `livery` | Puts the ship on the horizon somewhere (`"L+12"`: just in from the left); `"dir": -1` sails it right to left (default 1, left to right; between stories each new ship picks a way at random); `"which": 2` is a second ship that only a story brings on (`ship2` for `tweak` and `say`, `"livery": "red"` for a red hull); `tweak` either with `tilt` (radians, bow up) and `sink` (0..1) to wreck it; `"near": true` sends it past much closer, big enough to wave at; `speed` (units a second) slows or holds it, and `tweak` with `"what": "ship"` changes it later. `say` with `"who": "ship"` gives it a speech bubble over the funnel (a horn blast: `"TOOT!"`) |
| `flare` | `text`, `time`, `height` | Wilson's flare gun (anims `aim`, `fire`) sends a red flare up; it bursts after `time` seconds and, with `text`, writes those words across the sky |
| `fireworks` | `from` (`ship` or a point), `count`, `for` | Rockets go up and burst in coloured sparks |
| `clock` | `time` (`day` or `night`) | Time flies: the scene turns to night or day mid-story, best behind a `fade`; the next story goes back to the real clock |
| `tweak` | `what` (a prop, an animal or `wilson`), any values, `for` | Numbers ease over `for`, anything else is set at once: `{ "what": "wilson", "fat": 1, "for": 3 }`, `{ "what": "dinghy", "inflate": 1, "for": 4 }`, `{ "what": "wilson", "flush": 1 }` (his head goes red), `{ "what": "shark", "bite": 1 }` |
| `board` | `what` (a boat prop or the `sleigh`, or `null` to get out) | Wilson sits in it and goes where it goes (on the grand raft `ark` he stands at the wheel, and shrinks with it as it goes out to sea) |
| `hat`, `fade` | `kind` / `to` (0..1) | Swap his headwear mid-story; fade the screen to black and back |
| `set` | `values` | Change the island's state: `{ "do": "set", "values": { "crabs": "hostile", "bonks": { "add": 1 } } }` |
| `if` | a condition, `then`, `else` | `{ "if": { "pinches": ">0" }, "then": [...], "else": [...] }` |

A `think` bubble is a comic cloud with a trail of shrinking puffs. It is built to act in a scene later: the bubble object exposes `box` (where the cloud is), `free = { x, y }` lets it drift loose from Wilson's head to that spot, and `rain` (a chance per frame, such as 0.5) makes it rain on whatever is under it.

Anchors usable in `at`, `onto`, `from` and paths: `wilson`, `wilson.head`, `wilson.nose`, `wilson.mouth`, `wilson.eye`, `wilson.belly`, `palm`, `palm.top`, `cloud`, `anvil`, `hole`, `shore` (where the sand meets the sea on the left), any prop or animal name. A point on the beach is kept on the sand when the island is smaller; add `"sea": true` to a point meant to be in the water.

The phone (`phone`) shows a `screen` (`boot`, `nosignal`, `search`, `wifi`, `sos`, `update`, `restart`, `battery0`, `dead`, `video`); `tweak` its `zoom` (0..1) to blow the screen up in a balloon beside it, and its `progress` (0..1) to type the SOS or count through the 247 updates. A dolphin can carry it (`move` with `grab`).

The cigarette (`cig`, picked up from nowhere; `tweak` `lit`) smokes while lit, the `smoke` anim draws on it and breathes out, and `cough` coughs it up; a crab with `"cig": true` has one in its mouth, and with `"puff": true` blows smoke rings.

His face: `{ "do": "expression", "is": "happy" }` (or `sad`, `angry`, `surprised`, `exhausted`; `null` clears it; add `"for": 3` to make it pass). Each sets his eyes and mouth over the art, and angry also flushes him red and lets off steam, exhausted makes him sweat and pant, and sad lets a tear fall. With none set, some animations bring their own face (`ANIM_EXPRESSION` in `web/js/expressions.js`: happy eating or cheering, sad crying, surprised when startled). An animation's own closed eyes or open mouth still win.

Mermaids and the sea god (`web/js/mermaids.js`): `mermaids` (an animal: `tweak` `view` 0..1 opens the binocular view of them up close, `peek` 0..1 raises the sea god in that view, `dive` sends them under) sit on a rock out at the horizon; `poseidon` (`rise` 0..1 out of the sea, `wag` his finger, `reach` 0..1 for the binoculars at Wilson's eyes, which he takes) can be put anywhere in the sea with `move`. The `peerEmpty` anim is `binoculars` with nothing in his hands.

A quick change behind the palm: `{ "do": "change", "into": "firefighter", "side": -1, "for": 3.2 }`. Wilson ducks behind the trunk, arms, legs, a shirt and a sock fly out on either side (some clothes are flung up and land on the sand), and he steps out on `side` (-1 left, 1 right) wearing `into`; `"into": null` puts him back in his own clothes. An outfit is a name from `OUTFITS` in `web/js/outfits.js` (`firefighter`, `doctor`, `chef`, `lifeguard`, `police`, `sailor`) or an object of its own: `coat` (shirt colour, shading kept), `stripes` (reflective bands), `hat` (any headwear kind, plus `firehelmet`, `headmirror`, `chefhat`, `cap` with `hatColor`, `bandage`), `tie: false`, and `extra` (`stethoscope`, `badge`, `apron`). Use it now and then where a scene calls for it. `testwilson.ps1 -Outfit doctor` dresses him in that outfit wherever an episode changes.

The raft (`raft`, `web/js/raft.js`): a log raft with his old office shirt for a sail and his tie as a pennant. `show` it on the beach (`"at": [105, 133]`), then `tweak` it, all 0..1: `burn` (the sail catches first, flames spread along the deck past 0.3; up to 1.4 for a flare-up), `sail` (how much sail is left, burning away from the bottom), `char` (the wood goes black), `fall` (the mast topples to the right and comes to rest on Wilson's head when he is within reach) and `ash` (it slumps into a smouldering heap). It glows at night while it burns, smokes, and is put away with the scene. To build it on screen, the cartoon way: set `"building": true` on it and `show` it (it stays hidden), tweak `cloud` to 1 (a rolling dust cloud with a hammer, a saw, a log, a foot and stars flying out, and a KLONK now and then), hide Wilson in it with `{ "do": "tweak", "what": "wilson", "away": true }`, wait, then set `building` back to false, bring Wilson back and tweak `cloud` to 0.

The treasure chest (`chest`, also in `web/js/raft.js`): `show` it at the `hole` after a `dig`, then tweak `rise` (0 in the hole, only the lid showing, to 1 up on the sand), `open` (the lid swings back, it glows gold, hardware inside) and `pull` (a log far longer than the chest slides up out of it). Used by `raft-fire`.

The wreck and the grand raft (`web/js/wreck.js`, used by `wrong-way-wilson`): the `flotsam` prop is a beach-load of wreckage (doors, planks, barrels, a lifebuoy, a crate and a ship's wheel). `show` it anywhere (each piece knows where it comes from and where it lands), then tweak `wash` (0..1: the pieces drift in from the wreck one after another, smaller out at sea, and slide up onto the sand) and `take` (0..1: they vanish one by one into a building cloud). The `ark` is the grand raft: cabin doors for a deck on two barrels, a plank bowsprit, a striped awning for a sail and a ship's wheel at the stern. It is built like the `raft` (`building`, `cloud`; the cloud is 1.5 times bigger), works out for itself whether it is afloat or aground, faces the way a `move` takes it and gets smaller towards the horizon (Wilson too, when he has boarded it). Tweak `wheel` (radians) to turn the wheel, `steer` 0 to let him turn round (to wave) and 1 to face forward again, and `chair` 1 to have him sit up front, leaning on the mast. Anims `push` (shoving something along, with `walk` and `"anim": "push"`) and `steer` (both hands on a wheel).

The pirate galleon (`web/js/galleon.js`, used by `ghost-galleon`; the header lists every field): the `galleon` prop is a three-masted cartoon galleon drawn and rigged entirely in code, broadside on the horizon. Hull with stern castle, planking, wales, gold trim, gunports with lids and cannon, stern gallery, anchor, beakhead and bowsprit; fore and main masts with course and topsail on swaying yards, mizzen topsail and spanker, two jibs; shrouds with ratlines, stays, backstays, lifts and braces that sag and sway; a Jolly Roger and two pennants made of shaded cloth strips with travelling folds; a lookout in the main top with a spyglass. She heaves and pitches on the swell (`galPose`), the masts whip against the pitch, the sails belly with her speed and flog when she has no way on, and she throws a bow wave and leaves a wake (worked out from how fast she really moves, so a `tweak` of `x` works as well as `speed`). Block `{ "do": "galleon", "from": "L-75", "x": "sea", "for": 15 }` glides her in; `"sea"` is the open water left of the beach on any screen shape (on a narrow screen or a close zoom she is drawn smaller, `k`). Tweak `ghost` 0..1 for the curse (drowned green hull with sprung planks and a rim light, see-through tattered sails with holes, green lanterns, stern windows, gunports and painted skull, wisps, light down the water, fog, a green flash as it takes hold, and the sails fill with no wind), `gloom` (the whole scene goes dark teal; follows `ghost` unless set), `fade` 0..1 (she melts into the fog) and `lit` (her ordinary lanterns, lit by themselves at night). `bubbleAnchor('galleon')` speaks from over her mizzen top. Her glow, fog and gloom are drawn after the weather tint (`drawGalleonGlow`) so the green burns through, and while the curse is on the pixel look's palette gets her greens (`GAL_PALETTE`, `galleonPaletteOn` in `lut()`). No ambient visitors spawn while she is on screen. `tools/qa/galleon-sheet.js out.png [day|night] [fresh|pixel]` renders her under sail, hove to and cursed at four moments each.

Weather and wildlife (`web/js/wildlife.js`, header lists every field): the `hive` prop hangs itself under the palm's crown (`drip`, `buzz` 0..3, `jab`; once `hive` is set in the state it stays there), the `shell` takes `honey` (0..1, filled by the drips when held under the hive), `bee` and `swarm` animals (`sting`; `chase` follows his head, `giveup` drifts off), a `butterfly` animal (`perch`: `nose`, `head`, `hand`, `forest`), a `raincloud` animal (`rain`, `size`: it rains on whatever is under it) and a `rainbow` prop (`show`), a `whale` (tweak `play: "surface"` with `at`), a story `pod` of dolphins (tweak `play`: `come` leaps in towards the island, `go` leaps away), and for the turtle saga the `turtle` animal, a skeletal rig in `web/js/turtle.js` (carapace with scutes, neck and head with jaw and blinking eye, jointed front and rear flippers, tail; it swims below its `water` line, crawls whenever it moves on land, and tweak `pose`: `pit`, `chamber`, `lay`, `cover` for the nesting phases, plus `sink`, `tear`; it comes ashore with `move` `land`; `tools/qa/turtle-sheet.js` renders every phase frame by frame), the `nest` (`hole` for the chamber being dug, `eggs`, `cover`, `mound`, `hatch`) and the `hatchlings` (`go` 0..1, they run for the sea). `tweak` `wilson` `swell` (0..1) reddens his stung behind; it fades by itself over a few minutes. **Sore seat:** while the state `sore_seat` is above 0 he can't sit: the first sitting anim in an episode makes him sit, hit the sand and shoot back up (`sorePose`, hooked into `updateWilson`), after that he does it standing; every special that finishes takes one off (`soreSeatTick` in `finishEpisode`). Anims: `poke`, `cradle`, `lick`, `yowch`, `rubSeat`, `sneeze`, `sneezeSit`, `crossEyed` (eyes `cross`), `catchFly`, `cupped`, `palmUp`, `drink`, `shoo`. Think icons: `honey`, `butterfly`, `turtle`, `firefly`, `soup` (turtle soup) and `nosoup` (crossed out). The second batch lives in `web/js/wildlife2.js` (hooked in from wildlife.js): a `pelican` animal (tweak `stand`, `full`; a `move` with `grab: "fish"` swallows the fish into its pouch), a story `hermit` crab (`shell`: `whelk` | `coconut` | `none`, `hide`, `shed: true` leaves the old whelk lying where it was; next to the `shell` prop with `shell: "coconut"` it moves into the half coconut), and `blownhat` (show it at `wilson.head` just before a `hat` block takes his hat off; it remembers which hat; `ride: "hermit"` puts it on the crab; tweak `wilson` `rehat: true` puts it back on his head). `hat` (what he wears now) is a condition key for `requires` and `if`. Batch 3 (same file): a story flock `migrants` (tweak `play`: `come` lands them in the palm, `wilson` puts four on his head, shoulders and hand, `go` scatters them) and a `seaturtle` prop he can `board` (move it with `float: true` along y about 135; `sink` 0..1 takes her under, rider and all; he faces the way she swims). Forest lying on the sand is nudged aside by a turtle or crab walking into him, and the `clear` block (`{ "do": "clear", "what": "forest", "from": [80, 124], "to": 157 }`) has Wilson kick a prop out of a stretch of beach a story needs, only if it is lying there.

The palm can be cut down: the `chop` anim swings the axe level, two-handed, from behind his shoulder into the trunk (each stroke shakes the palm, throws chips and deepens the notch, `W.palm.notch`), `tweak` `palm` `fall` (0..1) topples it into the sea, `gone` takes it away leaving the stump, and `grow` (0..1) grows it back from a sapling. The fire takes `big` for a bonfire, and the `signal` anim waves a blanket over it to send up puffs of smoke. The forester (`ranger`, poses `stand`, `walk`, `wave`, `scold`, `plant`, `water`, `tip`; `carry` a `sapling` or `can`) arrives in his boat (`rangerboat`, `dir` 1 or -1) and rides it while `boat` is set.

Any `for` can be a range, `"for": [3, 6]`, and any x a stretch, `"to": { "random": [100, 190] }`: picked each time the block starts, so everyday activities never look quite the same. `drop` with `"catch": true` lands the prop in Wilson's hand. Extra anchors: `wilson.hand`, `wilson.seat` (the seat of his shorts), `bob` (the fishing float).

The nose guard: `{ "do": "tweak", "what": "wilson", "noseGuard": 1, "for": 0.6 }` ties half a coconut shell over his nose (back to 0 takes it off; every episode starts without it). The `taunt` anim has him bent over, wiggling his behind at whoever is behind him.

`think` icons: `coconut`, `x`, `rain`, `heart`, `brokenheart`, `drumstick`, `boat`, `naughty` (Santa's naughty list), `medic` (a red first-aid cross), `xmas-palm` (a decorated palm), `xmas-dream` (Santa in the snow), `xmas-snow` (just the snow), or any short text (a word longer than three letters shrinks to fit the cloud).

Christmas (`web/js/santa.js`): the `sleigh` is a prop, so `move` flies it along a path; it turns to face the way it goes, tilts as it climbs and dives, and leaves a trail of golden `stardust` in the sky. Four reindeer pull it, Santa sits up front (`say` with `"who": "santa"` gives him a speech bubble), `cargo` shows the sack of toys in the back, and `board` puts Wilson on the back seat. The `present` comes down on its own `chute` (0..1); `open` throws its lid off and `hat` (0..1) raises a Santa hat out of it. The `sack` has a `chute` too, `wiggle` (0..1) for something inside that wants out, `worn` to have Wilson stand in it up to his waist (it follows him; the `sackHop` anim hops along in it) and `empty` for the crumpled heap he leaves. `"hat": "santa"` is his Santa hat; once `santa_hat` is set in the state he wears it in about half the December episodes.

The Christmas palm (`web/js/xmas.js`, used by `xmas-palm`): `show` the `xmastree` prop and `tweak` it to decorate the palm. Everything is drawn in the palm's own frame, so it sways with it, and fits both the day and the night palm. `lights` (0..1) feeds a string of fairy lights along two loops across the fronds, with the rest of the string running down to Wilson's hand while it goes up; `baubles` (0..6) hangs baubles on the frond tips, and the fraction is the next one flying up from his hand (tweak 2 to 3 over 0.7 s for one throw, with the `windUp` anim); `star` (0..1) throws the star up to the top and `tilt` (radians) leaves it crooked; `tinsel` (0..1) winds gold tinsel up the trunk (the trunk's width is read off the art); `on` (0..1) lights the bulbs (a soft glow at night) and `flicker` (0..1) makes them stutter. The `xmasbox` is a cardboard box with XMAS on it: `show` it at the `hole` after a `dig`, then tweak `rise` and `open` like the chest. `claus` is Santa on foot (an animal, Wilson's height, drawn in front of the thought clouds so he can step out of one): `move` him along a path (his legs walk as he goes, and he trails stardust off the ground), `pose` `walk`, `stand`, `carry`, `bend`, `shh` or `wave`, `"carry": true` keeps the `present` in his hands until it is set to false (it stays where he put it), and `say` with `"who": "claus"` gives him a bubble. The `fishbowl` is a prop with a goldfish swimming in it; `pickup` carries it in his hand, and on the `present`, `bowl` (0..1) lifts it up out of the box. The anchor `cloud` follows a loose cloud (`at`) too.

Forest's debut (`web/episodes/washed-up.js`): the `forest` prop has `face` and `hair` (0..1, both 1 normally): `tweak` them from 0 to paint his face on from the top down and grow his tuft of grass. The `ketchup` sachet is a prop (`pickup` takes it from nowhere into his hand; `tweak` `squeeze` 0..1 flattens it as it empties). Anims `patPockets` (patting his shirt for something useful) and `paint` (bent over, dabbing).

The injured gull (`web/episodes/doctor-on-call.js`): `tweak` the `gull` with `sit` (1: on the ground, wings folded, its feet on the point you `move` it to), `float` (sitting on the sea instead, bobbing, no legs), `hurt` (0..1: the near wing hangs down to the sand), `daze` (0..1: spinning eyes and a ring of stars), `bandage` (0..1 straps the wing to its side, 1..2 keeps wrapping until it is a mummy with a bill), `hop` (true: bounces as it moves) and `tilt` (radians, tips it over about its feet). `sit: 0` puts it back in the air. Every episode starts with a plain flying gull. The tape roll (`tape`, `pickup` takes it from nowhere, his coat as far as anyone can tell) runs a strip to an animal with `"line": "gull"` on a `tweak`, sagging until `taut` (0..1) pulls it straight; `"line": null` cuts it. The `bandage` headwear (`{ "do": "hat", "kind": "bandage" }`, or an outfit with `"hat": "bandage"`) is a head bandage with a sticking plaster; `"into": { "hat": "bandage" }` on a `change` puts him back in his own clothes with it on.

The goldfish and its stories (`web/js/goldfish.js`, used by `the-great-escape`, `fish-out-of-water`, `the-rival`, `mermaid-connection`, `bowl-cam`; all need state `goldfish`, which `xmas-palm` sets). The `fishbowl` can drift in the sea: `move` it with `"float": true` and it rides low, the top of the glass above the water in a ring of foam (`drawFishbowl` in xmas.js; its `water` is then `true`, not a fill level). The `fishbowl` prop now draws its own fish (`fishbowl()` replaces the one in xmas.js); the bowl is see-through: whatever is drawn behind it (Forest, Wilson, the sea) shows through the glass, gently magnified under the water line with a slight wobble, and tinted by the water (`bowlLens`, `BOWL_MAG`); its outline is an ink ring, not a filled disc. Since it is drawn after Wilson, it is always in front; `tweak` it with `empty` (true: the fish is out), `water` (0..1, below about 0.2 the fish flops on the bottom), `slosh` (0..1, rocks the water and spills it over the rim past 0.45), `pose` (`swim`, `stare` with `side` -1/1, `spin`, `push` with `pebble` 0..1, `top`, `shake` (a fin out over the rim for a handshake), `gulp`), and `mood` (`happy`, `love`, `laugh`, `scared`, `gasp`, `sad`, `smug`, `angry`). Out of the bowl the fish is an animal, `goldfish`: `move` it (with `water` it is faint under the surface and splashes where it breaks through; `land: true` lets it leap over the beach), `mood`, `flop`, `size`. `say`/`think` with `who: "goldfish"` (bowl or free), `"mermaid"` or `"gull"`. Speech bubbles with a picture: `say` with `icon` `blub`, `blubq`, `blubheart`, `blublaugh`. New thought icons: `prison`, `aquarium`, `freedom`, `plan`, `bowlheart`, `fishdinner`, `net`, `hatful`, `shark`. Also here: `mermaid` (an animal close to the shore: `tweak` `visible`, `x`, `y` (the waterline), `which` (`copper`, `blonde`, `dark`), `rise` 0..1, `wave`, `laugh`, `slap` 0..1 for a tail slap), the landing `net` (briefcase gear: `fetch`/`stow`; `W.wilson.netCatch = "gull"` puts the gull in the bag), the `hunter` outfit (blaze-orange cap and vest), `hatful` (his captain's hat upside down in his hand: `state: "held"`, `fill`, `pour`; pair with `hat` `hair`), `reed` (pick it up, `blowReed` blows bubbles down it into the sea, or into the bowl with `W.wilson.reedInto = "bowl"`), `morsel` (a drumstick of roast gull: `show` it at the bird on the spit while you `tweak` the `bird` `torn: true` (its near drumstick gone), then `pickup` it; `eaten` 0..1 nibbles it down to the bone), `tweak wilson` `cup` (water in cupped hands, drains as he runs) and `wetHead` (water running off him). New anims: `netReady`, `netSneak`, `netSwing`, `netHold`, `netShake`, `cup`, `cupRun`, `scoopUp`, `pour`, `hatOn`, `bowlKneel`, `shakeFin`, `bowlPeer`, `blowReed`, `sprawl`; new reach targets `bowl`, `reed`, `hatTop`, `cup`, `cupFar` (`fishReach`). The spit takes `bare: true` to roast something other than the hog; a bird resting on the spit is drawn with it, behind Wilson. Loose feathers (`fx` `feathers`) are drawn by `drawFeather` in scene.js: a curved shaft with a bare quill, a white vane with barbs, a split and a grey tip, see-sawing as they fall.

The bowl cam (`bowlcam` prop, `drawBowlCam`): a whole-screen view from inside the bowl, opened through an iris from the bowl. `tweak` `state: "rest"`, then `on` 0..1 (the iris), `face` 0..1 (his face coming up to the glass), `fx`/`fy` (where it is), `expr` (`stare`, `grin`, `puff`, `o`, `tongue`, `shock`, `kiss`), `tap` 0..1 (a finger on the glass, TOK), `kiss`/`smudge`, `blow` 0..1 (the fish blows one big bubble), `recoil` 0..1, and for the fish `fishX`, `fishY`, `fishDir`, `mood`. His face is the full-resolution head from the castaway picture (`web/art/closeup.js`, made by `node tools/qa/make-closeup.js`, rerun it after the art changes), with his face parts drawn over it, bent by a strip-warp fisheye (`bulge`).

Two more goldfish stories (`web/js/goldfish2.js`, used by `the-upgrade` and `fishing-ethics`; both need state `goldfish`):

- The `palace`: the goldfish's luxury home, a brass porthole standing in half a giant coconut shell, with a sandcastle, a treasure chest, weed and a DELUXE plaque. Build it like the raft: `tweak` `building: true`, `show` it, `tweak` `wilson` `away: true` and `cloud` 1 (the same cartoon cloud, `drawBuildCloud`), then `building: false` and `cloud` 0. `tweak` `fish` (true: the fish is inside; hide the `goldfish` animal at the same moment and set `fx`/`fy` to where it lands), `pose` (`look`, `sulk` with `side` -1/1, `swim`, `spin`), `mood`, the extras `parasol`, `bubbler`, `disco` (each 0..1), and `guest` (true: a blue sea fish lives in it). `move` it along a path out over the sea and it goes under (`palaceSink`), cut off at the surface. `say`/`think` with `"who": "goldfish"` find the fish in the palace (`palaceFishAnchor`).
- The `fish` prop takes `size` (1 the usual, 0.6 a tiddler, 1.45 a whopper); it is set back to 1 with the scene.
- `cocodinner`: half a coconut with its white flesh, food for the `eat` anim (it takes bites, 0..5).
- New thought icons: `palace` (his idea), `cousin` (the goldfish's family photo with the fish he just caught), `cocodream` (a coconut on a plate).

Three adventures (`web/js/adventures.js`, used by `message-in-a-bottle`, `storm-night` and `seagull-heist`):

- The `bottle` prop: green glass with a cork and a rolled letter inside. It floats (`move` with `"float": true`), lies on the sand, flies (`drop`), is held neck up in his fist and rides on a dolphin's snout (`move` the dolphin with `"grab": "bottle"`). `tweak` `cork` (1: out), `scroll` (0..1, the letter sliding out of the neck) and `tilt` (radians, held). It glints now and then so it catches the eye on the water.
- The `letter`: the bottle's letter blown up in a balloon beside it (or beside his hand), like the phone's zoom. `tweak` `zoom` (0..1), `page` (`pizza`: the takeaway flyer; `sos`: his SOS, island doodle included; `return`: the SOS with a stamp), `fine` (0..1, a magnifier slides over the small print), `ink` (0..1, the SOS written out left to right) and `stamp` (0..1, RETURN TO SENDER slammed on).
- Help Wanted and Deja Vu (`bottle-help`, `bottle-deja-vu`): the bottle takes `empty` (true: nothing inside, no scroll drawn), and the letter has a `help` page: HELP!, a map of the island with an X out in the ocean (`mark` 0..1 draws the X with a ring after the rest), and his signature, which `fine` puts under the magnifier. State `help_sent` links them: Help Wanted needs it false and sets it, Deja Vu needs it (and `played: bottle-help`) and clears it, so the pair can come round again. A `fetch` of a prop that is not gear (here the `letter`) just puts it in his hand.
- Weather `wind` (0..1, on the `weather` block) slants the rain and bends the palm over. `fx` `bolt` is a lightning strike from the sky to `at`, with a flash and sparks; `"from": "cloud"` and `"small": true` make it a little zap out of his own (kept) thought cloud.
- The `leaf`: a palm leaf. Held it is an umbrella over his head (anim `umbrella`, arm up, wobbling in the wind); `flip` (0..1) blows it inside out. Loose it tumbles along a `move` path.
- `tweak` `wilson` `soot` (0..1): his head scorched black, smoking gently. Pair it with `"expression": "surprised"` so the whites of his eyes show.
- `gull2`: a second gull, the same bird (`move`, `tweak` `sit`, `hop`, `dir`; `say`/`think` with `"who": "gull2"`). Any gull takes `mask: true` for a burglar's mask, and `ride: "trap"` with `seat` (-1..1) to sit on top of the crate and go where it goes.
- `swag`: his captain's hat in a gull's bill (set its `state` to the gull's name, and `hat` `hair` on Wilson); `drop` it back onto `wilson.head`, or `worn: true` to put it on the gull's own head.
- The `trap`: a big upturned crate. `show` it, then `tweak` `push` (true: it slides along in front of him, for `walk` with `"anim": "push"`), `prop` (0..1 propped up on a stick; back to 0 in 0.15 s for the SLAM), `string` (true: a line from the stick to his hand), `lift` (0..1, him lifting an edge), `over` (true: it sits over Wilson, who should be `away`, and goes where he walks, only his feet showing) and `rattle` (0..1, something inside wants out).

When the island is damaged (`island_damage` > 0), x positions in scripts between the old left edge and the palm are squeezed onto the sand that is left, so every episode still fits on a smaller island. A damaged island lasts only for the session it happened in: every start (screensaver, `.exe`, browser) begins on the whole island and clears a saved `island_damage` (`initialState` in `web/js/story.js`), so the putting-right stories only follow a drought in the same session. `?state=island_damage:50` still starts damaged.

### The island remembers

Episodes leave things behind. `W.state` holds the island's memory (a damaged island, an angry crab, how often Wilson has been bonked); the keys and their starting values are listed in `STATE_DEFAULTS` in `web/js/story.js`, and an episode may add its own. `set` blocks change it, `if` blocks and `requires` read it. The state is saved (in the browser's local storage, which the `.scr` keeps in its own WebView2 folder) when an episode finishes, so an episode cut short by the screensaver closing leaves no trace and simply happens again later. With `?ep=` or `?state=` in the URL, and in the Control Panel preview, nothing is saved.

A condition is an object whose tests must all pass: a value (`"crabs": "hostile"`), a list of allowed values (`"weight": ["overweight", "enormous"]`), a comparison (`"island_damage": ">0"`, `"palm": "!=missing"`), what has played before (`"played": "crab-theft"`, `"unplayed": [...]`), a fact about the world (`"time"`, `"tide"`, `"season"`, `"holiday"`, `"month"`), or, in `if` blocks, `"chance": 0.4`. An `if` can also carry a `"variant": "name"` label: normally it does nothing, but with `?variant=name` in the URL (`testwilson.ps1 -Variant name`) every labelled `if` with that name passes and every other labelled one fails, whatever their chance, so each branch of a story can be tested on demand.

### Everyday life and stories

Like the old screensavers, the island runs on two kinds of episode. **Everyday** activities (`"kind": "everyday"`, in `web/episodes/everyday.js`: a stroll, fishing, a cookout, a nap, reading, digging, a coconut snack, keeping fit, jumping and waving at a ship that passes close by, a word with Forest, stargazing; and the deliberately uneventful ones in `web/episodes/island-life.js`: sitting in the shade of the palm, watching the waves, a long night doze) are short, have no title card, and follow on from wherever Wilson is; they start with a `rise` block and should leave nothing lying about (what they do leave is tidied away). They chain loosely through the state: a coconut on the head makes him grumpy, which lets Blame It on Forest play. Everyday activities that are plain island life carry `"quiet": true` (stroll, fishing, nap, cookout, reading...); the other everyday ones (a crab rematch, a butterfly, a pelican) are **little stories** without a title card. The scheduler follows Marco's cadence (12-19, `SMALL_RUN`, `SMALL_GAP`, `STORY_GAP` in `story.js`): a **special** (a story with a title card that sets up its own scene), then 30 to 60 s of quiet island life, a little story, 30 to 60 s, a little story (two to four of them in all, at random), then 60 s, then the next special, and round again. Every wait is timed from the END of the last story and filled with quiet activities, at least one, chosen near the end of a wait to fit the time left (by how long each took last time; `GAP_SLACK`, 10 s, early is close enough). `?gap=1` (minutes; testwilson `-Gap`) sets every wait to that, `?gap=0` drops them; the I key's panel shows what comes next and how long until then. A new everyday activity that is just life should get `"quiet": true`, or it counts as a story. `?gap=1` sets the gap to one minute for testing, `?gap=0` drops it; the I key's info panel shows how long is left. Everyday activities are followed by a breather of one to four seconds. "Urgent" specials (putting a washed-away island right) still come after one activity.

**Sitting against the palm.** Wilson's back meets the trunk at `PALM_LEAN` (11) units left of `PALM_BASE.x`, facing left. The trunk is about two units further left at night than by day (different paintings) and does not move when the island floods, so never write a sitting spot by the palm as a number: walk to `"palm"` with `"offset": -11`, or use `nap` without `"at"`. Older scripts that walk to a number between 145 and 168, face left and sit are pointed at the palm when they load (`leanOnPalm` in `director.js`); a `sitDown` facing left within 27 units of the trunk shuffles back against it; a `place` with a sitting anim near it snaps to it; and a `clock` block keeps him against the trunk when the painting changes. A quiet sit further out on the open sand (facing left, between 26 and `OPEN_SIT` (62) units from the trunk, with nothing else there) goes to the palm too (`openSit` / `sitAtPalm`): if Forest is right there he picks Forest up, carries him along and puts him down in the same place relative to himself, and Forest in his hands is always put down beside him before he sits. Sits that are meant stay where they are: by the fire, the goldfish bowl, a crate, a lantern, a heart in the sand, an animal, at the water's edge watching the sea (further than `OPEN_SIT`), in the water, and falls and reactions (flop, eek, triumph). Write new sits at the palm (`"to": "palm", "offset": -11`) unless the spot is the point.

**The stone.** Wilson never walks through the stone (`W.anvil`). Wherever his feet are over it he stands on its top (`rockHeight` in `sprites.js`, `updateClimb` in `wilson.js`, kept in `g.climb`, which lifts his rig and his shadow), so any walk, run, hop or shuffle goes up and over it. A `walk` or `place` to a number (or `random`) that would leave him standing on it stops him beside it instead, on the side he comes from (`offRock` in `director.js`); walks to a prop or named spot keep their target. Add `"rock": true` to a walk or place to stand on it on purpose. Not in the sea, on a ride, away, or in the air.

A scene change fades through black: when the clock has turned to night or day, when the tide has turned, before some specials at random (`FADE_CHANCE` in `world.js`) and before any episode with `"fade": true`. After a fade an everyday activity finds Wilson somewhere new (asleep under the palm, at night).

Layers that run on their own and overlap with whatever Wilson is doing:
- **Time of day** follows the clock (or the D key).
- **Tide** follows the clock too, low a third of the time. Low tide is the painting's own beach pushed outwards: a copy of the painted island, stretched about its middle (`TIDE_STRETCH` in `island.js`), shows round the front and the ends of the real one and fades out behind it (`TIDE_BACK`), so the wider beach has the painting's own sand, shallows and surf and nothing runs through the palm or the rocks. On a washed-away island it starts right of the flood's new beach. `?tide=low` or `?tide=high` fixes it.
- **Season and holidays** come from the date (`?date=2026-12-24` pretends): episodes can require `"season": "winter"` or `"holiday": "christmas"`.
- **Calendar days** (`web/js/holidays.js`, episodes in `web/episodes/calendar-days.js`, both `"calendar": true` so the scheduler only plays them on their day): on 25 December `christmas-day` plays all day in stretches of 150 to 240 s (so day and night still turn), with no title card (`"card": false`): snow falling (`W.snow.fall`) and lying on the sand (`W.snow.cover`, painted from the island's land mask) and on the tops of the palm's fronds (`drawPalmSnow`, called from `drawPalmArt`), the palm decorated (the `xmastree` prop from xmas.js, fully done), the `BE BACK AFTER CHRISTMAS` sign (`W.sign`), and Wilson, Forest and the briefcase gone (`g.away`, `W.stash.hidden`). From `NYE_BEFORE` (180 s) before midnight on 31 December until `NYE_AFTER` (15 min) past, by the real clock, `new-years-eve` takes over at once (`updateHolidays` checks four times a second and cuts short whatever is on): night, Wilson sits against the palm, the countdown is drawn in the sky (m:ss, the last ten seconds big and shouted), and at midnight fireworks start from just over the horizon, four a second for two minutes then about two, with `HAPPY <year>` every 28 to 45 s (the year comes from the clock). Blocks: `christmasAway` and `newYear`, added through `EXTRA_BLOCKS` (director.js), the hook for blocks that live in another file. Played from the story picker outside its moment, `new-years-eve` is a rehearsal on island time: a 30 s countdown and two minutes of fireworks. `realNow()` (core.js) is the clock these use: `?now=2026-12-31T23:57:00` (testwilson `-Now`) starts it at that moment and it runs on from there.
- **Visitors** come and go every 20 to 45 seconds: a gull crossing the sky, a dolphin leaping far out, a plane, and the weather and wildlife of `web/js/wildlife.js`: butterflies, a hermit crab on the sand, fireflies (night), a whale (far out, or close in with a big blow from its blowhole), a pod of dolphins leaping past, a turtle surfacing, flying fish, a V of birds, shooting stars (night), a rain shower out at sea with a rainbow after (day), gusts that bend the palm, and from `web/js/wildlife2.js` jellyfish (`jelly`), a `starfish` at the waterline, a far-off `thunder`storm, a `fog` bank, a `mirage` (day), shore birds (`waders`, day; they fly off when Wilson comes close), an `octopus`, a `waterspout` and migrating swallows in the palm (`migrants`; they leave when the palm is shaken). A `VISITORS` entry may bring its own `spawn`, `update` and `draw` (and `front: true` to be drawn in front of Wilson, `day: false` for nights only); the front ones and the weather wait for everyday life. `?visitor=whale` (any kind, `testwilson.ps1 -Visitor whale`) sends that one first. Once Doctor on Call has set `mummy_gull`, the taped-up gull sometimes drifts past far out at sea, during everyday activities only (`VISITORS` in `island.js`, a `when` test per visitor).
- **Rain on the lens** (`web/js/lens.js`, drawn last in `render()` over everything, pixel skin included): when `W.weather.rain` passes 0.45 (Dark and Stormy, Fish out of Water) or a story's storm cloud pours more than 2 over the island (The Drought), the glass gets wet from the inside. Drops land and merge; big ones become runners that stick, slip and run down at their own speed, swallow the beads in their way and leave a fading wet trail; each drop shows the scene behind it upside down and squeezed, with a dark rim, a caustic and a glint (one sprite, `lensSprite`). The whole view gets a soft haze and a slow sideways ripple. It wets in a few seconds and dries over about half a minute (`LENS.wet`). `?lens=1` (or any 0..1, `testwilson.ps1 -Lens`) forces it.

### What plays next

The scheduler in `web/js/story.js` picks the next episode at random, by `weight`, from those that may play now. Episode fields it reads, all optional:

| Field | Meaning |
| --- | --- |
| `weight` | How likely it is picked, compared with the others that may play (default 1) |
| `time` | `day` or `night`: only then |
| `requires` | A condition that must hold |
| `once` | Plays only once, ever |
| `saga`, `part`, `sagaTitle` | A story told in order: part 2 waits for part 1, each part plays once, and two parts of one saga never play back to back |
| `rest` | Sit out this many others of its kind after playing (default 2; at least `HOLIDAY_REST`, 6, for a story that requires a `holiday`, so a heavily weighted special-day story does not play every other time on its day) |
| `kind` | `everyday` for a short everyday activity; anything else is a special |
| `fade` | Always start after a fade through black |

**Forest and the goldfish arrive once a run, then stay.** (Marco, 12-19.) Each start rolls the dice: Forest is there from the start 60% of the time and the goldfish 50% (`ARRIVAL_ODDS`), and a run that starts without one stays without it until its arrival story plays (the scheduler's fallbacks skip their stories too). `forest_met` and `goldfish` are *arrivals* (`ARRIVALS` in `story.js`), never saved or loaded, and once true they stay true until it stops, even when an episode is cut short (`abandonEpisode`). Until Forest washes up, any episode whose `script` mentions `"forest"` waits ("Forest has not washed up yet", see `usesForest`); Washed Up (weight 6, `requires` `forest_met: false`) brings him, at most once a run. Placing Forest in `scene` alone does not hold an episode back; he is simply left out. A Forest story forced with `?ep=` or the picker before the debut puts him on the beach and sets `forest_met`, so he stays. The goldfish: O Christmas Palm (December nights, `requires` `goldfish: false`) brings it in December, Something Fishy (`something-fishy`, day, `month: "!=12"`) the rest of the year; from then on its bowl stands on the beach in every scene (`placeBowl`/`bowlSpot` in `world.js`): where a goldfish story's opening `show` puts it, otherwise beside Forest, and island life leaves it where it was. Forcing a goldfish story sets `goldfish` too. `?state=fresh` rolls the dice like a real start; fix it with `?state=forest_met:false,goldfish:true` and the like.

Press I in the browser to see the state and why each episode may or may not play.

Halloween (`web/js/halloween.js`, used by `trick-or-treat`, `"requires": { "holiday": "halloween" }`):

- `spooky` (`show` it): `tweak` `webs` (0..3, cobwebs spun across the fronds one after another, in the palm's frame like xmas.js), `spiders` (0..3, letting themselves down from frond tips), `bats` (0..8, circling the top of the palm; each new one flies in from the right) and `scatter` (0..1, the bats fly off).
- `spider` (an animal): one spider on a thread; `move` it straight down, and the thread runs up to where it appeared (or to `threadY`).
- `lantern`: a coconut jack-o'-lantern on the sand, `carve` (0..1, the face cut stroke by stroke) and `lit` (0..1, flickering glow).
- `candy`: the office candy jar, `fetch` it from the briefcase; `fill` 0..1.
- `kidsboat` and `kidsboat2`: a rowing boat of three children in costume (a witch, a ghost and a pumpkin; a vampire, a mummy and a cat). `move` with `"float": true`; the witch rows while it moves and it faces the way it goes. `tweak` `beg` (pails up), `treat` (0..1, sweets fly from the jar in his hand into the pails), `cheer`. `say`/`think` with `"who": "kids"` or `"kids2"`.

King's Day (`web/js/kingsday.js`, used by `kings-day`, `"requires": { "holiday": "kingsday" }`; the `kingsday` holiday fact in story.js holds from 7 days before King's Day up to the day itself, 27 April or the 26th when the 27th is a Sunday):

- `nlflag`: the Dutch flag with an orange wimpel on a red-and-white pole lashed to the trunk at an angle, out over the sand on the left, like a flag on a Dutch house (`NLFLAG` sets where, the angle, the length). `fetch` it from the briefcase (he carries the pole), then `tweak` `pole` 0..1 (it goes up from his hand to its place; set `state` to `rest` after), `unfurl` 0..1 and `wind` 0..1.
- `beercrate` (floats, `taken` 0..24 bottles gone) and `beer` (one bottle: `open`, `level`; held, it tips up to his lips with the `drink` / `drinkSit` anims).
- Anims `drink`, `drinkSit`, `sway` (one beer too many), `hoist` (both arms up at the palm). Headwear `crown` (orange paper crown, for a `change` outfit such as `{ "coat": "#f08a1a", "hat": "crown" }`). Think icon `nlflag`.

More seasonal days (story.js `seasonalHoliday`): the `holiday` fact is also `sinterklaas` (20 Nov to 5 Dec), `easter` (Good Friday to Easter Monday, Gregorian computus in `easterSunday`), `carnival` (Easter minus 50 to minus 47 days), `valentine` (10 to 14 Feb), `aprilfools` (1 Apr), `midsummer` (20 to 24 Jun) and `leapday` (29 Feb). Christmas, New Year (31 Dec, 1 Jan), Halloween and King's Day win over these. The `season` fact covers whole months (Dec to Feb winter, and so on), used by `heatwave` (summer) and `autumn-storm` (autumn).

Second batch: the `holiday` fact is also `pancake` (Shrove Tuesday, which takes the last carnival day), `stmaarten` (10 and 11 Nov), `liberation` (5 May), `mothersday` and `fathersday` (the Friday to the Sunday ending on the 2nd Sunday of May or the 3rd Sunday of June, via `nthSunday`; Father's Day wins over midsummer), `spring` (20 and 21 Mar), `school` (weekdays 1 to 7 Sep) and `friday13`. Leap day wins over Pancake Day.

More props (`web/js/seasons2.js`): `paperlantern` (held on a stick, `lit` 0..1), `pancake` (a stone on the fire: `cook` 0..1, `flip` 0..1 tosses it onto `land` `stone`, `head`, `gull` or `sand`, `h` the height), `gifttie` (held tie). In seasons.js: `foresthat` `hat: "tie"`, and `sandheart` `text` with `heart: false` for words alone, written letter by letter. kingsday.js: `nlflag` `wimpel: false` drops the orange pennant.

Shared seasonal props (`web/js/seasons.js`):

- Headwear `party` (striped cone with a pompom) and `flowers` (a crown of flowers), via the `hat` block or an outfit's `hat`.
- `foresthat`: on Forest's head wherever he is; `hat` is `crown` or `party`.
- `confetti`: `show` it and `tweak` `on` 0..1; it drifts down over the whole scene.
- `eggs`: painted eggs at `spots` (x list), `found` (how many picked up), `hatch` 0..1 (the last egg cracks), `basket` (held basket).
- `chick` (an animal): `on: 'head'` rides on Wilson's head; bubble anchor `chick`.
- `sandheart`: a heart drawn in the sand (`draw` 0..1, `wash` 0..1 a wave smooths it), "W + F".
- `card` (Valentine card), `shoetreat` (`stage` `carrot` or `letter`, drawn in the boot), `cococup` (half a coconut for a cup).
- Anims `toast` / `toastSit` (cup up, then a sip), `sunbathe` (flat on his back, sitting), `fan` (fanning himself), `dance`.
- Think icons `star` and `crab` (`drawSeasonsIcon`, in the scene.js icon chain).

Life rafts: the air-dropped `dinghy` and the feast's `lifeboat` are drawn by `inflatable()` in airdrop.js, a round inflatable raft (one orange tube in a ring with white bands, a floor inside) seen a little from above. Each draws in two passes, `'back'` (the far half and the floor, before Wilson) and `'front'` (the near half, after him), so he sits inside it.

## Visual QA

Three checks for the finesse: hands that hold things, props that come from somewhere, swimmers that stay in the sea. They are the first phase of the finesse pass ([plan](https://claude.ai/artifact/LfMCWAS1YW4QikBTYfX5rD)); later phases make them stricter.

| Check | In the browser | Headless (Node 20+, `tools/qa/`) |
| --- | --- | --- |
| QA pose sheet: every pose holding what it holds in the stories, hands marked (near hand cyan, far hand magenta, elbows as rings) | `?qa=1`, `?qa=props` (only tiles with something in hand), `&at=1.2` freezes, `&dir=1` faces right; keys F, D, H, Space as on the pose sheet, G hides the marks. `testwilson.ps1 -QA` | `node snap.js --poses` writes `out/poses/*.png` |
| Episode lint: plays every episode flat out, unseen, and lists findings | `?qa=lint`, `&ep=id` for one, `&runs=3` to play each three times (variants are random). `testwilson.ps1 -Lint` | `node lint.js [--ep id] [--runs 3] [--strict]` writes `out/lint.md` and `out/lint.json`; exits 1 on errors (with `--strict`, on warnings too) |
| Sand mask over the scene: land red, swimmers' waterline points as dots (green at sea, red ashore) | `?qa=mask` with any other options, such as `&ep=special-delivery`. `testwilson.ps1 -Mask -Episode <id>` | |
| Contact sheets: per episode, a close-up of Wilson each time he changes what he does | | `node snap.js [--ep id,id] [--skin pixel] [--time night] [--wide]` writes `out/episodes/<id>.jpg` |

On Windows, `tools\qa\qa.ps1 lint` and `tools\qa\qa.ps1 snap` install Playwright the first time and run the headless checks. CI runs the lint and the contact sheets on every push to `test` (`.github/workflows/qa.yml`); the sheets and the report are attached to the run as an artifact.

What the lint reports (`web/js/qa.js`):

| Finding | Means |
| --- | --- |
| error | the story threw, or was still running after 420 s |
| gear | a tool turned up in his hands with nothing to fetch it (the `gear` of a pose: shovel, bucket, paddles, binoculars, flare gun, axe, blanket) |
| snap | `pickup` pulled a prop into his hand from more than 6 units away, or from nowhere |
| swimmer | a swimmer (anything moved with `water`) has its waterline on the sand, by the sand mask |
| route | a swimmer's scripted path crosses the beach and the engine kept it at sea (information) |
| pop | `show` or `hide` made something appear or vanish in plain sight (information: sometimes that is the joke) |
| leftover | something still in his hand when the story ended |

**The sand mask.** `landMask()` in `island.js` reads the island off the scene as drawn (the painting, plus the flood on a washed-away island and the wider beach at low tide): a cell is land where red is well above blue (`LAND_WARM`); sea and surf foam are not. Kept per time of day, tide and damage. `onLand(x, y)` answers for a world point. A swimmer moved with `water` is checked at its waterline point each frame and, where its path runs over the sand, `keepAtSea` slides it out along the shore instead (4 units clear). `"land": true` on a `move` lets one come ashore on purpose.

**Tools placed by the action.** A pose can place a tool itself instead of fitting it between his hands: `tool: { kind, x, y, ang, load }` (where the blade meets the shaft, from his hip in body units, forwards and down; the shaft's tilt from upright; how full the blade is) with `reachL: 'tool'` and `reachR: 'tool'`, and both arms solve their IK to the tool's grips (far hand on the handle, near hand halfway down). The shovel works this way: `SHOVEL_KEYS` in `wilson.js` is one shovelful as keyframes (`keyframes()` eases between them): blade on the sand, foot on it, pushed in, levered back, lifted level with a heap of sand (or sea, in a `scoop` of water), flicked up and out at `SHOVEL_TOSS`, where the sand leaves the blade. The part of the blade below the sand is hidden. The paddle works the same way (`PADDLE_KEYS`: one solo-canoe stroke on his near side: reach, catch, pull, the J at his hip, lift out, swing forward low; a splash at `PADDLE_CATCH`). Its far hand on the T-grip crosses in front of his chest (`farFront: true` in the pose draws the far arm after his body), and the paddle itself is drawn after the boat (`drawWilsonGearFront`, main.js), with his hands painted again over it; the blade shows faintly under the sea.

**Props held in his fist.** Everything he holds in one hand (rod, stick, fish, boot, book, phone, sandwich, bird, coconut, shell, Forest) is drawn inside `drawWilson`, in the near arm's pass, just before his hand (`drawHeldProps`), so the fingers close over it. The props' own draw calls in main.js skip a held prop (`drawNow(p)` is false for a held prop outside that pass). A shaft (rod, stick) gives the arm a grip axis (`p.gripR`, a unit vector; `rig()` sets it from the pose's `rod` angle while the rod is held): the wrist turns so the shaft runs across the fist and the arm is solved again so the fist, not the knuckles, lands on the target. A held fish hangs by its tail (`heldFood`). The cigarette is the exception: it sits between his fingers in front.

The lint wraps the director's `build` to know which step is running, so a finding names the step and the nearest `comment` in the script.

## Planned

Shovel digging, more animals, the story episodes from `docs/episodes.md`, and a small in-browser episode editor.
