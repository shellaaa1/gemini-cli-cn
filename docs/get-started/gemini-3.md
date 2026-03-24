# Gemini CLI 上的 Gemini 3 Pro 和 Gemini 3 Flash

Gemini 3 Pro 和 Gemini 3 Flash 现已对所有用户在 Gemini CLI 上可用！

<!-- prettier-ignore -->
> [!NOTE]
> Gemini 3.1 Pro Preview 正在逐步推出。要确定您是否有权访问 Gemini 3.1，
> 使用 `/model` 命令并选择 **Manual**。如果您有访问权限，您将看到 `gemini-3.1-pro-preview`。
>
> 如果您有访问 Gemini 3.1 的权限，当您选择 **Auto (Gemini 3)** 时，它将被包含在模型路由中。
> 您也可以使用 `-m` 标志直接启动 Gemini 3.1 模型：
>
> ```
> gemini -m gemini-3.1-pro-preview
> ```
>
> 了解更多关于 [模型](../cli/model.md) 和 [模型路由](../cli/model-routing.md)。

## 如何在 Gemini CLI 上开始使用 Gemini 3

通过将 Gemini CLI 升级到最新版本开始：

```bash
npm install -g @google/gemini-cli@latest
```

如果您的版本是 0.21.1 或更高：

1. 运行 `/model`。
2. 选择 **Auto (Gemini 3)**。

有关更多信息，请参阅 [Gemini CLI 模型选择](../cli/model.md)。

### 使用限制和后备

当您达到 Gemini 3 Pro 每日使用限制时，Gemini CLI 会通知您。当您遇到该限制时，您将获得切换到 Gemini 2.5 Pro、升级以获得更高限制或停止的选项。您还将被告知使用限制何时重置，以及何时可以再次使用 Gemini 3 Pro。

<!-- prettier-ignore -->
> [!TIP]
> 想要升级以获得更高限制？要比较订阅选项并找到适合您需求的配额，
> 请参阅我们的 [计划页面](https://geminicli.com/plans/)。

同样，当您达到 Gemini 2.5 Pro 的每日使用限制时，您将看到提示后备到 Gemini 2.5 Flash 的消息。

### 容量错误

有时 Gemini 3 Pro 模型可能会过载。当发生这种情况时，Gemini CLI 会要求您决定是继续尝试 Gemini 3 Pro 还是后退到 Gemini 2.5 Pro。

<!-- prettier-ignore -->
> [!NOTE]
> **Keep trying** 选项使用指数退避，即当系统繁忙时，
> Gemini CLI 在每次重试之间等待更长时间。如果重试没有立即发生，
> 请等待几分钟让请求处理。

### 模型选择和路由类型

使用 Gemini CLI 时，您可能想要控制请求如何在模型之间路由。默认情况下，Gemini CLI 使用 **Auto** 路由。

使用 Gemini 3 Pro 时，您可能想要使用 Auto 路由或 Pro 路由来管理使用限制：

- **Auto 路由：** Auto 路由首先确定提示是涉及复杂还是简单操作。对于简单提示，它将自动使用 Gemini 2.5 Flash。对于复杂提示，如果已启用 Gemini 3 Pro，它将使用 Gemini 3 Pro；否则，它将使用 Gemini 2.5 Pro。
- **Pro 路由：** 如果您想确保任务由最强大的模型处理，使用 `/model` 并选择 **Pro**。Gemini CLI 将优先使用可用的最强大模型，包括 Gemini 3 Pro（如果已启用）。

要了解更多关于选择模型和路由的信息，请参阅 [Gemini CLI 模型选择](../cli/model.md)。

## 如何在 Gemini Code Assist 上的 Gemini CLI 中启用 Gemini 3

如果您使用的是 Gemini Code Assist Standard 或 Gemini Code Assist Enterprise，在 Gemini CLI 上启用 Gemini 3 Pro 需要配置您的发布渠道。使用 Gemini 3 Pro 需要两个步骤：管理员启用和用户启用。

要了解更多关于这些设置的信息，请参阅 [配置 Gemini Code Assist 发布渠道](https://developers.google.com/gemini-code-assist/docs/configure-release-channels)。

### 管理员说明

具有 **Google Cloud Settings Admin** 权限的管理员必须按照以下说明操作：

- 导航到您与 Gemini CLI for Code Assist 一起使用的 Google Cloud 项目。
- 转到 **Admin for Gemini** > **Settings**。
- 在 **Release channels for Gemini Code Assist in local IDEs** 下选择 **Preview**。
- 点击 **Save changes**。

### 用户说明

在管理员启用 **Preview** 后等待两到三分钟，然后：

- 打开 Gemini CLI。
- 使用 `/settings` 命令。
- 将 **Preview Features** 设置为 `true`。

重启 Gemini CLI，您应该可以访问 Gemini 3。

## 下一步

如果您需要帮助，我们建议搜索现有的 [GitHub issue](https://github.com/google-gemini/gemini-cli/issues)。如果找不到与您关注的问题匹配的 GitHub issue，您可以 [创建新 issue](https://github.com/google-gemini/gemini-cli/issues/new/choose)。有关评论和反馈，考虑开启 [GitHub 讨论](https://github.com/google-gemini/gemini-cli/discussions)。