@echo off
chcp 65001 > nul
echo ================================================
echo CiliAI + RuoYi Docker 停止脚本
echo ================================================
echo.

cd /d "%~dp0"

echo 正在停止所有Docker服务...
docker-compose down

echo.
echo ================================================
echo 所有服务已停止
echo ================================================
echo.
echo 如需删除所有数据，请运行：
echo docker-compose down -v
echo.
pause
