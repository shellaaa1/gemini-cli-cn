# Gemini CLI 设置（`/settings` 命令）

使用 `/settings` 命令控制您的 Gemini CLI 体验。`/settings` 命令打开一个对话框来查看和编辑所有 Gemini CLI 设置，包括您的 UI 体验、键绑定和无障碍功能。

您的 Gemini CLI 设置存储在 `settings.json` 文件中。除了使用 `/settings` 命令外，您还可以在以下位置之一编辑它们：

- **用户设置**：`~/.gemini/settings.json`
- **工作区设置**：`your-project/.gemini/settings.json`

<!-- prettier-ignore -->
> [!IMPORTANT]
> 工作区设置覆盖用户设置。

## 设置参考

以下是所有可用设置的列表，按类别分组并按 UI 中显示的顺序排列。

<!-- SETTINGS-AUTOGEN:START -->

### 常规

| UI 标签                 | 设置                                | 描述                                                                                                                                                                       | 默认值      |
| ----------------------- | ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| Vim 模式                | `general.vimMode`                   | 启用 Vim 键绑定                                                                                                                                                            | `false`     |
| 默认审批模式            | `general.defaultApprovalMode`       | 工具执行的默认审批模式。'default' 请求审批，'auto_edit' 自动批准编辑工具，'plan' 是只读模式。YOLO 模式（自动批准所有操作）只能通过命令行启用（--yolo 或 --approval-mode=yolo）。| `"default"` |
| 启用自动更新            | `general.enableAutoUpdate`          | 启用自动更新。                                                                                                                                                             | `true`      |
| 启用通知                | `general.enableNotifications`       | 为需要操作的提示和会话完成启用运行事件通知。目前仅限 macOS。                                                                                                                | `false`     |
| 计划目录                | `general.plan.directory`            | 存储计划工件的目录。如果未指定，默认为系统临时目录。                                                                                                                         | `undefined` |
| 计划模型路由            | `general.plan.modelRouting`         | 根据计划模式状态在 Pro 和 Flash 模型之间自动切换。计划阶段使用 Pro，实现阶段使用 Flash。                                                                                     | `true`      |
| 重试获取错误            | `general.retryFetchErrors`          | 在 "exception TypeError: fetch failed sending request" 错误时重试。                                                                                                         | `true`      |
| 最大聊天模型尝试次数    | `general.maxAttempts`               | 主聊天模型请求的最大尝试次数。不能超过 10。                                                                                                                                 | `10`        |
| 调试按键日志            | `general.debugKeystrokeLogging`     | 启用按键调试日志记录到控制台。                                                                                                                                             | `false`     |
| 启用会话清理            | `general.sessionRetention.enabled`  | 启用自动会话清理                                                                                                                                                           | `true`      |
| 保留聊天历史            | `general.sessionRetention.maxAge`   | 自动删除超过此时间段的聊天记录（例如 "30d"、"7d"、"24h"、"1w"）                                                                                                              | `"30d"`     |

### 输出

| UI 标签    | 设置          | 描述                                      | 默认值   |
| ---------- | ------------- | ----------------------------------------- | -------- |
| 输出格式   | `output.format` | CLI 输出的格式。可以是 `text` 或 `json`。 | `"text"` |

### UI

