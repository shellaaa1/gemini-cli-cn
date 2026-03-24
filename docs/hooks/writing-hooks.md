# 为 Gemini CLI 编写钩子

本指南将带您从简单的日志钩子到全面的工作流助手，创建 Gemini CLI 的钩子。

## 前提条件

在开始之前，请确保您有：

- 已安装并配置 Gemini CLI
- 基本的 shell 脚本或 JavaScript/Node.js 理解
- 熟悉 JSON 用于钩子输入/输出

## 快速入门

让我们创建一个简单的钩子来记录所有工具执行，以了解基础知识。

**关键规则：** 始终将日志写入 `stderr`。只将最终 JSON 写入 `stdout`。

### 步骤 1：创建钩子脚本

为钩子创建目录和一个简单的日志脚本。

> **注意**：
>
> 此示例使用 `jq` 解析 JSON。如果您没有安装，可以使用 Node.js 或 Python 执行类似逻辑。

**macOS/Linux**

```bash
mkdir -p .gemini/hooks
cat > .gemini/hooks/log-tools.sh << 'EOF'
#!/usr/bin/env bash
# 从 stdin 读取钩子输入
input=$(cat)

# 提取工具名称（需要 jq）
tool_name=$(echo "$input" | jq -r '.tool_name')

# 记录到 stderr（如果钩子失败，在终端中可见，或在日志中捕获）
echo "Logging tool: $tool_name" >&2

# 记录到文件
echo "[$(date)] Tool executed: $tool_name" >> .gemini/tool-log.txt

# 返回成功（exit 0）带空 JSON
echo "{}"
exit 0
EOF

chmod +x .gemini/hooks/log-tools.sh
```

**Windows (PowerShell)**

```powershell
New-Item -ItemType Directory -Force -Path ".gemini\hooks"
@"
# 从 stdin 读取钩子输入
`$inputJson = `$input | Out-String | ConvertFrom-Json

# 提取工具名称
`$toolName = `$inputJson.tool_name

# 记录到 stderr（如果钩子失败，在终端中可见，或在日志中捕获）
[Console]::Error.WriteLine("Logging tool: `$toolName")

# 记录到文件
"[`$(Get-Date -Format 'o')] Tool executed: `$toolName" | Out-File -FilePath ".gemini\tool-log.txt" -Append -Encoding utf8

# 返回成功带空 JSON
"{}"
"@ | Out-File -FilePath ".gemini\hooks\log-tools.ps1" -Encoding utf8
```

## 退出代码策略

在 Gemini CLI 中有两种方式控制或阻止操作：

| 策略                     | 退出代码 | 实现                                                     | 最适合                                                    |
| :----------------------- | :------ | :------------------------------------------------------- | :-------------------------------------------------------- |
| **结构化（惯用）**       | `0`     | 返回 JSON 对象如 `{"decision": "deny", "reason": "..."}`。 | 生产钩子、自定义用户反馈和复杂逻辑。                        |
| **紧急制动**             | `2`     | 将错误消息打印到 `stderr` 并退出。                        | 简单安全门、脚本错误或快速原型设计。                        |

## 实际示例

### 安全：阻止提交中的机密

防止提交包含 API 密钥或密码的文件。注意我们使用**退出代码 0**向 agent 提供结构化的拒绝消息。

**`.gemini/hooks/block-secrets.sh`：**

```bash
#!/usr/bin/env bash
input=$(cat)

# 提取正在写入的内容
content=$(echo "$input" | jq -r '.tool_input.content // .tool_input.new_string // ""')

# 检查机密
if echo "$content" | grep -qE 'api[_-]?key|password|secret'; then
  # 记录到 stderr
  echo "Blocked potential secret" >&2

  # 返回结构化拒绝到 stdout
  cat <<EOF
{
  "decision": "deny",
  "reason": "Security Policy: Potential secret detected in content.",
  "systemMessage": "🔒 Security scanner blocked operation"
}
EOF
  exit 0
fi

