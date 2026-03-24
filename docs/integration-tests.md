# 集成测试

本文档提供有关此项目中使用的集成测试框架的信息。

## 概述

集成测试旨在验证 Gemini CLI 的端到端功能。它们在受控环境中执行构建的二进制文件，并验证其在与文件系统交互时是否按预期运行。

这些测试位于 `integration-tests` 目录中，使用自定义测试运行器运行。

## 构建测试

在运行任何集成测试之前，您需要创建要实际测试的发布包：

```bash
npm run bundle
```

您必须在更改 CLI 源代码后重新运行此命令，但在更改测试后不需要。

## 运行测试

集成测试不作为默认 `npm run test` 命令的一部分运行。必须使用 `npm run test:integration:all` 脚本显式运行。

也可以使用以下快捷方式运行集成测试：

```bash
npm run test:e2e
```

## 运行特定的测试集

要运行测试文件的子集，可以使用 `npm run <integration test command> <file_name1> ....`，其中 &lt;integration test command&gt; 是 `test:e2e` 或 `test:integration*` 之一，`<file_name>` 是 `integration-tests/` 目录中任何 `.test.js` 文件。例如，以下命令运行 `list_directory.test.js` 和 `write_file.test.js`：

```bash
npm run test:e2e list_directory write_file
```

### 按名称运行单个测试

要按名称运行单个测试，使用 `--test-name-pattern` 标志：

```bash
npm run test:e2e -- --test-name-pattern "reads a file"
```

### 重新生成模型响应

某些集成测试使用伪造的模型响应，随着实现的更改，可能需要不时重新生成。

要重新生成这些 golden 文件，在运行测试时将 REGENERATE_MODEL_GOLDENS 环境变量设置为"true"，例如：

**警告**：如果在本地运行，您应该检查这些更新的响应，看是否包含关于您自己或系统的信息，这些信息可能是 gemini 在这些响应中包含的。

```bash
REGENERATE_MODEL_GOLDENS="true" npm run test:e2e
```

**警告**：确保在测试结束时运行 **await rig.cleanup()**，否则 golden 文件不会被更新。

### 去除测试的不稳定性

在添加**新**集成测试之前，您应该使用 deflake 脚本或工作流测试它至少 5 次，以确保它不是不稳定的。

### Deflake 脚本

```bash
npm run deflake -- --runs=5 --command="npm run test:e2e -- -- --test-name-pattern '<your-new-test-name>'"
```

#### Deflake 工作流

```bash
gh workflow run deflake.yml --ref <your-branch> -f test_name_pattern="<your-test-name-pattern>"
```

### 运行所有测试

要运行整个集成测试套件，使用以下命令：

```bash
npm run test:integration:all
```

### 沙箱矩阵

`all` 命令将运行 `无沙箱`、`docker` 和 `podman` 的测试。每种单独类型可以使用以下命令运行：

```bash
npm run test:integration:sandbox:none
```

```bash
npm run test:integration:sandbox:docker
```

```bash
npm run test:integration:sandbox:podman
```

## 诊断

集成测试运行器提供几个诊断选项来帮助追踪测试失败。

### 保留测试输出

您可以保留测试运行期间创建的临时文件以供检查。这对于调试文件系统操作问题很有用。

要保留测试输出，将 `KEEP_OUTPUT` 环境变量设置为 `true`。

```bash
KEEP_OUTPUT=true npm run test:integration:sandbox:none
```

当输出被保留时，测试运行器将打印测试运行的唯一目录路径。

### 详细输出

要进行更详细的调试，将 `VERBOSE` 环境变量设置为 `true`。

```bash
VERBOSE=true npm run test:integration:sandbox:none
```

当在同一命令中使用 `VERBOSE=true` 和 `KEEP_OUTPUT=true` 时，输出会流式传输到控制台，同时也保存到测试临时目录中的日志文件。

详细输出的格式清晰标识日志来源：

```
--- TEST: <log dir>:<test-name> ---
... gemini 命令的输出 ...
--- END TEST: <log dir>:<test-name> ---
```

## Linting 和格式化

为确保代码质量和一致性，集成测试文件作为主构建过程的一部分进行 linting。您也可以手动运行 linter 和自动修复器。

### 运行 linter

要检查 linting 错误，运行以下命令：

```bash
npm run lint
```

您可以在命令中包含 `:fix` 标志以自动修复任何可修复的 linting 错误：

```bash
npm run lint:fix
```

## 目录结构

集成测试在 `.integration-tests` 目录内为每次测试运行创建一个唯一目录。在此目录中，为每个测试文件创建一个子目录，在其中为每个单独的测试用例创建一个子目录。

此结构使定位特定测试运行、文件或用例的产物变得容易。

```
.integration-tests/
└── <run-id>/
    └── <test-file-name>.test.js/
        └── <test-case-name>/
            ├── output.log
            └── ...其他测试产物...
```

## 持续集成

为确保集成测试始终运行，在 `.github/workflows/chained_e2e.yml` 中定义了 GitHub Actions 工作流。此工作流自动针对 `main` 分支的 pull request 或当 pull request 添加到合并队列时运行集成测试。

工作流在不同的沙箱环境中运行测试，以确保 Gemini CLI 在每个环境中都经过测试：

- `sandbox:none`：在没有任何沙箱的情况下运行测试。
- `sandbox:docker`：在 Docker 容器中运行测试。
- `sandbox:podman`：在 Podman 容器中运行测试。