| UI 标签                       | 设置                                | 描述                                                                                                           | 默认值    |
| ----------------------------- | ----------------------------------- | -------------------------------------------------------------------------------------------------------------- | --------- |
| 自动主题切换                  | `ui.autoThemeSwitching`             | 根据终端背景颜色在默认浅色和深色主题之间自动切换。                                                               | `true`    |
| 终端背景轮询间隔              | `ui.terminalBackgroundPollingInterval` | 轮询终端背景颜色的间隔（秒）。                                                                                   | `60`      |
| 隐藏窗口标题                  | `ui.hideWindowTitle`                | 隐藏窗口标题栏                                                                                                  | `false`   |
| 内联思考                      | `ui.inlineThinkingMode`             | 内联显示模型思考：off 或 full。                                                                                  | `"off"`   |
| 在标题中显示思考              | `ui.showStatusInTitle`              | 在工作阶段在终端窗口标题中显示 Gemini CLI 模型思考                                                                | `false`   |
| 动态窗口标题                  | `ui.dynamicWindowTitle`              | 用当前状态图标更新终端窗口标题（就绪：◇，需要操作：✋，工作中：✦）                                                  | `true`    |
| 显示主目录警告                | `ui.showHomeDirectoryWarning`       | 在主目录运行 Gemini CLI 时显示警告。                                                                             | `true`    |
| 显示兼容性警告                | `ui.showCompatibilityWarnings`      | 显示有关终端或操作系统兼容性问题的警告。                                                                          | `true`    |
| 隐藏提示                      | `ui.hideTips`                       | 在 UI 中隐藏有用提示                                                                                             | `false`   |
| 转义粘贴的 @ 符号             | `ui.escapePastedAtSymbols`          | 启用后，粘贴文本中的 @ 符号会被转义以防止意外的 @path 展开。                                                       | `false`   |
| 显示快捷键提示                | `ui.showShortcutsHint`              | 在输入框上方显示"? 查看快捷键"提示。                                                                             | `true`    |
| 隐藏横幅                      | `ui.hideBanner`                     | 隐藏应用程序横幅                                                                                                | `false`   |
| 隐藏上下文摘要                | `ui.hideContextSummary`             | 隐藏输入框上方的上下文摘要（GEMINI.md、MCP 服务器）。                                                              | `false`   |
| 隐藏当前工作目录              | `ui.footer.hideCWD`                 | 在页脚中隐藏当前工作目录。                                                                                       | `false`   |
| 隐藏沙箱状态                  | `ui.footer.hideSandboxStatus`       | 在页脚中隐藏沙箱状态指示器。                                                                                     | `false`   |
| 隐藏模型信息                  | `ui.footer.hideModelInfo`           | 在页脚中隐藏模型名称和上下文使用情况。                                                                           | `false`   |
| 隐藏上下文窗口百分比          | `ui.footer.hideContextPercentage`   | 隐藏上下文窗口使用百分比。                                                                                       | `true`    |
| 隐藏页脚                      | `ui.hideFooter`                     | 从 UI 隐藏页脚                                                                                                  | `false`   |
| 显示内存使用                  | `ui.showMemoryUsage`                | 在 UI 中显示内存使用信息                                                                                        | `false`   |
| 显示行号                      | `ui.showLineNumbers`                | 在聊天中显示行号。                                                                                              | `true`    |
| 显示引用                      | `ui.showCitations`                  | 在聊天中显示生成文本的引用。                                                                                     | `false`   |
| 在聊天中显示模型信息          | `ui.showModelInfoInChat`            | 在每个模型轮次的聊天中显示模型名称。                                                                             | `false`   |
| 显示用户身份                  | `ui.showUserIdentity`               | 在 UI 中显示已登录用户的身份（如电子邮件）。                                                                      | `true`    |
| 使用备用屏幕缓冲区            | `ui.useAlternateBuffer`             | 为 UI 使用备用屏幕缓冲区，保留 shell 历史。                                                                       | `false`   |
| 使用背景颜色                  | `ui.useBackgroundColor`             | 是否在 UI 中使用背景颜色。                                                                                       | `true`    |
| 增量渲染                      | `ui.incrementalRendering`           | 为 UI 启用增量渲染。此选项将减少闪烁，但可能导致渲染伪影。仅在启用 useAlternateBuffer 时支持。                   | `true`    |
| 显示旋转器                    | `ui.showSpinner`                    | 在操作期间显示旋转器。                                                                                          | `true`    |
| 加载短语                      | `ui.loadingPhrases`                 | 模型工作时显示什么：提示、机智评论、两者或无。                                                                    | `"tips"`  |
| 错误详细程度                  | `ui.errorVerbosity`                 | 控制可恢复错误是隐藏（low）还是完全显示（full）。                                                                 | `"low"`   |
| 屏幕阅读器模式                | `ui.accessibility.screenReader`     | 以纯文本渲染输出以提高屏幕阅读器可访问性                                                                          | `false`   |

### IDE

| UI 标签  | 设置        | 描述              | 默认值  |
| -------- | ----------- | ----------------- | ------- |
| IDE 模式 | `ide.enabled` | 启用 IDE 集成模式。 | `false` |

### 计费

| UI 标签       | 设置                   | 描述                                                                                                                    | 默认值  |
| ------------- | ---------------------- | ----------------------------------------------------------------------------------------------------------------------- | ------- |
| 超额策略      | `billing.overageStrategy` | 当 AI 积分可用时如何处理配额耗尽。'ask' 每次提示，'always' 自动使用积分，'never' 禁用积分使用。                           | `"ask"` |

### 模型

