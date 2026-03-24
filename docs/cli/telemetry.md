# 使用 OpenTelemetry 实现可观测性

可观测性是将实验性 AI 转化为可靠软件的关键。Gemini CLI 内置支持 OpenTelemetry，将每次 agent 交互转化为丰富的日志、指标和追踪流。这种三支柱方法为您提供了解 agent 行为、优化性能和确保整个工作流程可靠性所需的高保真可见性。

无论是在本地调试复杂的工具交互，还是在云端监控企业级使用，Gemini CLI 的可观测性系统都提供了将"黑盒"AI 转变为可预测、高性能系统所需的可行智能。

## OpenTelemetry 集成

Gemini CLI 与 **[OpenTelemetry]** 集成，这是一个供应商中立、行业标准的可观测性框架。

可观测性系统提供：

- 通用兼容性：导出到任何 OpenTelemetry 后端（Google Cloud、Jaeger、Prometheus、Datadog 等）。
- 标准化数据：在工具链中使用一致的格式和收集方法。
- 面向未来的集成：连接现有和未来的可观测性基础设施。
- 无供应商锁定：无需更改检测即可在后端之间切换。

[OpenTelemetry]: https://opentelemetry.io/

## 配置

您通过 `.gemini/settings.json` 文件控制遥测行为。环境变量可以覆盖这些设置。

| 设置           | 环境变量                         | 描述                           | 值                | 默认值                  |
| -------------- | -------------------------------- | ------------------------------ | ----------------- | ----------------------- |
| `enabled`      | `GEMINI_TELEMETRY_ENABLED`       | 启用或禁用遥测                 | `true`/`false`    | `false`                 |
| `target`       | `GEMINI_TELEMETRY_TARGET`        | 发送遥测数据的目标位置         | `"gcp"`/`"local"` | `"local"`               |
| `otlpEndpoint` | `GEMINI_TELEMETRY_OTLP_ENDPOINT` | OTLP 收集器端点                | URL 字符串        | `http://localhost:4317` |
| `otlpProtocol` | `GEMINI_TELEMETRY_OTLP_PROTOCOL` | OTLP 传输协议                  | `"grpc"`/`"http"` | `"grpc"`                |
| `outfile`      | `GEMINI_TELEMETRY_OUTFILE`       | 将遥测保存到文件（覆盖 `otlpEndpoint`） | 文件路径  | -                       |
| `logPrompts`   | `GEMINI_TELEMETRY_LOG_PROMPTS`   | 在遥测日志中包含提示           | `true`/`false`    | `true`                  |
| `useCollector` | `GEMINI_TELEMETRY_USE_COLLECTOR` | 使用外部 OTLP 收集器（高级）   | `true`/`false`    | `false`                 |
| `useCliAuth`   | `GEMINI_TELEMETRY_USE_CLI_AUTH`  | 使用 CLI 凭证进行遥测（仅 GCP 目标） | `true`/`false` | `false`             |
| -              | `GEMINI_CLI_SURFACE`             | 流量报告的可选自定义标签       | 字符串            | -                       |

**关于布尔环境变量的说明：** 对于 `enabled` 等布尔设置，将环境变量设为 `true` 或 `1` 启用该功能。

有关详细的配置信息，请参阅[配置指南](../reference/configuration.md)。

## Google Cloud 遥测

您可以将遥测数据直接导出到 Google Cloud Trace、Cloud Monitoring 和 Cloud Logging。

### 先决条件

在启用 Google Cloud 遥测之前，您必须完成几个设置步骤。

1. 设置您的 Google Cloud 项目 ID：
   - 要将遥测发送到单独的项目：

     **macOS/Linux**

     ```bash
     export OTLP_GOOGLE_CLOUD_PROJECT="your-telemetry-project-id"
     ```

     **Windows (PowerShell)**

     ```powershell
     $env:OTLP_GOOGLE_CLOUD_PROJECT="your-telemetry-project-id"
     ```

   - 要将遥测发送到与推理相同的项目：

     **macOS/Linux**

     ```bash
     export GOOGLE_CLOUD_PROJECT="your-project-id"
     ```

     **Windows (PowerShell)**

     ```powershell
     $env:GOOGLE_CLOUD_PROJECT="your-project-id"
     ```

