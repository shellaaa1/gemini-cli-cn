# 会话管理

会话管理保存您的对话历史，以便您可以从上次停下的地方继续工作。使用这些功能查看过去的交互、管理不同项目的历史，并配置数据保留时间。

## 自动保存

您的会话历史在与模型交互时自动记录。此后台过程确保即使您中断会话，您的工作也会被保存。

- **保存内容：** 完整的对话历史，包括：
  - 您的提示和模型的响应。
  - 所有工具执行（输入和输出）。
  - Token 使用统计（输入、输出、缓存等）。
  - 助手思考和推理摘要（如果可用）。
- **位置：** 会话存储在 `~/.gemini/tmp/<project_hash>/chats/`，其中 `<project_hash>` 是基于项目根目录的唯一标识符。
- **范围：** 会话是项目特定的。切换到不同项目的目录会切换到该项目的会话历史。

## 恢复会话

您可以恢复以前的会话以继续对话，恢复所有先前的上下文。通过命令行标志和交互式浏览器支持恢复。

### 从命令行

启动 Gemini CLI 时，使用 `--resume`（或 `-r`）标志加载现有会话。

- **恢复最新：**

  ```bash
  gemini --resume
  ```

  这会立即加载最近的会话。

- **按索引恢复：** 首先列出可用会话（参见[列出会话](#listing-sessions)），然后使用索引号：

  ```bash
  gemini --resume 1
  ```

- **按 ID 恢复：** 您也可以提供完整的会话 UUID：
  ```bash
  gemini --resume a1b2c3d4-e5f6-7890-abcd-ef1234567890
  ```

### 从交互界面

CLI 运行时，使用 `/resume` 斜杠命令打开 **Session Browser**：

```text
/resume
```

在斜杠补全中输入 `/resume`（或 `/chat`）时，命令分组在标题分隔符下：

- `-- auto --`（会话浏览器）
  - `list` 可选择并打开会话浏览器
- `-- checkpoints --`（手动标记的检查点命令）

唯一前缀如 `/resum` 和 `/cha` 解析到同一分组菜单。

Session Browser 提供交互式界面，您可以在其中执行以下操作：

- **浏览：** 滚动浏览过去的会话列表。
- **预览：** 查看会话日期、消息数和第一个用户提示等详细信息。
- **搜索：** 按 `/` 进入搜索模式，然后输入以按 ID 或内容过滤会话。
- **选择：** 按 **Enter** 恢复所选会话。
- **Esc：** 按 **Esc** 退出 Session Browser。

### 手动聊天检查点

对于会话内的命名分支点，使用聊天检查点：

```text
/resume save decision-point
/resume list
/resume resume decision-point
```

兼容性别名：

- `/chat ...` 适用于相同命令。
- `/resume checkpoints ...` 在迁移期间也保持支持。

## 使用 Git worktree 进行并行会话

同时处理多个任务时，您可以使用 [Git worktrees](./git-worktrees.md) 为每个 Gemini 会话提供自己的代码库副本。这可以防止一个会话中的更改与另一个冲突。

## 管理会话

您可以列出和删除会话以保持历史有序并管理磁盘空间。

### 列出会话

要从命令行查看当前项目所有可用会话的列表，使用 `--list-sessions` 标志：

```bash
gemini --list-sessions
```

输出示例：

```text
Available sessions for this project (3):

  1. Fix bug in auth (2 days ago) [a1b2c3d4]
  2. Refactor database schema (5 hours ago) [e5f67890]
  3. Update documentation (Just now) [abcd1234]
```

### 删除会话

您可以删除旧的或不需要的会话以释放空间或清理历史。

**从命令行：** 使用带索引或 ID 的 `--delete-session` 标志：

```bash
gemini --delete-session 2
```

**从 Session Browser：**

1. 用 `/resume` 打开浏览器。
2. 导航到要删除的会话。
3. 按 **x**。

## 配置

您可以在 `settings.json` 文件中配置 Gemini CLI 如何管理您的会话历史。这些设置让您控制保留策略和会话长度。

### 会话保留

默认情况下，Gemini CLI 自动清理旧的会话数据以防止历史无限增长。会话被删除时，Gemini CLI 也会删除所有关联数据，包括实现计划、任务跟踪器、工具输出和活动日志。

默认策略是**保留会话 30 天**。

#### 配置

您可以使用 `/settings` 命令或手动编辑 `settings.json` 文件自定义这些策略：

```json
{
  "general": {
    "sessionRetention": {
      "enabled": true,
      "maxAge": "30d",
      "maxCount": 50
    }
  }
}
```

- **`enabled`**：（布尔值）会话清理的主开关。默认为 `true`。
- **`maxAge`**：（字符串）保留会话的时长（例如 "24h"、"7d"、"4w"）。超过此时间的会话会被删除。默认为 `"30d"`。
- **`maxCount`**：（数字）保留的最大会话数。超过此数量的最旧会话会被删除。默认为 undefined（无限制）。
- **`minRetention`**：（字符串）最小保留期（安全限制）。默认为 `"1d"`。比此期间新的会话永远不会被自动清理删除。

### 会话限制

您可以限制单个会话的长度，以防止上下文窗口变得太大和昂贵。

```json
{
  "model": {
    "maxSessionTurns": 100
  }
}
```

- **`maxSessionTurns`**：（数字）单个会话中允许的最大轮次（用户和模型交换）数。设为 `-1` 表示无限制（默认）。

  **达到限制时的行为：**
  - **交互模式：** CLI 显示信息消息并停止向模型发送请求。您必须手动开始新会话。
  - **非交互模式：** CLI 以错误退出。

## 下一步

- 探索 [Memory 工具](../tools/memory.md)以在会话之间保存持久信息。
- 学习如何[检查点](./checkpointing.md)您的会话状态。
- 查看 [CLI 参考](./cli-reference.md)了解所有命令行标志。