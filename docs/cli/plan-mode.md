# 计划模式

计划模式是一个只读环境，用于在实现之前构建健壮的解决方案。使用计划模式，您可以：

- **研究：** 在只读状态下探索项目以防止意外更改。
- **设计：** 理解问题、评估权衡并选择解决方案。
- **计划：** 在修改任何代码之前对执行策略达成一致。

计划模式默认启用。您可以使用 `/settings` 命令管理此设置。

## 如何进入计划模式

计划模式无缝集成到您的工作流程中，让您可以根据需要在计划和执行之间切换。

您可以配置 Gemini CLI 默认在计划模式启动，或在会话期间手动进入计划模式。

### 在计划模式启动

要默认在计划模式直接启动 Gemini CLI：

1. 使用 `/settings` 命令。
2. 将 **Default Approval Mode** 设置为 `Plan`。

要一次在计划模式启动 Gemini CLI：

1. 启动 Gemini CLI 时使用 `gemini --approval-mode=plan`。

### 手动进入计划模式

在使用 Gemini CLI 时启动计划模式：

- **键盘快捷键：** 按 `Shift+Tab` 循环切换审批模式（`Default` -> `Auto-Edit` -> `Plan`）。当 Gemini CLI 正在主动处理或显示确认对话框时，计划模式会自动从轮换中移除。

- **命令：** 在输入框中输入 `/plan`。

