# Gemini CLI 认证设置

要使用 Gemini CLI，您需要使用 Google 进行身份验证。本指南帮助您根据账户类型和使用 CLI 的方式快速找到最佳登录方式。

<!-- prettier-ignore -->
> [!TIP]
> 想要查看所有可用订阅的高级比较？
> 要比较功能并找到适合您需求的配额，请参阅我们的
> [计划页面](https://geminicli.com/plans/)。

对于大多数用户，我们建议启动 Gemini CLI 并使用您的个人 Google 账户登录。

## 选择您的身份验证方法 <a id="auth-methods"></a>

在下表中选择符合您情况的身份验证方法：

| 用户类型 / 场景                                             | 推荐的身份验证方法                         | 是否需要 Google Cloud 项目               |
| :---------------------------------------------------------- | :----------------------------------------- | :--------------------------------------- |
| 个人 Google 账户                                            | [使用 Google 登录](#login-google)          | 否，有例外                               |
| 使用公司、学校或 Google Workspace 账户的组织用户            | [使用 Google 登录](#login-google)          | [是](#set-gcp)                           |
| 拥有 Gemini API 密钥的 AI Studio 用户                       | [使用 Gemini API 密钥](#gemini-api)        | 否                                       |
| Google Cloud Vertex AI 用户                                 | [Vertex AI](#vertex-ai)                    | [是](#set-gcp)                           |
| [无头模式](#headless)                                       | [使用 Gemini API 密钥](#gemini-api) 或<br> [Vertex AI](#vertex-ai) | 否（Gemini API 密钥）<br> [是](#set-gcp)（Vertex AI） |

### 我的 Google 账户类型是什么？

- **个人 Google 账户：** 包括所有[免费层级账户](../resources/quota-and-pricing.md#free-usage)，如 Gemini Code Assist for individuals，以及 [Google AI Pro 和 Ultra](https://gemini.google/subscriptions/) 的付费订阅。

- **组织账户：** 通过组织使用付费许可证的账户，如公司、学校或 [Google Workspace](https://workspace.google.com/)。包括 [Google AI Ultra for Business](https://support.google.com/a/answer/16345165) 订阅。

## （推荐）使用 Google 登录 <a id="login-google"></a>

如果您在本地机器上运行 Gemini CLI，最简单的身份验证方法是使用您的 Google 账户登录。此方法需要在能够与运行 Gemini CLI 的终端通信的机器上有 Web 浏览器（例如，您的本地机器）。

如果您是 **Google AI Pro** 或 **Google AI Ultra** 订阅者，请使用与您订阅关联的 Google 账户。

要认证并使用 Gemini CLI：

1. 启动 CLI：

   ```bash
   gemini
   ```

2. 选择 **Sign in with Google**。Gemini CLI 使用您的 Web 浏览器打开登录提示。按照屏幕上的说明操作。您的凭据将被本地缓存以供将来会话使用。

### 我需要设置 Google Cloud 项目吗？

大多数个人 Google 账户（免费和付费）不需要 Google Cloud 项目进行身份验证。但是，当您满足以下至少一个条件时，您需要设置 Google Cloud 项目：

- 您使用的是公司、学校或 Google Workspace 账户。
- 您使用的是 Google Developer Program 的 Gemini Code Assist 许可证。
- 您使用的是 Gemini Code Assist 订阅的许可证。

有关说明，请参阅 [设置您的 Google Cloud 项目](#set-gcp)。

## 使用 Gemini API 密钥 <a id="gemini-api"></a>

如果您不想使用 Google 账户进行身份验证，可以使用 Google AI Studio 的 API 密钥。

要使用 Gemini API 密钥认证并使用 Gemini CLI：

1. 从 [Google AI Studio](https://aistudio.google.com/app/apikey) 获取您的 API 密钥。

2. 将 `GEMINI_API_KEY` 环境变量设置为您的密钥。例如：

   **macOS/Linux**

   ```bash
   # 将 YOUR_GEMINI_API_KEY 替换为 AI Studio 的密钥
   export GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
   ```

   **Windows (PowerShell)**

   ```powershell
   # 将 YOUR_GEMINI_API_KEY 替换为 AI Studio 的密钥
   $env:GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
   ```

   要使此设置持久化，请参阅 [持久化环境变量](#persisting-vars)。

3. 启动 CLI：

   ```bash
   gemini
   ```

4. 选择 **Use Gemini API key**。

<!-- prettier-ignore -->
> [!WARNING]
> 将 API 密钥，特别是 Gemini 等服务的 API 密钥视为敏感凭据。
> 保护它们以防止未授权访问和您账户下服务的潜在滥用。

## 使用 Vertex AI <a id="vertex-ai"></a>

要将 Gemini CLI 与 Google Cloud 的 Vertex AI 平台一起使用，从以下身份验证选项中选择：

- A. 使用 `gcloud` 的应用程序默认凭据（ADC）。
- B. 服务账户 JSON 密钥。
- C. Google Cloud API 密钥。

无论您使用哪种 Vertex AI 身份验证方法，您都需要将 `GOOGLE_CLOUD_PROJECT` 设置为已启用 Vertex AI API 的 Google Cloud 项目 ID，并将 `GOOGLE_CLOUD_LOCATION` 设置为 Vertex AI 资源的位置或您希望运行作业的位置。

例如：

**macOS/Linux**

```bash
# 替换为您的项目 ID 和所需位置（例如 us-central1）
export GOOGLE_CLOUD_PROJECT="YOUR_PROJECT_ID"
export GOOGLE_CLOUD_LOCATION="YOUR_PROJECT_LOCATION"
```

**Windows (PowerShell)**

```powershell
# 替换为您的项目 ID 和所需位置（例如 us-central1）
$env:GOOGLE_CLOUD_PROJECT="YOUR_PROJECT_ID"
$env:GOOGLE_CLOUD_LOCATION="YOUR_PROJECT_LOCATION"
```

要使任何 Vertex AI 环境变量设置持久化，请参阅 [持久化环境变量](#persisting-vars)。

#### A. Vertex AI - 使用 `gcloud` 的应用程序默认凭据（ADC）

如果您已安装 Google Cloud CLI，请考虑此身份验证方法。

如果您之前设置了 `GOOGLE_API_KEY` 或 `GEMINI_API_KEY`，必须取消设置它们才能使用 ADC。

**macOS/Linux**

```bash
unset GOOGLE_API_KEY GEMINI_API_KEY
```

**Windows (PowerShell)**

```powershell
Remove-Item Env:\GOOGLE_API_KEY, Env:\GEMINI_API_KEY -ErrorAction Ignore
```

1. 验证您有 Google Cloud 项目且 Vertex AI API 已启用。

2. 登录 Google Cloud：

   ```bash
   gcloud auth application-default login
   ```

3. [配置您的 Google Cloud 项目](#set-gcp)。

4. 启动 CLI：

   ```bash
   gemini
   ```

5. 选择 **Vertex AI**。

#### B. Vertex AI - 服务账户 JSON 密钥

在非交互式环境、CI/CD 管道中，或者如果您的组织限制基于用户的 ADC 或 API 密钥创建，请考虑此身份验证方法。

如果您之前设置了 `GOOGLE_API_KEY` 或 `GEMINI_API_KEY`，必须取消设置它们：

**macOS/Linux**

```bash
unset GOOGLE_API_KEY GEMINI_API_KEY
```

**Windows (PowerShell)**

```powershell
Remove-Item Env:\GOOGLE_API_KEY, Env:\GEMINI_API_KEY -ErrorAction Ignore
```

1. [创建服务账户和密钥](https://cloud.google.com/iam/docs/keys-create-delete)并下载提供的 JSON 文件。为服务账户分配"Vertex AI User"角色。

2. 将 `GOOGLE_APPLICATION_CREDENTIALS` 环境变量设置为 JSON 文件的绝对路径。例如：

   **macOS/Linux**

   ```bash
   # 将 /path/to/your/keyfile.json 替换为实际路径
   export GOOGLE_APPLICATION_CREDENTIALS="/path/to/your/keyfile.json"
   ```

   **Windows (PowerShell)**

   ```powershell
   # 将 C:\path\to\your\keyfile.json 替换为实际路径
   $env:GOOGLE_APPLICATION_CREDENTIALS="C:\path\to\your\keyfile.json"
   ```

3. [配置您的 Google Cloud 项目](#set-gcp)。

4. 启动 CLI：

   ```bash
   gemini
   ```

5. 选择 **Vertex AI**。

<!-- prettier-ignore -->
> [!WARNING]
> 保护您的服务账户密钥文件，因为它可以访问您的资源。

#### C. Vertex AI - Google Cloud API 密钥

1. 获取 Google Cloud API 密钥：[获取 API 密钥](https://cloud.google.com/vertex-ai/generative-ai/docs/start/api-keys?usertype=newuser)。

2. 设置 `GOOGLE_API_KEY` 环境变量：

   **macOS/Linux**

   ```bash
   # 将 YOUR_GOOGLE_API_KEY 替换为您的 Vertex AI API 密钥
   export GOOGLE_API_KEY="YOUR_GOOGLE_API_KEY"
   ```

   **Windows (PowerShell)**

   ```powershell
   # 将 YOUR_GOOGLE_API_KEY 替换为您的 Vertex AI API 密钥
   $env:GOOGLE_API_KEY="YOUR_GOOGLE_API_KEY"
   ```

   如果您看到类似 `"API keys are not supported by this API..."` 的错误，您的组织可能限制此服务的 API 密钥使用。请尝试其他 Vertex AI 身份验证方法。

3. [配置您的 Google Cloud 项目](#set-gcp)。

4. 启动 CLI：

   ```bash
   gemini
   ```

5. 选择 **Vertex AI**。

## 设置您的 Google Cloud 项目 <a id="set-gcp"></a>

<!-- prettier-ignore -->
> [!IMPORTANT]
> 大多数个人 Google 账户（免费和付费）不需要 Google Cloud 项目进行身份验证。

当您使用 Google 账户登录时，您可能需要为 Gemini CLI 配置要使用的 Google Cloud 项目。这适用于您满足以下至少一个条件时：

- 您使用的是公司、学校或 Google Workspace 账户。
- 您使用的是 Google Developer Program 的 Gemini Code Assist 许可证。
- 您使用的是 Gemini Code Assist 订阅的许可证。

要配置 Gemini CLI 使用 Google Cloud 项目，请执行以下操作：

1. [查找您的 Google Cloud 项目 ID](https://support.google.com/googleapi/answer/7014113)。

2. [启用 Gemini for Cloud API](https://cloud.google.com/gemini/docs/discover/set-up-gemini#enable-api)。

3. [配置必要的 IAM 访问权限](https://cloud.google.com/gemini/docs/discover/set-up-gemini#grant-iam)。

4. 配置您的环境变量。将 `GOOGLE_CLOUD_PROJECT` 或 `GOOGLE_CLOUD_PROJECT_ID` 变量设置为要与 Gemini CLI 一起使用的项目 ID。Gemini CLI 首先检查 `GOOGLE_CLOUD_PROJECT`，然后回退到 `GOOGLE_CLOUD_PROJECT_ID`。

   例如，要设置 `GOOGLE_CLOUD_PROJECT_ID` 变量：

   **macOS/Linux**

   ```bash
   # 将 YOUR_PROJECT_ID 替换为您的实际 Google Cloud 项目 ID
   export GOOGLE_CLOUD_PROJECT="YOUR_PROJECT_ID"
   ```

   **Windows (PowerShell)**

   ```powershell
   # 将 YOUR_PROJECT_ID 替换为您的实际 Google Cloud 项目 ID
   $env:GOOGLE_CLOUD_PROJECT="YOUR_PROJECT_ID"
   ```

   要使此设置持久化，请参阅 [持久化环境变量](#persisting-vars)。

## 持久化环境变量 <a id="persisting-vars"></a>

要避免为每个终端会话设置环境变量，您可以使用以下方法持久化它们：

1. **将环境变量添加到 shell 配置文件：** 将环境变量命令附加到 shell 的启动文件。

   **macOS/Linux**（例如 `~/.bashrc`、`~/.zshrc` 或 `~/.profile`）：

   ```bash
   echo 'export GOOGLE_CLOUD_PROJECT="YOUR_PROJECT_ID"' >> ~/.bashrc
   source ~/.bashrc
   ```

   **Windows (PowerShell)**（例如 `$PROFILE`）：

   ```powershell
   Add-Content -Path $PROFILE -Value '$env:GOOGLE_CLOUD_PROJECT="YOUR_PROJECT_ID"'
   . $PROFILE
   ```

<!-- prettier-ignore -->
> [!WARNING]
> 请注意，当您在 shell 配置文件中导出 API 密钥或服务账户路径时，
> 从该 shell 启动的任何进程都可以读取它们。

2. **使用 `.env` 文件：** 在项目目录或主目录中创建 `.gemini/.env` 文件。Gemini CLI 自动从找到的第一个 `.env` 文件加载变量，从当前目录向上搜索，然后在主目录的 `.gemini/.env` 中搜索（例如 `~/.gemini/.env` 或 `%USERPROFILE%\.gemini\.env`）。

   用户范围设置示例：

   **macOS/Linux**

   ```bash
   mkdir -p ~/.gemini
   cat >> ~/.gemini/.env <<'EOF'
   GOOGLE_CLOUD_PROJECT="your-project-id"
   # 根据需要添加其他变量如 GEMINI_API_KEY
   EOF
   ```

   **Windows (PowerShell)**

   ```powershell
   New-Item -ItemType Directory -Force -Path "$env:USERPROFILE\.gemini"
   @"
   GOOGLE_CLOUD_PROJECT="your-project-id"
   # 根据需要添加其他变量如 GEMINI_API_KEY
   "@ | Out-File -FilePath "$env:USERPROFILE\.gemini\.env" -Encoding utf8 -Append
   ```

变量从找到的第一个文件加载，不合并。

## 在 Google Cloud 环境中运行 <a id="cloud-env"></a>

在某些 Google Cloud 环境中运行 Gemini CLI 时，身份验证是自动的。

在 Google Cloud Shell 环境中，Gemini CLI 通常使用您的 Cloud Shell 凭据自动进行身份验证。在 Compute Engine 环境中，Gemini CLI 自动使用环境元数据服务器的应用程序默认凭据（ADC）。

如果自动身份验证失败，请使用本页描述的交互式方法之一。

## 在无头模式下运行 <a id="headless"></a>

[无头模式](../cli/headless)将使用您现有的身份验证方法，如果已缓存现有的身份验证凭据。

如果您尚未使用身份验证凭据登录，则必须使用环境变量配置身份验证：

- [使用 Gemini API 密钥](#gemini-api)
- [Vertex AI](#vertex-ai)

## 下一步是什么？

您的身份验证方法影响您的配额、定价、服务条款和隐私声明。查看以下页面了解更多信息：

- [Gemini CLI：配额和定价](../resources/quota-and-pricing.md)。
- [Gemini CLI：服务条款和隐私声明](../resources/tos-privacy.md)。