# Gemini CLI 发布说明

Gemini CLI 有三个主要发布渠道：nightly、preview 和 stable。对于大多数用户，我们推荐 stable 发布。

在此页面上，您可以找到有关每个发布的当前版本和公告的信息。

有关完整的更新日志，请参阅 GitHub 上的 [Releases - google-gemini/gemini-cli](https://github.com/google-gemini/gemini-cli/releases)。

## 当前版本

| 发布渠道              | 说明                       |
| :-------------------- | :------------------------- |
| Nightly               | 具有最新更改的每夜发布。   |
| [Preview](preview.md) | 准备接受早期反馈的实验功能。 |
| [Stable](latest.md)   | 稳定版，推荐一般使用。     |

## 公告：v0.34.0 - 2026-03-17

- **计划模式默认启用：** 计划模式现在默认启用，帮助您分解复杂任务并系统地执行 ([#21713](https://github.com/google-gemini/gemini-cli/pull/21713) by @jerop)。
- **沙箱增强：** 我们添加了原生 gVisor (runsc) 和实验性 LXC 容器沙箱支持，以提供更安全的执行环境 ([#21062](https://github.com/google-gemini/gemini-cli/pull/21062) by @Zheyuan-Lin, [#20735](https://github.com/google-gemini/gemini-cli/pull/20735) by @h30s)。

## 公告：v0.33.0 - 2026-03-11

- **Agent 架构增强：** 为 A2A 远程 agent 引入了 HTTP 认证和认证的 A2A agent 卡发现 ([#20510](https://github.com/google-gemini/gemini-cli/pull/20510) by @SandyTao520, [#20622](https://github.com/google-gemini/gemini-cli/pull/20622) by @SandyTao520)。
- **计划模式更新：** 扩展了计划模式，具有内置研究子 agent、反馈注释支持和新 `copy` 子命令 ([#20972](https://github.com/google-gemini/gemini-cli/pull/20972) by @Adib234, [#20988](https://github.com/google-gemini/gemini-cli/pull/20988) by @ruomengz)。
- **CLI UX 和管理控制：** 重新设计了头部使其紧凑并带有 ASCII 图标，反转了上下文窗口显示以显示使用情况，并为聊天历史启用了 30 天默认保留 ([#18713](https://github.com/google-gemini/gemini-cli/pull/18713) by @keithguerin, [#20853](https://github.com/google-gemini/gemini-cli/pull/20853) by @skeshive)。

## 公告：v0.32.0 - 2026-03-03

- **通用 Agent：** 通用 agent 现已启用，以改善任务委派和路由 ([#19665](https://github.com/google-gemini/gemini-cli/pull/19665) by @joshualitt)。
- **工作区中的模型引导：** 添加了直接在工作区中进行模型引导的支持 ([#20343](https://github.com/google-gemini/gemini-cli/pull/20343) by @joshualitt)。
- **计划模式增强：** 用户现在可以在外部编辑器中打开和修改计划，计划工作流程已适应通过多选选项更有效地处理复杂任务 ([#20348](https://github.com/google-gemini/gemini-cli/pull/20348) by @Adib234, [#20465](https://github.com/google-gemini/gemini-cli/pull/20465) by @jerop)。
- **交互式 Shell 自动补全：** 引入了交互式 shell 自动补全以获得更无缝的体验 ([#20082](https://github.com/google-gemini/gemini-cli/pull/20082) by @mrpmohiburrahman)。
- **并行扩展加载：** 扩展现在并行加载以改善启动时间 ([#20229](https://github.com/google-gemini/gemini-cli/pull/20229) by @scidomino)。

## 公告：v0.31.0 - 2026-02-27

- **Gemini 3.1 Pro Preview：** Gemini CLI 现在支持新的 Gemini 3.1 Pro Preview 模型 ([#19676](https://github.com/google-gemini/gemini-cli/pull/19676) by @sehoon38)。
- **实验性浏览器 Agent：** 我们引入了新的实验性浏览器 agent 来与网页交互 ([#19284](https://github.com/google-gemini/gemini-cli/pull/19284) by @gsquared94)。
- **策略引擎更新：** 策略引擎现在支持项目级策略、MCP 服务器通配符和工具注释匹配 ([#18682](https://github.com/google-gemini/gemini-cli/pull/18682) by @Abhijit-2592, [#20024](https://github.com/google-gemini/gemini-cli/pull/20024) by @jerop)。
- **Web Fetch 改进：** 我们实现了实验性的直接 web fetch 功能并添加了速率限制以缓解 DDoS 风险 ([#19557](https://github.com/google-gemini/gemini-cli/pull/19557) by @mbleigh, [#19567](https://github.com/google-gemini/gemini-cli/pull/19567) by @mattKorwel)。

## 公告：v0.30.0 - 2026-02-25

- **SDK 和自定义技能：** 引入了初始 SDK 包，启用动态系统指令、SDK 工具调用的 `SessionContext` 和自定义技能支持 ([#18861](https://github.com/google-gemini/gemini-cli/pull/18861) by @mbleigh)。
- **策略引擎增强：** 添加了新的 `--policy` 标志用于用户定义的策略，引入了严格的 seatbelt 配置文件，并弃用 `--allowed-tools` 改用策略引擎 ([#18500](https://github.com/google-gemini/gemini-cli/pull/18500) by @allenhutchison)。
- **UI 和主题：** 为设置和扩展添加了通用可搜索列表、新的 Solarized 主题、markdown 表格的文本换行和简洁的 UI 切换原型 ([#19064](https://github.com/google-gemini/gemini-cli/pull/19064) by @rmedranollamas)。
- **Vim 和终端交互：** 改进了 Vim 支持使其更完整，并添加了 Ctrl-Z 终端挂起支持 ([#18755](https://github.com/google-gemini/gemini-cli/pull/18755) by @ppgranger, [#18931](https://github.com/google-gemini/gemini-cli/pull/18931) by @scidomino)。

## 公告：v0.29.0 - 2026-02-17

- **计划模式：** 具有 `/plan`、`enter_plan_mode` 工具和专门文档的新综合规划能力 ([#17698](https://github.com/google-gemini/gemini-cli/pull/17698) by @Adib234, [#18324](https://github.com/google-gemini/gemini-cli/pull/18324) by @jerop)。
- **Gemini 3 默认：** 我们移除了预览标志并为所有用户默认启用 Gemini 3 ([#18414](https://github.com/google-gemini/gemini-cli/pull/18414) by @sehoon38)。
- **扩展探索：** 更轻松地探索和管理扩展的新 UI 和设置 ([#18686](https://github.com/google-gemini/gemini-cli/pull/18686) by @sripasg)。
- **管理员控制：** 管理员现在可以将特定 MCP 服务器配置加入白名单 ([#18311](https://github.com/google-gemini/gemini-cli/pull/18311) by @skeshive)。

## 公告：v0.28.0 - 2026-02-10

- **IDE 支持：** Gemini CLI 现在支持 Positron IDE ([#15047](https://github.com/google-gemini/gemini-cli/pull/15047) by @kapsner)。
- **自定义：** 您现在可以在扩展中使用自定义主题，我们实现了基于终端背景的自动主题切换 ([#17327](https://github.com/google-gemini/gemini-cli/pull/17327) by @spencer426, [#17976](https://github.com/google-gemini/gemini-cli/pull/17976) by @Abhijit-2592)。
- **身份验证：** 我们为 OAuth 添加了交互式和非交互式同意，您现在可以在错误报告中包含您的认证方法 ([#17699](https://github.com/google-gemini/gemini-cli/pull/17699) by @ehedlund, [#17569](https://github.com/google-gemini/gemini-cli/pull/17569) by @erikus)。

## 公告：v0.27.0 - 2026-02-03

- **事件驱动架构：** CLI 现在使用新的事件驱动调度器进行工具执行，带来更响应和更高性能的体验 ([#17078](https://github.com/google-gemini/gemini-cli/pull/17078) by @abhipatel12)。
- **增强的用户体验：** 此版本包括排队的工具确认和可展开的大文本粘贴，以获得更流畅的工作流程。
- **新 `/rewind` 命令：** 使用新的 `/rewind` 命令轻松导航您的会话历史 ([#15720](https://github.com/google-gemini/gemini-cli/pull/15720) by @Adib234)。
- **Linux 剪贴板支持：** 您现在可以在使用 Wayland 和 X11 的 Linux 上粘贴图像 ([#17144](https://github.com/google-gemini/gemini-cli/pull/17144) by @devr0306)。

## 公告：v0.26.0 - 2026-01-27

- **Agent 和技能：** 我们引入了新的 `skill-creator` 技能 ([#16394](https://github.com/google-gemini/gemini-cli/pull/16394) by @NTaylorMullen)，默认启用了 agent 技能，并添加了通用 agent 以改善任务路由 ([#16638](https://github.com/google-gemini/gemini-cli/pull/16638) by @joshualitt)。
- **UI/UX 改进：** 您现在可以通过对话历史进行"回退" ([#15717](https://github.com/google-gemini/gemini-cli/pull/15717) by @Adib234)。
- **核心和调度器重构：** 核心调度器已显著重构以提高性能和可靠性 ([#16895](https://github.com/google-gemini/gemini-cli/pull/16895) by @abhipatel12)，并包含了许多性能和稳定性修复。

## 公告：v0.25.0 - 2026-01-20

- **技能和 Agent 改进：** 我们增强了 `activate_skill` 工具，添加了新的 `pr-creator` 技能 ([#16232](https://github.com/google-gemini/gemini-cli/pull/16232) by [@NTaylorMullen](https://github.com/NTaylorMullen))，默认启用技能，改进了 `cli_help` agent ([#16100](https://github.com/google-gemini/gemini-cli/pull/16100) by [@scidomino](https://github.com/scidomino))，并添加了新的 `/agents refresh` 命令 ([#16204](https://github.com/google-gemini/gemini-cli/pull/16204) by [@joshualitt](https://github.com/joshualitt))。
- **UI/UX 优化：** 您会注意到技能的反馈更透明 ([#15954](https://github.com/google-gemini/gemini-cli/pull/15954) by [@NTaylorMullen](https://github.com/NTaylorMullen))，能够使用 Tab 在 shell 和输入之间切换焦点 ([#14332](https://github.com/google-gemini/gemini-cli/pull/14332) by [@jacob314](https://github.com/jacob314))，以及动态终端标签标题 ([#16378](https://github.com/google-gemini/gemini-cli/pull/16378) by [@NTaylorMullen](https://github.com/NTaylorMullen))。
- **核心功能和性能：** 此版本包括对内置 agent 技能的支持 ([#16045](https://github.com/google-gemini/gemini-cli/pull/16045) by [@NTaylorMullen](https://github.com/NTaylorMullen))，精炼的 Gemini 3 系统指令 ([#16139](https://github.com/google-gemini/gemini-cli/pull/16139) by [@NTaylorMullen](https://github.com/NTaylorMullen))，用于提高性能的 ignore 实例缓存 ([#16185](https://github.com/google-gemini/gemini-cli/pull/16185) by [@EricRahm](https://github.com/EricRahm))，以及增强的重试机制 ([#16489](https://github.com/google-gemini/gemini-cli/pull/16489) by [@sehoon38](https://github.com/sehoon38))。
- **错误修复和稳定性：** 我们修复了 CLI、核心和工作流程中的许多错误，解决了子 agent 委派、unicode 字符崩溃和粘性头部回归等问题。

## 公告：v0.24.0 - 2026-01-14

- **Agent 技能：** 我们引入了 Agent Skills 的重大进展。这包括帮助您入门的初始文档和教程，以及对远程 agent 的增强支持，允许在 Gemini CLI 中进行更分布式和强大的自动化。([#15869](https://github.com/google-gemini/gemini-cli/pull/15869) by [@NTaylorMullen](https://github.com/NTaylorMullen))，([#16013](https://github.com/google-gemini/gemini-cli/pull/16013) by [@adamweidman](https://github.com/adamweidman))
- **改进的 UI/UX：** 用户界面进行了多项更新，具有 hook 执行的可视化指示器、更精细的设置显示，以及使用 Tab 键在 shell 和输入区域之间轻松切换焦点的能力。([#15408](https://github.com/google-gemini/gemini-cli/pull/15408) by [@abhipatel12](https://github.com/abhipatel12))，([#14332](https://github.com/google-gemini/gemini-cli/pull/14332) by [@galz10](https://github.com/galz10))
- **增强的安全性：** 安全性是主要关注点，默认文件夹信任现在设为不受信任以提高安全性。策略引擎已改进，允许用户和管理员策略中的特定模式，并实现了 shell 命令的细粒度白名单，提供对工具执行的更精细控制。([#15943](https://github.com/google-gemini/gemini-cli/pull/15943) by [@galz10](https://github.com/galz10))，([#15977](https://github.com/google-gemini/gemini-cli/pull/15977) by [@NTaylorMullen](https://github.com/NTaylorMullen))
- **核心功能：** 此版本包括强制性 MessageBus 注入，标志着向更健壮内部通信系统硬迁移的第三阶段。我们还添加了对 CLI 本身内置技能的支持，并增强了模型路由以有效利用子 agent。([#15776](https://github.com/google-gemini/gemini-cli/pull/15776) by [@abhipatel12](https://github.com/abhipatel12))，([#16300](https://github.com/google-gemini/gemini-cli/pull/16300) by [@NTaylorMullen](https://github.com/NTaylorMullen))
- **终端功能：** 终端交互更流畅，具有 OSC 52 粘贴支持等新功能，以及 Windows 剪贴板粘贴问题的修复和 Windows 终端中粘贴的一般改进。([#15336](https://github.com/google-gemini/gemini-cli/pull/15336) by [@scidomino](https://github.com/scidomino))，([#15932](https://github.com/google-gemini/gemini-cli/pull/15932) by [@scidomino](https://github.com/scidomino))
- **新命令：** 为管理新功能，我们添加了几个新命令：`/agents refresh` 用于更新 agent 配置，`/skills reload` 用于刷新技能定义，以及 `/skills install/uninstall` 用于更轻松地管理您的 Agent Skills。([#16204](https://github.com/google-gemini/gemini-cli/pull/16204) by [@NTaylorMullen](https://github.com/NTaylorMullen))，([#15865](https://github.com/google-gemini/gemini-cli/pull/15865) by [@NTaylorMullen](https://github.com/NTaylorMullen))，([#16377](https://github.com/google-gemini/gemini-cli/pull/16377) by [@NTaylorMullen](https://github.com/NTaylorMullen))

## 公告：v0.23.0 - 2026-01-07

- 🎉 **预览版实验性 Agent Skills 支持：** Gemini CLI 现在在我们的预览版本中支持 [Agent Skills](https://agentskills.io/home)。这是一个早期预览，我们正在寻求反馈！
  - 安装预览版：`npm install -g @google/gemini-cli@preview`
  - 在 `/settings` 中启用
  - 文档：[https://geminicli.com/docs/cli/skills/](https://geminicli.com/docs/cli/skills/)
- **Gemini CLI wrapped：** 运行 `npx gemini-wrapped` 来可视化您的使用统计、热门模型、语言等！
- **Windows 剪贴板图像支持：** Windows 用户现在可以使用 `Alt`+`V` 直接从剪贴板粘贴图像到 CLI。([pr](https://github.com/google-gemini/gemini-cli/pull/13997) by [@sgeraldes](https://github.com/sgeraldes))
- **终端背景色检测：** 自动优化您的终端背景色以选择兼容的主题并提供无障碍警告。([pr](https://github.com/google-gemini/gemini-cli/pull/15132) by [@jacob314](https://github.com/jacob314))
- **会话注销：** 使用新的 `/logout` 命令立即清除凭据并重置您的认证状态，实现无缝账号切换。([pr](https://github.com/google-gemini/gemini-cli/pull/13383) by [@CN-Scars](https://github.com/CN-Scars))