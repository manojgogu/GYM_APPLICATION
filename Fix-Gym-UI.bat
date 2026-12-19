@echo off
REM Double-click this file in File Explorer to repair the Vite EPERM error (UI only, no commands to type)
title Fix Gym UI - EPERM repair
cd /d "%~dp0frontend"
echo This will unblock esbuild and reinstall dependencies.
echo 1. Removing locked esbuild service files...
if exist "node_modules\.vite" rmdir /s /q "node_modules\.vite"
echo 2. Rebuilding esbuild binary permissions...
icacls "node_modules\esbuild" /grant "%USERNAME%:(OI)(CI)F" /T
echo 3. Reinstalling dependencies (this opens npm UI)...
call npm install
echo.
echo Done. Now double-click Run-Gym-UI.bat to start the UI.
pause
