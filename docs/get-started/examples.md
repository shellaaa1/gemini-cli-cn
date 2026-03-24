# Gemini CLI 示例

Gemini CLI 通过将 AI 推理与本地系统工具结合，帮助您自动化常见工程任务。本文档提供如何使用 CLI 进行文件管理、代码分析和数据转换的示例。

<!-- prettier-ignore -->
> [!NOTE]
> 这些示例演示潜在功能。您的实际结果可能因使用的模型和项目环境而异。

## 根据内容重命名照片

您可以使用 Gemini CLI 自动化需要视觉分析的文件管理任务。在此示例中，Gemini CLI 根据实际主题内容重命名图像。

场景：您有一个包含以下文件的文件夹：

```bash
photos/photo1.png
photos/photo2.png
photos/photo3.png
```

给 Gemini 以下提示：

```cli
Rename the photos in my "photos" directory based on their contents.
```

结果：Gemini 请求权限重命名您的文件。

选择 **Allow once**，您的文件将被重命名：

```bash
photos/yellow_flowers.png
photos/antique_dresser.png
photos/green_android_robot.png
```

## 通过阅读代码解释仓库

Gemini CLI 对于快速代码库探索非常有效。以下示例显示如何让 Gemini CLI 获取、分析和摘要远程项目。

场景：您希望通过检查代码（而不仅仅是 README）来了解流行的开源实用程序是如何工作的。

给 Gemini CLI 以下提示：

```cli
Clone the 'chalk' repository from https://github.com/chalk/chalk, read its key source files, and explain how it works.
```

结果：Gemini 执行一系列操作来回答您的请求。

1. 首先，它请求权限运行 `git clone` 下载仓库。
2. 接下来，它找到重要的源文件并请求权限读取它们。
3. 最后，在分析代码后，它提供摘要。

Gemini CLI 根据实际源代码返回解释：

```markdown
The `chalk` library is a popular npm package for styling terminal output with
colors. After analyzing the source code, here's how it works:

- **Core functionality:** The main file sets up a chainable API. Each color or
  modifier (like `bold` or `italic`) is a getter that appends the corresponding
  ANSI escape code to an internal stack.

- **Chainable API:** When you call `chalk.red.bold('Hello')`, you are accessing
  getters. The `red` getter adds the red color code, and the `bold` getter adds
  the bold code.

- **Output generation:** When the chain is treated as a string (e.g., in
  `console.log`), a final `toString()` method is called. This method joins all
  the stored ANSI codes, wraps them around the input string ('Hello'), and adds
  a reset code at the end. This produces the final, styled string that the
  terminal can render.
```

## 将两个电子表格合并为一个

Gemini CLI 可以跨多个文件处理和转换数据。使用此功能合并报告或重新格式化数据集，无需手动复制。

场景：您有两个 .csv 文件：`Revenue - 2023.csv` 和 `Revenue - 2024.csv`。每个文件包含月度收入数据。

给 Gemini CLI 以下提示：

```cli
Combine the two .csv files into a single .csv file, with each year a different column.
```

结果：Gemini CLI 读取每个文件，然后请求权限写入新文件。提供您的权限，Gemini CLI 提供合并后的数据：

```csv
Month,2023,2024
January,0,1000
February,0,1200
March,0,2400
April,900,500
May,1000,800
June,1000,900
July,1200,1000
August,1800,400
September,2000,2000
October,2400,3400
November,3400,1800
December,2100,9000
```

## 运行单元测试

Gemini CLI 可以根据您现有的实现生成样板代码和测试。此示例演示如何为 JavaScript 组件请求代码覆盖。

场景：您编写了一个简单的登录页面。您希望编写单元测试以确保登录页面有代码覆盖。

给 Gemini CLI 以下提示：

```cli
Write unit tests for Login.js.
```

结果：Gemini CLI 请求权限写入新文件并为您的登录页面创建测试。

## 下一步

- 按照 [文件管理](../cli/tutorials/file-management.md) 指南开始使用您的代码库。
- 按照 [快速入门](./index.md) 开始您的第一个会话。
- 查看 [速查表](../cli/cli-reference.md) 获取可用命令的快速参考。