# 允许
echo '{"decision": "allow"}'
exit 0
```

### 动态上下文注入（Git 历史）

在每次 agent 交互前添加相关的项目上下文。

**`.gemini/hooks/inject-context.sh`：**

```bash
#!/usr/bin/env bash

# 获取最近的 git 提交作为上下文
context=$(git log -5 --oneline 2>/dev/null || echo "No git history")

# 作为 JSON 返回
cat <<EOF
{
  "hookSpecificOutput": {
    "hookEventName": "BeforeAgent",
    "additionalContext": "Recent commits:\n$context"
  }
}
EOF
```

### 基于 RAG 的工具过滤（BeforeToolSelection）

使用 `BeforeToolSelection` 智能减少工具空间。此示例使用 Node.js 脚本检查用户提示并仅允许相关工具。

**`.gemini/hooks/filter-tools.js`：**

```javascript
#!/usr/bin/env node
const fs = require('fs');

async function main() {
  const input = JSON.parse(fs.readFileSync(0, 'utf-8'));
  const { llm_request } = input;

  // 解耦 API：从 llm_request 访问消息
  const messages = llm_request.messages || [];
  const lastUserMessage = messages
    .slice()
    .reverse()
    .find((m) => m.role === 'user');

  if (!lastUserMessage) {
    console.log(JSON.stringify({})); // 什么也不做
    return;
  }

  const text = lastUserMessage.content;
  const allowed = ['write_todos']; // 始终允许记忆

  // 简单关键词匹配
  if (text.includes('read') || text.includes('check')) {
    allowed.push('read_file', 'list_directory');
  }
  if (text.includes('test')) {
    allowed.push('run_shell_command');
  }

  // 如果我们发现特定意图，过滤工具。否则允许所有。
  if (allowed.length > 1) {
    console.log(
      JSON.stringify({
        hookSpecificOutput: {
          hookEventName: 'BeforeToolSelection',
          toolConfig: {
            mode: 'ANY', // 强制使用这些工具之一（或 AUTO）
            allowedFunctionNames: allowed,
          },
        },
      }),
    );
  } else {
    console.log(JSON.stringify({}));
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
```

**`.gemini/settings.json`：**

```json
{
  "hooks": {
    "BeforeToolSelection": [
      {
        "matcher": "*",
        "hooks": [
          {
            "name": "intent-filter",
            "type": "command",
            "command": "node .gemini/hooks/filter-tools.js"
          }
        ]
      }
    ]
  }
}
```

> **提示**
>
> **联合聚合策略**：`BeforeToolSelection` 的独特之处在于它组合所有匹配钩子的结果。如果您有多个过滤钩子，agent 将收到所有白名单工具的**并集**。只有使用 `mode: "NONE"` 才会覆盖其他钩子以禁用所有工具。

## 完整示例：智能开发工作流助手

此全面示例演示所有钩子事件协同工作。我们将构建一个维护记忆、过滤工具并检查安全的系统。

### 架构

1. **SessionStart**：加载项目记忆。
2. **BeforeAgent**：将记忆注入上下文。
3. **BeforeToolSelection**：基于意图过滤工具。
4. **BeforeTool**：扫描机密。
5. **AfterModel**：记录交互。
6. **AfterAgent**：验证最终响应质量（重试）。
7. **SessionEnd**：整合记忆。

### 配置（`.gemini/settings.json`）

```json
{
  "hooks": {
    "SessionStart": [
      {
        "matcher": "startup",
        "hooks": [
          {
            "name": "init",
            "type": "command",
            "command": "node .gemini/hooks/init.js"
          }
        ]
      }
    ],
    "BeforeAgent": [
      {
        "matcher": "*",
        "hooks": [
          {
            "name": "memory",
            "type": "command",
            "command": "node .gemini/hooks/inject-memories.js"
          }
        ]
      }
    ],
    "BeforeToolSelection": [
      {
        "matcher": "*",
        "hooks": [
          {
            "name": "filter",
            "type": "command",
            "command": "node .gemini/hooks/rag-filter.js"
          }
        ]
      }
    ],
    "BeforeTool": [
      {
        "matcher": "write_file",
        "hooks": [
          {
            "name": "security",
            "type": "command",
            "command": "node .gemini/hooks/security.js"
          }
        ]
      }
    ],
    "AfterModel": [
      {
        "matcher": "*",
        "hooks": [
          {
            "name": "record",
            "type": "command",
            "command": "node .gemini/hooks/record.js"
          }
        ]
      }
    ],
    "AfterAgent": [
      {
        "matcher": "*",
        "hooks": [
          {
            "name": "validate",
            "type": "command",
            "command": "node .gemini/hooks/validate.js"
          }
        ]
      }
    ],
    "SessionEnd": [
      {
        "matcher": "exit",
        "hooks": [
          {
            "name": "save",
            "type": "command",
            "command": "node .gemini/hooks/consolidate.js"
          }
        ]
      }
    ]
  }
}
```

### 钩子脚本

> **注意**：为简洁起见，这些脚本使用 `console.error` 进行日志记录，标准 `console.log` 用于 JSON 输出。

#### 1. 初始化（`init.js`）

```javascript
#!/usr/bin/env node
// 初始化数据库或资源
console.error('Initializing assistant...');

// 输出给用户
console.log(
  JSON.stringify({
    systemMessage: '🧠 Smart Assistant Loaded',
  }),
);
```

#### 2. 注入记忆（`inject-memories.js`）

```javascript
#!/usr/bin/env node
const fs = require('fs');

async function main() {
  const input = JSON.parse(fs.readFileSync(0, 'utf-8'));
  // 假设我们在这里从数据库获取记忆
  const memories = '- [Memory] Always use TypeScript for this project.';

  console.log(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'BeforeAgent',
        additionalContext: `\n## Relevant Memories\n${memories}`,
      },
    }),
  );
}
main();
```

#### 3. 安全检查（`security.js`）

```javascript
#!/usr/bin/env node
const fs = require('fs');
const input = JSON.parse(fs.readFileSync(0));
const content = input.tool_input.content || '';

