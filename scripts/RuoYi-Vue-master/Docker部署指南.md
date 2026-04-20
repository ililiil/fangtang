# CiliAI + RuoYi Docker部署指南

## 📋 目录
- [快速开始](#快速开始)
- [系统要求](#系统要求)
- [项目结构](#项目结构)
- [快速部署](#快速部署)
- [手动部署](#手动部署)
- [服务访问](#服务访问)
- [运维管理](#运维管理)
- [故障排查](#故障排查)

---

## 🚀 快速开始

### 一键启动
双击运行 `启动Docker.bat`，等待5-10分钟完成构建和启动。

---

## 💻 系统要求

### 必需
- **Docker**: 20.10+
- **Docker Compose**: 2.0+
- **内存**: 最少4GB（推荐8GB+）
- **磁盘**: 最少10GB可用空间

### 可选（本地已有则跳过）
- **MySQL**: 8.0+ (Docker会自动启动)
- **Redis**: 7.0+ (Docker会自动启动)

---

## 📁 项目结构

```
RuoYi-Vue-master/
├── docker-compose.yml          # Docker编排配置
├── Dockerfile-backend         # 后端镜像构建
├── Dockerfile-frontend        # 前端镜像构建
├── nginx.conf                # Nginx配置
├── sql/
│   └── init.sql             # 数据库初始化脚本
├── ruoyi-admin/             # 后端Java代码
├── ruoyi-ui/                # 前端Vue代码
└── *.bat                    # 运维脚本
```

---

## 🎯 快速部署

### 步骤1：清理旧环境（可选）
```bash
docker-compose down -v
```

### 步骤2：构建并启动
```bash
docker-compose up -d --build
```

### 步骤3：等待服务就绪
```bash
# 等待MySQL启动（约30秒）
docker-compose ps

# 检查后端健康
curl http://localhost:8080/captchaImage
```

---

## 🔧 手动部署

### 1. 修改环境配置

编辑 `docker-compose.yml` 中的环境变量：

```yaml
environment:
  MYSQL_ROOT_PASSWORD: your_strong_password  # 修改MySQL密码
  SPRING_DATASOURCE_PASSWORD: your_password   # 修改数据库密码
```

### 2. 构建镜像

```bash
# 构建所有服务
docker-compose build --no-cache

# 只构建后端
docker-compose build backend

# 只构建前端
docker-compose build frontend
```

### 3. 启动服务

```bash
# 前台运行（查看日志）
docker-compose up

# 后台运行
docker-compose up -d

# 指定服务
docker-compose up -d mysql redis backend frontend
```

### 4. 查看日志

```bash
# 所有服务日志
docker-compose logs -f

# 指定服务日志
docker-compose logs -f backend
docker-compose logs -f mysql
```

---

## 🌐 服务访问

| 服务 | 地址 | 说明 |
|------|------|------|
| **前端** | http://localhost:80 | 管理后台界面 |
| **后端API** | http://localhost:8080 | REST API |
| **Swagger文档** | http://localhost:8080/swagger-ui.html | API文档 |
| **MySQL** | localhost:3306 | 数据库 |
| **Redis** | localhost:6379 | 缓存 |

### 默认账号
- **用户名**: admin
- **密码**: admin123

---

## 🛠️ 运维管理

### 常用运维脚本

| 脚本 | 说明 |
|------|------|
| `启动Docker.bat` | 一键构建并启动所有服务 |
| `停止Docker.bat` | 停止所有Docker服务 |
| `重启Docker.bat` | 重启所有服务 |
| `查看日志.bat` | 实时查看日志 |
| `查看状态.bat` | 查看服务状态和资源使用 |
| `重新构建.bat` | 完全重装（删除所有数据） |

### Docker Compose命令

```bash
# 启动服务
docker-compose up -d

# 停止服务（保留数据）
docker-compose down

# 停止服务（删除数据）
docker-compose down -v

# 重启服务
docker-compose restart

# 查看状态
docker-compose ps

# 查看日志
docker-compose logs -f [服务名]

# 进入容器
docker exec -it ciliai-backend /bin/sh
docker exec -it ciliai-mysql mysql -uroot -proot123
docker exec -it ciliai-redis redis-cli
```

---

## 🔍 故障排查

### 问题1：构建失败
**症状**: `failed to fetch anonymous token`  
**解决**:
```bash
# 配置Docker镜像加速
# 编辑 C:\Users\你的用户名\.docker\daemon.json
{
  "registry-mirrors": [
    "https://docker.1ms.run",
    "https://docker.xuanyuan.me"
  ]
}

# 重启Docker Desktop
```

### 问题2：MySQL连接失败
**症状**: 后端日志显示 `Connection refused`  
**解决**:
```bash
# 检查MySQL是否启动
docker-compose ps mysql

# 查看MySQL日志
docker-compose logs mysql

# 等待MySQL就绪（约30秒）
docker-compose restart backend
```

### 问题3：端口冲突
**症状**: `port is already allocated`  
**解决**:
```bash
# 修改docker-compose.yml中的端口映射
ports:
  - "3307:3306"  # 改为3307
```

### 问题4：内存不足
**症状**: `out of memory`  
**解决**:
```bash
# 调整Java堆内存
# 编辑docker-compose.yml
environment:
  JAVA_OPTS: "-Xms256m -Xmx512m"
```

---

## 📊 健康检查

### 自动健康检查
- MySQL: 每10秒检查 `mysqladmin ping`
- Redis: 每10秒检查 `redis-cli ping`
- Backend: 每30秒检查 `/captchaImage`
- Frontend: 每30秒检查 `/`

### 手动健康检查
```bash
# 检查所有服务健康状态
docker-compose ps

# 查看详细健康检查
docker inspect ciliai-backend | grep -A 20 Health
```

---

## 🔒 安全建议

### 生产环境部署

1. **修改默认密码**
   ```bash
   # 修改MySQL root密码
   docker-compose exec mysql mysqladmin -uroot -p password NewStrongPassword
   
   # 更新docker-compose.yml
   SPRING_DATASOURCE_PASSWORD: NewStrongPassword
   ```

2. **启用HTTPS**
   - 使用nginx反向代理配置SSL证书
   - 参考: https://nginx.org/en/docs/http/configuring_https_servers.html

3. **限制网络访问**
   ```yaml
   # docker-compose.yml
   services:
     backend:
       ports:
         - "127.0.0.1:8080:8080"  # 仅本地访问
   ```

4. **数据备份**
   ```bash
   # 备份数据库
   docker exec ciliai-mysql mysqldump -uroot -p123 ry-cloud > backup.sql
   
   # 备份Redis
   docker exec ciliai-redis redis-cli SAVE
   docker cp ciliai-redis:/data/dump.rdb ./backup/
   ```

---

## 📞 获取帮助

### 查看日志
```bash
# 所有服务日志
docker-compose logs

# 实时跟踪
docker-compose logs -f

# 最近100行
docker-compose logs --tail 100
```

### 重建服务
```bash
# 完全重建（清除缓存）
docker-compose down -v
docker system prune -f
docker-compose up -d --build
```

### 提交Issue
如果遇到问题，请提供：
1. `docker-compose ps` 输出
2. `docker-compose logs` 错误信息
3. 操作系统和Docker版本

---

## 📝 总结

### ✅ 已配置的服务
- MySQL 8.0 (数据持久化)
- Redis 7.0 (缓存)
- RuoYi后端 (Java 17)
- RuoYi前端 (Nginx)

### 📦 持久化目录
- `mysql_data`: MySQL数据
- `redis_data`: Redis数据
- `uploads`: 文件上传
- `logs`: 日志文件

### 🔄 自动重启
所有服务配置了 `restart: unless-stopped`，崩溃后会自动重启。

---

**🎉 部署成功！享受你的CiliAI短剧平台！**
