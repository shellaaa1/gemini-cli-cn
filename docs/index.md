# Gemini CLI 文档

Gemini CLI 将 Gemini 模型的强大功能直接带入您的终端。使用它来理解代码、自动化任务，并结合本地项目上下文构建工作流。

## 安装

```bash
npm install -g @google/gemini-cli
```

## 入门指南

快速上手 Gemini CLI。

- **[快速入门](./get-started/index.md)：** 您与 Gemini CLI 的第一次会话。
- **[安装](./get-started/installation.md)：** 如何在您的系统上安装 Gemini CLI。
- **[身份验证](./get-started/authentication.md)：** 个人和企业账户的设置说明。
- **[示例](./get-started/examples.md)：** Gemini CLI 实际应用的示例。
- **[CLI 速查表](./cli/cli-reference.md)：** 常用命令和选项的快速参考。
- **[Gemini CLI 上的 Gemini 3](./get-started/gemini-3.md)：** 了解 Gemini CLI 中的 Gemini 3 支持。

## 使用 Gemini CLI

日常开发工作流的用户指南和教程。

- **[文件管理](./cli/tutorials/file-management.md)：** 如何处理本地文件和目录。
- **[Agent 技能入门](./cli/tutorials/skills-getting-started.md)：** 开始使用专业技能。
- **[管理上下文和记忆](./cli/tutorials/memory-management.md)：** 管理持久化指令和事实。
- **[执行 Shell 命令](./cli/tutorials/shell-commands.md)：** 安全地执行系统命令。
- **[管理会话和历史](./cli/tutorials/session-management.md)：** 恢复、管理和回退对话。
- **[使用待办事项规划任务](./cli/tutorials/task-planning.md)：** 在复杂工作流中使用待办事项。
- **[网页搜索和获取](./cli/tutorials/web-tools.md)：** 从网页搜索和获取内容。
- **[设置 MCP 服务器](./cli/tutorials/mcp-setup.md)：** 设置 MCP 服务器。
- **[自动化任务](./cli/tutorials/automation.md)：** 自动化任务。

## 功能特性

Gemini CLI 各功能的技术文档。

- **[扩展](./extensions/index.md)：** 使用新工具和功能扩展 Gemini CLI。
- **[Agent 技能](./cli/skills.md)：** 使用专门的 agent 处理特定任务。
- **[检查点](./cli/checkpointing.md)：** 自动会话快照。
- **[无头模式](./cli/headless.md)：** 编程和脚本接口。
- **[钩子](./hooks/index.md)：** 使用脚本自定义 Gemini CLI 行为。
- **[IDE 集成](./ide-integration/index.md)：** 将 Gemini CLI 与您喜爱的 IDE 集成。
- **[MCP 服务器](./tools/mcp-server.md)：** 连接和使用远程 agent。
- **[模型路由](./cli/model-routing.md)：** 自动故障转移弹性。
- **[模型选择](./cli/model.md)：** 选择最适合您需求的模型。
- **[规划模式 🔬](./cli/plan-mode.md)：** 使用安全的只读模式规划复杂变更。
- **[子 Agent 🔬](./core/subagents.md)：** 使用专门的 agent 处理特定任务。
- **[远程子 Agent 🔬](./core/remote-agents.md)：** 连接和使用远程 agent。
- **[回退](./cli/rewind.md)：** 回退和重放会话。
- **[沙箱](./cli/sandbox.md)：** 隔离工具执行。
- **[设置](./cli/settings.md)：** 完整配置参考。
- **[遥测](./cli/telemetry.md)：** 使用量和性能指标详情。
- **[Token 缓存](./cli/token-caching.md)：** 性能优化。

## 配置

Gemini CLI 的设置和自定义选项。

- **[自定义命令](./cli/custom-commands.md)：** 个性化快捷方式。
- **[企业配置](./cli/enterprise.md)：** 专业环境控制。
- **[忽略文件 (.geminiignore)](./cli/gemini-ignore.md)：** 排除模式参考。
- **[模型配置](./cli/generation-settings.md)：** 微调生成参数，如温度和思考预算。
- **[项目上下文 (GEMINI.md)](./cli/gemini-md.md)：** 上下文文件的技术层级。
- **[系统提示覆盖](./cli/system-prompt.md)：** 指令替换逻辑。
- **[主题](./cli/themes.md)：** UI 个性化技术指南。
- **[受信任文件夹](./cli/trusted-folders.md)：** 安全权限逻辑。

## 参考

深度技术文档和 API 规范。

- **[命令参考](./reference/commands.md)：** 详细的斜杠命令指南。
- **[配置参考](./reference/configuration.md)：** 设置和环境变量。
- **[键盘快捷键](./reference/keyboard-shortcuts.md)：** 生产力技巧。
- **[记忆导入处理器](./reference/memport.md)：** Gemini CLI 如何处理来自各种来源的记忆。
- **[策略引擎](./reference/policy-engine.md)：** 细粒度执行控制。
- **[工具参考](./reference/tools.md)：** 关于工具如何定义、注册和使用的信息。

## 资源

支持、发布历史和法律信息。

- **[常见问题](./resources/faq.md)：** 常见问题解答。
- **[配额和定价](./resources/quota-and-pricing.md)：** 限制和计费详情。
- **[条款和隐私](./resources/tos-privacy.md)：** 官方通知和条款。
- **[故障排除](./resources/troubleshooting.md)：** 常见问题和解决方案。
- **[卸载](./resources/uninstall.md)：** 如何卸载 Gemini CLI。

## 开发

- **[贡献指南](/docs/contributing)：** 如何为 Gemini CLI 做贡献。
- **[集成测试](./integration-tests.md)：** 运行集成测试。
- **[Issue 和 PR 自动化](./issue-and-pr-automation.md)：** Issue 和 Pull Request 的自动化。
- **[本地开发](./local-development.md)：** 设置本地开发环境。
- **[NPM 包结构](./npm.md)：** NPM 包的结构。

## 发布

- **[发布说明](./changelogs/index.md)：** 所有版本的发布说明。
- **[稳定版](./changelogs/latest.md)：** 最新的稳定版本。
- **[预览版](./changelogs/preview.md)：** 最新的预览版本。