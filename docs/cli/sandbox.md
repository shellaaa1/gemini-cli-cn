# Gemini CLI 中的沙箱

本文档提供 Gemini CLI 中沙箱的指南，包括前提条件、快速入门和配置。

## 前提条件

在使用沙箱之前，您需要安装并设置 Gemini CLI：

```bash
npm install -g @google/gemini-cli
```

验证安装：

```bash
gemini --version
```

## 沙箱概述

沙箱将潜在危险的操作（如 shell 命令或文件修改）与您的主机系统隔离，在 AI 操作和您的环境之间提供安全屏障。

沙箱的好处包括：

- **安全性**：防止意外的系统损坏或数据丢失。
- **隔离性**：将文件系统访问限制在项目目录内。
- **一致性**：确保不同系统间的可复现环境。
- **安全性**：降低处理不受信任代码或实验命令时的风险。

## 沙箱方法

您理想的沙箱方法可能因平台和您偏好的容器解决方案而异。

### 1. macOS Seatbelt（仅限 macOS）

使用 `sandbox-exec` 的轻量级内置沙箱。

**默认配置**：`permissive-open` - 限制项目目录外的写入但允许大多数其他操作。

### 2. 基于容器（Docker/Podman）

跨平台沙箱，具有完整的进程隔离。

**注意**：需要在本地构建沙箱镜像或使用组织注册表中的已发布镜像。

### 3. Windows 原生沙箱（仅限 Windows）

... **故障排除和副作用：**

Windows 原生沙箱使用 `icacls` 命令对需要写入的文件和目录设置"Low Mandatory Level"。

- **持久性**：这些完整性级别更改在文件系统上是持久的。即使沙箱会话结束后，沙箱创建或修改的文件将保留其"Low"完整性级别。
- **手动重置**：如果需要重置文件或目录的完整性级别，可以使用：
  ```powershell
  icacls "C:\path\to\dir" /setintegritylevel Medium
  ```
- **系统文件夹**：沙箱管理器会自动跳过对系统文件夹（如 `C:\Windows`）设置完整性级别以确保安全。

### 4. gVisor / runsc（仅限 Linux）

