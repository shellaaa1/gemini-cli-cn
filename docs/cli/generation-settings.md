# 高级模型配置

本指南详细介绍 Gemini CLI 中的模型配置系统。该系统专为研究人员、AI 质量工程师和高级用户设计，提供了管理生成模型超参数和行为严谨的框架。

> **警告**：这是一个高级用户功能。配置值直接传递给模型提供商，只需最少验证。不正确的设置（例如不兼容的参数组合）可能导致 API 运行时错误。

## 1. 系统概述

模型配置系统（`ModelConfigService`）启用对模型生成的确定性控制。它将请求的模型标识符（例如 CLI 标志或 agent 请求）与底层 API 配置解耦。这允许：

- **精确的超参数调优**：直接控制 `temperature`、`topP`、`thinkingBudget` 和其他 SDK 级参数。
- **特定环境的行为**：针对不同操作上下文（例如测试与生产）的不同配置。
- **Agent 作用域的自定义**：仅在特定 agent 活动时应用特定设置。

系统基于两个核心原语：**别名**和**覆盖**。

## 2. 配置原语

这些设置位于配置文件的 `modelConfigs` 键下。

### 别名（`customAliases`）

别名是命名的、可重用的配置预设。用户应在 `customAliases` 映射中定义自己的别名（或覆盖系统默认值）。

- **继承**：别名可以 `extends` 另一个别名（包括系统默认值如 `chat-base`），继承其 `modelConfig`。子别名可以覆盖或增强继承的设置。
- **抽象别名**：如果别名纯粹作为其他别名的基础，则不需要指定具体的 `model`。

**示例层次结构**：

```json
"modelConfigs": {
  "customAliases": {
    "base": {
      "modelConfig": {
        "generateContentConfig": { "temperature": 0.0 }
      }
    },
    "chat-base": {
      "extends": "base",
      "modelConfig": {
        "generateContentConfig": { "temperature": 0.7 }
      }
    }
  }
}
```

### 覆盖（`overrides`）

覆盖是基于运行时上下文注入配置的条件规则。它们针对每个模型请求动态评估。

- **匹配条件**：当请求上下文匹配指定的 `match` 属性时，覆盖生效。
  - `model`：匹配请求的模型名称或别名。
  - `overrideScope`：匹配请求的独特作用域（通常是 agent 名称，例如 `codebaseInvestigator`）。

**示例覆盖**：

```json
"modelConfigs": {
  "overrides": [
    {
      "match": {
        "overrideScope": "codebaseInvestigator"
      },
      "modelConfig": {
        "generateContentConfig": { "temperature": 0.1 }
      }
    }
  ]
}
```

## 3. 解析策略

`ModelConfigService` 通过两步过程解析最终配置：

### 第一步：别名解析

请求的模型字符串在系统 `aliases` 和用户 `customAliases` 的合并映射中查找。

1. 如果找到，系统递归解析 `extends` 链。
2. 设置从父级到子级合并（子级优先）。
3. 这产生基础的 `ResolvedModelConfig`。
4. 如果未找到，请求的字符串被视为原始模型名称。

### 第二步：覆盖应用

系统根据请求上下文（`model` 和 `overrideScope`）评估 `overrides` 列表。

1. **过滤**：识别所有匹配的覆盖。
2. **排序**：匹配项按**特异性**（`match` 对象中匹配键的数量）优先。
   - 特定匹配（例如 `model` + `overrideScope`）覆盖宽泛匹配（例如仅 `model`）。
   - 平局决胜：如果特异性相等，保持 `overrides` 数组中的定义顺序（最后一个生效）。
3. **合并**：排序后覆盖的配置按顺序合并到基础配置上。

## 4. 配置参考

配置遵循 `ModelConfigServiceConfig` 接口。

### `ModelConfig` 对象

定义模型的实际参数。

| 属性                    | 类型     | 描述                                             |
| :---------------------- | :------- | :----------------------------------------------- |
| `model`                 | `string` | 要调用的模型标识符（例如 `gemini-2.5-pro`）。    |
| `generateContentConfig` | `object` | 传递给 `@google/genai` SDK 的配置对象。          |

### `GenerateContentConfig`（常用参数）

直接映射到 SDK 的 `GenerateContentConfig`。常用参数包括：

- **`temperature`**：(`number`) 控制输出随机性。较低的值 (0.0) 是确定性的；较高的值 (>0.7) 是创造性的。
- **`topP`**：(`number`) 核采样概率。
- **`maxOutputTokens`**：(`number`) 生成的响应长度的限制。
- **`thinkingConfig`**：(`object`) 具有推理能力的模型的配置（例如 `thinkingBudget`、`includeThoughts`）。

## 5. 实际示例

### 定义确定性基线

为需要高精度的任务创建别名，扩展标准聊天配置但强制零温度。

```json
"modelConfigs": {
  "customAliases": {
    "precise-mode": {
      "extends": "chat-base",
      "modelConfig": {
        "generateContentConfig": {
          "temperature": 0.0,
          "topP": 1.0
        }
      }
    }
  }
}
```

### Agent 特定参数注入

为特定 agent 强制扩展思考预算而不改变全局默认值，例如 `codebaseInvestigator`。

```json
"modelConfigs": {
  "overrides": [
    {
      "match": {
        "overrideScope": "codebaseInvestigator"
      },
      "modelConfig": {
        "generateContentConfig": {
          "thinkingConfig": { "thinkingBudget": 4096 }
        }
      }
    }
  ]
}
```

### 实验性模型评估

将特定别名的流量路由到预览模型进行 A/B 测试，无需更改客户端代码。

```json
"modelConfigs": {
  "overrides": [
    {
      "match": {
        "model": "gemini-2.5-pro"
      },
      "modelConfig": {
        "model": "gemini-2.5-pro-experimental-001"
      }
    }
  ]
}
```