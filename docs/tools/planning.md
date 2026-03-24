# Gemini CLI 规划工具

规划工具让 Gemini CLI 切换到安全的只读"规划模式"，用于研究和规划复杂变更，并向用户发出计划完成的信号。

## 1. `enter_plan_mode` (EnterPlanMode)

`enter_plan_mode` 将 CLI 切换到规划模式。当您使用自然语言要求 agent"开始计划"时，通常会调用此工具。在此模式下，agent 被限制为只读工具，以便进行安全的探索和规划。

<!-- prettier-ignore -->
> [!NOTE]
> 当 CLI 处于 YOLO 模式时，此工具不可用。

- **工具名称：** `enter_plan_mode`
- **显示名称：** Enter Plan Mode
- **文件：** `enter-plan-mode.ts`
- **参数：**
  - `reason`（字符串，可选）：简短的原因说明 agent 为什么进入规划模式（例如，"开始复杂功能实现"）。
- **行为：**
  - 将 CLI 的批准模式切换为 `PLAN`。
  - 通知用户 agent 已进入规划模式。
- **输出（`llmContent`）：** 指示切换的消息，例如 `Switching to Plan mode.`
- **确认：** 是。提示用户确认进入规划模式。

## 2. `exit_plan_mode` (ExitPlanMode)

`exit_plan_mode` 表示规划阶段完成。它向用户呈现最终计划并请求批准开始实现。

- **工具名称：** `exit_plan_mode`
- **显示名称：** Exit Plan Mode
- **文件：** `exit-plan-mode.ts`
- **参数：**
  - `plan_path`（字符串，必需）：最终 Markdown 计划文件的路径。此文件必须位于项目的临时计划目录中（例如 `~/.gemini/tmp/<project>/plans/`）。
- **行为：**
  - 验证 `plan_path` 在允许的目录内，且文件存在并有内容。
  - 向用户呈现计划以供审查。
  - 如果用户批准计划：
    - 将 CLI 的批准模式切换为用户选择的批准模式（`DEFAULT` 或 `AUTO_EDIT`）。
    - 将计划标记为已批准实现。
  - 如果用户拒绝计划：
    - 保持在规划模式。
    - 将用户反馈返回给模型以完善计划。
- **输出（`llmContent`）：**
  - 批准时：指示计划已批准和新批准模式的消息。
  - 拒绝时：包含用户反馈的消息。
- **确认：** 是。显示最终计划并请求用户批准继续实现。