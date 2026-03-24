# Gemini CLI 发布流程

## `dev` 与 `prod` 环境

我们的发布流程同时支持 `dev` 和 `prod` 环境。

`dev` 环境推送到 GitHub 托管的私有 NPM 仓库，包名以 `@google-gemini/**` 开头，而不是 `@google/**`。

`prod` 环境通过 Wombat Dressing Room 推送到公共全球 NPM 注册表，这是 Google 管理 `@google/**` 命名空间下 NPM 包的系统。所有包都命名为 `@google/**`。

更多信息可以在 [NPM 包概述](npm.md) 中找到。

### 包作用域

| 包         | `prod` (Wombat Dressing Room) | `dev` (GitHub 私有 NPM 仓库)              |
| ---------- | ----------------------------- | ----------------------------------------- |
| CLI        | @google/gemini-cli            | @google-gemini/gemini-cli                 |
| Core       | @google/gemini-cli-core       | @google-gemini/gemini-cli-core A2A Server |
| A2A Server | @google/gemini-cli-a2a-server | @google-gemini/gemini-cli-a2a-server      |

## 发布节奏和标签

我们将尽可能遵循 https://semver.org/，但会在需要偏离时进行说明。我们的每周发布将是次版本号递增，发布之间的任何错误或热修复将作为最新版本的补丁版本发布。

每周二约 20:00 UTC 将发布新的稳定版和预览版。推广流程是：

- 代码提交到 main 分支，每晚推送到 nightly
- 在 main 上停留不超过 1 周后，代码被推广到 `preview` 频道
- 1 周后，最新的 `preview` 频道被推广到 `stable` 频道
- 补丁修复将根据需要针对 `preview` 和 `stable` 发布，每次最终"补丁"版本号递增。

### 预览版

这些版本尚未经过充分验证，可能包含回归或其他未解决的问题。请帮助我们测试，使用 `preview` 标签安装。

```bash
npm install -g @google/gemini-cli@preview
```

### 稳定版

这是上周发布的完整推广，加上任何错误修复和验证。使用 `latest` 标签。

```bash
npm install -g @google/gemini-cli@latest
```

### 每夜版

- 每天 UTC 00:00 发布新版本。这将包含发布时 main 分支的所有更改。应假设存在待验证的问题。使用 `nightly` 标签。

```bash
npm install -g @google/gemini-cli@nightly
```

## 每周发布推广

每周二，值班工程师将触发"Promote Release"工作流。这个单一操作自动化了整个每周发布流程：

1. **将预览版推广到稳定版：** 工作流识别最新的 `preview` 发布并将其推广到 `stable`。这成为 npm 上的新 `latest` 版本。
2. **将每夜版推广到预览版：** 最新的 `nightly` 发布随后被推广为新的 `preview` 版本。
3. **为下一个每夜版做准备：** 自动创建并合并一个 PR，以提升 main 分支中的版本，为下一个每夜发布做准备。

此流程确保了可靠、一致的发布节奏，同时最大限度地减少了人工干预。

### 版本控制的真相来源

为确保最高的可靠性，发布推广流程使用 **NPM 注册表作为唯一的真相来源** 来确定每个发布频道（`stable`、`preview` 和 `nightly`）的当前版本。

1. **从 NPM 获取：** 工作流首先查询 NPM 的 `dist-tags`（`latest`、`preview`、`nightly`）来获取用户当前可用的包的确切版本字符串。
2. **完整性交叉检查：** 对于从 NPM 检索到的每个版本，工作流执行关键的完整性检查：
   - 验证仓库中存在相应的 **git 标签**。
   - 验证已创建相应的 **GitHub release**。
3. **发现差异时停止：** 如果 NPM 上列出的版本缺少 git 标签或 GitHub Release，工作流将立即失败。此严格检查可防止从不完整或损坏的先前发布进行推广，并提醒值班工程师存在需要手动解决的发布状态不一致问题。
4. **计算下一个版本：** 只有在这些检查通过后，工作流才会根据从 NPM 检索的可信版本号继续计算下一个语义版本。

这种以 NPM 为先的方法，辅以完整性检查，使发布流程高度可靠，防止了仅依赖 git 历史或 API 输出时可能出现的版本不一致问题。

