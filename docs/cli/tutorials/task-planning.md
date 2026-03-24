# 使用待办事项规划任务

使用 Gemini CLI 的内置任务规划保持复杂工作的轨道。在本指南中，您将学习如何请求计划、逐步执行并通过待办事项列表监控进度。

## 前提条件

- 已安装并认证 Gemini CLI。
- 有一个复杂任务在心中（例如，多文件重构或新功能）。

## 为什么使用任务规划？

标准 LLM 的上下文窗口有限，可能在 10 轮代码生成后"忘记"原始目标。任务规划提供：

1. **可见性：** 您可以在 agent 开始之前确切看到它计划做什么。
2. **专注：** Agent 确切知道它现在正在处理哪个步骤。
3. **弹性：** 如果 agent 卡住，计划帮助它回到正轨。

## 如何请求计划

触发任务规划的最佳方式是明确要求。

**提示：**
`I want to migrate this project from JavaScript to TypeScript. Please make a plan first.`

Gemini 将分析您的代码库并使用 `write_todos` 工具生成结构化列表。

**示例计划：**

1. [ ] 创建 `tsconfig.json`。
2. [ ] 将 `.js` 文件重命名为 `.ts`。
3. [ ] 修复 `utils.js` 中的类型错误。
4. [ ] 修复 `server.js` 中的类型错误。
5. [ ] 验证构建通过。

## 如何审查和迭代

一旦计划生成，它会出现在您的 CLI 中。审查它。

- **缺少步骤？** 告诉 agent："You forgot to add a step for installing `@types/node`."
- **顺序错误？** 告诉 agent："Let's verify the build _after_ each file, not just at the end."

Agent 将动态更新待办事项列表。

## 如何执行计划

告诉 agent 继续。

**提示：** `Looks good. Start with the first step.`

当 agent 工作时，您会看到待办事项列表在输入框上方实时更新。

- **当前焦点：** 活动任务被高亮（例如 `[IN_PROGRESS] Create tsconfig.json`）。
- **进度：** 已完成的任务被标记为完成。

## 如何监控进度（`Ctrl+T`）

对于长时间运行的任务，完整的待办事项列表可能被隐藏以节省空间。您可以随时切换完整视图。

**操作：** 按 **Ctrl+T**。

这显示完整列表，包括待处理、进行中和已完成的项目。这是检查"还剩多少？"而不向上滚动的好方法。

## 如何处理意外更改

计划会改变。也许您在中途发现库不兼容。

**提示：**
`Actually, let's skip the 'server.js' refactor for now. It's too risky.`

Agent 将该任务标记为 `cancelled` 或移除它，并移动到下一个项目。这种动态调整是待办事项系统强大的原因——它是一个活动文档，而不是静态文本块。

## 下一步

- 探索[会话管理](session-management.md)以保存您的计划并明天完成它。
- 查看[待办事项工具参考](../../tools/todos.md)了解技术架构详情。
- 学习[记忆管理](memory-management.md)以持久化规划偏好（例如"始终先创建测试计划"）。