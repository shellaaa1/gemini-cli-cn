# 发布扩展

通过 Git 仓库或 GitHub Releases 向用户发布 Gemini CLI 扩展。

Git 仓库发布是最简单的方法，为管理开发分支提供最大的灵活性。GitHub Releases 对于初始安装更高效，因为它们作为单个存档发布，而不需要完整的 `git clone`。如果您需要包含平台特定的二进制文件，请使用 GitHub Releases。

## 在画廊中列出您的扩展

[Gemini CLI 扩展画廊](https://geminicli.com/extensions/browse/)自动索引公共扩展以帮助用户发现您的作品。您不需要提交 issue 或发邮件给我们来列出您的扩展。

要让您的扩展自动发现并列出：

1. **使用公共仓库：** 确保您的扩展托管在公共 GitHub 仓库中。
2. **添加 GitHub 主题：** 将 `gemini-cli-extension` 主题添加到仓库的 **About** 部分。我们的爬虫使用此主题查找新扩展。
3. **将清单放在根目录：** 确保 `gemini-extension.json` 文件位于仓库或发布存档的绝对根目录。

我们的系统每天爬取标记的仓库。一旦您标记仓库，如果通过验证，您的扩展将出现在画廊中。

## 通过 Git 仓库发布

通过 Git 发布是最灵活的选择。创建公共 Git 仓库并向用户提供 URL。然后他们可以使用 `gemini extensions install <your-repo-uri>` 安装您的扩展。

用户可以选择使用 `--ref` 参数依赖特定的分支、标签或提交。例如：

```bash
gemini extensions install <your-repo-uri> --ref=stable
```

每当您向引用的分支推送提交时，CLI 会提示用户更新其安装。`HEAD` 提交始终被视为最新版本。

### 管理发布渠道

您可以使用分支或标签管理不同的发布渠道，如 `stable`、`preview` 或 `dev`。

我们建议使用默认分支作为稳定发布渠道。这确保默认安装命令始终提供扩展的最可靠版本。然后您可以使用 `dev` 分支进行活跃开发，并在准备好发布时将其合并到默认分支。

## 通过 GitHub Releases 发布

通过 [GitHub Releases](https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases) 分发扩展通过避免仓库克隆提供更快的安装体验。

Gemini CLI 通过查找 GitHub 上的 **Latest** 发布来检查更新。用户也可以使用带发布标签的 `--ref` 参数安装特定版本。使用 `--pre-release` 标志安装最新版本，即使它未标记为 **Latest**。

### 自定义预构建存档

您可以将自定义存档作为资产直接附加到 GitHub Release。如果您的扩展需要构建步骤或包含平台特定的二进制文件，这很有用。

自定义存档必须完全自包含并遵循所需的[存档结构](#archive-structure)。如果您的扩展与平台无关，提供单个通用资产。

#### 平台特定存档

要让 Gemini CLI 为用户平台找到正确的资产，使用以下命名约定：

1. **平台和架构特定：** `{platform}.{arch}.{name}.{extension}`
2. **平台特定：** `{platform}.{name}.{extension}`
3. **通用：** 如果未找到特定匹配，将使用单个资产作为后备。

使用这些值作为占位符：

- `{name}`：您的扩展名称。
- `{platform}`：使用 `darwin`（macOS）、`linux` 或 `win32`（Windows）。
- `{arch}`：使用 `x64` 或 `arm64`。
- `{extension}`：使用 `.tar.gz` 或 `.zip`。

**示例：**

- `darwin.arm64.my-tool.tar.gz`（特定于 Apple Silicon Mac）
- `darwin.my-tool.tar.gz`（所有 Mac 的后备，例如 Intel）
- `linux.x64.my-tool.tar.gz`
- `win32.my-tool.zip`

#### 存档结构

存档必须是完全包含的扩展。`gemini-extension.json` 文件必须位于存档的根目录。其余布局应匹配标准扩展结构。

#### 示例 GitHub Actions 工作流

使用此示例工作流为多个平台构建和发布扩展：

```yaml
name: Release Extension

on:
  push:
    tags:
      - 'v*'

jobs:
  release:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Set up Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'

      - name: Install dependencies
        run: npm ci

      - name: Build extension
        run: npm run build

      - name: Create release assets
        run: |
          npm run package -- --platform=darwin --arch=arm64
          npm run package -- --platform=linux --arch=x64
          npm run package -- --platform=win32 --arch=x64

      - name: Create GitHub Release
        uses: softprops/action-gh-release@v1
        with:
          files: |
            release/darwin.arm64.my-tool.tar.gz
            release/linux.arm64.my-tool.tar.gz
            release/win32.arm64.my-tool.zip
```

## 迁移扩展仓库

如果您需要将扩展移动到新仓库（例如从个人账户到组织）或重命名它，您可以使用 `gemini-extension.json` 文件中的 `migratedTo` 属性无缝过渡您的用户。

1. **创建新仓库**：在新位置设置您的扩展。
2. **更新旧仓库**：在原始仓库中，更新 `gemini-extension.json` 文件以包含 `migratedTo` 属性，指向新仓库 URL，并增加版本号。此时您可以选择在新仓库中更改扩展的 `name`。
   ```json
   {
     "name": "my-extension",
     "version": "1.1.0",
     "migratedTo": "https://github.com/new-owner/new-extension-repo"
   }
   ```
3. **发布更新**：在旧仓库中发布此新版本。

当用户检查更新时，Gemini CLI 将检测 `migratedTo` 字段，验证新仓库包含有效的扩展更新，并自动更新其本地安装以跟踪新的源和名称。所有扩展设置将自动迁移到新安装。