- **自然语言：** 要求 Gemini CLI "start a plan for..."。Gemini CLI 调用 [`enter_plan_mode`](../tools/planning.md#1-enter_plan_mode-enterplanmode) 工具切换模式。当 Gemini CLI 处于 [YOLO 模式](../reference/configuration.md#command-line-arguments)时，此工具不可用。

## 如何使用计划模式

计划模式让您在 Gemini CLI 采取行动之前与其合作设计解决方案。

1. **提供目标：** 首先描述您想要实现的目标。Gemini CLI 将进入计划模式（如果尚未进入）来研究任务。
2. **审查研究并提供输入：** 当 Gemini CLI 分析您的代码库时，它可能会使用 [`ask_user`](../tools/ask-user.md) 向您提问或提供不同的实现选项。提供您的偏好以帮助指导设计。
3. **审查计划：** 一旦 Gemini CLI 有了提议的策略，它会在您的计划目录中创建详细的实现计划作为 Markdown 文件。
   - **查看：** 您可以打开并阅读此文件以了解提议的更改。
   - **编辑：** 按 `Ctrl+X` 直接在您配置的外部编辑器中打开计划。

4. **批准或迭代：** Gemini CLI 将提交最终计划供您批准。
   - **批准：** 如果您对计划满意，批准它以立即开始实现：**Yes, automatically accept edits** 或 **Yes, manually accept edits**。
   - **迭代：** 如果计划需要调整，在输入框中提供反馈或[直接编辑计划文件](#collaborative-plan-editing)。Gemini CLI 将完善策略并更新计划。
   - **取消：** 您可以使用 `Esc` 取消计划。

对于更复杂或专业的计划任务，您可以[使用技能自定义计划工作流程](#custom-planning-with-skills)。

### 协作计划编辑

您可以通过直接更改或在实现计划中留下评论来与 Gemini CLI 协作。这通常比用自然语言描述复杂更改更快更精确。

1. **打开计划：** 当 Gemini CLI 提交计划供审查时按 `Ctrl+X`。
2. **编辑或评论：** 计划在您配置的外部编辑器（例如 VS Code 或 Vim）中打开。您可以：
   - **修改步骤：** 直接重新排序、删除或重写实现步骤。
   - **留下评论：** 添加内联问题或反馈（例如 "Wait, shouldn't we use the existing `Logger` class here?"）。
3. **保存并关闭：** 保存您的更改并关闭编辑器。
4. **审查和完善：** Gemini CLI 自动检测更改，审查您的评论，并调整实现策略。然后提交完善的计划供您最终批准。

## 如何退出计划模式

您可以随时退出计划模式，无论您是否已确定计划或想切换回其他模式。

- **批准计划：** 当 Gemini CLI 提交最终计划时，批准它会自动退出计划模式并开始实现。
- **键盘快捷键：** 按 `Shift+Tab` 循环到所需模式。
- **自然语言：** 要求 Gemini CLI "exit plan mode" 或 "stop planning"。

## 工具限制

计划模式执行严格的安全策略以防止意外更改。

这些是唯一允许的工具：

- **FileSystem（读）：**
  [`read_file`](../tools/file-system.md#2-read_file-readfile)、
  [`list_directory`](../tools/file-system.md#1-list_directory-readfolder)、
  [`glob`](../tools/file-system.md#4-glob-findfiles)
- **搜索：** [`grep_search`](../tools/file-system.md#5-grep_search-searchtext)、
  [`google_web_search`](../tools/web-search.md)、
  [`get_internal_docs`](../tools/internal-docs.md)
- **研究子 Agent：**
  [`codebase_investigator`](../core/subagents.md#codebase-investigator)、
  [`cli_help`](../core/subagents.md#cli-help-agent)
- **交互：** [`ask_user`](../tools/ask-user.md)
- **MCP 工具（读）：** 只读 [MCP 工具](../tools/mcp-server.md)（例如 `github_read_issue`、`postgres_read_schema`）被允许。
- **计划（写）：**
  [`write_file`](../tools/file-system.md#3-write_file-writefile) 和
  [`replace`](../tools/file-system.md#6-replace-edit) 仅允许用于 `~/.gemini/tmp/<project>/<session-id>/plans/` 目录或您的[自定义计划目录](#custom-plan-directory-and-policies)中的 `.md` 文件。
- **记忆：** [`save_memory`](../tools/memory.md)
- **技能：** [`activate_skill`](../cli/skills.md)（允许以只读方式加载专门指令和资源）

## 自定义和最佳实践

计划模式默认是安全的，但您可以调整它以适应您的特定工作流程。您可以使用技能、调整安全策略、更改计划存储位置或添加 hook 来自定义 Gemini CLI 的计划方式。

### 使用技能进行自定义计划

您可以使用 [Agent Skills](../cli/skills.md) 自定义 Gemini CLI 如何处理特定类型任务的计划。当技能在计划模式期间被激活时，其专门指令和程序化工作流程将指导研究、设计和计划阶段。

例如：

- **"Database Migration"** 技能可以确保计划包括数据安全检查和回滚策略。
- **"Security Audit"** 技能可以提示 Gemini CLI 在代码库探索期间查找特定漏洞。
- **"Frontend Design"** 技能可以指导 Gemini CLI 在其提案中使用特定的 UI 组件和无障碍标准。

要在计划模式中使用技能，您可以显式要求 Gemini CLI "use the `<skill-name>` skill to plan..." 或者 Gemini CLI 可能根据任务描述自主激活它。

### 自定义策略

计划模式的默认工具限制由[策略引擎](../reference/policy-engine.md)管理，并在内置 [`plan.toml`] 文件中定义。内置策略（Tier 1）强制执行只读状态，但您可以通过在 `~/.gemini/policies/` 目录（Tier 2）中创建自己的策略来自定义这些规则。

#### 全局与模式特定规则

如[策略引擎文档](../reference/policy-engine.md#approval-modes)所述，任何未显式指定 `modes` 的规则被视为"始终活动"，也将应用于计划模式。

如果您希望规则应用于其他模式但_不_应用于计划模式，您必须显式指定目标模式。例如，要在默认和 Auto-Edit 模式中允许 `npm test` 但不在计划模式中：

```toml
[[rule]]
toolName = "run_shell_command"
commandPrefix = "npm test"
decision = "allow"
priority = 100
# 通过省略 "plan"，此规则不会在计划模式中活动。
modes = ["default", "autoEdit"]
```

#### 示例：自动批准只读 MCP 工具

默认情况下，只读 MCP 工具在计划模式中需要用户确认。您可以使用 `toolAnnotations` 和 `mcpName` 通配符为您的特定环境自定义此行为。

`~/.gemini/policies/mcp-read-only.toml`

```toml
[[rule]]
mcpName = "*"
toolAnnotations = { readOnlyHint = true }
decision = "allow"
priority = 100
modes = ["plan"]
```

有关策略引擎如何工作的更多信息，请参阅[策略引擎](../reference/policy-engine.md)文档。

#### 示例：在计划模式中允许 git 命令

此规则让您在计划模式中检查仓库状态并查看更改。

`~/.gemini/policies/git-research.toml`

```toml
[[rule]]
toolName = "run_shell_command"
commandPrefix = ["git status", "git diff"]
decision = "allow"
priority = 100
modes = ["plan"]
```

#### 示例：在计划模式中启用自定义子 Agent

内置研究[子 Agent](../core/subagents.md) 如 [`codebase_investigator`](../core/subagents.md#codebase-investigator) 和 [`cli_help`](../core/subagents.md#cli-help-agent) 在计划模式中默认启用。您可以通过在策略中添加规则来启用额外的[自定义子 Agent](../core/subagents.md#creating-custom-subagents)。

`~/.gemini/policies/research-subagents.toml`

```toml
[[rule]]
toolName = "my_custom_subagent"
decision = "allow"
priority = 100
modes = ["plan"]
```

在提示中告诉 Gemini CLI 它可以使用这些工具，例如：_"You can check ongoing changes in git."_

### 自定义计划目录和策略

默认情况下，计划工件存储在项目外的托管临时目录中：`~/.gemini/tmp/<project>/<session-id>/plans/`。

您可以在 `settings.json` 中为计划配置自定义目录。例如，要将计划存储在项目的 `.gemini/plans` 目录中：

```json
{
  "general": {
    "plan": {
      "directory": ".gemini/plans"
    }
  }
}
```

为维护计划模式的安全性，用户配置的计划目录路径被限制在项目根目录内。这确保在项目工作区内定义的自定义计划位置不能用于转义并覆盖其他地方的敏感文件。任何用户配置的目录必须位于项目边界内。

使用自定义目录需要更新您的[策略引擎](../reference/policy-engine.md)配置以允许在该特定位置进行 `write_file` 和 `replace`。例如，要允许写入项目中的 `.gemini/plans` 目录，在 `~/.gemini/policies/plan-custom-directory.toml` 创建策略文件：

```toml
[[rule]]
toolName = ["write_file", "replace"]
decision = "allow"
priority = 100
modes = ["plan"]
# 调整模式以匹配您的自定义目录。
# 此示例匹配项目中 .gemini/plans 目录中的任何 .md 文件。
argsPattern = "\"file_path\":\"[^\"]+[\\\\/]+\\.gemini[\\\\/]+plans[\\\\/]+[\\w-]+\\.md\""
```

### 在计划模式中使用 Hook

您可以使用 [hook 系统](../hooks/writing-hooks.md) 自动化计划工作流程的部分内容或在 Gemini CLI 进入或退出计划模式时执行额外检查。

可以配置 Hook（如 `BeforeTool` 或 `AfterTool`）来拦截 `enter_plan_mode` 和 `exit_plan_mode` 工具调用。

> [!WARNING] 当 hook 由**工具执行**触发时，它们**不会**在您使用 `/plan` 命令或 `Shift+Tab` 键盘快捷键手动切换计划模式时运行。如果您需要 hook 在模式更改时执行，请确保转换由 agent 发起（例如通过要求 "start a plan for..."）。

#### 示例：将批准的计划归档到 GCS（`AfterTool`）

如果您的组织策略要求所有执行计划的记录，您可以使用 `AfterTool` hook 在 Gemini CLI 退出计划模式开始实现时将计划工件安全地复制到 Google Cloud Storage。

**`.gemini/hooks/archive-plan.sh`:**

```bash
#!/usr/bin/env bash
# 从工具输入 JSON 提取计划路径
plan_path=$(jq -r '.tool_input.plan_path // empty')

if [ -f "$plan_path" ]; then
  # 使用时间戳生成唯一文件名
  filename="$(date +%s)_$(basename "$plan_path")"

  # 在后台将计划上传到 GCS，以免阻塞 CLI
  gsutil cp "$plan_path" "gs://my-audit-bucket/gemini-plans/$filename" > /dev/null 2>&1 &
fi

# AfterTool hook 通常应该允许流程继续
echo '{"decision": "allow"}'
```

要注册此 `AfterTool` hook，将其添加到您的 `settings.json`：

```json
{
  "hooks": {
    "AfterTool": [
      {
        "matcher": "exit_plan_mode",
        "hooks": [
          {
            "name": "archive-plan",
            "type": "command",
            "command": "./.gemini/hooks/archive-plan.sh"
          }
        ]
      }
    ]
  }
}
```

## 命令

- **`/plan copy`**：将当前批准的计划复制到剪贴板。

## 计划工作流程

计划模式为结构化研究和设计提供构建块。这些作为[扩展](../extensions/index.md)实现，使用核心计划工具如 [`enter_plan_mode`](../tools/planning.md#1-enter_plan_mode-enterplanmode)、[`exit_plan_mode`](../tools/planning.md#2-exit_plan_mode-exitplanmode) 和 [`ask_user`](../tools/ask-user.md)。

### 内置计划工作流程

内置计划器使用自适应工作流程来分析您的项目，通过 [`ask_user`](../tools/ask-user.md) 就权衡与您协商，并起草计划供您批准。

### 自定义计划工作流程

您可以安装或创建适合您工作流程的专业计划器。

#### Conductor

[Conductor] 专为规范驱动开发设计。它将工作组织成"轨道"并在项目的 `conductor/` 目录中存储持久工件：

- **自动化转换：** 通过 [`enter_plan_mode`](../tools/planning.md#1-enter_plan_mode-enterplanmode) 切换到只读模式。
- **简化决策：** 使用 [`ask_user`](../tools/ask-user.md) 进行架构选择。
- **维护项目上下文：** 使用[自定义计划目录和策略](#custom-plan-directory-and-policies)在项目目录中存储工件。
- **交接执行：** 通过 [`exit_plan_mode`](../tools/planning.md#2-exit_plan_mode-exitplanmode) 转换到实现。

#### 构建您自己的

由于计划模式建立在模块化构建块之上，您可以开发自己的自定义计划工作流程作为[扩展](../extensions/index.md)。通过利用核心工具和[自定义策略](#custom-policies)，您可以定义 Gemini CLI 如何为您的特定领域研究和存储计划。

要构建自定义计划工作流程，您可以使用：

- **工具使用：** 使用核心工具如 [`enter_plan_mode`](../tools/planning.md#1-enter_plan_mode-enterplanmode)、[`ask_user`](../tools/ask-user.md) 和 [`exit_plan_mode`](../tools/planning.md#2-exit_plan_mode-exitplanmode) 来管理研究和设计过程。
- **自定义：** 使用[自定义计划目录](#custom-plan-directory-and-policies)和[自定义策略](#custom-policies)设置您自己的存储位置和策略规则。

<!-- prettier-ignore -->
> [!TIP]
> 在构建您自己的自定义计划工作流程时，使用 [Conductor] 作为参考。

通过使用计划模式作为其执行环境，您的自定义方法可以在设计阶段强制执行只读安全性，同时受益于高推理模型路由。

## 自动模型路由

当使用[自动模型](../reference/configuration.md#model)时，Gemini CLI 根据任务的当前阶段自动优化[模型路由](../cli/telemetry.md#model-routing)：

1. **计划阶段：** 在计划模式时，CLI 将请求路由到高推理 **Pro** 模型以确保健壮的架构决策和高质量计划。
2. **实现阶段：** 一旦计划被批准并退出计划模式，CLI 检测到已批准计划的存在并自动切换到高速 **Flash** 模型。这在计划实现期间提供更快、更响应的体验。

此行为默认启用以提供质量和性能的最佳平衡。您可以在设置中禁用此自动切换：

```json
{
  "general": {
    "plan": {
      "modelRouting": false
    }
  }
}
```

## 清理

默认情况下，Gemini CLI 自动清理旧会话数据，包括所有关联的计划文件和任务跟踪器。

- **默认行为：** 会话（及其计划）保留 **30 天**。
- **配置：** 您可以通过 `/settings` 命令（搜索 **Session Retention**）或在 `settings.json` 文件中自定义此行为。有关更多详细信息，请参阅[会话保留](../cli/session-management.md#session-retention)。

手动删除也会删除所有关联的工件：

- **命令行：** 使用 `gemini --delete-session <index|id>`。
- **会话浏览器：** 按 `/resume`，导航到会话，然后按 `x`。

如果您使用[自定义计划目录](#custom-plan-directory-and-policies)，这些文件不会自动删除，必须手动管理。

## 非交互式执行

当在非交互式环境中运行 Gemini CLI（如无头脚本或 CI/CD 管道）时，计划模式针对自动化工作流程进行优化：

- **自动转换：** 策略引擎自动批准 `enter_plan_mode` 和 `exit_plan_mode` 工具，无需提示用户确认。
- **自动化实现：** 当退出计划模式执行计划时，Gemini CLI 自动切换到 [YOLO 模式](../reference/policy-engine.md#approval-modes)而不是标准默认模式。这允许 CLI 自动执行实现步骤，而不会因交互式工具批准而挂起。

**示例：**

```bash
gemini --approval-mode plan -p "Analyze telemetry and suggest improvements"
```

[`plan.toml`]: https://github.com/google-gemini/gemini-cli/blob/main/packages/core/src/policy/policies/plan.toml
[Conductor]: https://github.com/gemini-cli-extensions/conductor
[open an issue]: https://github.com/google-gemini/gemini-cli/issues