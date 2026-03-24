# 远程子 Agent（实验性）

Gemini CLI 支持使用 Agent-to-Agent（A2A）协议连接到远程子 agent。这允许 Gemini CLI 与其他 agent 交互，通过将任务委托给远程服务来扩展其能力。

Gemini CLI 可以连接到任何兼容的 A2A agent。您可以在以下仓库中找到 A2A agent 的示例：

- [ADK Samples (Python)](https://github.com/google/adk-samples/tree/main/python)
- [ADK Python Contributing Samples](https://github.com/google/adk-python/tree/main/contributing/samples)

<!-- prettier-ignore -->
> [!NOTE]
> 远程子 Agent 目前是实验性功能。

## 配置

要使用远程子 agent，您必须在 `settings.json` 中显式启用它们：

```json
{
  "experimental": {
    "enableAgents": true
  }
}
```

## 代理支持

如果配置了 HTTP/HTTPS 代理，Gemini CLI 通过其路由到远程 agent 的流量。它使用 `settings.json` 文件中的 `general.proxy` 设置或标准环境变量（`HTTP_PROXY`、`HTTPS_PROXY`）。

```json
{
  "general": {
    "proxy": "http://my-proxy:8080"
  }
}
```

## 定义远程子 Agent

远程子 agent 定义为带有 YAML frontmatter 的 Markdown 文件（`.md`）。您可以将它们放在：

1. **项目级：** `.gemini/agents/*.md`（与团队共享）
2. **用户级：** `~/.gemini/agents/*.md`（个人 agent）

### 配置架构

| 字段            | 类型   | 必需  | 描述                                                                 |
| :-------------- | :----- | :---- | :------------------------------------------------------------------- |
| `kind`          | string | 是    | 必须是 `remote`。                                                     |
| `name`          | string | 是    | agent 的唯一名称。必须是有效的 slug（仅小写字母、数字、连字符和下划线）。|
| `agent_card_url`| string | 是    | agent 的 A2A 卡端点的 URL。                                           |
| `auth`          | object | 否    | 身份验证配置。参见 [身份验证](#authentication)。                      |

### 单子 agent 示例

```markdown
---
kind: remote
name: my-remote-agent
agent_card_url: https://example.com/agent-card
---
```

### 多子 agent 示例

加载器显式支持在单个 Markdown 文件中定义多个远程子 agent。

```markdown
---
- kind: remote
  name: remote-1
  agent_card_url: https://example.com/1
- kind: remote
  name: remote-2
  agent_card_url: https://example.com/2
---
```

<!-- prettier-ignore -->
> [!NOTE] 单个文件中不支持混合本地和远程 agent，或多个本地 agent；列表格式目前仅限远程。

## 身份验证

许多远程 agent 需要身份验证。Gemini CLI 支持与 [A2A 安全规范](https://a2a-protocol.org/latest/specification/#451-securityscheme) 一致的几种身份验证方法。在 agent 的 frontmatter 中添加 `auth` 块来配置凭据。

### 支持的身份验证类型

Gemini CLI 支持以下身份验证类型：

| 类型                 | 描述                                                                                   |
| :------------------- | :------------------------------------------------------------------------------------- |
| `apiKey`             | 将静态 API 密钥作为 HTTP 头发送。                                                       |
| `http`               | HTTP 身份验证（Bearer token、Basic 凭据或任何 IANA 注册的方案）。                        |
| `google-credentials` | Google Application Default Credentials (ADC)。自动选择访问或身份令牌。                  |
| `oauth2`             | 带 PKCE 的 OAuth 2.0 授权码流程。打开浏览器进行交互式登录。                              |

### 动态值

对于 `apiKey` 和 `http` 身份验证类型，秘密值（`key`、`token`、`username`、`password`、`value`）支持动态解析：

| 格式        | 描述                                         | 示例                       |
| :---------- | :------------------------------------------- | :------------------------- |
| `$ENV_VAR`  | 从环境变量读取。                              | `$MY_API_KEY`              |
| `!command`  | 执行 shell 命令并使用修剪后的输出。           | `!gcloud auth print-token` |
| literal     | 按原样使用字符串。                            | `sk-abc123`                |
| `$$` / `!!` | 转义前缀。`$$FOO` 变成字面 `$FOO`。          | `$$NOT_AN_ENV_VAR`         |

> **安全提示：** 首选 `$ENV_VAR` 或 `!command` 而不是在 agent 文件中嵌入秘密，特别是对于检入版本控制的项目级 agent。

### API 密钥（`apiKey`）

在每个请求中作为 HTTP 头发送 API 密钥。

| 字段   | 类型   | 必需  | 描述                                           |
| :----- | :----- | :---- | :--------------------------------------------- |
| `type` | string | 是    | 必须是 `apiKey`。                               |
| `key`  | string | 是    | API 密钥值。支持动态值。                         |
| `name` | string | 否    | 发送密钥的头名称。默认：`X-API-Key`。           |

```yaml
---
kind: remote
name: my-agent
agent_card_url: https://example.com/agent-card
auth:
  type: apiKey
  key: $MY_API_KEY
---
```

### HTTP 身份验证（`http`）

支持 Bearer token、Basic auth 和任意 IANA 注册的 HTTP 身份验证方案。

#### Bearer Token

使用以下字段配置 Bearer token：

| 字段     | 类型   | 必需  | 描述                         |
| :------- | :----- | :---- | :--------------------------- |
| `type`   | string | 是    | 必须是 `http`。               |
| `scheme` | string | 是    | 必须是 `Bearer`。             |
| `token`  | string | 是    | Bearer token。支持动态值。    |

```yaml
auth:
  type: http
  scheme: Bearer
  token: $MY_BEARER_TOKEN
```

#### Basic 身份验证

使用以下字段配置 Basic 身份验证：

| 字段       | 类型   | 必需  | 描述                       |
| :--------- | :----- | :---- | :------------------------- |
| `type`     | string | 是    | 必须是 `http`。             |
| `scheme`   | string | 是    | 必须是 `Basic`。            |
| `username` | string | 是    | 用户名。支持动态值。        |
| `password` | string | 是    | 密码。支持动态值。          |

```yaml
auth:
  type: http
  scheme: Basic
  username: $MY_USERNAME
  password: $MY_PASSWORD
```

#### 原始方案

对于任何其他 IANA 注册方案（例如 Digest、HOBA），提供原始授权值。

| 字段     | 类型   | 必需  | 描述                                                                 |
| :------- | :----- | :---- | :------------------------------------------------------------------- |
| `type`   | string | 是    | 必须是 `http`。                                                       |
| `scheme` | string | 是    | 方案名称（例如 `Digest`）。                                           |
| `value`  | string | 是    | 作为 `Authorization: <scheme> <value>` 发送的原始值。支持动态值。     |

```yaml
auth:
  type: http
  scheme: Digest
  value: $MY_DIGEST_VALUE
```

### Google Application Default Credentials（`google-credentials`）

使用 [Google Application Default Credentials (ADC)](https://cloud.google.com/docs/authentication/application-default-credentials) 与 Google Cloud 服务和 Cloud Run 端点进行身份验证。这是在 Google Cloud 基础设施上托管的 agent 的推荐身份验证方法。

| 字段     | 类型     | 必需  | 描述                                                                      |
| :------- | :------- | :---- | :------------------------------------------------------------------------ |
| `type`   | string   | 是    | 必须是 `google-credentials`。                                              |
| `scopes` | string[] | 否    | OAuth 范围。默认为 `https://www.googleapis.com/auth/cloud-platform`。     |

```yaml
---
kind: remote
name: my-gcp-agent
agent_card_url: https://my-agent-xyz.run.app/.well-known/agent.json
auth:
  type: google-credentials
---
```

#### 令牌选择如何工作

提供者根据 agent 的主机自动选择正确的令牌类型：

| 主机模式          | 令牌类型         | 用例                                        |
| :---------------- | :--------------- | :------------------------------------------ |
| `*.googleapis.com`| **Access token** | Google API（Agent Engine、Vertex AI 等）    |
| `*.run.app`       | **Identity token**| Cloud Run 服务                              |

- **Access token** 授权对 Google 服务的 API 调用。它们有作用域（默认：`cloud-platform`）并通过 `GoogleAuth.getClient()` 获取。
- **Identity token** 向验证令牌受众的服务证明调用者身份。受众设置为目标主机。这些通过 `GoogleAuth.getIdTokenClient()` 获取。

两种令牌类型都被缓存并在过期前自动刷新。

#### 设置

`google-credentials` 依赖 ADC，这意味着您的环境必须配置凭据。常见设置：

- **本地开发：** 运行 `gcloud auth application-default login` 以使用您的 Google 帐户进行身份验证。
- **CI/Cloud 环境：** 使用服务帐户。将 `GOOGLE_APPLICATION_CREDENTIALS` 环境变量设置为服务帐户密钥文件的路径，或在 GKE/Cloud Run 上使用工作负载身份。

#### 允许的主机

出于安全考虑，`google-credentials` 只向已知的 Google 拥有的主机发送令牌：

- `*.googleapis.com`
- `*.run.app`

对任何其他主机的请求将被拒绝并显示错误。如果您的 agent 托管在不同域上，请使用其他身份验证类型之一（`apiKey`、`http` 或 `oauth2`）。

#### 示例

以下示例演示如何配置 Google Application Default Credentials。

**Cloud Run agent：**

```yaml
---
kind: remote
name: cloud-run-agent
agent_card_url: https://my-agent-xyz.run.app/.well-known/agent.json
auth:
  type: google-credentials
---
```

**带自定义范围的 Google API：**

```yaml
---
kind: remote
name: vertex-agent
agent_card_url: https://us-central1-aiplatform.googleapis.com/.well-known/agent.json
auth:
  type: google-credentials
  scopes:
    - https://www.googleapis.com/auth/cloud-platform
    - https://www.googleapis.com/auth/compute
---
```

### OAuth 2.0（`oauth2`）

执行带 PKCE 的交互式 OAuth 2.0 授权码流程。首次使用时，Gemini CLI 打开您的浏览器进行登录，并持久化结果令牌以用于后续请求。

| 字段                | 类型     | 必需   | 描述                                                                                                      |
| :------------------ | :------- | :----- | :-------------------------------------------------------------------------------------------------------- |
| `type`              | string   | 是     | 必须是 `oauth2`。                                                                                          |
| `client_id`         | string   | 是\*   | OAuth 客户端 ID。交互式身份验证必需。                                                                       |
| `client_secret`     | string   | 否\*   | OAuth 客户端密钥。大多数授权服务器需要（机密客户端）。对于不需要密钥的公共客户端可以省略。                  |
| `scopes`            | string[] | 否     | 请求的范围。也可以从 agent 卡中发现。                                                                       |
| `authorization_url` | string   | 否     | 授权端点。如果省略则从 agent 卡中发现。                                                                     |
| `token_url`         | string   | 否     | 令牌端点。如果省略则从 agent 卡中发现。                                                                     |

```yaml
---
kind: remote
name: oauth-agent
agent_card_url: https://example.com/.well-known/agent.json
auth:
  type: oauth2
  client_id: my-client-id.apps.example.com
---
```

如果 agent 卡声明带有 `authorizationCode` 流程的 `oauth2` 安全方案，则 `authorization_url`、`token_url` 和 `scopes` 会自动发现。您只需要提供 `client_id`（以及 `client_secret`，如果需要）。

令牌被持久化到磁盘并在过期时自动刷新。

### 身份验证验证

当 Gemini CLI 加载远程 agent 时，它会根据 agent 卡声明的 `securitySchemes` 验证您的身份验证配置。如果 agent 需要您尚未配置的身份验证，您将看到描述需要什么的错误。

`google-credentials` 被视为与 `http` Bearer 安全方案兼容，因为它产生 Bearer token。

### 身份验证重试行为

所有身份验证提供者在 `401` 和 `403` 响应时自动重试，方法是重新获取凭据（最多 2 次重试）。这处理过期令牌或轮换凭据等情况。对于带 `!command` 值的 `apiKey`，命令在重试时重新执行以获取新密钥。

### Agent 卡获取和身份验证

连接到远程 agent 时，Gemini CLI 首先**不使用**身份验证获取 agent 卡。如果卡端点返回 `401` 或 `403`，它会**使用**配置的身份验证头重试获取。这让 agent 可以公开访问卡同时保护其任务端点，或者将两者都放在身份验证后面。

## 管理子 Agent

用户可以在 Gemini CLI 中使用以下命令管理子 agent：

- `/agents list`：显示所有可用的本地和远程子 agent。
- `/agents reload`：重新加载 agent 注册表。添加或修改 agent 定义文件后使用此命令。
- `/agents enable <agent_name>`：启用特定子 agent。
- `/agents disable <agent_name>`：禁用特定子 agent。

<!-- prettier-ignore -->
> [!TIP]
> 您可以在 Gemini CLI 中使用 `@cli_help` agent 获取配置子 agent 的帮助。