## 手动发布

对于需要在常规每夜和每周推广计划之外发布的情况，且未被补丁流程覆盖的情况，您可以使用 `Release: Manual` 工作流。此工作流提供了一种直接方式，可以从任何分支、标签或提交 SHA 发布特定版本。

### 如何创建手动发布

1. 导航到仓库的 **Actions** 标签页。
2. 从列表中选择 **Release: Manual** 工作流。
3. 点击 **Run workflow** 下拉按钮。
4. 填写所需的输入：
   - **Version**：要发布的确切版本（例如 `v0.6.1`）。必须是带有 `v` 前缀的有效语义版本。
   - **Ref**：要从中发布的分支、标签或完整提交 SHA。
   - **NPM Channel**：要发布到的 npm 频道。选项包括 `preview`、`nightly`、`latest`（用于稳定版发布）和 `dev`。默认为 `dev`。
   - **Dry Run**：保留为 `true` 以运行所有步骤但不发布，或设置为 `false` 以执行实际发布。
   - **Force Skip Tests**：设置为 `true` 以跳过测试套件。不建议用于生产发布。
   - **Skip GitHub Release**：设置为 `true` 以跳过创建 GitHub release，仅创建 npm release。
   - **Environment**：选择适当的环境。`dev` 环境用于测试。`prod` 环境用于生产发布。`prod` 是默认值，需要发布管理员的授权。
5. 点击 **Run workflow**。

工作流随后将进行测试（如未跳过）、构建并发布。如果工作流在非 dry run 期间失败，它将自动创建一个包含失败详情的 GitHub issue。

## 回退/前进

如果发布存在严重回归，您可以通过更改 npm `dist-tag` 快速回退到以前的稳定版本或前进到新的补丁版本。`Release: Change Tags` 工作流提供了一种安全可控的方式来实现这一点。

这是回退和前进的首选方法，因为它不需要完整的发布周期。

### 如何更改发布标签

1. 导航到仓库的 **Actions** 标签页。
2. 从列表中选择 **Release: Change Tags** 工作流。
3. 点击 **Run workflow** 下拉按钮。
4. 填写所需的输入：
   - **Version**：您希望标签指向的现有包版本（例如 `0.5.0-preview-2`）。此版本**必须**已经发布到 npm 注册表。
   - **Channel**：要应用的 npm `dist-tag`（例如 `preview`、`stable`）。
   - **Dry Run**：保留为 `true` 以记录操作但不进行更改，或设置为 `false` 以执行实际的标签更改。
   - **Environment**：选择适当的环境。`dev` 环境用于测试。`prod` 环境用于生产发布。`prod` 是默认值，需要发布管理员的授权。
5. 点击 **Run workflow**。

工作流随后将为相应的 `gemini-cli`、`gemini-cli-core` 和 `gemini-cli-a2a-server` 包运行 `npm dist-tag add`，将指定频道指向指定版本。

## 补丁发布

如果 `main` 上已修复的严重错误需要在 `stable` 或 `preview` 发布上打补丁，现在的流程已高度自动化。

### 如何打补丁

#### 1. 创建补丁 Pull Request

有两种方式创建补丁 pull request：

**选项 A：从 GitHub 评论创建（推荐）**

包含修复的 pull request 合并后，维护者可以在同一个 PR 上添加以下格式的评论：

`/patch [channel]`

- **channel**（可选）：
  - _无频道_ - 同时对稳定版和预览版频道打补丁（默认，大多数修复推荐）
  - `both` - 同时对稳定版和预览版频道打补丁（与默认相同）
  - `stable` - 仅对稳定版频道打补丁
  - `preview` - 仅对预览版频道打补丁

示例：

- `/patch`（同时对稳定版和预览版打补丁 - 默认）
- `/patch both`（同时对稳定版和预览版打补丁 - 显式）
- `/patch stable`（仅对稳定版打补丁）
- `/patch preview`（仅对预览版打补丁）

`Release: Patch from Comment` 工作流将自动找到合并提交 SHA 并触发 `Release: Patch (1) Create PR` 工作流。如果 PR 尚未合并，它将发布一条评论说明失败。

**选项 B：手动触发工作流**

导航到 **Actions** 标签页并运行 **Release: Patch (1) Create PR** 工作流。

