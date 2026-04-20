# CiliAI v1.0.0 发布计划

## 项目概述

CiliAI 是一个基于火山引擎即梦AI的创作平台，支持文生图、视频生成、数字人等功能。

### 技术栈
- **后端**: Flask + Python 3.9+
- **前端**: Vue 3 + Vite + Element Plus
- **数据库**: MySQL 8.0+
- **AI服务**: 火山引擎即梦API
- **容器化**: Docker + Docker Compose

---

## 实施步骤

### 第一阶段：项目清理

#### 1.1 清理不必要的文件
删除以下类型的文件：
- 测试文件 (`test_*.py`, `*_test.py`)
- 调试文件 (`debug_*.py`, `check_*.py`, `verify_*.py`)
- 修复脚本 (`fix_*.py`)
- 备份文件 (`*.backup`, `*.backup_*`)
- 临时文件 (`*.log`, `*.pyc`, `__pycache__/`)
- 诊断文件 (`diagnose_*.py`, `*_diagnosis.md`)
- PowerShell测试脚本 (`*.ps1`)
- 批处理脚本 (`*.bat`)

#### 1.2 清理文档文件
保留核心文档，删除开发过程中的临时文档：
- 保留: `README.md`, `DEPLOYMENT.md`, `docker-compose.yml`, `Dockerfile`
- 删除: 各种报告文件 (`*_REPORT.md`, `*_GUIDE.md` 等)

#### 1.3 清理冗余目录
- 删除 `venv/` 目录（虚拟环境不应提交）
- 删除 `backup/` 目录（备份文件）
- 删除 `ruoyi/` 目录（已删除的文件）
- 清理 `.trae/documents/` 中的临时文档

---

### 第二阶段：配置文件完善

#### 2.1 更新 .gitignore
确保以下内容被忽略：
```
# 环境变量
.env
.env.local
.env.production

# Python
__pycache__/
*.py[cod]
*$py.class
*.so
.Python
venv/
ENV/

# Node
node_modules/
dist/
npm-debug.log*

# IDE
.idea/
.vscode/
*.swp
*.swo

# 数据库
*.db
*.sqlite
*.sqlite3

# 上传文件
uploads/

# 日志
*.log

# 系统文件
.DS_Store
Thumbs.db

# 备份文件
*.backup
*.backup_*

# 测试文件
test_*.py
*_test.py
```

#### 2.2 更新 .dockerignore
确保Docker构建时不包含不必要的文件

#### 2.3 更新版本号
- `package.json`: version 改为 "1.0.0"
- `README.md`: 更新版本日志

---

### 第三阶段：Docker部署配置优化

#### 3.1 Dockerfile 优化
当前Dockerfile已基本完善，需要确认：
- [x] 多阶段构建
- [x] 健康检查
- [x] 国内镜像源配置
- [x] 数据库初始化

#### 3.2 docker-compose.yml 优化
需要添加MySQL服务配置，确保运维工程师可以一键部署：
```yaml
version: '3.8'
services:
  mysql:
    image: mysql:8.0
    container_name: ciliai-mysql
    environment:
      MYSQL_ROOT_PASSWORD: ${DB_PASSWORD}
      MYSQL_DATABASE: ciliai
    volumes:
      - mysql_data:/var/lib/mysql
      - ./database_init.sql:/docker-entrypoint-initdb.d/init.sql
    ports:
      - "3306:3306"
    networks:
      - ciliai-network

  ciliai:
    build: .
    container_name: ciliai-backend
    ports:
      - "5001:5001"
    environment:
      - DB_HOST=mysql
      - DB_PORT=3306
      - DB_NAME=ciliai
      - DB_USER=root
      - DB_PASSWORD=${DB_PASSWORD}
    depends_on:
      - mysql
    volumes:
      - ./uploads:/app/uploads
    networks:
      - ciliai-network

volumes:
  mysql_data:

networks:
  ciliai-network:
```

#### 3.3 创建 database_init.sql
提供数据库初始化脚本

---

### 第四阶段：README.md 完善

#### 4.1 README 结构
```markdown
# CiliAI Platform v1.0.0

## 项目简介
## 功能特性
## 技术栈
## 快速开始
  - 环境要求
  - Docker部署（推荐）
  - 手动部署
## 配置说明
  - 环境变量
  - 火山引擎密钥
  - MySQL配置
## API文档
## 项目结构
## 常见问题
## 更新日志
## 许可证
```

#### 4.2 重点内容
- Docker一键部署说明
- 环境变量配置详解
- 运维注意事项
- 数据备份策略

---

### 第五阶段：Git提交与发布

#### 5.1 提交步骤
```bash
# 1. 添加所有文件
git add .

# 2. 提交
git commit -m "release: v1.0.0 正式版本发布

- 完善Docker部署配置
- 优化项目结构
- 更新README文档
- 添加MySQL数据库支持
- 支持火山引擎AI功能"

# 3. 创建标签
git tag -a v1.0.0 -m "CiliAI v1.0.0 正式版本"

# 4. 推送到GitHub
git push origin master
git push origin v1.0.0
```

#### 5.2 GitHub Release
在GitHub上创建Release，包含：
- 版本说明
- 更新日志
- 部署指南链接

---

## 文件清理清单

### 需要删除的文件（共约100+个）

#### Python测试/调试文件
- `test_*.py` (约30个)
- `debug_*.py` (约10个)
- `check_*.py` (约10个)
- `fix_*.py` (约20个)
- `verify_*.py`
- `comprehensive_*.py`
- `accurate_*.py`
- `final_*.py`
- `*_test.py`

#### 备份文件
- `*.backup`
- `*.backup_*`
- `backup/` 目录

#### 文档文件（保留README.md）
- `*_REPORT.md`
- `*_GUIDE.md` (保留QUICK_START_GUIDE.md)
- `*_ANALYSIS.md`
- `*_DIAGNOSIS.md`
- `*_PLAN.md`
- `*_SUMMARY.md`
- `*_FIX_*.md`
- 中文报告文档

#### 脚本文件
- `*.ps1`
- `*.bat` (保留start.bat)
- `deploy.sh` (保留)

#### 其他
- `venv/` 目录
- `node_modules/` (已在.gitignore)
- `dist/` (已在.gitignore)
- `*.log`
- `*.pyc`
- `__pycache__/`

---

## 预期成果

1. **干净的项目结构**：只保留核心代码和必要配置
2. **完善的Docker支持**：一键部署，包含MySQL
3. **清晰的README**：运维工程师可独立完成部署
4. **规范的版本管理**：v1.0.0 tag，GitHub Release

---

## 时间估算

| 阶段 | 预计时间 |
|------|----------|
| 项目清理 | 10分钟 |
| 配置完善 | 5分钟 |
| Docker优化 | 10分钟 |
| README编写 | 10分钟 |
| Git提交发布 | 5分钟 |
| **总计** | **40分钟** |
