# 本地开发指南

本指南提供设置和使用 Gemini CLI 本地开发功能的说明。

## 追踪

Gemini CLI 使用 OpenTelemetry (OTel) 记录追踪，帮助您调试 agent 行为。追踪记录关键事件，如模型调用、工具调度器操作和工具调用。

追踪提供对 agent 行为的深入可见性，帮助您调试复杂问题。启用遥测时会自动捕获追踪。

### 查看追踪

您可以使用 Genkit Developer UI、Jaeger 或 Google Cloud 查看追踪。

#### 使用 Genkit

Genkit 提供基于 Web 的 UI 用于查看追踪和其他遥测数据。

1. **启动 Genkit 遥测服务器：**

   运行以下命令启动 Genkit 服务器：

   ```bash
   npm run telemetry -- --target=genkit
   ```

   脚本将输出 Genkit Developer UI 的 URL。例如：
   `Genkit Developer UI: http://localhost:4000`

2. **运行 Gemini CLI：**

   在单独的终端中，运行您的 Gemini CLI 命令：

   ```bash
   gemini
   ```

3. **查看追踪：**

   在浏览器中打开 Genkit Developer UI URL 并导航到 **Traces** 标签页查看追踪。

#### 使用 Jaeger

您可以在 Jaeger UI 中查看追踪进行本地开发。

1. **启动遥测收集器：**

   在终端中运行以下命令下载并启动 Jaeger 和 OTel 收集器：

   ```bash
   npm run telemetry -- --target=local
   ```

   此命令为您的工作区配置本地遥测，并提供 Jaeger UI 的链接（通常是 `http://localhost:16686`）。
   - **收集器日志：** `~/.gemini/tmp/<projectHash>/otel/collector.log`

2. **运行 Gemini CLI：**

   在单独的终端中，运行您的 Gemini CLI 命令：

   ```bash
   gemini
   ```

3. **查看追踪：**

   运行命令后，在浏览器中打开 Jaeger UI 链接查看追踪。

#### 使用 Google Cloud

您可以使用 OpenTelemetry 收集器将遥测数据转发到 Google Cloud Trace 进行自定义处理或路由。

<!-- prettier-ignore -->
> [!WARNING]
> 确保在使用此方法之前完成 [Google Cloud 遥测先决条件](./cli/telemetry.md#prerequisites)（项目 ID、身份验证、IAM 角色和 API）。

1. **配置 `.gemini/settings.json`：**

    ```json
    {
      "telemetry": {
        "enabled": true,
        "target": "gcp",
        "useCollector": true
      }
    }
    ```

2. **启动遥测收集器：**

   运行以下命令启动转发到 Google Cloud 的本地 OTel 收集器：

   ```bash
   npm run telemetry -- --target=gcp
   ```

   脚本输出在 Google Cloud Console 中查看追踪、指标和日志的链接。
   - **收集器日志：** `~/.gemini/tmp/<projectHash>/otel/collector-gcp.log`

3. **运行 Gemini CLI：**

   在单独的终端中，运行您的 Gemini CLI 命令：

   ```bash
   gemini
   ```

4. **查看日志、指标和追踪：**

   发送提示后，在 Google Cloud Console 中查看您的数据。有关日志、指标和追踪浏览器的链接，请参阅 [遥测文档](./cli/telemetry.md#view-google-cloud-telemetry)。

有关遥测的更多详细信息，请参阅 [遥测文档](./cli/telemetry.md)。

### 使用追踪记录代码

您可以为自己的代码添加追踪以获得更详细的检测。

添加追踪有助于调试和理解执行流程。使用 `runInDevTraceSpan` 函数将任何代码段包装在追踪 span 中。

这是一个基本示例：

```typescript
import { runInDevTraceSpan } from '@google/gemini-cli-core';
import { GeminiCliOperation } from '@google/gemini-cli-core/lib/telemetry/constants.js';

await runInDevTraceSpan(
  {
    operation: GeminiCliOperation.ToolCall,
    attributes: {
      [GEN_AI_AGENT_NAME]: 'gemini-cli',
    },
  },
  async ({ metadata }) => {
    // metadata 允许您记录操作的输入和输出
    // 以及其他属性。
    metadata.input = { key: 'value' };
    // 设置自定义属性。
    metadata.attributes['custom.attribute'] = 'custom.value';

    // 您要追踪的代码放在这里。
    try {
      const output = await somethingRisky();
      metadata.output = output;
      return output;
    } catch (e) {
      metadata.error = e;
      throw e;
    }
  },
);
```

在此示例中：

- `operation`：span 的操作类型，由 `GeminiCliOperation` 枚举表示。
- `metadata.input`：（可选）包含被追踪操作的输入数据的对象。
- `metadata.output`：（可选）包含被追踪操作的输出数据的对象。
- `metadata.attributes`：（可选）要添加到 span 的自定义属性记录。
- `metadata.error`：（可选）如果操作失败要记录的错误对象。