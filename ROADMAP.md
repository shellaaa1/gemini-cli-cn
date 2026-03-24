# Gemini CLI 路线图

[官方 Gemini CLI 路线图](https://github.com/orgs/google-gemini/projects/11/)

Gemini CLI 是一个开源 AI 代理，将 Gemini 的强大功能直接带入您的终端。它提供了对 Gemini 的轻量级访问，为您提供了从提示词到模型的最直接路径。

本文档概述了 Gemini CLI 路线图的方法。在这里，您将找到我们的指导原则和我们专注开发的关键领域的细分。我们的路线图不是一个静态列表，而是一组动态的优先级，在我们的 GitHub Issues 中实时跟踪。

作为一个 [Apache 2.0 开源项目](https://github.com/google-gemini/gemini-cli?tab=Apache-2.0-1-ov-file#readme)，我们感谢并欢迎[公众贡献](https://github.com/google-gemini/gemini-cli/blob/main/CONTRIBUTING.md)，并将优先考虑那些与我们的路线图一致的贡献。如果您想提议新功能或更改我们的路线图，请先[开 issue 进行讨论](https://github.com/google-gemini/gemini-cli/issues/new/choose)。

## 免责声明

本路线图代表我们当前的思考，仅供参考。它不是对未来交付的承诺或保证。任何功能的开发、发布和时间安排可能会发生变化，我们可能会根据社区讨论以及我们的优先级演变来更新路线图。

## 指导原则

我们的开发遵循以下原则：

- **强大与简洁：** 通过直观易用的轻量级命令行界面提供对最先进 Gemini 模型的访问。
- **可扩展性：** 一个适应性强的代理，可以帮助您处理各种用例和环境，并能够在任何地方运行这些代理。
- **智能化：** Gemini CLI 应该可靠地在最佳代理工具中排名，以 SWE Bench、Terminal Bench 和 CSAT 等基准测试衡量。
- **免费开源：** 培养繁荣的开源社区，让成本不再是个人使用的障碍，PR 能快速合并。这意味着快速解决和关闭 issue、拉取请求和讨论帖子。

## 路线图如何运作

我们的路线图直接通过 GitHub Issues 管理。请参阅我们的入口路线图 Issue [这里](https://github.com/google-gemini/gemini-cli/issues/4191)。这种方法允许透明性，并为您提供直接了解或参与任何特定计划的方式。我们所有的路线图项目将标记为 Type:`Feature` 和 Label:`maintainer` 表示我们正在积极开发的功能，或 Type:`Task` 和 Label:`maintainer` 表示更详细的任务列表。

Issue 组织为提供一目了然的关键信息：

- **目标季度：** `Milestone` 表示预期的交付时间线。
- **功能领域：** 诸如 `area/model` 或 `area/tooling` 的标签对工作进行分类。
- **Issue 类型：** _工作流_ => _史诗_ => _功能_ => _任务|Bug_

要查看我们正在做什么，您可以按这些维度过滤我们的 issue。查看我们所有的项目[这里](https://github.com/orgs/google-gemini/projects/11/views/19)

## 专注领域

为了更好地组织我们的工作，我们将工作分类为几个关键功能领域。这些标签用于我们的 GitHub Issues，帮助您过滤和找到您感兴趣的计划。

- **认证：** 通过 API 密钥、Gemini Code Assist 登录等方式实现安全用户访问。
- **模型：** 支持新的 Gemini 模型、多模态、本地执行和性能调优。
- **用户体验：** 改进 CLI 的可用性、性能、交互功能和文档。
- **工具：** 内置工具和 MCP 生态系统。
- **核心：** CLI 的核心功能。
- **可扩展性：** 将 Gemini CLI 带到其他平台，例如 GitHub。
- **贡献：** 通过测试自动化和 CI/CD 流程增强改进贡献流程。
- **平台：** 管理安装、操作系统支持和底层 CLI 框架。
- **质量：** 专注于测试、可靠性、性能和整体产品质量。
- **后台代理：** 启用长时间运行的自主任务和主动协助。
- **安全与隐私：** 所有与安全和隐私相关的内容。

## 如何贡献

Gemini CLI 是一个开源项目，我们欢迎社区贡献！无论您是开发者、设计师还是热情的用户，您都可以找到我们的[社区准则](https://github.com/google-gemini/gemini-cli/blob/main/CONTRIBUTING.md)了解如何开始。有很多参与方式：

- **路线图：** 请审阅并在我们的[路线图](https://github.com/google-gemini/gemini-cli/issues/4191)中找到您想要贡献的领域。基于此的贡献将最容易集成。
- **报告错误：** 如果您发现问题，请创建一个 [bug](https://github.com/google-gemini/gemini-cli/issues/new?template=bug_report.yml)，提供尽可能多的详细信息。如果您认为这是一个阻止直接使用 CLI 的关键破坏性问题，请将其标记为 `priority/p0`。
- **建议功能：** 有好主意？我们很乐意听到！打开一个[功能请求](https://github.com/google-gemini/gemini-cli/issues/new?template=feature_request.yml)。
- **贡献代码：** 查看我们的 [CONTRIBUTING.md](https://github.com/google-gemini/gemini-cli/blob/main/CONTRIBUTING.md) 文件了解如何提交拉取请求的指南。我们有面向新贡献者的"good first issues"列表。
- **编写文档：** 帮助我们改进文档、教程和示例。我们对 Gemini CLI 的未来感到兴奋，期待与您一起构建它！