# Git Worktrees（实验性）

同时处理多个任务时，您可以使用 Git worktrees 为每个 Gemini 会话提供自己的代码库副本。Git worktrees 创建独立的工作目录，每个都有自己的文件和分支，同时共享相同的仓库历史。这可以防止一个会话中的更改与另一个冲突。

了解更多关于[会话管理](./session-management.md)的信息。

<!-- prettier-ignore -->
> [!NOTE]
> 这是一个实验性功能，目前正在积极开发中。您的反馈
> 对我们完善此功能非常宝贵。如果您有想法、建议或遇到问题：
>
> - 在 GitHub 上[提交 issue](https://github.com/google-gemini/gemini-cli/issues/new?template=bug_report.yml)。
> - 在 Gemini CLI 中使用 **/bug** 命令提交问题。

在官方 Git worktree [文档](https://git-scm.com/docs/git-worktree)中了解更多信息。

## 如何启用 Git worktrees

Git worktrees 是一个实验性功能。您必须使用 `/settings` 命令或手动编辑 `settings.json` 文件在设置中启用它们。

1. 使用 `/settings` 命令。
2. 搜索并将 **Enable Git Worktrees** 设为 `true`。

或者，将以下内容添加到 `settings.json`：

```json
{
  "experimental": {
    "worktrees": true
  }
}
```

## 如何使用 Git worktrees

使用 `--worktree`（`-w`）标志创建隔离的 worktree 并在其中启动 Gemini CLI。

- **使用特定名称启动：** 您传递的值成为目录名（在 `.gemini/worktrees/` 内）和分支名。

  ```bash
  gemini --worktree feature-search
  ```

- **使用随机名称启动：** 如果省略名称，Gemini 自动生成一个随机名称（例如 `worktree-a1b2c3d4`）。

  ```bash
  gemini --worktree
  ```

<!-- prettier-ignore -->
> [!NOTE]
> 记住根据项目设置在每个新 worktree 中初始化您的开发环境。
> 根据您的技术栈，这可能包括运行依赖安装（`npm install`、`yarn`）、
> 设置虚拟环境或遵循项目的标准构建过程。

## 如何退出 Git worktree 会话

当您退出 worktree 会话（使用 `/quit` 或 `Ctrl+C`）时，Gemini 保持 worktree 完整，这样您的工作不会丢失。这包括您未提交的更改（修改的文件、暂存的更改或未跟踪的文件）和您所做的任何新提交。

Gemini 优先考虑快速和安全退出：它**不会自动删除**您的 worktree 或分支。您负责在完成后手动清理 worktree。

退出时，Gemini 显示如何恢复工作或如何手动删除不再需要的 worktree 的说明。

## 在 Git worktree 中恢复工作

要在 worktree 中恢复会话，导航到 worktree 目录并使用 `--resume` 标志和会话 ID 启动 Gemini CLI：

```bash
cd .gemini/worktrees/feature-search
gemini --resume <session_id>
```

## 手动管理 Git worktrees

要更好地控制 worktree 位置和分支配置，或清理保留的 worktree，您可以直接使用 Git：

- **清理保留的 Git worktree：**
  ```bash
  git worktree remove .gemini/worktrees/feature-search --force
  git branch -D worktree-feature-search
  ```
- **手动创建 Git worktree：**
  ```bash
  git worktree add ../project-feature-search -b feature-search
  cd ../project-feature-search && gemini
  ```

[Open an issue]: https://github.com/google-gemini/gemini-cli/issues