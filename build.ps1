<#
.SYNOPSIS
    Builds the Castaway Wilson screensaver (CastawayWilson.scr plus its web folder).

.EXAMPLE
    ./build.ps1
    ./build.ps1 -SelfContained   # no .NET Desktop Runtime needed on the target PC
    ./build.ps1 -Version 1.2.0   # stamp a version (the auto-updater compares it with GitHub's latest release)
    ./build.ps1 -Zip             # also write dist\CastawayWilson-<version>-win-x64.zip, the release package
    ./build.ps1 -Installer       # also write dist\CastawayWilson-<version>-setup.exe (Inno Setup; installed via winget if missing)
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
    [switch]$Zip,

    # Also build CastawayWilson-<version>-setup.exe with Inno Setup (installer\CastawayWilson.iss).
    # If Inno Setup 6 is not found, it is installed for the current user with winget.
    [switch]$Installer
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

# Tells the auto-updater of an installed copy which .NET Desktop Runtime this build needs, so it never
# installs a host the PC cannot start (Updater.EnsureRuntimeFor). Read from the .csproj's TargetFramework.
$targetFramework = ([xml](Get-Content -LiteralPath $project -Raw)).Project.PropertyGroup.TargetFramework | Where-Object { $_ } | Select-Object -First 1
$runtimeNeeded = if ($SelfContained) { 'self-contained' } else { ($targetFramework -replace '^net(\d+)\..*$', '$1') }
Set-Content -LiteralPath (Join-Path $OutputPath 'runtime.txt') -Value $runtimeNeeded -Encoding ascii

Write-Host "Built $scr (version $Version, .NET Desktop Runtime: $runtimeNeeded)"

if ($Zip) {
    $zipPath = Join-Path $OutputPath "CastawayWilson-$Version-win-x64.zip"
    Remove-Item -LiteralPath $zipPath -ErrorAction SilentlyContinue
    $items = @('CastawayWilson.scr', 'CastawayWilson.exe', 'runtime.txt', 'web') | ForEach-Object { Join-Path $OutputPath $_ }
    Compress-Archive -Path $items -DestinationPath $zipPath
    Write-Host "Packaged $zipPath"
}
if ($Installer) {
    function Find-Iscc {
        $command = Get-Command 'ISCC.exe' -ErrorAction SilentlyContinue
        if ($command) { return $command.Source }
        $candidates = @(
            (Join-Path $env:LOCALAPPDATA 'Programs\Inno Setup 6\ISCC.exe'),
            (Join-Path ${env:ProgramFiles(x86)} 'Inno Setup 6\ISCC.exe'),
            (Join-Path $env:ProgramFiles 'Inno Setup 6\ISCC.exe')
        )
        $candidates | Where-Object { $_ -and (Test-Path -LiteralPath $_) } | Select-Object -First 1
    }

    $iscc = Find-Iscc
    if (-not $iscc) {
        if (-not (Get-Command 'winget' -ErrorAction SilentlyContinue)) {
            throw 'Inno Setup 6 is not installed and winget is not available. Install it from https://jrsoftware.org/isdl.php and run this again.'
        }
        Write-Host 'Inno Setup 6 not found; installing it with winget (JRSoftware.InnoSetup)...'
        & winget install --id JRSoftware.InnoSetup --exact --silent --accept-package-agreements --accept-source-agreements
        $iscc = Find-Iscc
        if (-not $iscc) {
            throw 'Inno Setup was installed but ISCC.exe was not found. Open a new PowerShell window and run this again.'
        }
    }

    $script = Join-Path $PSScriptRoot 'installer\CastawayWilson.iss'
    $outDir = (Resolve-Path -LiteralPath $OutputPath).Path
    & $iscc '/Q' "/DAppVersion=$Version" "/DSourceDir=$outDir" "/DOutputDir=$outDir" $script
    if ($LASTEXITCODE -ne 0) {
        throw "ISCC failed with exit code $LASTEXITCODE."
    }
    Write-Host "Packaged $(Join-Path $outDir "CastawayWilson-$Version-setup.exe")"
}
Write-Host "Test it with:   & '$scr' /s"
Write-Host 'Install it:     right-click CastawayWilson.scr and choose Install (keep the web folder next to it).'
