# 内部文档工具 (`get_internal_docs`)

`get_internal_docs` 工具让 Gemini CLI 访问自己的技术文档，以提供关于其功能和用法的更准确答案。

## 描述

当 Gemini CLI 需要验证关于 Gemini CLI 的内部功能、内置命令或配置选项的具体细节时使用此工具。它提供对 `docs/` 目录中 Markdown 文件的直接访问。

### 参数

`get_internal_docs` 接受一个可选参数：

- `path`（字符串，可选）：特定文档文件的相对路径（例如 `reference/commands.md`）。如果省略，工具返回所有可用文档路径的列表。

## 用法

`get_internal_docs` 工具仅供 Gemini CLI 使用。您不能手动调用此工具。

当 Gemini CLI 使用此工具时，它检索请求的文档文件内容并处理它以回答您的问题。这确保 AI 提供的信息基于最新的项目文档。

## 行为

Gemini CLI 使用此工具确保技术准确性：

- **功能发现：** 如果 Gemini CLI 不确定功能如何工作，它可以查找相应的文档。
- **参考查找：** Gemini CLI 可以验证斜杠命令子命令或特定设置名称。
- **自我纠正：** Gemini CLI 可以使用文档纠正其对 Gemini CLI 系统逻辑的理解。

## 下一步

- 探索 [命令参考](../reference/commands.md) 获取斜杠命令的详细指南。
- 参阅 [配置指南](../reference/configuration.md) 获取设置参考。