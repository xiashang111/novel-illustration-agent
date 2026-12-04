# 番茄风小说配图智能体 · Novel Illustration Agent

> 一个面向小说作者与书友的 **AI 配图创作台**：从一句文字描述出发，把「角色立绘 → 场景插画 → 画布精修 → 多尺寸交付」做成一条可交互的流水线，而不是一个只能出图的对话框。

在线体验：<https://8-153-159-227.sslip.io>

简历版项目描述见 [RESUME.md](./RESUME.md)。

---

## 它解决什么问题

小说配图的真实痛点不是"画不出来"，而是三件事：

1. **角色要一致** —— 同一个主角在不同章节里不能每次都换张脸；
2. **要能接着改** —— 出图只是起点，抠图、换背景、调光、加字都要在画布上完成；
3. **评论区要能互动** —— 金句卡、书评表情包这类轻量配图，比大图更容易带来互动。

本项目把输出设计成**可继续编辑的图层文档**：生成候选图 → 进画布拆出主体/背景层 → 局部精修 → 导出 1:1 / 3:4 / 16:9 多尺寸，而不是一次性的图片。

---

## 核心能力

### 1. 小说场景原生模板

首页与创作页内置五类一键模板，点一下即填入结构化提示词：

| 模板 | 产出 |
|---|---|
| 角色立绘 | 3:4 半身立绘，含服饰、光线、画风描述 |
| 场景插画 | 16:9 氛围场景，无人物 |
| 章节封面 | 2:3 带标题、中央预留书名区 |
| 评论区金句卡 | 1:1 深蓝渐变 + 烫金大字 |
| 书评表情包 | 1:1 Q 版表情 + 配字 |

模板提示词把「题材 / 人物特征 / 光线 / 色调 / 画风 / 构图比例」写全，避免用户不会描述导致出图质量不稳定。

### 2. LangGraph Agent 驱动的对话式修图

用户输入一句自然语言需求，Agent 自动规划步骤并调用工具执行：

- **ToolRegistry 统一注册 21 种工具**，UI 工具栏与 Agent 共享同一份工具元信息，一处定义两处使用；
- **服务端计划校验**：工具存在性检查、参数 schema 校验、依赖补全、环检测、拓扑排序，模型输出不直接执行；
- **人机协作**：复杂需求输出多步计划卡片，用户可逐步确认、单步重试、取消后续；
- **领域化 System Prompt**：在原项目电商修图规则之上，新增小说配图优先、角色一致性（拆主体层再换背景）、评论区互动图三条规则。

### 3. 专业画布编辑器

基于 react-konva 实现，不是玩具级 demo：

- 图层文档模型（主体 / 背景 / 文字层），JSONB 持久化，切换会话不丢；
- 视口缩放平移、选区（点选 + 笔刷）、撤销重做、前后对比滑杆；
- rembg 抠图拆层、局部消除/替换、11 参调色、旋转翻转、AI 扩图与超分。

### 4. 异步任务与实时进度

- ARQ + Redis 队列执行耗时任务（生图、抠图、批量处理）；
- Redis Pub/Sub + SSE 把进度实时推给前端，无需轮询；
- 基于 run_id 的幂等任务重投机制，处理断线与重复投递。

### 5. 低配实例适配（本次改造重点）

原始教学项目面向常规服务器，部署在 2 核 1.7 GB 的 ECS 上时暴露两个问题，均已解决：

| 问题 | 处理 |
|---|---|
| rembg 默认 bria-rmbg 模型 977 MB，从 GitHub 约 20 KB/s，需十余小时 | 改用轻量 u2netp（4.4 MB）；需要高精度时从 ModelScope 国内镜像下载同 SHA256 量化模型 |
| 内存不足导致加载模型时被 OOM killer 杀死 | 增加 4 GB swap；session 复用避免重复加载；任务超时 300s → 1200s，模型调用 180s → 600s |

拆层从"卡在 99% 十几小时"变成几十秒完成。

### 6. 生产部署与安全

- Docker 多阶段构建，前端编译产物由后端同源托管；Compose profile 区分开发/部署；
- Nginx 反向代理：应用 → 7302，MinIO → 独立 HTTPS 子域（避免 V4 签名路径冲突）；
- Let's Encrypt 证书 + 自动续期，HTTP 强制跳 HTTPS；
- Secure Cookie 会话（配合 HTTPS），JWT_SECRET 随机生成；
- 安全组最小端口开放，旧明文端口不再对外。

---

## 技术决策

