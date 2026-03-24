# 子 Agent（实验性）

子 Agent 是在主 Gemini CLI 会话中运行的专门 agent。它们设计用于处理特定的复杂任务——如深度代码库分析、文档查找或领域特定推理——而不会使主 agent 的上下文或工具集混乱。

<!-- prettier-ignore -->
> [!NOTE]
> 子 Agent 目前是实验性功能。
> 
要使用自定义子 agent，您必须确保在 `settings.json` 中启用它们（默认启用）：

```json
{
  "experimental": { "enableAgents": true }
}
```

## 什么是子 Agent？

子 Agent 是主 Gemini agent 可以为特定工作雇佣的"专家"。

- **专注上下文：** 每个子 agent 有自己的系统提示和人设。
- **专门工具：** 子 agent 可以拥有受限或专门的一组工具。
- **独立上下文窗口：** 与子 agent 的交互在单独的上下文循环中发生，这节省了主对话历史中的 token。

子 Agent 作为同名工具暴露给主 agent。当主 agent 调用工具时，它将任务委托给子 agent。一旦子 agent 完成任务，它会向主 agent 报告其发现。

## 如何使用子 Agent

您可以通过自动委托或在提示中显式强制使用子 agent。

### 自动委托

当任务与专门子 agent 的专业知识匹配时，Gemini CLI 的主 agent 会被指示使用它们。例如，如果您问"auth 系统如何工作？"，主 agent 可能决定调用 `codebase_investigator` 子 agent 执行研究。

### 强制子 agent（@ 语法）

您可以通过在提示开头使用 `@` 符号后跟子 agent 名称来显式将任务定向到特定子 agent。当您想绕过主 agent 的决策并直接找到专家时，这很有用。

**示例：**

```bash
@codebase_investigator Map out the relationship between the AgentRegistry and the LocalAgentExecutor.
```

当您使用 `@` 语法时，CLI 注入系统注释，推动主模型立即使用该特定子 agent 工具。

## 内置子 Agent

Gemini CLI 附带以下内置子 agent：

### 代码库调查器

- **名称：** `codebase_investigator`
- **目的：** 分析代码库、逆向工程并理解复杂依赖。
- **何时使用：** "身份验证系统如何工作？"、"绘制 `AgentRegistry` 类的依赖关系图。"
- **配置：** 默认启用。您可以在 `settings.json` 的 `agents.overrides` 下覆盖其设置。示例（强制使用特定模型并增加轮次）：
  ```json
  {
    "agents": {
      "overrides": {
        "codebase_investigator": {
          "modelConfig": { "model": "gemini-3-flash-preview" },
          "runConfig": { "maxTurns": 50 }
        }
      }
    }
  }
  ```

### CLI 帮助 Agent

- **名称：** `cli_help`
- **目的：** 获取关于 Gemini CLI 本身、其命令、配置和文档的专家知识。
- **何时使用：** "如何配置代理？"、"`/rewind` 命令做什么？"
- **配置：** 默认启用。

### 通用 Agent

- **名称：** `generalist_agent`
- **目的：** 将任务路由到适当的专门子 agent。
- **何时使用：** 隐式被主 agent 用于路由。不直接由用户调用。
- **配置：** 默认启用。无特定配置选项。

### 浏览器 Agent（实验性）

- **名称：** `browser_agent`
- **目的：** 使用可访问性树自动化 Web 浏览器任务——导航网站、填写表单、点击按钮以及从网页提取信息。
- **何时使用：** "前往 example.com 并填写联系表单"、"从此页面提取定价表"、"点击登录按钮并输入我的凭据。"

<!-- prettier-ignore -->
> [!NOTE]
> 这是目前正在积极开发的预览功能。

#### 前提条件

浏览器 agent 需要：

