# 策略引擎

Gemini CLI 包含一个强大的策略引擎，提供对工具执行的细粒度控制。它允许用户和管理员定义规则，确定工具调用是应该被允许、拒绝还是需要用户确认。

## 快速入门

创建您的第一个策略：

1. **创建策略目录**（如果不存在）：

   **macOS/Linux**

   ```bash
   mkdir -p ~/.gemini/policies
   ```

   **Windows (PowerShell)**

   ```powershell
   New-Item -ItemType Directory -Force -Path "$env:USERPROFILE\.gemini\policies"
   ```

2. **创建新的策略文件**（例如 `~/.gemini/policies/my-rules.toml`）。您可以使用任何以 `.toml` 结尾的文件名；此目录中的所有此类文件都将被加载和合并：
   ```toml
   [[rule]]
   toolName = "run_shell_command"
   commandPrefix = "git status"
   decision = "allow"
   priority = 100
   ```
3. **运行命令**触发策略（例如让 Gemini CLI 执行 `git status`）。工具现在将自动执行，无需确认提示。

## 核心概念

策略引擎基于一组规则运行。每条规则是条件和结果决策的组合。当大语言模型想要执行工具时，策略引擎评估所有规则，找到匹配工具调用的最高优先级规则。

一条规则由以下主要组件组成：

- **条件**：工具调用必须满足才能使规则适用的标准。这可以包括工具的名称、提供给它的参数或当前的批准模式。
- **决策**：如果规则匹配要采取的操作（`allow`、`deny` 或 `ask_user`）。
- **优先级**：决定规则优先顺序的数字。数字越大优先级越高。

例如，此规则将在执行任何 `git` 命令之前请求用户确认。

```toml
[[rule]]
toolName = "run_shell_command"
commandPrefix = "git"
decision = "ask_user"
priority = 100
```

### 条件

条件是工具调用必须满足才能使规则适用的标准。主要条件是工具的名称及其参数。

#### 工具名称

规则中的 `toolName` 必须与被调用工具的名称匹配。

- **通配符**：您可以使用通配符匹配多个工具。
  - `*`：匹配**任何工具**（内置或 MCP）。
  - `mcp_server_*`：匹配来自特定 MCP 服务器的任何工具。
  - `mcp_*_toolName`：匹配**所有** MCP 服务器中的特定工具名称。
  - `mcp_*`：匹配**来自任何 MCP 服务器的任何工具**。