- **Commit**：您想要 cherry-pick 的 main 分支上提交的完整 SHA。
- **Channel**：您想要打补丁的频道（`stable` 或 `preview`）。

此工作流将自动：

1. 找到该频道的最新发布标签。
2. 如果不存在则从该标签创建发布分支（例如 `release/v0.5.1-pr-12345`）。
3. 从发布分支创建新的热修复分支。
4. 将您指定的提交 cherry-pick 到热修复分支。
5. 从热修复分支创建 pull request 回发布分支。

#### 2. 审查并合并

审查自动创建的 pull request(s) 以确保 cherry-pick 成功且更改正确。批准后，合并 pull request。

<!-- prettier-ignore -->
> [!WARNING]
> `release/*` 分支受分支保护规则保护。对这些分支之一的 pull request
> 需要至少一位代码所有者的审查才能合并。这确保不会发布未经授权的代码。

#### 2.5. 向热修复添加多个提交（高级）

如果您需要在单个补丁发布中包含多个修复，可以在初始补丁 PR 创建后向热修复分支添加额外的提交：

1. **从主要修复开始**：在最重要的 PR 上使用 `/patch`（或 `/patch both`）创建初始热修复分支和 PR。

2. **本地检出热修复分支**：

   ```bash
   git fetch origin
   git checkout hotfix/v0.5.1/stable/cherry-pick-abc1234  # 使用 PR 中的实际分支名
   ```

3. **Cherry-pick 额外的提交**：

   ```bash
   git cherry-pick <commit-sha-1>
   git cherry-pick <commit-sha-2>
   # 添加所需的提交数量
   ```

4. **推送更新的分支**：

   ```bash
   git push origin hotfix/v0.5.1/stable/cherry-pick-abc1234
   ```

5. **测试和审查**：现有的补丁 PR 将自动更新您的额外提交。彻底测试，因为您现在正在一起发布多个更改。

6. **更新 PR 描述**：考虑更新 PR 标题和描述以反映它包含多个修复。

这种方法允许您将相关修复分组到单个补丁发布中，同时保持对包含内容和如何解决冲突的完全控制。

#### 3. 自动发布

合并 pull request 后，`Release: Patch (2) Trigger` 工作流会自动触发。然后它将启动 `Release: Patch (3) Release` 工作流，该工作流将：

1. 构建并测试打补丁的代码。
2. 将新补丁版本发布到 npm。
3. 创建包含补丁说明的新 GitHub release。

这个完全自动化的流程确保补丁以一致可靠的方式创建和发布。

#### 故障排除：旧分支工作流

**问题**：如果补丁触发工作流失败，出现类似"Resource not accessible by integration"的错误或引用不存在的工作流文件（例如 `patch-release.yml`），这表明热修复分支包含过旧版本的工作流文件。

**根本原因**：当 PR 合并时，GitHub Actions 从**源分支**（热修复分支）运行工作流定义，而不是从目标分支（发布分支）。如果热修复分支是从早于工作流改进的旧发布分支创建的，它将使用旧的工作流逻辑。

**解决方案**：

**选项 1：手动触发（快速修复）** 从包含最新工作流代码的分支手动触发更新的工作流：

```bash
# 对于跳过测试的预览频道补丁
gh workflow run release-patch-2-trigger.yml --ref <branch-with-updated-workflow> \
  --field ref="hotfix/v0.6.0-preview.2/preview/cherry-pick-abc1234" \
  --field workflow_ref=<branch-with-updated-workflow> \
  --field dry_run=false \
  --field force_skip_tests=true

# 对于稳定频道补丁
gh workflow run release-patch-2-trigger.yml --ref <branch-with-updated-workflow> \
  --field ref="hotfix/v0.5.1/stable/cherry-pick-abc1234" \
  --field workflow_ref=<branch-with-updated-workflow> \
  --field dry_run=false \
  --field force_skip_tests=false

# 使用 main 分支的示例（最常见的情况）
gh workflow run release-patch-2-trigger.yml --ref main \
  --field ref="hotfix/v0.6.0-preview.2/preview/cherry-pick-abc1234" \
  --field workflow_ref=main \
  --field dry_run=false \
  --field force_skip_tests=true
```

