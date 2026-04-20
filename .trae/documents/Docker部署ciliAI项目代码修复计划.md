# Docker部署ciliAI项目 - 代码层面修复计划

## 目标
确保提交到GitHub的代码是**可直接部署**的，运维工程师只需关注部署环境配置，无需修改任何代码。

## 核心原则
- **代码问题必须修复** - 一次性解决所有代码bug
- **Docker配置要健壮** - 添加超时、重试等容错机制
- **部署文档要清晰** - 说明环境要求和配置步骤，不涉及代码修改

## 需要修复的代码问题

### 1. app.py 数据库初始化代码Bug（必须修复）

#### Bug 1：第604-607行 - advertisements 表 INSERT 语句
**问题**：字段数与参数数不匹配
```python
# 错误代码
INSERT INTO advertisements (title, image, link_url, status, sort_order, created_at, updated_at)
VALUES (%s, %s, %s, %s, %s, %s, %s, %s)  # 8个占位符
(..., datetime.now(), datetime.now()))  # 2个datetime参数

# 正确代码
INSERT INTO advertisements (title, image, link_url, status, sort_order)
VALUES (%s, %s, %s, %s, %s)  # 5个占位符，5个参数
```

**修复方案**：移除不需要手动管理的 timestamp 字段

#### Bug 2：第704-709行 - ip_works 表 INSERT 语句
**问题**：字段列表12个，VALUES 占位符13个（不匹配）
```python
# 错误代码
VALUES (..., %s, %s, %s)  # 13个占位符

# 正确代码
VALUES (..., %s, %s)  # 12个占位符
```

**修复方案**：移除多余的占位符，确保字段数=占位符数=参数数

#### Bug 3：第713-714行 - 变量名错误
**问题**：使用了未定义的变量 `db`
```python
# 错误代码
db.commit()  # NameError: name 'db' is not defined
db.close()

# 正确代码
conn.commit()
conn.close()
```

**修复方案**：修正为正确的变量名 `conn`

### 2. Dockerfile 构建优化（必须优化）

#### 问题：pip 安装网络超时
**原因**：代理连接不稳定时会导致下载失败

**优化方案**：
```dockerfile
# 添加超时和重试配置
RUN pip install --no-cache-dir -r requirements.txt --timeout 120 --retries 5
```

**理由**：增强构建健壮性，适应不稳定的网络环境

### 3. 环境变量配置（必须准备）

#### .env 文件模板
创建 `.env.example` 文件，包含所有必需的环境变量：
```
# 数据库配置
DB_HOST=mysql
DB_PORT=3306
DB_NAME=ciliai
DB_USER=ciliai
DB_PASSWORD=your_password

# 火山引擎密钥
VOLC_AK=your_access_key_id
VOLC_SK=your_secret_access_key

# Flask配置
FLASK_DEBUG=True
FLASK_PORT=5001
```

**说明**：运维工程师只需要复制并修改 `.env` 文件即可

## 实施步骤

### Step 1: 修复 app.py 代码bug
- 修正第606行 advertisements INSERT 语句
- 修正第706行 ip_works INSERT 语句  
- 修正第713行变量名引用

### Step 2: 优化 Dockerfile
- 添加 pip 超时重试配置

### Step 3: 创建 .env.example
- 准备环境变量模板文件

### Step 4: 更新部署文档
- 添加"代码修复记录"章节
- 说明运维工程师的职责范围
- 提供清晰的部署检查清单

### Step 5: 提交到 GitHub
```bash
git add .
git commit -m "fix: 修复数据库初始化代码bug，优化Docker构建配置"
git push origin main
```

## 运维工程师部署指南（文档内容）

### 部署前要求
- Docker Desktop 已安装并运行
- 系统代理已配置（如果需要访问外网）
- 端口 3306, 5001, 3002, 3003 未被占用

### 部署步骤
1. 克隆代码：`git clone https://github.com/ililiil/ciliAI.git`
2. 配置环境变量：复制 `.env.example` 为 `.env`，填写实际值
3. 启动服务：`docker-compose up -d --build`
4. 验证部署：访问 http://localhost:3003 等地址

### 职责划分
- **开发团队负责**：代码bug修复、功能开发
- **运维工程师负责**：环境配置、网络设置、容器管理

## 验收标准
✅ app.py 中所有数据库初始化代码无语法错误  
✅ Dockerfile 构建过程稳定可靠  
✅ 运维工程师按照文档可直接部署，无需修改代码  
✅ 所有代码层面的问题已解决

## 预期成果
提交到GitHub的代码包含：
1. ✅ 修复后的 app.py（无代码bug）
2. ✅ 优化后的 Dockerfile（健壮可靠）
3. ✅ 完整的 .env.example（配置清晰）
4. ✅ 详细的部署文档（职责明确）
