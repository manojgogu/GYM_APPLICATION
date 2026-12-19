@echo off
REM Double-click this file in File Explorer to run the Gym Backend (no terminal typing needed)
title Gym Backend - Spring Boot
cd /d "%~dp0backend"
echo Starting backend on http://localhost:8080 ...
echo Swagger: http://localhost:8080/swagger-ui.html
echo Login: admin@gym.com / Admin@123
echo Close this window to stop.
java -jar target\gym-management.jar --spring.profiles.active=dev-h2
pause
