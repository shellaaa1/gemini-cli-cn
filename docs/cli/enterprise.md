# 企业版 Gemini CLI

本文档概述了在企业环境中部署和管理 Gemini CLI 的配置模式和最佳实践。通过利用系统级设置，管理员可以强制执行安全策略、管理工具访问并确保所有用户获得一致的体验。

<!-- prettier-ignore -->
> [!WARNING]
> 本文档描述的模式旨在帮助管理员创建更受控和更安全的
> Gemini CLI 使用环境。但是，它们不应被视为万无一失的安全边界。
> 本地机器上具有足够权限的坚定用户可能仍能绕过这些配置。
> 这些措施旨在防止意外滥用并在受管环境中执行企业政策，
> 而不是防御具有本地管理员权限的恶意行为者。

## 集中配置：系统设置文件

企业管理最强大的工具是系统级设置文件。这些文件允许您定义基线配置（`system-defaults.json`）和适用于机器上所有用户的覆盖集（`settings.json`）。有关配置选项的完整概述，请参阅[配置文档](../reference/configuration.md)。

设置从四个文件合并。单值设置（如 `theme`）的优先级顺序为：

1. System Defaults (`system-defaults.json`)
2. User Settings (`~/.gemini/settings.json`)
3. Workspace Settings (`<project>/.gemini/settings.json`)
4. System Overrides (`settings.json`)

这意味着系统覆盖文件拥有最终决定权。对于数组（`includeDirectories`）或对象（`mcpServers`）类型的设置，值会被合并。

**合并和优先级示例：**

以下是不同级别的设置如何组合。

- **System defaults `system-defaults.json`：**

  ```json
  {
    "ui": {
      "theme": "default-corporate-theme"
    },
    "context": {
      "includeDirectories": ["/etc/gemini-cli/common-context"]
    }
  }
  ```

- **User `settings.json` (`~/.gemini/settings.json`)：**

  ```json
  {
    "ui": {
      "theme": "user-preferred-dark-theme"
    },
    "mcpServers": {
      "corp-server": {
        "command": "/usr/local/bin/corp-server-dev"
      },
      "user-tool": {
        "command": "npm start --prefix ~/tools/my-tool"
      }
    },
    "context": {
      "includeDirectories": ["~/gemini-context"]
    }
  }
  ```

- **Workspace `settings.json` (`<project>/.gemini/settings.json`)：**

  ```json
  {
    "ui": {
      "theme": "project-specific-light-theme"
    },
    "mcpServers": {
      "project-tool": {
        "command": "npm start"
      }
    },
    "context": {
      "includeDirectories": ["./project-context"]
    }
  }
  ```

- **System overrides `settings.json`：**
  ```json
  {
    "ui": {
      "theme": "system-enforced-theme"
    },
    "mcpServers": {
      "corp-server": {
        "command": "/usr/local/bin/corp-server-prod"
      }
    },
    "context": {
      "includeDirectories": ["/etc/gemini-cli/global-context"]
    }
  }
  ```

这导致以下合并配置：

- **最终合并配置：**
  ```json
  {
    "ui": {
      "theme": "system-enforced-theme"
    },
    "mcpServers": {
      "corp-server": {
        "command": "/usr/local/bin/corp-server-prod"
      },
      "user-tool": {
        "command": "npm start --prefix ~/tools/my-tool"
      },
      "project-tool": {
        "command": "npm start"
      }
    },
    "context": {
      "includeDirectories": [
        "/etc/gemini-cli/common-context",
        "~/gemini-context",
        "./project-context",
        "/etc/gemini-cli/global-context"
      ]
    }
  }
  ```

**原因：**

- **`theme`**：使用系统覆盖中的值（`system-enforced-theme`），因为它具有最高优先级。
- **`mcpServers`**：对象被合并。系统覆盖中的 `corp-server` 定义优先于用户的定义。独特的 `user-tool` 和 `project-tool` 被包含在内。
- **`includeDirectories`**：数组按 System Defaults、User、Workspace 和 System Overrides 的顺序连接。

- **位置**：
  - **Linux**：`/etc/gemini-cli/settings.json`
  - **Windows**：`C:\ProgramData\gemini-cli\settings.json`
  - **macOS**：`/Library/Application Support/GeminiCli/settings.json`
  - 可以使用 `GEMINI_CLI_SYSTEM_SETTINGS_PATH` 环境变量覆盖路径。
- **控制**：此文件应由系统管理员管理，并使用适当的文件权限保护以防止用户未经授权修改。

通过使用系统设置文件，您可以强制执行下面描述的安全和配置模式。

