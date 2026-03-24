# 使用 GEMINI.md 文件提供上下文

上下文文件使用默认名称 `GEMINI.md`，是向 Gemini 模型提供指令上下文的强大功能。您可以使用这些文件提供项目特定指令、定义人设或提供编码风格指南，使 AI 的响应更准确并根据您的需求定制。

您可以在上下文文件中定义一次指令，而不必在每个提示中重复指令。

## 理解上下文层次结构

CLI 使用分层系统来获取上下文。它从多个位置加载各种上下文文件，将所有找到的文件内容连接起来，并在每个提示中发送给模型。CLI 按以下顺序加载文件：

1. **全局上下文文件：**
   - **位置：** `~/.gemini/GEMINI.md`（在您的用户主目录中）。
   - **范围：** 为您的所有项目提供默认指令。

2. **环境和工作区上下文文件：**
   - **位置：** CLI 在您配置的工作区目录及其父目录中搜索 `GEMINI.md` 文件。
   - **范围：** 提供与您当前处理的项目相关的上下文。

3. **即时（JIT）上下文文件：**
   - **位置：** 当工具访问文件或目录时，CLI 自动扫描该目录及其祖先目录（直到受信任的根）中的 `GEMINI.md` 文件。
   - **范围：** 让模型仅在需要时发现特定组件的高度特定指令。

CLI 页脚显示已加载上下文文件的数量，这为您提供了活动指令上下文的快速视觉提示。

### 示例 `GEMINI.md` 文件

以下是在 TypeScript 项目根目录的 `GEMINI.md` 文件中可以包含的内容示例：

```markdown
# Project: My TypeScript Library

## General Instructions

- When you generate new TypeScript code, follow the existing coding style.
- Ensure all new functions and classes have JSDoc comments.
- Prefer functional programming paradigms where appropriate.

## Coding Style

- Use 2 spaces for indentation.
- Prefix interface names with `I` (for example, `IUserService`).
- Always use strict equality (`===` and `!==`).
```

## 使用 `/memory` 命令管理上下文

您可以使用 `/memory` 命令与已加载的上下文文件交互。

- **`/memory show`**：显示当前分层内存的完整连接内容。这让您可以检查提供给模型的确切指令上下文。
- **`/memory reload`**：强制从所有配置位置重新扫描和重新加载所有 `GEMINI.md` 文件。
- **`/memory add <text>`**：将您的文本追加到全局 `~/.gemini/GEMINI.md` 文件。这让您可以即时添加持久记忆。

## 使用导入模块化上下文

您可以使用 `@file.md` 语法从其他文件导入内容，将大型 `GEMINI.md` 文件分解为更小、更易管理的组件。此功能支持相对路径和绝对路径。

**带导入的示例 `GEMINI.md`：**

```markdown
# Main GEMINI.md file

This is the main content.

@./components/instructions.md

More content here.

@../shared/style-guide.md
```

有关更多详细信息，请参阅 [Memory Import Processor](../reference/memport.md) 文档。

## 自定义上下文文件名称

虽然 `GEMINI.md` 是默认文件名，但您可以在 `settings.json` 文件中配置它。要指定不同的名称或名称列表，请使用 `context.fileName` 属性。

**示例 `settings.json`：**

```json
{
  "context": {
    "fileName": ["AGENTS.md", "CONTEXT.md", "GEMINI.md"]
  }
}
```

## 下一步

- 了解[忽略文件](./gemini-ignore.md)以从上下文系统中排除内容。
- 探索[Memory 工具](../tools/memory.md)以保存持久记忆。
- 了解如何使用[自定义命令](./custom-commands.md)自动化常见提示。