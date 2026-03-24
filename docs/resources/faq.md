# 常见问题解答 (FAQ)

本页面提供关于 Gemini CLI 使用过程中常见问题的解答和解决方案。

## 一般问题

本节解答关于 Gemini CLI 使用、安全性和故障排除一般错误的常见问题。

### 为什么我不能将第三方软件（如 Claude Code、OpenClaw、OpenCode）与 Gemini CLI 一起使用？

使用第三方软件、工具或服务来利用或借用 Gemini CLI 的 OAuth 身份验证来访问我们的后端服务是直接违反我们[适用条款和政策](tos-privacy.md)的行为。这样做绕过了我们预期的身份验证和安全结构，此类行为可能成为立即暂停或终止您账户的理由。如果您想将第三方编码 agent 与 Gemini 一起使用，支持且安全的方法是使用 Vertex AI 或 Google AI Studio API 密钥。

### 为什么我会收到 `API error: 429 - Resource exhausted` 错误？

此错误表示您已超出 API 请求限制。Gemini API 有速率限制以防止滥用并确保公平使用。

要解决此问题，您可以：

- **检查您的使用情况：** 在 Google AI Studio 或您的 Google Cloud 项目仪表板中查看您的 API 使用情况。
- **优化您的提示：** 如果您在短时间内发出许多请求，尝试批量处理您的提示或在请求之间引入延迟。
- **请求配额增加：** 如果您持续需要更高的限制，可以向 Google 请求配额增加。

### 为什么运行 `npm run start` 时会收到 `ERR_REQUIRE_ESM` 错误？

此错误通常发生在 Node.js 项目中 CommonJS 和 ES 模块之间存在不匹配时。

这通常是由于 `package.json` 或 `tsconfig.json` 中的配置错误。请确保：

1. 您的 `package.json` 有 `"type": "module"`。
2. 您的 `tsconfig.json` 在 `compilerOptions` 中有 `"module": "NodeNext"` 或兼容设置。

如果问题持续存在，尝试删除 `node_modules` 目录和 `package-lock.json` 文件，然后再次运行 `npm install`。

### 为什么我在统计输出中看不到缓存的 token 计数？

缓存 token 信息仅在使用缓存 token 时显示。此功能对 API 密钥用户（Gemini API 密钥或 Google Cloud Vertex AI）可用，但对 OAuth 用户（如 Google 个人/企业账户，如 Google Gmail 或 Google Workspace）不可用。这是因为 Gemini Code Assist API 不支持缓存内容创建。您仍然可以使用 Gemini CLI 中的 `/stats` 命令查看您的总 token 使用量。

## 安装和更新

### 如何检查我当前运行的 Gemini CLI 版本？

您可以使用以下方法之一检查当前的 Gemini CLI 版本：

- 从终端运行 `gemini --version` 或 `gemini -v`
- 使用包管理器检查全局安装的版本：
  - npm: `npm list -g @google/gemini-cli`
  - pnpm: `pnpm list -g @google/gemini-cli`
  - yarn: `yarn global list @google/gemini-cli`
  - bun: `bun pm ls -g @google/gemini-cli`
  - homebrew: `brew list --versions gemini-cli`
- 在活动的 Gemini CLI 会话中，使用 `/about` 命令

### 如何将 Gemini CLI 更新到最新版本？

如果您通过 `npm` 全局安装，使用命令 `npm install -g @google/gemini-cli@latest` 更新。如果您从源代码编译，从仓库拉取最新更改，然后使用命令 `npm run build` 重新构建。

## 平台特定问题

### 为什么在 Windows 上运行像 `chmod +x` 这样的命令时 CLI 会崩溃？

像 `chmod` 这样的命令是 Unix 类操作系统（Linux、macOS）特有的。它们在 Windows 上默认不可用。

要解决此问题，您可以：

- **使用 Windows 等效命令：** 代替 `chmod`，您可以使用 `icacls` 在 Windows 上修改文件权限。
- **使用兼容层：** Git Bash 或 Windows Subsystem for Linux (WSL) 等工具在 Windows 上提供 Unix 类环境，这些命令可以在其中工作。

## 配置

### 如何配置我的 `GOOGLE_CLOUD_PROJECT`？

