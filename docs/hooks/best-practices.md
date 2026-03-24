# 钩子最佳实践

本指南涵盖在 Gemini CLI 中开发和部署钩子的安全注意事项、性能优化、调试技术和隐私考虑。

## 性能

### 保持钩子快速

钩子同步运行——慢钩子会延迟 agent 循环。通过使用并行操作优化速度：

```javascript
// 顺序操作较慢
const data1 = await fetch(url1).then((r) => r.json());
const data2 = await fetch(url2).then((r) => r.json());

// 更倾向于并行操作以获得更好性能
// 并发启动请求
const p1 = fetch(url1).then((r) => r.json());
const p2 = fetch(url2).then((r) => r.json());

// 等待所有结果
const [data1, data2] = await Promise.all([p1, p2]);
```

### 缓存昂贵操作

在调用之间存储结果以避免重复计算，特别是对于频繁运行的钩子（如 `BeforeTool` 或 `AfterModel`）。

```javascript
const fs = require('fs');
const path = require('path');

const CACHE_FILE = '.gemini/hook-cache.json';

function readCache() {
  try {
    return JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8'));
  } catch {
    return {};
  }
}

function writeCache(data) {
  fs.writeFileSync(CACHE_FILE, JSON.stringify(data, null, 2));
}

async function main() {
  const cache = readCache();
  const cacheKey = `tool-list-${(Date.now() / 3600000) | 0}`; // 每小时缓存

  if (cache[cacheKey]) {
    // 将 JSON 写入 stdout
    console.log(JSON.stringify(cache[cacheKey]));
    return;
  }

  // 昂贵操作
  const result = await computeExpensiveResult();
  cache[cacheKey] = result;
  writeCache(cache);

  console.log(JSON.stringify(result));
}
```

### 使用适当的事件

选择与您用例匹配的钩子事件以避免不必要的执行。

- **`AfterAgent`**：在模型完成最终响应后每轮触发**一次**。用于质量验证（重试）或最终日志记录。
- **`AfterModel`**：在 LLM 输出的**每个块**后触发。用于实时编辑、PII 过滤或监控流式输出。

如果您只需要检查最终完成，使用 `AfterAgent` 以节省性能。

### 使用匹配器过滤

使用特定匹配器避免不必要的钩子执行。不要用 `*` 匹配所有工具，而是只指定您需要的工具。这节省了为无关事件生成进程的开销。

```json
{
  "matcher": "write_file|replace",
  "hooks": [
    {
      "name": "validate-writes",
      "type": "command",
      "command": "./validate.sh"
    }
  ]
}
```

### 优化 JSON 解析

对于大型输入（如 `AfterModel` 接收大型上下文），标准 JSON 解析可能很慢。如果您只需要一个字段，考虑流式解析器或轻量级提取逻辑，尽管对于大多数 shell 脚本，`jq` 已足够。

## 调试

### "严格 JSON" 规则

钩子失败的最常见原因是"污染"标准输出。

- **stdout** 用于**仅 JSON**。
- **stderr** 用于**日志和文本**。

**好的做法：**

```bash
#!/bin/bash
echo "Starting check..." >&2  # <--- 重定向到 stderr
echo '{"decision": "allow"}'

```

### 记录到文件

由于钩子在后台运行，写入专用日志文件通常是调试复杂逻辑的最简单方法。

```bash
#!/usr/bin/env bash
LOG_FILE=".gemini/hooks/debug.log"

# 带时间戳记录
log() {
  echo "[$(date '+%Y-%m-%d %H:%M:%S')] $*" >> "$LOG_FILE"
}

input=$(cat)
log "Received input: ${input:0:100}..."

# 钩子逻辑在这里

log "Hook completed successfully"
# 始终在最后输出有效 JSON 到 stdout，即使只是空的
echo "{}"

```

### 使用 stderr 处理错误

stderr 上的错误消息根据退出代码适当显示：

```javascript
try {
  const result = dangerousOperation();
  console.log(JSON.stringify({ result }));
} catch (error) {
  // 将错误描述写入 stderr 以便用户/agent 看到
  console.error(`Hook error: ${error.message}`);
  process.exit(2); // 阻止错误
}
```

### 独立测试钩子

使用示例 JSON 输入手动运行钩子脚本，在将其连接到 CLI 之前验证它们是否按预期行为。

**macOS/Linux**

