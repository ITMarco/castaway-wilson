<#
.SYNOPSIS
    Runs the headless visual QA for Castaway Wilson: the episode lint or the contact sheets.

.DESCRIPTION
    Needs Node.js 20 or later (https://nodejs.org). The first run installs Playwright and its
    Chromium into tools\qa. Results go to tools\qa\out. Extra arguments are passed on, such as
    --ep fishing, --runs 3, --strict, --skin pixel, --time night, --wide, --poses.

.EXAMPLE
    .\tools\qa\qa.ps1 lint
    .\tools\qa\qa.ps1 lint --ep special-delivery --runs 3
    .\tools\qa\qa.ps1 snap --ep fishing,timber
    .\tools\qa\qa.ps1 snap --poses
#>
param(
    [Parameter(Mandatory, Position = 0)]
    [ValidateSet('lint', 'snap')]
    [string]$Check,

    [Parameter(ValueFromRemainingArguments)]
    [string[]]$Rest
)

$ErrorActionPreference = 'Stop'
$here = $PSScriptRoot
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { throw 'Node.js is not installed. Get the LTS from https://nodejs.org, then run this again.' }

Push-Location $here
try {
    if (-not (Test-Path (Join-Path $here 'node_modules\playwright'))) {
        Write-Host 'First run: installing Playwright and Chromium (a few minutes)...'
        npm install --no-audit --no-fund
        if ($LASTEXITCODE -ne 0) { throw 'npm install failed.' }
        npx playwright install chromium
        if ($LASTEXITCODE -ne 0) { throw 'Installing Chromium for Playwright failed.' }
    }
    node "$Check.js" @Rest
    $code = $LASTEXITCODE
    $out = Join-Path $here 'out'
    if (Test-Path $out) { Write-Host "Results: $out"; Invoke-Item $out }
    exit $code
} finally { Pop-Location }
