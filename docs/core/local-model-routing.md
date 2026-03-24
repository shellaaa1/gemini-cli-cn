# 本地模型路由（实验性）

Gemini CLI 支持使用本地模型进行[路由决策](../cli/model-routing.md)。配置后，Gemini CLI 将使用本地运行的 **Gemma** 模型进行路由决策（而不是将路由决策发送到托管模型）。

此功能可以帮助降低与托管模型使用相关的成本，同时提供类似的路由决策延迟和质量。

> **注意：本地模型路由目前是实验性功能。**

## 设置

使用 Gemma 模型进行路由决策需要在本地机器上运行 Gemma 模型实现，通过 HTTP 端点提供服务并通过 Gemini API 访问。

要提供 Gemma 模型服务，请按以下步骤操作：

### 下载 LiteRT-LM 运行时

[LiteRT-LM](https://github.com/google-ai-edge/LiteRT-LM) 运行时提供用于本地提供模型服务的预构建二进制文件。下载适合您系统的二进制文件。

#### Windows

1. 下载 [lit.windows_x86_64.exe](https://github.com/google-ai-edge/LiteRT-LM/releases/download/v0.9.0-alpha03/lit.windows_x86_64.exe)。
2. 在 Windows 上使用 GPU 需要 DirectXShaderCompiler。从[最新版本](https://github.com/microsoft/DirectXShaderCompiler/releases/download/v1.8.2505.1/dxc_2025_07_14.zip)下载 dxc zip。解压存档，从适合架构的 `bin\` 目录中，将 `dxil.dll` 和 `dxcompiler.dll` 复制到保存 `lit.windows_x86_64.exe` 的同一位置。
3. （可选）测试启动运行时：`.\lit.windows_x86_64.exe serve --verbose`

#### Linux

1. 下载 [lit.linux_x86_64](https://github.com/google-ai-edge/LiteRT-LM/releases/download/v0.9.0-alpha03/lit.linux_x86_64)。
2. 确保二进制文件可执行：`chmod a+x lit.linux_x86_64`
3. （可选）测试启动运行时：`./lit.linux_x86_64 serve --verbose`

#### MacOS

1. 下载 [lit-macos-arm64](https://github.com/google-ai-edge/LiteRT-LM/releases/download/v0.9.0-alpha03/lit.macos_arm64)。
2. 确保二进制文件可执行：`chmod a+x lit.macos_arm64`
3. （可选）测试启动运行时：`./lit.macos_arm64 serve --verbose`

> **注意**：MacOS 可以配置为只允许来自"App Store & Known Developers"的二进制文件。如果您在尝试运行二进制文件时遇到错误消息，您需要允许该应用程序。一种方法是访问 `System Settings -> Privacy & Security`，滚动到 `Security`，然后点击 `"lit.macos_arm64"` 的 `"Allow Anyway"`。另一种方法是从命令行运行 `xattr -d com.apple.quarantine lit.macos_arm64`。

### 下载 Gemma 模型

在使用 Gemma 之前，您需要下载模型（并同意服务条款）。

这可以通过 LiteRT-LM 运行时完成。

#### Windows

```bash
$ .\lit.windows_x86_64.exe pull gemma3-1b-gpu-custom

[Legal] The model you are about to download is governed by
the Gemma Terms of Use and Prohibited Use Policy. Please review these terms and ensure you agree before continuing.

Full Terms: https://ai.google.dev/gemma/terms
Prohibited Use Policy: https://ai.google.dev/gemma/prohibited_use_policy

Do you accept these terms? (Y/N): Y

Terms accepted.
Downloading model 'gemma3-1b-gpu-custom' ...
Downloading... 968.6 MB
Download complete.
```

#### Linux

```bash
$ ./lit.linux_x86_64 pull gemma3-1b-gpu-custom

[Legal] The model you are about to download is governed by
the Gemma Terms of Use and Prohibited Use Policy. Please review these terms and ensure you agree before continuing.

Full Terms: https://ai.google.dev/gemma/terms
Prohibited Use Policy: https://ai.google.dev/gemma/prohibited_use_policy

Do you accept these terms? (Y/N): Y

Terms accepted.
Downloading model 'gemma3-1b-gpu-custom' ...
Downloading... 968.6 MB
Download complete.
```

#### MacOS

```bash
$ ./lit.lit.macos_arm64 pull gemma3-1b-gpu-custom

[Legal] The model you are about to download is governed by
the Gemma Terms of Use and Prohibited Use Policy. Please review these terms and ensure you agree before continuing.

Full Terms: https://ai.google.dev/gemma/terms
Prohibited Use Policy: https://ai.google.dev/gemma/prohibited_use_policy

Do you accept these terms? (Y/N): Y

Terms accepted.
Downloading model 'gemma3-1b-gpu-custom' ...
Downloading... 968.6 MB
Download complete.
```

### 启动 LiteRT-LM 运行时

使用适合您系统的命令启动 LiteRT-LM 运行时。配置要用于 Gemma 模型的端口。出于本文档目的，我们将使用端口 `9379`。

MacOS 示例命令：`./lit.macos_arm64 serve --port=9379 --verbose`

### （可选）验证模型服务

通过 HTTP 向模型发送快速提示以验证成功的模型服务。这将导致运行时下载模型并运行一次。

您应该在服务器输出中看到一个短笑话作为成功指示。

#### Windows

```
# 在 PowerShell 中运行此命令向服务器发送请求

$uri = "http://localhost:9379/v1beta/models/gemma3-1b-gpu-custom:generateContent"
$body = @{contents = @( @{
  role = "user"
  parts = @( @{ text = "Tell me a joke." } )
})} | ConvertTo-Json -Depth 10

Invoke-RestMethod -Uri $uri -Method Post -Body $body -ContentType "application/json"
```

#### Linux/MacOS

```bash
$ curl "http://localhost:9379/v1beta/models/gemma3-1b-gpu-custom:generateContent" \
  -H 'Content-Type: application/json' \
  -X POST \
  -d '{"contents":[{"role":"user","parts":[{"text":"Tell me a joke."}]}]}'
```

## 配置

要使用本地 Gemma 模型进行路由，您必须在 `settings.json` 中显式启用它：

```json
{
  "experimental": {
    "gemmaModelRouter": {
      "enabled": true,
      "classifier": {
        "host": "http://localhost:9379",
        "model": "gemma3-1b-gpu-custom"
      }
    }
  }
}
```

> 使用您在设置步骤中启动 LiteRT-LM 运行时的端口。

### 配置架构

| 字段               | 类型     | 必需  | 描述                                                                     |
| :----------------- | :------- | :---- | :----------------------------------------------------------------------- |
| `enabled`          | boolean  | 是    | 必须是 `true` 才能启用该功能。                                            |
| `classifier`       | object   | 是    | 本地模型端点的配置。包括主机和模型说明符。                                  |
| `classifier.host`  | string   | 是    | 本地模型服务器的 URL。应该是 `http://localhost:<port>`。                   |
| `classifier.model` | string   | 是    | 用于决策的模型名称。必须是 `"gemma3-1b-gpu-custom"`。                      |

> **注意：配置更改后需要重启才能使本地模型路由生效。**