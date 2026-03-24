# 待办事项工具 (`write_todos`)

`write_todos` 工具允许 Gemini agent 为多步骤请求维护内部子任务列表。

## 技术参考

Agent 使用此工具管理其执行计划并向 CLI 界面提供进度更新。

### 参数

- `todos`（对象数组，必需）：完整的任务列表。每个对象包括：
  - `description`（字符串）：任务的技术描述。
  - `status`（枚举）：`pending`、`in_progress`、`completed`、`cancelled` 或 `blocked`。

## 技术行为

- **界面**：更新 CLI 输入提示上方的进度指示器。
- **排他性**：任何时候只能将一个任务标记为 `in_progress`。
- **持久性**：Todo 状态作用域限定在当前会话。
- **交互**：用户可以使用 **Ctrl+T** 切换完整列表视图。

## 使用场景

- 将复杂功能实现分解为可管理的步骤。
- 协调多文件重构任务。
- 在长时间运行的任务期间提供 agent 当前关注点的可见性。

## 下一步

- 按照 [任务规划教程](../cli/tutorials/task-planning.md) 了解使用详情。
- 了解 [会话管理](../cli/session-management.md) 了解上下文。