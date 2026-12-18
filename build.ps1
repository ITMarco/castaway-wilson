<#
.SYNOPSIS
    Builds the Castaway Wilson screensaver (CastawayWilson.scr plus its web folder).

.EXAMPLE
    ./build.ps1
    ./build.ps1 -SelfContained   # no .NET Desktop Runtime needed on the target PC
    ./build.ps1 -Version 1.2.0   # stamp a version (the auto-updater compares it with GitHub's latest release)
    ./build.ps1 -Zip             # also write dist\CastawayWilson-<version>-win-x64.zip, the release package
    ./build.ps1 -Installer       # also write dist\CastawayWilson-<version>-setup.exe (Inno Setup; installed via winget if missing)
    ./build.ps1 -Installer -Sign -CertificateThumbprint 0123ABCD...   # sign the exe, scr and setup.exe with a certificate in your store
    ./build.ps1 -Installer -Sign -ArtifactSigningMetadata .\signing.json -ArtifactSigningDlib <path>\Azure.CodeSigning.Dlib.dll
                                 # sign with Azure Artifact Signing (formerly Trusted Signing)
    ./build.ps1 -SkipBuild -Zip -Installer   # package what is already in dist (CI signs the exe in between)

.NOTES
    Signing is optional. Without -Sign nothing is signed and the build works as before (SmartScreen
    then warns on first download). The signing settings can also come from environment variables:
    CASTAWAY_SIGN_THUMBPRINT, CASTAWAY_SIGN_PFX + CASTAWAY_SIGN_PFX_PASSWORD, or
    CASTAWAY_SIGN_METADATA + CASTAWAY_SIGN_DLIB. See CONTRIBUTING.md, "Code signing".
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
    [switch]$Installer,

    # Reuse the build already in -OutputPath instead of publishing again (to package files signed in between).
    [switch]$SkipBuild,

    # Sign CastawayWilson.exe and .scr after the build, and the setup.exe after Inno Setup, with signtool.
    [switch]$Sign,

    # A code signing certificate in Cert:\CurrentUser\My (or LocalMachine\My), by thumbprint.
    [string]$CertificateThumbprint = $env:CASTAWAY_SIGN_THUMBPRINT,

    # ...or a .pfx file; its password comes from $env:CASTAWAY_SIGN_PFX_PASSWORD, never from the command line.
    [string]$PfxPath = $env:CASTAWAY_SIGN_PFX,

    # ...or Azure Artifact Signing: the metadata JSON (Endpoint, CodeSigningAccountName, CertificateProfileName)
    # and the Azure.CodeSigning.Dlib.dll from Microsoft's signing client. Signs as the identity you are
    # signed in with (az login, Visual Studio, or the AZURE_* environment variables).
    [string]$ArtifactSigningMetadata = $env:CASTAWAY_SIGN_METADATA,
    [string]$ArtifactSigningDlib = $env:CASTAWAY_SIGN_DLIB,

    # RFC 3161 timestamp server, so signatures stay valid after the certificate expires.
    [string]$TimestampUrl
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

# ---- optional code signing (signtool from the Windows SDK) ----
function Find-SignTool {
    $command = Get-Command 'signtool.exe' -ErrorAction SilentlyContinue
    if ($command) { return $command.Source }
    if (-not ${env:ProgramFiles(x86)}) { return $null }
    $kits = Join-Path ${env:ProgramFiles(x86)} 'Windows Kits\10\bin'
    if (-not (Test-Path -LiteralPath $kits)) { return $null }
    Get-ChildItem -LiteralPath $kits -Directory |
        Where-Object { $_.Name -match '^10\.' } |
        Sort-Object { [version]$_.Name } -Descending |
        ForEach-Object { Join-Path $_.FullName 'x64\signtool.exe' } |
        Where-Object { Test-Path -LiteralPath $_ } |
        Select-Object -First 1
}

function Invoke-CodeSign {
    param([string[]]$Files)
    $signtool = Find-SignTool
    if (-not $signtool) {
        throw 'signtool.exe was not found. Install the Windows SDK (winget install Microsoft.WindowsSDK.10.0.26100) and run this again.'
    }
    $common = @('sign', '/v', '/fd', 'SHA256', '/td', 'SHA256')
    if ($ArtifactSigningMetadata) {
        if (-not $ArtifactSigningDlib -or -not (Test-Path -LiteralPath $ArtifactSigningDlib)) {
            throw 'Azure Artifact Signing needs -ArtifactSigningDlib: the path to Azure.CodeSigning.Dlib.dll.'
        }
        $tsa = if ($TimestampUrl) { $TimestampUrl } else { 'http://timestamp.acs.microsoft.com' }
        $how = @('/tr', $tsa, '/dlib', $ArtifactSigningDlib, '/dmdf', (Resolve-Path -LiteralPath $ArtifactSigningMetadata).Path)
    }
    elseif ($CertificateThumbprint) {
        $tsa = if ($TimestampUrl) { $TimestampUrl } else { 'http://timestamp.digicert.com' }
        $how = @('/tr', $tsa, '/sha1', ($CertificateThumbprint -replace '\s', ''))
    }
    elseif ($PfxPath) {
        if (-not $env:CASTAWAY_SIGN_PFX_PASSWORD) { throw 'Set $env:CASTAWAY_SIGN_PFX_PASSWORD to the password of the .pfx file.' }
        $tsa = if ($TimestampUrl) { $TimestampUrl } else { 'http://timestamp.digicert.com' }
        $how = @('/tr', $tsa, '/f', (Resolve-Path -LiteralPath $PfxPath).Path, '/p', $env:CASTAWAY_SIGN_PFX_PASSWORD)
    }
    else {
        throw '-Sign needs a certificate: -CertificateThumbprint, -PfxPath, or -ArtifactSigningMetadata with -ArtifactSigningDlib (or the CASTAWAY_SIGN_* environment variables).'
    }
    & $signtool @common @how @Files
    if ($LASTEXITCODE -ne 0) {
        throw "signtool failed with exit code $LASTEXITCODE."
    }
    Write-Host "Signed $($Files -join ', ')"
}

$exe = Join-Path $OutputPath 'CastawayWilson.exe'
$scr = Join-Path $OutputPath 'CastawayWilson.scr'

if ($SkipBuild) {
    if (-not (Test-Path -LiteralPath $exe)) {
        throw "-SkipBuild: $exe does not exist yet. Run a build first."
    }
}
else {
    & dotnet publish @publishArgs
    if ($LASTEXITCODE -ne 0) {
        throw "dotnet publish failed with exit code $LASTEXITCODE."
    }

    # A screensaver is just the executable with a .scr extension.
    Copy-Item -LiteralPath $exe -Destination $scr -Force
}

if ($Sign) {
    Invoke-CodeSign -Files @($exe, $scr)
}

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
    $setupExe = Join-Path $outDir "CastawayWilson-$Version-setup.exe"
    if ($Sign) {
        Invoke-CodeSign -Files @($setupExe)
    }
    Write-Host "Packaged $setupExe"
}
Write-Host "Test it with:   & '$scr' /s"
Write-Host 'Install it:     right-click CastawayWilson.scr and choose Install (keep the web folder next to it).'