| 决策 | 为什么 |
|---|---|
| 为什么拆分主体/背景层而不是每次重新生图 | 重新生图无法保证角色一致性；图层化后可以只换背景、保留五官 |
| 为什么用 u2netp 而不是默认 bria-rmbg | 2 核 1.7 GB 机器跑不动 977 MB 模型；u2netp 精度略降但速度快 200 倍，配合后处理可接受 |
| 为什么 MinIO 用独立子域而不是 `/s3/` 路径 | 路径前缀会进入 S3 V4 签名计算，导致 SignatureDoesNotMatch |
| 为什么 `APP_ENV=production` 必须配 HTTPS | Cookie 带 Secure 标记后，HTTP 下浏览器不回传，会表现为"已登录但每次都 401" |
| 为什么计划要服务端二次校验 | LangGraph 输出的 tool_calls 可能参数缺失或依赖成环，不能直接执行 |
| 为什么用 ARQ 不用 Celery | 轻量、原生 asyncio、与 FastAPI 技术栈一致，这个量级不需要 Celery 的运维成本 |

---

## 技术栈

| 层 | 技术 |
|---|---|
| 前端 | React 19、TypeScript、Vite、Tailwind CSS、react-konva |
| 后端 | Python 3.13、FastAPI、SQLAlchemy、Alembic、LangChain、LangGraph |
| 异步 | ARQ、Redis Pub/Sub、SSE |
| 模型 | 阿里云百炼 DashScope：`qwen-image-3.0-pro`（生图/编辑）、`qwen-plus`（规划） |
| 抠图 | rembg（u2netp），ModelScope 国内镜像 |
| 数据 | PostgreSQL（业务 + JSONB 图层）、Redis（队列/消息）、MinIO（S3 图片存储） |
| 部署 | Docker 多阶段构建、Docker Compose profile、Nginx、Let's Encrypt |

---

## 目录结构

```
backend/app/
├── agent/        LangGraph Agent 与计划校验
├── tools/        21 种编辑工具注册表
├── providers/    AI 模型 Provider（mock / dashscope）
├── edits/        图像处理：抠图、调色、文字、分割
├── services/     业务服务层
├── tasks/        ARQ 异步任务
├── routers/      REST API
├── models/       SQLAlchemy 数据模型
└── schemas/      Pydantic 契约
frontend/src/
├── pages/        首页 / 创作 / 候选 / 编辑 / 导出 / 批量
├── components/landing/  落地页与场景模板
├── components/editor/   画布、工具栏、图层面板、对话区
├── hooks/        数据请求与状态管理
├── lib/          画布、图层、批量等工具函数
└── stores/       轻量状态
docker-compose.yml  服务编排（profile: deploy）
Dockerfile          多阶段构建
```

---

## 本地运行

**前置**：Docker >= 20（含 Compose）、Python 3.13、Node 18+；一个阿里云百炼 API Key（可选，Mock 模式可免费跑通全流程）。

```bash
git clone <your-repo-url>
cd <your-repo-dir>
cp .env.example .env
# 编辑 .env：
#   APP_ENV=development  （本地 HTTP 调试用）
#   IMAGE_PROVIDER=mock  （零成本跑通）或 dashscope（填 DASHSCOPE_API_KEY）

# 启动中间件
docker compose up -d postgres redis minio

# 构建并启动应用
docker compose --profile deploy up -d --build
docker compose --profile deploy exec app alembic upgrade head
```

访问 <http://localhost:7302>，健康接口 `/api/health` 三个字段全为 `ok` 即正常。

> 注意：`.env` 含密钥，已被 `.gitignore` 排除，请勿提交。

---

## 数据与合规

- 仓库不含任何 API Key、`.env` 真实值、模型文件（`.onnx`）或构建产物；
- 生图调用真实消耗百炼额度，演示时可切 Mock 模式；
- 品牌名「番茄风」为个人项目命名，非番茄小说官方产品，与原平台无关联。

---

## 二次开发说明

本项目**基于 [yuyuanweb/ai-picture-editor](https://github.com/yuyuanweb/ai-picture-editor) 二次开发**，原始项目来自编程导航（鱼皮）的付费教学课程，感谢原作者提供的完整全栈实现与教学资料。

在原始项目基础上，本次改造完成了：产品场景从电商物料重构为小说配图；新增五类场景模板与领域化 Agent 提示词；针对 2 核 1.7 GB 低配实例做模型与超时适配；完成 HTTPS 生产部署与安全加固；修正不存在的模型 ID。详见上文「低配实例适配」与「技术决策」。

---

## 致谢

- 原始教学项目：[yuyuanweb/ai-picture-editor](https://github.com/yuyuanweb/ai-picture-editor) 与编程导航（鱼皮）
- 图像生成：阿里云百炼 qwen-image / qwen-plus
- 抠图模型：rembg、ModelScope RMBG-2.0
