# 扩展参考

本指南涵盖 `gemini extensions` 命令和 `gemini-extension.json` 配置文件的结构。

## 管理扩展

使用 `gemini extensions` 命令组从终端管理扩展。

注意，像 `gemini extensions install` 这样的命令在 CLI 的交互模式中不受支持。但是，您可以使用 `/extensions list` 命令查看已安装的扩展。所有管理操作，包括斜杠命令的更新，只有在重启 CLI 会话后才生效。

### 安装扩展

通过提供 GitHub 仓库 URL 或本地文件路径安装扩展。

Gemini CLI 在安装期间创建扩展的副本。您必须运行 `gemini extensions update` 从源拉取更改。要从 GitHub 安装，您的机器上必须有 `git`。

```bash
gemini extensions install <source> [--ref <ref>] [--auto-update] [--pre-release] [--consent] [--skip-settings]
```

- `<source>`：扩展的 GitHub URL 或本地路径。
- `--ref`：要安装的 git 引用（分支、标签或提交）。
- `--auto-update`：为此扩展启用自动更新。
- `--pre-release`：启用预发布版本的安装。
- `--consent`：确认安全风险并跳过确认提示。
- `--skip-settings`：跳过安装过程中的配置。

### 卸载扩展

要卸载一个或多个扩展，使用 `uninstall` 命令：

```bash
gemini extensions uninstall <name...>
```

### 禁用扩展

扩展默认全局启用。您可以完全禁用扩展或为特定工作区禁用。

```bash
gemini extensions disable <name> [--scope <scope>]
```

- `<name>`：要禁用的扩展名称。
- `--scope`：禁用扩展的范围（`user` 或 `workspace`）。

### 启用扩展

使用 `enable` 命令重新启用已禁用的扩展：

```bash
gemini extensions enable <name> [--scope <scope>]
```

- `<name>`：要启用的扩展名称。
- `--scope`：启用扩展的范围（`user` 或 `workspace`）。

### 更新扩展

将扩展更新到其 `gemini-extension.json` 文件中指定的版本。

```bash
gemini extensions update <name>
```

要一次更新所有已安装的扩展：

```bash
gemini extensions update --all
```

### 从模板创建扩展

使用内置模板创建新的扩展目录。

```bash
gemini extensions new <path> [template]
```

- `<path>`：要创建的目录。
- `[template]`：要使用的模板（例如 `mcp-server`、`context`、`custom-commands`）。

### 链接本地扩展

在您的开发目录和 Gemini CLI 扩展目录之间创建符号链接。这让您可以立即测试更改而无需重新安装。

```bash
gemini extensions link <path>
```

## 扩展格式

Gemini CLI 从 `<home>/.gemini/extensions` 加载扩展。每个扩展必须在其根目录中有 `gemini-extension.json` 文件。

### `gemini-extension.json`

清单文件定义扩展的行为和配置。

```json
{
  "name": "my-extension",
  "version": "1.0.0",
  "description": "My awesome extension",
  "mcpServers": {
    "my-server": {
      "command": "node",
      "args": ["${extensionPath}/my-server.js"],
      "cwd": "${extensionPath}"
    }
  },
  "contextFileName": "GEMINI.md",
  "excludeTools": ["run_shell_command"],
  "migratedTo": "https://github.com/new-owner/new-extension-repo",
  "plan": {
    "directory": ".gemini/plans"
  }
}
```

