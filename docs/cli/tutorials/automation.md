# 使用无头模式自动化任务

使用 Gemini CLI 自动化任务。学习如何使用无头模式、将数据管道传输到 Gemini CLI、使用 shell 脚本自动化工作流程，以及为其他应用程序生成结构化 JSON 输出。

## 前提条件

- 已安装并认证 Gemini CLI。
- 熟悉 shell 脚本（Bash/Zsh）。

## 为什么使用无头模式？

无头模式运行 Gemini CLI 一次后退出。它非常适合：

- **CI/CD：** 自动分析 pull request。
- **批量处理：** 总结大量日志文件。
- **工具构建：** 创建您自己的"AI 包装器"脚本。

## 如何使用无头模式

通过使用 `-p`（或 `--prompt`）标志提供提示来以无头模式运行 Gemini CLI。这会绕过交互式聊天界面并将响应打印到标准输出（stdout）。不带标志的位置参数默认为交互模式，除非输入或输出被管道传输或重定向。

运行单个命令：

```bash
gemini -p "Write a poem about TypeScript"
```

## 如何将输入管道传输到 Gemini CLI

使用标准 Unix 管道 `|` 将数据输入 Gemini。Gemini 将标准输入（stdin）作为上下文读取，并使用标准输出回答您的问题。

管道传输文件：

**macOS/Linux**

```bash
cat error.log | gemini -p "Explain why this failed"
```

**Windows (PowerShell)**

```powershell
Get-Content error.log | gemini -p "Explain why this failed"
```

管道传输命令：

```bash
git diff | gemini -p "Write a commit message for these changes"
```

## 在脚本中使用 Gemini CLI 输出

因为 Gemini 打印到 stdout，您可以将它与其他工具链接或将结果保存到文件。

### 场景：批量文档生成器

您有一文件夹的 Python 脚本，想为每个脚本生成 `README.md`。

1. 将以下代码保存为 `generate_docs.sh`（或 Windows 的 `generate_docs.ps1`）：

   **macOS/Linux (`generate_docs.sh`)**

   ```bash
   #!/bin/bash

   # 遍历所有 Python 文件
   for file in *.py; do
     echo "Generating docs for $file..."

     # 让 Gemini CLI 生成文档并打印到 stdout
     gemini -p "Generate a Markdown documentation summary for @$file. Print the
     result to standard output." > "${file%.py}.md"
   done
   ```

   **Windows PowerShell (`generate_docs.ps1`)**

   ```powershell
   # 遍历所有 Python 文件
   Get-ChildItem -Filter *.py | ForEach-Object {
     Write-Host "Generating docs for $($_.Name)..."

     $newName = $_.Name -replace '\.py$', '.md'
     # 让 Gemini CLI 生成文档并打印到 stdout
     gemini -p "Generate a Markdown documentation summary for @$($_.Name). Print the result to standard output." | Out-File -FilePath $newName -Encoding utf8
   }
   ```

2. 使脚本可执行并在您的目录中运行：

   **macOS/Linux**

   ```bash
   chmod +x generate_docs.sh
   ./generate_docs.sh
   ```

   **Windows (PowerShell)**

   ```powershell
   .\generate_docs.ps1
   ```

   这会为文件夹中的每个 Python 文件创建相应的 Markdown 文件。

## 提取结构化 JSON 数据

编写脚本时，您经常需要结构化数据（JSON）来传递给 `jq` 等工具。要从模型获取纯 JSON 数据，结合 `--output-format json` 标志和 `jq` 来解析响应字段。

### 场景：提取并返回结构化数据

1. 将以下脚本保存为 `generate_json.sh`（或 Windows 的 `generate_json.ps1`）：

   **macOS/Linux (`generate_json.sh`)**

   ```bash
   #!/bin/bash

   # 确保我们在项目根目录
   if [ ! -f "package.json" ]; then
     echo "Error: package.json not found."
     exit 1
   fi

   # 提取数据
   gemini --output-format json "Return a raw JSON object with keys 'version' and 'deps' from @package.json" | jq -r '.response' > data.json
   ```

   **Windows PowerShell (`generate_json.ps1`)**

   ```powershell
   # 确保我们在项目根目录
   if (-not (Test-Path "package.json")) {
     Write-Error "Error: package.json not found."
     exit 1
   }

   # 提取数据（需要安装 jq，或使用 ConvertFrom-Json）
   $output = gemini --output-format json "Return a raw JSON object with keys 'version' and 'deps' from @package.json" | ConvertFrom-Json
   $output.response | Out-File -FilePath data.json -Encoding utf8
   ```

2. 运行脚本：

   **macOS/Linux**

   ```bash
   chmod +x generate_json.sh
   ./generate_json.sh
   ```

   **Windows (PowerShell)**

   ```powershell
   .\generate_json.ps1
   ```

3. 检查 `data.json`。文件应该如下所示：

   ```json
   {
     "version": "1.0.0",
     "deps": {
       "react": "^18.2.0"
     }
   }
   ```

## 构建您自己的自定义 AI 工具

使用无头模式执行自定义、自动化的 AI 任务。

### 场景：创建"智能提交"别名

您可以在 shell 配置中添加一个函数来创建一个为您编写消息的 `git commit` 包装器。

**macOS/Linux (Bash/Zsh)**

1. 在您喜欢的文本编辑器中打开 `.zshrc` 文件（如果使用 Bash 则是 `.bashrc`）。

   ```bash
   nano ~/.zshrc
   ```

   **注意**：如果您使用 VS Code，可以运行 `code ~/.zshrc`。

2. 滚动到文件最底部并粘贴此代码：

   ```bash
   function gcommit() {
     # 获取暂存更改的差异
     diff=$(git diff --staged)

     if [ -z "$diff" ]; then
       echo "No staged changes to commit."
       return 1
     fi

     # 让 Gemini 写消息
     echo "Generating commit message..."
     msg=$(echo "$diff" | gemini -p "Write a concise Conventional Commit message for this diff. Output ONLY the message.")

     # 使用生成的消息提交
     git commit -m "$msg"
   }
   ```

   保存文件并退出。

3. 运行此命令立即使函数可用：

   ```bash
   source ~/.zshrc
   ```

**Windows (PowerShell)**

1. 在您喜欢的文本编辑器中打开 PowerShell 配置文件。

   ```powershell
   notepad $PROFILE
   ```

2. 滚动到文件最底部并粘贴此代码：

   ```powershell
   function gcommit {
     # 获取暂存更改的差异
     $diff = git diff --staged

     if (-not $diff) {
       Write-Host "No staged changes to commit."
       return
     }

     # 让 Gemini 写消息
     Write-Host "Generating commit message..."
     $msg = $diff | gemini -p "Write a concise Conventional Commit message for this diff. Output ONLY the message."

     # 使用生成的消息提交
     git commit -m "$msg"
   }
   ```

   保存文件并退出。

3. 运行此命令立即使函数可用：

   ```powershell
   . $PROFILE
   ```

4. 使用您的新命令：

   ```bash
   gcommit
   ```

   Gemini CLI 将分析您的暂存更改并使用生成的消息提交它们。

## 下一步

- 探索[无头模式参考](../../cli/headless.md)了解完整的 JSON 架构详情。
- 学习 [Shell 命令](shell-commands.md)让 agent 运行脚本而不仅仅是编写它们。
