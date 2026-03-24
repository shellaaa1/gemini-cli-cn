# Shell 工具 (`run_shell_command`)

`run_shell_command` 工具允许 Gemini 模型直接在您系统的 shell 上执行命令。这是 agent 与您的环境交互的主要机制，超越简单的文件编辑。

## 技术参考

在 Windows 上，命令使用 `powershell.exe -NoProfile -Command` 执行。在其他平台上，使用 `bash -c` 执行。

### 参数

- `command`（字符串，必需）：要执行的确切 shell 命令。
- `description`（字符串，可选）：向用户显示的简短描述用于确认。
- `dir_path`（字符串，可选）：命令运行的绝对路径或相对于工作区根目录的相对路径。
- `is_background`（布尔值，可选）：是否在启动后立即将进程移至后台。

### 返回值

工具返回一个包含以下内容的 JSON 对象：

- `Command`：执行的字符串。
- `Directory`：执行路径。
- `Stdout` / `Stderr`：输出流。
- `Exit Code`：进程返回码。
- `Background PIDs`：任何启动的后台进程的 PID。

## 配置

您可以通过修改 `settings.json` 文件或在 Gemini CLI 中使用 `/settings` 命令来配置 `run_shell_command` 工具的行为。

### 启用交互式命令

要启用交互式命令，您需要将 `tools.shell.enableInteractiveShell` 设置设为 `true`。这将使用 `node-pty` 执行 shell 命令，允许交互式会话。如果 `node-pty` 不可用，它将回退到 `child_process` 实现，该实现不支持交互式命令。

**示例 `settings.json`：**

```json
{
  "tools": {
    "shell": {
      "enableInteractiveShell": true
    }
  }
}
```

### 在输出中显示颜色

要在 shell 输出中显示颜色，您需要将 `tools.shell.showColor` 设置设为 `true`。此设置仅在启用 `tools.shell.enableInteractiveShell` 时适用。

**示例 `settings.json`：**

```json
{
  "tools": {
    "shell": {
      "showColor": true
    }
  }
}
```

### 设置分页器

您可以通过设置 `tools.shell.pager` 设置来为 shell 输出设置自定义分页器。默认分页器是 `cat`。此设置仅在启用 `tools.shell.enableInteractiveShell` 时适用。

**示例 `settings.json`：**

```json
{
  "tools": {
    "shell": {
      "pager": "less"
    }
  }
}
```

## 交互式命令

`run_shell_command` 工具现在通过集成伪终端（pty）支持交互式命令。这允许您运行需要实时用户输入的命令，如文本编辑器（`vim`、`nano`）、基于终端的 UI（`htop`）和交互式版本控制操作（`git rebase -i`）。

当交互式命令运行时，您可以从 Gemini CLI 向其发送输入。要聚焦交互式 shell，按 `Tab`。终端输出（包括复杂的 TUI）将正确渲染。

## 重要说明

- **安全性**：执行命令时要谨慎，特别是那些从用户输入构造的命令，以防止安全漏洞。
- **错误处理**：检查 `Stderr`、`Error` 和 `Exit Code` 字段以确定命令是否成功执行。
- **后台进程**：当使用 `&` 在后台运行命令时，工具将立即返回，进程将继续在后台运行。`Background PIDs` 字段将包含后台进程的进程 ID。

## 环境变量

当 `run_shell_command` 执行命令时，它会在子进程的环境中设置 `GEMINI_CLI=1` 环境变量。这允许脚本或工具检测它们是否正在 Gemini CLI 中运行。

## 命令限制

<!-- prettier-ignore -->
> [!WARNING]
> `tools.core` 设置是**所有内置工具的白名单**，
> 不仅仅是 shell 命令。当您将 `tools.core` 设置为任何值时，
> _只有_显式列出的工具会被启用。这包括所有内置工具，
> 如 `read_file`、`write_file`、`glob`、`grep_search`、`list_directory`、
> `replace` 等。

您可以通过在配置文件中使用 `tools.core` 和 `tools.exclude` 设置来限制 `run_shell_command` 工具可以执行的命令。

- `tools.core`：要将 `run_shell_command` 限制为特定命令集，在 `tools` 类别下的 `core` 列表中以 `run_shell_command(<command>)` 格式添加条目。例如，`"tools": {"core": ["run_shell_command(git)"]}` 将只允许 `git` 命令。包含通用的 `run_shell_command` 充当通配符，允许任何未明确阻止的命令。
- `tools.exclude` [已弃用]：要阻止特定命令，请使用 [策略引擎](../reference/policy-engine.md)。历史上，此设置允许在 `tools` 类别下的 `exclude` 列表中以 `run_shell_command(<command>)` 格式添加条目。例如，`"tools": {"exclude": ["run_shell_command(rm)"]}` 将阻止 `rm` 命令。

验证逻辑设计为安全和灵活的：

1. **命令链已禁用**：工具自动拆分用 `&&`、`||` 或 `;` 链接的命令并分别验证每个部分。如果链的任何部分不被允许，整个命令将被阻止。
2. **前缀匹配**：工具使用前缀匹配。例如，如果您允许 `git`，您可以运行 `git status` 或 `git log`。
3. **阻止列表优先**：`tools.exclude` 列表始终首先检查。如果命令匹配被阻止的前缀，它将被拒绝，即使它也匹配 `tools.core` 中的允许前缀。

### 命令限制示例

**仅允许特定命令前缀**

仅允许 `git` 和 `npm` 命令，阻止所有其他命令：

```json
{
  "tools": {
    "core": ["run_shell_command(git)", "run_shell_command(npm)"]
  }
}
```

- `git status`：允许
- `npm install`：允许
- `ls -l`：阻止

**阻止特定命令前缀**

阻止 `rm` 并允许所有其他命令：

```json
{
  "tools": {
    "core": ["run_shell_command"],
    "exclude": ["run_shell_command(rm)"]
  }
}
```

- `rm -rf /`：阻止
- `git status`：允许
- `npm install`：允许

**阻止列表优先**

如果命令前缀同时在 `tools.core` 和 `tools.exclude` 中，它将被阻止。

- **`tools.shell.enableInteractiveShell`**：（布尔值）使用 `node-pty` 进行实时交互。
- **`tools.shell.showColor`**：（布尔值）在输出中保留 ANSI 颜色。
- **`tools.shell.inactivityTimeout`**：（数字）在终止进程前等待输出的秒数。

### 命令限制

您可以使用这些设置限制 agent 允许请求的命令：

- **`tools.core`**：命令前缀的白名单（例如 `["git", "npm test"]`）。
- **`tools.exclude`**：命令前缀的黑名单。

## 使用场景

- 运行构建脚本和测试套件。
- 初始化或管理版本控制系统。
- 安装项目依赖。
- 启动开发服务器或后台监视器。

## 下一步

- 按照 [Shell 命令教程](../cli/tutorials/shell-commands.md) 获取实际示例。
- 了解 [沙箱](../cli/sandbox.md) 以隔离命令执行。