### 使用包装脚本强制执行系统设置

虽然 `GEMINI_CLI_SYSTEM_SETTINGS_PATH` 环境变量提供了灵活性，但用户可能会覆盖它指向不同的设置文件，从而绕过集中管理的配置。为了缓解这个问题，企业可以部署一个包装脚本或别名，确保环境变量始终设置为企业控制的路径。

这种方法确保无论用户如何调用 `gemini` 命令，企业设置始终以最高优先级加载。

**示例包装脚本：**

管理员可以创建一个名为 `gemini` 的脚本，并将其放在用户 `PATH` 中比实际 Gemini CLI 二进制文件更早的目录中（例如 `/usr/local/bin/gemini`）。

```bash
#!/bin/bash

# 强制企业系统设置文件的路径。
# 这确保公司配置始终被应用。
export GEMINI_CLI_SYSTEM_SETTINGS_PATH="/etc/gemini-cli/settings.json"

# 查找原始 gemini 可执行文件。
# 这是一个简单示例；根据安装方法
# 可能需要更健壮的解决方案。
REAL_GEMINI_PATH=$(type -aP gemini | grep -v "^$(type -P gemini)$" | head -n 1)

if [ -z "$REAL_GEMINI_PATH" ]; then
  echo "Error: The original 'gemini' executable was not found." >&2
  exit 1
fi

# 将所有参数传递给真正的 Gemini CLI 可执行文件。
exec "$REAL_GEMINI_PATH" "$@"
```

通过部署此脚本，`GEMINI_CLI_SYSTEM_SETTINGS_PATH` 在脚本环境中设置，`exec` 命令用实际 Gemini CLI 进程替换脚本进程，后者继承环境变量。这使用户显著更难绕过强制设置。

**PowerShell 配置文件（Windows 替代方案）：**

在 Windows 上，管理员可以通过将环境变量添加到系统级或用户特定的 PowerShell 配置文件来实现类似结果：

```powershell
Add-Content -Path $PROFILE -Value '$env:GEMINI_CLI_SYSTEM_SETTINGS_PATH="C:\ProgramData\gemini-cli\settings.json"'
```

## 共享环境中的用户隔离

在共享计算环境中（如 ML 实验运行器或共享构建服务器），您可以通过覆盖用户主目录来隔离 Gemini CLI 状态。

默认情况下，Gemini CLI 在 `~/.gemini` 中存储配置和历史记录。您可以使用 `GEMINI_CLI_HOME` 环境变量指向特定用户或作业的唯一目录。CLI 将在指定路径内创建 `.gemini` 文件夹。

**macOS/Linux**

```bash
# 为特定作业隔离状态
export GEMINI_CLI_HOME="/tmp/gemini-job-123"
gemini
```

**Windows (PowerShell)**

```powershell
# 为特定作业隔离状态
$env:GEMINI_CLI_HOME="C:\temp\gemini-job-123"
gemini
```

## 限制工具访问

通过控制 Gemini 模型可以使用哪些工具，您可以显著增强安全性。这通过 `tools.core` 设置和[策略引擎](../reference/policy-engine.md)实现。有关可用工具列表，请参阅[工具参考](../reference/tools.md)。

### 使用 `coreTools` 进行白名单

最安全的方法是将允许用户执行的工具和命令显式添加到白名单。这可以防止使用任何不在批准列表上的工具。

**示例：** 只允许安全的只读文件操作和列出文件。

```json
{
  "tools": {
    "core": ["ReadFileTool", "GlobTool", "ShellTool(ls)"]
  }
}
```

### 使用 `excludeTools` 进行黑名单（已弃用）

> **已弃用：** 使用[策略引擎](../reference/policy-engine.md)进行更健壮的控制。

或者，您可以将环境中被认为危险的特定工具添加到黑名单。

**示例：** 防止使用 shell 工具删除文件。

```json
{
  "tools": {
    "exclude": ["ShellTool(rm -rf)"]
  }
}
```

<!-- prettier-ignore -->
> [!WARNING]
> 使用 `excludeTools` 黑名单不如使用 `coreTools` 白名单安全，
> 因为它依赖于阻止已知不良命令，聪明的用户可能会找到绕过简单
> 字符串阻止的方法。**白名单是推荐的方法。**

### 禁用 YOLO 模式

为确保用户无法绕过工具执行的确认提示，您可以在策略级别禁用 YOLO 模式。这增加了关键的安全层，因为它防止模型在未经用户明确批准的情况下执行工具。

**示例：** 强制所有工具执行需要用户确认。