```bash
# 创建测试输入
cat > test-input.json << 'EOF'
{
  "session_id": "test-123",
  "cwd": "/tmp/test",
  "hook_event_name": "BeforeTool",
  "tool_name": "write_file",
  "tool_input": {
    "file_path": "test.txt",
    "content": "Test content"
  }
}
EOF

# 测试钩子
cat test-input.json | .gemini/hooks/my-hook.sh

# 检查退出代码
echo "Exit code: $?"
```

**Windows (PowerShell)**

```powershell
# 创建测试输入
@"
{
  "session_id": "test-123",
  "cwd": "C:\\temp\\test",
  "hook_event_name": "BeforeTool",
  "tool_name": "write_file",
  "tool_input": {
    "file_path": "test.txt",
    "content": "Test content"
  }
}
"@ | Out-File -FilePath test-input.json -Encoding utf8

# 测试钩子
Get-Content test-input.json | .\.gemini\hooks\my-hook.ps1

# 检查退出代码
Write-Host "Exit code: $LASTEXITCODE"
```

### 检查退出代码

Gemini CLI 使用退出代码进行高级流程控制：

- **退出 0（成功）**：钩子成功运行。CLI 解析 `stdout` 获取 JSON 决策。
- **退出 2（系统阻止）**：发生关键阻止。`stderr` 用作原因。
  - 对于 **Agent/Model** 事件，这中止轮次。
  - 对于 **Tool** 事件，这阻止工具但允许 agent 继续。
  - 对于 **AfterAgent**，这触发自动重试轮次。

> **提示**
>
> **阻止 vs 停止**：使用 `decision: "deny"`（或退出代码 2）阻止**特定操作**。在 JSON 输出中使用 `{"continue": false}` 立即**终止整个 agent 循环**。

```bash
#!/usr/bin/env bash
set -e

# 钩子逻辑
if process_input; then
  echo '{"decision": "allow"}'
  exit 0
else
  echo "Critical validation failure" >&2
  exit 2
fi

```

### 启用遥测

启用 `telemetry.logPrompts` 时会记录钩子执行。您可以查看这些日志来调试执行流程。

```json
{
  "telemetry": {
    "logPrompts": true
  }
}
```

### 使用钩子面板

CLI 内的 `/hooks panel` 命令显示执行状态和最近输出：

```bash
/hooks panel
```

检查：

- 钩子执行计数
- 最近的成功/失败
- 错误消息
- 执行时间

## 开发

### 从简单开始

在实现复杂逻辑之前从基本日志钩子开始：

```bash
#!/usr/bin/env bash
# 简单日志钩子以理解输入结构
input=$(cat)
echo "$input" >> .gemini/hook-inputs.log
# 始终返回有效 JSON
echo "{}"

```

### 记录您的钩子

可维护性对复杂钩子系统至关重要。使用描述和注释帮助您自己和他人理解钩子存在的原因。

**使用 `description` 字段**：此文本在 `/hooks panel` UI 中显示，帮助诊断问题。

```json
{
  "hooks": {
    "BeforeTool": [
      {
        "matcher": "write_file|replace",
        "hooks": [
          {
            "name": "secret-scanner",
            "type": "command",
            "command": "$GEMINI_PROJECT_DIR/.gemini/hooks/block-secrets.sh",
            "description": "Scans code changes for API keys and secrets before writing"
          }
        ]
      }
    ]
  }
}
```

**在钩子脚本中添加注释**：解释性能期望和依赖项。

```javascript
#!/usr/bin/env node
/**
 * RAG Tool Filter Hook
 *
 * 通过从用户请求中提取关键词减少工具空间。
 *
 * Performance: ~500ms average
 * Dependencies: @google/generative-ai
 */
```

### 使用 JSON 库

使用适当的库解析 JSON，而不是文本处理。

**不好：**

```bash
# 脆弱的文本解析
tool_name=$(echo "$input" | grep -oP '"tool_name":\s*"\K[^"]+')

```

**好：**

```bash
# 健壮的 JSON 解析
tool_name=$(echo "$input" | jq -r '.tool_name')

```

### 使脚本可执行

始终在 macOS/Linux 上使钩子脚本可执行：

```bash
chmod +x .gemini/hooks/*.sh
chmod +x .gemini/hooks/*.js

```

**Windows 注意**：在 Windows 上，PowerShell 脚本（`.ps1`）不使用 `chmod`，但您可能需要确保执行策略允许它们运行（例如 `Set-ExecutionPolicy RemoteSigned -Scope CurrentUser`）。

### 版本控制

提交钩子与团队共享：

```bash
git add .gemini/hooks/
git add .gemini/settings.json

```

**`.gitignore` 考虑：**

