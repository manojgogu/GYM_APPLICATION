@echo off
REM Double-click this file in File Explorer to run the Gym UI (no terminal typing needed)
title GymFlow UI - frontend
cd /d "%~dp0frontend"
echo Starting GymFlow UI...
echo Frontend: http://127.0.0.1:5173
echo Backend API expected at: http://localhost:8080
echo Close this window to stop.
npx vite --host 127.0.0.1 --port 5173
pause
