# 构建 Gemini CLI 扩展

Gemini CLI 扩展让您通过添加自定义工具、命令和上下文来扩展 Gemini CLI 的功能。本指南将带您从设置模板到添加自定义功能并链接到本地开发，创建您的第一个扩展。

## 前提条件

在开始之前，确保您已安装 Gemini CLI 并对 Node.js 有基本了解。

## 扩展功能

扩展提供多种方式自定义 Gemini CLI。使用此表决定您的扩展需要哪些功能。

| 功能                                              | 是什么                                                                                     | 何时使用                                                                                                                                                                                                                             | 调用方                 |
| :------------------------------------------------ | :----------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------- |
| **[MCP 服务器](reference.md#mcp-servers)**        | 向模型暴露新工具和数据源的标准方式。                                                         | 当您希望模型能够_做_新事情时使用，如从内部 API 获取数据、查询数据库或控制本地应用程序。我们还支持 MCP 资源（可以替代自定义命令）和系统指令（可以替代自定义上下文）                                                                     | Model                  |
| **[自定义命令](../cli/custom-commands.md)**       | 执行预定义提示或 shell 命令的快捷方式（如 `/my-cmd`）。                                      | 用于重复任务或保存您经常使用的长而复杂的提示。非常适合自动化。                                                                                                                                                                         | User                   |
| **[上下文文件 (`GEMINI.md`)](reference.md#contextfilename)** | 在每次会话开始时加载到模型上下文中的 Markdown 文件。                                        | 用于定义扩展的"个性"、设置编码标准或提供模型应始终具备的基本知识。                                                                                                                                                                     | CLI 提供给 model       |
| **[Agent 技能](../cli/skills.md)**                | 模型仅在需要时激活的专门指令和工作流集。                                                     | 用于复杂的、偶尔的任务（如"创建 PR"或"审计安全"），以避免在未使用技能时使主上下文窗口混乱。                                                                                                                                             | Model                  |
| **[钩子](../hooks/index.md)**                     | 在特定生命周期事件（例如工具调用前后）拦截和自定义 CLI 行为的方式。                          | 当您希望根据模型正在做的事情自动化操作时使用，如验证工具参数、记录活动或修改模型的输入/输出。                                                                                                                                           | CLI                    |
| **[自定义主题](reference.md#themes)**             | 用于个性化 CLI UI 的颜色定义集。                                                            | 用于为扩展提供独特的视觉标识或提供专门的高对比度或主题配色方案。                                                                                                                                                                       | User（通过 /theme）    |

## 步骤 1：创建新扩展

最简单的开始方式是使用内置模板。我们将使用 `mcp-server` 示例作为基础。

运行以下命令创建名为 `my-first-extension` 的新目录及模板文件：

```bash
gemini extensions new my-first-extension mcp-server
```

这创建一个具有以下结构的目录：

```
my-first-extension/
├── example.js
├── gemini-extension.json
└── package.json
```

## 步骤 2：理解扩展文件

您的新扩展包含几个定义其行为的关键文件。

### `gemini-extension.json`

清单文件告诉 Gemini CLI 如何加载和使用您的扩展。

```json
{
  "name": "mcp-server-example",
  "version": "1.0.0",
  "mcpServers": {
    "nodeServer": {
      "command": "node",
      "args": ["${extensionPath}${/}example.js"],
      "cwd": "${extensionPath}"
    }
  }
}
```

- `name`：扩展的唯一名称。
- `version`：扩展的版本。
- `mcpServers`：定义模型上下文协议（MCP）服务器以添加新工具。
  - `command`、`args`、`cwd`：指定如何启动您的服务器。`${extensionPath}` 变量被替换为扩展目录的绝对路径。

### `example.js`

此文件包含 MCP 服务器的源代码。它使用 `@modelcontextprotocol/sdk` 定义工具。

```javascript
/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';

const server = new McpServer({
  name: 'prompt-server',
  version: '1.0.0',
});

// 注册名为 'fetch_posts' 的新工具
server.registerTool(
  'fetch_posts',
  {
    description: 'Fetches a list of posts from a public API.',
    inputSchema: z.object({}).shape,
  },
  async () => {
    const apiResponse = await fetch(
      'https://jsonplaceholder.typicode.com/posts',
    );
    const posts = await apiResponse.json();
    const response = { posts: posts.slice(0, 5) };
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(response),
        },
      ],
    };
  },
);

const transport = new StdioServerTransport();
await server.connect(transport);
```

### `package.json`

Node.js 项目的标准配置文件。它定义扩展的依赖和脚本。

## 步骤 3：添加扩展设置

某些扩展需要配置，如 API 密钥或用户偏好。让我们为 API 密钥添加设置。

1. 打开 `gemini-extension.json`。
2. 向配置添加 `settings` 数组：

   ```json
   {
     "name": "mcp-server-example",
     "version": "1.0.0",
     "settings": [
       {
         "name": "API Key",
         "description": "The API key for the service.",
         "envVar": "MY_SERVICE_API_KEY",
         "sensitive": true
       }
     ],
     "mcpServers": {
       // ...
     }
   }
   ```

当用户安装此扩展时，Gemini CLI 将提示他们输入"API Key"。该值将安全存储在系统钥匙串中（因为 `sensitive` 为 true）并作为 `MY_SERVICE_API_KEY` 环境变量注入 MCP 服务器的进程中。

## 步骤 4：链接扩展

将扩展链接到您的 Gemini CLI 安装以进行本地开发。

1. **安装依赖：**

   ```bash
   cd my-first-extension
   npm install
   ```

2. **链接扩展：**

   `link` 命令创建从 Gemini CLI 扩展目录到您的开发目录的符号链接。您所做的更改会立即反映。

   ```bash
   gemini extensions link .
   ```

重启您的 Gemini CLI 会话以使用新的 `fetch_posts` 工具。通过询问"fetch posts"来测试它。

## 步骤 5：添加自定义命令

自定义命令为复杂提示创建快捷方式。

1. 创建 `commands` 目录和命令组的子目录：

   **macOS/Linux**

   ```bash
   mkdir -p commands/fs
   ```

   **Windows (PowerShell)**

   ```powershell
   New-Item -ItemType Directory -Force -Path "commands\fs"
   ```

2. 创建名为 `commands/fs/grep-code.toml` 的文件：

   ```toml
   prompt = """
   Please summarize the findings for the pattern `{{args}}`.

   Search Results:
   !{grep -r {{args}} .}
   """
   ```

   此命令 `/fs:grep-code` 接受参数，运行 `grep` shell 命令，并将结果管道传递给提示进行摘要。

保存文件后，重启 Gemini CLI。运行 `/fs:grep-code "some pattern"` 使用您的新命令。

## 步骤 6：添加自定义 `GEMINI.md`

通过向扩展添加 `GEMINI.md` 文件向模型提供持久上下文。这对于设置行为或提供基本工具信息很有用。

1. 在扩展目录的根目录创建名为 `GEMINI.md` 的文件：

   ```markdown
   # My First Extension Instructions

   You are an expert developer assistant. When the user asks you to fetch
   posts, use the `fetch_posts` tool. Be concise in your responses.
   ```

2. 更新 `gemini-extension.json` 以加载此文件：

   ```json
   {
     "name": "my-first-extension",
     "version": "1.0.0",
     "contextFileName": "GEMINI.md",
     "mcpServers": {
       "nodeServer": {
         "command": "node",
         "args": ["${extensionPath}${/}example.js"],
         "cwd": "${extensionPath}"
       }
     }
   }
   ```

重启 Gemini CLI。模型现在在扩展处于活动状态的每个会话中都有来自 `GEMINI.md` 文件的上下文。

## （可选）步骤 7：添加 Agent 技能

[Agent 技能](../cli/skills.md)打包专门的专业知识和工作流。技能仅在需要时激活，这节省上下文 token。

1. 创建 `skills` 目录和技能的子目录：

   **macOS/Linux**

   ```bash
   mkdir -p skills/security-audit
   ```

   **Windows (PowerShell)**

   ```powershell
   New-Item -ItemType Directory -Force -Path "skills\security-audit"
   ```

2. 创建 `skills/security-audit/SKILL.md` 文件：

   ```markdown
   ---
   name: security-audit
   description:
     Expertise in auditing code for security vulnerabilities. Use when the user
     asks to "check for security issues" or "audit" their changes.
   ---

   # Security Auditor

   You are an expert security researcher. When auditing code:

   1. Look for common vulnerabilities (OWASP Top 10).
   2. Check for hardcoded secrets or API keys.
   3. Suggest remediation steps for any findings.
   ```

Gemini CLI 自动发现与扩展打包的技能。模型在识别到相关任务时激活它们。

## 步骤 8：发布扩展

当扩展准备好时，通过 Git 仓库或 GitHub Releases 与他人共享。有关详细说明，请参阅 [扩展发布指南](./releasing.md)，并了解如何在画廊中列出您的扩展。

## 下一步

- [扩展参考](reference.md)：深入理解扩展格式、命令和配置。
- [最佳实践](best-practices.md)：学习构建优秀扩展的策略。