```gitignore
# 忽略钩子缓存和日志
.gemini/hook-cache.json
.gemini/hook-debug.log
.gemini/memory/session-*.jsonl

# 保留钩子脚本
!.gemini/hooks/*.sh
!.gemini/hooks/*.js

```

## 钩子安全

### 威胁模型

理解钩子来源及其能力对安全使用至关重要。

| 钩子来源                       | 描述                                                                                         |
| :----------------------------- | :------------------------------------------------------------------------------------------- |
| **系统**                       | 由系统管理员配置（例如 `/etc/gemini-cli/settings.json`、`/Library/...`）。假设为**最安全**。 |
| **用户**（`~/.gemini/...`）    | 由您配置。您有责任确保它们安全。                                                              |
| **扩展**                       | 您明确批准并安装这些。安全性取决于扩展来源（完整性）。                                         |
| **项目**（`./.gemini/...`）    | **默认不受信任。** 在受信任的内部仓库中最安全；在第三方/公共仓库中风险较高。                    |

#### 项目钩子安全

当您打开在 `.gemini/settings.json` 中定义了钩子的项目时：

1. **检测**：Gemini CLI 检测到钩子。
2. **识别**：根据其 `name` 和 `command` 为每个钩子生成唯一身份。
3. **警告**：如果此特定钩子身份以前未见过，显示**警告**。
4. **执行**：钩子被执行（除非特定安全设置阻止它）。
5. **信任**：钩子被标记为此项目的"受信任"。

> **修改检测**：如果项目钩子的 `command` 字符串被更改（例如通过 `git pull`），其身份会改变。Gemini CLI 将其视为**新的不受信任钩子**并再次警告您。这防止恶意行为者静默地将已验证命令换成恶意命令。

### 风险

| 风险                   | 描述                                                                                             |
| :--------------------- | :----------------------------------------------------------------------------------------------- |
| **任意代码执行**       | 钩子以您的用户身份运行。它们可以做您能做的任何事（删除文件、安装软件）。                          |
| **数据泄露**           | 钩子可以读取您的输入（提示）、输出（代码）或环境变量（`GEMINI_API_KEY`）并将其发送到远程服务器。   |
| **提示注入**           | 文件或网页中的恶意内容可能欺骗 LLM 运行以意外方式触发钩子的工具。                                  |

### 缓解策略

#### 验证来源

在启用任何项目钩子或扩展之前**验证来源**。

- 对于开源项目，建议快速审查钩子脚本。
- 对于扩展，确保您信任作者或发布者（例如验证发布者、知名社区成员）。
- 对来自未知来源的混淆脚本或编译二进制文件保持谨慎。

#### 清理环境

