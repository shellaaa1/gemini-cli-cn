# Agent 技能

Agent 技能允许您用专门的专业知识、程序化工作流和任务特定资源扩展 Gemini CLI。基于 [Agent Skills](https://agentskills.io) 开放标准，"技能"是一个自包含目录，将指令和资产打包成可发现的能力。

## 概述

与提供持久工作区范围背景的一般上下文文件（[`GEMINI.md`](./gemini-md.md)）不同，技能代表**按需专业知识**。这允许 Gemini 维护庞大的专业能力库——如安全审计、云部署或代码库迁移——而不会使模型的即时上下文窗口混乱。

Gemini 根据您的请求和技能描述自主决定何时使用技能。当识别到相关技能时，模型使用 `activate_skill` 工具"引入"完成任务所需的完整指令和资源。

## 主要好处

- **共享专业知识：** 将复杂工作流（如特定团队的 PR 审查流程）打包成任何人都可以使用的文件夹。
- **可重复工作流：** 通过提供程序化框架，确保复杂的多步骤任务一致执行。
- **资源打包：** 将脚本、模板或示例数据与指令一起包含，使 agent 拥有所需的一切。
- **渐进式披露：** 最初只加载技能元数据（名称和描述）。详细指令和资源仅在模型显式激活技能时披露，节省上下文 token。

## 技能发现层级

Gemini CLI 从三个主要位置发现技能：

1. **工作区技能**：位于 `.gemini/skills/` 或 `.agents/skills/` 别名。工作区技能通常提交到版本控制并与团队共享。
2. **用户技能**：位于 `~/.gemini/skills/` 或 `~/.agents/skills/` 别名。这些是在所有工作区都可用的个人技能。
3. **扩展技能**：打包在已安装[扩展](../extensions/index.md)中的技能。

**优先级：** 如果多个技能共享相同名称，高优先级位置覆盖低优先级位置：**工作区 > 用户 > 扩展**。

在同一层级（用户或工作区）内，`.agents/skills/` 别名优先于 `.gemini/skills/` 目录。此通用别名为管理跨不同 AI agent 工具兼容的 agent 特定专业知识提供直观路径。

## 管理技能

### 在交互会话中

使用 `/skills` 斜杠命令查看和管理可用的专业知识：

- `/skills list`（默认）：显示所有发现的技能及其状态。
- `/skills link <path>`：通过符号链接从本地目录链接 agent 技能。
- `/skills disable <name>`：阻止使用特定技能。
- `/skills enable <name>`：重新启用已禁用的技能。
- `/skills reload`：从所有层级刷新发现的技能列表。

<!-- prettier-ignore -->
> [!NOTE]
> `/skills disable` 和 `/skills enable` 默认为 `user` 范围。使用 `--scope workspace` 管理工作区特定设置。

### 从终端

`gemini skills` 命令提供管理工具：

```bash
# 列出所有发现的技能
gemini skills list

# 通过符号链接从本地目录链接 agent 技能
# 发现技能（SKILL.md 或 */SKILL.md）并在 ~/.gemini/skills（或 ~/.agents/skills）中创建符号链接
gemini skills link /path/to/my-skills-repo

# 链接到工作区范围（.gemini/skills 或 .agents/skills）
gemini skills link /path/to/my-skills-repo --scope workspace

# 从 Git 仓库、本地目录或压缩技能文件（.skill）安装技能
# 默认使用用户范围（~/.gemini/skills 或 ~/.agents/skills）
gemini skills install https://github.com/user/repo.git
gemini skills install /path/to/local/skill
gemini skills install /path/to/local/my-expertise.skill

# 使用 --path 从单体仓库或子目录安装特定技能
gemini skills install https://github.com/my-org/my-skills.git --path skills/frontend-design

# 安装到工作区范围（.gemini/skills 或 .agents/skills）
gemini skills install /path/to/skill --scope workspace

# 按名称卸载技能
gemini skills uninstall my-expertise --scope workspace

# 启用技能（全局）
gemini skills enable my-expertise

# 禁用技能。可以使用 --scope 指定工作区或用户（默认为工作区）
gemini skills disable my-expertise --scope workspace
```

## 工作原理

1. **发现**：会话开始时，Gemini CLI 扫描发现层级并将所有启用技能的名称和描述注入系统提示。
2. **激活**：当 Gemini 识别到与技能描述匹配的任务时，它调用 `activate_skill` 工具。
3. **同意**：您将在 UI 中看到确认提示，详细说明技能的名称、目的以及它将获得访问权限的目录路径。
4. **注入**：在您批准后：
   - `SKILL.md` 正文和文件夹结构被添加到对话历史。
   - 技能目录被添加到 agent 的允许文件路径，授予其读取任何打包资产的权限。
5. **执行**：模型在激活的专业知识下继续。它被指示在合理范围内优先考虑技能的程序化指导。

### 技能激活

一旦技能被激活（通常由 Gemini 识别与技能描述匹配的任务并经您批准），其专门指令和资源被加载到 agent 的上下文中。技能保持活动状态，其指导在会话期间被优先考虑。

## 创建您自己的技能

要创建您自己的技能，请参阅 [创建 Agent 技能](./creating-skills.md) 指南。