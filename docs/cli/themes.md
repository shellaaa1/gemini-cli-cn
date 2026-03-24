# 主题

Gemini CLI 支持多种主题来自定义其配色方案和外观。您可以通过 `/theme` 命令或 `"theme":` 配置设置更改主题以适合您的偏好。

## 可用主题

Gemini CLI 附带一系列预定义主题，您可以在 Gemini CLI 中使用 `/theme` 命令列出：

- **深色主题：**
  - `ANSI`
  - `Atom One`
  - `Ayu`
  - `Default`
  - `Dracula`
  - `GitHub`
  - `Holiday`
  - `Shades Of Purple`
  - `Solarized Dark`
- **浅色主题：**
  - `ANSI Light`
  - `Ayu Light`
  - `Default Light`
  - `GitHub Light`
  - `Google Code`
  - `Solarized Light`
  - `Xcode`

### 更改主题

1. 在 Gemini CLI 中输入 `/theme`。
2. 出现对话框或选择提示，列出可用主题。
3. 使用箭头键选择主题。某些界面可能会在选择时提供实时预览或高亮。
4. 确认您的选择以应用主题。

<!-- prettier-ignore -->
> [!NOTE]
> 如果在 `settings.json` 文件中定义了主题（通过名称或文件路径），
> 您必须先从文件中删除 `"theme"` 设置，然后才能使用 `/theme` 命令更改主题。

### 主题持久化

选定的主题保存在 Gemini CLI 的[配置](../reference/configuration.md)中，因此您的偏好会在会话之间记住。

---

## 自定义颜色主题

Gemini CLI 让您通过在 `settings.json` 文件中指定来创建自己的自定义颜色主题。这使您可以完全控制 CLI 中使用的调色板。

### 如何定义自定义主题

在您的用户、项目或系统 `settings.json` 文件中添加 `customThemes` 块。每个自定义主题定义为具有唯一名称和一组嵌套配置对象的对象。例如：

```json
{
  "ui": {
    "customThemes": {
      "MyCustomTheme": {
        "name": "MyCustomTheme",
        "type": "custom",
        "background": {
          "primary": "#181818"
        },
        "text": {
          "primary": "#f0f0f0",
          "secondary": "#a0a0a0"
        }
      }
    }
  }
}
```

**配置对象：**

- **`text`**：定义文本颜色。
  - `primary`：默认文本颜色。
  - `secondary`：用于不太突出的文本。
  - `link`：URL 和链接的颜色。
  - `accent`：用于高亮和强调。
  - `response`：渲染模型响应时优先于 `primary`。
- **`background`**：定义背景颜色。
  - `primary`：UI 的主背景颜色。
  - `diff.added`：diff 中添加行的背景。
  - `diff.removed`：diff 中删除行的背景。
- **`border`**：定义边框颜色。
  - `default`：标准边框颜色。
  - `focused`：元素获得焦点时的边框颜色。
- **`status`**：状态指示器的颜色。
  - `success`：用于成功的操作。
  - `warning`：用于警告。
  - `error`：用于错误。
- **`ui`**：其他 UI 元素。
  - `comment`：代码注释的颜色。
  - `symbol`：代码符号和运算符的颜色。
  - `gradient`：用于渐变效果的颜色数组。

**必需属性：**

- `name`（必须匹配 `customThemes` 对象中的键且为字符串）
- `type`（必须是字符串 `"custom"`）

虽然所有子属性技术上都是可选的，但我们建议至少提供 `background.primary`、`text.primary`、`text.secondary` 以及通过 `text.link`、`text.accent` 和 `status` 提供的各种强调色，以确保 UI 协调。

