# 激活技能工具 (`activate_skill`)

`activate_skill` 工具让 Gemini CLI 在与您的请求相关时加载专业的过程知识和资源。

## 描述

技能是为特定工程任务（如审查代码或创建 pull request）设计的指令和工具包。Gemini CLI 使用此工具"激活"技能，为其提供针对该任务的详细指南和专门工具。

### 参数

`activate_skill` 接受一个参数：

- `name`（枚举，必需）：要激活的技能名称（例如 `code-reviewer`、`pr-creator` 或 `docs-writer`）。

## 用法

`activate_skill` 工具仅供 Gemini agent 使用。您不能手动调用此工具。

当 agent 识别任务与发现的技能匹配时，它请求激活该技能。激活后，agent 的行为由技能的特定指令引导，直到任务完成。

## 行为

Agent 使用此工具提供专业级帮助：

- **专业逻辑：** 技能包含复杂工作流的专家级程序。
- **动态能力：** 激活技能可以授予 agent 访问新的、任务特定工具的能力。
- **上下文意识：** 技能帮助 agent 专注于特定任务的最相关标准和约定。

## 下一步

- 了解如何 [使用 Agent 技能](../cli/skills.md)。
- 参阅 [创建 Agent 技能](../cli/creating-skills.md) 指南。