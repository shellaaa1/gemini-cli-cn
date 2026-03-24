# 文件系统工具参考

Gemini CLI 核心提供一套用于与本地文件系统交互的工具。这些工具允许模型探索和修改您的代码库。

## 技术参考

所有文件系统工具在 `rootDirectory`（当前工作目录或工作区根目录）内操作以确保安全。

### `list_directory` (ReadFolder)

列出指定路径内文件和子目录的名称。

- **工具名称：** `list_directory`
- **参数：**
  - `dir_path`（字符串，必需）：目录的绝对或相对路径。
  - `ignore`（数组，可选）：要排除的 Glob 模式。
  - `file_filtering_options`（对象，可选）：`.gitignore` 和 `.geminiignore` 合规性配置。

### `read_file` (ReadFile)

读取并返回特定文件的内容。支持文本、图像、音频和 PDF。

- **工具名称：** `read_file`
- **参数：**
  - `file_path`（字符串，必需）：文件路径。
  - `offset`（数字，可选）：文本文件的起始行（基于 0）。
  - `limit`（数字，可选）：最大读取行数。

### `write_file` (WriteFile)

将内容写入指定文件，如果存在则覆盖，如果不存在则创建。

- **工具名称：** `write_file`
- **参数：**
  - `file_path`（字符串，必需）：文件路径。
  - `content`（字符串，必需）：要写入的数据。
- **确认：** 需要手动用户批准。

### `glob` (FindFiles)

在工作区中查找匹配特定 glob 模式的文件。

- **工具名称：** `glob`
- **显示名称：** FindFiles
- **文件：** `glob.ts`
- **参数：**
  - `pattern`（字符串，必需）：要匹配的 glob 模式（例如 `"*.py"`、`"src/**/*.js"`）。
  - `path`（字符串，可选）：要搜索的目录的绝对路径。如果省略，搜索工具的根目录。
  - `case_sensitive`（布尔值，可选）：搜索是否区分大小写。默认为 `false`。
  - `respect_git_ignore`（布尔值，可选）：查找文件时是否遵循 .gitignore 模式。默认为 `true`。
- **行为：**
  - 在指定目录内搜索匹配 glob 模式的文件。
  - 返回绝对路径列表，按最近修改的文件优先排序。
  - 默认忽略常见的干扰目录如 `node_modules` 和 `.git`。
- **输出（`llmContent`）：** 类似如下的消息：
  `Found 5 file(s) matching "*.ts" within src, sorted by modification time (newest first):\nsrc/file1.ts\nsrc/subdir/file2.ts...`
- **确认：** 否。

### `grep_search` (SearchText)

`grep_search` 在指定目录的文件内容中搜索正则表达式模式。可以通过 glob 模式过滤文件。返回包含匹配项的行及其文件路径和行号。

- **工具名称：** `grep_search`
- **显示名称：** SearchText
- **文件：** `grep.ts`
- **参数：**
  - `pattern`（字符串，必需）：要搜索的正则表达式（例如 `"function\s+myFunction"`）。
  - `path`（字符串，可选）：要搜索的目录的绝对路径。默认为当前工作目录。
  - `include`（字符串，可选）：过滤搜索哪些文件的 glob 模式（例如 `"*.js"`、`"src/**/*.{ts,tsx}"`）。如果省略，搜索大多数文件（遵循常见忽略项）。
- **行为：**
  - 如果在 Git 仓库中可用，使用 `git grep` 以提高速度；否则回退到系统 `grep` 或基于 JavaScript 的搜索。
  - 返回匹配行列表，每行前缀为其文件路径（相对于搜索目录）和行号。
- **输出（`llmContent`）：** 格式化的匹配字符串，例如：
  ```
  Found 3 matches for pattern "myFunction" in path "." (filter: "*.ts"):
  ---
  File: src/utils.ts
  L15: export function myFunction() {
  L22:   myFunction.call();
  ---
  File: src/index.ts
  L5: import { myFunction } from './utils';
  ---
  ```
- **确认：** 否。

### `replace` (Edit)

`replace` 替换文件中的文本。默认情况下，工具期望找到并替换恰好一个 `old_string` 匹配项。如果要替换完全相同字符串的多个匹配项，将 `allow_multiple` 设置为 `true`。此工具专为精确、有针对性的更改而设计，需要在 `old_string` 周围有大量上下文以确保它修改正确的位置。

- **工具名称：** `replace`
- **参数：**
  - `file_path`（字符串，必需）：文件路径。
  - `instruction`（字符串，必需）：更改的语义描述。
  - `old_string`（字符串，必需）：要查找的确切字面文本。
  - `new_string`（字符串，必需）：要替换的确切字面文本。
  - `allow_multiple`（布尔值，可选）：如果为 `true`，替换所有匹配项。如果为 `false`（默认），仅当找到恰好一个匹配项时成功。
- **确认：** 需要手动用户批准。

## 下一步

- 按照 [文件管理教程](../cli/tutorials/file-management.md) 获取实际示例。
- 了解 [受信任文件夹](../cli/trusted-folders.md) 以管理访问权限。