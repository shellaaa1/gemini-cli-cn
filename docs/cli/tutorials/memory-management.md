# 管理上下文和记忆

控制 Gemini CLI 对您和您项目的了解。在本指南中，您将学习如何使用 `GEMINI.md` 定义项目级规则、教 agent 持久化事实并检查活动上下文。

## 前提条件

- 已安装并认证 Gemini CLI。
- 一个要强制执行特定规则的项目目录。

## 为什么管理上下文？

Gemini CLI 很强大但很通用。它不知道您偏好的测试框架、缩进风格或您对 TypeScript 中 `any` 的偏好。上下文管理通过给 agent 持久记忆来解决这个问题。

当您想：

- **强制标准：** 确保每个生成的文件符合您团队的风格指南。
- **设定角色：** 告诉 agent 扮演"高级 Rust 工程师"或"QA 专家"。
- **记住事实：** 保存"我的数据库端口是 5432"等细节，这样您不必重复它们。

## 如何定义项目级规则（GEMINI.md）

控制 agent 行为最强大的方式是通过 `GEMINI.md` 文件。这些是包含指令的 Markdown 文件，会自动加载到每个对话中。

### 场景：创建项目上下文文件

1. 在项目根目录，创建一个名为 `GEMINI.md` 的文件。

2. 添加您的指令：

   ```markdown
   # Project Instructions

   - **Framework:** We use React with Vite.
   - **Styling:** Use Tailwind CSS for all styling. Do not write custom CSS.
   - **Testing:** All new components must include a Vitest unit test.
   - **Tone:** Be concise. Don't explain basic React concepts.
   ```

3. 开始新会话。Gemini CLI 现在会自动知道这些规则。

### 场景：使用层次结构

上下文按层次加载。这允许您对所有内容有通用规则，对子项目有特定规则。

1. **全局：** `~/.gemini/GEMINI.md`（您处理的_每个_项目的规则）。
2. **项目根：** `./GEMINI.md`（当前仓库的规则）。
3. **子目录：** `./src/GEMINI.md`（特定于 `src` 文件夹的规则）。

**示例：** 您可能在全局配置中设置"Always use strict typing"，但只在后端仓库中设置"Use Python 3.11"。

## 如何教 agent 事实（Memory）

有时您不想写配置文件。您只想告诉 agent 一次并让它永远记住。您可以在聊天中自然地做到这一点。

### 场景：保存记忆

只需告诉 agent 记住某事。

**提示：** `Remember that I prefer using 'const' over 'let' wherever possible.`

Agent 将使用 `save_memory` 工具将此事实存储在您的全局记忆文件中。

**提示：** `Save the fact that the staging server IP is 10.0.0.5.`

### 场景：在对话中使用记忆

一旦事实被保存，您不需要显式调用它。Agent"知道"它。

**下一个提示：** `Write a script to deploy to staging.`

**Agent 响应：** "I'll write a script to deploy to **10.0.0.5**..."

## 如何管理和检查上下文

随着项目增长，您可能想确切查看 agent 正在遵循哪些指令。

### 场景：查看活动上下文

要查看当前加载的完整、连接的指令集（来自所有 `GEMINI.md` 文件和保存的记忆），使用 `/memory show` 命令。

**命令：** `/memory show`

这会打印模型在会话开始时收到的原始文本。它非常适合调试 agent 可能忽略规则的原因。

### 场景：刷新上下文

如果您在会话运行时编辑了 `GEMINI.md` 文件，agent 不会立即知道。使用以下命令强制重新加载：

**命令：** `/memory reload`

## 最佳实践

- **保持专注：** 避免向 `GEMINI.md` 添加过多内容。保持指令可操作且与代码生成相关。
- **使用负面约束：** 明确告诉 agent_不_做什么（例如"Do not use class components"）通常比模糊的正面指令更有效。
- **经常审查：** 定期检查您的 `GEMINI.md` 文件以删除过时规则。

## 下一步

- 学习[会话管理](session-management.md)了解短期历史如何工作。
- 探索[命令参考](../../reference/commands.md)了解更多 `/memory` 选项。
- 阅读[项目上下文](../../cli/gemini-md.md)的技术规范。