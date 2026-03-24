# 钩子参考

本文档提供 Gemini CLI 钩子的技术规范，包括 JSON 架构和 API 详情。

## 全局钩子机制

- **通信**：`stdin` 用于输入（JSON），`stdout` 用于输出（JSON），`stderr` 用于日志和反馈。
- **退出代码**：
  - `0`：成功。`stdout` 被解析为 JSON。**所有逻辑的首选。**
  - `2`：系统阻止。操作被阻止；`stderr` 用作拒绝原因。
  - `其他`：警告。发生非致命失败；CLI 继续并显示警告。
- **静默是必须的**：您的脚本**绝不能**向 `stdout` 打印任何纯文本，只能是最终的 JSON。

---

## 配置架构

钩子在 `settings.json` 的 `hooks` 对象中定义。每个事件（例如 `BeforeTool`）包含一个**钩子定义**数组。

### 钩子定义

| 字段         | 类型       | 必需  | 描述                                                           |
| :---------- | :--------- | :---- | :------------------------------------------------------------- |
| `matcher`   | `string`   | 否    | 用于过滤钩子运行时间的正则表达式（用于工具）或精确字符串（用于生命周期）。 |
| `sequential`| `boolean`  | 否    | 如果为 `true`，此组中的钩子依次运行。如果为 `false`，它们并行运行。 |
| `hooks`     | `array`    | **是** | **钩子配置**数组。                                              |

### 钩子配置

| 字段          | 类型      | 必需     | 描述                                                 |
| :------------ | :------- | :------- | :--------------------------------------------------- |
| `type`        | `string` | **是**   | 执行引擎。目前仅支持 `"command"`。                   |
| `command`     | `string` | **是\*** | 要执行的 shell 命令。（当 `type` 为 `"command"` 时必需）。 |
| `name`        | `string` | 否       | 用于在日志和 CLI 命令中识别钩子的友好名称。           |
| `timeout`     | `number` | 否       | 执行超时毫秒数（默认：60000）。                       |
| `description` | `string` | 否       | 钩子用途的简要说明。                                 |

---

## 基础输入架构

所有钩子通过 `stdin` 接收这些公共字段：

```typescript
{
  "session_id": string,      // 当前会话的唯一 ID
  "transcript_path": string, // 会话转录 JSON 的绝对路径
  "cwd": string,             // 当前工作目录
  "hook_event_name": string, // 触发事件（例如 "BeforeTool"）
  "timestamp": string        // ISO 8601 执行时间
}
```

---

## 公共输出字段

大多数钩子在其 `stdout` JSON 中支持这些字段：

| 字段              | 类型       | 描述                                                |
| :---------------- | :-------- | :-------------------------------------------------- |
| `systemMessage`   | `string`  | 立即在终端中显示给用户。                             |
| `suppressOutput`  | `boolean` | 如果为 `true`，从日志/遥测中隐藏内部钩子元数据。      |
| `continue`        | `boolean` | 如果为 `false`，立即停止整个 agent 循环。            |
| `stopReason`      | `string`  | 当 `continue` 为 `false` 时显示给用户。              |
| `decision`        | `string`  | `"allow"` 或 `"deny"`（别名 `"block"`）。具体影响取决于事件。 |
| `reason`          | `string`  | 当 `decision` 为 `"deny"` 时提供的反馈/错误消息。     |

---

## 工具钩子

### 匹配器和工具名称

对于 `BeforeTool` 和 `AfterTool` 事件，您设置中的 `matcher` 字段与正在执行的工具名称进行比较。

- **内置工具**：您可以匹配任何内置工具（例如 `read_file`、`run_shell_command`）。有关可用工具名称的完整列表，请参阅 [工具参考](../reference/tools)。
- **MCP 工具**：来自 MCP 服务器的工具遵循命名模式 `mcp_<server_name>_<tool_name>`。
- **正则支持**：匹配器支持正则表达式（例如 `matcher: "read_.*"` 匹配所有文件读取工具）。

### `BeforeTool`

在工具调用前触发。用于参数验证、安全检查和参数重写。

- **输入字段**：
  - `tool_name`：（`string`）正在调用的工具名称。
  - `tool_input`：（`object`）模型生成的原始参数。
  - `mcp_context`：（`object`）基于 MCP 的工具的可选元数据。
  - `original_request_name`：（`string`）正在调用的工具的原始名称（如果这是尾部工具调用）。
