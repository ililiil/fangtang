@echo off
chcp 65001 > nul
echo ================================================
echo CiliAI + RuoYi 完整重装脚本
echo ================================================
echo.
echo 警告：此操作会删除所有数据！
echo 按 Ctrl+C 取消，或按任意键继续...
pause > nul

cd /d "%~dp0"

echo.
echo [1/4] 停止并删除所有容器和镜像...
docker-compose down --rmi all -v

echo.
echo [2/4] 清理Docker缓存...
docker system prune -f

echo.
echo [3/4] 重新构建镜像（可能需要10-15分钟）...
docker-compose build --no-cache

echo.
echo [4/4] 启动服务...
docker-compose up -d

echo.
echo 等待服务启动...
timeout /t 60 /nobreak > nul

echo.
echo ================================================
echo 完整重装完成！
echo ================================================
echo.
docker-compose ps
echo.
echo 访问地址：
echo - 前端：http://localhost:80
echo - 后端API：http://localhost:8080
echo.
echo 管理员账号：admin / admin123
echo.
pause
