# 使用 Gemini CLI 进行文件管理

使用 Gemini CLI 探索、分析和修改您的代码库。在本指南中，您将学习如何为 Gemini CLI 提供文件和目录、修改和创建文件，以及控制 Gemini CLI 可以看到什么。

## 前提条件

- 已安装并认证 Gemini CLI。
- 一个要处理的项目目录（例如，git 仓库）。

## 通过读取文件提供上下文

Gemini CLI 通常会尝试读取相关文件，有时会提示您授权（取决于您的设置）。为确保 Gemini CLI 使用文件，您也可以直接包含它。

### 直接文件包含（`@`）

如果您知道要处理的文件的路径，使用 `@` 符号。这会强制 CLI 立即读取文件并将其内容注入您的提示。

```bash
`@src/components/UserProfile.tsx Explain how this component handles user data.`
```

### 处理多个文件

复杂功能通常跨越多个文件。您可以链接 `@` 引用，给 agent 一个依赖关系的完整图景。

```bash
`@src/components/UserProfile.tsx @src/types/User.ts Refactor the component to use the updated User interface.`
```

### 包含整个目录

对于广泛的问题或重构，您可以包含整个目录。对大文件夹要小心，因为这会消耗更多 token。

```bash
`@src/utils/ Check these utility functions for any deprecated API usage.`
```

## 如何查找文件（探索）

如果您_不_知道确切的文件路径，您可以要求 Gemini CLI 为您找到它。这在导航新代码库或查找特定逻辑时很有用。

### 场景：查找组件定义

您知道有一个 `UserProfile` 组件，但您不知道它在哪里。

```none
`Find the file that defines the UserProfile component.`
```

Gemini 使用 `glob` 或 `list_directory` 工具搜索您的项目结构。它会返回特定路径（例如 `src/components/UserProfile.tsx`），您可以在下一轮中使用 `@` 来使用它。

<!-- prettier-ignore -->
> [!TIP]
> 您也可以请求文件列表，例如"Show me all the TypeScript configuration files in the root directory."

## 如何修改代码

一旦 Gemini CLI 有了上下文，您可以指导它进行特定编辑。Agent 能够进行复杂的重构，而不仅仅是简单的文本替换。

```none
`Update @src/components/UserProfile.tsx to show a loading spinner if the user data is null.`
```

Gemini CLI 使用 `replace` 工具提出针对性的代码更改。

### 创建新文件

您也可以要求 agent 创建全新的文件或文件夹结构。

```none
`Create a new file @src/components/LoadingSpinner.tsx with a simple Tailwind CSS spinner.`
```

Gemini CLI 使用 `write_file` 工具从头生成新文件。

## 审查和确认更改

Gemini CLI 优先考虑安全。在任何文件被修改之前，它会呈现建议更改的统一差异。

```diff
- if (!user) return null;
+ if (!user) return <LoadingSpinner />;
```

- **红色行（-）：** 将被删除的代码。
- **绿色行（+）：** 将被添加的代码。

按 **y** 确认并将更改应用到您的本地文件系统。如果差异看起来不对，按 **n** 取消并优化您的提示。

## 验证结果

编辑完成后，验证修复。您可以简单地再次读取文件，或者更好的是，运行项目的测试。

```none
`Run the tests for the UserProfile component.`
```

Gemini CLI 使用 `run_shell_command` 工具执行您的测试运行器（例如 `npm test` 或 `jest`）。这确保更改没有破坏现有功能。

## 高级：控制 Gemini 看到什么

默认情况下，Gemini CLI 尊重您的 `.gitignore` 文件。它不会读取或搜索 `node_modules`、构建产物或其他被忽略的路径。

如果您有敏感文件（如 `.env`）或大型资产，您想在 Git 中_不_忽略但对 AI 隐藏，您可以在项目根目录创建 `.geminiignore` 文件。

**示例 `.geminiignore`：**

```text
.env
local-db-dump.sql
private-notes.md
```

## 下一步

- 学习如何[管理上下文和记忆](memory-management.md)以在长会话中保持 agent 更聪明。
- 查看[执行 shell 命令](shell-commands.md)了解更多关于运行测试和构建的内容。
- 探索技术[文件系统参考](../../tools/file-system.md)了解高级工具参数。