2. 使用以下方法之一通过 Google Cloud 身份验证：
   - **方法 A：Application Default Credentials (ADC)**：对服务账号或标准 `gcloud` 身份验证使用此方法。
     - 对于用户账号：
       ```bash
       gcloud auth application-default login
       ```
     - 对于服务账号：

       **macOS/Linux**

       ```bash
       export GOOGLE_APPLICATION_CREDENTIALS="/path/to/your/service-account.json"
       ```

       **Windows (PowerShell)**

       ```powershell
       $env:GOOGLE_APPLICATION_CREDENTIALS="C:\path\to\your\service-account.json"
       ```
   * **方法 B：CLI Auth**（仅直接导出）：本地用户最简单的方法。Gemini CLI 使用您用于登录的相同 OAuth 凭证。要启用此功能，在 `.gemini/settings.json` 中设置 `useCliAuth: true`：

     ```json
     {
       "telemetry": {
         "enabled": true,
         "target": "gcp",
         "useCliAuth": true
       }
     }
     ```

<!-- prettier-ignore -->
> [!NOTE]
> 此设置需要**直接导出**（进程内导出器），
> 无法在 `useCollector` 为 `true` 时使用。如果两者都启用，
> 遥测将被禁用。

3. 确保您的账号或服务账号具有这些 IAM 角色：
   - Cloud Trace Agent
   - Monitoring Metric Writer
   - Logs Writer

4. 启用所需的 Google Cloud API：
   ```bash
   gcloud services enable \
     cloudtrace.googleapis.com \
     monitoring.googleapis.com \
     logging.googleapis.com \
     --project="$OTLP_GOOGLE_CLOUD_PROJECT"
   ```

### 直接导出

我们建议使用直接导出将遥测直接发送到 Google Cloud 服务。

1. 在 `.gemini/settings.json` 中启用遥测：
   ```json
   {
     "telemetry": {
       "enabled": true,
       "target": "gcp"
     }
   }
   ```