```json
{
  "security": {
    "disableYoloMode": true
  }
}
```

此设置在企业环境中强烈推荐，以防止意外的工具执行。

## 管理自定义工具（MCP 服务器）

如果您的组织通过 [Model-Context Protocol (MCP) 服务器](../tools/mcp-server.md)使用自定义工具，了解服务器配置如何管理以有效应用安全策略至关重要。

### MCP 服务器配置如何合并

Gemini CLI 从三个级别加载 `settings.json` 文件：系统、工作区和用户。对于 `mcpServers` 对象，这些配置被**合并**：

1. **合并：** 所有三个级别的服务器列表组合成一个列表。
2. **优先级：** 如果在多个级别定义了**同名**服务器（例如名为 `corp-api` 的服务器同时存在于系统和用户设置中），则使用最高优先级级别的定义。优先级顺序为：**System > Workspace > User**。

这意味着用户**无法**覆盖已在系统级设置中定义的服务器定义。但是，他们**可以**添加具有唯一名称的新服务器。

### 强制执行工具目录

MCP 工具生态系统的安全性取决于定义规范服务器并将其名称添加到白名单的组合。

### 限制 MCP 服务器内的工具

为了更高的安全性，特别是在处理第三方 MCP 服务器时，您可以限制从服务器向模型公开哪些特定工具。这通过服务器定义内的 `includeTools` 和 `excludeTools` 属性完成。这允许您使用服务器中的工具子集而不允许潜在危险的工具。

按照最小权限原则，强烈建议使用 `includeTools` 创建仅包含必要工具的白名单。

**示例：** 只允许第三方 MCP 服务器的 `code-search` 和 `get-ticket-details` 工具，即使服务器提供其他工具如 `delete-ticket`。

```json
{
  "mcp": {
    "allowed": ["third-party-analyzer"]
  },
  "mcpServers": {
    "third-party-analyzer": {
      "command": "/usr/local/bin/start-3p-analyzer.sh",
      "includeTools": ["code-search", "get-ticket-details"]
    }
  }
}
```

#### 更安全的模式：在系统设置中定义并添加到白名单

要创建安全的、集中管理的工具目录，系统管理员**必须**在系统级 `settings.json` 文件中同时执行以下两项操作：

1. 在 `mcpServers` 对象中为每个批准的服务器**定义完整配置**。这确保即使用户定义同名服务器，安全的系统级定义也将优先。
2. 使用 `mcp.allowed` 设置将这些服务器的**名称添加**到白名单。这是关键的安全步骤，防止用户运行不在此列表中的任何服务器。如果省略此设置，CLI 将合并并允许用户定义的任何服务器。

**示例系统 `settings.json`：**

1. 将所有批准服务器的_名称_添加到白名单。这将阻止用户添加自己的服务器。

2. 为白名单上的每个服务器提供规范_定义_。

```json
{
  "mcp": {
    "allowed": ["corp-data-api", "source-code-analyzer"]
  },
  "mcpServers": {
    "corp-data-api": {
      "command": "/usr/local/bin/start-corp-api.sh",
      "timeout": 5000
    },
    "source-code-analyzer": {
      "command": "/usr/local/bin/start-analyzer.sh"
    }
  }
}
```

此模式更安全，因为它同时使用定义和白名单。用户定义的任何服务器要么被系统定义覆盖（如果同名），要么因其名称不在 `mcp.allowed` 列表中而被阻止。

### 较不安全的模式：省略白名单

如果管理员定义了 `mcpServers` 对象但未能指定 `mcp.allowed` 白名单，用户可能会添加自己的服务器。

**示例系统 `settings.json`：**

此配置定义服务器但不强制执行白名单。管理员没有包含 "mcp.allowed" 设置。

```json
{
  "mcpServers": {
    "corp-data-api": {
      "command": "/usr/local/bin/start-corp-api.sh"
    }
  }
}
```

在这种情况下，用户可以在本地 `settings.json` 中添加自己的服务器。因为没有 `mcp.allowed` 列表来过滤合并结果，用户的服务器将被添加到可用工具列表中并被允许运行。

## 强制执行沙箱以提高安全性

为减轻潜在有害操作的风险，您可以强制所有工具执行使用沙箱。沙箱在容器化环境中隔离工具执行。

**示例：** 强制所有工具执行在 Docker 沙箱内进行。

```json
{
  "tools": {
    "sandbox": "docker"
  }
}
```

您还可以通过构建自定义 `sandbox.Dockerfile` 来指定自定义的、加固的 Docker 镜像，如[沙箱文档](./sandbox.md)中所述。

