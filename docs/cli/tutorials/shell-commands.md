# 执行 Shell 命令

使用 CLI 运行构建、管理 git 并自动化系统任务，无需离开对话。在本指南中，您将学习如何直接运行命令、自动化复杂工作流程并安全管理后台进程。

## 前提条件

- 已安装并认证 Gemini CLI。
- 基本熟悉您系统的 shell（Bash、Zsh、PowerShell 等）。

## 如何直接运行命令（`!`）

有时您只需要检查文件大小或 git 状态，而不需要让 AI 为您做。您可以使用 `!` 前缀将命令直接传递给您的 shell。

**示例：** `!ls -la`

这会立即执行 `ls -la` 并将输出打印到您的终端。Gemini CLI 还会在当前会话上下文中记录命令及其输出，以便模型可以在后续提示中引用它。非常大的输出可能会被截断。

### 场景：进入 Shell 模式

如果您要做大量手动工作，通过输入 `!` 并按 **Enter** 切换"Shell 模式"。现在，您输入的所有内容都会发送到 shell，直到您退出（通常按 **Esc** 或输入 `exit`）。

## 如何自动化复杂任务

您可以结合 Gemini CLI 和 shell 命令来自动化任务。

### 场景：运行测试并修复失败

您想运行测试并修复任何失败。

**提示：**
`Run the unit tests. If any fail, analyze the error and try to fix the code.`

**工作流程：**

1. Gemini 调用 `run_shell_command('npm test')`。
2. 您看到确认提示：`Allow command 'npm test'? [y/N]`。
3. 您按 `y`。
4. 测试运行。如果失败，Gemini 读取错误输出。
5. Gemini 使用 `read_file` 检查失败的测试。
6. Gemini 使用 `replace` 修复 bug。
7. Gemini 再次运行 `npm test` 验证修复。

这个循环让 Gemini 自主工作。

## 如何管理后台进程

您可以要求 Gemini 启动长时间运行的任务，如开发服务器或文件监视器。

**提示：** `Start the React dev server in the background.`

Gemini 将运行命令（例如 `npm run dev`）并分离它。

### 场景：查看活动 shell

要查看后台正在运行什么，使用 `/shells` 命令。

**命令：** `/shells`

这将打开一个仪表板，您可以在其中查看日志或终止失控进程。

## 如何处理交互式命令

Gemini CLI 尝试通过将输出流式传输给您来处理交互式命令（如 `git add -p` 或确认提示）。但是，对于高度交互的工具（如 `vim` 或 `top`），通常最好在单独的终端窗口中自己运行它们或使用 `!` 前缀。

## 安全功能

给 AI 访问您 shell 的权限很强大但有风险。Gemini CLI 包含多层安全保护。

### 确认提示

默认情况下，agent 请求的**每个** shell 命令都需要您的明确批准。

- **Allow once：** 运行命令一次。
- **Allow always：** 在会话的其余部分信任此特定命令。
- **Deny：** 停止 agent。

### 沙箱

为了最大安全性，特别是在运行不受信任的代码或探索新项目时，我们强烈建议启用沙箱。这会在安全的 Docker 容器内运行所有 shell 命令。

**启用沙箱：** 启动 CLI 时使用 `--sandbox` 标志：`gemini --sandbox`。

## 下一步

- 学习[沙箱](../../cli/sandbox.md)以安全运行破坏性命令。
- 查看 [Shell 工具参考](../../tools/shell.md)了解超时和工作目录等配置选项。
- 探索[任务规划](task-planning.md)了解 shell 命令如何融入更大的工作流程。