# 最新稳定版本：v0.34.0

发布日期：2026 年 3 月 17 日

对于大多数用户，我们的最新稳定版本是推荐版本。使用以下命令安装最新稳定版本：

```
npm install -g @google/gemini-cli
```

## 亮点

- **计划模式默认启用**：综合规划能力现在默认启用，允许更好的结构化任务管理和执行。
- **增强的沙箱功能**：添加了原生 gVisor (runsc) 沙箱支持以及实验性 LXC 容器沙箱，提供更健壮和隔离的执行环境。
- **改进的循环检测和恢复**：实现了迭代循环检测和模型反馈机制，防止 CLI 陷入重复操作。
- **可自定义的 UI 元素**：您现在可以使用新的 `/footer` 命令配置自定义页脚，并享受标准化的语义焦点颜色以获得更好的历史可见性。
- **广泛的子 Agent 更新**：跟踪器可视化工具、后台进程日志记录和工具执行场景中模型更广泛的后备支持等方面的改进。

## 更改内容

- feat(cli): add chat resume footer on session quit by @lordshashank in [#20667](https://github.com/google-gemini/gemini-cli/pull/20667)
- Support bold and other styles in svg snapshots by @jacob314 in [#20937](https://github.com/google-gemini/gemini-cli/pull/20937)
- fix(core): increase A2A agent timeout to 30 minutes by @adamfweidman in [#21028](https://github.com/google-gemini/gemini-cli/pull/21028)
- feat(ui): standardize semantic focus colors and enhance history visibility by @keithguerin in [#20745](https://github.com/google-gemini/gemini-cli/pull/20745)
- feat(core): Add tracker CRUD tools & visualization by @anj-s in [#19489](https://github.com/google-gemini/gemini-cli/pull/19489)
- feat(sandbox): add experimental LXC container sandbox support by @h30s in [#20735](https://github.com/google-gemini/gemini-cli/pull/20735)
- feat(loop-reduction): implement iterative loop detection and model feedback by @aishaneeshah in [#20763](https://github.com/google-gemini/gemini-cli/pull/20763)
- feat(cli): add custom footer configuration via `/footer` by @jackwotherspoon in [#19001](https://github.com/google-gemini/gemini-cli/pull/19001)
- feat(cli): add native gVisor (runsc) sandboxing support by @Zheyuan-Lin in [#21062](https://github.com/google-gemini/gemini-cli/pull/21062)
- feat(plan): enable Plan Mode by default by @jerop in [#21713](https://github.com/google-gemini/gemini-cli/pull/21713)
- feat(cli): implement /upgrade command by @sehoon38 in [#21511](https://github.com/google-gemini/gemini-cli/pull/21511)

**完整更新日志**：https://github.com/google-gemini/gemini-cli/compare/v0.33.2...v0.34.0