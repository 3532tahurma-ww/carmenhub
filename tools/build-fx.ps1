# sounds.json "fx" sets -> snd/fx/*.mp3 + snd/fx.json with the TangoFlux sound effect model.
# Usage: powershell -ExecutionPolicy Bypass -File tools\build-fx.ps1 [-Set 2] [-Ids ten,agiz] [-Slice]
#   -Set: only this set is made, the others stay (default: the last one)
#   -Ids: new raw takes for these layers   -Slice: only cut the hits again   kayitlar\<layer>\*.wav|m4a: own recordings
param([string]$Set = '', [string[]]$Ids = @(), [switch]$Slice, [string]$Labs = (Join-Path $env:USERPROFILE 'Desktop\CarmenLabs'))
$py = Join-Path $Labs '.venv\Scripts\python.exe'
if (-not (Test-Path $py)) { Write-Host "CarmenLabs not found: $Labs"; exit 1 }
$env:PYTHONUTF8 = '1'
$opt = @("--ids=$($Ids -join ',')"); if ($Set) { $opt += "--set=$Set" }; if ($Slice) { $opt += '--slice' }
& $py (Join-Path $PSScriptRoot 'build-fx.py') $Labs $opt
exit $LASTEXITCODE
