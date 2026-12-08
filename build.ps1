<#
.SYNOPSIS
    Builds the Castaway Wilson screensaver (CastawayWilson.scr plus its web folder).

.EXAMPLE
    ./build.ps1
    ./build.ps1 -SelfContained   # no .NET Desktop Runtime needed on the target PC
#>
[CmdletBinding()]
param(
    [ValidateSet('Release', 'Debug')]
    [string]$Configuration = 'Release',

    [switch]$SelfContained,

    [string]$OutputPath = (Join-Path $PSScriptRoot 'dist')
)

$ErrorActionPreference = 'Stop'

$project = Join-Path $PSScriptRoot 'host\CastawayWilson\CastawayWilson.csproj'
$selfContainedValue = $SelfContained.IsPresent.ToString().ToLowerInvariant()

& dotnet publish $project -c $Configuration -r win-x64 -o $OutputPath "-p:SelfContained=$selfContainedValue"
if ($LASTEXITCODE -ne 0) {
    throw "dotnet publish failed with exit code $LASTEXITCODE."
}

# A screensaver is just the executable with a .scr extension.
$exe = Join-Path $OutputPath 'CastawayWilson.exe'
$scr = Join-Path $OutputPath 'CastawayWilson.scr'
Copy-Item -LiteralPath $exe -Destination $scr -Force

Write-Host "Built $scr"
Write-Host "Test it with:   & '$scr' /s"
Write-Host 'Install it:     right-click CastawayWilson.scr and choose Install (keep the web folder next to it).'
