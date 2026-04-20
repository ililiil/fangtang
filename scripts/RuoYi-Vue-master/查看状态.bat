@echo off
chcp 65001 > nul
cd /d "%~dp0"

echo ================================================
echo CiliAI + RuoYi 服务状态
echo ================================================
echo.

echo [容器状态]
docker-compose ps
echo.

echo [资源使用]
docker stats --no-stream --format "table {{.Name}}\t{{.CPUPerc}}\t{{.MemUsage}}\t{{.Status}}"
echo.

echo [健康检查]
curl -s http://localhost:8080/captchaImage > nul 2>&1 && echo [后端] 运行中 || echo [后端] 未运行
curl -s http://localhost:80 > nul 2>&1 && echo [前端] 运行中 || echo [前端] 未运行
docker exec ciliai-mysql mysqladmin ping -h localhost -uroot -proot123 > nul 2>&1 && echo [MySQL] 运行中 || echo [MySQL] 未运行
docker exec ciliai-redis redis-cli ping > nul 2>&1 && echo [Redis] 运行中 || echo [Redis] 未运行

echo.
pause
