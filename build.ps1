<#
.SYNOPSIS
    Builds the Castaway Wilson screensaver (CastawayWilson.scr plus its web folder).

.EXAMPLE
    ./build.ps1
    ./build.ps1 -SelfContained   # no .NET Desktop Runtime needed on the target PC
    ./build.ps1 -Version 1.2.0   # stamp a version (the auto-updater compares it with GitHub's latest release)
    ./build.ps1 -Zip             # also write dist\CastawayWilson-<version>-win-x64.zip, the release package
#>
[CmdletBinding()]
param(
    [ValidateSet('Release', 'Debug')]
    [string]$Configuration = 'Release',

    [switch]$SelfContained,

    [string]$OutputPath = (Join-Path $PSScriptRoot 'dist'),

    # Version to stamp, such as 1.2.0 (a leading v is dropped). Defaults to <Version> in the .csproj.
    [string]$Version,

    # Also package the output as CastawayWilson-<version>-win-x64.zip, the asset the auto-updater downloads.
    [switch]$Zip
)

$ErrorActionPreference = 'Stop'

$project = Join-Path $PSScriptRoot 'host\CastawayWilson\CastawayWilson.csproj'
$selfContainedValue = $SelfContained.IsPresent.ToString().ToLowerInvariant()

$publishArgs = @($project, '-c', $Configuration, '-r', 'win-x64', '-o', $OutputPath, "-p:SelfContained=$selfContainedValue")
if ($Version) {
    $Version = $Version.TrimStart('v', 'V')
    $publishArgs += "-p:Version=$Version"
}
else {
    $Version = ([xml](Get-Content -LiteralPath $project -Raw)).Project.PropertyGroup.Version | Where-Object { $_ } | Select-Object -First 1
}

& dotnet publish @publishArgs
if ($LASTEXITCODE -ne 0) {
    throw "dotnet publish failed with exit code $LASTEXITCODE."
}

# A screensaver is just the executable with a .scr extension.
$exe = Join-Path $OutputPath 'CastawayWilson.exe'
$scr = Join-Path $OutputPath 'CastawayWilson.scr'
Copy-Item -LiteralPath $exe -Destination $scr -Force

Write-Host "Built $scr (version $Version)"

if ($Zip) {
    $zipPath = Join-Path $OutputPath "CastawayWilson-$Version-win-x64.zip"
    Remove-Item -LiteralPath $zipPath -ErrorAction SilentlyContinue
    $items = @('CastawayWilson.scr', 'CastawayWilson.exe', 'web') | ForEach-Object { Join-Path $OutputPath $_ }
    Compress-Archive -Path $items -DestinationPath $zipPath
    Write-Host "Packaged $zipPath"
}
Write-Host "Test it with:   & '$scr' /s"
Write-Host 'Install it:     right-click CastawayWilson.scr and choose Install (keep the web folder next to it).'