2. 运行 Gemini CLI 并发送提示。
3. 在 Google Cloud Console 中查看日志、指标和追踪。有关详细信息，请参阅[查看 Google Cloud 遥测](#view-google-cloud-telemetry)。

### 查看 Google Cloud 遥测

启用遥测并运行 Gemini CLI 后，您可以在 Google Cloud Console 中查看数据。

- **日志：** [Logs Explorer](https://console.cloud.google.com/logs/)
- **指标：** [Metrics Explorer](https://console.cloud.google.com/monitoring/metrics-explorer)
- **追踪：** [Trace Explorer](https://console.cloud.google.com/traces/list)

有关如何使用这些工具的详细信息，请参阅以下官方 Google Cloud 文档：

- [使用 Logs Explorer 查看和分析日志](https://cloud.google.com/logging/docs/view/logs-explorer-interface)
- [使用 Metrics Explorer 创建图表](https://cloud.google.com/monitoring/charts/metrics-explorer)
- [查找和探索追踪](https://cloud.google.com/trace/docs/finding-traces)

#### 监控仪表板

Gemini CLI 提供预配置的 [Google Cloud Monitoring](https://cloud.google.com/monitoring) 仪表板以可视化您的遥测。

在 **Google Cloud Monitoring Dashboard Templates** 下找到此仪表板，名称为 "**Gemini CLI Monitoring**"。

![Gemini CLI Monitoring Dashboard Overview](/docs/assets/monitoring-dashboard-overview.png)

![Gemini CLI Monitoring Dashboard Metrics](/docs/assets/monitoring-dashboard-metrics.png)

![Gemini CLI Monitoring Dashboard Logs](/docs/assets/monitoring-dashboard-logs.png)

了解更多信息，请参阅 [Instant insights: Gemini CLI's pre-configured monitoring dashboards](https://cloud.google.com/blog/topics/developers-practitioners/instant-insights-gemini-clis-new-pre-configured-monitoring-dashboards/)。

## 本地遥测

您可以在本地捕获遥测数据用于开发和调试。我们建议在本地开发中使用基于文件的输出。

1. 在 `.gemini/settings.json` 中启用遥测：
   ```json
   {
     "telemetry": {
       "enabled": true,
       "target": "local",
       "outfile": ".gemini/telemetry.log"
     }
   }
   ```
2. 运行 Gemini CLI 并发送提示。
3. 在 `.gemini/telemetry.log` 中查看日志和指标。

有关高级本地遥测设置（如 Jaeger 或 Genkit），请参阅[本地开发指南](../local-development.md#viewing-traces)。

## 客户端标识

Gemini CLI 在其 `User-Agent` 标头中包含标识符，帮助您区分和报告来自不同环境的 API 流量（例如，识别来自 Gemini Code Assist 与标准终端的调用）。

### 自动标识

大多数集成环境无需额外配置即可自动识别。标识符作为前缀包含在 `User-Agent` 中，并作为括号元数据中的 "surface" 标签。

| 环境                                | User-Agent 前缀              | Surface 标签 |
| :---------------------------------- | :--------------------------- | :----------- |
| **Gemini Code Assist (Agent Mode)** | `GeminiCLI-a2a-server`       | `vscode`     |
| **Zed (via ACP)**                   | `GeminiCLI-acp-zed`          | `zed`        |
| **XCode (via ACP)**                 | `GeminiCLI-acp-xcode`        | `xcode`      |
| **IntelliJ IDEA (via ACP)**         | `GeminiCLI-acp-intellijidea` | `jetbrains`  |
| **Standard Terminal**               | `GeminiCLI`                  | `terminal`   |

**User-Agent 示例：**
`GeminiCLI-a2a-server/0.34.0/gemini-pro (linux; x64; vscode)`

### 自定义标识

您可以通过设置 `GEMINI_CLI_SURFACE` 环境变量为自己的脚本或自动化提供自定义标识符。这对于在 GCP 日志中跟踪特定内部工具或分发渠道很有用。

**macOS/Linux**

```bash
export GEMINI_CLI_SURFACE="my-custom-tool"
```

**Windows (PowerShell)**

```powershell
$env:GEMINI_CLI_SURFACE="my-custom-tool"
```

设置后，该值出现在 `User-Agent` 括号的末尾：
`GeminiCLI/0.34.0/gemini-pro (linux; x64; my-custom-tool)`

## 日志、指标和追踪

本节描述 Gemini CLI 生成的日志、指标和追踪的结构。

Gemini CLI 在所有数据上包含 `session.id`、`installation.id`、`active_approval_mode` 和 `user.email`（认证时）作为公共属性。

### 日志

日志提供特定事件的时间戳记录。Gemini CLI 记录多个类别的事件。

#### 会话

会话日志捕获启动配置和提示提交。

##### `gemini_cli.config`

启动时发出 CLI 配置。

<details>
<summary>属性</summary>

- `model`（字符串）
- `embedding_model`（字符串）
- `sandbox_enabled`（布尔值）
- `core_tools_enabled`（字符串）
- `approval_mode`（字符串）
- `api_key_enabled`（布尔值）
- `vertex_ai_enabled`（布尔值）
- `log_user_prompts_enabled`（布尔值）
- `file_filtering_respect_git_ignore`（布尔值）
- `debug_mode`（布尔值）
- `mcp_servers`（字符串）
- `mcp_servers_count`（整数）
- `mcp_tools`（字符串）
- `mcp_tools_count`（整数）
- `output_format`（字符串）
- `extensions`（字符串）
- `extension_ids`（字符串）
- `extensions_count`（整数）
- `auth_type`（字符串）
- `worktree_active`（布尔值）
- `github_workflow_name`（字符串，可选）
- `github_repository_hash`（字符串，可选）
- `github_event_name`（字符串，可选）
- `github_pr_number`（字符串，可选）
- `github_issue_number`（字符串，可选）
- `github_custom_tracking_id`（字符串，可选）

</details>

##### `gemini_cli.user_prompt`

提交提示时发出。

<details>
<summary>属性</summary>

- `prompt_length`（整数）
- `prompt_id`（字符串）
- `prompt`（字符串；如果 `telemetry.logPrompts` 为 `false` 则排除）
- `auth_type`（字符串）

</details>

#### 审批模式

这些日志跟踪不同审批模式的更改和使用。

##### 生命周期

##### `approval_mode_switch`

记录审批模式更改。

<details>
<summary>属性</summary>

- `from_mode`（字符串）
- `to_mode`（字符串）

</details>

##### `approval_mode_duration`

记录在审批模式中花费的时间。

<details>
<summary>属性</summary>

- `mode`（字符串）
- `duration_ms`（整数）

</details>

##### 执行

##### `plan_execution`

记录执行计划并从计划模式切换到活动执行。

<details>
<summary>属性</summary>

- `approval_mode`（字符串）

</details>

#### 工具

工具日志捕获执行、截断和编辑行为。

##### `gemini_cli.tool_call`

每个工具（函数）调用发出。

<details>
<summary>属性</summary>

- `function_name`（字符串）
- `function_args`（字符串）
- `duration_ms`（整数）
- `success`（布尔值）
- `decision`（字符串："accept"、"reject"、"auto_accept" 或 "modify"）
- `error`（字符串，可选）
- `error_type`（字符串，可选）
- `prompt_id`（字符串）
- `tool_type`（字符串："native" 或 "mcp"）
- `mcp_server_name`（字符串，可选）
- `extension_name`（字符串，可选）
- `extension_id`（字符串，可选）
- `content_length`（整数，可选）
- `start_time`（数字，可选）
- `end_time`（数字，可选）
- `metadata`（对象，可选），可能包括：
  - `model_added_lines`（数字）
  - `model_removed_lines`（数字）
  - `user_added_lines`（数字）
  - `user_removed_lines`（数字）
  - `ask_user`（对象）

</details>

##### `gemini_cli.tool_output_truncated`

工具输出被截断时记录。

<details>
<summary>属性</summary>

- `tool_name`（字符串）
- `original_content_length`（整数）
- `truncated_content_length`（整数）
- `threshold`（整数）
- `lines`（整数）
- `prompt_id`（字符串）

</details>

##### `gemini_cli.edit_strategy`

记录选择的编辑策略。

<details>
<summary>属性</summary>

- `strategy`（字符串）

</details>

##### `gemini_cli.edit_correction`

记录编辑更正的结果。

<details>
<summary>属性</summary>

- `correction`（字符串："success" 或 "failure"）

</details>

##### `gen_ai.client.inference.operation.details`

提供与 OpenTelemetry 约定一致的详细 GenAI 操作数据。

<details>
<summary>属性</summary>

- `gen_ai.request.model`（字符串）
- `gen_ai.provider.name`（字符串）
- `gen_ai.operation.name`（字符串）
- `gen_ai.input.messages`（json 字符串）
- `gen_ai.output.messages`（json 字符串）
- `gen_ai.response.finish_reasons`（字符串数组）
- `gen_ai.usage.input_tokens`（整数）
- `gen_ai.usage.output_tokens`（整数）
- `gen_ai.request.temperature`（浮点数）
- `gen_ai.request.top_p`（浮点数）
- `gen_ai.request.top_k`（整数）
- `gen_ai.request.max_tokens`（整数）
- `gen_ai.system.instructions`（json 字符串）
- `server.address`（字符串）
- `server.port`（整数）

</details>

#### 文件

文件日志跟踪工具执行的操作。

##### `gemini_cli.file_operation`

每个文件创建、读取或更新发出。

<details>
<summary>属性</summary>

- `tool_name`（字符串）
- `operation`（字符串："create"、"read" 或 "update"）
- `lines`（整数，可选）
- `mimetype`（字符串，可选）
- `extension`（字符串，可选）
- `programming_language`（字符串，可选）

</details>

#### API

API 日志捕获来自 Gemini API 的请求、响应和错误。

##### `gemini_cli.api_request`

发送到 Gemini API 的请求。

<details>
<summary>属性</summary>

- `model`（字符串）
- `prompt_id`（字符串）
- `role`（字符串："user"、"model" 或 "system"）
- `request_text`（字符串，可选）

</details>

##### `gemini_cli.api_response`

从 Gemini API 接收的响应。

<details>
<summary>属性</summary>

- `model`（字符串）
- `status_code`（整数或字符串）
- `duration_ms`（整数）
- `input_token_count`（整数）
- `output_token_count`（整数）
- `cached_content_token_count`（整数）
- `thoughts_token_count`（整数）
- `tool_token_count`（整数）
- `total_token_count`（整数）
- `prompt_id`（字符串）
- `auth_type`（字符串）
- `finish_reasons`（字符串数组）
- `response_text`（字符串，可选）

</details>

##### `gemini_cli.api_error`

API 请求失败时记录。

<details>
<summary>属性</summary>

- `error.message`（字符串）
- `model_name`（字符串）
- `duration`（整数）
- `prompt_id`（字符串）
- `auth_type`（字符串）
- `error_type`（字符串，可选）
- `status_code`（整数或字符串，可选）
- `role`（字符串，可选）

</details>

##### `gemini_cli.malformed_json_response`

JSON 响应无法解析时记录。

<details>
<summary>属性</summary>

- `model`（字符串）

</details>

#### 模型路由

这些日志跟踪 Gemini CLI 如何选择模型并将请求路由到模型。

##### `gemini_cli.slash_command`

记录斜杠命令执行。

<details>
<summary>属性</summary>

- `command`（字符串）
- `subcommand`（字符串，可选）
- `status`（字符串："success" 或 "error"）

</details>

##### `gemini_cli.slash_command.model`

记录通过斜杠命令选择模型。

<details>
<summary>属性</summary>

- `model_name`（字符串）

</details>

##### `gemini_cli.model_routing`

记录模型路由器决策和推理。

<details>
<summary>属性</summary>

- `decision_model`（字符串）
- `decision_source`（字符串）
- `routing_latency_ms`（整数）
- `reasoning`（字符串，可选）
- `failed`（布尔值）
- `error_message`（字符串，可选）
- `approval_mode`（字符串）

</details>

#### 聊天和流式传输

这些日志跟踪聊天上下文压缩和流式传输块错误。

##### `gemini_cli.chat_compression`

记录聊天上下文压缩事件。

<details>
<summary>属性</summary>

- `tokens_before`（整数）
- `tokens_after`（整数）

</details>

##### `gemini_cli.chat.invalid_chunk`

记录流中收到的无效块。

<details>
<summary>属性</summary>

- `error_message`（字符串，可选）

</details>

##### `gemini_cli.chat.content_retry`

记录由于内容错误导致的重试。

<details>
<summary>属性</summary>

- `attempt_number`（整数）
- `error_type`（字符串）
- `retry_delay_ms`（整数）
- `model`（字符串）

</details>

##### `gemini_cli.chat.content_retry_failure`

所有内容重试失败时记录。

<details>
<summary>属性</summary>

- `total_attempts`（整数）
- `final_error_type`（字符串）
- `total_duration_ms`（整数，可选）
- `model`（字符串）

</details>

##### `gemini_cli.conversation_finished`

对话会话结束时记录。

<details>
<summary>属性</summary>

- `approvalMode`（字符串）
- `turnCount`（整数）

</details>

#### 弹性

弹性日志记录后备机制和恢复尝试。

##### `gemini_cli.flash_fallback`

记录切换到 flash 模型后备。

<details>
<summary>属性</summary>

- `auth_type`（字符串）

</details>

##### `gemini_cli.ripgrep_fallback`

记录回退到标准 grep。

<details>
<summary>属性</summary>

- `error`（字符串，可选）

</details>

##### `gemini_cli.web_fetch_fallback_attempt`

记录 web-fetch 后备尝试。

<details>
<summary>属性</summary>

- `reason`（字符串："private_ip" 或 "primary_failed"）

</details>

##### `gemini_cli.agent.recovery_attempt`

记录从 agent 错误恢复的尝试。

<details>
<summary>属性</summary>

- `agent_name`（字符串）
- `attempt_number`（整数）
- `success`（布尔值）
- `error_type`（字符串，可选）

</details>

#### 扩展

扩展日志跟踪生命周期事件和设置更改。

##### `gemini_cli.extension_install`

安装扩展时记录。

<details>
<summary>属性</summary>

- `extension_name`（字符串）
- `extension_version`（字符串）
- `extension_source`（字符串）
- `status`（字符串）

</details>

##### `gemini_cli.extension_uninstall`

卸载扩展时记录。

<details>
<summary>属性</summary>

- `extension_name`（字符串）
- `status`（字符串）

</details>

##### `gemini_cli.extension_enable`

启用扩展时记录。

<details>
<summary>属性</summary>

- `extension_name`（字符串）
- `setting_scope`（字符串）

</details>

##### `gemini_cli.extension_disable`

禁用扩展时记录。

<details>
<summary>属性</summary>

- `extension_name`（字符串）
- `setting_scope`（字符串）

</details>

#### Agent 运行

Agent 日志跟踪 agent 执行的生命周期。

##### `gemini_cli.agent.start`

agent 运行开始时记录。

<details>
<summary>属性</summary>

- `agent_id`（字符串）
- `agent_name`（字符串）

</details>

##### `gemini_cli.agent.finish`

agent 运行完成时记录。

<details>
<summary>属性</summary>

- `agent_id`（字符串）
- `agent_name`（字符串）
- `duration_ms`（整数）
- `turn_count`（整数）
- `terminate_reason`（字符串）

</details>

#### IDE

IDE 日志捕获 IDE companion 的连接事件。

##### `gemini_cli.ide_connection`

记录 IDE companion 连接。

<details>
<summary>属性</summary>

- `connection_type`（字符串）

</details>

#### UI

UI 日志跟踪终端渲染问题。

##### `kitty_sequence_overflow`

记录终端控制序列溢出。

<details>
<summary>属性</summary>

- `sequence_length`（整数）
- `truncated_sequence`（字符串）

</details>

#### 杂项

##### `gemini_cli.rewind`

对话状态回退时记录。

<details>
<summary>属性</summary>

- `outcome`（字符串）

</details>

##### `gemini_cli.conseca.verdict`

记录来自 ConSeca 的安全裁决。

<details>
<summary>属性</summary>

- `verdict`（字符串）
- `decision`（字符串："accept"、"reject" 或 "modify"）
- `reason`（字符串，可选）
- `tool_name`（字符串，可选）

</details>

##### `gemini_cli.hook_call`

记录生命周期 hook 的执行。

<details>
<summary>属性</summary>

- `hook_name`（字符串）
- `hook_type`（字符串）
- `duration_ms`（整数）
- `success`（布尔值）

</details>

##### `gemini_cli.tool_output_masking`

工具输出因隐私被遮蔽时记录。

<details>
<summary>属性</summary>

- `tokens_before`（整数）
- `tokens_after`（整数）
- `masked_count`（整数）
- `total_prunable_tokens`（整数）

</details>

##### `gemini_cli.keychain.availability`

记录钥匙串可用性检查。

<details>
<summary>属性</summary>

- `available`（布尔值）

##### `gemini_cli.startup_stats`

记录详细的启动性能统计。

<details>
<summary>属性</summary>

- `phases`（启动阶段的 json 数组）
- `os_platform`（字符串）
- `os_release`（字符串）
- `is_docker`（布尔值）

</details>

</details>

### 指标

指标提供随时间变化的行为数值测量。

#### 自定义指标

Gemini CLI 导出多个自定义指标。

##### 会话

##### `gemini_cli.session.count`

每次 CLI 启动递增一次。

##### 入门

跟踪从认证到用户的入门流程

- `gemini_cli.onboarding.start`（Counter，Int）：认证流程开始时递增。

- `gemini_cli.onboarding.success`（Counter，Int）：用户入门流程成功完成时递增。
<details>
<summary>属性（成功）</summary>

- `user_tier`（字符串）

##### 工具

##### `gemini_cli.tool.call.count`

统计工具调用。

<details>
<summary>属性</summary>

- `function_name`（字符串）
- `success`（布尔值）
- `decision`（字符串："accept"、"reject"、"modify" 或 "auto_accept"）
- `tool_type`（字符串："mcp" 或 "native"）

</details>

##### `gemini_cli.tool.call.latency`

测量工具调用延迟（毫秒）。

<details>
<summary>属性</summary>

- `function_name`（字符串）

</details>

##### API

##### `gemini_cli.api.request.count`

统计所有 API 请求。

<details>
<summary>属性</summary>

- `model`（字符串）
- `status_code`（整数或字符串）
- `error_type`（字符串，可选）

</details>

##### `gemini_cli.api.request.latency`

测量 API 请求延迟（毫秒）。

<details>
<summary>属性</summary>

- `model`（字符串）

</details>

##### Token 使用

##### `gemini_cli.token.usage`

统计输入、输出、思考、缓存和工具 token。

<details>
<summary>属性</summary>

- `model`（字符串）
- `type`（字符串："input"、"output"、"thought"、"cache" 或 "tool"）

</details>

##### 文件

##### `gemini_cli.file.operation.count`

统计文件操作。

<details>
<summary>属性</summary>

- `operation`（字符串："create"、"read" 或 "update"）
- `lines`（整数，可选）
- `mimetype`（字符串，可选）
- `extension`（字符串，可选）
- `programming_language`（字符串，可选）

</details>

##### `gemini_cli.lines.changed`

统计添加或删除的行。

<details>
<summary>属性</summary>

- `function_name`（字符串，可选）
- `type`（字符串："added" 或 "removed"）

</details>

##### 聊天和流式传输

##### `gemini_cli.chat_compression`

统计压缩操作。

<details>
<summary>属性</summary>

- `tokens_before`（整数）
- `tokens_after`（整数）

</details>

##### `gemini_cli.chat.invalid_chunk.count`

统计无效流块。

##### `gemini_cli.chat.content_retry.count`

统计内容错误重试。

##### `gemini_cli.chat.content_retry_failure.count`

统计所有重试失败的请求。

##### 模型路由

##### `gemini_cli.slash_command.model.call_count`

统计模型选择。

<details>
<summary>属性</summary>

- `slash_command.model.model_name`（字符串）

</details>

##### `gemini_cli.model_routing.latency`

测量路由决策延迟。

<details>
<summary>属性</summary>

- `routing.decision_model`（字符串）
- `routing.decision_source`（字符串）
- `routing.approval_mode`（字符串）

</details>

##### `gemini_cli.model_routing.failure.count`

统计路由失败。

<details>
<summary>属性</summary>

- `routing.decision_source`（字符串）
- `routing.error_message`（字符串）
- `routing.approval_mode`（字符串）

</details>

##### Agent 运行

##### `gemini_cli.agent.run.count`

统计 agent 运行。

<details>
<summary>属性</summary>

- `agent_name`（字符串）
- `terminate_reason`（字符串）

</details>

##### `gemini_cli.agent.duration`

测量 agent 运行持续时间。

<details>
<summary>属性</summary>

- `agent_name`（字符串）

</details>

##### `gemini_cli.agent.turns`

统计每次 agent 运行的轮次。

<details>
<summary>属性</summary>

- `agent_name`（字符串）

</details>

##### 审批模式

##### `gemini_cli.plan.execution.count`

统计计划执行。

<details>
<summary>属性</summary>

- `approval_mode`（字符串）

</details>

##### UI

##### `gemini_cli.ui.flicker.count`

统计终端闪烁事件。

##### 性能

Gemini CLI 提供详细的性能指标用于高级监控。

##### `gemini_cli.startup.duration`

按阶段测量启动时间。

<details>
<summary>属性</summary>

- `phase`（字符串）
- `details`（映射，可选）

</details>

##### `gemini_cli.memory.usage`

测量堆和 RSS 内存。

<details>
<summary>属性</summary>

- `memory_type`（字符串："heap_used"、"heap_total"、"external"、"rss"）
- `component`（字符串，可选）

</details>

##### `gemini_cli.cpu.usage`

测量 CPU 使用百分比。

<details>
<summary>属性</summary>

- `component`（字符串，可选）

</details>

##### `gemini_cli.tool.queue.depth`

测量工具执行队列深度。

##### `gemini_cli.tool.execution.breakdown`

按阶段分解工具时间。

<details>
<summary>属性</summary>

- `function_name`（字符串）
- `phase`（字符串："validation"、"preparation"、"execution"、"result_processing"）

</details>

#### GenAI 语义约定

这些指标遵循标准 [OpenTelemetry GenAI 语义约定]。

- `gen_ai.client.token.usage`：统计每次操作使用的 token。
- `gen_ai.client.operation.duration`：测量操作持续时间（秒）。

[OpenTelemetry GenAI 语义约定]:
  https://github.com/open-telemetry/semantic-conventions/blob/main/docs/gen-ai/gen-ai-metrics.md

### 追踪

追踪提供 agent 和后端操作的"幕后"视图。使用追踪调试工具交互并优化性能。

每个追踪通过标准 span 属性捕获丰富的元数据。

<details open>
<summary>标准 span 属性</summary>

- `gen_ai.operation.name`：高级操作（例如 `tool_call`、`llm_call`、`user_prompt`、`system_prompt`、`agent_call` 或 `schedule_tool_calls`）。
- `gen_ai.agent.name`：设为 `gemini-cli`。
- `gen_ai.agent.description`：服务 agent 描述。
- `gen_ai.input.messages`：输入数据或元数据。
- `gen_ai.output.messages`：输出数据或结果。
- `gen_ai.request.model`：请求模型名称。
- `gen_ai.response.model`：响应模型名称。
- `gen_ai.prompt.name`：提示名称。
- `gen_ai.tool.name`：执行的工具名称。
- `gen_ai.tool.call_id`：工具调用的唯一 ID。
- `gen_ai.tool.description`：工具描述。
- `gen_ai.tool.definitions`：JSON 格式的工具定义。
- `gen_ai.usage.input_tokens`：输入 token 数。
- `gen_ai.usage.output_tokens`：输出 token 数。
- `gen_ai.system_instructions`：JSON 格式的系统指令。
- `gen_ai.conversation.id`：CLI 会话 ID。

</details>

有关事件的语义约定的更多详细信息，请参阅 [OpenTelemetry 文档](https://github.com/open-telemetry/semantic-conventions/blob/8b4f210f43136e57c1f6f47292eb6d38e3bf30bb/docs/gen-ai/gen-ai-events.md)。