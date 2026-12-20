# Mirrors this project into the local GitHub clone (files deleted here are deleted there; .git is untouched).
param([string]$Dest = (Join-Path $env:USERPROFILE 'Documents\GitHub\carmenhub'))
$src = Split-Path -Parent $PSScriptRoot
if (-not (Test-Path (Join-Path $src 'stories.json'))) { Write-Host "stories.json not found: $src"; exit 1 }
if (-not (Test-Path (Join-Path $Dest '.git'))) { Write-Host "Not a git clone: $Dest"; exit 1 }
robocopy $src $Dest /MIR /XD .git /XF .git .gitignore .gitattributes /R:2 /W:1 /NJH /NJS /NDL /NP /NS /NC
if ($LASTEXITCODE -ge 8) { Write-Host "Sync failed (robocopy $LASTEXITCODE)"; exit 1 }
Write-Host "Synced: $Dest"
exit 0