- **相关输出字段**：
  - `decision`：设置为 `"deny"`（或 `"block"`）以阻止工具执行。
  - `reason`：如果拒绝则必需。此文本作为工具错误发送**给 agent**，允许其响应或重试。
  - `hookSpecificOutput.tool_input`：一个在执行前与模型参数**合并并覆盖**的对象。
  - `continue`：设置为 `false` 以立即**终止整个 agent 循环**。
- **退出代码 2（阻止工具）**：阻止执行。使用 `stderr` 作为发送给 agent 的 `reason`。**轮次继续。**

### `AfterTool`

在工具执行后触发。用于结果审计、上下文注入或隐藏敏感输出。

- **输入字段**：
  - `tool_name`：（`string`）
  - `tool_input`：（`object`）原始参数。
  - `tool_response`：（`object`）包含 `llmContent`、`returnDisplay` 和可选 `error` 的结果。
  - `mcp_context`：（`object`）
  - `original_request_name`：（`string`）正在调用的工具的原始名称（如果这是尾部工具调用）。
- **相关输出字段**：
  - `decision`：设置为 `"deny"` 以从 agent 隐藏真实工具输出。
  - `reason`：如果拒绝则必需。此文本**替换**发送回模型的工具结果。
  - `hookSpecificOutput.additionalContext`：**追加**到 agent 的工具结果的文本。
  - `hookSpecificOutput.tailToolCallRequest`：（`{ name: string, args: object }`）立即在此工具之后执行另一个工具的请求。此"尾部调用"的结果将替换原始工具的响应。非常适合程序化工具路由。
  - `continue`：设置为 `false` 以立即**终止整个 agent 循环**。
- **退出代码 2（阻止结果）**：隐藏工具结果。使用 `stderr` 作为发送给 agent 的替换内容。**轮次继续。**

---

## Agent 钩子

### `BeforeAgent`

在用户提交提示后但 agent 开始规划前触发。用于提示验证或注入动态上下文。

- **输入字段**：
  - `prompt`：（`string`）用户提交的原始文本。
- **相关输出字段**：
  - `hookSpecificOutput.additionalContext`：仅为此轮次**追加**到提示的文本。
  - `decision`：设置为 `"deny"` 以阻止轮次并**丢弃用户消息**（它不会出现在历史中）。
  - `continue`：设置为 `false` 以阻止轮次但**将消息保存到历史**。
  - `reason`：如果拒绝或停止则必需。
- **退出代码 2（阻止轮次）**：中止轮次并从上下文中清除提示。与 `decision: "deny"` 相同。

### `AfterAgent`

在模型生成最终响应后每轮触发一次。主要用例是响应验证和自动重试。

- **输入字段**：
  - `prompt`：（`string`）用户的原始请求。
  - `prompt_response`：（`string`）agent 生成的最终文本。
  - `stop_hook_active`：（`boolean`）指示此钩子是否已作为重试序列的一部分运行。
- **相关输出字段**：
  - `decision`：设置为 `"deny"` 以**拒绝响应**并强制重试。
  - `reason`：如果拒绝则必需。此文本作为新提示**发送给 agent** 以请求更正。
  - `continue`：设置为 `false` 以**停止会话**而不重试。
  - `hookSpecificOutput.clearContext`：如果为 `true`，清除对话历史（LLM 记忆）同时保留 UI 显示。
- **退出代码 2（重试）**：拒绝响应并使用 `stderr` 作为反馈提示触发自动重试轮次。

---

## 模型钩子

### `BeforeModel`

在向 LLM 发送请求前触发。操作于稳定的、SDK 无关的请求格式。

- **输入字段**：
  - `llm_request`：（`object`）包含 `model`、`messages` 和 `config`（生成参数）。
- **相关输出字段**：
  - `hookSpecificOutput.llm_request`：**覆盖**传出请求部分的对象（例如更改模型或温度）。
  - `hookSpecificOutput.llm_response`：**合成响应**对象。如果提供，CLI 完全跳过 LLM 调用并将其用作响应。
  - `decision`：设置为 `"deny"` 以阻止请求并中止轮次。
