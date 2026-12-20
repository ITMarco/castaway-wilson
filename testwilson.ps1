<#
.SYNOPSIS
    Opens a Castaway Wilson episode in Edge for testing, from a separate test copy of the repo.

.DESCRIPTION
    Keeps a test worktree next to this repo (..\Johnny-test by default), moves it to the latest
    commit of a branch on GitHub, and opens web/index.html in Edge with the test options you pick.
    Press Tab after -Episode to go through every episode.

.EXAMPLE
    .\testwilson.ps1 -Episode special-delivery
    .\testwilson.ps1 -Episode the-drought -Time night -Speed 4
    .\testwilson.ps1 -Episode the-great-feast -State "hunger:starving"
    .\testwilson.ps1 -Episode stroll -Local          # this working copy, no fetch
    .\testwilson.ps1 -Reset                          # wipe the saved island state, then play normally
    .\testwilson.ps1 -Date 2026-12-25                # Christmas Day: snow, the sign, no Wilson
    .\testwilson.ps1 -Now 2026-12-31T23:57:00              # New Year's Eve countdown, then fireworks
    .\testwilson.ps1 -QA                             # pose sheet with props in hand and the hands marked
    .\testwilson.ps1 -Lint                           # episode lint report (add -Episode for one story)
    .\testwilson.ps1 -Mask -Episode special-delivery # the story with the island's sand mask shown
    .\testwilson.ps1 -Episode stroll -Visitor whale   # a whale passes by first
    .\testwilson.ps1 -Episode nap -Lens              # rain on the screen, whatever the weather
#>
[CmdletBinding()]
param(
    # The episode to start with. Leave it out to let the scheduler pick.
    [ValidateSet(
        'special-delivery', 'the-great-feast', 'the-drought', 'the-sun-returns', 'shovel-the-sea', 'bail-out', 'sand-by-moonlight', 'x-marks-the-spot',
        'coconut-economy', 'washed-up', 'something-fishy', 'forest-kick', 'forest-dolphin', 'missed-the-boat',
        'stroll', 'ship-ahoy', 'nap', 'forest-chat', 'fishing', 'cookout', 'reading', 'beach-dig', 'smoke-break', 'happy-new-year', 'wifi-connection', 'timber', 'dressed-for-the-job', 'doctor-on-call', 'raft-fire', 'mermaid-sighting', 'green-thumb', 'crab-rematch', 'crab-best-of-three', 'santa-claus', 'xmas-palm', 'wrong-way-wilson', 'ghost-galleon',
        'the-great-escape', 'fish-out-of-water', 'the-rival', 'mermaid-connection', 'bowl-cam',
        'message-in-a-bottle', 'storm-night', 'seagull-heist', 'the-upgrade', 'fishing-ethics',
        'coconut-snack', 'exercise', 'stargazing', 'palm-shade', 'watch-the-waves', 'moonlit-doze',
        'christmas-day', 'new-years-eve', 'bottle-help', 'bottle-deja-vu', 'trick-or-treat', 'kings-day',
        'sinterklaas', 'easter-eggs', 'valentine', 'carnival', 'april-fools', 'midsummer', 'heatwave', 'autumn-storm', 'nye-evening',
        'leap-day', 'st-maarten', 'liberation-day', 'pancake-day', 'mothers-day', 'fathers-day', 'friday-13', 'spring-cleaning', 'back-to-school',
        'honey-trap', 'butterfly', 'passing-shower', 'fireflies', 'whale-watching', 'turtle-night', 'turtle-dash', 'dolphin-volley', 'gone-with-the-wind', 'pelican-brief', 'shell-game', 'full-house', 'turtle-taxi')]
    [string]$Episode,

    # 'fresh' (a brand-new island, the default) or values such as "island_damage:50,crabs:hostile".
    [string]$State = 'fresh',

    [ValidateSet('day', 'night', 'auto')]
    [string]$Time = 'day',

    [ValidateSet('fresh', 'pixel')]
    [string]$Skin = 'fresh',

    [ValidateSet('hair', 'headband', 'coconut', 'sunhat', 'captain', 'santa')]
    [string]$Hat,

    [ValidateSet('high', 'low')]
    [string]$Tide,

    # Dress him in this outfit wherever an episode has him change behind the palm.
    [ValidateSet('firefighter', 'doctor', 'chef', 'lifeguard', 'police', 'sailor', 'hunter')]
    [string]$Outfit,

    # Take the story branches labelled with this variant (such as santa-claus: present, ride, none).
    [string]$Variant,

    # Send this passer-by first (weather and wildlife): butterfly, hermit, fireflies, whale, turtle,
    # flyfish, flock, meteor, shower, gust, pod, gull, dolphin, plane.
    [ValidateSet('butterfly', 'hermit', 'fireflies', 'whale', 'turtle', 'flyfish', 'flock', 'meteor', 'shower', 'gust', 'pod', 'jelly', 'starfish', 'thunder', 'fog', 'mirage', 'waders', 'octopus', 'waterspout', 'migrants', 'gull', 'dolphin', 'plane')]
    [string]$Visitor,

    # Fast-forward, 0.25 to 8.
    [ValidateRange(0.25, 8)]
    [double]$Speed = 1,

    # Start this many seconds into the episode.
    [int]$Skip = 0,

    # Pretend it is this date, such as 2026-12-24.
    [string]$Date,

    # Pretend the clock says this when the page opens (it runs on from there), e.g. "2026-12-31T23:57:00"
    [string]$Now,

    # Minutes of quiet island life between two stories (default: 30-60 s after a story, 60 s before a big one). 0 = no wait.
    [double]$Gap = -1,

    # How close the island is (0.4 to 1.2).
    [double]$Zoom = 0,

    # The branch on GitHub to test.
    [string]$Branch = 'test',

    # Where the test copy lives.
    [string]$TestPath = (Join-Path (Split-Path $PSScriptRoot -Parent) 'Johnny-test'),

    # Wipe the saved island state for good, then play normally (ignores -Episode and -State).
    [switch]$Reset,

    # Open this working copy as it is, without fetching or touching the test copy.
    [switch]$Local,

    # Also build the .scr from the test copy (needs the .NET SDK).
    [switch]$Build,

    # Show the pose sheet instead of an episode: every animation side by side (F flips, Space pauses).
    # Give names to see only those, such as -Poses walk,wave,eat
    [string[]]$Poses,

    # The QA pose sheet: every pose holding what it holds in the stories, hands marked (G hides the marks).
    [switch]$QA,

    # The episode lint: plays every episode (or -Episode) flat out and lists what breaks the illusion.
    [switch]$Lint,

    # Play as normal with the island's sand mask over the scene: land in red, swimmers as dots.
    [switch]$Mask,

    # Rain on the screen from the start, whatever the weather (a downpour wets it by itself).
    [switch]$Lens
)