| UI 标签                 | 设置                      | 描述                                                                               | 默认值      |
| ----------------------- | ------------------------- | ---------------------------------------------------------------------------------- | ----------- |
| 模型                    | `model.name`              | 用于对话的 Gemini 模型。                                                           | `undefined` |
| 最大会话轮次            | `model.maxSessionTurns`   | 会话中保留的最大用户/模型/工具轮次数。-1 表示无限制。                               | `-1`        |
| 上下文压缩阈值          | `model.compressionThreshold` | 触发上下文压缩的上下文使用比例（例如 0.2、0.3）。                                   | `0.5`       |
| 禁用循环检测            | `model.disableLoopDetection` | 禁用无限循环的自动检测和预防。                                                      | `false`     |
| 跳过下一个发言者检查    | `model.skipNextSpeakerCheck` | 跳过下一个发言者检查。                                                              | `true`      |

### Agent

| UI 标签               | 设置                                  | 描述                                                             | 默认值  |
| --------------------- | ------------------------------------- | ---------------------------------------------------------------- | ------- |
| 确认敏感操作          | `agents.browser.confirmSensitiveActions` | 需要手动确认敏感浏览器操作（如 fill_form、evaluate_script）。     | `false` |
| 阻止文件上传          | `agents.browser.blockFileUploads`        | 硬性阻止浏览器代理的文件上传请求。                                | `false` |

### 上下文

| UI 标签                       | 设置                                           | 描述                                                                                                                                                                 | 默认值  |
| ----------------------------- | ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| 内存发现最大目录数            | `context.discoveryMaxDirs`                     | 搜索内存的最大目录数。                                                                                                                                                | `200`   |
| 从包含目录加载内存            | `context.loadMemoryFromIncludeDirectories`     | 控制 /memory reload 如何加载 GEMINI.md 文件。为 true 时扫描包含目录；为 false 时仅使用当前目录。                                                                       | `false` |
| 遵守 .gitignore               | `context.fileFiltering.respectGitIgnore`       | 搜索时遵守 .gitignore 文件。                                                                                                                                          | `true`  |
| 遵守 .geminiignore            | `context.fileFiltering.respectGeminiIgnore`    | 搜索时遵守 .geminiignore 文件。                                                                                                                                       | `true`  |
| 启用递归文件搜索              | `context.fileFiltering.enableRecursiveFileSearch` | 在提示中完成 @ 引用时启用递归文件搜索功能。                                                                                                                            | `true`  |
| 启用模糊搜索                  | `context.fileFiltering.enableFuzzySearch`      | 搜索文件时启用模糊搜索。                                                                                                                                             | `true`  |
| 自定义忽略文件路径            | `context.fileFiltering.customIgnoreFilePaths`  | 要遵守的额外忽略文件路径。这些文件优先于 .geminiignore 和 .gitignore。数组中较早的文件优先于较晚的文件，例如第一个文件优先于第二个文件。                                 | `[]`    |

### 工具

| UI 标签                   | 设置                              | 描述                                                                                                     | 默认值   |
| ------------------------- | --------------------------------- | -------------------------------------------------------------------------------------------------------- | -------- |
| 沙箱允许路径              | `tools.sandboxAllowedPaths`       | 沙箱允许访问的额外路径列表。                                                                              | `[]`     |
| 沙箱网络访问              | `tools.sandboxNetworkAccess`      | 沙箱是否允许访问网络。                                                                                    | `false`  |
| 启用交互式 Shell          | `tools.shell.enableInteractiveShell` | 使用 node-pty 获得交互式 shell 体验。仍然适用回退到 child_process。                                       | `true`   |
| 显示颜色                  | `tools.shell.showColor`           | 在 shell 输出中显示颜色。                                                                                 | `false`  |
| 使用 Ripgrep              | `tools.useRipgrep`                | 使用 ripgrep 进行文件内容搜索，而不是回退实现。提供更快的搜索性能。                                        | `true`   |
| 工具输出截断阈值          | `tools.truncateToolOutputThreshold` | 截断大型工具输出时显示的最大字符数。设为 0 或负数以禁用截断。                                              | `40000`  |
| 禁用 LLM 修正             | `tools.disableLLMCorrection`      | 禁用编辑工具的基于 LLM 的错误修正。启用后，如果找不到精确字符串匹配，工具将立即失败，而不是尝试自我修正。    | `true`   |

### 安全

