# Gemini CLI 中的 MCP 服务器

本文档提供在 Gemini CLI 中配置和使用模型上下文协议（MCP）服务器的指南。

## 什么是 MCP 服务器？

MCP 服务器是通过模型上下文协议向 Gemini CLI 暴露工具和资源的应用程序，允许它与外部系统和数据源交互。MCP 服务器充当 Gemini 模型与您的本地环境或其他服务（如 API）之间的桥梁。

MCP 服务器使 Gemini CLI 能够：

- **发现工具：** 通过标准化架构定义列出可用工具、其描述和参数。
- **执行工具：** 使用定义的参数调用特定工具并接收结构化响应。
- **访问资源：** 从服务器暴露的特定资源读取数据（文件、API 负载、报告等）。

使用 MCP 服务器，您可以扩展 Gemini CLI 的功能以执行超出其内置功能的操作，例如与数据库、API、自定义脚本或专门工作流交互。

## 核心集成架构

Gemini CLI 通过内置于核心包（`packages/core/src/tools/`）的复杂发现和执行系统与 MCP 服务器集成：

### 发现层（`mcp-client.ts`）

发现过程由 `discoverMcpTools()` 编排，它：

1. **遍历配置的服务器**，来自您的 `settings.json` 中的 `mcpServers` 配置
2. **建立连接**，使用适当的传输机制（Stdio、SSE 或 Streamable HTTP）
3. **获取工具定义**，使用 MCP 协议从每个服务器
4. **清理和验证**工具架构以与 Gemini API 兼容
5. **注册工具**，在全局工具注册表中，带有冲突解决
6. **获取并注册资源**，如果服务器暴露任何资源

### 执行层（`mcp-tool.ts`）

每个发现的 MCP 工具被包装在 `DiscoveredMCPTool` 实例中，它：

- **处理确认逻辑**，基于服务器信任设置和用户偏好
- **管理工具执行**，通过使用正确参数调用 MCP 服务器
- **处理响应**，用于 LLM 上下文和用户显示
- **维护连接状态**并处理超时

### 传输机制

Gemini CLI 支持三种 MCP 传输类型：

- **Stdio 传输：** 生成子进程并通过 stdin/stdout 通信
- **SSE 传输：** 连接到服务器发送事件端点
- **Streamable HTTP 传输：** 使用 HTTP 流进行通信

## 使用 MCP 资源

某些 MCP 服务器除了工具和提示外还暴露上下文"资源"。Gemini CLI 自动发现这些资源，并让您可以在聊天中引用它们。

### 发现和列出

- 发现运行时，CLI 获取每个服务器的 `resources/list` 结果。
- `/mcp` 命令为每个连接的服务器显示资源部分以及工具和提示。

这返回简洁的 URI 纯文本列表以及元数据。

### 在对话中引用资源

您可以使用已知的引用本地文件的相同 `@` 语法：

```
@server://resource/path
```

资源 URI 与文件系统路径一起出现在补全菜单中。当您提交消息时，CLI 调用 `resources/read` 并将内容注入对话。

## 如何设置 MCP 服务器

Gemini CLI 使用 `settings.json` 文件中的 `mcpServers` 配置来定位和连接 MCP 服务器。此配置支持具有不同传输机制的多个服务器。

### 在 settings.json 中配置 MCP 服务器

您可以通过两种主要方式在 `settings.json` 文件中配置 MCP 服务器：通过顶级 `mcpServers` 对象用于特定服务器定义，以及通过 `mcp` 对象用于控制服务器发现和执行的全局设置。

#### 全局 MCP 设置（`mcp`）

`settings.json` 中的 `mcp` 对象允许您为所有 MCP 服务器定义全局规则。

- **`mcp.serverCommand`**（字符串）：启动 MCP 服务器的全局命令。
- **`mcp.allowed`**（字符串数组）：允许的 MCP 服务器名称列表。如果设置了此项，只有此列表中的服务器（匹配 `mcpServers` 对象中的键）将被连接。
- **`mcp.excluded`**（字符串数组）：排除的 MCP 服务器名称列表。此列表中的服务器将不会被连接。

**示例：**

```json
{
  "mcp": {
    "allowed": ["my-trusted-server"],
    "excluded": ["experimental-server"]
  }
}
```

