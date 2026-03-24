# 网页搜索和获取

直接从您的提示访问实时互联网。在本指南中，您将学习如何搜索最新文档、从特定 URL 获取深度上下文，并将这些知识应用于您的代码。

## 前提条件

- 已安装并认证 Gemini CLI。
- 有互联网连接。

## 如何研究新技术

想象您想使用昨天发布的库。模型还不了解它。您需要教它。

### 场景：查找文档

**提示：**
`Search for the 'Bun 1.0' release notes and summarize the key changes.`

Gemini 使用 `google_web_search` 工具查找相关页面并综合答案。这个"接地"过程确保 agent 不会臆造不存在的功能。

**提示：** `Find the documentation for the 'React Router v7' loader API.`

## 如何获取深度上下文

搜索给您摘要，但有时您需要原始细节。`web_fetch` 工具让您将特定 URL 直接输入 agent 的上下文。

### 场景：阅读博客文章

您找到了一篇有解决 bug 精确方案的博客文章。

**提示：**
`Read https://example.com/fixing-memory-leaks and explain how to apply it to my code.`

Gemini 将检索页面内容（去除广告和导航）并用它来回答您的问题。

### 场景：比较来源

您甚至可以获取多个页面来比较方法。

**提示：**
`Compare the pagination patterns in https://api.example.com/v1/docs and https://api.example.com/v2/docs.`

## 如何将知识应用于代码

真正的力量在于将网页工具与文件编辑结合。

**工作流程：**

1. **搜索：** "How do I implement auth with Supabase?"
2. **获取：** "Read this guide: https://supabase.com/docs/guides/auth."
3. **实现：** "Great. Now use that pattern to create an `auth.ts` file in my project."

## 如何排查错误

当您遇到模糊的错误消息时，将其粘贴到聊天中。

**提示：**
`I'm getting 'Error: hydration mismatch' in Next.js. Search for recent solutions.`

Agent 将搜索 GitHub issues、StackOverflow 和论坛等来源，找到可能太新而未在其基础训练集中的相关修复。

## 下一步

- 探索[文件管理](file-management.md)，了解如何应用您生成的代码。
- 查看[网页搜索工具参考](../../tools/web-search.md)了解引用详情。
- 查看[网页获取工具参考](../../tools/web-fetch.md)了解技术限制。