- **退出代码 2（阻止轮次）**：中止轮次并跳过 LLM 调用。使用 `stderr` 作为错误消息。

### `BeforeToolSelection`

在 LLM 决定调用哪些工具前触发。用于过滤可用工具集或强制特定工具模式。

- **输入字段**：
  - `llm_request`：（`object`）与 `BeforeModel` 格式相同。
- **相关输出字段**：
  - `hookSpecificOutput.toolConfig.mode`：（`"AUTO" | "ANY" | "NONE"`）
    - `"NONE"`：禁用所有工具（优先于其他钩子）。
    - `"ANY"`：强制至少一次工具调用。
  - `hookSpecificOutput.toolConfig.allowedFunctionNames`：（`string[]`）工具名称白名单。
- **联合策略**：多个钩子的白名单被**组合**。
- **限制**：**不**支持 `decision`、`continue` 或 `systemMessage`。

### `AfterModel`

在收到 LLM 响应块后立即触发。用于实时编辑或 PII 过滤。

- **输入字段**：
  - `llm_request`：（`object`）原始请求。
  - `llm_response`：（`object`）模型的响应（或流式传输期间的单个块）。
- **相关输出字段**：
  - `hookSpecificOutput.llm_response`：**替换**模型响应块的对象。
  - `decision`：设置为 `"deny"` 以丢弃响应块并阻止轮次。
  - `continue`：设置为 `false` 以立即**终止整个 agent 循环**。
- **流式传输注意**：为模型生成的**每个块**触发。修改响应仅影响当前块。
- **退出代码 2（阻止响应）**：中止轮次并丢弃模型输出。使用 `stderr` 作为错误消息。

---

## 生命周期和系统钩子

### `SessionStart`

在应用程序启动、恢复会话或 `/clear` 命令后触发。用于加载初始上下文。

- **输入字段**：
  - `source`：（`"startup" | "resume" | "clear"`）
- **相关输出字段**：
  - `hookSpecificOutput.additionalContext`：（`string`）
    - **交互式**：作为历史中的第一轮注入。
    - **非交互式**：前置到用户的提示。
  - `systemMessage`：在会话开始时显示。
- **仅通知**：`continue` 和 `decision` 字段被**忽略**。启动从不被阻止。

### `SessionEnd`

在 CLI 退出或会话被清除时触发。用于清理或最终遥测。

- **输入字段**：
  - `reason`：（`"exit" | "clear" | "logout" | "prompt_input_exit" | "other"`）
- **相关输出字段**：
  - `systemMessage`：在关闭期间显示给用户。
- **尽力而为**：CLI **不会等待**此钩子完成并忽略所有流程控制字段（`continue`、`decision`）。

### `Notification`

在 CLI 发出系统警报（例如工具权限）时触发。用于外部日志记录或跨平台警报。

- **输入字段**：
  - `notification_type`：（`"ToolPermission"`）
  - `message`：警报摘要。
  - `details`：带有警报特定元数据的 JSON 对象（例如工具名称、文件路径）。
- **相关输出字段**：
  - `systemMessage`：与系统警报一起显示。
- **仅可观察**：此钩子**无法**阻止警报或自动授予权限。流程控制字段被忽略。

### `PreCompress`

在 CLI 摘要历史以节省 token 前触发。用于日志记录或状态保存。

- **输入字段**：
  - `trigger`：（`"auto" | "manual"`）
- **相关输出字段**：
  - `systemMessage`：压缩前显示给用户。
- **仅通知**：异步触发。它**无法**阻止或修改压缩过程。流程控制字段被忽略。

---

## 稳定模型 API

Gemini CLI 使用这些结构确保钩子不会因 SDK 更新而中断。

**LLMRequest**：

```typescript
{
  "model": string,
  "messages": Array<{
    "role": "user" | "model" | "system",
    "content": string // 非文本部分被过滤以用于钩子
  }>,
  "config": { "temperature": number, ... },
  "toolConfig": { "mode": string, "allowedFunctionNames": string[] }
}
```

**LLMResponse**：

```typescript
{
  "candidates": Array<{
    "content": { "role": "model", "parts": string[] },
    "finishReason": string
  }>,
  "usageMetadata": { "totalTokenCount": number }
}
```