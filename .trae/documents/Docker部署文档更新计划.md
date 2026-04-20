# Docker部署ciliAI项目文档更新计划

## 目标
更新 `d:\fangtang\Docker部署ciliAI项目.md` 文档，添加在实际部署过程中遇到的问题及解决方案，并提交到GitHub。

## 需要更新的内容

### 1. 环境变量配置问题
**问题**：docker-compose.yml 中引用了 `${VOLC_AK}` 和 `${VOLC_SK}` 环境变量，但项目根目录缺少 `.env` 文件，导致容器启动时环境变量为空。

**解决方案**：
- 在项目根目录创建 `.env` 文件
- 添加火山引擎密钥配置
- 添加MySQL数据库配置

### 2. Docker Desktop 代理配置问题
**问题**：
- 镜像加速器（docker.mirrors.ustc.edu.cn等）无法访问
- Docker Desktop 配置了错误的代理地址（http.docker.internal:3128）
- 实际代理服务运行在 127.0.0.1:7890

**解决方案**：
- 清空无效的镜像加速器配置
- 通过 Docker Desktop GUI 配置正确的代理（http://127.0.0.1:7890）
- 或选择 "Use system proxy" 使用系统代理

### 3. MySQL 端口冲突问题
**问题**：Windows 系统上的 MySQL84 服务占用了 3306 端口，导致 Docker MySQL 容器无法启动。

**解决方案**：
- 停止 Windows MySQL 服务（通过任务管理器或 services.msc）
- 或修改 docker-compose.yml 端口映射（如 3307:3306）

### 4. 代码 Bug - app.py SQL 参数错误
**问题**：
- 第606行：advertisements 表 INSERT 语句字段数与参数数不匹配
- 第706行：ip_works 表 INSERT 语句字段数与占位符数不匹配
- 第713行：使用未定义的变量 `db`，应为 `conn`

**解决方案**：
- 修正 INSERT 语句的字段数、占位符数、参数值数量
- 利用数据库自动管理 timestamp 字段
- 修正变量名引用错误

### 5. pip 安装网络超时问题
**问题**：通过代理下载 Python 包时连接不稳定，导致 ReadTimeoutError。

**解决方案**：
- 在 Dockerfile 中为 pip 添加超时和重试配置
- 示例：`RUN pip install --no-cache-dir -r requirements.txt --timeout 120 --retries 5`

### 6. Docker 构建优化建议
- 添加 pip 超时和重试配置
- 预先拉取基础镜像以加速构建
- 使用多阶段构建减小镜像体积

## 实施步骤

1. **读取现有文档**：分析当前文档结构和内容
2. **添加问题诊断章节**：新增"常见问题与解决方案"章节
3. **优化部署前检查清单**：添加环境变量、端口、代理等检查项
4. **添加代码修复说明**：说明 app.py 的具体修改
5. **优化 Dockerfile 说明**：添加 pip 超时重试配置说明
6. **提交到 GitHub**：使用 git 命令提交更新

## 预期成果
更新后的文档将包含：
- 完整的部署流程
- 常见问题诊断和解决方案
- 部署前检查清单
- 代码修复参考
- 常用命令参考
