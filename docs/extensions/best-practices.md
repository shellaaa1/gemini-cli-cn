# Gemini CLI 扩展最佳实践

本指南涵盖开发、保护和维护 Gemini CLI 扩展的最佳实践。

## 开发

为 Gemini CLI 开发扩展是一个轻量级、迭代的过程。使用这些策略构建健壮且高效的扩展。

### 构建扩展结构

虽然简单扩展可能只包含几个文件，但我们建议为复杂项目采用有组织的结构。

```text
my-extension/
├── package.json
├── tsconfig.json
├── gemini-extension.json
├── src/
│   ├── index.ts
│   └── tools/
└── dist/
```

- **使用 TypeScript：** 我们强烈建议使用 TypeScript 以获得类型安全性和改进的开发者体验。
- **分离源代码和构建：** 将源代码保存在 `src/` 中，将构建产物输出到 `dist/`。
- **打包依赖：** 如果您的扩展有很多依赖，使用 `esbuild` 等工具打包它们以减少安装时间并避免冲突。

### 使用 `link` 迭代

使用 `gemini extensions link` 命令在本地开发，无需在每次更改后重新安装扩展。

```bash
cd my-extension
gemini extensions link .
```

在重新构建项目并重启会话后，代码更改立即在 CLI 中可用。

### 有效使用 `GEMINI.md`

您的 `GEMINI.md` 文件向模型提供必要的上下文。

- **关注目标：** 解释扩展的高级目的以及如何与其工具交互。
- **简洁：** 避免将详尽的文档倒入文件。使用清晰、直接的语言。
- **提供示例：** 包含模型应如何使用特定工具或命令的简要示例。

## 安全

构建扩展时遵循最小权限原则和严格的输入验证。

### 最小权限

只请求您的 MCP 服务器运行所需的权限。如果受限工具足够，避免给模型广泛的访问权限（如完整的 shell 访问）。

如果您的扩展使用强大的工具如 `run_shell_command`，在您的 `gemini-extension.json` 文件中限制它们：

```json
{
  "name": "my-safe-extension",
  "excludeTools": ["run_shell_command(rm -rf *)"]
}
```

这确保 CLI 阻止危险命令，即使模型尝试执行它们。

### 验证输入

您的 MCP 服务器在用户的机器上运行。始终验证工具输入以防止任意代码执行或未授权的文件系统访问。

```typescript
// 示例：验证路径
if (!path.resolve(inputPath).startsWith(path.resolve(allowedDir) + path.sep)) {
  throw new Error('Access denied');
}
```

### 安全存储敏感设置

如果您的扩展需要 API 密钥或其他机密，在清单中使用 `sensitive: true` 选项。这确保密钥存储在系统钥匙串中并在 CLI 输出中混淆。

```json
"settings": [
  {
    "name": "API Key",
    "envVar": "MY_API_KEY",
    "sensitive": true
  }
]
```

## 发布

遵循标准的版本控制和发布实践，确保用户获得流畅的体验。

### 语义版本控制

遵循[语义版本控制（SemVer）](https://semver.org/)清晰传达更改。

- **主版本：** 破坏性更改（例如重命名工具或更改参数）。
- **次版本：** 新功能（例如添加新工具或命令）。
- **修订版本：** 错误修复和性能改进。

### 发布渠道

使用 Git 分支管理发布渠道。这让用户在稳定性和最新功能之间选择。

```bash
# 安装稳定版本（默认分支）
gemini extensions install github.com/user/repo

# 安装开发版本
gemini extensions install github.com/user/repo --ref dev
```

### 清理产物

使用 GitHub Releases 时，确保您的存档只包含必要的文件（如 `dist/`、`gemini-extension.json` 和 `package.json`）。排除 `node_modules/` 和 `src/` 以最小化下载大小。

## 测试和验证

在向用户发布之前彻底测试您的扩展。

- **手动验证：** 使用 `gemini extensions link` 在实时 CLI 会话中测试您的扩展。验证工具出现在调试控制台（F12）中，自定义命令正确解析。
- **自动化测试：** 如果您的扩展包含 MCP 服务器，使用 Vitest 或 Jest 等框架为工具逻辑编写单元测试。您可以通过模拟传输层隔离测试 MCP 工具。

## 故障排除

使用这些提示诊断和修复常见扩展问题。

### 扩展未加载

如果您的扩展未出现在 `/extensions list` 中：

- **检查清单：** 确保 `gemini-extension.json` 在根目录中且包含有效 JSON。
- **验证名称：** 清单中的 `name` 字段必须与扩展目录名称完全匹配。
- **重启 CLI：** 扩展在会话开始时加载。更改清单或链接新扩展后重启 Gemini CLI。

### MCP 服务器故障

如果您的工具未按预期工作：

- **检查日志：** 查看 CLI 日志看 MCP 服务器是否启动失败。
- **测试命令：** 直接在终端中运行服务器的 `command` 和 `args` 以确保它在 Gemini CLI 之外正确启动。
- **调试控制台：** 在交互模式下，按 **F12** 打开调试控制台并检查工具调用和响应。

### 命令冲突

如果自定义命令无响应：

- **检查优先级：** 记住用户和项目命令优先于扩展命令。使用带前缀的名称（例如 `/extension.command`）验证扩展的版本。
- **帮助命令：** 运行 `/help` 查看所有可用命令及其来源的列表。