# 使用计划模式和模型引导处理复杂任务

架构复杂解决方案需要精确性。通过结合计划模式的结构化环境和模型引导的实时反馈，您可以指导 Gemini CLI 完成研究和设计阶段，确保最终实现计划完全符合您的需求。

<!-- prettier-ignore -->
> [!NOTE]
> 这是一个实验性功能，目前处于活跃开发中，
> 可能需要在 `/settings` 中启用。

## 前提条件

- 已安装并认证 Gemini CLI。
- 设置中启用了[计划模式](../plan-mode.md)。
- 设置中启用了[模型引导](../model-steering.md)。

## 为什么结合计划模式和模型引导？

[计划模式](../plan-mode.md)通常遵循线性路径：研究、提议和起草。添加模型引导让您：

1. **指导研究：** 如果 agent 查看错误的目录或遗漏关键依赖，纠正它。
2. **在起草过程中迭代：** 当 agent 还在编写计划时建议不同的架构模式。
3. **加快循环：** 避免等待完整的研究轮次完成后再提供关键上下文。

## 第一步：开始复杂任务

进入计划模式并开始需要研究的任务。

**提示：** `/plan I want to implement a new notification service using Redis.`

Gemini CLI 进入计划模式并开始研究您现有的代码库，以确定新服务应该放在哪里。

## 第二步：引导研究阶段

当您看到 agent 调用 `list_directory` 或 `grep_search` 等工具时，您可能意识到它缺少相关上下文。

**操作：** 当旋转器活动时，输入您的提示：
`"Don't forget to check packages/common/queues for the existing Redis config."`

**结果：** Gemini CLI 确认您的提示并立即将其纳入研究。您会看到它在下一轮中开始探索您建议的目录。

## 第三步：在轮次中优化设计

研究后，agent 开始起草实现计划。如果您注意到它提议的设计与您的目标不一致，引导它。

**操作：** 输入：
`"Actually, let's use a Publisher/Subscriber pattern instead of a simple queue for this service."`

**结果：** Agent 停止起草当前版本的计划，根据您的反馈重新评估设计，并开始使用 Pub/Sub 模式的新草稿。

## 第四步：批准并实现

一旦 agent 使用您的提示制定了完美的计划，审查最终的 `.md` 文件。

**操作：** 输入：`"Looks perfect. Let's start the implementation."`

Gemini CLI 退出计划模式并过渡到实现阶段。因为计划是通过您的反馈实时优化的，agent 现在可以更有信心、更少错误地执行每一步。

## 有效引导的技巧

- **要具体：** 不要说"do it differently"，尝试"use the existing `Logger` class in `src/utils`."
- **早期引导：** 在研究阶段提供反馈比等待最终计划起草更有效。
- **用于上下文：** 引导是提供阅读代码可能不明显知识的好方法（例如"We are planning to deprecate this module next month"）。

## 下一步

- 探索 [Agent Skills](../skills.md) 以在规划轮次中添加专业技能。
- 查看[模型引导参考](../model-steering.md)了解技术详情。