$ErrorActionPreference = 'Stop'
$repo = $PSScriptRoot

if ($Local) {
    $root = $repo
} else {
    $root = $TestPath
    Write-Host "Fetching $Branch from GitHub..."
    git -C $repo fetch origin $Branch
    if ($LASTEXITCODE -ne 0) { throw "git fetch of '$Branch' failed." }

    if (-not (Test-Path $root)) {
        Write-Host "Creating the test copy at $root"
        git -C $repo worktree add --detach $root "origin/$Branch"
        if ($LASTEXITCODE -ne 0) { throw "Could not create the test worktree at $root." }
    } else {
        if (-not (Test-Path (Join-Path $root '.git'))) { throw "$root exists but is not a git worktree. Move it away or pass -TestPath." }
        $changes = git -C $root status --porcelain
        if ($changes) { throw "The test copy at $root has local changes. Commit or discard them there first:`n$changes" }
        git -C $root checkout --quiet --detach "origin/$Branch"
        if ($LASTEXITCODE -ne 0) { throw "Could not move the test copy to origin/$Branch." }
    }
    Write-Host ("Test copy is at " + (git -C $root log --oneline -1))
}

$index = Join-Path $root 'web\index.html'
if (-not (Test-Path $index)) { throw "Not found: $index" }

$query = [ordered]@{ skin = $Skin; time = $Time }
if ($Reset) { $query.state = 'reset' }
else {
    if ($Episode) { $query.ep = $Episode }
    if ($State) { $query.state = $State }
}
if ($QA) { $query.qa = '1' }
if ($Lint) { $query.qa = 'lint'; $query.state = 'fresh' }
if ($Mask) { $query.qa = 'mask' }
if ($PSBoundParameters.ContainsKey('Poses')) { $query.poses = if ($Poses -and $Poses[0]) { $Poses -join ',' } else { '1' } }
if ($Hat) { $query.hat = $Hat }
if ($Tide) { $query.tide = $Tide }
if ($Outfit) { $query.outfit = $Outfit }
if ($Speed -ne 1) { $query.speed = $Speed.ToString([Globalization.CultureInfo]::InvariantCulture) }
if ($Skip -gt 0) { $query.skip = $Skip }
if ($Date) { $query.date = $Date }
if ($Now) { $query.now = $Now }
if ($Gap -ge 0) { $query.gap = $Gap.ToString([Globalization.CultureInfo]::InvariantCulture) }
if ($Variant) { $query.variant = $Variant }
if ($Visitor) { $query.visitor = $Visitor }
if ($Lens) { $query.lens = '1' }
if ($Zoom -gt 0) { $query.zoom = $Zoom.ToString([Globalization.CultureInfo]::InvariantCulture) }

$qs = ($query.GetEnumerator() | ForEach-Object { "$($_.Key)=$([uri]::EscapeDataString([string]$_.Value))" }) -join '&'
$url = ([uri]$index).AbsoluteUri + '?' + $qs

if ($Build) {
    & (Join-Path $root 'build.ps1')
    Write-Host "Screensaver built in $(Join-Path $root 'dist')"
}

Write-Host "Opening $url"
Start-Process msedge $url
