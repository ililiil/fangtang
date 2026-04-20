@echo off
chcp 65001 > nul
echo ================================================
echo CiliAI + RuoYi Docker 启动脚本
echo ================================================
echo.

cd /d "%~dp0"

echo [1/4] 清理旧容器和镜像...
docker-compose down --rmi all 2>nul
echo.

echo [2/4] 构建Docker镜像（这可能需要5-10分钟）...
docker-compose build --no-cache
echo.

echo [3/4] 启动所有服务...
docker-compose up -d
echo.

echo [4/4] 等待服务启动...
echo 等待MySQL服务就绪...
timeout /t 30 /nobreak > nul

echo 等待后端服务就绪...
timeout /t 30 /nobreak > nul

echo.
echo ================================================
echo Docker服务启动完成！
echo ================================================
echo.
docker-compose ps
echo.
echo 访问地址：
echo - 前端：http://localhost:80
echo - 后端API：http://localhost:8080
echo - Swagger文档：http://localhost:8080/swagger-ui.html
echo.
echo 管理员账号：admin / admin123
echo.
echo 查看日志：docker-compose logs -f
echo 停止服务：docker-compose down
echo ================================================
pause