可用的最强隔离：通过 [gVisor](https://github.com/google/gvisor) 在用户空间内核内运行容器。gVisor 拦截所有容器系统调用并在用 Go 编写的沙箱内核中处理它们，在 AI 操作和主机 OS 之间提供强大的安全屏障。

**前提条件：**

- Linux（gVisor 仅支持 Linux）
- Docker 已安装并运行
- gVisor/runsc 运行时已配置

当您设置 `sandbox: "runsc"` 时，Gemini CLI 运行 `docker run --runtime=runsc ...` 以使用 gVisor 隔离执行容器。runsc 不会自动检测；您必须显式指定（例如 `GEMINI_SANDBOX=runsc` 或 `sandbox: "runsc"`）。

要设置 runsc：

1. 安装 runsc 二进制文件。
2. 配置 Docker 守护进程使用 runsc 运行时。
3. 验证安装。

### 4. LXC/LXD（仅限 Linux，实验性）

使用 LXC/LXD 的全系统容器沙箱。与 Docker/Podman 不同，LXC 容器运行完整的 Linux 系统，包含 `systemd`、`snapd` 和其他系统服务。这非常适合在标准 Docker 容器中无法工作的工具，如 Snapcraft 和 Rockcraft。

**前提条件**：

- 仅限 Linux。
- LXC/LXD 必须已安装（`snap install lxd` 或 `apt install lxd`）。
- 在启动 Gemini CLI 之前必须创建并运行容器。Gemini **不会**自动创建容器。

**快速设置**：

```bash
# 初始化 LXD（仅首次）
lxd init --auto

# 创建并启动 Ubuntu 容器
lxc launch ubuntu:24.04 gemini-sandbox

# 启用 LXC 沙箱
export GEMINI_SANDBOX=lxc
gemini -p "build the project"
```

**自定义容器名称**：

```bash
export GEMINI_SANDBOX=lxc
export GEMINI_SANDBOX_IMAGE=my-snapcraft-container
gemini -p "build the snap"
```

**限制**：

- 仅限 Linux（LXC 在 macOS 或 Windows 上不可用）。
- 容器必须已存在且正在运行。
- 工作区目录以相同的绝对路径绑定挂载到容器中 — 该路径在容器内必须可写。
- 与需要完整系统的 Snapcraft 或 Rockcraft 等工具一起使用。

## 快速入门

```bash
# 使用命令标志启用沙箱
gemini -s -p "analyze the code structure"
```

**使用环境变量**

**macOS/Linux**

```bash
export GEMINI_SANDBOX=true
gemini -p "run the test suite"
```

**Windows (PowerShell)**

```powershell
$env:GEMINI_SANDBOX="true"
gemini -p "run the test suite"
```

**在 settings.json 中配置**

```json
{
  "tools": {
    "sandbox": "docker"
  }
}
```

## 配置

### 启用沙箱（按优先级顺序）

1. **命令标志**：`-s` 或 `--sandbox`
2. **环境变量**：`GEMINI_SANDBOX=true|docker|podman|sandbox-exec|runsc|lxc`
3. **设置文件**：`settings.json` 文件的 `tools` 对象中的 `"sandbox": true`（例如 `{"tools": {"sandbox": true}}`）。

### macOS Seatbelt 配置文件

内置配置文件（通过 `SEATBELT_PROFILE` 环境变量设置）：

- `permissive-open`（默认）：写入限制，允许网络
- `permissive-proxied`：写入限制，通过代理网络
- `restrictive-open`：严格限制，允许网络
- `restrictive-proxied`：严格限制，通过代理网络
- `strict-open`：读写限制，允许网络
- `strict-proxied`：读写限制，通过代理网络

### 自定义沙箱标志

对于基于容器的沙箱，您可以使用 `SANDBOX_FLAGS` 环境变量将自定义标志注入 `docker` 或 `podman` 命令。这对高级配置很有用，例如为特定用例禁用安全功能。

**示例（Podman）**：

要禁用卷挂载的 SELinux 标签，您可以设置：

**macOS/Linux**

```bash
export SANDBOX_FLAGS="--security-opt label=disable"
```

**Windows (PowerShell)**

```powershell
$env:SANDBOX_FLAGS="--security-opt label=disable"
```

可以提供多个标志作为空格分隔的字符串：

**macOS/Linux**

```bash
export SANDBOX_FLAGS="--flag1 --flag2=value"
```

**Windows (PowerShell)**

```powershell
$env:SANDBOX_FLAGS="--flag1 --flag2=value"
```

## Linux UID/GID 处理

沙箱自动处理 Linux 上的用户权限。使用以下命令覆盖这些权限：

**macOS/Linux**

```bash
export SANDBOX_SET_UID_GID=true   # 强制使用主机 UID/GID
export SANDBOX_SET_UID_GID=false  # 禁用 UID/GID 映射
```

**Windows (PowerShell)**

```powershell
$env:SANDBOX_SET_UID_GID="true"   # 强制使用主机 UID/GID
$env:SANDBOX_SET_UID_GID="false"  # 禁用 UID/GID 映射
```

## 故障排除

### 常见问题

**"Operation not permitted"**

- 操作需要访问沙箱外部。
- 尝试更宽松的配置文件或添加挂载点。

**缺少命令**

- 添加到自定义 Dockerfile。
- 通过 `sandbox.bashrc` 安装。

**网络问题**

- 检查沙箱配置文件是否允许网络。
- 验证代理配置。

### 调试模式

```bash
DEBUG=1 gemini -s -p "debug command"
```

<!-- prettier-ignore -->
> [!NOTE]
> 如果您在项目的 `.env` 文件中有 `DEBUG=true`，由于自动排除，
> 它不会影响 gemini-cli。使用 `.gemini/.env` 文件进行 gemini-cli 特定的调试设置。

### 检查沙箱

```bash
# 检查环境
gemini -s -p "run shell command: env | grep SANDBOX"

# 列出挂载
gemini -s -p "run shell command: mount | grep workspace"
```

## 安全说明

- 沙箱降低但不会消除所有风险。
- 使用允许您工作的最严格配置文件。
- 容器开销在首次构建后很小。
- GUI 应用程序可能在沙箱中无法工作。

## 相关文档

- [配置](../reference/configuration.md)：完整配置选项。
- [命令](../reference/commands.md)：可用命令。
- [故障排除](../resources/troubleshooting.md)：一般故障排除。