#### 服务器特定配置（`mcpServers`）

`mcpServers` 对象是您定义 CLI 要连接的每个单独 MCP 服务器的地方。

### 配置结构

在您的 `settings.json` 文件中添加 `mcpServers` 对象：

```json
{ ...文件包含其他配置对象
  "mcpServers": {
    "serverName": {
      "command": "path/to/server",
      "args": ["--arg1", "value1"],
      "env": {
        "API_KEY": "$MY_API_TOKEN"
      },
      "cwd": "./server-directory",
      "timeout": 30000,
      "trust": false
    }
  }
}
```

### 配置属性

每个服务器配置支持以下属性：

#### 必需（以下之一）

- **`command`**（字符串）：Stdio 传输的可执行文件路径
- **`url`**（字符串）：SSE 端点 URL（例如 `"http://localhost:8080/sse"`）
- **`httpUrl`**（字符串）：HTTP 流端点 URL

#### 可选

- **`args`**（字符串[]）：Stdio 传输的命令行参数
- **`headers`**（对象）：使用 `url` 或 `httpUrl` 时的自定义 HTTP 头
- **`env`**（对象）：服务器进程的环境变量。值可以使用 `$VAR_NAME` 或 `${VAR_NAME}` 语法（所有平台）或 `%VAR_NAME%`（仅 Windows）引用环境变量。
- **`cwd`**（字符串）：Stdio 传输的工作目录
- **`timeout`**（数字）：请求超时毫秒数（默认：600,000ms = 10 分钟）
- **`trust`**（布尔值）：当为 `true` 时，绕过此服务器的所有工具调用确认（默认：`false`）
- **`includeTools`**（字符串[]）：从此 MCP 服务器包含的工具名称列表。指定时，只有此处列出的工具在此服务器可用（白名单行为）。如果未指定，默认启用服务器所有工具。
- **`excludeTools`**（字符串[]）：从此 MCP 服务器排除的工具名称列表。此处列出的工具对模型不可用，即使服务器暴露它们。`excludeTools` 优先于 `includeTools`。如果工具同时在两个列表中，它将被排除。
- **`targetAudience`**（字符串）：列入您尝试访问的 IAP 保护应用程序白名单的 OAuth 客户端 ID。与 `authProviderType: 'service_account_impersonation'` 一起使用。
- **`targetServiceAccount`**（字符串）：要模拟的 Google Cloud 服务帐户的电子邮件地址。与 `authProviderType: 'service_account_impersonation'` 一起使用。

### 环境变量展开

Gemini CLI 自动展开 MCP 服务器配置中 `env` 块的环境变量。这允许您安全地引用在 shell 或环境中定义的变量，而无需在 `settings.json` 文件中硬编码敏感信息。

展开工具支持：

- **POSIX/Bash 语法：** `$VARIABLE_NAME` 或 `${VARIABLE_NAME}`（所有平台支持）
- **Windows 语法：** `%VARIABLE_NAME%`（仅在 Windows 上运行时支持）

如果变量在当前环境中未定义，它解析为空字符串。

**示例：**

```json
"env": {
  "API_KEY": "$MY_EXTERNAL_TOKEN",
  "LOG_LEVEL": "$LOG_LEVEL",
  "TEMP_DIR": "%TEMP%"
}
```

### 安全和环境清理

为保护您的凭据，Gemini CLI 在生成 MCP 服务器进程时执行环境清理。

#### 自动编辑

默认情况下，CLI 从基础环境（从主机进程继承）中编辑敏感环境变量，以防止意外暴露给第三方 MCP 服务器。这包括：

- 核心项目密钥：`GEMINI_API_KEY`、`GOOGLE_API_KEY` 等。
- 匹配敏感模式的变量：`*TOKEN*`、`*SECRET*`、`*PASSWORD*`、`*KEY*`、`*AUTH*`、`*CREDENTIAL*`。
- 证书和私钥模式。

#### 显式覆盖

如果必须将环境变量传递给 MCP 服务器，您必须在 `settings.json` 的服务器配置的 `env` 属性中显式声明。显式定义的变量（包括来自扩展的）被信任，**不**受自动编辑过程影响。