| UI 标签                   | 设置                                         | 描述                                                                                                                                                             | 默认值  |
| ------------------------- | -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| 工具沙箱                  | `security.toolSandboxing`                    | 实验性工具级沙箱（实现进行中）。                                                                                                                                  | `false` |
| 禁用 YOLO 模式            | `security.disableYoloMode`                   | 禁用 YOLO 模式，即使通过标志启用。                                                                                                                               | `false` |
| 禁用始终允许              | `security.disableAlwaysAllow`                | 在工具确认对话框中禁用"始终允许"选项。                                                                                                                            | `false` |
| 允许永久工具批准          | `security.enablePermanentToolApproval`       | 在工具确认对话框中启用"允许所有未来会话"选项。                                                                                                                     | `false` |
| 默认自动添加到策略        | `security.autoAddToPolicyByDefault`          | 启用后，"允许所有未来会话"选项成为受信任工作区中低风险工具的默认选择。                                                                                             | `false` |
| 阻止来自 Git 的扩展       | `security.blockGitExtensions`                | 阻止从 Git 安装和加载扩展。                                                                                                                                      | `false` |
| 扩展来源正则允许列表      | `security.allowedExtensions`                 | 允许扩展的正则表达式模式列表。如果非空，只允许匹配此列表中模式的扩展。覆盖 blockGitExtensions 设置。                                                               | `[]`    |
| 文件夹信任                | `security.folderTrust.enabled`               | 用于跟踪是否启用文件夹信任的设置。                                                                                                                               | `true`  |
| 启用环境变量编辑          | `security.environmentVariableRedaction.enabled` | 启用可能包含秘密的环境变量的编辑。                                                                                                                               | `false` |
| 启用上下文感知安全        | `security.enableConseca`                     | 启用上下文感知安全检查器。此功能使用 LLM 根据您的提示动态生成和执行工具使用的安全策略，提供额外的保护层以防止意外操作。                                             | `false` |

### 高级

| UI 标签                 | 设置                        | 描述                   | 默认值  |
| ----------------------- | --------------------------- | ---------------------- | ------- |
| 自动配置最大旧空间大小  | `advanced.autoConfigureMemory` | 自动配置 Node.js 内存限制 | `false` |

### 实验性

| UI 标签               | 设置                                  | 描述                                                                                                           | 默认值  |
| --------------------- | ------------------------------------- | -------------------------------------------------------------------------------------------------------------- | ------- |
| 启用工具输出掩码      | `experimental.toolOutputMasking.enabled` | 启用工具输出掩码以节省 token。                                                                                 | `true`  |
| 启用 Git Worktrees    | `experimental.worktrees`              | 启用自动化 Git worktree 管理以进行并行工作。                                                                     | `false` |
| 使用 OSC 52 粘贴      | `experimental.useOSC52Paste`          | 使用 OSC 52 进行粘贴。在使用远程终端会话时，这可能比默认系统更健壮（如果您的终端配置为允许）。                     | `false` |
| 使用 OSC 52 复制      | `experimental.useOSC52Copy`           | 使用 OSC 52 进行复制。在使用远程终端会话时，这可能比默认系统更健壮（如果您的终端配置为允许）。                     | `false` |
| 计划                  | `experimental.plan`                   | 启用计划模式。                                                                                                  | `true`  |
| 模型引导              | `experimental.modelSteering`          | 启用模型引导（用户提示）以在工具执行期间引导模型。                                                               | `false` |
| 直接 Web 获取         | `experimental.directWebFetch`         | 启用绕过 LLM 摘要的 web 获取行为。                                                                              | `false` |
| 内存管理器 Agent      | `experimental.memoryManager`          | 用支持添加、删除、去重和组织记忆的内存管理器子 agent 替换内置 save_memory 工具。                                 | `false` |
| 主题和更新叙述        | `experimental.topicUpdateNarration`   | 启用实验性主题和更新通信模型，以减少聊天频率和结构化进度报告。                                                    | `false` |

### 技能

| UI 标签         | 设置          | 描述            | 默认值 |
| --------------- | ------------- | --------------- | ------ |
| 启用 Agent 技能 | `skills.enabled` | 启用 Agent 技能。 | `true` |

### HooksConfig

| UI 标签       | 设置                     | 描述                                               | 默认值 |
| ------------- | ------------------------ | -------------------------------------------------- | ------ |
| 启用 Hooks    | `hooksConfig.enabled`    | hooks 系统的规范切换。禁用时，不会执行任何 hook。    | `true` |
| Hook 通知     | `hooksConfig.notifications` | hooks 执行时显示视觉指示器。                        | `true` |

<!-- SETTINGS-AUTOGEN:END -->