> **建议：**虽然支持 FQN 通配符，但 MCP 工具的推荐方法是在您的 TOML 规则中使用 `mcpName` 字段。参见 [MCP 工具的特殊语法](#special-syntax-for-mcp-tools)。

#### 参数模式

如果指定了 `argsPattern`，工具的参数将转换为稳定的 JSON 字符串，然后根据提供的正则表达式进行测试。如果参数不匹配模式，规则不适用。

#### 执行环境

如果指定了 `interactive`，规则仅在 CLI 的执行环境匹配指定的布尔值时适用：

- `true`：规则仅在交互模式下适用。
- `false`：规则仅在非交互（无头）模式下适用。

如果省略，规则同时适用于交互和非交互环境。

### 决策

规则可以强制执行三种可能的决策：

- `allow`：工具调用自动执行，无需用户交互。
- `deny`：工具调用被阻止且不执行。对于全局规则（没有 `argsPattern` 的规则），被拒绝的工具**从模型的记忆中完全排除**。这意味着模型甚至看不到该工具作为选项，这更安全并节省上下文窗口空间。
- `ask_user`：提示用户批准或拒绝工具调用。（在非交互模式下，这被视为 `deny`。）

<!-- prettier-ignore -->
> [!NOTE]
> `deny` 决策是排除工具的推荐方式。`settings.json` 中传统的
> `tools.exclude` 设置已被弃用，推荐使用带 `deny` 决策的策略规则。

### 优先级系统和层级

策略引擎使用复杂的优先级系统来解决多个规则匹配单个工具调用时的冲突。核心原则很简单：**优先级最高的规则获胜**。

为提供清晰的层次结构，策略组织为三个层级。每个层级有一个指定的数字，构成最终优先级计算的基础。

| 层级       | 基数 | 描述                                                |
| :--------- | :--- | :-------------------------------------------------- |
| Default    | 1    | Gemini CLI 附带的内置策略。                         |
| Extension  | 2    | 扩展中定义的策略。                                  |
| Workspace  | 3    | 当前工作区配置目录中定义的策略。                    |
| User       | 4    | 用户定义的自定义策略。                              |
| Admin      | 5    | 管理员管理的策略（例如在企业环境中）。              |

在 TOML 策略文件中，您分配 **0 到 999** 的优先级值。引擎使用以下公式将其转换为最终优先级：

`final_priority = tier_base + (toml_priority / 1000)`

此系统保证：

- 管理员策略始终覆盖用户、工作区和默认策略。
- 用户策略覆盖工作区和默认策略。
- 工作区策略覆盖默认策略。
- 您仍然可以在单个层级内以细粒度控制排序规则。

例如：

- 默认策略文件中的 `priority: 50` 规则变为 `1.050`。
- 工作区策略文件中的 `priority: 10` 规则变为 `2.010`。
- 用户策略文件中的 `priority: 100` 规则变为 `3.100`。
- 管理员策略文件中的 `priority: 20` 规则变为 `4.020`。

### 批准模式

批准模式允许策略引擎根据 CLI 的操作模式应用不同的规则集。规则可以与一个或多个模式关联（例如 `yolo`、`autoEdit`、`plan`）。规则仅在 CLI 运行在其指定模式之一时处于活动状态。如果规则没有指定模式，它始终处于活动状态。

- `default`：标准交互模式，大多数写入工具需要确认。
- `autoEdit`：针对自动代码编辑优化；某些写入工具可能被自动批准。
- `plan`：用于研究和设计的严格只读模式。参见 [自定义规划模式策略](../cli/plan-mode.md#customizing-policies)。
- `yolo`：所有工具被自动批准的模式（极其谨慎使用）。

## 规则匹配

当进行工具调用时，引擎根据所有活动规则检查它，从最高优先级开始。第一个匹配的规则决定结果。

如果满足所有条件，规则匹配工具调用：

1. **工具名称**：规则中的 `toolName` 必须与被调用工具的名称匹配。
   - **通配符**：您可以使用 `*`、`mcp_server_*` 或 `mcp_*_toolName` 等通配符匹配多个工具。详见 [工具名称](#tool-name)。
2. **参数模式**：如果指定了 `argsPattern`，工具的参数将转换为稳定的 JSON 字符串，然后根据提供的正则表达式进行测试。如果参数不匹配模式，规则不适用。

## 配置

策略在 `.toml` 文件中定义。CLI 从默认、用户和（如果配置的）管理员目录加载这些文件。

### 策略位置

| 层级           | 类型   | 位置                                      |
| :------------- | :----- | :---------------------------------------- |
| **User**       | 自定义 | `~/.gemini/policies/*.toml`               |
| **Workspace**  | 自定义 | `$WORKSPACE_ROOT/.gemini/policies/*.toml` |
| **Admin**      | 系统   | _见下文（操作系统特定）_                   |

#### 系统范围策略（Admin）

管理员可以强制执行覆盖所有用户和默认设置的系统范围策略（层级 4）。这些策略可以从标准系统位置或补充路径加载。

##### 标准位置

这些是 CLI 搜索管理员策略的默认路径：

| 操作系统     | 策略目录路径                                     |
| :----------- | :----------------------------------------------- |
| **Linux**    | `/etc/gemini-cli/policies`                       |
| **macOS**    | `/Library/Application Support/GeminiCli/policies`|
| **Windows**  | `C:\ProgramData\gemini-cli\policies`             |

##### 补充管理员策略

管理员还可以使用以下方式指定补充策略路径：

- `--admin-policy` 命令行标志。
- 系统设置文件中的 `adminPolicyPaths` 设置。

这些补充策略被分配与标准位置中的策略相同的 **Admin** 层级（基数 4）。

**安全保护**：如果在标准系统位置发现任何 `.toml` 策略文件，补充管理员策略将被**忽略**。这可以防止在已建立中央系统策略时基于标志的覆盖。

#### 安全要求

为防止权限提升，CLI 对**标准系统策略目录**强制执行严格的安全检查。如果检查失败，该目录中的策略将被**忽略**。

- **Linux / macOS：** 必须由 `root` (UID 0) 拥有，且不可被组或其他用户写入（例如 `chmod 755`）。
- **Windows：** 必须在 `C:\ProgramData` 中。标准用户（`Users`、`Everyone`）不得有 `Write`、`Modify` 或 `Full Control` 权限。如果您看到安全警告，使用文件夹属性移除非管理员组的写入权限。您可能需要在高级安全设置中"禁用继承"。

<!-- prettier-ignore -->
> [!NOTE]
> 补充管理员策略（通过 `--admin-policy` 或 `adminPolicyPaths` 设置提供）
> **不受**这些严格所有权检查的约束，因为它们由用户或管理员
> 在其当前执行上下文中显式提供。

### TOML 规则架构

以下是 TOML 策略规则中可用字段的详细说明：

```toml
[[rule]]
# 工具的唯一名称，或名称数组。
toolName = "run_shell_command"

#（可选）子 agent 的名称。如果提供，规则仅适用于
# 此特定子 agent 进行的工具调用。
subagent = "generalist"

#（可选）MCP 服务器的名称。可与 toolName 结合
# 在内部形成复合 FQN，如 "mcp_mcpName_toolName"。
mcpName = "my-custom-server"

#（可选）工具提供的元数据提示。如果此处提供的
# 所有键值对都存在于工具的注解中，则规则匹配。
toolAnnotations = { readOnlyHint = true }

#（可选）匹配工具参数的正则表达式。
argsPattern = '"command":"(git|npm)'

#（可选）shell 命令必须以之开头的字符串或字符串数组。
# 这是 `toolName = "run_shell_command"` 和 `argsPattern` 的语法糖。
commandPrefix = "git"

#（可选）匹配整个 shell 命令的正则表达式。
# 这也是 `toolName = "run_shell_command"` 的语法糖。
# 注意：此模式针对参数的 JSON 表示进行测试
#（例如 `{"command":"<your_command>"}`）。因为它前面有 `"command":"`，
# 它实际上从命令开头匹配。
# 像 `^` 或 `$` 这样的锚点应用于完整 JSON 字符串，
# 所以 `^` 通常应在这里避免使用。
# 您不能在同一规则中同时使用 commandPrefix 和 commandRegex。
commandRegex = "git (commit|push)"

# 要采取的决策。必须是 "allow"、"deny" 或 "ask_user"。
decision = "ask_user"

# 规则的优先级，从 0 到 999。
priority = 10

#（可选）当工具调用被此规则拒绝时显示的自定义消息。
# 此消息返回给模型和用户，
# 用于解释*为什么*被拒绝很有用。
deny_message = "Deletion is permanent"

#（可选）此规则处于活动状态的批准模式数组。
modes = ["autoEdit"]

#（可选）将规则限制为交互（true）或非交互（false）环境的布尔值。
# 如果省略，规则同时适用于两者。
interactive = true
```

### 使用数组（列表）

要将同一规则应用于多个工具或命令前缀，您可以为 `toolName` 和 `commandPrefix` 字段提供字符串数组。

**示例：**

此单个规则将同时应用于 `write_file` 和 `replace` 工具。

```toml
[[rule]]
toolName = ["write_file", "replace"]
decision = "ask_user"
priority = 10
```

### `run_shell_command` 的特殊语法

为简化 `run_shell_command` 的策略编写，您可以使用 `commandPrefix` 或 `commandRegex` 代替更复杂的 `argsPattern`。

- `commandPrefix`：如果 `command` 参数以给定字符串开头则匹配。
- `commandRegex`：如果 `command` 参数匹配给定的正则表达式则匹配。

**示例：**

此规则将在执行任何 `git` 命令之前请求用户确认。

```toml
[[rule]]
toolName = "run_shell_command"
commandPrefix = "git"
decision = "ask_user"
priority = 100
```

### MCP 工具的特殊语法

您可以使用 `mcpName` 字段创建针对模型上下文协议（MCP）服务器工具的规则。**这是定义 MCP 策略的推荐方法**，因为它比手动编写完全限定名（FQN）或字符串通配符更健壮。

<!-- prettier-ignore -->
> [!WARNING]
> 不要在 MCP 服务器名称中使用下划线（`_`）（例如使用
> `my-server` 而不是 `my_server`）。策略解析器在 `mcp_` 前缀后的
> _第一个_ 下划线处拆分完全限定名（`mcp_server_tool`）。
> 如果您的服务器名称包含下划线，解析器会误解服务器身份，
> 这可能导致通配符规则和安全策略静默失败。

**1. 定位服务器上的特定工具**

结合 `mcpName` 和 `toolName` 定位单个操作。使用 `mcpName` 时，`toolName` 字段应严格是工具的简单名称（例如 `search`），**而不是**完全限定名（例如 `mcp_server_search`）。

```toml
# 允许 `my-jira-server` MCP 上的 `search` 工具
[[rule]]
mcpName = "my-jira-server"
toolName = "search"
decision = "allow"
priority = 200
```

**2. 定位特定服务器上的所有工具**

仅指定 `mcpName` 以将规则应用于该服务器提供的每个工具。

**注意：** 这适用于所有决策类型（`allow`、`deny`、`ask_user`）。

```toml
# 拒绝 `untrusted-server` MCP 的所有工具
[[rule]]
mcpName = "untrusted-server"
decision = "deny"
priority = 500
deny_message = "This server is not trusted by the admin."
```

**3. 定位所有 MCP 服务器**

使用 `mcpName = "*"` 创建适用于**任何**已注册 MCP 服务器的**所有**工具的规则。这对于设置类别范围的默认值很有用。

```toml
# 对来自任何 MCP 服务器的任何工具调用询问用户
[[rule]]
mcpName = "*"
decision = "ask_user"
priority = 10
```

**4. 跨所有服务器定位工具名称**

使用 `mcpName = "*"` 和特定 `toolName` 定位该操作，无论哪个服务器提供它。

```toml
# 允许所有连接的 MCP 服务器上的 `search` 工具
[[rule]]
mcpName = "*"
toolName = "search"
decision = "allow"
priority = 50
```

## 默认策略

Gemini CLI 附带一组默认策略，提供开箱即用的安全体验。

- **只读工具**（如 `read_file`、`glob`）通常**被允许**。
- **Agent 委派**默认为**`ask_user`**以确保远程 agent 可以提示确认，但本地子 agent 操作静默执行并单独检查。
- **写入工具**（如 `write_file`、`run_shell_command`）默认为**`ask_user`**。
- 在 **`yolo`** 模式下，高优先级规则允许所有工具。
- 在 **`autoEdit`** 模式下，规则允许某些写入操作无需提示即可发生。