**注意**：将 `<branch-with-updated-workflow>` 替换为包含最新工作流改进的分支（通常是 `main`，但如果测试更新也可能是功能分支）。

**选项 2：更新热修复分支** 将最新的 main 分支合并到您的热修复分支以获取更新的工作流：

```bash
git checkout hotfix/v0.6.0-preview.2/preview/cherry-pick-abc1234
git merge main
git push
```

然后关闭并重新打开 PR 以使用更新后的版本重新触发工作流。

**选项 3：直接触发发布** 完全跳过触发工作流，直接运行发布工作流：

```bash
# 用适当的值替换 channel 和 release_ref
gh workflow run release-patch-3-release.yml --ref main \
  --field type="preview" \
  --field dry_run=false \
  --field force_skip_tests=true \
  --field release_ref="release/v0.6.0-preview.2"
```

### Docker

我们还运行一个名为 [release-docker.yml](../.gcp/release-docker.yml) 的 Google cloud build。它会发布沙箱 docker 以匹配您的发布。一旦服务账号权限问题解决，这也将移至 GH 并与主发布文件合并。

## 发布验证

推送新发布后，应进行冒烟测试以确保包按预期工作。可以通过本地安装包并运行一组测试来验证它们是否正常运行。

- `npx -y @google/gemini-cli@latest --version` 验证推送是否按预期工作（如果您没有进行 rc 或 dev 标签）
- `npx -y @google/gemini-cli@<release tag> --version` 验证标签是否正确推送
- _这会破坏本地环境_
  `npm uninstall @google/gemini-cli && npm uninstall -g @google/gemini-cli && npm cache clean --force && npm install @google/gemini-cli@<version>`
- 建议进行基本的冒烟测试，运行一些 llm 命令和工具以确保包按预期工作。我们将在未来对此进行更正式的规范。

## 本地测试和验证：打包和发布流程的更改

如果您需要测试发布流程而不实际发布到 NPM 或创建公共 GitHub release，可以从 GitHub UI 手动触发工作流。