这遵循安全原则：如果变量由用户为特定服务器显式配置，则构成与该服务器共享该特定数据的知情同意。

<!-- prettier-ignore -->
> [!NOTE]
> 即使显式定义，您也应避免硬编码机密。
> 相反，使用环境变量展开（例如 `"MY_KEY": "$MY_KEY"`）
> 在运行时从主机环境安全地拉取值。

### 远程 MCP 服务器的 OAuth 支持

Gemini CLI 支持使用 SSE 或 HTTP 传输的远程 MCP 服务器的 OAuth 2.0 身份验证。这启用对需要身份验证的 MCP 服务器的安全访问。

#### 自动 OAuth 发现

对于支持 OAuth 发现的服务器，您可以省略 OAuth 配置让 CLI 自动发现：

```json
{
  "mcpServers": {
    "discoveredServer": {
      "url": "https://api.example.com/sse"
    }
  }
}
```

CLI 将自动：

- 检测服务器何时需要 OAuth 身份验证（401 响应）
- 从服务器元数据发现 OAuth 端点
- 执行动态客户端注册（如果支持）
- 处理 OAuth 流程和令牌管理

#### 身份验证流程

连接到启用 OAuth 的服务器时：

1. **初始连接尝试**失败，返回 401 Unauthorized
2. **OAuth 发现**找到授权和令牌端点
3. **浏览器打开**用于用户身份验证（需要本地浏览器访问）
4. **授权码**被交换为访问令牌
5. **令牌被存储**安全地供将来使用
6. **连接重试**成功，带有有效令牌

#### 浏览器重定向要求

<!-- prettier-ignore -->
> [!IMPORTANT]
> OAuth 身份验证要求您的本地机器可以：
>
> - 打开 Web 浏览器进行身份验证
> - 在 `http://localhost:7777/oauth/callback` 上接收重定向

此功能在以下环境中无法工作：

- 没有浏览器访问的无头环境
- 没有 X11 转发的远程 SSH 会话
- 没有浏览器支持的容器化环境

#### 管理 OAuth 身份验证

使用 `/mcp auth` 命令管理 OAuth 身份验证：

```bash
# 列出需要身份验证的服务器
/mcp auth

# 与特定服务器进行身份验证
/mcp auth serverName

# 令牌过期时重新身份验证
/mcp auth serverName
```

#### OAuth 配置属性

- **`enabled`**（布尔值）：为此服务器启用 OAuth
- **`clientId`**（字符串）：OAuth 客户端标识符（动态注册时可选）
- **`clientSecret`**（字符串）：OAuth 客户端密钥（公共客户端可选）
- **`authorizationUrl`**（字符串）：OAuth 授权端点（如果省略则自动发现）
- **`tokenUrl`**（字符串）：OAuth 令牌端点（如果省略则自动发现）
- **`scopes`**（字符串[]）：必需的 OAuth 范围
- **`redirectUri`**（字符串）：自定义重定向 URI（默认为 `http://localhost:7777/oauth/callback`）
- **`tokenParamName`**（字符串）：SSE URL 中令牌的查询参数名称
- **`audiences`**（字符串[]）：令牌有效的受众

#### 令牌管理

OAuth 令牌自动：

- **安全存储**在 `~/.gemini/mcp-oauth-tokens.json`
- **过期时刷新**（如果有刷新令牌）
- **每次连接尝试前验证**
- **无效或过期时清理**

#### 身份验证提供者类型

您可以使用 `authProviderType` 属性指定身份验证提供者类型：

- **`authProviderType`**（字符串）：指定身份验证提供者。可以是以下之一：
  - **`dynamic_discovery`**（默认）：CLI 将自动从服务器发现 OAuth 配置。
  - **`google_credentials`**：CLI 将使用 Google 应用默认凭据（ADC）向服务器进行身份验证。使用此提供者时，必须指定必需的范围。
  - **`service_account_impersonation`**：CLI 将模拟 Google Cloud 服务帐户向服务器进行身份验证。这对于访问 IAP 保护的服务很有用（这是专门为 Cloud Run 服务设计的）。

#### Google 凭据

