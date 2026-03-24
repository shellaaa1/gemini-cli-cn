# Gemini CLI 扩展

Gemini CLI 扩展将提示、MCP 服务器、自定义命令、主题、钩子、子 agent 和 agent 技能打包成熟悉且用户友好的格式。使用扩展，您可以扩展 Gemini CLI 的功能并与他人共享这些功能。它们设计为易于安装和共享。

要了解可能的功能，请浏览 [Gemini CLI 扩展画廊](https://geminicli.com/extensions/browse/)。

## 选择您的路径

选择最适合您需求的指南。

### 我想使用扩展

学习如何发现、安装和管理扩展以增强您的 Gemini CLI 体验。

- **[管理扩展](#manage-extensions)：** 列出和验证您已安装的扩展。
- **[安装扩展](#installation)：** 从 GitHub 或本地路径添加新功能。

### 我想构建扩展

学习如何创建、测试并与社区共享您自己的扩展。

- **[构建扩展](writing-extensions.md)：** 从模板创建您的第一个扩展。
- **[最佳实践](best-practices.md)：** 学习如何构建安全可靠的扩展。
- **[发布到画廊](releasing.md)：** 与世界分享您的作品。

## 管理扩展

使用交互式 `/extensions` 命令验证您已安装的扩展及其状态：

```bash
/extensions list
```

您也可以从终端使用 `gemini extensions` 命令组管理扩展：

```bash
gemini extensions list
```

## 安装

通过提供 GitHub 仓库 URL 来安装扩展。例如：

```bash
gemini extensions install https://github.com/gemini-cli-extensions/workspace
```

有关更多高级安装选项，请参阅 [扩展参考](reference.md#install-an-extension)。