# Agent Skills 入门

Agent Skills 使用专业技能扩展 Gemini CLI。在本指南中，您将学习如何创建您的第一个技能、捆绑自定义脚本并在会话中激活它们。

## 如何创建技能

技能由包含 `SKILL.md` 文件的目录定义。让我们创建一个帮助您验证本地或远程端点是否正确响应的 **API Auditor** 技能。

### 创建目录结构

1. 运行以下命令创建文件夹：

   **macOS/Linux**

   ```bash
   mkdir -p .gemini/skills/api-auditor/scripts
   ```

   **Windows (PowerShell)**

   ```powershell
   New-Item -ItemType Directory -Force -Path ".gemini\skills\api-auditor\scripts"
   ```

### 创建定义

1. 在 `.gemini/skills/api-auditor/SKILL.md` 创建文件。这告诉 agent _何时_ 使用技能以及_如何_表现。

   ```markdown
   ---
   name: api-auditor
   description:
     Expertise in auditing and testing API endpoints. Use when the user asks to
     "check", "test", or "audit" a URL or API.
   ---

   # API Auditor Instructions

   You act as a QA engineer specialized in API reliability. When this skill is
   active, you MUST:

   1.  **Audit**: Use the bundled `scripts/audit.js` utility to check the
       status of the provided URL.
   2.  **Report**: Analyze the output (status codes, latency) and explain any
       failures in plain English.
   3.  **Secure**: Remind the user if they are testing a sensitive endpoint
       without an `https://` protocol.
   ```

### 添加工具逻辑

技能可以捆绑脚本等资源。

1. 在 `.gemini/skills/api-auditor/scripts/audit.js` 创建文件。这是 agent 将运行的代码。

   ```javascript
   // .gemini/skills/api-auditor/scripts/audit.js
   const url = process.argv[2];

   if (!url) {
     console.error('Usage: node audit.js <url>');
     process.exit(1);
   }

   console.log(`Auditing ${url}...`);
   fetch(url, { method: 'HEAD' })
     .then((r) => console.log(`Result: Success (Status ${r.status})`))
     .catch((e) => console.error(`Result: Failed (${e.message})`));
   ```

## 如何验证发现

Gemini CLI 自动发现 `.gemini/skills` 目录中的技能。您也可以使用 `.agents/skills` 作为更通用的替代方案。检查它是否找到了您的新技能。

**命令：** `/skills list`

您应该在可用技能列表中看到 `api-auditor`。

## 如何使用技能

现在，试用一下。开始新会话并询问触发技能描述的问题。

**用户：** "Can you audit http://geminicli.com"

Gemini 识别请求匹配 `api-auditor` 描述并请求激活权限。

**模型：** （在调用 `activate_skill` 后）"I've activated the **api-auditor** skill. I'll run the audit script now..."

Gemini 然后使用 `run_shell_command` 工具执行您捆绑的 Node 脚本：

`node .gemini/skills/api-auditor/scripts/audit.js http://geminili.com`

## 下一步

- 探索 [Agent Skills 创作指南](../../cli/skills.md#creating-a-skill)了解更高级的功能。
- 学习如何通过[扩展](../../extensions/index.md)分享技能。