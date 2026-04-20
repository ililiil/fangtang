# Docker镜像加速配置

## ⚠️ 问题说明

由于网络原因，无法直接从Docker Hub拉取镜像。需要配置镜像加速器。

## 🔧 解决方案

### 方案一：配置Docker Desktop镜像加速器（推荐）

1. 打开Docker Desktop
2. 点击设置（⚙️）图标
3. 选择 "Docker Engine"
4. 在编辑器中添加以下配置：

```json
{
  "registry-mirrors": [
    "https://docker.1ms.run",
    "https://docker.xuanyuan.me",
    "https://docker.m.daocloud.io",
    "https://huecker.io",
    "https://dockerhub.icu"
  ],
  "builder": {
    "gc": {
      "enabled": true,
      "defaultKeepStorage": "20GB"
    }
  },
  "features": {
    "buildkit": true
  }
}
```

5. 点击 "Apply & Restart"

### 方案二：使用代理

如果你有稳定的代理，可以在Docker Desktop的设置中添加：

```json
{
  "proxies": {
    "default": {
      "httpProxy": "http://127.0.0.1:7890",
      "httpsProxy": "http://127.0.0.1:7890",
      "noProxy": "localhost,127.0.0.1"
    }
  }
}
```

### 方案三：手动拉取镜像后构建

如果镜像加速器不生效，可以手动拉取基础镜像：

```powershell
# 拉取基础镜像
docker pull maven:3.8.8-eclipse-temurin-17
docker pull eclipse-temurin:17-jre
docker pull node:18-alpine
docker pull nginx:alpine
docker pull mysql:8.0
docker pull redis:7-alpine

# 然后重新构建
docker-compose build --no-cache
```

## 📋 需要的Docker镜像

以下是本项目需要的基础镜像：

### 后端镜像
- `maven:3.8.8-eclipse-temurin-17` (构建阶段)
- `eclipse-temurin:17-jre` (运行阶段)

### 前端镜像
- `node:18-alpine` (构建阶段)
- `nginx:alpine` (运行阶段)

### 中间件镜像
- `mysql:8.0`
- `redis:7-alpine`

## 🔍 验证配置

配置完成后，验证是否生效：

```powershell
# 检查Docker配置
docker info | findstr "Registry Mirrors"

# 测试镜像拉取
docker pull hello-world
```

## ❓ 常见问题

### Q: 配置后仍然失败？
A: 尝试不同的镜像加速器地址，或使用方案三手动拉取。

### Q: Docker Desktop在哪里设置？
A: Windows下右键系统托盘的Docker图标 → Settings → Docker Engine

### Q: 如何确认镜像加速生效？
A: 运行 `docker pull alpine`，如果能快速下载说明生效。

## 📞 获取帮助

如果以上方案都无法解决，可以：
1. 配置VPN或代理
2. 在有网络的时段构建镜像
3. 使用阿里云等国内Docker镜像服务

---

配置完成后，重新运行 `启动Docker.bat` 即可。
