# 预览版本：v0.35.0-preview.2

发布日期：2026 年 3 月 19 日

我们的预览版本包含最新、新增和实验性的功能。此版本可能不如我们的[最新每周版本](latest.md)稳定。

要安装预览版本：

```
npm install -g @google/gemini-cli@preview
```

## 亮点

- **子 Agent 和架构增强**：启用子 agent 并为子 agent 工具隔离奠定基础。为远程 A2A 子 agent 添加了代理路由支持，并集成 `SandboxManager` 来沙箱化所有进程生成工具。
- **CLI 和 UI 改进**：引入可自定义的键盘快捷键和字面字符按键绑定支持。添加了缺失的 vim 模式移动和 CJK 输入支持。启用代码分割和延迟 UI 加载以提高性能。
- **上下文和工具优化**：JIT 上下文加载现在默认启用，并具有项目记忆去重功能。引入模型驱动的并行工具调度器，允许安全工具并发执行。
- **安全和扩展**：为扩展更新实现加密完整性验证，添加 `disableAlwaysAllow` 设置以防止自动批准，增强安全性。
- **计划模式和 Web Fetch 更新**：为计划模式中的多选 AskUser 问题添加"以上所有"选项。为 `web_fetch` 工具推出第一阶段和第二阶段安全性和一致性改进。

## 更改内容

- feat(cli): customizable keyboard shortcuts by @scidomino in [#21945](https://github.com/google-gemini/gemini-cli/pull/21945)
- feat(ui): add missing vim mode motions (X, ~, r, f/F/t/T, df/dt and friends) by @aanari in [#21932](https://github.com/google-gemini/gemini-cli/pull/21932)
- feat(cli): support literal character keybindings and extended Kitty protocol keys by @scidomino in [#21972](https://github.com/google-gemini/gemini-cli/pull/21972)
- feat(ui): add vim yank/paste (y/p/P) with unnamed register by @aanari in [#22026](https://github.com/google-gemini/gemini-cli/pull/22026)
- feat(core): implement SandboxManager interface and config schema by @galz10 in [#21774](https://github.com/google-gemini/gemini-cli/pull/21774)
- feat(cli): allow safe tools to execute concurrently while agent is busy by @spencer426 in [#21988](https://github.com/google-gemini/gemini-cli/pull/21988)
- feat(core): implement model-driven parallel tool scheduler by @abhipatel12 in [#21933](https://github.com/google-gemini/gemini-cli/pull/21933)
- feat(security): add disableAlwaysAllow setting to disable auto-approvals by @galz10 in [#21941](https://github.com/google-gemini/gemini-cli/pull/21941)
- feat(extensions): implement cryptographic integrity verification for extension updates by @ehedlund in [#21772](https://github.com/google-gemini/gemini-cli/pull/21772)
- feat: enable subagents by @abhipatel12 in [#22386](https://github.com/google-gemini/gemini-cli/pull/22386)
- feat(plan): add 'All the above' option to multi-select AskUser questions by @Adib234 in [#22365](https://github.com/google-gemini/gemini-cli/pull/22365)
- feat(config): enable JIT context loading by default by @SandyTao520 in [#22736](https://github.com/google-gemini/gemini-cli/pull/22736)

**完整更新日志**：https://github.com/google-gemini/gemini-cli/compare/v0.34.0-preview.4...v0.35.0-preview.2