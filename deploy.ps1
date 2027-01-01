param(
    [string]$Project = "space-dodge",
    [switch]$SkipBuild,
    [switch]$BuildOnly
)

$ErrorActionPreference = "Stop"

$RepoRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$ProjectDir = Join-Path $RepoRoot $Project

if (-not (Test-Path (Join-Path $ProjectDir "pxt.json"))) {
    throw "MakeCode project not found: $ProjectDir"
}

if (-not $SkipBuild) {
    Write-Host "[1/2] Building $Project for micro:bit V2 (hwVariant: n3)..." -ForegroundColor Cyan
    Push-Location $ProjectDir
    try {
        npx --yes makecode build
        if ($LASTEXITCODE -ne 0) {
            throw "MakeCode build failed with exit code $LASTEXITCODE"
        }
    }
    finally {
        Pop-Location
    }
}

$HexPath = Join-Path $ProjectDir "built\n3\binary.hex"
if (-not (Test-Path $HexPath)) {
    throw "Built firmware not found: $HexPath"
}

Write-Host "Firmware ready: $HexPath" -ForegroundColor Green

if ($BuildOnly) {
    exit 0
}

Write-Host "[2/2] Looking for MICROBIT drive..." -ForegroundColor Cyan
$Drive = [System.IO.DriveInfo]::GetDrives() |
    Where-Object { $_.IsReady -and $_.VolumeLabel -eq "MICROBIT" } |
    Select-Object -First 1

if (-not $Drive) {
    throw "MICROBIT drive not found. Connect micro:bit V2 via USB data cable and make sure it is powered on."
}

$DestPath = Join-Path $Drive.Name "$Project.hex"
Write-Host "Flashing $DestPath ..." -ForegroundColor Cyan
Copy-Item -Path $HexPath -Destination $DestPath -Force
Write-Host "Done! The game should start on the Retro Arcade after the LED stops flashing." -ForegroundColor Green
