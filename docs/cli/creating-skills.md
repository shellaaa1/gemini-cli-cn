# 创建 Agent Skills

本指南概述如何创建自己的 Agent Skills 来扩展 Gemini CLI 的功能。

## 入门：`skill-creator` 技能

创建新技能的推荐方法是使用内置的 `skill-creator` 技能。要使用它，请让 Gemini CLI 为您创建新技能。

**示例提示：**

> "create a new skill called 'code-reviewer'"

然后 Gemini CLI 将使用 `skill-creator` 生成技能：

1. 为您的技能生成新目录（例如 `my-new-skill/`）。
2. 创建包含必要 YAML 前言（`name` 和 `description`）的 `SKILL.md` 文件。
3. 创建标准资源目录：`scripts/`、`references/` 和 `assets/`。

## 手动创建技能

如果您更喜欢手动创建技能：

1. 为您的技能**创建目录**（例如 `my-new-skill/`）。
2. 在新目录内**创建 `SKILL.md` 文件**。

要添加支持技能的其他资源，请参阅技能结构。

## 技能结构

技能是一个在根目录包含 `SKILL.md` 文件的目录。

### 文件夹结构

虽然 `SKILL.md` 文件是唯一必需的组件，但我们建议使用以下结构来组织技能资源：

```text
my-skill/
├── SKILL.md       (必需) 指令和元数据
├── scripts/       (可选) 可执行脚本
├── references/    (可选) 静态文档
└── assets/        (可选) 模板和其他资源
```

### `SKILL.md` 文件

`SKILL.md` 文件是技能的核心。此文件使用 YAML 前言存储元数据，使用 Markdown 存储指令。例如：

```markdown
---
name: code-reviewer
description:
  Use this skill to review code. It supports both local changes and remote Pull
  Requests.
---

# Code Reviewer

This skill guides the agent in conducting thorough code reviews.

## Workflow

### 1. Determine Review Target

- **Remote PR**: If the user gives a PR number or URL, target that remote PR.
- **Local Changes**: If changes are local... ...
```

- **`name`**：技能的唯一标识符。这应与目录名称匹配。
- **`description`**：描述技能的作用以及 Gemini 何时应使用它。
- **正文**：文件的 Markdown 正文包含技能活动时指导 agent 行为的指令。