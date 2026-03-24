# Gemini CLI 键盘快捷键

Gemini CLI 附带一组默认键盘快捷键，用于编辑输入、导航历史和控制 UI。使用此参考学习可用的组合。

<!-- KEYBINDINGS-AUTOGEN:START -->

#### 基本控制

| 命令           | 操作                                           | 按键                |
| -------------- | ---------------------------------------------- | ------------------- |
| `basic.confirm`| 确认当前选择或选项。                           | `Enter`             |
| `basic.cancel` | 关闭对话框或取消当前焦点。                     | `Esc`<br />`Ctrl+[` |
| `basic.quit`   | 取消当前请求或在输入为空时退出 CLI。           | `Ctrl+C`            |
| `basic.exit`   | 当输入缓冲区为空时退出 CLI。                   | `Ctrl+D`            |

#### 光标移动

| 命令               | 操作                               | 按键                                       |
| ------------------ | ---------------------------------- | ------------------------------------------ |
| `cursor.home`      | 将光标移到行首。                   | `Ctrl+A`<br />`Home`                       |
| `cursor.end`       | 将光标移到行尾。                   | `Ctrl+E`<br />`End`                        |
| `cursor.up`        | 将光标上移一行。                   | `Up`                                       |
| `cursor.down`      | 将光标下移一行。                   | `Down`                                     |
| `cursor.left`      | 将光标左移一个字符。               | `Left`                                     |
| `cursor.right`     | 将光标右移一个字符。               | `Right`<br />`Ctrl+F`                      |
| `cursor.wordLeft`  | 将光标左移一个单词。               | `Ctrl+Left`<br />`Alt+Left`<br />`Alt+B`   |
| `cursor.wordRight` | 将光标右移一个单词。               | `Ctrl+Right`<br />`Alt+Right`<br />`Alt+F` |

#### 编辑

| 命令                    | 操作                                   | 按键                                                     |
| ----------------------- | -------------------------------------- | -------------------------------------------------------- |
| `edit.deleteRightAll`   | 从光标删除到行尾。                     | `Ctrl+K`                                                 |
| `edit.deleteLeftAll`    | 从光标删除到行首。                     | `Ctrl+U`                                                 |
| `edit.clear`            | 清除输入字段中的所有文本。             | `Ctrl+C`                                                 |
| `edit.deleteWordLeft`   | 删除前一个单词。                       | `Ctrl+Backspace`<br />`Alt+Backspace`<br />`Ctrl+W`      |
| `edit.deleteWordRight`  | 删除下一个单词。                       | `Ctrl+Delete`<br />`Alt+Delete`<br />`Alt+D`             |
| `edit.deleteLeft`       | 删除左边的字符。                       | `Backspace`<br />`Ctrl+H`                                |
| `edit.deleteRight`      | 删除右边的字符。                       | `Delete`<br />`Ctrl+D`                                   |
| `edit.undo`             | 撤消最近的文本编辑。                   | `Cmd/Win+Z`<br />`Alt+Z`                                 |
| `edit.redo`             | 重做最近撤消的文本编辑。               | `Ctrl+Shift+Z`<br />`Shift+Cmd/Win+Z`<br />`Alt+Shift+Z` |

#### 滚动

| 命令              | 操作                     | 按键                          |
| ----------------- | ------------------------ | ----------------------------- |
| `scroll.up`       | 向上滚动内容。           | `Shift+Up`                    |
| `scroll.down`     | 向下滚动内容。           | `Shift+Down`                  |
| `scroll.home`     | 滚动到顶部。             | `Ctrl+Home`<br />`Shift+Home` |
| `scroll.end`      | 滚动到底部。             | `Ctrl+End`<br />`Shift+End`   |
| `scroll.pageUp`   | 向上滚动一页。           | `Page Up`                     |
| `scroll.pageDown` | 向下滚动一页。           | `Page Down`                   |

#### 历史和搜索

| 命令                      | 操作                                     | 按键     |
| ------------------------- | ---------------------------------------- | -------- |
| `history.previous`        | 显示历史中的上一个条目。                 | `Ctrl+P` |
| `history.next`            | 显示历史中的下一个条目。                 | `Ctrl+N` |
| `history.search.start`    | 开始反向搜索历史。                       | `Ctrl+R` |
| `history.search.submit`   | 提交选中的反向搜索匹配。                 | `Enter`  |
| `history.search.accept`   | 在反向搜索时接受建议。                   | `Tab`    |

#### 导航

| 命令                    | 操作                                         | 按键            |
| ----------------------- | -------------------------------------------- | --------------- |
| `nav.up`                | 在列表中上移选择。                           | `Up`            |
| `nav.down`              | 在列表中下移选择。                           | `Down`          |
| `nav.dialog.up`         | 在对话框选项中上移。                         | `Up`<br />`K`   |
| `nav.dialog.down`       | 在对话框选项中下移。                         | `Down`<br />`J` |
| `nav.dialog.next`       | 移动到对话框中的下一个项目或问题。           | `Tab`           |
| `nav.dialog.previous`   | 移动到对话框中的上一个项目或问题。           | `Shift+Tab`     |