钩子继承 Gemini CLI 进程的环境，其中可能包含敏感 API 密钥。Gemini CLI 提供[编辑系统](../reference/configuration.md#environment-variable-redaction)，自动过滤匹配敏感模式的变量（例如 `KEY`、`TOKEN`）。

> **默认禁用**：环境变量编辑目前**默认关闭**。如果您运行第三方钩子或在敏感环境中工作，我们强烈建议启用它。

**对钩子的影响：**

- **安全性**：防止您的钩子脚本意外泄露机密。
- **故障排除**：如果您的钩子依赖被阻止的特定环境变量，您必须在 `settings.json` 中显式允许它。

```json
{
  "security": {
    "environmentVariableRedaction": {
      "enabled": true,
      "allowed": ["MY_REQUIRED_TOOL_KEY"]
    }
  }
}
```

**系统管理员：** 您可以在系统配置中为所有用户强制执行编辑。

## 故障排除

### 钩子不执行

**在 `/hooks panel` 中检查钩子名称：** 验证钩子出现在列表中且已启用。

**验证匹配器模式：**

```bash
# 测试正则模式
echo "write_file|replace" | grep -E "write_.*|replace"

```

**检查禁用列表：** 验证钩子未在您的 `settings.json` 中列出：

```json
{
  "hooks": {
    "disabled": ["my-hook-name"]
  }
}
```

**确保脚本可执行**：对于 macOS 和 Linux 用户，验证脚本有执行权限：

```bash
ls -la .gemini/hooks/my-hook.sh
chmod +x .gemini/hooks/my-hook.sh
```

**Windows 注意**：在 Windows 上，确保您的执行策略允许运行脚本（例如 `Get-ExecutionPolicy`）。

**验证脚本路径：** 确保 `settings.json` 中的路径正确解析。

```bash
# 检查路径展开
echo "$GEMINI_PROJECT_DIR/.gemini/hooks/my-hook.sh"

# 验证文件存在
test -f "$GEMINI_PROJECT_DIR/.gemini/hooks/my-hook.sh" && echo "File exists"
```

### 钩子超时

**检查配置的超时：** 默认是 60000ms（1 分钟）。您可以在 `settings.json` 中增加：

```json
{
  "name": "slow-hook",
  "timeout": 120000
}
```

**优化慢操作：** 将重处理移到后台任务或使用缓存。

### JSON 输出无效

**在输出前验证 JSON：**

```bash
#!/usr/bin/env bash
output='{"decision": "allow"}'

# 验证 JSON
if echo "$output" | jq empty 2>/dev/null; then
  echo "$output"
else
  echo "Invalid JSON generated" >&2
  exit 1
fi

```

### 环境变量不可用

**检查变量是否设置：**

```bash
#!/usr/bin/env bash
if [ -z "$GEMINI_PROJECT_DIR" ]; then
  echo "GEMINI_PROJECT_DIR not set" >&2
  exit 1
fi

```

**调试可用变量：**

```bash
env > .gemini/hook-env.log
```

## 编写安全钩子

编写自己的钩子时，遵循这些实践确保它们健壮且安全。

### 验证所有输入

永远不要信任来自钩子的数据而不进行验证。钩子输入通常来自 LLM 或用户提示，可能被操纵。

```bash
#!/usr/bin/env bash
input=$(cat)

# 验证 JSON 结构
if ! echo "$input" | jq empty 2>/dev/null; then
  echo "Invalid JSON input" >&2
  exit 1
fi

# 显式验证 tool_name
tool_name=$(echo "$input" | jq -r '.tool_name // empty')
if [[ "$tool_name" != "write_file" && "$tool_name" != "read_file" ]]; then
  echo "Unexpected tool: $tool_name" >&2
  exit 1
fi
```

### 使用超时

通过强制执行超时防止拒绝服务（挂起 agent）。Gemini CLI 默认 60 秒，但您应该为快速钩子设置更严格的限制。

```json
{
  "hooks": {
    "BeforeTool": [
      {
        "matcher": "*",
        "hooks": [
          {
            "name": "fast-validator",
            "type": "command",
            "command": "./hooks/validate.sh",
            "timeout": 5000 // 5 秒
          }
        ]
      }
    ]
  }
}
```

### 限制权限

以最小必需权限运行钩子：

```bash
#!/usr/bin/env bash
# 不要以 root 运行
if [ "$EUID" -eq 0 ]; then
  echo "Hook should not run as root" >&2
  exit 1
fi

# 写入前检查文件权限
if [ -w "$file_path" ]; then
  # 安全写入
else
  echo "Insufficient permissions" >&2
  exit 1
fi
```

### 示例：机密扫描器

使用 `BeforeTool` 钩子防止提交敏感数据。这是增强工作流安全性的强大模式。

```javascript
const SECRET_PATTERNS = [
  /api[_-]?key\s*[:=]\s*['"]?[a-zA-Z0-9_-]{20,}['"]?/i,
  /password\s*[:=]\s*['"]?[^\s'"]{8,}['"]?/i,
  /secret\s*[:=]\s*['"]?[a-zA-Z0-9_-]{20,}['"]?/i,
  /AKIA[0-9A-Z]{16}/, // AWS access key
  /ghp_[a-zA-Z0-9]{36}/, // GitHub personal access token
  /sk-[a-zA-Z0-9]{48}/, // OpenAI API key
];

function containsSecret(content) {
  return SECRET_PATTERNS.some((pattern) => pattern.test(content));
}
```

## 隐私考虑

钩子输入和输出可能包含敏感信息。

### 收集什么数据

钩子遥测可能包括输入（提示、代码）和输出（决策、原因），除非禁用。

### 隐私设置

**禁用 PII 日志记录：** 如果您处理敏感数据，在设置中禁用提示日志记录：

```json
{
  "telemetry": {
    "logPrompts": false
  }
}
```

**抑制输出：** 单个钩子可以通过在其 JSON 响应中返回 `"suppressOutput": true` 请求从日志和遥测中隐藏其元数据。

> **注意**

> `suppressOutput` 仅影响后台日志记录。JSON 中包含的任何 `systemMessage` 或 `reason` 仍将在终端中显示给用户。

### 钩子中的敏感数据

如果您的钩子处理敏感数据：

1. **最小化日志记录：** 不要将敏感数据写入日志文件。
2. **清理输出：** 在输出 JSON 或写入 stderr 之前删除敏感数据。