# sounds.json -> snd/*.mp3 + snd/index.json with the CarmenLabs voice model.
# Usage: powershell -ExecutionPolicy Bypass -File tools\build-sounds.ps1 [-Ids ahh,durma]   (-Ids: make these again)
param([string[]]$Ids = @(), [string]$Labs = (Join-Path $env:USERPROFILE 'Desktop\CarmenLabs'))
$py = Join-Path $Labs '.venv\Scripts\python.exe'
if (-not (Test-Path $py)) { Write-Host "CarmenLabs not found: $Labs"; exit 1 }
$env:PYTHONUTF8 = '1'
& $py (Join-Path $PSScriptRoot 'build-sounds.py') $Labs "--ids=$($Ids -join ',')"
exit $LASTEXITCODE
