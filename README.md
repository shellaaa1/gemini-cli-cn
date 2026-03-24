# Gemini CLI

[![Gemini CLI CI](https://github.com/google-gemini/gemini-cli/actions/workflows/ci.yml/badge.svg)](https://github.com/google-gemini/gemini-cli/actions/workflows/ci.yml)
[![Gemini CLI E2E (Chained)](https://github.com/google-gemini/gemini-cli/actions/workflows/chained_e2e.yml/badge.svg)](https://github.com/google-gemini/gemini-cli/actions/workflows/chained_e2e.yml)
[![Version](https://img.shields.io/npm/v/@google/gemini-cli)](https://www.npmjs.com/package/@google/gemini-cli)
[![License](https://img.shields.io/github/license/google-gemini/gemini-cli)](https://github.com/google-gemini/gemini-cli/blob/main/LICENSE)
[![View Code Wiki](https://assets.codewiki.google/readme-badge/static.svg)](https://codewiki.google/github.com/google-gemini/gemini-cli?utm_source=badge&utm_medium=github&utm_campaign=github.com/google-gemini/gemini-cli)

![Gemini CLI 截图](/docs/assets/gemini-screenshot.png)

Gemini CLI 是一个开源 AI 代理，将 Gemini 的强大功能直接带入您的终端。它提供了对 Gemini 的轻量级访问，为您提供了从提示词到模型的最直接路径。

在我们的[文档](https://geminicli.com/docs/)中了解 Gemini CLI 的全部内容。

## 🚀 为什么选择 Gemini CLI？

- **🎯 免费层级**：使用个人 Google 账户可享受每分钟 60 次请求和每天 1,000 次请求。
- **🧠 强大的 Gemini 3 模型**：访问增强的推理能力和 100 万 token 上下文窗口。
- **🔧 内置工具**：Google 搜索增强、文件操作、Shell 命令、网页抓取。
- **🔌 可扩展**：支持 MCP（模型上下文协议）以实现自定义集成。
- **💻 终端优先**：专为在命令行中工作的开发者设计。
- **🛡️ 开源**：Apache 2.0 许可证。

## 📦 安装

有关推荐的系统规格和详细的安装指南，请参阅 [Gemini CLI 安装、执行和发布](./docs/get-started/installation.md)。

### 快速安装

#### 使用 npx 即时运行

```bash
# 使用 npx（无需安装）
npx @google/gemini-cli
```

#### 使用 npm 全局安装

```bash
npm install -g @google/gemini-cli
```

#### 使用 Homebrew 全局安装（macOS/Linux）

```bash
brew install gemini-cli
```

#### 使用 MacPorts 全局安装（macOS）

```bash
sudo port install gemini-cli
```

#### 使用 Anaconda 安装（适用于受限环境）

```bash
# 创建并激活新环境
conda create -y -n gemini_env -c conda-forge nodejs
conda activate gemini_env

# 通过 npm 全局安装 Gemini CLI（在环境内）
npm install -g @google/gemini-cli
```

## 发布节奏和标签

有关更多详细信息，请参阅[发布说明](./docs/releases.md)。

### 预览版

新的预览版将于每周二 UTC 23:59 发布。这些版本尚未经过全面验证，可能包含回归问题或其他未解决的问题。请帮助我们测试，使用 `preview` 标签安装。

```bash
npm install -g @google/gemini-cli@preview
```

### 稳定版

- 新的稳定版将于每周二 UTC 20:00 发布，这将是上周 `preview` 版本的完整升级版本，加上所有错误修复和验证。使用 `latest` 标签。

```bash
npm install -g @google/gemini-cli@latest
```

### 每日构建版

- 新版本将于每天 UTC 00:00 发布。这将包含发布时主分支上的所有更改。应假设存在待验证和问题。使用 `nightly` 标签。

```bash
npm install -g @google/gemini-cli@nightly
```

## 📋 核心功能

### 代码理解与生成

- 查询和编辑大型代码库
- 使用多模态功能从 PDF、图片或草图生成新应用
- 使用自然语言调试问题和故障排除

### 自动化与集成

- 自动化运维任务，如查询拉取请求或处理复杂的变基操作
- 使用 MCP 服务器连接新功能，包括[使用 Imagen、Veo 或 Lyria 进行媒体生成](https://github.com/GoogleCloudPlatform/vertex-ai-creative-studio/tree/main/experiments/mcp-genmedia)
- 在脚本中以非交互方式运行，实现工作流自动化

### 高级功能

- 使用内置的 [Google 搜索](https://ai.google.dev/gemini-api/docs/grounding)增强查询，获取实时信息
- 对话检查点功能，可保存和恢复复杂会话
- 自定义上下文文件（GEMINI.md），为项目定制行为

### GitHub 集成

使用 [**Gemini CLI GitHub Action**](https://github.com/google-github-actions/run-gemini-cli) 将 Gemini CLI 直接集成到您的 GitHub 工作流中：

- **拉取请求审查**：自动化代码审查，提供上下文反馈和建议
- **Issue 分类**：基于内容分析自动标记和确定 GitHub issue 的优先级
- **按需协助**：在 issue 和拉取请求中提及 `@gemini-cli` 获取调试、解释或任务委托帮助
- **自定义工作流**：构建适合团队需求的自动化、定时和按需工作流

## 🔐 认证选项

选择最适合您需求的认证方式：

### 选项 1：使用 Google 登录（使用 Google 账户进行 OAuth 登录）

**✨ 最适合：** 个人开发者以及拥有 Gemini Code Assist 许可证的用户。（详情请参阅[配额限制和服务条款](https://cloud.google.com/gemini/docs/quotas)）

**优势：**

- **免费层级**：每分钟 60 次请求和每天 1,000 次请求
- **Gemini 3 模型**，配备 100 万 token 上下文窗口
- **无需管理 API 密钥** - 只需使用 Google 账户登录
- **自动更新**到最新模型

#### 启动 Gemini CLI，然后选择"使用 Google 登录"并在提示时按照浏览器认证流程操作

```bash
gemini
```

#### 如果您使用的是来自组织的付费 Code Assist 许可证，请记得设置 Google Cloud 项目

```bash
# 设置您的 Google Cloud 项目
export GOOGLE_CLOUD_PROJECT="YOUR_PROJECT_ID"
gemini
```

### 选项 2：Gemini API 密钥

**✨ 最适合：** 需要特定模型控制或付费层级访问的开发者

**优势：**

- **免费层级**：使用 Gemini 3 每天 1,000 次请求（flash 和 pro 混合）
- **模型选择**：选择特定的 Gemini 模型
- **按用量计费**：需要时升级以获得更高限制

```bash
# 从 https://aistudio.google.com/apikey 获取您的密钥
export GEMINI_API_KEY="YOUR_API_KEY"
gemini
```

### 选项 3：Vertex AI

**✨ 最适合：** 企业团队和生产工作负载

**优势：**

- **企业功能**：高级安全性和合规性
- **可扩展**：通过计费账户获得更高速率限制
- **集成**：与现有 Google Cloud 基础设施配合使用

```bash
# 从 Google Cloud Console 获取您的密钥
export GOOGLE_API_KEY="YOUR_API_KEY"
export GOOGLE_GENAI_USE_VERTEXAI=true
gemini
```

对于 Google Workspace 账户和其他认证方式，请参阅[认证指南](./docs/get-started/authentication.md)。

## 🚀 快速入门

### 基本用法

#### 在当前目录启动

```bash
gemini
```

#### 包含多个目录

```bash
gemini --include-directories ../lib,../docs
```

#### 使用特定模型

```bash
gemini -m gemini-2.5-flash
```

#### 脚本用的非交互模式

获取简单的文本响应：

```bash
gemini -p "解释这个代码库的架构"
```

对于更高级的脚本，包括如何解析 JSON 和处理错误，使用 `--output-format json` 标志获取结构化输出：

```bash
gemini -p "解释这个代码库的架构" --output-format json
```

对于实时事件流（适用于监控长时间运行的操作），使用 `--output-format stream-json` 获取换行分隔的 JSON 事件：

```bash
gemini -p "运行测试并部署" --output-format stream-json
```

### 快速示例

#### 启动新项目

```bash
cd new-project/
gemini
> 为我写一个 Discord 机器人，使用我将提供的 FAQ.md 文件回答问题
```

#### 分析现有代码

```bash
git clone https://github.com/google-gemini/gemini-cli
cd gemini-cli
gemini
> 给我一个昨天所有更改的摘要
```

## 📚 文档

### 入门指南

- [**快速入门指南**](./docs/get-started/index.md) - 快速上手。
- [**认证设置**](./docs/get-started/authentication.md) - 详细的认证配置。
- [**配置指南**](./docs/reference/configuration.md) - 设置和自定义。
- [**键盘快捷键**](./docs/reference/keyboard-shortcuts.md) - 提高效率的技巧。

### 核心功能

- [**命令参考**](./docs/reference/commands.md) - 所有斜杠命令（`/help`、`/chat` 等）。
- [**自定义命令**](./docs/cli/custom-commands.md) - 创建您自己的可重用命令。
- [**上下文文件（GEMINI.md）**](./docs/cli/gemini-md.md) - 为 Gemini CLI 提供持久上下文。
- [**检查点**](./docs/cli/checkpointing.md) - 保存和恢复对话。
- [**Token 缓存**](./docs/cli/token-caching.md) - 优化 token 使用。

### 工具与扩展

- [**内置工具概览**](./docs/reference/tools.md)
  - [文件系统操作](./docs/tools/file-system.md)
  - [Shell 命令](./docs/tools/shell.md)
  - [网页抓取与搜索](./docs/tools/web-fetch.md)
- [**MCP 服务器集成**](./docs/tools/mcp-server.md) - 使用自定义工具扩展。
- [**自定义扩展**](./docs/extensions/index.md) - 构建和分享您自己的命令。

### 高级主题

- [**无头模式（脚本化）**](./docs/cli/headless.md) - 在自动化工作流中使用 Gemini CLI。
- [**IDE 集成**](./docs/ide-integration/index.md) - VS Code 伴侣。
- [**沙箱与安全**](./docs/cli/sandbox.md) - 安全执行环境。
- [**受信任文件夹**](./docs/cli/trusted-folders.md) - 按文件夹控制执行策略。
- [**企业指南**](./docs/cli/enterprise.md) - 在企业环境中部署和管理。
- [**遥测与监控**](./docs/cli/telemetry.md) - 使用情况跟踪。
- [**工具参考**](./docs/reference/tools.md) - 内置工具概览。
- [**本地开发**](./docs/local-development.md) - 本地开发工具。

### 故障排除与支持

- [**故障排除指南**](./docs/resources/troubleshooting.md) - 常见问题和解决方案。
- [**常见问题**](./docs/resources/faq.md) - 常见问题解答。
- 使用 `/bug` 命令直接从 CLI 报告问题。

### 使用 MCP 服务器

在 `~/.gemini/settings.json` 中配置 MCP 服务器，以使用自定义工具扩展 Gemini CLI：

```text
> @github 列出我的开放拉取请求
> @slack 将今天的提交摘要发送到 #dev 频道
> @database 运行查询查找非活跃用户
```

有关设置说明，请参阅 [MCP 服务器集成指南](./docs/tools/mcp-server.md)。

## 🤝 贡献

我们欢迎贡献！Gemini CLI 完全开源（Apache 2.0），我们鼓励社区：

- 报告错误和建议功能。
- 改进文档。
- 提交代码改进。
- 分享您的 MCP 服务器和扩展。

有关开发设置、编码标准以及如何提交拉取请求，请参阅我们的[贡献指南](./CONTRIBUTING.md)。

查看我们的[官方路线图](https://github.com/orgs/google-gemini/projects/11)了解计划中的功能和优先级。

## 📖 资源

- **[官方路线图](./ROADMAP.md)** - 了解即将推出的内容。
- **[更新日志](./docs/changelogs/index.md)** - 查看最近的重大更新。
- **[NPM 包](https://www.npmjs.com/package/@google/gemini-cli)** - 包注册表。
- **[GitHub Issues](https://github.com/google-gemini/gemini-cli/issues)** - 报告错误或请求功能。
- **[安全公告](https://github.com/google-gemini/gemini-cli/security/advisories)** - 安全更新。

### 卸载

有关卸载说明，请参阅[卸载指南](./docs/resources/uninstall.md)。

## 📄 法律信息

- **许可证**：[Apache License 2.0](LICENSE)
- **服务条款**：[条款与隐私](./docs/resources/tos-privacy.md)
- **安全**：[安全策略](SECURITY.md)

---

<p align="center">
  由 Google 和开源社区用 ❤️ 构建
</p>