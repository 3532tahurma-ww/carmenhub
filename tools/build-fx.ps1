# sounds.json "layers" -> snd/fx/*.mp3 + snd/fx.json with the TangoFlux sound effect model.
# Usage: powershell -ExecutionPolicy Bypass -File tools\build-fx.ps1 [-Ids ten,agiz] [-Slice]
#   -Ids: new raw takes for these layers   -Slice: only cut the hits again   kayitlar\<layer>\*.wav|m4a: own recordings
param([string[]]$Ids = @(), [switch]$Slice, [string]$Labs = (Join-Path $env:USERPROFILE 'Desktop\CarmenLabs'))
$py = Join-Path $Labs '.venv\Scripts\python.exe'
if (-not (Test-Path $py)) { Write-Host "CarmenLabs not found: $Labs"; exit 1 }
$env:PYTHONUTF8 = '1'
$opt = @("--ids=$($Ids -join ',')"); if ($Slice) { $opt += '--slice' }
& $py (Join-Path $PSScriptRoot 'build-fx.py') $Labs $opt
exit $LASTEXITCODE
