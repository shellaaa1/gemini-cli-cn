# 自定义命令

自定义命令让您将最喜欢或最常用的提示保存为 Gemini CLI 中的个人快捷方式并重复使用。您可以创建特定于单个项目的命令，或者创建在所有项目中可用的全局命令，从而简化工作流程并确保一致性。

## 文件位置和优先级

Gemini CLI 从两个位置发现命令，按特定顺序加载：

1. **用户命令（全局）：** 位于 `~/.gemini/commands/`。这些命令在您处理的任何项目中都可用。
2. **项目命令（本地）：** 位于 `<your-project-root>/.gemini/commands/`。这些命令特定于当前项目，可以提交到版本控制与团队共享。

如果项目目录中的命令与用户目录中的命令同名，**项目命令将始终被使用。** 这允许项目用项目特定版本覆盖全局命令。

## 命名和命名空间

命令的名称由其相对于 `commands` 目录的文件路径决定。子目录用于创建命名空间命令，路径分隔符（`/` 或 `\`）转换为冒号（`:`）。

- 位于 `~/.gemini/commands/test.toml` 的文件变为命令 `/test`。
- 位于 `<project>/.gemini/commands/git/commit.toml` 的文件变为命名空间命令 `/git:commit`。

<!-- prettier-ignore -->
> [!TIP]
> 创建或修改 `.toml` 命令文件后，运行 `/commands reload` 以获取更改，
> 无需重启 CLI。

## TOML 文件格式（v1）

您的命令定义文件必须以 TOML 格式编写并使用 `.toml` 文件扩展名。

### 必需字段

- `prompt`（字符串）：执行命令时发送给 Gemini 模型的提示。这可以是单行或多行字符串。

### 可选字段

- `description`（字符串）：命令作用的简短一行描述。此文本将显示在 `/help` 菜单中您的命令旁边。**如果省略此字段，将从文件名生成通用描述。**

## 处理参数

自定义命令支持两种处理参数的强大方法。CLI 根据命令 `prompt` 的内容自动选择正确的方法。

### 1. 使用 `{{args}}` 进行上下文感知注入

如果您的 `prompt` 包含特殊占位符 `{{args}}`，CLI 将用用户在命令名称后键入的文本替换该占位符。

此注入的行为取决于使用位置：

**A. 原始注入（在 shell 命令外部）**

当在提示主体中使用时，参数完全按用户键入的方式注入。

**示例（`git/fix.toml`）：**

```toml
# 通过以下方式调用：/git:fix "Button is misaligned"

description = "Generates a fix for a given issue."
prompt = "Please provide a code fix for the issue described here: {{args}}."
```

模型收到：
`Please provide a code fix for the issue described here: "Button is misaligned".`

**B. 在 shell 命令中使用参数（在 `!{...}` 块内）**

当您在 shell 注入块（`!{...}`）内使用 `{{args}}` 时，参数在替换前自动 **shell 转义**。这允许您安全地将参数传递给 shell 命令，确保生成的命令语法正确且安全，同时防止命令注入漏洞。

**示例（`/grep-code.toml`）：**

```toml
prompt = """
Please summarize the findings for the pattern `{{args}}`.

Search Results:
!{grep -r {{args}} .}
"""
```

当您运行 `/grep-code It's complicated` 时：

1. CLI 看到 `{{args}}` 在 `!{...}` 外部和内部都使用了。
2. 外部：第一个 `{{args}}` 被原始替换为 `It's complicated`。
3. 内部：第二个 `{{args}}` 被替换为转义版本（例如，在 Linux 上：`"It\'s complicated"`）。
4. 执行的命令是 `grep -r "It's complicated" .`。
5. CLI 在执行前提示您确认此确切的安全命令。
6. 发送最终提示。

### 2. 默认参数处理

如果您的 `prompt` **不**包含特殊占位符 `{{args}}`，CLI 使用默认行为处理参数。

如果您向命令提供参数（例如 `/mycommand arg1`），CLI 将您键入的完整命令附加到提示末尾，用两个换行符分隔。这允许模型看到原始指令和您刚才提供的特定参数。

如果您**不**提供任何参数（例如 `/mycommand`），提示按原样发送给模型，不附加任何内容。

**示例（`changelog.toml`）：**

此示例展示如何通过为模型定义角色、解释在哪里找到用户输入以及指定期望的格式和行为来创建健壮的命令。

```toml
# 位于：<project>/.gemini/commands/changelog.toml
# 通过以下方式调用：/changelog 1.2.0 added "Support for default argument parsing."

description = "Adds a new entry to the project's CHANGELOG.md file."
prompt = """
# Task: Update Changelog

You are an expert maintainer of this software project. A user has invoked a command to add a new entry to the changelog.

**The user's raw command is appended below your instructions.**

Your task is to parse the `<version>`, `<change_type>`, and `<message>` from their input and use the `write_file` tool to correctly update the `CHANGELOG.md` file.

## Expected Format
The command follows this format: `/changelog <version> <type> <message>`
- `<type>` must be one of: "added", "changed", "fixed", "removed".

## Behavior
1. Read the `CHANGELOG.md` file.
2. Find the section for the specified `<version>`.
3. Add the `<message>` under the correct `<type>` heading.
4. If the version or type section doesn't exist, create it.
5. Adhere strictly to the "Keep a Changelog" format.
"""
```

当您运行 `/changelog 1.2.0 added "New feature"` 时，发送给模型的最终文本将是原始提示后跟两个换行符和您键入的命令。

