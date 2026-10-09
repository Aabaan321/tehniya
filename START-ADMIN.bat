@echo off
title Written in the Stars - analytics
cd /d "%~dp0"

echo.
echo   Starting the analytics server...
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo   ERROR: Node.js is not installed, or not on your PATH.
  echo   Get it from https://nodejs.org  then run this file again.
  echo.
  pause
  exit /b 1
)

set ADMIN_PASSWORD=tehniyalove

start "" http://localhost:3000/stardust-7k2f

echo   Site      http://localhost:3000
echo   Dashboard http://localhost:3000/stardust-7k2f
echo   Password  %ADMIN_PASSWORD%
echo.
echo   Leave this window OPEN. Closing it stops the server.
echo.

node --no-warnings server\server.js

echo.
echo   Server stopped.
pause
