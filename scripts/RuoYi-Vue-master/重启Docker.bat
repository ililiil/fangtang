@echo off
chcp 65001 > nul
echo ================================================
echo CiliAI + RuoYi Docker 重启脚本
echo ================================================
echo.

cd /d "%~dp0"

echo [1/3] 停止服务...
docker-compose down

echo.
echo [2/3] 启动服务...
docker-compose up -d

echo.
echo [3/3] 等待服务启动...
timeout /t 20 /nobreak > nul

echo.
echo ================================================
echo Docker服务重启完成！
echo ================================================
echo.
docker-compose ps
echo.
pause
