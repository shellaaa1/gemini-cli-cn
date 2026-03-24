# 工具参考

Gemini CLI 使用工具与您的本地环境交互、访问信息并代表您执行操作。这些工具扩展了模型的能力，使其超越文本生成，能够读取文件、执行命令和搜索网页。

## 如何使用 Gemini CLI 的工具

工具通常在 Gemini CLI 需要执行操作时自动调用。但是，您也可以使用简写语法手动触发特定工具。

### 自动执行和安全性

当模型想要使用工具时，Gemini CLI 会根据其安全策略评估请求。

- **用户确认：** 您必须手动批准修改文件或执行 shell 命令的工具（变更工具）。CLI 在您确认前会显示差异或确切的命令。
- **沙箱：** 您可以在安全、容器化的环境中运行工具执行，以隔离更改与您的主机系统。有关更多详情，请参阅 [沙箱](../cli/sandbox.md) 指南。
- **受信任文件夹：** 您可以配置哪些目录允许模型使用系统工具。有关更多详情，请参阅 [受信任文件夹](../cli/trusted-folders.md) 指南。

在允许工具执行之前，请仔细审查确认提示。

### 如何使用手动触发的工具

您可以在提示中使用特殊语法直接触发关键工具：

- **[文件访问](../tools/file-system.md#read_many_files) (`@`)：** 使用 `@` 符号后跟文件或目录路径将其内容包含在您的提示中。这会触发 `read_many_files` 工具。
- **[Shell 命令](../tools/shell.md) (`!`)：** 使用 `!` 符号后跟系统命令直接执行它。这会触发 `run_shell_command` 工具。

## 如何管理工具

使用内置命令，您可以检查可用工具并配置它们的行为。

### 工具发现

使用 `/tools` 命令查看当前会话中处于活动状态的工具。

- **`/tools`**：列出所有已注册的工具及其显示名称。
- **`/tools desc`**：列出所有工具及其完整描述。

这对于验证 [MCP 服务器](../tools/mcp-server.md) 或自定义工具是否正确加载特别有用。

### 工具配置

您可以在设置中启用、禁用或配置特定工具。例如，您可以为 shell 命令设置特定的分页器或配置用于网页搜索的浏览器。有关详情请参阅 [设置](../cli/settings.md) 指南。

## 可用工具

下表列出了所有可用工具，按其主要功能分类。

| 类别       | 工具                                             | 类型          | 描述                                                                                                                                                                                                                                 |
| :--------- | :----------------------------------------------- | :------------ | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 执行       | [`run_shell_command`](../tools/shell.md)         | `Execute`     | 执行任意 shell 命令。支持交互式会话和后台进程。需要手动确认。<br><br>**参数：** `command`、`description`、`dir_path`、`is_background`                                                                                               |
| 文件系统   | [`glob`](../tools/file-system.md)                | `Search`      | 在工作区中查找匹配特定 glob 模式的文件。<br><br>**参数：** `pattern`、`dir_path`、`case_sensitive`、`respect_git_ignore`、`respect_gemini_ignore`                                                                                   |
| 文件系统   | [`grep_search`](../tools/file-system.md)         | `Search`      | 在文件内容中搜索正则表达式模式。旧别名：`search_file_content`。<br><br>**参数：** `pattern`、`dir_path`、`include`、`exclude_pattern`、`names_only`、`max_matches_per_file`、`total_max_matches`                                    |
| 文件系统   | [`list_directory`](../tools/file-system.md)      | `Read`        | 列出指定路径内文件和子目录的名称。<br><br>**参数：** `dir_path`、`ignore`、`file_filtering_options`                                                                                                                                   |
| 文件系统   | [`read_file`](../tools/file-system.md)           | `Read`        | 读取特定文件的内容。支持文本、图像、音频和 PDF。<br><br>**参数：** `file_path`、`start_line`、`end_line`                                                                                                                              |
| 文件系统   | [`read_many_files`](../tools/file-system.md)     | `Read`        | 读取并连接多个文件的内容。通常由提示中的 `@` 符号触发。<br><br>**参数：** `include`、`exclude`、`recursive`、`useDefaultExcludes`、`file_filtering_options`                                                                          |
| 文件系统   | [`replace`](../tools/file-system.md)             | `Edit`        | 在文件内执行精确的文本替换。需要手动确认。<br><br>**参数：** `file_path`、`instruction`、`old_string`、`new_string`、`allow_multiple`                                                                                                 |
| 文件系统   | [`write_file`](../tools/file-system.md)          | `Edit`        | 创建或覆盖文件内容。需要手动确认。<br><br>**参数：** `file_path`、`content`                                                                                                                                                           |
| 交互       | [`ask_user`](../tools/ask-user.md)               | `Communicate` | 通过交互式对话框请求澄清或缺失信息。<br><br>**参数：** `questions`                                                                                                                                                                    |
| 交互       | [`write_todos`](../tools/todos.md)               | `Other`       | 维护内部子任务列表。模型使用此工具跟踪自己的进度并向您显示。<br><br>**参数：** `todos`                                                                                                                                                |
| 记忆       | [`activate_skill`](../tools/activate-skill.md)   | `Other`       | 从 `.gemini/skills` 目录加载特定任务的专业过程知识。<br><br>**参数：** `name`                                                                                                                                                         |
| 记忆       | [`get_internal_docs`](../tools/internal-docs.md) | `Think`       | 访问 Gemini CLI 自己的文档以提供关于其功能的更准确答案。<br><br>**参数：** `path`                                                                                                                                                     |
| 记忆       | [`save_memory`](../tools/memory.md)              | `Think`       | 将特定事实和项目详情持久化到您的 `GEMINI.md` 文件以保留上下文。<br><br>**参数：** `fact`                                                                                                                                              |
| 规划       | [`enter_plan_mode`](../tools/planning.md)        | `Plan`        | 将 CLI 切换到安全的只读"规划模式"用于研究复杂变更。<br><br>**参数：** `reason`                                                                                                                                                        |
| 规划       | [`exit_plan_mode`](../tools/planning.md)         | `Plan`        | 完成计划，呈现以供审查，并请求批准开始实现。<br><br>**参数：** `plan`                                                                                                                                                                 |
| 系统       | `complete_task`                                  | `Other`       | 完成子 agent 的任务并将结果返回给父 agent。此工具对用户不可用。<br><br>**参数：** `result`                                                                                                                                            |
| Web        | [`google_web_search`](../tools/web-search.md)    | `Search`      | 执行 Google 搜索以查找最新信息。<br><br>**参数：** `query`                                                                                                                                                                           |
| Web        | [`web_fetch`](../tools/web-fetch.md)             | `Fetch`       | 检索和处理特定 URL 的内容。**警告：** 此工具可以访问本地和私有网络地址（例如 localhost），如果与不受信任的提示一起使用可能构成安全风险。<br><br>**参数：** `prompt`                                                                   |

## 底层原理

对于开发者来说，工具系统设计为可扩展和健壮的。`ToolRegistry` 类管理所有可用工具。

您可以通过在设置中配置 `tools.discoveryCommand` 或连接到 MCP 服务器来使用自定义工具扩展 Gemini CLI。

<!-- prettier-ignore -->
> [!NOTE]
> 要深入了解内部工具 API 以及如何在代码库中实现自己的工具，
> 请参阅 GitHub 上的 `packages/core/src/tools/` 目录。

## 下一步

- 了解如何 [设置 MCP 服务器](../tools/mcp-server.md)。
- 探索 [Agent 技能](../cli/skills.md) 获取专业知识。
- 参阅 [命令参考](./commands.md) 了解斜杠命令。