您可以使用十六进制代码（例如 `#FF0000`）**或**标准 CSS 颜色名称（例如 `coral`、`teal`、`blue`）作为任何颜色值。有关支持名称的完整列表，请参阅 [CSS color names](https://developer.mozilla.org/en-US/docs/Web/CSS/color_value#color_keywords)。

您可以通过向 `customThemes` 对象添加更多条目来定义多个自定义主题。

### 从文件加载主题

除了在 `settings.json` 中定义自定义主题外，您还可以通过在 `settings.json` 中指定文件路径直接从 JSON 文件加载主题。这对于共享主题或将其与主配置分开很有用。

要从文件加载主题，将 `settings.json` 中的 `theme` 属性设置为主题文件的路径：

```json
{
  "ui": {
    "theme": "/path/to/your/theme.json"
  }
}
```

主题文件必须是遵循与 `settings.json` 中定义的自定义主题相同结构的有效 JSON 文件。

**示例 `my-theme.json`：**

```json
{
  "name": "Gruvbox Dark",
  "type": "custom",
  "background": {
    "primary": "#282828",
    "diff": {
      "added": "#2b3312",
      "removed": "#341212"
    }
  },
  "text": {
    "primary": "#ebdbb2",
    "secondary": "#a89984",
    "link": "#83a598",
    "accent": "#d3869b"
  },
  "border": {
    "default": "#3c3836",
    "focused": "#458588"
  },
  "status": {
    "success": "#b8bb26",
    "warning": "#fabd2f",
    "error": "#fb4934"
  },
  "ui": {
    "comment": "#928374",
    "symbol": "#8ec07c",
    "gradient": ["#cc241d", "#d65d0e", "#d79921"]
  }
}
```

<!-- prettier-ignore -->
> [!WARNING]
> 为了您的安全，Gemini CLI 只会加载位于您主目录内的主题文件。
> 如果您尝试从主目录外加载主题，将显示警告且不会加载主题。
> 这是为了防止从不受信任的来源加载潜在恶意的主题文件。

### 示例自定义主题

<img src="/docs/assets/theme-custom.png" alt="Custom theme example" width="600" />

### 使用您的自定义主题

- 在 Gemini CLI 中使用 `/theme` 命令选择您的自定义主题。您的自定义主题将出现在主题选择对话框中。
- 或者，通过在 `settings.json` 的 `ui` 对象中添加 `"theme": "MyCustomTheme"` 将其设置为默认。
- 自定义主题可以在用户、项目或系统级别设置，并遵循与其他设置相同的[配置优先级](../reference/configuration.md)。

### 来自扩展的主题

[扩展](../extensions/reference.md#themes)也可以提供自定义主题。安装并启用扩展后，其主题会自动添加到 `/theme` 命令的选择列表中。

来自扩展的主题在括号中显示扩展名称以帮助您识别其来源，例如：`shades-of-green (green-extension)`。

---

## 深色主题

### ANSI

<img src="/docs/assets/theme-ansi-dark.png" alt="ANSI theme" width="600">

### Atom One

<img src="/docs/assets/theme-atom-one-dark.png" alt="Atom One theme" width="600">

### Ayu

<img src="/docs/assets/theme-ayu-dark.png" alt="Ayu theme" width="600">

### Default

<img src="/docs/assets/theme-default-dark.png" alt="Default theme" width="600">

### Dracula

<img src="/docs/assets/theme-dracula-dark.png" alt="Dracula theme" width="600">

### GitHub

<img src="/docs/assets/theme-github-dark.png" alt="GitHub theme" width="600">

### Holiday

<img src="/docs/assets/theme-holiday-dark.png" alt="Holiday theme" width="600">

### Shades Of Purple

<img src="/docs/assets/theme-shades-of-purple-dark.png" alt="Shades Of Purple theme" width="600">

### Solarized Dark

<img src="/docs/assets/theme-solarized-dark.png" alt="Solarized Dark theme" width="600">

## 浅色主题

### ANSI Light

<img src="/docs/assets/theme-ansi-light.png" alt="ANSI Light theme" width="600">

### Ayu Light

<img src="/docs/assets/theme-ayu-light.png" alt="Ayu Light theme" width="600">

### Default Light

<img src="/docs/assets/theme-default-light.png" alt="Default Light theme" width="600">

### GitHub Light

<img src="/docs/assets/theme-github-light.png" alt="GitHub Light theme" width="600">

### Google Code

<img src="/docs/assets/theme-google-light.png" alt="Google Code theme" width="600">

### Solarized Light

<img src="/docs/assets/theme-solarized-light.png" alt="Solarized Light theme" width="600">

### Xcode

<img src="/docs/assets/theme-xcode-light.png" alt="Xcode Light theme" width="600">