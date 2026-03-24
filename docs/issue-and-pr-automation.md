# 自动化和分类流程

本文档详细概述了我们用于管理和分类 issue 和 pull request 的自动化流程。我们的目标是提供及时的反馈，并确保贡献被高效地审查和整合。了解这些自动化将帮助您作为贡献者知道可以期待什么以及如何最好地与我们的仓库机器人交互。

## 指导原则：Issue 和 Pull Request

首先，几乎每个 Pull Request (PR) 都应该链接到相应的 Issue。Issue 描述"什么"和"为什么"（bug 或功能），而 PR 是"如何"（实现）。这种分离帮助我们跟踪工作、优先排序功能并维护清晰的历史上下文。我们的自动化围绕这一原则构建。

<!-- prettier-ignore -->
> [!NOTE]
> 标记为"🔒Maintainers only"的 Issue 保留给项目维护者。
> 我们不接受与这些 issue 相关的 pull request。

---

## 详细自动化工作流

以下是我们仓库中运行的特定自动化工作流的详细说明。

### 1. 当您打开 issue 时：`Automated Issue Triage`

这是您创建 issue 时将交互的第一个机器人。它的工作是执行初始分析并应用正确的标签。

- **工作流文件**：`.github/workflows/gemini-automated-issue-triage.yml`
- **运行时机**：issue 创建或重新打开后立即运行。
- **执行内容**：
  - 它使用 Gemini 模型根据详细的指南分析 issue 的标题和正文。
  - **应用一个 `area/*` 标签**：将 issue 分类到项目的功能区域（例如 `area/ux`、`area/models`、`area/platform`）。
  - **应用一个 `kind/*` 标签**：识别 issue 类型（例如 `kind/bug`、`kind/enhancement`、`kind/question`）。
  - **应用一个 `priority/*` 标签**：根据描述的影响从 P0（关键）到 P3（低）分配优先级。
  - **可能应用 `status/need-information`**：如果 issue 缺少关键细节（如日志或复现步骤），它将被标记为需要更多信息。
  - **可能应用 `status/need-retesting`**：如果 issue 引用的 CLI 版本超过六个版本旧，它将被标记为需要在当前版本上重新测试。
- **您应该做什么**：
  - 尽可能完整地填写 issue 模板。您提供的细节越多，分类就越准确。
  - 如果添加了 `status/need-information` 标签，请在评论中提供所请求的详细信息。

### 2. 当您打开 pull request 时：`Continuous Integration (CI)`

此工作流确保所有更改在合并前符合我们的质量标准。

- **工作流文件**：`.github/workflows/ci.yml`
- **运行时机**：每次推送到 pull request 时运行。
- **执行内容**：
  - **Lint**：检查您的代码是否符合我们项目的格式和风格规则。
  - **Test**：在 macOS、Windows 和 Linux 上以及多个 Node.js 版本上运行我们完整的自动化测试套件。这是 CI 过程中最耗时的部分。
  - **发布覆盖率评论**：所有测试成功通过后，机器人将在您的 PR 上发布评论。此评论提供了您的更改被测试覆盖情况的摘要。
- **您应该做什么**：
  - 确保所有 CI 检查通过。一切成功时，您的提交旁边会出现绿色对勾 ✅。
  - 如果检查失败（红色"X" ❌），点击失败检查旁边的"Details"链接查看日志，识别问题并推送修复。

### 3. Pull request 的持续分类：`PR Auditing and Label Sync`

此工作流定期运行以确保所有开放的 PR 正确链接到 issue 并具有一致的标签。

- **工作流文件**：`.github/workflows/gemini-scheduled-pr-triage.yml`
- **运行时机**：每 15 分钟在所有开放的 pull request 上运行。
- **执行内容**：
  - **检查链接的 issue**：机器人扫描您的 PR 描述中将其链接到 issue 的关键字（例如 `Fixes #123`、`Closes #456`）。
  - **添加 `status/need-issue`**：如果未找到链接的 issue，机器人将在您的 PR 上添加 `status/need-issue` 标签。这是需要创建并链接 issue 的明确信号。
  - **同步标签**：如果 _存在_ 链接的 issue，机器人确保 PR 的标签与 issue 的标签完全匹配。它将添加任何缺失的标签并删除任何不应该存在的标签，如果存在 `status/need-issue` 标签也会删除。