- `name`：扩展名称。用于唯一标识扩展以及在扩展命令与用户或项目命令同名时进行冲突解决。名称应为小写字母或数字，使用破折号而不是下划线或空格。这是用户在 CLI 中引用您扩展的方式。注意我们期望此名称与扩展目录名称匹配。
- `version`：扩展版本。
- `description`：扩展的简短描述。这将显示在 [geminicli.com/extensions](https://geminicli.com/extensions)。
- `migratedTo`：扩展的新仓库源 URL。如果设置了此项，CLI 将自动检查此新源的更新，如果发现更新则将扩展的安装迁移到新源。
- `mcpServers`：MCP 服务器到设置的映射。键是服务器名称，值是服务器配置。这些服务器将在启动时加载，就像在 [`settings.json` 文件](../reference/configuration.md)中定义的 MCP 服务器一样。如果扩展和 `settings.json` 文件都定义了同名的 MCP 服务器，`settings.json` 文件中定义的服务器优先。
  - 注意支持所有 MCP 服务器配置选项，除了 `trust`。
  - 为了可移植性，您应该使用 `${extensionPath}` 引用扩展目录内的文件。
  - 使用 `command` 和 `args` 分离可执行文件及其参数，而不是将它们都放在 `command` 中。
- `contextFileName`：包含扩展上下文的文件名称。这将用于从扩展目录加载上下文。如果未使用此属性但扩展目录中存在 `GEMINI.md` 文件，则将加载该文件。
- `excludeTools`：要从模型排除的工具名称数组。您还可以为支持的工具指定命令特定的限制，如 `run_shell_command` 工具。例如，`"excludeTools": ["run_shell_command(rm -rf)"]` 将阻止 `rm -rf` 命令。注意这与 MCP 服务器 `excludeTools` 功能不同，后者可以在 MCP 服务器配置中列出。
- `plan`：规划功能配置。
  - `directory`：存储规划产物的目录。如果用户未在其设置中指定计划目录，则作为后备。如果扩展和用户都未指定，默认为 `~/.gemini/tmp/<project>/<session-id>/plans/`。

当 Gemini CLI 启动时，它加载所有扩展并合并其配置。如果有任何冲突，工作区配置优先。

### 扩展设置

扩展可以定义用户在安装期间提供的设置，如 API 密钥或 URL。这些值存储在扩展目录内的 `.env` 文件中。

要定义设置，在清单中添加 `settings` 数组：

```json
{
  "name": "my-api-extension",
  "version": "1.0.0",
  "settings": [
    {
      "name": "API Key",
      "description": "Your API key for the service.",
      "envVar": "MY_API_KEY",
      "sensitive": true
    }
  ]
}
```

- `name`：设置的显示名称。
- `description`：设置的清晰说明。
- `envVar`：存储值的环境变量名称。
- `sensitive`：如果为 `true`，值存储在系统钥匙串中并在 UI 中混淆。

要更新扩展的设置：

```bash
gemini extensions config <name> [setting] [--scope <scope>]
```

### 自定义命令

通过在 `commands/` 子目录中放置 TOML 文件来提供[自定义命令](../cli/custom-commands.md)。Gemini CLI 使用目录结构确定命令名称。

对于名为 `gcp` 的扩展：

- `commands/deploy.toml` 变为 `/deploy`
- `commands/gcs/sync.toml` 变为 `/gcs:sync`（使用冒号命名空间）

### 钩子

使用[钩子](../hooks/index.md)拦截和自定义 CLI 行为。在扩展目录内的 `hooks/hooks.json` 文件中定义钩子。注意钩子不在 `gemini-extension.json` 清单中定义。

### Agent 技能

打包 [agent 技能](../cli/skills.md)以提供专门的工作流。将技能定义放在 `skills/` 目录中。例如，`skills/security-audit/SKILL.md` 暴露 `security-audit` 技能。

### 子 Agent

<!-- prettier-ignore -->
> [!NOTE]
> 子 agent 是当前正在积极开发的预览功能。

提供用户可以委托任务的[子 agent](../core/subagents.md)。将 agent 定义文件（`.md`）添加到扩展根目录的 `agents/` 目录中。

### <a id="policy-engine"></a>策略引擎

扩展可以向 Gemini CLI [策略引擎](../reference/policy-engine.md)贡献策略规则和安全检查器。这些规则在 `.toml` 文件中定义，在扩展激活时生效。

要添加策略，在扩展根目录创建 `policies/` 目录并将 `.toml` 策略文件放在其中。Gemini CLI 自动从此目录加载所有 `.toml` 文件。

扩展贡献的规则在其自己的层级（第 2 层）运行，与工作区定义的策略并列。此层级比默认规则优先级高，但比用户或管理员策略优先级低。

<!-- prettier-ignore -->
> [!WARNING]
> 出于安全考虑，Gemini CLI 忽略扩展策略中的任何 `allow` 决策或 `yolo`
> 模式配置。这确保扩展无法自动批准工具调用或在未经您确认的情况下绕过安全措施。

**示例 `policies.toml`**

```toml
[[rule]]
mcpName = "my_server"
toolName = "dangerous_tool"
decision = "ask_user"
priority = 100

[[safety_checker]]
mcpName = "my_server"
toolName = "write_data"
priority = 200
[safety_checker.checker]
type = "in-process"
name = "allowed-path"
required_context = ["environment"]
```

### 主题

扩展可以提供自定义主题来个性化 CLI UI。主题在 `gemini-extension.json` 的 `themes` 数组中定义。

**示例**

```json
{
  "name": "my-green-extension",
  "version": "1.0.0",
  "themes": [
    {
      "name": "shades-of-green",
      "type": "custom",
      "background": {
        "primary": "#1a362a"
      },
      "text": {
        "primary": "#a6e3a1",
        "secondary": "#6e8e7a",
        "link": "#89e689"
      },
      "status": {
        "success": "#76c076",
        "warning": "#d9e689",
        "error": "#b34e4e"
      },
      "border": {
        "default": "#4a6c5a"
      },
      "ui": {
        "comment": "#6e8e7a"
      }
    }
  ]
}
```

扩展提供的自定义主题可以使用 `/theme` 命令或在 `settings.json` 文件中设置 `ui.theme` 属性来选择。注意引用扩展中的主题时，扩展名称附加在主题名称后面的括号中，例如 `shades-of-green (my-green-extension)`。

### 冲突解决

扩展命令具有最低优先级。如果扩展命令名称与用户或项目命令冲突，扩展命令使用扩展名称作为前缀（例如 `/gcp.deploy`），使用点分隔符。

## 变量

Gemini CLI 支持 `gemini-extension.json` 和 `hooks/hooks.json` 中的变量替换。

| 变量                | 描述                       |
| :------------------ | :------------------------- |
| `${extensionPath}`  | 扩展目录的绝对路径。        |
| `${workspacePath}`  | 当前工作区的绝对路径。      |
| `${/}`              | 平台特定的路径分隔符。      |