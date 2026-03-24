# Gemini CLI 项目上下文

Gemini CLI 是一个开源 AI 代理，将 Gemini 的强大功能直接带入终端。它专为终端优先、可扩展且强大的开发者工具而设计。

## 项目概述

- **目的：** 为 Gemini 模型提供无缝的终端接口，支持代码理解、生成、自动化以及通过 MCP（模型上下文协议）进行集成。
- **主要技术：**
  - **运行时：** Node.js（>=20.0.0，开发环境推荐 ~20.19.0）
  - **语言：** TypeScript
  - **UI 框架：** React（使用 [Ink](https://github.com/vadimdemedes/ink) 进行 CLI 渲染）
  - **测试：** Vitest
  - **打包：** esbuild
  - **代码检查/格式化：** ESLint, Prettier
- **架构：** 使用 npm workspaces 的 monorepo 结构。
  - `packages/cli`：面向用户的终端 UI、输入处理和显示渲染。
  - `packages/core`：后端逻辑、Gemini API 编排、提示词构建和工具执行。
  - `packages/a2a-server`：实验性的 Agent-to-Agent 服务器。
  - `packages/sdk`：用于嵌入 Gemini CLI 功能的编程 SDK。
  - `packages/devtools`：集成开发者工具（网络/控制台检查器）。
  - `packages/test-utils`：共享测试工具和测试框架。
  - `packages/vscode-ide-companion`：与 CLI 配对的 VS Code 扩展。

## 构建和运行

- **安装依赖：** `npm install`
- **构建全部：** `npm run build:all`（构建包、沙箱和 VS Code 伴侣）
- **构建包：** `npm run build`
- **开发模式运行：** `npm run start`
- **调试模式运行：** `npm run debug`（启用 Node.js 检查器）
- **打包项目：** `npm run bundle`
- **清理构建产物：** `npm run clean`

## 测试和质量

- **测试命令：**
  - **单元测试（全部）：** `npm run test`
  - **集成测试（E2E）：** `npm run test:e2e`
  - **工作区特定：** `npm test -w <pkg> -- <path>`（注意：`<path>` 必须相对于工作区根目录，例如 `-w @google/gemini-cli-core -- src/routing/modelRouterService.test.ts`）
- **完整验证：** `npm run preflight`（最严格的检查；运行清理、安装、构建、lint、类型检查和测试。建议在提交 PR 前运行。由于运行时间较长，仅在代码实现任务的最末尾运行。如果失败，使用更快的针对性命令（如 `npm run test`、`npm run lint` 或工作区特定测试）迭代修复，然后重新运行 `preflight`。对于简单的非代码更改（如文档或提示词更新），在任务结束时跳过 `preflight`，等待 PR 验证。）
- **单独检查：** `npm run lint` / `npm run format` / `npm run typecheck`

## 开发规范

- **贡献：** 遵循 `CONTRIBUTING.md` 中概述的流程。需要签署 Google CLA。
- **拉取请求：** 保持 PR 小而专注，并与现有 issue 关联。始终激活 `pr-creator` skill 用于 PR 生成，即使使用 `gh` CLI。
- **提交信息：** 遵循 [Conventional Commits](https://www.conventionalcommits.org/) 标准。
- **导入：** 使用特定的导入，避免包之间的受限相对导入（由 ESLint 强制执行）。
- **许可证头：** 对于所有新的源代码文件（`.ts`、`.tsx`、`.js`），包含带有当前年份的 Apache-2.0 许可证头。（例如 `Copyright 2026 Google LLC`）。这由 ESLint 强制执行。

## 测试规范

- **环境变量：** 当测试依赖环境变量的代码时，在 `beforeEach` 中使用 `vi.stubEnv('NAME', 'value')`，在 `afterEach` 中使用 `vi.unstubAllEnvs()`。避免直接修改 `process.env`，因为这可能导致测试泄漏且不够可靠。要"取消设置"变量，使用空字符串 `vi.stubEnv('NAME', '')`。

## 文档

- 当您被要求编写、编辑或审查任何文档时，始终使用 `docs-writer` skill。
- 文档位于 `docs/` 目录。
- 当代码更改导致现有文档过时或不完整时，建议更新文档。