您可以使用环境变量配置您的 Google Cloud 项目 ID。

在 shell 中设置 `GOOGLE_CLOUD_PROJECT` 环境变量：

**macOS/Linux**

```bash
export GOOGLE_CLOUD_PROJECT="your-project-id"
```

**Windows (PowerShell)**

```powershell
$env:GOOGLE_CLOUD_PROJECT="your-project-id"
```

要使此设置永久生效，将此行添加到 shell 的启动文件（例如 `~/.bashrc`、`~/.zshrc`）。

### 安全存储 API 密钥的最佳方式是什么？

在脚本中暴露 API 密钥或将其检入源代码控制是安全风险。

要安全存储您的 API 密钥，您可以：

- **使用 `.env` 文件：** 在项目的 `.gemini` 目录（`.gemini/.env`）中创建 `.env` 文件并在那里存储您的密钥。Gemini CLI 将自动加载这些变量。
- **使用系统的密钥环：** 对于最安全的存储，使用操作系统的秘密管理工具（如 macOS Keychain、Windows Credential Manager 或 Linux 上的秘密管理器）。然后您可以让脚本或环境在运行时从安全存储加载密钥。

### Gemini CLI 配置和设置文件存储在哪里？

Gemini CLI 配置存储在两个 `settings.json` 文件中：

1. 在您的主目录：`~/.gemini/settings.json`。
2. 在您的项目根目录：`./.gemini/settings.json`。

有关更多详情，请参阅 [Gemini CLI 配置](../reference/configuration.md)。

## Google AI Pro/Ultra 和订阅常见问题

### 在哪里可以了解更多关于我的 Google AI Pro 或 Google AI Ultra 订阅的信息？

要了解更多关于您的 Google AI Pro 或 Google AI Ultra 订阅，请访问您的[订阅设置](https://one.google.com)中的 **管理订阅**。

### 我如何知道我是否有 Google AI Pro 或 Ultra 的更高限制？

如果您订阅了 Google AI Pro 或 Ultra，您自动拥有 Gemini Code Assist 和 Gemini CLI 的更高限制。这些限制在 Gemini CLI 和 IDE 中的 agent 模式之间共享。您可以通过在[订阅设置](https://one.google.com)中检查您是否仍订阅 Google AI Pro 或 Ultra 来确认您有更高限制。

### 如果我订阅了 Google AI Pro 或 Ultra，使用 Gemini Code Assist 或 Gemini CLI 的隐私政策是什么？

要了解更多关于您的订阅管辖的隐私政策和服务条款，请访问 [Gemini Code Assist: 服务条款和隐私政策](https://developers.google.com/gemini-code-assist/resources/privacy-notices)。

### 我已升级到 Google AI Pro 或 Ultra，但仍然说我正在达到配额限制。这是 bug 吗？

您的 Google AI Pro 或 Ultra 订阅中的更高限制适用于 Gemini 2.5，包括 Gemini 2.5 Pro 和 Flash。它们是 Gemini CLI 和 Gemini Code Assist IDE 扩展中 agent 模式之间的共享配额。您可以在 [配额和限制](https://developers.google.com/gemini-code-assist/resources/quotas) 了解更多关于 Gemini CLI、Gemini Code Assist 和 Gemini Code Assist 中 agent 模式的配额限制。

### 如果我通过购买 Google AI Pro 或 Ultra 订阅来升级 Gemini CLI 和 Gemini Code Assist 的更高限制，Gemini 会开始使用我的数据来改进其机器学习模型吗？

如果您购买付费计划，Google 不会使用您的数据来改进 Google 的机器学习模型。注意：如果您决定继续使用 Gemini Code Assist 的免费版本 Gemini Code Assist for individuals，您也可以选择退出使用您的数据来改进 Google 的机器学习模型。有关更多信息，请参阅 [Gemini Code Assist for individuals 隐私声明](https://developers.google.com/gemini-code-assist/resources/privacy-notice-gemini-code-assist-individuals)。

## 没有看到您的问题？

搜索 [GitHub 上的 Gemini CLI 问答讨论](https://github.com/google-gemini/gemini-cli/discussions/categories/q-a) 或 [在 GitHub 上开始新讨论](https://github.com/google-gemini/gemini-cli/discussions/new?category=q-a)