#### 建议和补全

| 命令                      | 操作                               | 按键                 |
| ------------------------- | ---------------------------------- | -------------------- |
| `suggest.accept`          | 接受内联建议。                     | `Tab`<br />`Enter`   |
| `suggest.focusPrevious`   | 移动到上一个补全选项。             | `Up`<br />`Ctrl+P`   |
| `suggest.focusNext`       | 移动到下一个补全选项。             | `Down`<br />`Ctrl+N` |
| `suggest.expand`          | 展开内联建议。                     | `Right`              |
| `suggest.collapse`        | 折叠内联建议。                     | `Left`               |

#### 文本输入

| 命令                         | 操作                                                     | 按键                                                                                |
| ---------------------------- | -------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `input.submit`               | 提交当前提示。                                           | `Enter`                                                                             |
| `input.newline`              | 插入换行符而不提交。                                     | `Ctrl+Enter`<br />`Cmd/Win+Enter`<br />`Alt+Enter`<br />`Shift+Enter`<br />`Ctrl+J` |
| `input.openExternalEditor`   | 在外部编辑器中打开当前提示或计划。                       | `Ctrl+X`                                                                            |
| `input.paste`                | 从剪贴板粘贴。                                           | `Ctrl+V`<br />`Cmd/Win+V`<br />`Alt+V`                                              |

#### 应用控制

| 命令                            | 操作                                                                                                                                             | 按键               |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------ |
| `app.showErrorDetails`          | 切换详细错误信息。                                                                                                                               | `F12`              |
| `app.showFullTodos`             | 切换完整 TODO 列表。                                                                                                                             | `Ctrl+T`           |
| `app.showIdeContextDetail`      | 显示 IDE 上下文详情。                                                                                                                            | `Ctrl+G`           |
| `app.toggleMarkdown`            | 切换 Markdown 渲染。                                                                                                                             | `Alt+M`            |
| `app.toggleCopyMode`            | 在备用缓冲区模式时切换复制模式。                                                                                                                 | `Ctrl+S`           |
| `app.toggleYolo`                | 切换工具调用的 YOLO（自动批准）模式。                                                                                                            | `Ctrl+Y`           |
| `app.cycleApprovalMode`         | 循环切换批准模式：default（提示）、auto_edit（自动批准编辑）和 plan（只读）。当 agent 忙碌时跳过计划模式。                                       | `Shift+Tab`        |
| `app.showMoreLines`             | 当不在备用缓冲区模式时展开和折叠内容块。                                                                                                         | `Ctrl+O`           |
| `app.expandPaste`               | 当光标在占位符上时展开或折叠粘贴占位符。                                                                                                         | `Ctrl+O`           |
| `app.focusShellInput`           | 将焦点从 Gemini 移到活动的 shell。                                                                                                               | `Tab`              |
| `app.unfocusShellInput`         | 将焦点从 shell 移回 Gemini。                                                                                                                     | `Shift+Tab`        |
| `app.clearScreen`               | 清除终端屏幕并重绘 UI。                                                                                                                          | `Ctrl+L`           |
| `app.restart`                   | 重启应用程序。                                                                                                                                   | `R`<br />`Shift+R` |
| `app.suspend`                   | 挂起 CLI 并将其移至后台。                                                                                                                        | `Ctrl+Z`           |
| `app.showShellUnfocusWarning`   | 显示尝试从 shell 输入移开焦点时的警告。                                                                                                          | `Tab`              |

#### 后台 Shell 控制

| 命令                          | 操作                                             | 按键        |
| ----------------------------- | ------------------------------------------------ | ----------- |
| `background.escape`           | 关闭后台 shell 列表。                            | `Esc`       |
| `background.select`           | 在后台 shell 列表中确认选择。                    | `Enter`     |
| `background.toggle`           | 切换当前后台 shell 可见性。                      | `Ctrl+B`    |
| `background.toggleList`       | 切换后台 shell 列表。                            | `Ctrl+L`    |
| `background.kill`             | 终止活动的后台 shell。                           | `Ctrl+K`    |
| `background.unfocus`          | 将焦点从后台 shell 移到 Gemini。                 | `Shift+Tab` |
| `background.unfocusList`      | 将焦点从后台 shell 列表移到 Gemini。             | `Tab`       |
| `background.unfocusWarning`   | 显示尝试从后台 shell 移开焦点时的警告。          | `Tab`       |

<!-- KEYBINDINGS-AUTOGEN:END -->

## 自定义键绑定

您可以通过在主 gemini 目录中创建 `keybindings.json` 文件（通常是 `~/.gemini/keybindings.json`）来添加替代键绑定或移除默认键绑定。

### 配置格式

配置使用 JSON 对象数组，类似于 VS Code 的键绑定架构。每个对象必须指定上表中的 `command` 和一个 `key` 组合。