1. 转到仓库的 [Actions 标签页](https://github.com/google-gemini/gemini-cli/actions/workflows/release-manual.yml)。
2. 点击"Run workflow"下拉菜单。
3. 保持 `dry_run` 选项勾选（`true`）。
4. 点击"Run workflow"按钮。

这将运行整个发布流程，但会跳过 `npm publish` 和 `gh release create` 步骤。您可以检查工作流日志以确保一切按预期工作。

在提交之前，在本地测试任何打包和发布流程的更改至关重要。这确保包将正确发布，并且在用户安装时按预期工作。

要验证您的更改，您可以执行发布流程的 dry run。这将模拟发布流程而不实际将包发布到 npm 注册表。

```bash
npm_package_version=9.9.9 SANDBOX_IMAGE_REGISTRY="registry" SANDBOX_IMAGE_NAME="thename" npm run publish:npm --dry-run
```

此命令将执行以下操作：

1. 构建所有包。
2. 运行所有 prepublish 脚本。
3. 创建将要发布到 npm 的包 tarball。
4. 打印将要发布的包的摘要。

然后您可以检查生成的 tarball 以确保它们包含正确的文件，并且 `package.json` 文件已正确更新。Tarball 将在每个包目录的根目录中创建（例如 `packages/cli/google-gemini-cli-0.1.6.tgz`）。

通过执行 dry run，您可以确信您对打包流程的更改是正确的，包将成功发布。

## 发布深入解析

发布流程为不同的分发渠道创建两种不同类型的产物：用于 NPM 注册表的标准包和用于 GitHub Releases 的单个自包含可执行文件。

以下是关键阶段：

**阶段 1：预发布健全检查和版本控制**

- **发生什么：** 在移动任何文件之前，流程确保项目处于良好状态。这涉及运行测试、linting 和类型检查（`npm run preflight`）。根 `package.json` 和 `packages/cli/package.json` 中的版本号更新为新发布版本。

**阶段 2：为 NPM 构建源代码**

- **发生什么：** `packages/core/src` 和 `packages/cli/src` 中的 TypeScript 源代码被编译为标准 JavaScript。
- **文件移动：**
  - `packages/core/src/**/*.ts` -> 编译为 -> `packages/core/dist/`
  - `packages/cli/src/**/*.ts` -> 编译为 -> `packages/cli/dist/`
- **原因：** 开发期间编写的 TypeScript 代码需要转换为 Node.js 可以运行的普通 JavaScript。`core` 包首先构建，因为 `cli` 包依赖于它。

**阶段 3：将标准包发布到 NPM**

- **发生什么：** 对 `@google/gemini-cli-core` 和 `@google/gemini-cli` 包运行 `npm publish` 命令。
- **原因：** 这将它们作为标准 Node.js 包发布。通过 `npm install -g @google/gemini-cli` 安装的用户将下载这些包，`npm` 将自动处理安装 `@google/gemini-cli-core` 依赖。这些包中的代码没有打包成单个文件。

**阶段 4：组装并创建 GitHub release 资产**

此阶段在 NPM 发布 _之后_ 发生，并创建启用直接从 GitHub 仓库 `npx` 使用的单文件可执行文件。

1. **创建 JavaScript bundle：**
   - **发生什么：** 来自 `packages/core/dist` 和 `packages/cli/dist` 的构建 JavaScript，以及所有第三方 JavaScript 依赖，被 `esbuild` 打包成单个可执行的 JavaScript 文件（例如 `gemini.js`）。`node-pty` 库被排除在此 bundle 之外，因为它包含原生二进制文件。
   - **原因：** 这创建了一个包含所有必要应用程序代码的单个优化文件。它简化了希望在不进行完整 `npm install` 的情况下运行 CLI 的用户的执行，因为所有依赖（包括 `core` 包）都直接包含在内。

2. **组装 `bundle` 目录：**
   - **发生什么：** 在项目根目录创建临时 `bundle` 文件夹。单个 `gemini.js` 可执行文件与其他必要文件一起放入其中。
   - **文件移动：**
     - `gemini.js`（来自 esbuild）-> `bundle/gemini.js`
     - `README.md` -> `bundle/README.md`
     - `LICENSE` -> `bundle/LICENSE`
     - `packages/cli/src/utils/*.sb`（沙箱配置文件）-> `bundle/`
   - **原因：** 这创建了一个干净、自包含的目录，包含运行 CLI 和了解其许可及使用说明所需的一切。

3. **创建 GitHub release：**
   - **发生什么：** `bundle` 目录的内容，包括 `gemini.js` 可执行文件，作为资产附加到新的 GitHub Release。
   - **原因：** 这使 CLI 的单文件版本可供直接下载，并启用 `npx https://github.com/google-gemini/gemini-cli` 命令，该命令下载并运行此特定的打包资产。

**产物摘要**

- **NPM：** 发布标准的、未打包的 Node.js 包。主要产物是 `packages/cli/dist` 中的代码，它依赖于 `@google/gemini-cli-core`。
- **GitHub release：** 发布单个打包的 `gemini.js` 文件，包含所有依赖，便于通过 `npx` 执行。

这种双产物流程确保传统 `npm` 用户和喜欢 `npx` 便利性的用户都能获得优化的体验。

## 通知

失败的发布工作流将自动创建带有 `release-failure` 标签的 issue。

当创建此类型的 issue 时，将向维护者的聊天频道发送通知。

### 修改聊天通知

通知使用 [GitHub for Google Chat](https://workspace.google.com/marketplace/app/github_for_google_chat/536184076190)。要修改通知，请在聊天空间中使用 `/github-settings`。

<!-- prettier-ignore -->
> [!WARNING]
> 以下说明描述了一个脆弱的变通方法，取决于聊天应用 UI 的内部结构。
> 它很可能在未来的更新中失效。

可用标签列表目前未正确填充。如果您想添加按字母顺序不在仓库前 30 个标签中的标签，您必须使用浏览器的开发者工具手动修改 UI：

1. 打开浏览器的开发者工具（例如 Chrome DevTools）。
2. 在 `/github-settings` 对话框中，检查标签列表。
3. 找到代表标签的 `<li>` 元素之一。
4. 在 HTML 中，将该 `<li>` 元素的 `data-option-value` 属性修改为所需的标签名称（例如 `release-failure`）。
5. 在 UI 中点击您修改的标签以选择它，然后保存您的设置。