### 3. 使用 `!{...}` 执行 shell 命令

您可以通过在 `prompt` 中直接执行 shell 命令并注入其输出来使命令动态化。这非常适合从本地环境收集上下文，如读取文件内容或检查 Git 状态。

当自定义命令尝试执行 shell 命令时，Gemini CLI 现在会在继续之前提示您确认。这是一个安全措施，确保只有预期的命令可以运行。

**工作原理：**

1. **注入命令：** 使用 `!{...}` 语法。
2. **参数替换：** 如果块内存在 `{{args}}`，它会自动 shell 转义（参见上文 [上下文感知注入](#1-context-aware-injection-with-args)）。
3. **健壮解析：** 解析器正确处理包含嵌套大括号的复杂 shell 命令，如 JSON 负载。`!{...}` 内的内容必须有平衡的大括号（`{` 和 `}`）。如果您需要执行包含不平衡大括号的命令，考虑将其包装在外部脚本文件中并在 `!{...}` 块内调用脚本。
4. **安全检查和确认：** CLI 对最终解析的命令（在参数转义和替换后）执行安全检查。将出现对话框显示要执行的确切命令。
5. **执行和错误报告：** 命令被执行。如果命令失败，注入提示的输出将包含错误消息（stderr）后跟状态行，例如 `[Shell command exited with code 1]`。这有助于模型理解失败的上下文。

**示例（`git/commit.toml`）：**

此命令获取暂存的 git diff 并使用它要求模型编写提交消息。

````toml
# 位于：<project>/.gemini/commands/git/commit.toml
# 通过以下方式调用：/git:commit

description = "Generates a Git commit message based on staged changes."

# 提示使用 !{...} 执行命令并注入其输出。
prompt = """
Please generate a Conventional Commit message based on the following git diff:

```diff
!{git diff --staged}
```

"""

````

当您运行 `/git:commit` 时，CLI 首先执行 `git diff --staged`，然后在将最终完整提示发送给模型之前用该命令的输出替换 `!{git diff --staged}`。

### 4. 使用 `@{...}` 注入文件内容

您可以使用 `@{...}` 语法直接将文件内容或目录列表嵌入提示。这对于创建操作特定文件的命令很有用。

**工作原理：**

- **文件注入**：`@{path/to/file.txt}` 被 `file.txt` 的内容替换。
- **多模态支持**：如果路径指向支持的图像（如 PNG、JPEG）、PDF、音频或视频文件，它将被正确编码并作为多模态输入注入。其他二进制文件会被优雅处理并跳过。
- **目录列表**：`@{path/to/dir}` 被遍历，目录和所有子目录中的每个文件都被插入提示。如果启用，这会遵循 `.gitignore` 和 `.geminiignore`。
- **工作区感知**：命令在当前目录和任何其他工作区目录中搜索路径。如果路径在工作区内，则允许使用绝对路径。
- **处理顺序**：使用 `@{...}` 的文件内容注入在 shell 命令（`!{...}`）和参数替换（`{{args}}`）之前处理。
- **解析**：解析器要求 `@{...}` 内的内容（路径）具有平衡的大括号（`{` 和 `}`）。

**示例（`review.toml`）：**

此命令注入固定最佳实践文件（`docs/best-practices.md`）的内容，并使用用户的参数为审查提供上下文。

```toml
# 位于：<project>/.gemini/commands/review.toml
# 通过以下方式调用：/review FileCommandLoader.ts

description = "Reviews the provided context using a best practice guide."
prompt = """
You are an expert code reviewer.

Your task is to review {{args}}.

Use the following best practices when providing your review:

@{docs/best-practices.md}
"""
```

当您运行 `/review FileCommandLoader.ts` 时，`@{docs/best-practices.md}` 占位符被该文件的内容替换，`{{args}}` 被您提供的文本替换，然后将最终提示发送给模型。

---

## 示例："纯函数"重构命令

让我们创建一个要求模型重构代码片段的全局命令。

**1. 创建文件和目录：**

首先确保用户命令目录存在，然后为组织创建 `refactor` 子目录和最终的 TOML 文件。

**macOS/Linux**

```bash
mkdir -p ~/.gemini/commands/refactor
touch ~/.gemini/commands/refactor/pure.toml
```

**Windows (PowerShell)**

```powershell
New-Item -ItemType Directory -Force -Path "$env:USERPROFILE\.gemini\commands\refactor"
New-Item -ItemType File -Force -Path "$env:USERPROFILE\.gemini\commands\refactor\pure.toml"
```

**2. 向文件添加内容：**

在编辑器中打开 `~/.gemini/commands/refactor/pure.toml` 并添加以下内容。我们包含可选的 `description` 作为最佳实践。

```toml
# 位于：~/.gemini/commands/refactor/pure.toml
# 此命令将通过以下方式调用：/refactor:pure

description = "Asks the model to refactor the current context into a pure function."

prompt = """
Please analyze the code I've provided in the current context.
Refactor it into a pure function.

Your response should include:
1. The refactored, pure function code block.
2. A brief explanation of the key changes you made and why they contribute to purity.
"""
```

**3. 运行命令：**

就是这样！您现在可以在 CLI 中运行命令。首先，您可能将文件添加到上下文，然后调用命令：

```
> @my-messy-function.js
> /refactor:pure
```

Gemini CLI 将执行您的 TOML 文件中定义的多行提示。