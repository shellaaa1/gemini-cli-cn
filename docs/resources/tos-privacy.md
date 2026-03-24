# Gemini CLI：许可证、服务条款和隐私声明

Gemini CLI 是一个开源工具，让您可以直接从命令行界面与 Google 强大的 AI 服务交互。Gemini CLI 软件根据 [Apache 2.0 许可证](https://github.com/google-gemini/gemini-cli/blob/main/LICENSE) 授权。当您使用 Gemini CLI 访问或使用 Google 的服务时，适用于这些服务的服务条款和隐私声明适用于此类访问和使用。

使用第三方软件、工具或服务直接访问驱动 Gemini CLI 的服务（例如 Gemini Code Assist 服务）违反适用的条款和政策。此类行为可能成为暂停或终止您账户的理由。

您的 Gemini CLI 使用统计数据根据 Google 的隐私政策处理。

<!-- prettier-ignore -->
> [!NOTE]
> 请参阅 [配额和定价](quota-and-pricing.md) 了解适用于您使用 Gemini CLI 的配额和定价详情。

## 支持的身份验证方法

您的身份验证方法是指您用来登录和访问 Gemini CLI 的 Google 服务的方法。支持的身份验证方法包括：

- 使用您的 Google 账户登录 Gemini Code Assist。
- 将 API 密钥与 Gemini Developer API 一起使用。
- 将 API 密钥与 Vertex AI GenAI API 一起使用。

适用于上述 Google 服务的服务条款和隐私声明在下表中列出。

如果您使用 Google 账户登录，且您的 Google 账户尚未关联 Gemini Code Assist 账户，您将被引导至 Gemini Code Assist for individuals 的注册流程。如果您的 Google 账户由您的组织管理，您的管理员可能不允许访问 Gemini Code Assist for individuals。请参阅 [Gemini Code Assist for individuals 常见问题](https://developers.google.com/gemini-code-assist/resources/faqs) 了解更多信息。

| 身份验证方法              | 服务                         | 服务条款                                                                                                | 隐私声明                                                                                      |
| :----------------------- | :--------------------------- | :------------------------------------------------------------------------------------------------------ | :-------------------------------------------------------------------------------------------- |
| Google 账户              | Gemini Code Assist 服务      | [服务条款](https://developers.google.com/gemini-code-assist/resources/privacy-notices)                  | [隐私声明](https://developers.google.com/gemini-code-assist/resources/privacy-notices)        |
| Gemini Developer API 密钥 | Gemini API - 未付费服务      | [Gemini API 服务条款 - 未付费服务](https://ai.google.dev/gemini-api/terms#unpaid-services)              | [Google 隐私政策](https://policies.google.com/privacy)                                        |
| Gemini Developer API 密钥 | Gemini API - 付费服务        | [Gemini API 服务条款 - 付费服务](https://ai.google.dev/gemini-api/terms#paid-services)                  | [Google 隐私政策](https://policies.google.com/privacy)                                        |
| Vertex AI GenAI API 密钥  | Vertex AI GenAI API          | [Google Cloud Platform 服务条款](https://cloud.google.com/terms/service-terms/)                         | [Google Cloud 隐私声明](https://cloud.google.com/terms/cloud-privacy-notice)                  |

## 1. 如果您已使用 Google 账户登录 Gemini Code Assist

对于使用其 Google 账户访问 [Gemini Code Assist](https://codeassist.google) 的用户，以下服务条款和隐私声明文档适用：

- Gemini Code Assist for individuals：
  [Google 服务条款](https://policies.google.com/terms) 和
  [Gemini Code Assist for individuals 隐私声明](https://developers.google.com/gemini-code-assist/resources/privacy-notice-gemini-code-assist-individuals)。
- Gemini Code Assist with Google AI Pro 或 Ultra 订阅：
  [Google 服务条款](https://policies.google.com/terms)、
  [Google One 附加服务条款](https://one.google.com/terms-of-service)
  和 [Google 隐私政策\*](https://policies.google.com/privacy)。
- Gemini Code Assist Standard 和 Enterprise 版本：
  [Google Cloud Platform 服务条款](https://cloud.google.com/terms) 和
  [Google Cloud 隐私声明](https://cloud.google.com/terms/cloud-privacy-notice)。

_\* 如果您的账户还关联了 Gemini Code Assist Standard 或 Enterprise 版本的活动订阅，则 Gemini Code Assist Standard 或 Enterprise 版本的条款和隐私政策将适用于您对 Gemini Code Assist 的所有使用。_

## 2. 如果您已使用 Gemini API 密钥登录 Gemini Developer API

如果您使用 Gemini API 密钥通过 [Gemini Developer API](https://ai.google.dev/gemini-api/docs) 进行身份验证，以下服务条款和隐私声明文档适用：

- 服务条款：您对 Gemini CLI 的使用受 [Gemini API 服务条款](https://ai.google.dev/gemini-api/terms) 管辖。这些条款可能因您使用的是未付费还是付费服务而异：
  - 对于未付费服务，请参阅 [Gemini API 服务条款 - 未付费服务](https://ai.google.dev/gemini-api/terms#unpaid-services)。
  - 对于付费服务，请参阅 [Gemini API 服务条款 - 付费服务](https://ai.google.dev/gemini-api/terms#paid-services)。
- 隐私声明：您的数据收集和使用在 [Google 隐私政策](https://policies.google.com/privacy) 中描述。

## 3. 如果您已使用 Gemini API 密钥登录 Vertex AI GenAI API

如果您使用 Gemini API 密钥通过 [Vertex AI GenAI API](https://cloud.google.com/vertex-ai/generative-ai/docs/reference/rest) 后端进行身份验证，以下服务条款和隐私声明文档适用：

- 服务条款：您对 Gemini CLI 的使用受 [Google Cloud Platform 服务条款](https://cloud.google.com/terms/service-terms/) 管辖。
- 隐私声明：您的数据收集和使用在 [Google Cloud 隐私声明](https://cloud.google.com/terms/cloud-privacy-notice) 中描述。

## 使用统计数据退出

您可以按照以下说明选择不向 Google 发送 Gemini CLI 使用统计数据：
[使用统计数据配置](https://github.com/google-gemini/gemini-cli/blob/main/docs/reference/configuration.md#usage-statistics)。