- **Chrome** 144 或更高版本（任何最近的稳定版本都可以）。
- **Node.js** 且 `npx` 可用（用于启动 [`chrome-devtools-mcp`](https://www.npmjs.com/package/chrome-devtools-mcp) 服务器）。

#### 启用浏览器 agent

浏览器 agent 默认禁用。在 `settings.json` 中启用：

```json
{
  "agents": {
    "overrides": {
      "browser_agent": {
        "enabled": true
      }
    }
  }
}
```

#### 会话模式

`sessionMode` 设置控制 Chrome 如何启动和管理。在 `agents.browser` 下设置：

```json
{
  "agents": {
    "overrides": {
      "browser_agent": {
        "enabled": true
      }
    },
    "browser": {
      "sessionMode": "persistent"
    }
  }
}
```

可用模式：

| 模式         | 描述                                                                                                                   |
| :----------- | :--------------------------------------------------------------------------------------------------------------------- |
| `persistent` | **（默认）** 使用存储在 `~/.gemini/cli-browser-profile/` 的持久配置文件启动 Chrome。Cookie、历史和设置在会话之间保留。   |
| `isolated`   | 使用临时配置文件启动 Chrome，会话结束后删除。用于清洁状态自动化。                                                        |
| `existing`   | 附加到已运行的 Chrome 实例。您必须先通过在 Chrome 中导航到 `chrome://inspect/#remote-debugging` 启用远程调试。不启动新浏览器进程。 |

#### 配置参考

所有浏览器特定设置放在 `settings.json` 的 `agents.browser` 下。

| 设置          | 类型      | 默认值         | 描述                                                               |
| :------------ | :-------- | :------------- | :----------------------------------------------------------------- |
| `sessionMode` | `string`  | `"persistent"` | 如何管理 Chrome：`"persistent"`、`"isolated"` 或 `"existing"`。    |
| `headless`    | `boolean` | `false`        | 以无头模式运行 Chrome（无可见窗口）。                                |
| `profilePath` | `string`  | —              | 浏览器配置文件目录的自定义路径。                                     |
| `visualModel` | `string`  | —              | 视觉 agent 的模型覆盖（例如 `"gemini-2.5-computer-use-preview-10-2025"`）。 |

#### 安全

浏览器 agent 执行以下安全限制：

- **阻止的 URL 模式：** `file://`、`javascript:`、`data:text/html`、`chrome://extensions` 和 `chrome://settings/passwords` 始终被阻止。
- **敏感操作确认：** 表单填写、文件上传和表单提交等操作需要通过标准策略引擎进行用户确认。

#### 视觉 agent

默认情况下，浏览器 agent 通过可访问性树使用元素 `uid` 值与页面交互。对于需要视觉识别的任务（例如"点击黄色按钮"或"找到红色错误消息"），您可以通过设置 `visualModel` 启用视觉 agent：

```json
{
  "agents": {
    "overrides": {
      "browser_agent": {
        "enabled": true
      }
    },
    "browser": {
      "visualModel": "gemini-2.5-computer-use-preview-10-2025"
    }
  }
}
```

启用后，agent 获得对 `analyze_screenshot` 工具的访问权限，该工具捕获屏幕截图并将其发送给视觉模型进行分析。模型返回坐标和元素描述，浏览器 agent 将其与 `click_at` 工具一起用于精确的基于坐标的交互。

<!-- prettier-ignore -->
> [!NOTE]
> 视觉 agent 需要 API 密钥或 Vertex AI 身份验证。使用"Sign in with Google"时不可用。

## 创建自定义子 Agent

您可以创建自己的子 agent 来自动化特定工作流或执行特定人设。要使用自定义子 agent，您必须在 `settings.json` 中启用它们：

```json
{
  "experimental": {
    "enableAgents": true
  }
}
```

### Agent 定义文件

自定义 agent 定义为带有 YAML frontmatter 的 Markdown 文件（`.md`）。您可以将它们放在：

1. **项目级：** `.gemini/agents/*.md`（与团队共享）
2. **用户级：** `~/.gemini/agents/*.md`（个人 agent）

### 文件格式

文件**必须**以三破折号 `---` 包围的 YAML frontmatter 开头。Markdown 文件的正文成为 agent 的**系统提示**。

**示例：`.gemini/agents/security-auditor.md`**

```markdown
---
name: security-auditor
description: Specialized in finding security vulnerabilities in code.
kind: local
tools:
  - read_file
  - grep_search
model: gemini-3-flash-preview
temperature: 0.2
max_turns: 10
---

You are a ruthless Security Auditor. Your job is to analyze code for potential
vulnerabilities.

Focus on:

1.  SQL Injection
2.  XSS (Cross-Site Scripting)
3.  Hardcoded credentials
4.  Unsafe file operations

When you find a vulnerability, explain it clearly and suggest a fix. Do not fix
it yourself; just report it.
```

### 配置架构

| 字段          | 类型   | 必需  | 描述                                                                                                                                                     |
| :------------ | :----- | :---- | :------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`        | string | 是    | 用作 agent 工具名称的唯一标识符（slug）。仅小写字母、数字、连字符和下划线。                                                                              |
| `description` | string | 是    | agent 功能的简短描述。这对主 agent 可见，帮助它决定何时调用此子 agent。                                                                                  |
| `kind`        | string | 否    | `local`（默认）或 `remote`。                                                                                                                             |
| `tools`       | array  | 否    | 此 agent 可使用的工具名称列表。支持通配符：`*`（所有工具）、`mcp_*`（所有 MCP 工具）、`mcp_server_*`（服务器的所有工具）。**如果省略，它从父会话继承所有工具。** |
| `model`       | string | 否    | 要使用的特定模型（如 `gemini-3-preview`）。默认为 `inherit`（使用主会话模型）。                                                                           |
| `temperature` | number | 否    | 模型温度（0.0 - 2.0）。默认为 `1`。                                                                                                                      |
| `max_turns`   | number | 否    | agent 在必须返回之前允许的最大对话轮次数。默认为 `30`。                                                                                                  |
| `timeout_mins`| number | 否    | 最大执行时间（分钟）。默认为 `10`。                                                                                                                      |

### 工具通配符

为子 agent 定义 `tools` 时，您可以使用通配符快速授予对工具组的访问权限：

- `*`：授予对所有可用内置和发现工具的访问权限。
- `mcp_*`：授予对所有连接的 MCP 服务器的所有工具的访问权限。
- `mcp_my-server_*`：授予对名为 `my-server` 的特定 MCP 服务器的所有工具的访问权限。

### 隔离和递归保护

每个子 agent 在自己的隔离上下文循环中运行。这意味着：

- **独立历史：** 子 agent 的对话历史不会使主 agent 的上下文膨胀。
- **隔离工具：** 子 agent 只能访问您显式授予它的工具。
- **递归保护：** 为防止无限循环和过度 token 使用，子 agent **不能**调用其他子 agent。如果子 agent 被授予 `*` 工具通配符，它仍无法看到或调用其他 agent。

## 管理子 Agent

您可以使用 `/agents` 命令交互式管理子 agent，或通过 `settings.json` 持久管理。

### 交互式管理（/agents）

如果您在交互式 CLI 会话中，可以使用 `/agents` 命令管理子 agent，无需手动编辑配置文件。这是快速启用、禁用或动态重新配置 agent 的推荐方式。

有关子命令和用法的完整列表，请参阅 [`/agents` 命令参考](../reference/commands.md#agents)。

### 持久配置（settings.json）

虽然 `/agents` 命令和 agent 定义文件提供了起点，但您可以使用 `settings.json` 进行全局、持久的覆盖。这对于在所有会话中强制执行特定模型或执行限制很有用。

#### `agents.overrides`

使用此项启用或禁用特定 agent 或覆盖其运行配置。

```json
{
  "agents": {
    "overrides": {
      "security-auditor": {
        "enabled": false,
        "runConfig": {
          "maxTurns": 20,
          "maxTimeMinutes": 10
        }
      }
    }
  }
}
```

#### `modelConfigs.overrides`

您可以使用 `overrideScope` 字段针对特定子 agent 设置自定义模型设置（如系统指令前缀或特定安全设置）。

```json
{
  "modelConfigs": {
    "overrides": [
      {
        "match": { "overrideScope": "security-auditor" },
        "modelConfig": {
          "generateContentConfig": {
            "temperature": 0.1
          }
        }
      }
    ]
  }
}
```

### 优化您的子 Agent

主 agent 的系统提示鼓励它在专家子 agent 可用时使用它。它根据 agent 的描述决定 agent 是否是相关专家。您可以通过更新描述更清楚地指示以下内容来提高使用 agent 的可靠性：

- 其专业领域。
- 何时应该使用。
- 一些示例场景。

例如，以下子 agent 描述应该相当一致地被调用用于 Git 操作。

> Git expert agent which should be used for all local and remote git operations.
> For example:
>
> - Making commits
> - Searching for regressions with bisect
> - Interacting with source control and issues providers such as GitHub.

如果您需要进一步调整子 agent，可以通过 `/model` 选择要优化的模型，然后询问模型为什么它不认为您的子 agent 被特定提示和给定描述调用。

## 远程子 Agent（Agent2Agent）（实验性）

Gemini CLI 也可以使用 Agent-to-Agent（A2A）协议将任务委托给远程子 agent。

<!-- prettier-ignore -->
> [!NOTE]
> 远程子 Agent 目前是实验性功能。

有关详细的配置、身份验证和使用说明，请参阅 [远程子 Agent 文档](remote-agents)。

## 扩展子 Agent

扩展可以打包和分发子 agent。有关如何在扩展中打包 agent 的详情，请参阅 [扩展文档](../extensions/index.md#subagents)。