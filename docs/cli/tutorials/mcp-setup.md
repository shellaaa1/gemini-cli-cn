# 设置 MCP 服务器

将 Gemini CLI 连接到您的外部数据库和服务。在本指南中，您将学习如何通过安装 GitHub MCP 服务器并使用它来管理您的仓库来扩展 Gemini CLI 的功能。

## 前提条件

- 已安装 Gemini CLI。
- **Docker：** 此特定示例需要（许多 MCP 服务器作为 Docker 容器运行）。
- **GitHub token：** 具有 repo 权限的个人访问令牌（PAT）。

## 如何准备您的凭据

大多数 MCP 服务器需要身份验证。对于 GitHub，您需要 PAT。

1. 创建[细粒度 PAT](https://github.com/settings/tokens?type=beta)。
2. 授予它对 **Metadata** 和 **Contents** 的 **Read** 访问权限，以及对 **Issues** 和 **Pull Requests** 的 **Read/Write** 访问权限。
3. 将其存储在您的环境中：

**macOS/Linux**

```bash
export GITHUB_PERSONAL_ACCESS_TOKEN="github_pat_..."
```

**Windows (PowerShell)**

```powershell
$env:GITHUB_PERSONAL_ACCESS_TOKEN="github_pat_..."
```

## 如何配置 Gemini CLI

您通过编辑 `settings.json` 告诉 Gemini 新服务器。

1. 打开 `~/.gemini/settings.json`（或项目特定的 `.gemini/settings.json`）。
2. 添加 `mcpServers` 块。这告诉 Gemini："运行这个 docker 容器并与之通信。"

```json
{
  "mcpServers": {
    "github": {
      "command": "docker",
      "args": [
        "run",
        "-i",
        "--rm",
        "-e",
        "GITHUB_PERSONAL_ACCESS_TOKEN",
        "ghcr.io/github/github-mcp-server:latest"
      ],
      "env": {
        "GITHUB_PERSONAL_ACCESS_TOKEN": "${GITHUB_PERSONAL_ACCESS_TOKEN}"
      }
    }
  }
}
```

<!-- prettier-ignore -->
> [!NOTE]
> `command` 是 `docker`，其余是传递给它的参数。我们将本地环境变量映射到容器中，
> 这样您的密钥不会硬编码在配置文件中。

## 如何验证连接

重启 Gemini CLI。它会自动尝试启动定义的服务器。

**命令：** `/mcp list`

您应该看到：`✓ github: docker ... - Connected`

如果您看到 `Disconnected` 或错误，请检查 Docker 是否正在运行以及您的 API token 是否有效。

## 如何使用新工具

现在服务器正在运行，agent 有了新功能（"工具"）。您不需要学习特殊命令；只需用自然语言询问。

### 场景：列出 pull request

**提示：** `List the open PRs in the google/gemini-cli repository.`

Agent 将：

1. 识别请求匹配 GitHub 工具。
2. 调用 `mcp_github_list_pull_requests`。
3. 向您呈现数据。

### 场景：创建 issue

**提示：**
`Create an issue in my repo titled "Bug: Login fails" with the description "See logs".`

## 故障排除

- **服务器无法启动？** 尝试在终端中手动运行 docker 命令，看看它是否打印错误（例如"image not found"）。
- **找不到工具？** 运行 `/mcp reload` 强制 CLI 重新查询服务器的能力。

## 下一步

- 探索 [MCP 服务器参考](../../tools/mcp-server.md)了解远程服务器的 SSE 和 HTTP 传输。
- 浏览[官方 MCP 服务器列表](https://github.com/modelcontextprotocol/servers)找到 Slack、Postgres、Google Drive 等连接器。