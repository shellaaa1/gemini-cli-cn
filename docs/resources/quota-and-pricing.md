# Gemini CLI：配额和定价

Gemini CLI 提供慷慨的免费层级，覆盖许多个人开发者的使用场景。对于企业或专业用途，或者如果您需要增加配额，根据您的身份验证账户类型有几种选项可用。

有关可用订阅的高级比较并选择适合您需求的配额，请参阅 [计划页面](https://geminicli.com/plans/)。

## 概述

本文概述了使用不同身份验证方法时 Gemini CLI 的具体配额和定价。

通常有三个类别可供选择：

- 免费使用：适合实验和轻度使用。
- 付费层级（固定价格）：适合需要更慷慨的每日配额和可预测成本的个人开发者或企业。
- 按量付费：专业使用、长时间运行任务或需要完全控制使用量时的最灵活选项。

## 免费使用

Gemini CLI 的访问从慷慨的免费层级开始，非常适合实验和轻度使用。

您的免费使用受以下限制约束，这取决于您的授权类型。

### 使用 Google 登录（Gemini Code Assist for individuals）

对于通过使用其 Google 账户访问 Gemini Code Assist for individuals 进行身份验证的用户。这包括：

- 1000 次模型请求 / 用户 / 天
- 60 次模型请求 / 用户 / 分钟
- 模型请求将在 Gemini 模型系列中进行，由 Gemini CLI 决定。

了解更多信息请访问 [Gemini Code Assist for Individuals 限制](https://developers.google.com/gemini-code-assist/resources/quotas#quotas-for-agent-mode-gemini-cli)。

### 使用 Gemini API 密钥登录（未付费）

如果您使用的是 Gemini API 密钥，您也可以受益于免费层级。这包括：

- 250 次模型请求 / 用户 / 天
- 10 次模型请求 / 用户 / 分钟
- 仅限 Flash 模型的模型请求。

了解更多信息请访问 [Gemini API 速率限制](https://ai.google.dev/gemini-api/docs/rate-limits)。

### 使用 Vertex AI 登录（快速模式）

Vertex AI 提供快速模式，无需启用计费。这包括：

- 90 天后您需要启用计费。
- 配额和模型因您的账户而异。

了解更多信息请访问 [Vertex AI 快速模式限制](https://cloud.google.com/vertex-ai/generative-ai/docs/start/express-mode/overview#quotas)。

## 付费层级：固定成本的更高限制

如果您用完了初始请求数量，您可以通过升级到以下订阅之一继续受益于 Gemini CLI：

### 个人

这些层级适用于您使用个人账户登录时。要验证您是否使用个人账户，请访问 [Google One](https://one.google.com/about/plans?hl=en-US&g1_landing_page=0)：

- 如果您使用个人账户，您将看到您的个人仪表板。
- 如果您不使用个人账户，您将看到："You're currently signed in to your Google Workspace Account."

**支持的层级：** _- 未在上面列出的层级，包括 Google AI Plus，不受支持。_

- [Google AI Pro 和 AI Ultra](https://gemini.google/subscriptions/)。推荐给个人开发者。配额和定价基于固定价格订阅。

  对于可预测的成本，您可以使用 Google 登录。

  了解更多信息请访问 [Gemini Code Assist 配额和限制](https://developers.google.com/gemini-code-assist/resources/quotas)

### 通过您的组织

这些层级适用于您使用 Google Workspace 账户登录时。

- 要验证您的账户类型，请访问 [Google One 页面](https://one.google.com/about/plans?hl=en-US&g1_landing_page=0)。
- 如果您看到消息 "You're currently signed in to your Google Workspace Account"，则您使用的是工作区账户。

**支持的层级：** _- 未在上面列出的层级，包括 Workspace AI Standard/Plus 和 AI Expanded，不受支持。_

- [Workspace AI Ultra Access](https://workspace.google.com/products/ai-ultra/)。
- [通过 Google Cloud 购买 Gemini Code Assist 订阅](https://cloud.google.com/gemini/docs/codeassist/overview)。

  配额和定价基于固定价格订阅和分配的许可证席位。对于可预测的成本，您可以使用 Google 登录。

  这包括以下请求限制：
  - Gemini Code Assist Standard 版本：
    - 1500 次模型请求 / 用户 / 天
    - 120 次模型请求 / 用户 / 分钟
  - Gemini Code Assist Enterprise 版本：
    - 2000 次模型请求 / 用户 / 天
    - 120 次模型请求 / 用户 / 分钟
  - 模型请求将在 Gemini 模型系列中进行，由 Gemini CLI 决定。

  [了解更多关于 Gemini Code Assist 许可证限制](https://developers.google.com/gemini-code-assist/resources/quotas#quotas-for-agent-mode-gemini-cli)。

## 按量付费

如果您达到了每日请求限制或在升级后耗尽了 Gemini Pro 配额，最灵活的解决方案是切换到按量付费模式，您为您使用的特定处理量付费。这是不间断访问的推荐路径。

为此，请使用 Gemini API 密钥或 Vertex AI 登录。

### Vertex AI（常规模式）

用于构建、部署和管理 AI 模型（包括 Gemini）的企业级平台。它提供增强的安全性、数据治理以及与其他 Google Cloud 服务的集成。

- 配额：由动态共享配额系统或预购买的预置吞吐量管理。
- 成本：基于模型和 token 使用量。

了解更多信息请访问 [Vertex AI 动态共享配额](https://cloud.google.com/vertex-ai/generative-ai/docs/resources/dynamic-shared-quota) 和 [Vertex AI 定价](https://cloud.google.com/vertex-ai/pricing)。

### Gemini API 密钥

适合想要快速使用 Gemini 模型构建应用程序的开发者。这是使用模型最直接的方式。

- 配额：因定价层级而异。
- 成本：因定价层级和模型/token 使用量而异。

了解更多信息请访问 [Gemini API 速率限制](https://ai.google.dev/gemini-api/docs/rate-limits)、[Gemini API 定价](https://ai.google.dev/gemini-api/docs/pricing)

需要强调的是，使用 API 密钥时，您按 token/调用付费。这对于许多带有少量 token 的小调用可能更昂贵，但这是确保您的工作流不会因达到配额限制而中断的唯一方式。

## Gemini 工作区计划

这些计划目前仅适用于使用 Google 提供的基于 Gemini 网页产品的体验（例如 Gemini 网页应用或 Flow 视频编辑器）。这些计划不适用于驱动 Gemini CLI 的 API 使用。支持这些计划正在积极考虑未来支持。

## 检查使用量和限制

您可以使用 `/stats model` 命令检查当前的 token 使用量和适用的限制。此命令提供当前会话 token 使用量的快照，以及与当前配额关联的限制信息。

有关 `/stats` 命令及其子命令的更多信息，请参阅 [命令参考](../reference/commands.md#stats)。

会话结束时也会显示模型使用摘要。

## 避免高成本的提示

使用按量付费计划时，请注意您的使用量以避免意外成本。

- **有选择地接受建议**：在接受建议之前，特别是对于计算密集型任务如重构大型代码库，考虑这是否是最具成本效益的方法。
- **使用精确的提示**：您按调用付费，所以思考获得所需结果的最有效方式。精心设计的提示通常可以在单次调用中获得所需答案，而不是多次来回交互。
- **监控您的使用量**：使用 `/stats model` 命令在会话期间跟踪您的 token 使用量。这可以帮助您实时了解支出情况。