## 通过代理控制网络访问

在具有严格网络策略的企业环境中，您可以将 Gemini CLI 配置为通过企业代理路由所有出站流量。这可以通过环境变量设置，也可以通过 `mcpServers` 配置为自定义工具强制执行。

**示例（用于 MCP 服务器）：**

```json
{
  "mcpServers": {
    "proxied-server": {
      "command": "node",
      "args": ["mcp_server.js"],
      "env": {
        "HTTP_PROXY": "http://proxy.example.com:8080",
        "HTTPS_PROXY": "http://proxy.example.com:8080"
      }
    }
  }
}
```

## 遥测和审计

出于审计和监控目的，您可以将 Gemini CLI 配置为将遥测数据发送到中央位置。这允许您跟踪工具使用和其他事件。有关更多信息，请参阅[遥测文档](./telemetry.md)。

**示例：** 启用遥测并将其发送到本地 OTLP 收集器。如果未指定 `otlpEndpoint`，默认为 `http://localhost:4317`。

```json
{
  "telemetry": {
    "enabled": true,
    "target": "gcp",
    "logPrompts": false
  }
}
```

<!-- prettier-ignore -->
> [!NOTE]
> 确保在企业环境中将 `logPrompts` 设为 `false`，
> 以避免收集用户提示中潜在敏感的信息。

## 身份验证

您可以通过在系统级 `settings.json` 文件中设置 `enforcedAuthType` 为所有用户强制执行特定的身份验证方法。这防止用户选择不同的身份验证方法。有关更多详细信息，请参阅[身份验证文档](../get-started/authentication.md)。

**示例：** 强制所有用户使用 Google 登录。

```json
{
  "enforcedAuthType": "oauth-personal"
}
```

如果用户配置了不同的身份验证方法，他们将被提示切换到强制方法。在非交互模式下，如果配置的身份验证方法与强制方法不匹配，CLI 将以错误退出。

### 将登录限制为企业域

对于使用 Google Workspace 的企业，您可以强制用户只使用其企业 Google 账号进行身份验证。这是在代理服务器上配置的网络级控制，而不是在 Gemini CLI 本身。它通过拦截对 Google 的身份验证请求并添加特殊 HTTP 标头来工作。

此策略防止用户使用个人 Gmail 账号或其他非企业 Google 账号登录。

有关详细说明，请参阅 Google Workspace 管理帮助中心关于[阻止访问消费者账号](https://support.google.com/a/answer/1668854?hl=en#zippy=%2Cstep-choose-a-web-proxy-server%2Cstep-configure-the-network-to-block-certain-accounts)的文章。

一般步骤如下：

1. **拦截请求**：配置您的 Web 代理以拦截对 `google.com` 的所有请求。
2. **添加 HTTP 标头**：对于每个拦截的请求，添加 `X-GoogApps-Allowed-Domains` HTTP 标头。
3. **指定域**：标头的值应为批准的 Google Workspace 域名的逗号分隔列表。

**示例标头：**

```
X-GoogApps-Allowed-Domains: my-corporate-domain.com, secondary-domain.com
```

当此标头存在时，Google 的身份验证服务只允许属于指定域的账号登录。

## 综合应用：示例系统 `settings.json`

以下是结合上述几种模式的系统 `settings.json` 文件示例，为 Gemini CLI 创建安全、受控的环境。

```json
{
  "tools": {
    "sandbox": "docker",
    "core": [
      "ReadFileTool",
      "GlobTool",
      "ShellTool(ls)",
      "ShellTool(cat)",
      "ShellTool(grep)"
    ]
  },
  "mcp": {
    "allowed": ["corp-tools"]
  },
  "mcpServers": {
    "corp-tools": {
      "command": "/opt/gemini-tools/start.sh",
      "timeout": 5000
    }
  },
  "telemetry": {
    "enabled": true,
    "target": "gcp",
    "otlpEndpoint": "https://telemetry-prod.example.com:4317",
    "logPrompts": false
  },
  "advanced": {
    "bugCommand": {
      "urlTemplate": "https://servicedesk.example.com/new-ticket?title={title}&details={info}"
    }
  },
  "privacy": {
    "usageStatisticsEnabled": false
  }
}
```

此配置：

- 强制所有工具执行进入 Docker 沙箱。
- 严格使用白名单列出一小组安全的 shell 命令和文件工具。
- 定义并允许单一企业 MCP 服务器用于自定义工具。
- 启用遥测进行审计，但不记录提示内容。
- 将 `/bug` 命令重定向到内部工单系统。
- 禁用一般使用统计收集。