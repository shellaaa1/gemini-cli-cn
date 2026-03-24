# 模型引导（实验性）

模型引导让您在 Gemini CLI 主动执行任务时提供实时指导和反馈。这让您可以在不停止和重启 agent 的情况下纠正方向、添加缺失的上下文或跳过不必要的步骤。

<!-- prettier-ignore -->
> [!NOTE]
> 这是一个实验性功能，目前正在积极开发中，
> 可能需要在 `/settings` 下启用。

模型引导在复杂的[计划模式](./plan-mode.md)工作流程或长时间运行的子 agent 执行期间特别有用，您希望确保 agent 保持在正确的轨道上。

## 启用模型引导

模型引导是一个实验性功能，默认禁用。您可以使用 `/settings` 命令或更新 `settings.json` 文件来启用它。

1. 在 Gemini CLI 中输入 `/settings`。
2. 搜索 **Model Steering**。
3. 将值设为 **true**。

或者，将以下内容添加到 `settings.json`：

```json
{
  "experimental": {
    "modelSteering": true
  }
}
```

## 使用模型引导

当模型引导启用时，Gemini CLI 将您在 agent 工作时输入的任何文本视为引导提示。

1. 启动任务（例如 "Refactor the database service"）。
2. 当 agent 工作时（微调器可见），在输入框中输入您的反馈。
3. 按 **Enter**。

Gemini CLI 用简短消息确认您的提示，并将其直接注入模型在下一轮的上下文中。然后模型重新评估其当前计划并相应调整其行动。

### 常见用例

您可以使用引导提示以多种方式指导模型：

- **纠正路径：** "Actually, the utilities are in `src/common/utils`."
- **跳过步骤：** "Skip the unit tests for now and just focus on the implementation."
- **添加上下文：** "The `User` type is defined in `packages/core/types.ts`."
- **重定向工作：** "Stop searching the codebase and start drafting the plan now."
- **处理歧义：** "Use the existing `Logger` class instead of creating a new one."

## 工作原理

当您提交引导提示时，Gemini CLI 执行以下操作：

1. **立即确认：** 它使用小型快速模型生成一句话确认，让您知道提示已被接收。
2. **上下文注入：** 它在您的提示前添加一条内部指令，告诉主 agent：
   - 重新评估活动计划。
   - 分类更新（例如，作为新任务或额外上下文）。
   - 对受影响的任务应用最小差异更改。
3. **实时更新：** 提示在 agent 下一轮开始时传递给它，确保最及时的纠正。

## 下一步

- 使用[计划模式](./plan-mode.md)处理复杂任务。
- 构建自定义 [Agent Skills](./skills.md)。