if (content.includes('SECRET_KEY')) {
  console.log(
    JSON.stringify({
      decision: 'deny',
      reason: 'Found SECRET_KEY in content',
      systemMessage: '🚨 Blocked sensitive commit',
    }),
  );
  process.exit(0);
}

console.log(JSON.stringify({ decision: 'allow' }));
```

#### 4. 记录交互（`record.js`）

```javascript
#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const input = JSON.parse(fs.readFileSync(0));
const { llm_request, llm_response } = input;
const logFile = path.join(
  process.env.GEMINI_PROJECT_DIR,
  '.gemini/memory/session.jsonl',
);

fs.appendFileSync(
  logFile,
  JSON.stringify({
    request: llm_request,
    response: llm_response,
    timestamp: new Date().toISOString(),
  }) + '\n',
);

console.log(JSON.stringify({}));
```

#### 5. 验证响应（`validate.js`）

```javascript
#!/usr/bin/env node
const fs = require('fs');
const input = JSON.parse(fs.readFileSync(0));
const response = input.prompt_response;

// 示例：检查 agent 是否忘记包含摘要
if (!response.includes('Summary:')) {
  console.log(
    JSON.stringify({
      decision: 'block', // 触发自动重试轮次
      reason: 'Your response is missing a Summary section. Please add one.',
      systemMessage: '🔄 Requesting missing summary...',
    }),
  );
  process.exit(0);
}

console.log(JSON.stringify({ decision: 'allow' }));
```

#### 6. 整合记忆（`consolidate.js`）

```javascript
#!/usr/bin/env node
// 保存最终会话状态的逻辑
console.error('Consolidating memories for session end...');
```

## 打包为扩展

虽然项目级钩子适合特定仓库，但您可以通过将钩子打包为 [Gemini CLI 扩展](../extensions/index.md)在多个项目中共享它们。这提供版本控制、轻松分发和集中管理。