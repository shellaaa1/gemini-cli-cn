# 询问用户工具

`ask_user` 工具让 Gemini CLI 向您提问以收集偏好、澄清需求或做出决定。它支持多种问题类型，包括多选、自由文本和是/否确认。

## `ask_user` (Ask User)

- **工具名称：** `ask_user`
- **显示名称：** Ask User
- **文件：** `ask-user.ts`
- **参数：**
  - `questions`（对象数组，必需）：1 到 4 个问题的列表。每个问题对象具有以下属性：
    - `question`（字符串，必需）：完整的问题文本。
    - `header`（字符串，必需）：显示为芯片/标签的短标签（最多 16 个字符，例如"Auth"、"Database"）。
    - `type`（字符串，可选）：问题类型。默认为 `'choice'`。
      - `'choice'`：带选项的多选（支持多选）。
      - `'text'`：自由文本输入。
      - `'yesno'`：是/否确认。
    - `options`（对象数组，可选）：`'choice'` 类型必需。2-4 个可选选项。
      - `label`（字符串，必需）：显示文本（1-5 个词）。
      - `description`（字符串，必需）：简要说明。
    - `multiSelect`（布尔值，可选）：对于 `'choice'` 类型，允许选择多个选项。如果有多个标准选项，自动添加"All the above"选项。
    - `placeholder`（字符串，可选）：输入字段的提示文本。

- **行为：**
  - 向用户呈现具有指定问题的交互式对话框。
  - 暂停执行直到用户提供答案或关闭对话框。
  - 将用户的答案返回给模型。

- **输出（`llmContent`）：** 包含用户答案的 JSON 字符串，按问题位置索引（例如 `{"answers":{"0": "Option A", "1": "Some text"}}`）。

- **确认：** 是。工具本质上涉及用户交互。

## 使用示例

### 多选题

```json
{
  "questions": [
    {
      "header": "Database",
      "question": "您想使用哪个数据库？",
      "type": "choice",
      "options": [
        {
          "label": "PostgreSQL",
          "description": "强大的开源对象关系数据库系统。"
        },
        {
          "label": "SQLite",
          "description": "实现 SQL 数据库引擎的 C 库。"
        }
      ]
    }
  ]
}
```

### 文本输入问题

```json
{
  "questions": [
    {
      "header": "Project Name",
      "question": "您的新项目名称是什么？",
      "type": "text",
      "placeholder": "例如，my-awesome-app"
    }
  ]
}
```

### 是/否问题

```json
{
  "questions": [
    {
      "header": "Deploy",
      "question": "您想现在部署应用程序吗？",
      "type": "yesno"
    }
  ]
}
```