# 发布信心策略

本文档概述了 Gemini CLI 每次发布获得信心的策略。它作为发布管理者的检查清单和质量门控，确保我们发布高质量的产品。

## 目标

基于自动化信号、手动验证和数据的综合评估，以高度信心回答"此版本是否 _真正_ 准备好供用户使用？"这个问题。

## 级别 1：自动化门控（必须通过）

这些是基线要求。如果其中任何一项失败，则不能发布。

### 1. CI/CD 健康

`.github/workflows/ci.yml` 中的所有工作流必须在 `main` 分支（用于 nightly）或发布分支（用于 preview/stable）上通过。

- **平台：** 测试必须在 **Linux 和 macOS** 上通过。

<!-- prettier-ignore -->
> [!NOTE]
> Windows 测试目前以 `continue-on-error: true` 运行。虽然此处的失败在技术上不会阻止发布，但应该进行调查。

- **检查项：**
  - **Linting：** 无 linting 错误（ESLint、Prettier 等）。
  - **类型检查：** 无 TypeScript 错误。
  - **单元测试：** `packages/core` 和 `packages/cli` 中的所有单元测试必须通过。
  - **构建：** 项目必须成功构建和打包。

### 2. 端到端 (E2E) 测试

`.github/workflows/chained_e2e.yml` 中的所有工作流必须通过。

- **平台：** **Linux、macOS 和 Windows**。
- **沙箱：** 测试必须在 Linux 上同时通过 `sandbox:none` 和 `sandbox:docker`。

### 3. 部署后冒烟测试

发布到 npm 后，`smoke-test.yml` 工作流运行。这必须通过以确认包可安装且二进制文件可执行。

- **命令：** `npx -y @google/gemini-cli@<tag> --version` 必须正确返回版本号且无错误。
- **平台：** 当前在 `ubuntu-latest` 上运行。

## 级别 2：手动验证和内部使用测试

自动化测试无法捕捉所有问题，特别是用户体验问题。

### 1. 通过 `preview` 标签进行内部使用测试

每周发布节奏将代码从 `main` -> `nightly` -> `preview` -> `stable` 推广。

- **要求：** `preview` 发布必须被维护者使用至少 **一周**，然后才能推广到 `stable`。
- **操作：** 维护者应在本地安装预览版本：
  ```bash
  npm install -g @google/gemini-cli@preview
  ```
- **目标：** 在回归和用户体验问题影响广大用户之前，在日常使用中发现它们。

### 2. 关键用户旅程 (CUJ) 检查清单

在将 `preview` 发布推广到 `stable` 之前，发布管理者必须手动运行此检查清单。

- **设置：**
  - [ ] 卸载任何现有的全局版本：
        `npm uninstall -g @google/gemini-cli`
  - [ ] 清除 npx 缓存（可选但推荐）：`npm cache clean --force`
  - [ ] 安装预览版本：`npm install -g @google/gemini-cli@preview`
  - [ ] 验证版本：`gemini --version`

- **身份验证：**
  - [ ] 在交互模式下运行 `/auth` 并验证所有登录流程正常：
    - [ ] 使用 Google 登录
    - [ ] API Key
    - [ ] Vertex AI

- **基本提示：**
  - [ ] 运行 `gemini "给我讲个笑话"` 并验证得到合理的响应。
  - [ ] 在交互模式下运行：`gemini`。提出后续问题以测试上下文。

- **管道输入：**
  - [ ] 运行 `echo "总结这个" | gemini` 并验证它处理 stdin。

- **上下文管理：**
  - [ ] 在交互模式下，使用 `@file` 将本地文件添加到上下文。询问关于它的问题。

- **设置：**
  - [ ] 在交互模式下运行 `/settings` 并进行修改
  - [ ] 验证设置已更改

- **函数调用：**
  - [ ] 在交互模式下，要求 gemini "创建一个名为 hello.md 的文件，内容为 'hello world'" 并验证文件正确创建。

如果任何 CUJ 失败，则在向 `preview` 频道应用补丁之前，不能发布。

### 3. 发布前 Bug Bash（一级和二级发布）

对于高影响发布，需要进行有组织的 bug bash 以确保更高质量，并在更广泛的环境和用例中发现问题。

**层级定义：**

- **一级：** 行业重大新闻 🚀
- **二级：** 对用户重要的新闻 📣
- **三级：** 相关，但非颠覆性的 💡
- **四级：** Bug 修复 ⚒️

**要求：**

必须在任何一级或二级发布前至少 **72 小时** 安排 bug bash。

**经验法则：**

对于涉及以下内容的任何发布，应考虑进行 bug bash：

- 博客文章
- 协调的社交媒体公告
- 媒体关系或新闻传播
- "Turbo" 发布活动

## 级别 3：遥测和数据审查

### 仪表板健康

- [ ] 转到 `go/gemini-cli-dash`。
- [ ] 导航到"Tool Call"标签页。
- [ ] 验证您想要推广的发布没有错误激增。

### 模型评估

- [ ] 导航到 `go/gemini-cli-offline-evals-dash`。
- [ ] 确保您想要推广的发布的定期运行在平均评估运行范围内。

## "通过/不通过"决策

在触发 `Release: Promote` 工作流将 `preview` 移至 `stable` 之前：

1. [ ] **级别 1：** 对应当前 `preview` 标签的提交的 CI 和 E2E 工作流为绿色。
2. [ ] **级别 2：** `preview` 版本已发布一周，且 CUJ 检查清单已由发布管理者成功完成。未报告阻塞问题。
3. [ ] **级别 3：** 仪表板健康和模型评估检查已完成，未显示回归。

如果所有检查都通过，则继续推广。