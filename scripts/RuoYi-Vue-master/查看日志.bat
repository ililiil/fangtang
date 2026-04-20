@echo off
chcp 65001 > nul
echo ================================================
echo CiliAI + RuoYi Docker 日志查看
echo ================================================
echo.
echo 按 Ctrl+C 退出日志查看
echo.

cd /d "%~dp0"

docker-compose logs -f
