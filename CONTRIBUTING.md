# 如何贡献

我们非常乐意接受您对本项目的补丁和贡献。本文档包括：

- **[开始之前](#before-you-begin)：** 成为 Gemini CLI 贡献者之前需要采取的基本步骤。
- **[代码贡献流程](#code-contribution-process)：** 如何向 Gemini CLI 贡献代码。
- **[开发环境设置和工作流](#development-setup-and-workflow)：** 如何设置开发环境和工作流。
- **[文档贡献流程](#documentation-contribution-process)：** 如何向 Gemini CLI 贡献文档。

我们期待看到您的贡献！

## 开始之前

### 签署贡献者许可协议

本项目的贡献必须附有[贡献者许可协议](https://cla.developers.google.com/about)（CLA）。您（或您的雇主）保留对贡献的版权；这只是给予我们许可使用和重新分发您的贡献作为项目的一部分。

如果您或您当前的雇主已经签署了 Google CLA（即使是针对不同的项目），您可能不需要再次签署。

访问 <https://cla.developers.google.com/> 查看您当前的协议或签署新协议。

### 审阅我们的社区准则

本项目遵循 [Google 开源社区准则](https://opensource.google/conduct/)。

## 代码贡献流程

### 入门

贡献代码的流程如下：

1. **找到一个您想要处理的 issue。** 如果 issue 被标记为 `🔒Maintainers only`，这意味着它是为项目维护者保留的。我们不会接受与这些 issue 相关的拉取请求。在不久的将来，我们将使用 `help-wanted` 标签明确标记寻求贡献的 issue。如果您认为某个 issue 适合社区贡献，请在 issue 上留下评论。维护者将审查它，并在适当情况下应用 `help-wanted` 标签。只有维护者才能尝试向 issue 添加 `help-wanted` 标签。
2. **Fork 仓库**并创建新分支。
3. **在 `packages/` 目录中进行更改。**
4. **通过运行 `npm run preflight` 确保所有检查通过。**
5. **打开拉取请求**提交您的更改。

### 代码审查

所有提交，包括项目成员的提交，都需要审查。我们使用 [GitHub 拉取请求](https://docs.github.com/articles/about-pull-requests)进行此目的。

为了协助审查流程，我们提供了一个自动审查工具，帮助检测常见的反模式、测试问题和其他容易被忽视的最佳实践。

#### 使用自动审查工具

您可以通过两种方式运行审查工具：

1. **使用辅助脚本（推荐）：** 我们提供了一个脚本，自动处理将 PR 检出到单独的 worktree、安装依赖、构建项目和启动审查工具。

    ```bash
    ./scripts/review.sh <PR_NUMBER> [model]
    ```

    **警告：** 如果您运行 `scripts/review.sh`，您必须首先验证正在审查的 PR 代码是否安全运行，不包含数据窃取攻击。

    **强烈建议作者在创建 PR 后立即在自己的 PR 上运行此脚本。** 这使您能够在维护者进行完整审查之前在本地捕获和修复简单问题。

    **关于模型的说明：** 默认情况下，脚本使用最新的 Pro 模型（`gemini-3.1-pro-preview`）。如果您没有足够的 Pro 配额，可以使用最新的 Flash 模型运行：`./scripts/review.sh <PR_NUMBER> gemini-3-flash-preview`。

2. **从 Gemini CLI 内部手动运行：** 如果您已经检出并构建了 PR，可以直接从 CLI 提示符运行工具：

    ```text
    /review-frontend <PR_NUMBER>
    ```

将 `<PR_NUMBER>` 替换为您的拉取请求编号。审查者应使用此工具来增强而非替代他们的手动审查流程。

### 自我分配和取消分配 Issue

要将 issue 分配给自己，只需添加一条包含文本 `/assign` 的评论。要取消分配自己的 issue，添加一条包含文本 `/unassign` 的评论。

评论必须仅包含该文本，不能包含其他内容。这些命令将按请求分配或取消分配 issue，前提是满足条件（例如，issue 必须未被分配才能被分配）。

请注意，您在任何给定时间最多可以有 3 个分配给您的 issue。

### 拉取请求指南

为了帮助我们快速审查和合并您的 PR，请遵循这些指南。不符合这些标准的 PR 可能会被关闭。

#### 1. 链接到现有 issue

所有 PR 都应链接到我们跟踪器中的现有 issue。这确保在编写任何代码之前，每个更改都经过讨论并与项目目标一致。

- **对于错误修复：** PR 应链接到错误报告 issue。
- **对于功能：** PR 应链接到已由维护者批准的功能请求或建议 issue。

如果您的更改没有对应的 issue，我们将自动关闭您的 PR，并附上提醒您将 PR 与 issue 关联的评论。理想的工作流程始于一个已经过维护者审查和批准的 issue。请**先打开 issue**，在开始编码之前等待反馈。

#### 2. 保持小而专注

我们偏好解决单个问题或添加单个独立功能的小型、原子性 PR。

- **应该：** 创建一个修复特定 bug 或添加特定功能的 PR。
- **不应该：** 将多个不相关的更改（例如，bug 修复、新功能和重构）捆绑到单个 PR 中。

大型更改应分解为一系列较小的、逻辑性的 PR，可以独立审查和合并。

#### 3. 对进行中的工作使用草稿 PR

如果您想获得工作的早期反馈，请使用 GitHub 的**草稿拉取请求**功能。这向维护者发出信号，表明 PR 尚未准备好进行正式审查，但开放讨论和初步反馈。

#### 4. 确保所有检查通过

在提交 PR 之前，通过运行 `npm run preflight` 确保所有自动化检查通过。此命令运行所有测试、linting 和其他样式检查。

#### 5. 更新文档

如果您的 PR 引入了面向用户的更改（例如，新命令、修改的标志或行为更改），您还必须更新 `/docs` 目录中的相关文档。

更多关于编写文档的内容：[文档贡献流程](#documentation-contribution-process)。

#### 6. 编写清晰的提交信息和良好的 PR 描述

您的 PR 应该有一个清晰、描述性的标题和详细的更改描述。为您的提交信息遵循 [Conventional Commits](https://www.conventionalcommits.org/) 标准。

- **好的 PR 标题：** `feat(cli): Add --json flag to 'config get' command`
- **不好的 PR 标题：** `Made some changes`

在 PR 描述中，解释您更改背后的"原因"，并链接到相关 issue（例如 `Fixes #123`）。

### Fork 操作

如果您正在 fork 仓库，您将能够运行 Build、Test 和 Integration test 工作流。但是，为了使集成测试运行，您需要添加一个 [GitHub 仓库密钥](https://docs.github.com/en/actions/security-for-github-actions/security-guides/using-secrets-in-github-actions#creating-secrets-for-a-repository)，值为 `GEMINI_API_KEY`，并将其设置为您拥有的有效 API 密钥。您的密钥和机密对您的仓库是私有的；没有访问权限的人无法看到您的密钥，您也无法看到与此仓库相关的任何机密。

此外，您需要点击 `Actions` 标签并为您的仓库启用工作流，您会发现这是屏幕中央的大蓝色按钮。

### 开发环境设置和工作流

本节指导贡献者如何构建、修改和理解本项目的开发设置。

### 设置开发环境

**先决条件：**

1. **Node.js：**
    - **开发：** 请使用 Node.js `~20.19.0`。由于上游开发依赖问题，需要这个特定版本。您可以使用 [nvm](https://github.com/nvm-sh/nvm) 等工具管理 Node.js 版本。
    - **生产：** 对于在生产环境中运行 CLI，任何 `>=20` 版本的 Node.js 都可以接受。
2. **Git**

### 构建流程

克隆仓库：

```bash
git clone https://github.com/google-gemini/gemini-cli.git # 或您 fork 的 URL
cd gemini-cli
```

安装 `package.json` 中定义的依赖以及根目录依赖：

```bash
npm install
```

构建整个项目（所有包）：

```bash
npm run build
```

此命令通常将 TypeScript 编译为 JavaScript，打包资源，并准备包以供执行。有关构建期间发生的更多详细信息，请参阅 `scripts/build.js` 和 `package.json` scripts。

### 启用沙箱

[沙箱](#sandboxing)强烈推荐，至少需要在 `~/.env` 中设置 `GEMINI_SANDBOX=true`，并确保沙箱提供者（例如 `macOS Seatbelt`、`docker` 或 `podman`）可用。详情请参阅[沙箱](#sandboxing)。

要从根目录构建 `gemini` CLI 工具和沙箱容器，运行 `build:all`：

```bash
npm run build:all
```

要跳过构建沙箱容器，可以改用 `npm run build`。

### 运行 CLI

要从源代码启动 Gemini CLI（构建后），从根目录运行以下命令：

```bash
npm start
```

如果您想在 gemini-cli 文件夹之外运行源代码构建，可以使用 `npm link path/to/gemini-cli/packages/cli`（参见：[文档](https://docs.npmjs.com/cli/v9/commands/npm-link)）或 `alias gemini="node path/to/gemini-cli/packages/cli"` 以使用 `gemini` 运行

### 运行测试

本项目包含两种类型的测试：单元测试和集成测试。

#### 单元测试

执行项目的单元测试套件：

```bash
npm run test
```

这将运行 `packages/core` 和 `packages/cli` 目录中的测试。在提交任何更改之前确保测试通过。对于更全面的检查，建议运行 `npm run preflight`。

#### 集成测试

集成测试旨在验证 Gemini CLI 的端到端功能。它们不作为默认 `npm run test` 命令的一部分运行。

要运行集成测试，使用以下命令：

```bash
npm run test:e2e
```

有关集成测试框架的更多详细信息，请参阅[集成测试文档](https://geminicli.com/docs/integration-tests)。

### Lint 和 preflight 检查

为确保代码质量和格式一致性，运行 preflight 检查：

```bash
npm run preflight
```

此命令将运行 ESLint、Prettier、所有测试以及项目 `package.json` 中定义的其他检查。

_专业提示_

克隆后创建一个 git precommit hook 文件以确保您的提交始终干净。

```bash
echo "
# 运行 npm 构建并检查错误
if ! npm run preflight; then
  echo "npm 构建失败。提交已中止。"
  exit 1
fi
" > .git/hooks/pre-commit && chmod +x .git/hooks/pre-commit
```

#### 格式化

通过从根目录运行以下命令单独格式化本项目中的代码：

```bash
npm run format
```

此命令使用 Prettier 根据项目的样式指南格式化代码。

#### Lint

通过从根目录运行以下命令单独对本项目中的代码进行 lint：

```bash
npm run lint
```

### 编码规范

- 请遵守整个现有代码库中使用的编码风格、模式和规范。
- 有关 AI 辅助开发的具体说明，包括 React、注释和 Git 使用规范，请参阅 [GEMINI.md](../GEMINI.md)（通常在项目根目录中找到）。
- **导入：** 特别注意导入路径。项目使用 ESLint 强制执行包之间的相对导入限制。

### 调试

#### VS Code

0. 在 VS Code 中运行 CLI 以交互式调试，按 `F5`
1. 从根目录以调试模式启动 CLI：
    ```bash
    npm run debug
    ```
    此命令在 `packages/cli` 目录内运行 `node --inspect-brk dist/gemini.js`，暂停执行直到调试器附加。然后您可以在 Chrome 浏览器中打开 `chrome://inspect` 连接到调试器。
2. 在 VS Code 中，使用"附加"启动配置（位于 `.vscode/launch.json`）。

或者，如果您更喜欢直接启动当前打开的文件，可以使用 VS Code 中的"启动程序"配置，但通常推荐使用 'F5'。

要在沙箱容器内命中断点，运行：

```bash
DEBUG=1 gemini
```

**注意：** 如果您在项目的 `.env` 文件中有 `DEBUG=true`，由于自动排除，它不会影响 gemini-cli。使用 `.gemini/.env` 文件进行 gemini-cli 特定的调试设置。

### React DevTools

要调试 CLI 基于 React 的 UI，您可以使用 React DevTools。

1. **以开发模式启动 Gemini CLI：**

    ```bash
    DEV=true npm start
    ```

2. **安装并运行 React DevTools 版本 6（匹配 CLI 的 `react-devtools-core`）：**

    您可以全局安装：

    ```bash
    npm install -g react-devtools@6
    react-devtools
    ```

    或使用 npx 直接运行：

    ```bash
    npx react-devtools@6
    ```

    您正在运行的 CLI 应用程序应该会连接到 React DevTools。
    ![](/docs/assets/connected_devtools.png)

### 沙箱

#### macOS Seatbelt

在 macOS 上，`gemini` 在 `permissive-open` 配置文件下使用 Seatbelt（`sandbox-exec`）（参见 `packages/cli/src/utils/sandbox-macos-permissive-open.sb`），该配置文件限制对项目文件夹的写入，但默认允许所有其他操作和出站网络流量（"open"）。您可以通过在环境或 `.env` 文件中设置 `SEATBELT_PROFILE=strict-open` 切换到 `strict-open` 配置文件（参见 `packages/cli/src/utils/sandbox-macos-strict-open.sb`），该配置文件同时限制读取和写入工作目录，同时允许出站网络流量。可用的内置配置文件有 `permissive-{open,proxied}`、`restrictive-{open,proxied}` 和 `strict-{open,proxied}`（参见下文了解代理网络）。如果同时创建文件 `.gemini/sandbox-macos-<profile>.sb`，也可以切换到自定义配置文件 `SEATBELT_PROFILE=<profile>` 在项目设置目录 `.gemini` 下。

#### 基于容器的沙箱（所有平台）

对于 macOS 或其他平台上更强的基于容器的沙箱，您可以在环境或 `.env` 文件中设置 `GEMINI_SANDBOX=true|docker|podman|<command>`。指定的命令（如果为 `true` 则为 `docker` 或 `podman`）必须安装在主机上。启用后，`npm run build:all` 将构建一个最小容器（"沙箱"）镜像，`npm start` 将在该容器的新实例内启动。首次构建可能需要 20-30 秒（主要是由于下载基础镜像），但此后构建和启动开销应该是最小的。默认构建（`npm run build`）不会重建沙箱。

基于容器的沙箱以读写权限挂载项目目录（和系统临时目录），并在您启动/停止 Gemini CLI 时自动启动/停止/移除。沙箱内创建的文件应自动映射到主机上的用户/组。您可以通过设置 `SANDBOX_{MOUNTS,PORTS,ENV}` 轻松指定额外的挂载、端口或环境变量。您还可以通过在项目设置目录（`.gemini`）下创建文件 `.gemini/sandbox.Dockerfile` 和/或 `.gemini/sandbox.bashrc`，并使用 `BUILD_SANDBOX=1` 运行 `gemini` 来触发构建自定义沙箱，从而完全为您的项目自定义沙箱。

#### 代理网络

所有沙箱方法，包括使用 `*-proxied` 配置文件的 macOS Seatbelt，都支持通过可以指定为 `GEMINI_SANDBOX_PROXY_COMMAND=<command>` 的自定义代理服务器限制出站网络流量，其中 `<command>` 必须启动一个代理服务器，监听 `:::8877` 以处理相关请求。参见 `docs/examples/proxy-script.md` 了解一个最小代理，仅允许到 `example.com:443` 的 `HTTPS` 连接（例如 `curl https://example.com`）并拒绝所有其他请求。代理与沙箱一起自动启动和停止。

### 手动发布

我们为每次提交向内部注册表发布一个工件。但如果您需要手动创建本地构建，则运行以下命令：

```
npm run clean
npm install
npm run auth
npm run prerelease:dev
npm publish --workspaces
```

## 文档贡献流程

我们的文档必须与代码贡献保持同步。我们希望文档清晰、简洁、对用户有帮助。我们重视：

- **清晰性：** 使用简单直接的语言。尽可能避免行话。
- **准确性：** 确保所有信息正确且最新。
- **完整性：** 涵盖功能或主题的所有方面。
- **示例：** 提供实际示例帮助用户理解如何使用 Gemini CLI。

### 入门

贡献文档的流程与贡献代码类似。

1. **Fork 仓库**并创建新分支。
2. **在 `/docs` 目录中进行更改。**
3. **在 Markdown 渲染中本地预览您的更改。**
4. **对您的更改进行 lint 和格式化。** 我们的 preflight 检查包括对文档文件的 lint 和格式化。
   ```bash
   npm run preflight
   ```
5. **打开拉取请求**提交您的更改。

### 文档结构

我们的文档使用 [sidebar.json](/docs/sidebar.json) 作为目录组织。添加新文档时：

1. 在 `/docs` 下的**适当目录中**创建您的 markdown 文件。
2. 在相关部分的 `sidebar.json` 中添加条目。
3. 确保所有内部链接使用相对路径并指向现有文件。

### 风格指南

我们遵循 [Google 开发者文档风格指南](https://developers.google.com/style)。有关写作风格、语气和格式的指导，请参阅该指南。

#### 关键风格要点

- 标题使用句子大小写。
- 在称呼读者时使用第二人称（"您"）。
- 使用现在时。
- 保持段落简短且专注。
- 使用带有适当语言标签的代码块进行语法高亮。
- 尽可能包含实际示例。

### Lint 和格式化

我们使用 `prettier` 在文档中强制执行一致的风格。`npm run preflight` 命令将检查任何 lint 问题。

您也可以单独运行 linter 和格式化器：

- `npm run lint` - 检查 lint 问题
- `npm run format` - 自动格式化 markdown 文件
- `npm run lint:fix` - 在可能的情况下自动修复 lint 问题

请确保您的贡献在提交拉取请求之前没有 lint 错误。

### 提交前

在提交您的文档拉取请求之前，请：

1. 运行 `npm run preflight` 确保所有检查通过。
2. 审查您的更改的清晰度和准确性。
3. 检查所有链接是否正常工作。
4. 确保任何代码示例已测试且可用。
5. 如果尚未签署，请签署[贡献者许可协议（CLA）](https://cla.developers.google.com/)。

### 需要帮助？

如果您对贡献文档有疑问：

- 查看我们的 [FAQ](https://geminicli.com/docs/resources/faq)。
- 查看现有文档以获取示例。
- 打开 [issue](https://github.com/google-gemini/gemini-cli/issues) 讨论您提议的更改。
- 联系维护者。

感谢您为改进 Gemini CLI 文档做出的贡献！