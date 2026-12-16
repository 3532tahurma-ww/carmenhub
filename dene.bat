@echo off
title CarmenHub
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "tools\serve.ps1" %*
if errorlevel 1 pause
