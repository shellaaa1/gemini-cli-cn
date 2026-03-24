# 忽略文件

本文档概述了 Gemini CLI 的 Gemini Ignore（`.geminiignore`）功能。

Gemini CLI 包含自动忽略文件的功能，类似于 `.gitignore`（由 Git 使用）和 `.aiexclude`（由 Gemini Code Assist 使用）。将路径添加到 `.geminiignore` 文件将把它们从支持此功能的工具中排除，尽管它们对其他服务（如 Git）仍然可见。

## 工作原理

当您将路径添加到 `.geminiignore` 文件时，尊重此文件的工具将从其操作中排除匹配的文件和目录。例如，当您使用 `@` 命令共享文件时，`.geminiignore` 文件中的任何路径将被自动排除。

大多数情况下，`.geminiignore` 遵循 `.gitignore` 文件的约定：

- 空行和以 `#` 开头的行被忽略。
- 支持标准 glob 模式（如 `*`、`?` 和 `[]`）。
- 在末尾放 `/` 只匹配目录。
- 在开头放 `/` 将路径相对于 `.geminiignore` 文件锚定。
- `!` 否定模式。

您可以随时更新 `.geminiignore` 文件。要应用更改，您必须重启 Gemini CLI 会话。

## 如何使用 `.geminiignore`

要启用 `.geminiignore`：

1. 在项目目录的根目录中创建名为 `.geminiignore` 的文件。

要将文件或目录添加到 `.geminiignore`：

1. 打开您的 `.geminiignore` 文件。
2. 添加您要忽略的路径或文件，例如：`/archive/` 或 `apikeys.txt`。

### `.geminiignore` 示例

您可以使用 `.geminiignore` 忽略目录和文件：

```
# 排除您的 /packages/ 目录和所有子目录
/packages/

# 排除您的 apikeys.txt 文件
apikeys.txt
```

您可以在 `.geminiignore` 文件中使用 `*` 通配符：

```
# 排除所有 .md 文件
*.md
```

最后，您可以使用 `!` 从排除中排除文件和目录：

```
# 排除所有 .md 文件，除了 README.md
*.md
!README.md
```

要从 `.geminiignore` 文件中删除路径，请删除相关行。