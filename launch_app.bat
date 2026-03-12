@echo off
setlocal

set "ROOT=%~dp0"
set "PORT=8125"

cd /d "%ROOT%"

start "Chess Companion Server" cmd /k "python -m http.server %PORT%"
timeout /t 2 /nobreak >nul
start "" "http://127.0.0.1:%PORT%"

endlocal