- **您应该做什么**：
  - **始终将您的 PR 链接到 issue。** 这是最重要的一步。在您的 PR 描述中添加类似 `Resolves #<issue-number>` 的一行。
  - 这将确保您的 PR 被正确分类并顺利通过审查流程。

### 4. Issue 的持续分类：`Scheduled Issue Triage`

这是一个备用工作流，确保没有 issue 被分类流程遗漏。

- **工作流文件**：`.github/workflows/gemini-scheduled-issue-triage.yml`
- **运行时机**：每小时在所有开放的 issue 上运行。
- **执行内容**：
  - 它主动查找没有任何标签或仍有 `status/need-triage` 标签的 issue。
  - 然后它触发与初始分类机器人相同的强大基于 Gemini 的分析来应用正确的标签。
- **您应该做什么**：
  - 您通常不需要做任何事情。此工作流是一个安全网，确保每个 issue 最终都被分类，即使初始分类失败。

### 5. 自动取消非活跃贡献者的分配：`Unassign Inactive Issue Assignees`

为了保持开放的 `help wanted` issue 列表对所有贡献者开放，此工作流自动移除在分配后 **7 天**内未打开链接 pull request 的**外部贡献者**。维护者、组织成员和具有写入权限或更高级别的仓库协作者始终豁免，永远不会被自动取消分配。

- **工作流文件**：`.github/workflows/unassign-inactive-assignees.yml`
- **运行时机**：每天 UTC 09:00，可以手动触发，带有可选的 `dry_run` 模式。
- **执行内容**：
  1. 查找每个标记为 `help wanted` 且至少有一个分配者的开放 issue。
  2. 识别特权用户（团队成员、具有写入+权限的仓库协作者、维护者）并完全跳过他们。
  3. 对于每个剩余的（外部）分配者，它读取 issue 的时间线以确定：
     - 他们被分配的确切日期（使用 `assigned` 时间线事件）。
     - 他们是否已打开已链接/交叉引用到 issue 的 PR。
  4. 获取每个交叉引用的 PR 以验证它**准备好审查**：开放且非草稿，或已合并。草稿 PR 不计入。
  5. 如果分配者已被分配 **超过 7 天**且未找到符合条件的 PR，他们将自动被取消分配，并发布评论说明原因和如何重新认领 issue。
  6. 有非草稿、开放或已合并的 PR 链接到 issue 的分配者**永远不会**被此工作流取消分配。
- **您应该做什么**：
  - **打开真正的 PR，而不是草稿**：在分配后的 7 天内，打开准备好审查的 PR，并在描述中包含 `Fixes #<issue-number>`。草稿 PR 不满足要求，不会阻止自动取消分配。
  - **如果被错误取消分配，重新分配自己**：在 issue 上评论 `/assign` 再次分配自己。
  - **如果您无法继续处理 issue，取消自己的分配**，通过评论 `/unassign`，以便其他贡献者可以立即接手。

### 6. 发布自动化

此工作流处理打包和发布 Gemini CLI 新版本的过程。

- **工作流文件**：`.github/workflows/release-manual.yml`
- **运行时机**：按每日计划运行用于"nightly"发布，手动运行用于官方补丁/次要版本发布。
- **执行内容**：
  - 自动构建项目、提升版本号并将包发布到 npm。
  - 在 GitHub 上创建相应的 release 并生成 release 说明。
- **您应该做什么**：
  - 作为贡献者，您不需要为此流程做任何事情。一旦您的 PR 合并到 `main` 分支，您可以确信您的更改将包含在下一个 nightly 发布中。

我们希望这个详细的概述对您有帮助。如果您对我们的自动化或流程有任何疑问，请随时提问！