```json
[
  {
    "command": "edit.clear",
    "key": "cmd+l"
  },
  {
    // 前缀 "-" 取消绑定键
    "command": "-app.toggleYolo",
    "key": "ctrl+y"
  },
  {
    "command": "input.submit",
    "key": "ctrl+y"
  },
  {
    // 多个修饰符
    "command": "cursor.right",
    "key": "shift+alt+a"
  },
  {
    // 某些 Mac 键盘发送 "Å" 而不是 "shift+option+a"
    "command": "cursor.right",
    "key": "Å"
  },
  {
    // 某些基础键有特殊的多字符名称
    "command": "cursor.right",
    "key": "shift+pageup"
  }
]
```

- **取消绑定** 要移除现有或默认键绑定，在 `command` 名称前加上减号（`-`）。
- **无自动取消绑定** 同一键可以同时绑定到不同上下文中的多个命令。因此，创建绑定不会自动取消该键与其他命令的绑定。
- **显式修饰符**：键匹配是显式的。例如，`ctrl+f` 的绑定只会在精确的 `ctrl+f` 上触发，而不是 `ctrl+shift+f` 或 `alt+ctrl+f`。
- **字面字符**：终端经常将复杂的键组合（特别是在 macOS 上使用 `Option` 键）转换为特殊字符，在此过程中丢失修饰符和击键信息。例如，`shift+5` 可能被发送为 `%`。在这些情况下，您必须绑定到字面字符 `%`，因为绑定到 `shift+5` 永远不会触发。要精确查看正在发送什么，启用 `Debug Keystroke Logging` 并按 f12 打开调试日志控制台。
- **键修饰符**：支持的键修饰符有：
  - `ctrl`
  - `shift`,
  - `alt`（同义词：`opt`、`option`）
  - `cmd`（同义词：`meta`）
- **基础键**：基础键可以是任何单个 Unicode 码点或以下特殊键之一：
  - **导航**：`up`、`down`、`left`、`right`、`home`、`end`、`pageup`、`pagedown`
  - **操作**：`enter`、`escape`、`tab`、`space`、`backspace`、`delete`、`clear`、`insert`、`printscreen`
  - **切换**：`capslock`、`numlock`、`scrolllock`、`pausebreak`
  - **功能键**：`f1` 到 `f35`
  - **数字键盘**：`numpad0` 到 `numpad9`、`numpad_add`、`numpad_subtract`、`numpad_multiply`、`numpad_divide`、`numpad_decimal`、`numpad_separator`

## 额外的上下文相关快捷键

- `Option+B/F/M`（仅 macOS）：被解释为 `Cmd+B/F/M`，即使您的终端未配置为使用 Option 发送 Meta。
- `!` 在空提示上：进入或退出 shell 模式。
- `?` 在空提示上：切换输入上方的快捷键面板。按 `Esc`、`Backspace`、任何可打印键或注册的应用热键关闭它。面板在 agent 运行/流式传输或显示需要操作的对话框时也会自动隐藏。再次按 `?` 关闭面板并在提示中插入 `?`。
- `Tab` + `Tab`（在提示中输入时）：在没有补全/搜索交互活动时，在最小和完整 UI 详情之间切换。选中的模式在将来会话中记住。完整 UI 仍是首次运行的默认设置，单个 `Tab` 保持其现有的补全/焦点行为。
- `Shift + Tab`（在提示中输入时）：循环切换批准模式：default、auto-edit 和 plan（当 agent 忙碌时跳过）。
- `\`（在行尾）+ `Enter`：插入换行符而不离开单行模式。
- `Esc` 快速按两次：如果输入提示不为空则清除它，否则浏览并回退之前的交互。
- `Up Arrow` / `Down Arrow`：当光标在单行输入的顶部或底部时，向后或向前导航提示历史。
- `Number keys (1-9, multi-digit)` 在选择对话框内：当输入完整数字时直接跳转到编号的单选项并确认。
- `Ctrl + O`：当光标在占位符上时展开或折叠粘贴占位符（`[Pasted Text: X lines]`）内联。
- `Ctrl + X`（呈现计划时）：在外部编辑器中打开计划以[协作编辑或评论](../cli/plan-mode.md#collaborative-plan-editing)实现策略。
- `Double-click` 在粘贴占位符上（仅备用缓冲区模式）：展开以内联查看完整内容。再次双击折叠。

## 限制

- 在 [Windows Terminal](https://en.wikipedia.org/wiki/Windows_Terminal) 上：
  - `shift+enter` 仅在 1.25 及更高版本中支持。
  - `shift+tab` 在 Node 20 和早期版本的 Node 22 上[不支持](https://github.com/google-gemini/gemini-cli/issues/20314)。
- 在 macOS 的 [Terminal](<https://en.wikipedia.org/wiki/Terminal_(macOS)>) 上：
  - `shift+enter` 不支持。