```json
{
  "mcpServers": {
    "googleCloudServer": {
      "httpUrl": "https://my-gcp-service.run.app/mcp",
      "authProviderType": "google_credentials",
      "oauth": {
        "scopes": ["https://www.googleapis.com/auth/userinfo.email"]
      }
    }
  }
}
```

#### 服务帐户模拟

要使用服务帐户模拟向服务器进行身份验证，必须将 `authProviderType` 设置为 `service_account_impersonation` 并提供以下属性：

- **`targetAudience`**（字符串）：列入您尝试访问的 IAP 保护应用程序白名单的 OAuth 客户端 ID。
- **`targetServiceAccount`**（字符串）：要模拟的 Google Cloud 服务帐户的电子邮件地址。

CLI 将使用您的本地应用默认凭据（ADC）为指定的服务帐户和受众生成 OIDC ID 令牌。然后此令牌将用于向 MCP 服务器进行身份验证。

#### 设置说明

1. **[创建](https://cloud.google.com/iap/docs/oauth-client-creation)或使用现有的 OAuth 2.0 客户端 ID。** 要使用现有的 OAuth 2.0 客户端 ID，按照 [如何共享 OAuth 客户端](https://cloud.google.com/iap/docs/sharing-oauth-clients) 中的步骤操作。
2. **将 OAuth ID 添加到应用程序的 [编程访问](https://cloud.google.com/iap/docs/sharing-oauth-clients#programmatic_access) 白名单。** 由于 Cloud Run 尚不是 gcloud iap 中支持的资源类型，您必须在项目上将客户端 ID 列入白名单。
3. **创建服务帐户。** [文档](https://cloud.google.com/iam/docs/service-accounts-create#creating)，[Cloud Console 链接](https://console.cloud.google.com/iam-admin/serviceaccounts)
4. **将服务帐户和用户都添加到 IAP 策略**，在 Cloud Run 服务本身的"安全"标签页或通过 gcloud。
5. **授予所有将访问 MCP 服务器的用户和组** [模拟服务帐户](https://cloud.google.com/docs/authentication/use-service-account-impersonation)所需的权限（即 `roles/iam.serviceAccountTokenCreator`）。
6. **[启用](https://console.cloud.google.com/apis/library/iamcredentials.googleapis.com) IAM Credentials API** 为您的项目。

### 示例配置

#### Python MCP 服务器（stdio）

```json
{
  "mcpServers": {
    "pythonTools": {
      "command": "python",
      "args": ["-m", "my_mcp_server", "--port", "8080"],
      "cwd": "./mcp-servers/python",
      "env": {
        "DATABASE_URL": "$DB_CONNECTION_STRING",
        "API_KEY": "${EXTERNAL_API_KEY}"
      },
      "timeout": 15000
    }
  }
}
```

#### Node.js MCP 服务器（stdio）

```json
{
  "mcpServers": {
    "nodeServer": {
      "command": "node",
      "args": ["dist/server.js", "--verbose"],
      "cwd": "./mcp-servers/node",
      "trust": true
    }
  }
}
```

#### 基于 Docker 的 MCP 服务器

```json
{
  "mcpServers": {
    "dockerizedServer": {
      "command": "docker",
      "args": [
        "run",
        "-i",
        "--rm",
        "-e",
        "API_KEY",
        "-v",
        "${PWD}:/workspace",
        "my-mcp-server:latest"
      ],
      "env": {
        "API_KEY": "$EXTERNAL_SERVICE_TOKEN"
      }
    }
  }
}
```

#### 基于 HTTP 的 MCP 服务器

```json
{
  "mcpServers": {
    "httpServer": {
      "httpUrl": "http://localhost:3000/mcp",
      "timeout": 5000
    }
  }
}
```

#### 带自定义头的基于 HTTP 的 MCP 服务器

```json
{
  "mcpServers": {
    "httpServerWithAuth": {
      "httpUrl": "http://localhost:3000/mcp",
      "headers": {
        "Authorization": "Bearer your-api-token",
        "X-Custom-Header": "custom-value",
        "Content-Type": "application/json"
      },
      "timeout": 5000
    }
  }
}
```

#### 带工具过滤的 MCP 服务器

```json
{
  "mcpServers": {
    "filteredServer": {
      "command": "python",
      "args": ["-m", "my_mcp_server"],
      "includeTools": ["safe_tool", "file_reader", "data_processor"],
      // "excludeTools": ["dangerous_tool", "file_deleter"],
      "timeout": 30000
    }
  }
}
```

### 带 SA 模拟的 SSE MCP 服务器

```json
{
  "mcpServers": {
    "myIapProtectedServer": {
      "url": "https://my-iap-service.run.app/sse",
      "authProviderType": "service_account_impersonation",
      "targetAudience": "YOUR_IAP_CLIENT_ID.apps.googleusercontent.com",
      "targetServiceAccount": "your-sa@your-project.iam.gserviceaccount.com"
    }
  }
}
```

## 发现流程深入解析

当 Gemini CLI 启动时，它通过以下详细过程执行 MCP 服务器发现：

### 1. 服务器迭代和连接

对于 `mcpServers` 中的每个配置服务器：

1. **状态跟踪开始：** 服务器状态设置为 `CONNECTING`
2. **传输选择：** 基于配置属性：
   - `httpUrl` → `StreamableHTTPClientTransport`
   - `url` → `SSEClientTransport`
   - `command` → `StdioClientTransport`
3. **连接建立：** MCP 客户端尝试以配置的超时连接
4. **错误处理：** 连接失败被记录，服务器状态设置为 `DISCONNECTED`

### 2. 工具发现

成功连接后：

1. **工具列表：** 客户端调用 MCP 服务器的工具列表端点
2. **架构验证：** 每个工具的函数声明被验证
3. **工具过滤：** 工具根据 `includeTools` 和 `excludeTools` 配置过滤
4. **名称清理：** 工具名称被清理以满足 Gemini API 要求：
   - 字母、数字、下划线（`_`）、连字符（`-`）、点（`.`）和冒号（`:`）以外的字符替换为下划线
   - 超过 63 个字符的名称被截断并进行中间替换（`...`）

### 3. 工具命名和命名空间

为防止多个服务器之间或与冲突的内置工具发生冲突，每个发现的 MCP 工具被分配严格的命名空间。

1. **自动 FQN：** 所有 MCP 工具无条件分配使用格式 `mcp_{serverName}_{toolName}` 的完全限定名（FQN）。
2. **注册表跟踪：** 工具注册表维护这些 FQN 与其原始服务器身份之间的元数据映射。
3. **覆盖：** 如果两个服务器在您的配置中共享完全相同的别名并提供完全相同名称的工具，最后注册的工具覆盖前一个。
4. **策略：** 要为 MCP 工具配置权限（如自动批准或拒绝），请参阅策略引擎文档中的 [MCP 工具的特殊语法](../reference/policy-engine.md#special-syntax-for-mcp-tools)。

<!-- prettier-ignore -->
> [!WARNING]
> 不要在 MCP 服务器名称中使用下划线（`_`）（例如使用 `my-server` 而不是
> `my_server`）。策略解析器在 `mcp_` 前缀后的_第一个_下划线处拆分
> 完全限定名（`mcp_server_tool`）。如果您的服务器名称包含下划线，
> 解析器会误解服务器身份，这可能导致通配符规则和安全策略静默失败。

### 4. 架构处理

工具参数架构经过清理以与 Gemini API 兼容：

- **`$schema` 属性**被移除
- **`additionalProperties`**被剥离
- **带有 `default` 的 `anyOf`** 移除其默认值（Vertex AI 兼容性）
- **递归处理**应用于嵌套架构

### 5. 连接管理

发现后：

- **持久连接：** 成功注册工具的服务器保持其连接
- **清理：** 不提供可用工具的服务器关闭其连接
- **状态更新：** 最终服务器状态设置为 `CONNECTED` 或 `DISCONNECTED`

## 工具执行流程

当 Gemini 模型决定使用 MCP 工具时，发生以下执行流程：

### 1. 工具调用

模型生成一个 `FunctionCall`，包含：

- **工具名称：** 注册的名称（可能带前缀）
- **参数：** 匹配工具参数架构的 JSON 对象

### 2. 确认过程

每个 `DiscoveredMCPTool` 实现复杂的确认逻辑：

#### 基于信任的绕过

```typescript
if (this.trust) {
  return false; // 无需确认
}
```

#### 动态白名单

系统维护内部白名单用于：

- **服务器级别：** `serverName` → 此服务器的所有工具被信任
- **工具级别：** `serverName.toolName` → 此特定工具被信任

#### 用户选择处理

当需要确认时，用户可以选择：

- **仅此次执行：** 仅此次执行
- **始终允许此工具：** 添加到工具级别白名单
- **始终允许此服务器：** 添加到服务器级别白名单
- **取消：** 中止执行

### 3. 执行

确认（或信任绕过）后：

1. **参数准备：** 参数根据工具架构验证
2. **MCP 调用：** 底层 `CallableTool` 使用以下方式调用服务器：

   ```typescript
   const functionCalls = [
     {
       name: this.serverToolName, // 原始服务器工具名称
       args: params,
     },
   ];
   ```

3. **响应处理：** 结果为 LLM 上下文和用户显示格式化

### 4. 响应处理

执行结果包含：

- **`llmContent`：** 语言模型上下文的原始响应部分
- **`returnDisplay`：** 用户显示的格式化输出（通常是 markdown 代码块中的 JSON）

## 如何与 MCP 服务器交互

### 使用 `/mcp` 命令

`/mcp` 命令提供关于您的 MCP 服务器设置的全面信息：

```bash
/mcp
```

这显示：

- **服务器列表：** 所有配置的 MCP 服务器
- **连接状态：** `CONNECTED`、`CONNECTING` 或 `DISCONNECTED`
- **服务器详情：** 配置摘要（排除敏感数据）
- **可用工具：** 来自每个服务器的工具列表及描述
- **发现状态：** 整体发现过程状态

### 示例 `/mcp` 输出

```
MCP Servers Status:

📡 pythonTools (CONNECTED)
  Command: python -m my_mcp_server --port 8080
  Working Directory: ./mcp-servers/python
  Timeout: 15000ms
  Tools: calculate_sum, file_analyzer, data_processor

🔌 nodeServer (DISCONNECTED)
  Command: node dist/server.js --verbose
  Error: Connection refused

🐳 dockerizedServer (CONNECTED)
  Command: docker run -i --rm -e API_KEY my-mcp-server:latest
  Tools: mcp_dockerizedServer_docker_deploy, mcp_dockerizedServer_docker_status

Discovery State: COMPLETED
```

### 工具使用

一旦发现，MCP 工具像内置工具一样对 Gemini 模型可用。模型将自动：

1. **选择适当的工具**基于您的请求
2. **呈现确认对话框**（除非服务器被信任）
3. **执行工具**使用正确的参数
4. **显示结果**以用户友好的格式

## 状态监控和故障排除

### 连接状态

MCP 集成跟踪几个状态：

#### 覆盖扩展配置

如果 MCP 服务器由扩展提供（例如 `google-workspace` 扩展），您仍然可以在本地 `settings.json` 中覆盖其设置。Gemini CLI 将您的本地配置与扩展的默认值合并：

- **工具列表：** 工具列表安全合并以确保最严格的策略获胜：
  - **排除（`excludeTools`）：** 数组被组合（联合）。如果任一来源阻止工具，它保持禁用。
  - **包含（`includeTools`）：** 数组被交集。如果两个来源都提供白名单，只有**两个**列表中都存在的工具被启用。如果只有一个来源提供白名单，该列表被尊重。
  - **优先级：** `excludeTools` 始终优先于 `includeTools`。

  这确保您始终对扩展提供的工具有否决权，扩展无法重新启用您从个人白名单中省略的工具。

- **环境变量：** `env` 对象被合并。如果同一变量在两个地方都定义，您的本地值优先。
- **标量属性：** 像 `command`、`url` 和 `timeout` 这样的属性如果提供则被您的本地值替换。

**示例覆盖：**

```json
{
  "mcpServers": {
    "google-workspace": {
      "excludeTools": ["gmail.send"]
    }
  }
}
```

#### 服务器状态（`MCPServerStatus`）

- **`DISCONNECTED`：** 服务器未连接或有错误
- **`CONNECTING`：** 连接尝试进行中
- **`CONNECTED`：** 服务器已连接并准备就绪

#### 发现状态（`MCPDiscoveryState`）

- **`NOT_STARTED`：** 发现尚未开始
- **`IN_PROGRESS`：** 当前正在发现服务器
- **`COMPLETED`：** 发现已完成（可能有错误）

### 常见问题和解决方案

#### 服务器无法连接

**症状：** 服务器显示 `DISCONNECTED` 状态

**故障排除：**

1. **检查配置：** 验证 `command`、`args` 和 `cwd` 正确
2. **手动测试：** 直接运行服务器命令确保其工作
3. **检查依赖：** 确保所有必需的包已安装
4. **查看日志：** 在 CLI 输出中查找错误消息
5. **验证权限：** 确保 CLI 可以执行服务器命令

#### 未发现工具

**症状：** 服务器连接但没有可用工具

**故障排除：**

1. **验证工具注册：** 确保您的服务器实际注册工具
2. **检查 MCP 协议：** 确认您的服务器正确实现 MCP 工具列表
3. **查看服务器日志：** 检查 stderr 输出是否有服务器端错误
4. **测试工具列表：** 手动测试您服务器的工具发现端点

#### 工具无法执行

**症状：** 工具被发现但在执行期间失败

**故障排除：**

1. **参数验证：** 确保您的工具接受预期的参数
2. **架构兼容性：** 验证您的输入架构是有效的 JSON Schema
3. **错误处理：** 检查您的工具是否抛出未处理的异常
4. **超时问题：** 考虑增加 `timeout` 设置

#### 沙箱兼容性

**症状：** 启用沙箱时 MCP 服务器失败

**解决方案：**

1. **基于 Docker 的服务器：** 使用包含所有依赖的 Docker 容器
2. **路径可访问性：** 确保服务器可执行文件在沙箱中可用
3. **网络访问：** 配置沙箱允许必要的网络连接
4. **环境变量：** 验证必需的环境变量被传递

### 调试提示

1. **启用调试模式：** 使用 `--debug` 运行 CLI 获取详细输出（在交互模式下使用 F12 打开调试控制台）
2. **检查 stderr：** MCP 服务器 stderr 被捕获并记录（INFO 消息被过滤）
3. **测试隔离：** 在集成前独立测试您的 MCP 服务器
4. **增量设置：** 在添加复杂功能前从简单工具开始
5. **频繁使用 `/mcp`：** 在开发期间监控服务器状态

## 重要说明

### 安全考虑

- **信任设置：** `trust` 选项绕过所有确认对话框。谨慎使用，仅用于您完全控制的服务器
- **访问令牌：** 配置包含 API 密钥或令牌的环境变量时要注意安全。有关 Gemini CLI 如何保护您的凭据的详细信息，请参阅 [安全和环境清理](#security-and-environment-sanitization)。
- **沙箱兼容性：** 使用沙箱时，确保 MCP 服务器在沙箱环境中可用
- **私有数据：** 使用广泛范围的个人访问令牌可能导致仓库之间的信息泄露。

### 性能和资源管理

- **连接持久性：** CLI 维护与成功注册工具的服务器的持久连接
- **自动清理：** 与不提供工具的服务器的连接自动关闭
- **超时管理：** 根据您服务器的响应特性配置适当的超时
- **资源监控：** MCP 服务器作为单独进程运行并消耗系统资源

### 架构兼容性

- **属性剥离：** 系统自动移除某些架构属性（`$schema`、`additionalProperties`）以与 Gemini API 兼容
- **名称清理：** 工具名称自动清理以满足 API 要求
- **冲突解决：** 服务器之间的工具名称冲突通过自动前缀解决

这种全面的集成使 MCP 服务器成为扩展 Gemini CLI 功能的强大方式，同时保持安全性、可靠性和易用性。

## 从工具返回富内容

MCP 工具不限于返回简单文本。您可以在单个工具响应中返回富多部分内容，包括文本、图像、音频和其他二进制数据。这允许您构建强大的工具，可以在单次中向模型提供多样化信息。

从工具返回的所有数据都被处理并作为上下文发送给模型进行下一次生成，使其能够推理或总结提供的信息。

### 工作原理

要返回富内容，您的工具响应必须遵守 MCP 规范中关于