<#
.SYNOPSIS
    Regenerates web/art/art.js (backdrops, palm and moon sprites, pixel palettes) from art/art.json.

.EXAMPLE
    ./make-art.ps1
    ./make-art.ps1 -PreviewPath "$env:TEMP\castaway-art"   # also writes the cut-outs as PNG files to look at
#>
[CmdletBinding()]
param(
    [string]$PreviewPath
)

$ErrorActionPreference = 'Stop'

$project = Join-Path $PSScriptRoot 'tools\ArtTool\ArtTool.csproj'
$artArgs = @((Join-Path $PSScriptRoot 'art'))
if ($PreviewPath) { $artArgs += $PreviewPath }

& dotnet run --project $project -c Release -- @artArgs
if ($LASTEXITCODE -ne 0) {
    throw "ArtTool failed with exit code $LASTEXITCODE."
}
