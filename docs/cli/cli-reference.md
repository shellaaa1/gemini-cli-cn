# Gemini CLI 速查表

本页面提供常用 Gemini CLI 命令、选项和参数的参考。

## CLI 命令

| 命令                                | 描述                         | 示例                                                          |
| ------------------------------------ | ---------------------------- | ------------------------------------------------------------- |
| `gemini`                             | 启动交互式 REPL              | `gemini`                                                      |
| `gemini -p "query"`                  | 非交互式查询                 | `gemini -p "summarize README.md"`                             |
| `gemini "query"`                     | 查询并继续交互               | `gemini "explain this project"`                               |
| `cat file \| gemini`                 | 处理管道内容                 | `cat logs.txt \| gemini`<br>`Get-Content logs.txt \| gemini`  |
| `gemini -i "query"`                  | 执行并继续交互               | `gemini -i "What is the purpose of this project?"`            |
| `gemini -r "latest"`                 | 继续最近的会话               | `gemini -r "latest"`                                          |
| `gemini -r "latest" "query"`         | 用新提示继续会话             | `gemini -r "latest" "Check for type errors"`                  |
| `gemini -r "<session-id>" "query"`   | 按 ID 恢复会话               | `gemini -r "abc123" "Finish this PR"`                         |
| `gemini update`                      | 更新到最新版本               | `gemini update`                                               |
| `gemini extensions`                  | 管理扩展                     | 参见 [扩展管理](#extensions-management)                       |
| `gemini mcp`                         | 配置 MCP 服务器              | 参见 [MCP 服务器管理](#mcp-server-management)                 |

### 位置参数

| 参数    | 类型              | 描述                                                                                      |
| ------- | ----------------- | ----------------------------------------------------------------------------------------- |
| `query` | string (可变参数) | 位置提示。在 TTY 中默认为交互模式。使用 `-p/--prompt` 进行非交互执行。                      |

## 交互命令

这些命令在交互式 REPL 中可用。

| 命令                | 描述                               |
| ------------------- | ---------------------------------- |
| `/skills reload`    | 从磁盘重新加载发现的技能           |
| `/agents reload`    | 重新加载 agent 注册表              |
| `/commands reload`  | 重新加载自定义斜杠命令             |
| `/memory reload`    | 重新加载上下文文件（如 `GEMINI.md`）|
| `/mcp reload`       | 重启并重新加载 MCP 服务器          |
| `/extensions reload`| 重新加载所有活动扩展               |
| `/help`             | 显示所有命令的帮助                 |
| `/quit`             | 退出交互会话                       |

## CLI 选项

| 选项                               | 别名  | 类型     | 默认值    | 描述                                                                                                    |
| ---------------------------------- | ----- | -------- | --------- | ------------------------------------------------------------------------------------------------------- |
| `--debug`                          | `-d`  | boolean  | `false`   | 以调试模式运行，带详细日志                                                                               |
| `--version`                        | `-v`  | -        | -         | 显示 CLI 版本号并退出                                                                                    |
| `--help`                           | `-h`  | -        | -         | 显示帮助信息                                                                                             |
| `--model`                          | `-m`  | string   | `auto`    | 要使用的模型。参见 [模型选择](#model-selection) 获取可用值。                                              |
| `--prompt`                         | `-p`  | string   | -         | 提示文本。如果提供，附加到 stdin 输入。强制非交互模式。                                                    |
| `--prompt-interactive`             | `-i`  | string   | -         | 执行提示并以交互模式继续                                                                                  |
| `--worktree`                       | `-w`  | string   | -         | 在新的 git worktree 中启动 Gemini。如果未提供名称，将自动生成。需要在设置中启用 `experimental.worktrees: true`。 |
| `--sandbox`                        | `-s`  | boolean  | `false`   | 在沙箱环境中运行以更安全地执行                                                                            |
| `--approval-mode`                  | -     | string   | `default` | 工具执行的批准模式。选项：`default`、`auto_edit`、`yolo`                                                  |
| `--yolo`                           | `-y`  | boolean  | `false`   | **已弃用。** 自动批准所有操作。改用 `--approval-mode=yolo`。                                              |
| `--experimental-acp`               | -     | boolean  | -         | 以 ACP（Agent Code Pilot）模式启动。**实验性功能。**                                                      |
| `--experimental-zed-integration`   | -     | boolean  | -         | 以 Zed 编辑器集成模式运行。**实验性功能。**                                                               |
| `--allowed-mcp-server-names`       | -     | array    | -         | 允许的 MCP 服务器名称（逗号分隔或多个标志）                                                                |
| `--allowed-tools`                  | -     | array    | -         | **已弃用。** 改用 [策略引擎](../reference/policy-engine.md)。无需确认即可运行的工具（逗号分隔或多个标志）   |
| `--extensions`                     | `-e`  | array    | -         | 要使用的扩展列表。如果未提供，启用所有扩展（逗号分隔或多个标志）                                           |
| `--list-extensions`                | `-l`  | boolean  | -         | 列出所有可用扩展并退出                                                                                   |
| `--resume`                         | `-r`  | string   | -         | 恢复之前的会话。使用 `"latest"` 表示最近或索引号（例如 `--resume 5`）                                     |
| `--list-sessions`                  | -     | boolean  | -         | 列出当前项目的可用会话并退出                                                                             |
| `--delete-session`                 | -     | string   | -         | 按索引号删除会话（使用 `--list-sessions` 查看可用会话）                                                   |
| `--include-directories`            | -     | array    | -         | 要包含在工作区中的额外目录（逗号分隔或多个标志）                                                           |
| `--screen-reader`                  | -     | boolean  | -         | 启用屏幕阅读器模式以提高可访问性                                                                         |
| `--output-format`                  | `-o`  | string   | `text`    | CLI 输出的格式。选项：`text`、`json`、`stream-json`                                                      |

## 模型选择

`--model`（或 `-m`）标志让您指定使用哪个 Gemini 模型。您可以使用模型别名（用户友好名称）或具体模型名称。

### 模型别名

这些是映射到特定模型的便捷快捷方式：

| 别名         | 解析为                                       | 描述                                                                                       |
| ------------ | -------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `auto`       | `gemini-2.5-pro` 或 `gemini-3-pro-preview`   | **默认。** 如果启用预览功能则解析为预览模型，否则解析为标准 pro 模型。                       |
| `pro`        | `gemini-2.5-pro` 或 `gemini-3-pro-preview`   | 用于复杂推理任务。如果启用则使用预览模型。                                                   |
| `flash`      | `gemini-2.5-flash`                           | 快速、均衡的模型，适用于大多数任务。                                                        |
| `flash-lite` | `gemini-2.5-flash-lite`                      | 最快的模型，适用于简单任务。                                                                |

## 扩展管理

| 命令                                              | 描述                         | 示例                                                                        |
| ------------------------------------------------- | ---------------------------- | --------------------------------------------------------------------------- |
| `gemini extensions install <source>`              | 从 Git URL 或本地路径安装扩展 | `gemini extensions install https://github.com/user/my-extension`            |
| `gemini extensions install <source> --ref <ref>`  | 从特定分支/标签/提交安装     | `gemini extensions install https://github.com/user/my-extension --ref develop` |
| `gemini extensions install <source> --auto-update`| 安装并启用自动更新           | `gemini extensions install https://github.com/user/my-extension --auto-update` |
| `gemini extensions uninstall <name>`              | 卸载一个或多个扩展           | `gemini extensions uninstall my-extension`                                  |
| `gemini extensions list`                          | 列出所有已安装的扩展         | `gemini extensions list`                                                    |
| `gemini extensions update <name>`                 | 更新特定扩展                 | `gemini extensions update my-extension`                                     |
| `gemini extensions update --all`                  | 更新所有扩展                 | `gemini extensions update --all`                                            |
| `gemini extensions enable <name>`                 | 启用扩展                     | `gemini extensions enable my-extension`                                     |
| `gemini extensions disable <name>`                | 禁用扩展                     | `gemini extensions disable my-extension`                                    |
| `gemini extensions link <path>`                   | 链接本地扩展以进行开发       | `gemini extensions link /path/to/extension`                                 |
| `gemini extensions new <path>`                    | 从模板创建新扩展             | `gemini extensions new ./my-extension`                                      |
| `gemini extensions validate <path>`               | 验证扩展结构                 | `gemini extensions validate ./my-extension`                                 |

有关更多详情，请参阅 [扩展文档](../extensions/index.md)。

## MCP 服务器管理

| 命令                                                        | 描述                 | 示例                                                                                     |
| ----------------------------------------------------------- | -------------------- | ---------------------------------------------------------------------------------------- |
| `gemini mcp add <name> <command>`                           | 添加基于 stdio 的 MCP 服务器 | `gemini mcp add github npx -y @modelcontextprotocol/server-github`                       |
| `gemini mcp add <name> <url> --transport http`              | 添加基于 HTTP 的 MCP 服务器  | `gemini mcp add api-server http://localhost:3000 --transport http`                       |
| `gemini mcp add <name> <command> --env KEY=value`           | 添加带环境变量的服务器       | `gemini mcp add slack node server.js --env SLACK_TOKEN=xoxb-xxx`                         |
| `gemini mcp add <name> <command> --scope user`              | 添加带用户范围的服务器       | `gemini mcp add db node db-server.js --scope user`                                       |
| `gemini mcp add <name> <command> --include-tools tool1,tool2`| 添加带特定工具的服务器      | `gemini mcp add github npx -y @modelcontextprotocol/server-github --include-tools list_repos,get_pr` |
| `gemini mcp remove <name>`                                  | 移除 MCP 服务器       | `gemini mcp remove github`                                                               |
| `gemini mcp list`                                           | 列出所有配置的 MCP 服务器 | `gemini mcp list`                                                                        |

有关更多详情，请参阅 [MCP 服务器集成](../tools/mcp-server.md)。

## 技能管理

| 命令                              | 描述                         | 示例                                           |
| --------------------------------- | ---------------------------- | ---------------------------------------------- |
| `gemini skills list`              | 列出所有发现的 agent 技能    | `gemini skills list`                           |
| `gemini skills install <source>`  | 从 Git、路径或文件安装技能   | `gemini skills install https://github.com/u/repo` |
| `gemini skills link <path>`       | 通过符号链接链接本地 agent 技能 | `gemini skills link /path/to/my-skills`        |
| `gemini skills uninstall <name>`  | 卸载 agent 技能              | `gemini skills uninstall my-skill`             |
| `gemini skills enable <name>`     | 启用 agent 技能              | `gemini skills enable my-skill`                |
| `gemini skills disable <name>`    | 禁用 agent 技能              | `gemini skills disable my-skill`               |
| `gemini skills enable --all`      | 启用所有技能                 | `gemini skills enable --all`                   |
| `gemini skills disable --all`     | 禁用所有技能                 | `gemini skills disable --all`                  |

有关更多详情，请参阅 [Agent 技能文档](./skills.md)。