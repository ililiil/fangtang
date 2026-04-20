@echo off
cd /d "%~dp0"
echo ================================================
echo RuoYi Backend Service Startup Script
echo ================================================
echo.
echo Starting RuoYi backend service...
echo Please wait 10-20 seconds for complete startup
echo.
"C:\Users\seiya\.jdks\temurin-24\bin\java.exe" -jar "ruoyi-admin\target\ruoyi-admin.jar"
pause
