# Gemini CLI 安装、执行和发布

本文档概述 Gemini CLI 的系统要求、安装方法和发布类型。

## 推荐系统规格

- **操作系统：**
  - macOS 15+
  - Windows 11 24H2+
  - Ubuntu 20.04+
- **硬件：**
  - "轻度"使用：4GB+ RAM（短会话、常见任务和编辑）
  - "重度"使用：16GB+ RAM（长会话、大型代码库、深度上下文）
- **运行时：** Node.js 20.0.0+
- **Shell：** Bash、Zsh 或 PowerShell
- **位置：** [Gemini Code Assist 支持的位置](https://developers.google.com/gemini-code-assist/resources/available-locations#americas)
- **需要互联网连接**

## 安装 Gemini CLI

我们建议大多数用户使用以下安装方法之一安装 Gemini CLI：

- npm
- Homebrew
- MacPorts
- Anaconda

注意 Gemini CLI 预装在 [**Cloud Shell**](https://docs.cloud.google.com/shell/docs) 和 [**Cloud Workstations**](https://cloud.google.com/workstations) 上。

### 使用 npm 全局安装

```bash
npm install -g @google/gemini-cli
```

### 使用 Homebrew 全局安装（macOS/Linux）

```bash
brew install gemini-cli
```

### 使用 MacPorts 全局安装（macOS）

```bash
sudo port install gemini-cli
```

### 使用 Anaconda 安装（用于受限环境）

```bash
# 创建并激活新环境
conda create -y -n gemini_env -c conda-forge nodejs
conda activate gemini_env

# 通过 npm 全局安装 Gemini CLI（在环境内）
npm install -g @google/gemini-cli
```

## 运行 Gemini CLI

对于大多数用户，我们建议使用 `gemini` 命令运行 Gemini CLI：

```bash
gemini
```

有关选项和附加命令列表，请参阅 [CLI 速查表](../cli/cli-reference.md)。

您也可以使用以下高级方法之一运行 Gemini CLI：

- 使用 npx 即时运行。您可以无需永久安装运行 Gemini CLI。
- 在沙箱中运行。此方法提供更高的安全性和隔离性。
- 从源代码运行。推荐给项目贡献者。

### 使用 npx 即时运行

```bash
# 使用 npx（无需安装）
npx @google/gemini-cli
```

您也可以直接从 GitHub 的主分支执行 CLI，这对测试仍在开发中的功能很有帮助：

```bash
npx https://github.com/google-gemini/gemini-cli
```

### 在沙箱中运行（Docker/Podman）

为了安全和隔离，Gemini CLI 可以在容器内运行。这是 CLI 执行可能有副作用的工具的默认方式。

- **直接从注册表运行：** 您可以直接运行发布的沙箱镜像。这对于只有 Docker 并想运行 CLI 的环境很有用。
  ```bash
  # 运行发布的沙箱镜像
  docker run --rm -it us-docker.pkg.dev/gemini-code-dev/gemini-cli/sandbox:0.1.1
  ```
- **使用 `--sandbox` 标志：** 如果您在本地安装了 Gemini CLI（使用上述标准安装），您可以指示它在沙箱容器内运行。
  ```bash
  gemini --sandbox -y -p "your prompt here"
  ```

### 从源代码运行（推荐给 Gemini CLI 贡献者）

项目贡献者将希望直接从源代码运行 CLI。

- **开发模式：** 此方法提供热重载，对活跃开发很有用。
  ```bash
  # 从仓库根目录
  npm run start
  ```
- **生产模式（链接包）：** 此方法通过链接本地包模拟全局安装。对于在生产工作流中测试本地构建很有用。

  ```bash
  # 将本地 cli 包链接到全局 node_modules
  npm link packages/cli

  # 现在您可以使用 `gemini` 命令运行本地版本
  gemini
  ```

## 发布

Gemini CLI 有三个发布渠道：nightly、preview 和 stable。对于大多数用户，我们推荐 stable 发布，这是默认安装。

### Stable（稳定版）

每周发布新的稳定版。稳定版是上周 `preview` 版本的升级，包含任何错误修复。稳定版使用 `latest` 标签，但省略标签也默认安装最新稳定版：

```bash
# 两个命令都安装最新稳定版
npm install -g @google/gemini-cli
npm install -g @google/gemini-cli@latest
```

### Preview（预览版）

每周发布新的预览版。这些版本未经过完全测试，可能包含回归或其他未解决的问题。使用 `preview` 标签试用预览版：

```bash
npm install -g @google/gemini-cli@preview
```

### Nightly（每日版）

每天发布 nightly 版本。Nightly 版本包含发布时主分支的所有更改。应假设有待验证和问题。您可以使用 `nightly` 标签安装来帮助测试最新更改：

```bash
npm install -g @google/gemini-cli@nightly
```