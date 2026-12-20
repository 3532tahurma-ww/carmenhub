@echo off
title CarmenHub GitHub
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "tools\sync-github.ps1" %*
pause
