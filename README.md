# 番茄风小说配图智能体

> 一句话，画出小说里的那个世界 —— 面向小说作者与书友的 AI 配图创作台。

在线演示：https://8-153-159-227.sslip.io

---

## 一、项目简介

这是一个把「文字描述」变成「小说配图」的 AI 全栈应用。用户在创作页输入一句话描述人物或场景，即可一次生成 4 张候选插画；选中后进入画布编辑器，可继续抠图、换背景、局部精修、加文字、拆分图层，最后导出 1:1 / 3:4 / 16:9 等常用尺寸，直接用于章节配图、封面或评论区互动。

核心特点：

- **小说场景原生**：首页和创作页内置角色立绘、场景插画、章节封面、评论区金句卡、书评表情包五类模板，点击即可填入提示词。
- **Agent 驱动修图**：对话式输入需求，Agent 自动规划步骤并调用工具执行，支持多步确认、单步重试。
- **专业画布编辑**：基于 Konva 的图层系统、选区、撤销重做、前后对比。
- **生产可部署**：Docker Compose 一条命令启动，Nginx + Let's Encrypt 证书，SSE 实时进度推送。

---

## 二、业务场景

| 场景 | 用法 | 典型产出 |
|---|---|---|
| 写小说配图 | 描述人物外貌与场景氛围，生成角色立绘和章节插画，再精修到满意 | 3:4 角色立绘、16:9 场景插画 |
| 章节封面 | 生成带标题的封面图，中央预留书名位置 | 2:3 封面 |
| 评论区互动 | 生成金句卡、书评表情包、话题配图，发帖时吸引互动 | 1:1 方图 |
| 角色一致性 | 拆出主体层后换背景/换表情，避免重画五官 | 同角色多场景 |

---

## 三、技术架构

前端：React 19 + TypeScript + Vite + Tailwind CSS + react-konva（画布引擎），通过 REST + SSE 与后端通信。

后端：Python 3.13 + FastAPI + SQLAlchemy + Alembic + LangChain/LangGraph。LangGraph Agent 负责规划，ToolRegistry 统一注册 21 种编辑工具，ARQ + Redis Pub/Sub 实现异步任务与实时进度推送。

数据与模型：PostgreSQL 存业务数据、Redis 做队列与消息、MinIO 存图片；阿里云百炼 qwen-image-3.0-pro 负责文生图与图像编辑，qwen-plus 负责规划；rembg（u2netp 轻量模型）负责抠图。

部署：Docker 多阶段构建 + Compose profile + Nginx 反向代理 + Let's Encrypt HTTPS。

---

## 四、二次开发说明

本项目基于开源教学项目 yuyuanweb/ai-picture-editor 二次开发，原始项目来自编程导航（鱼皮）的付费教学课程。感谢原作者提供的完整全栈实现与教学资料。

在原始项目基础上，本次改造完成了以下工作：

1. **产品场景重构**：从「电商商品物料」全面转向「小说配图 + 评论互动」，包括品牌名、站点标题、首页文案、导航、页面术语、提示词模板。
2. **小说配图模板系统**：首页与创作页新增 5 类一键模板（角色立绘 / 场景插画 / 章节封面 / 金句卡 / 表情包），模板提示词包含画风、构图比例、光线等结构化要素。
3. **Agent 提示词领域化**：改写 System Prompt 角色定位，新增小说配图优先、角色一致性、评论区互动图三条领域规则，保留原有工具调用规范。
4. **小内存机器适配**：将抠图模型替换为 u2netp（4.4 MB），增加 4 GB swap，调整任务超时与模型超时，使 2 核 1.7 GB 的 ECS 也能跑通拆层。
5. **生产部署与安全**：HTTPS 证书 + HTTP 自动跳转、Secure Cookie、S3 独立 HTTPS 子域、Nginx 图片代理、安全组最小端口开放。
6. **模型 ID 修正**：将不存在的 qwen-image-edit-max 修正为实测可用的 qwen-image-3.0-pro。

> 品牌名中的「番茄风」为个人项目命名，非番茄小说官方产品，与原平台无关联。

---

## 五、本地运行

前置条件：Docker >= 20（含 Compose）；一个阿里云百炼 API Key（可选，Mock 模式可免费跑通全流程）。

```bash
git clone <your-repo-url>
cd <your-repo-dir>
cp .env.example .env
# 编辑 .env：APP_ENV=production 时需 HTTPS；本地 HTTP 用 development
# 填 DASHSCOPE_API_KEY，IMAGE_PROVIDER=dashscope

docker compose up -d postgres redis minio
docker compose --profile deploy up -d --build
docker compose --profile deploy exec app alembic upgrade head
```

访问 http://localhost:7302 或部署后的 HTTPS 域名。将 .env 中 IMAGE_PROVIDER=mock 可不消耗 API 额度跑通完整交互流程。

---

## 六、简历写法参考

**项目名**：番茄风小说配图智能体 | AI 全栈 / AIGC 方向

**一句话描述**：基于 LangGraph Agent + AIGC 的小说配图创作平台，支持对话式生成角色立绘、场景插画与评论区互动配图，具备画布编辑、图层管理与异步任务能力。

**技术亮点**（可写进简历 3–4 条）：

- 设计 Provider 抽象层，一行配置切换 Mock / 阿里云百炼，集成 qwen-image 与 qwen-plus 实现文生图与意图规划。
- 基于 LangGraph 构建 Agent，ToolRegistry 统一注册 21 种编辑工具，服务端实现计划校验、拓扑排序与人机协作确认。
- 使用 ARQ + Redis Pub/Sub + SSE 实现耗时任务的异步执行与实时进度推送。
- 基于 react-konva 实现专业画布：图层文档、选区、撤销重做、前后对比滑杆。
- 优化 Docker 多阶段构建与国内镜像源策略，在 2 核 1.7 GB 实例上完成生产部署，HTTPS + Secure Cookie 保障会话安全。

**可能的面试追问**：Agent 计划如何校验？SSE 断线如何恢复？图层数据如何持久化？为什么选 ARQ 而不是 Celery？Cookie Secure 与 HTTP/HTTPS 的关系？

---

## 七、致谢

- 原始教学项目：yuyuanweb/ai-picture-editor 与编程导航（鱼皮）
- 图像生成：阿里云百炼 qwen-image / qwen-plus
- 抠图模型：rembg、ModelScope RMBG-2.0
