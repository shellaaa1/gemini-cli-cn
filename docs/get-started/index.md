# Gemini CLI 入门

欢迎使用 Gemini CLI！本指南将帮助您安装、配置并开始使用 Gemini CLI，直接从终端增强您的工作流程。

## 快速入门：安装、认证、配置和使用 Gemini CLI

Gemini CLI 将先进语言模型的力量直接带到您的命令行界面。作为 AI 驱动的助手，Gemini CLI 可以帮助您完成各种任务，从理解和生成代码到审查和编辑文档。

## 安装

安装和运行 Gemini CLI 的标准方法使用 `npm`：

```bash
npm install -g @google/gemini-cli
```

安装 Gemini CLI 后，从命令行运行：

```bash
gemini
```

有关更多安装选项，请参阅 [Gemini CLI 安装](./installation.md)。

## 认证

要开始使用 Gemini CLI，您必须使用 Google 服务进行身份验证。在大多数情况下，您可以使用现有的 Google 账户登录：

1. 安装后运行 Gemini CLI：

   ```bash
   gemini
   ```

2. 当被问及"您希望如何为此项目进行身份验证？"时，选择 **1. Sign in with Google**。

3. 选择您的 Google 账户。

4. 点击 **Sign in**。

某些账户类型可能需要您配置 Google Cloud 项目。有关更多信息，包括其他身份验证方法，请参阅 [Gemini CLI 认证设置](./authentication.md)。

## 配置

Gemini CLI 提供多种配置其行为的方式，包括环境变量、命令行参数和设置文件。

要探索您的配置选项，请参阅 [Gemini CLI 配置](../reference/configuration.md)。

## 使用

安装和认证后，您可以通过在终端中发出命令和提示开始使用 Gemini CLI。让它生成代码、解释文件等。

要探索 Gemini CLI 的功能，请参阅 [Gemini CLI 示例](./examples.md)。

## 检查使用量和配额

您可以使用 `/stats model` 命令检查当前的 token 使用量和配额信息。此命令提供当前会话 token 使用量的快照，以及支持模型的整体配额和使用量。

有关 `/stats` 命令及其子命令的更多信息，请参阅 [命令参考](../reference/commands.md#stats)。

## 下一步

- 按照 [文件管理](../cli/tutorials/file-management.md) 指南开始使用您的代码库。
- 查看 [Shell 命令](../cli/tutorials/shell-commands.md) 了解终端集成。