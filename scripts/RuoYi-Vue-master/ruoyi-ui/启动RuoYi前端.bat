@echo off
cd /d "%~dp0"
echo ================================================
echo RuoYi Frontend Service Startup Script
echo ================================================
echo.
echo Starting RuoYi frontend service...
echo.
npm run dev
pause
