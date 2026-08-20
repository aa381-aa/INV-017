<!--
  云集锦 v4.3 功能规格说明书 - Markdown 版本
  原文件: cloud-collections-prd.html
  生成日期: 2026-07-09
  用途: 供开发时快速查阅，可直接在 TRAE CN 中作为上下文引用
-->

# 云集锦 v4.3 - Edge 浏览器集锦替代插件功能规格说明书

> 版本: v4.3
> 日期: 2026-07-09
> 状态: 修订草案

---

Edge 浏览器集锦替代插件 — 功能规格说明书

版本: v4.3
日期: 2026-07-12
状态: 修订草案

## 第1章：需求背景

### 1.1 Edge 149 移除集锦与 Chrome 151 清除 MV2 兼容代码

微软在 Edge 149 版本中正式移除了内置的"集锦"（Collections）功能，导致大量依赖该功能进行网页收藏、资料整理的用户面临数据迁移和工具替换的困境。与此同时，Google 在 Chrome 151 版本中已彻底清除 Manifest V2（MV2）兼容代码，浏览器扩展生态全面进入 MV3 时代。云集锦 v4.3 基于这一背景进行彻底重构，核心背景如下：

- **原生集锦数据无法导出**：已保存的集锦内容无法便捷地批量导出，用户多年积累的资料面临丢失风险。
- **替代方案缺失**：Edge 内置的收藏夹功能无法替代集锦的富内容采集（图片、文本片段、笔记）和结构化组织能力。
- **MV2 扩展全面淘汰**：Chrome 151 及后续版本不再支持 MV2 扩展，任何新开发或维护的插件必须基于 Manifest V3。
- **跨设备同步断裂**：原有的浏览器内置同步机制不复存在，跨设备协作流程被强行中断。

> 产品定位
> 云集锦 v4.3 是一款面向 Edge/Chrome 桌面端浏览器的扩展插件（Manifest V3），旨在替代 Edge 原生集锦的核心内容管理功能，并在此基础上提供插件自有云同步、多租户隔离、批量操作和数据迁移能力。插件云同步不同于 Edge/Microsoft 账号原生集锦同步；v4.3 不再支持手机端，专注桌面端体验。

### 1.2 产品定位与商业模型

云集锦 v4.3 采用"免费增值"（Freemium）模式。免费用户可完整体验核心集锦替代功能（本地存储、基础收藏、导入导出），满足个人日常使用；付费用户解锁云端同步、无限集锦、智能归类、页面标注保存等高级能力；团队版面向研究组、内容团队提供协作共享空间。所有用户都可在侧边栏底部看到低干扰广告位，广告必须保持不显眼、不遮挡、不打断操作，只作为成本补贴和赞助推荐入口。

产品始终遵循"程序小、运行快、不影响既有状态"三大原则：安装包体积控制在 500KB 以内，侧边栏打开到渲染完成不超过 500ms，不修改浏览器默认行为、不注入非必要内容脚本。

### 1.3 核心设计原则

### 1.4 原生集锦功能对标

云集锦的首要目标是替代 Edge 原生集锦，因此原生集锦已有的核心功能、主要操作路径和侧边栏界面结构必须保持一致。新增能力可以作为增强项出现，但不得改变原生集锦用户已经形成的基础心智。

#### 原生一致性硬性要求

- **侧边栏结构一致**：保持“集锦列表 → 集锦内容”双视图，不在主流程中引入多级复杂导航。
- **顶部导航一致**：列表视图显示“集锦”标题和新建入口；详情视图显示返回按钮、当前集锦名称和集锦级更多菜单。
- **新建/重命名/删除一致**：支持创建集锦、重命名集锦、删除集锦；删除前必须确认。
- **添加当前页面一致**：进入某个集锦后，顶部必须提供“添加当前页面”入口。
- **内容卡片一致**：每个内容以卡片形式展示，包含 favicon/缩略图、标题、URL/来源和可选备注。
- **条目操作一致**：支持打开链接、编辑标题/备注、复制链接、移动到其他集锦、删除。
- **排序一致**：支持拖拽调整集锦顺序和集锦内内容顺序，拖拽后持久化。
- **右键/更多菜单一致**：集锦和内容均需要提供三点菜单或右键菜单，靠近底部时菜单必须自动向上展开，避免删除等操作被遮挡。
- **导入能力不替代原生操作**：Bing Saves、本地数据库、JSON、HTML、收藏夹导入属于迁移增强能力，不得替代原生集锦的基础新增、编辑、删除和排序路径。
- **广告不干扰原生体验**：底部广告位是商业增强项，必须固定在底部，不得挤占标题栏、添加当前页面入口、集锦列表或内容卡片的核心交互区域。

#### 当前实现差距

当前代码已经实现双视图、创建集锦、详情页当前集锦三点菜单、添加当前页面、集锦/条目菜单、导入、拖拽排序和广告位。仍需按原生一致性补齐：

- 网页区域右键保存页面、保存选中文本、保存图片已通过 `content_script.js` 与后台右键菜单实现。
- 文本片段和图片内容卡片的保存与展示已实现基础能力。
- 页面预览已支持 `og:image` / 图片 URL / 当前标签截图兜底，favicon 作为最终兜底。
- 批量能力、团队能力、智能归类等属于增强项，不是原生一致性的前置条件，但不能影响原生基础流程。

### 1.5 目标平台

> 桌面端专属说明
> 云集锦 v4.3 仅支持桌面端浏览器。sidePanel API 为桌面端专属特性，手机端浏览器（包括 Kiwi Browser、Yandex 等）不再在支持范围内。所有触控适配、移动端 UI 兼容代码已在 v4.0 中移除。

> Manifest V3 强制要求
> Chrome 151 已彻底清除 MV2 兼容代码，本插件必须基于 Manifest V3 构建。MV2 版本的背景页（background page）已被 Service Worker 替代，所有网络请求、后台逻辑均需符合 MV3 规范。

## 第2章：功能总览

云集锦 v4.3 共包含 13 个功能模块，覆盖从用户认证到数据导入导出的完整生命周期：

## 第3章：用户认证与多租户架构

### 3.1 用户注册

v4.0 删除微软账户认证（msa:）方式。v4.3 起，注册方式根据用户所在地区自动区分，兼顾国内用户体验和境外用户可达性。

#### 地区判定策略

- **中国大陆**（IP 归属地为中国大陆，或用户浏览器语言为 zh-CN）：默认引导**微信扫码一键注册**，用户名 + 密码注册作为备选入口折叠在下方。
- **境外地区**（IP 归属地为非中国大陆，或浏览器语言为 en/ja 等）：默认展示**用户名 + 密码注册**，微信扫码注册作为可选入口（需微信开放平台支持境外访问）。
- **手动切换**：登录/注册页底部提供"切换登录方式"链接，用户可主动选择另一种方式。

#### 用户名密码注册（所有地区通用）

- 用户名：4-20 位字母/数字/下划线，唯一校验。
- 密码：8-32 位，必须包含字母和数字，使用 bcrypt 哈希存储。
- 校验：前端使用 `vk.pubfn.validator` 进行格式校验，后端二次校验。
- 注册成功后自动登录，返回 `token` 和 `tokenExpired`。

#### 微信扫码注册（中国大陆默认）

- 用户微信扫码确认后，后端自动完成注册并绑定微信 openid，无需手动填写用户名密码。
- 系统自动生成用户名（如 `wx_user_xxxx`），用户可在设置中修改。
- 微信注册用户的 `password` 字段为空，后续可在设置中补设密码，实现"微信 + 密码"双因素登录。

### 3.2 用户登录

调用 `uniID.login` 进行认证，支持"记住我"延长 token 有效期。登录入口的默认展示方式与注册策略一致，按地区区分。

#### 当前实现状态

当前侧边栏已实现登录界面，但暂不调用任何远程 API。用户名密码登录、微信一键登录和注册链接都会写入本地模拟登录状态，用于验证未登录、free、pro、team 三类会员界面和权限展示。登录状态存储在 `chrome.storage.local` 的 `uid`、`userInfo`、`subscription`、`uniIdToken`、`token` 字段中，其中 `uniIdToken` 和 `token` 仅为本地模拟值。

当前登录面板包含：

- 微信一键登录按钮：点击后创建 `loginProvider: "wechat"` 的本地模拟用户。
- 用户名输入框、密码输入框：密码仅用于前端非空校验，不上传、不校验。
- 会员类型选择：可选择 `free`、`pro`、`team`，用于本地模拟不同会员权限。
- 登录按钮：创建本地模拟用户，并把头像按钮切换为已登录状态。
- 注册链接：当前复用本地模拟登录逻辑，不调用注册 API。
- 跳过链接：关闭登录面板，继续以未登录状态使用本地功能。

后续接入 API 时，应将 `loginLocally()` 替换为真实 auth 调用，并保留当前 UI 状态切换逻辑。

#### 中国大陆默认登录页

- **主入口**：大号"微信一键登录"按钮（绿色，带微信图标），位于页面视觉中心。
- **备选入口**："使用用户名密码登录"链接，点击后展开用户名密码输入框。
- **记住我**：仅对用户名密码登录生效，微信登录默认保持长期有效（由 token 过期时间控制）。

#### 境外默认登录页

- **主入口**：用户名 + 密码输入框 + 登录按钮，位于页面视觉中心。
- **备选入口**："使用微信扫码登录"链接（如微信开放平台在对应地区可用），点击后展示二维码。
- **记住我**：复选框，勾选后 token 有效期延长至 7 天。

#### 通用响应

- 成功响应：返回 `token`、`tokenExpired`、`uid`、`userInfo`、`subscription`（订阅状态，含 `tier` 和 `expireAt`）。
- 失败响应：错误码 + 错误信息，前端通过 i18n 映射为当前语言的提示文案。
- Token 存储：插件端使用 `chrome.storage.local` 安全存储。

### 3.2.1 微信扫码登录（中国大陆默认，境外可选）

在中国大陆地区，微信扫码登录是默认的主入口方式，替代传统用户名密码成为首选认证方式。境外地区作为可选入口保留。该功能基于微信开放平台网站应用 OAuth2.0 实现，可自动获取用户头像、昵称等信息。

#### 技术方案

使用微信开放平台网站应用扫码登录（OAuth2.0），整体流程如下：

```mermaid

flowchart TD
 A[用户点击"微信登录"按钮] --> B[插件打开内嵌 iframe 或新标签页]
 B --> C[展示微信二维码]
 C --> D[用户手机扫码确认]
 D --> E[微信回调返回 code]
 E --> F[前端将 code 发送至后端]
 F --> G[后端调用 code2Session 获取 openid/unionid]
 G --> H[调用 getUserInfo 获取头像/昵称]
 H --> I{用户已绑定微信?}
 I -->|是| J[loginUtil.login 直接登录]
 I -->|否| K[自动创建账户并绑定微信]
 K --> J
 J --> L[返回 token/tokenExpired/userInfo]
 L --> M[前端存储并进入主界面]

```
#### 前端实现

- 登录页展示"微信一键登录"按钮（带微信图标），点击后在侧边栏内嵌 iframe 展示微信 OAuth 二维码页面。
- 二维码页面 URL 格式：`https://open.weixin.qq.com/connect/qrconnect?appid=APPID&redirect_uri=REDIRECT_URI&response_type=code&scope=snsapi_login&state=STATE`
- 用户扫码确认后，微信回调到 redirect_uri 并携带 `code` 参数，前端通过 `chrome.runtime.onMessage` 或 URL 监听获取 code。
- 获取 code 后调用后端 `user/pub/loginByWeixin` 接口完成登录。

#### 后端实现（参考 demo 的 loginByWeixin.js）

- 接收前端传入的 `code`，调用 `vk.openapi.weixin.auth.code2Session` 换取 `openid`、`unionid`、`accessToken`。
- 调用 `vk.openapi.weixin.app.auth.getUserInfo` 获取微信头像（headimgurl）和昵称（nickname），自动填充到用户信息中展示。
- 调用 `loginUtil.login` 完成认证流程（已绑定则直接登录，未绑定则自动注册）。
- 登录成功后返回 `token`、`tokenExpired`、`userInfo`（含微信头像和昵称）。

#### 微信手机号获取（隐私授权）

- 微信登录成功后，侧边栏弹出提示："是否允许通过微信授权获取您的手机号？获取后可用于账户安全验证。"
- 用户点击"允许"后，前端调用 `user/pub/getPhoneNumber` 接口，传入微信 `code`（需重新获取一次性 code），后端通过微信隐私授权接口解密手机号并写入 `users` 表的 `phone` 字段。
- 用户点击"跳过"则不获取手机号，头像和昵称仍正常使用。手机号可在后续设置中手动绑定。
- 手机号获取属于敏感操作，**必须经用户明确确认**，不可静默获取。

> 微信登录限制与地区可用性
> **中国大陆**：微信扫码登录需要在微信开放平台注册网站应用并通过审核，审核周期通常 1-7 个工作日。审核通过后获取 APPID 和 APPSECRET 配置到 uniCloud 后端。未完成审核期间，微信登录按钮置灰并提示"即将开放"。
> **境外地区**：微信开放平台网站应用扫码登录在部分境外地区可能存在网络访问限制（微信服务器境外 CDN 覆盖有限）。境外用户默认使用用户名密码登录，微信登录作为可选入口。若检测到微信服务不可用（请求超时），前端自动隐藏微信登录入口，避免用户困惑。

#### 获取的用户信息用途

### 3.3 用户标识

所有数据表通过 `user_id` 字段实现多租户隔离。`uid` 统一格式为 UniCloud 自动生成的唯一字符串（如 `60f8a1b2c3d4e5f6a7b8c9d0`），作为所有数据操作的核心过滤条件。

### 3.4 订阅与权限体系

每个用户拥有订阅等级（tier），后端在每个接口中校验 tier 权限。

#### 订阅等级定义

- **free**：免费版，默认注册后即为 free
- **pro**：个人专业版，按月/年付费订阅
- **team**：团队版，按人头付费，包含 pro 全部功能

#### 各 tier 功能权限对照

#### 存储架构与 API 调用策略

本插件采用"本地优先"的混合存储架构，所有用户（无论 free/pro/team）的操作都先写入本地 `chrome.storage.local`，再根据 tier 决定是否调用后端 API 同步到云端。

- **当前阶段**：登录界面仅写入本地模拟用户和会员类型，不调用 auth API。
- **free 用户**：真实 API 阶段注册/登录时调用 auth API；集锦、条目、笔记等数据操作**仅写入本地**，不调用 collections/items 相关数据 API；广告内容调用 `ad/pub/get` API 获取。
- **pro/team 用户**：所有数据操作先写本地，再异步调用后端 API 同步到云端；同步失败时本地队列暂存，恢复网络后自动重试；广告仍在侧边栏底部以低干扰样式展示，不影响付费功能使用。
- **升级时数据迁移**：free 用户升级至 pro/team 时，触发一次性批量推送，将本地所有数据通过 `sync/pub/push` 接口上传至云端。
- **降级时数据保留**：pro/team 降级为 free 时，云端数据保留为只读（不再同步新变更），本地数据不受影响，用户仍可查看和导出。

#### 广告策略

- 广告来源采用自建轻量广告平台优先，不在扩展中接入第三方广告 SDK，不加载第三方可执行脚本。
- 广告位面向所有用户展示，包括未登录、free、Pro 和 Team；展示方式必须轻量、低对比度、固定在侧边栏底部，不遮挡核心操作。
- 广告位尺寸：360px x 60px，位置固定在侧边栏最底部。
- 广告来源以直客、赞助推荐和人工审核素材为主。后端广告库只返回已审核的图片广告、文字广告或链接广告，前端不内置广告素材。
- **上下文相关广告（v4.3）**：广告内容可与当前集锦主题、脱敏关键词和高频域名关联。匹配逻辑为：前端从当前集锦或全部收藏中提取有限关键词、域名和条目数量后传入 `ad/pub/get` 接口，后端根据广告库标签、域名、人群规则返回最相关广告；无匹配时回退到通用广告。
- 隐私保护：前端不上传完整 URL、完整标题列表、备注全文、标注截图、导出内容或用户收藏全文；`collectionName` 如需上传，应使用截断文本或哈希值，优先使用 `collectionNameHash`。
- 广告不影响主内容区域和操作，仅作为侧边栏底部视觉延伸；不得出现在网页正文、右键菜单、导出文件、打开原来链接、标注层或保存成功流程中。
- 埋点回传：前端通过 `ad/pub/track` 回传展示、点击和停留时长，后端写入广告事件表用于统计；事件中记录 `tier` 用于分层统计。
- 禁止链接替换：不得把用户收藏链接、导出链接、打开原来链接替换为联盟链接；联盟或赞助链接只能出现在明确标注为“广告/赞助”的广告卡片内。

### 3.5 登出与账户切换

- 登出：清除本地 token 和缓存数据，刷新侧边栏面板至未登录状态。
- 账户切换：支持多账户本地缓存（最近 3 个），切换时拉取对应账户的云端数据。
- 数据隔离：切换账户后，本地 `chrome.storage.local` 中的数据按 `uid` 分区存储，防止串号。

```mermaid

flowchart TD
 A[打开侧边栏] --> B{已登录?}
 B -->|否| C[检测地区]
 C --> D{IP/语言判断}
 D -->|中国大陆| E[登录页: 微信扫码为主入口]
 D -->|境外| F[登录页: 用户名密码为主入口]
 E --> G[用户选择登录方式]
 F --> G
 G --> H{方式?}
 H -->|微信| I[扫码获取 code]
 H -->|用户名密码| J[输入 username/password]
 I --> K[调用 user/pub/loginByWeixin]
 J --> L[调用 uniID.login]
 K --> M[返回 token/userInfo]
 L --> M
 M --> N[存储至 chrome.storage.local]
 N --> O[进入集锦主界面]
 B -->|是| O

```
### 3.6 多语言与国际化（v4.3 新增）

云集锦 v4.3 支持多语言界面，根据用户浏览器语言自动适配，同时允许手动切换，覆盖不同国家和地区用户的使用习惯。

#### 支持语言列表

#### 语言检测策略

- **首次安装**：读取 `navigator.language` 和 `navigator.languages`，匹配上述语言列表，命中则使用该语言；未命中则回退到 `en`。
- **中国大陆特例**：当浏览器语言为 `zh-CN` 或 IP 归属地为中国大陆时，强制使用 `zh-CN`，不展示其他语言选项。
- **缓存记忆**：用户手动切换后的语言选择持久化到 `chrome.storage.local`（key: `app_locale`），下次启动优先读取缓存。
- **切换时机**：语言切换即时生效，无需重启插件；已打开的 sidePanel 自动刷新文本。
- **Edge 区域差异**：Edge 浏览器自身主要提供显示语言设置，区域信息可能来自操作系统区域格式或网站自身设置；企业策略还可能限制网站读取系统区域。因此 Bing Saves 导入不能只依赖浏览器地区，也不能固定为中国大陆域名。
- **Bing Saves URL 策略**：根据设置页语言、浏览器语言列表和浏览器 UI 语言生成 Saves 入口，并显式追加 `mkt` 与 `setlang`。推断顺序为：优先精确匹配 `language-region`（如 `en-GB`、`fr-FR`、`de-DE`、`pt-BR`、`ko-KR`）；无法精确匹配时按语言兜底（如 `fr`→`fr-FR`、`de`→`de-DE`、`es`→`es-ES`、`pt`→`pt-BR`）；最后回退 `en-US`。`zh-CN` 使用 `cn.bing.com`，其他市场使用 `www.bing.com`。
- **参数约束**：Bing 入口只使用 `mkt` 与 `setlang`，不同时追加 `cc`，避免与 Microsoft 对 `mkt`/`cc` 互斥关系的定义冲突。

#### 实现方案

- **i18n 字典**：前端维护运行时语言字典，覆盖侧边栏主要界面、登录页、设置页、导入菜单、条目菜单、Toast 常用提示、网页标注工具和升级面板。语言选择为 `auto` 时自动读取浏览器语言列表；用户手动选择后即时刷新侧边栏并通知后台重建右键菜单。
- **文件结构**：

- `_locales/zh_CN/messages.json` — 简体中文
- `_locales/zh_TW/messages.json` — 繁体中文
- `_locales/en/messages.json` — English
- `_locales/ja/messages.json` — 日本語
- **Manifest 配置**：在 manifest.json 中声明 `"default_locale": "zh_CN"`，扩展名称、描述和工具栏标题通过 `_locales/*/messages.json` 本地化；运行时侧边栏、右键菜单和 content script 标注工具使用内置字典本地化。
- **后端错误码国际化**：后端返回的错误码（如 "10001"、"10002"）前端通过字典映射为对应语言的提示文案，不依赖后端返回 msg。
- **动态内容**：集锦名称、条目标题等用户生成内容不做翻译，仅翻译界面固定文案（按钮、标签、提示信息等）。

#### 界面元素国际化范围

> 国际化约束
> v4.3 首版支持 zh-CN、zh-TW、en、ja 四种语言。后续版本可通过增量添加 `_locales/` 下的 JSON 文件扩展，无需修改核心代码。所有新增 UI 文案必须在四个语言文件中同步添加 key，缺失 key 时回退到 `zh-CN` 作为兜底。

## 第4章：核心功能详细描述

### 4.1 侧边栏面板

基于 Chrome `sidePanel` API 实现，作为 Edge 原生集锦面板的替代方案。

- 面板宽度：固定 360px，与 Edge 原生集锦面板宽度一致。
- 打开方式：点击工具栏图标、右键菜单、快捷键（Ctrl+Shift+Y 可配置）。
- 仅桌面端：sidePanel API 在桌面端 Edge 113+、Chrome 114+ 可用，v4.0 不再处理手机端适配。
- 状态保持：关闭再打开后恢复上次浏览的集锦和滚动位置。
- 空白页行为：当浏览器打开空白页/新标签页时，自动显示默认集锦或欢迎页。
- 广告位：侧边栏最底部预留 360px x 60px 广告区域，所有用户均展示低干扰广告，不影响主内容区域滚动和操作。

#### 当前代码实现基线

当前扩展侧边栏由 `sidepanel.html`、`sidepanel.css`、`sidepanel.js` 实现，采用双视图结构：

- 视图 A：集锦列表，包含导入、登录、新建集锦入口。
- 视图 B：集锦内容，包含返回按钮、当前集锦名称、添加当前页面按钮和内容卡片列表。
- 两个视图共享底部广告位 `ad-slot`；广告内容从远程 `ad/pub/get` 获取。
- 本地数据存储在 `chrome.storage.local` 的 `collections`、`items`、`adClientId`、`adEvents`、`adStats` 等字段中。
- 首次启动无集锦时自动创建 `未分类` 集锦。
- 所有本地导入和排序操作先写入 `chrome.storage.local`；当前代码未实现静默读取用户磁盘或 Native Messaging。

### 4.2 集锦管理

- 创建集锦：点击"+"按钮，输入名称（1-50 字符），可选颜色和图标。free 用户仅写入本地 `chrome.storage.local`；pro/team 用户先写本地，再调用 `collections/pub/add` 同步云端。
- 重命名集锦：双击名称或点击编辑图标，失焦/回车保存，Esc 取消。free 用户仅更新本地；pro/team 用户同步调用 `collections/pub/update`。
- 删除集锦：点击删除图标，弹出二次确认对话框，确认后删除集锦及所属全部条目（级联删除）。仅剩最后一个集锦时禁止删除并提示“至少保留一个集锦”；默认集锦本身不再被特殊保护，只要不是最后一个集锦即可删除。free 用户仅清除本地数据；pro/team 用户同步调用 `collections/pub/delete`。
- 集锦列表：按 `sort_order` 自定义排序展示，支持拖动集锦名称改变顺序并持久化。free 用户上限 5 个，达到上限时"创建"按钮置灰并提示"升级到 Pro 解锁无限集锦"。
- 默认集锦：首次注册自动创建"未分类"默认集锦，用于接收无明确目标的内容。默认集锦可被删除，但系统至少保留一个集锦。

### 4.3 内容收藏

支持页面、文本、图片、备注、页面标注五种内容类型的收藏。所有收藏操作均先写入本地 `chrome.storage.local`，pro/team 用户再异步推送至云端。

当前代码已实现视图 B 中“添加当前页面”：读取当前活动标签页的 `title`、`url`、favicon、页面描述和页面预览图，并写入当前集锦。页面无 `og:image` 时，使用当前标签截图作为缩略图兜底。

- **整页收藏**：点击"添加当前页面"按钮，自动提取页面标题、URL、favicon、缩略图（通过 `chrome.tabs.captureVisibleTab` 或页面 meta 图）。free 用户仅本地保存；pro/team 用户本地保存后调用 `items/pub/add` 同步。
- **文本片段收藏**：划选页面文本后右键"保存选中内容到云集锦"，保存选区文本、 surrounding context（前后各 50 字符）、源页面 URL 和标题。free 用户仅本地保存；pro/team 用户同步云端。
- **图片/视频收藏**：右键页面图片"保存图片到云集锦"，或在较大图片/视频上悬浮点击“添加到集锦”，保存媒体 URL、alt/title 文本、源页面信息。默认不下载媒体二进制，`url`/`thumbnail` 保存媒体或 poster 链接，`sourceUrl` 保存原网页，`storageMode=linked`，`fileUrl` 为空；后续 Pro/Team 可提供“永久保存图片副本”，上传对象存储后写入 `fileUrl` 并切换为 `storageMode=uploaded`。free 用户仅本地保存；pro/team 用户同步云端。
- **页面标注收藏（Pro/Team 会员保存功能）**：网页右键选择“标注页面并保存到云集锦”后，未登录、free、pro、team 用户都可以打开覆盖式标注层并使用画笔、高亮、橡皮擦、画笔颜色、画笔粗细、页面内文本框注释、文字颜色、剪辑、撤销、重做、清空、取消。点击“保存到集锦”时先展开集锦选择面板，用户必须选择指定集锦；标注保存不使用默认集锦。选择集锦后才检查会员权限；未登录用户和 free 用户不保存条目，页面内展开升级面板，提示升级到 Pro 或 Team。pro/team 用户保存时先计算所有标注内容的页面边界，再由 content script 滚动页面并调用后台分段截取可见区域，最终拼接成覆盖全部标注内容的图片；如用户使用剪辑工具，则按剪辑区域保存。最终作为 `annotation` 类型条目保存到用户指定集锦。本地阶段 `thumbnail` 可保存生成图片 dataURL 且 `storageMode=local-data-url`；云端长期保存必须上传为图片文件，数据库写入 `fileUrl`/云端缩略图 URL，并切换为 `storageMode=uploaded`，不得长期把 Base64 存入云端数据库。标注条目标题优先使用用户输入的文字注释；无文字注释时使用画笔、高亮、橡皮擦、剪辑等修改摘要，不使用固定“页面标注 - 页面标题”。标注不会写回原网页；卡片点击和“打开链接”打开带标注截图，查看页顶部提供“打开原来链接”；条目保留 `sourceUrl` 用于显示和复制来源页面地址。
- **重复检测**：保存时检查本地是否已存在相同 URL，存在则提示"该页面已存在于 [集锦名]，是否再次保存？"。
- **存储策略总结**：free 用户所有数据操作（收藏、编辑、删除、排序）均不调用 collections/items 相关数据 API，完全依赖本地存储；pro/team 用户在本地操作的基础上实时同步云端。

### 4.4 智能归类（Pro/Team 版）

保存网页时，系统根据预定义的关键词规则自动将内容归类到目标集锦，减少用户手动选择成本。

- 规则配置：用户在设置面板的"智能归类规则"中定义关键词数组和目标集锦 ID。
- 匹配逻辑：保存页面时，提取页面标题 + URL + 描述文本，与 `classify_rules` 表中的 `keywords` 数组进行模糊匹配（不区分大小写）。
- 优先级：`priority` 字段控制规则优先级，数值越大越优先。多条规则命中时，取优先级最高者。
- 未匹配处理：未命中任何规则时，内容进入当前选中集锦或"未分类"默认集锦。
- 规则作用域：规则仅对当前登录用户生效，严格按 `user_id` 隔离。

### 4.5 内容展示

- 当前代码实现卡片式展示，包含 favicon、标题、URL 和最多两行备注/content。
- 缩略图：当前代码优先展示页面 `og:image`、图片 URL、页面标注合成图或当前标签截图；没有可用预览时再展示 favicon。
- 笔记展示：带备注或 content 的条目在卡片底部显示最多两行；通过条目菜单“编辑”可修改标题和备注。
- 链接可点击：点击内容卡片会在新标签页打开源页面（不涉及存储）。
- 空状态：空集锦显示引导插图和"添加当前页面"快捷按钮。

### 4.6 拖拽排序

- 集锦排序：视图 A 中整个集锦项可拖拽。拖拽结束后按 DOM 顺序更新 `collections[].sort_order`，写入 `chrome.storage.local`，刷新后保持顺序。
- 集锦内容排序：视图 B 中整个内容卡片可拖拽。拖拽结束后按 DOM 顺序更新当前集锦下 `items[].sort_order`，写入 `chrome.storage.local`。
- 误触保护：拖动结束后的短时间内屏蔽一次点击，避免拖拽后误进入集锦或误打开链接。
- 当前实现范围：已实现同级排序、内容卡片拖到其他集锦完成跨集锦移动，以及页面/链接/图片/文本拖入目标集锦；拖入时会批量解析多个 URI、HTML 中多个链接和多个图片并逐个保存。

### 4.7 批量操作

- 多选模式：点击复选框或按住 Shift 连续多选条目。
- 批量打开：选中多个条目后点击"全部打开"，每个条目在新标签页打开（限制最多 10 个防止滥用）。不涉及数据存储。
- 批量删除：选中后点击"删除"，二次确认后批量删除。free 用户仅从本地清除；pro/team 用户同步调用 `items/pub/delete`。
- 批量移动：选中后选择目标集锦，批量更新 `collection_id`。free 用户仅本地更新；pro/team 用户同步云端。

### 4.8 导出功能（所有 tier 可用，纯本地操作）

- 当前已实现：单个集锦导出为 JSON、Word 兼容 `.doc`、Excel 兼容 `.xls`、HTML、Markdown、CSV 六种格式；CSV 添加 UTF-8 BOM，可作为 Excel 兼容补充格式。
- JSON 是单集锦无损往返格式，导入时可直接恢复同一字段集合；完整备份 JSON 用于全量恢复。
- Word / Excel / HTML / Markdown / CSV 均按 `sort_order` 输出，并包含备注卡片、普通条目备注、来源链接等核心字段。
- 各导出格式统一保留 `type,title,url,originalUrl,sourceUrl,thumbnail,favicon,fileUrl,storageMode,note,content,createdAt` 语义；图片/视频条目的 `url` 保留媒体资源地址，`originalUrl`/`sourceUrl` 保留原网页地址，`thumbnail` 保留图片预览或视频 poster，`fileUrl/storageMode` 标记是否存在云端文件副本。
- CSV 和 Excel 以结构化列输出上述字段；HTML / Word 输出可读区块并嵌入 `data-cloud-collection-item` 机器可读 JSON，防止回导时靠文本猜字段；Markdown 输出固定键名，回导时按固定键名解析。
- 导入解析要求：自家导出的 JSON、CSV、Excel `.xls`、HTML、Word `.doc`、Markdown 均应能回导；HTML/Word/Excel 优先解析自家元数据或表头字段，解析不到才降级为浏览器书签 HTML。
- 存储策略：导出操作仅读取本地 `chrome.storage.local` 数据，不调用任何后端 API。

### 4.9 数据导入（所有 tier 可用，纯本地操作）

当前代码提供五种导入入口，均通过用户明确触发，不静默读取用户文件系统，不调用后端写入 API：

- **从 Bing Saves 导入**：根据当前设置页语言打开或切换到对应 Bing Saves 入口。中国大陆优先 `cn.bing.com`，繁体中文、日文、英文等使用 `www.bing.com` 并追加 `mkt` 与 `setlang`。用户将页面源码粘贴到导入弹窗后解析。解析策略包含 `TrueCollections` JSON、`collection_title`、`aria-label` 等多种兜底方式。
- **通过本地数据库导入**：用户手动选择 Edge `collectionsSQLite` 数据库文件，可同时选择 `collectionsSQLite-wal`。扩展内置只读 SQLite 解析器，读取 `collections`、`items`、`collections_items_relationship` 三张表，并解码 `source` BLOB 中的 JSON，提取 `url`、`websiteName` 等字段。
- **从 JSON 文件导入**：用户选择 JSON 文件，支持数组格式、`{ collections: [...] }`、`{ data: [...] }` 和单个集锦对象格式。
- **从 HTML 文件导入**：用户选择标准 Netscape Bookmark HTML 文件，解析后按文件夹分组导入为集锦。
- **从收藏夹导入**：通过 `chrome.bookmarks.getTree` 读取浏览器收藏夹树，按收藏夹目录分组导入。

统一合并规则：

- 同名集锦合并，不重复创建。
- 同一集锦下相同 URL 视为相同内容。
- 已存在且字段完整时跳过。
- 已存在但缺少标题、备注、favicon、thumbnail、content 时补齐。
- URL 不同则作为新内容导入。
- 名称为 `垃圾桶` 或 `Trash` 的集锦跳过。

存储策略总结：所有导入操作仅写入本地 `chrome.storage.local`；pro/team 用户导入完成后可选择手动触发同步将数据推送至云端。

> 本地数据库导入限制
> 纯浏览器扩展不能静默扫描 `%LOCALAPPDATA%` 或任意本地目录，因此“通过本地数据库导入”仅保留用户手动选择数据库文件方式。

### 4.10 插件云同步（Pro/Team 版，free 用户不显示同步相关 UI）

> 说明：本节同步能力属于插件自有云同步，不是 Edge 原生集锦通过 Microsoft/Edge 账号提供的跨设备同步。当前桌面扩展不承诺复刻原生手机端可用性。

- 功能可见性：free 用户侧边栏和设置面板中**不显示**任何同步相关按钮或选项（"立即同步"、"同步状态"、"云端数据"等），避免功能干扰。
- 同步机制：基于 uniCloud 云对象方法，采用"全量拉取 + 增量推送"策略。
- 全量拉取：pro/team 用户登录时或手动点击"立即同步"，调用 `sync/pub/pull` 获取用户全部云端数据（collections、items、tags、classify_rules），合并到本地 `chrome.storage.local`。
- 增量推送：pro/team 用户本地增删改后，将变更队列批量推送至云端，调用 `sync/pub/push`。推送失败时加入重试队列，网络恢复后自动重试。
- 冲突解决：以服务端时间戳为准，本地冲突数据自动备份到"冲突恢复"隐藏集锦。
- 离线支持：pro/team 用户无网络时正常操作，网络恢复后自动推送积压变更。

### 4.11 右键菜单

当前代码已实现侧边栏内部的集锦级菜单和条目级菜单，并通过 content script 与 background 右键菜单实现网页区域保存页面、保存选中文本和保存图片。

- 集锦级菜单：重命名、导出集锦、删除集锦。
- 条目级菜单：打开链接、编辑、复制链接、移动到、删除。
- 页面右键："保存页面到云集锦" → 二级菜单显示集锦列表（free 用户显示本地集锦，pro/team 用户显示本地+云端集锦）→ 选择后整页收藏。free 用户仅保存到本地；pro/team 用户本地保存后同步云端。
- 链接右键："将链接保存到云集锦" → 收藏该链接（而非当前页面）。存储策略同上。
- 图片右键："将图片保存到云集锦" → 收藏图片 URL 及上下文信息。存储策略同上。
- 文本选中右键："将选中文本保存到云集锦" → 收藏文本片段。存储策略同上。
- 菜单动态更新：右键菜单中的集锦列表随用户增删集锦实时更新（通过 `chrome.contextMenus.update`），仅读取本地 `chrome.storage.local` 中的集锦数据，不调用 API 刷新菜单。

### 4.12 设置面板

- 当前已实现：侧边栏内设置面板，入口为已登录头像菜单中的“设置”。当前阶段所有设置只写入 `chrome.storage.local`，不调用远程 API。
- 账户信息：支持编辑常用昵称，保存后更新头像首字母和账户菜单显示。
- 会员权限：当前支持在设置页本地切换 `free`、`pro`、`team`，用于模拟不同会员界面状态；真实订阅校验留待 API 阶段。
- 同步设置：开关“自动同步”和同步间隔（5/15/30/60 分钟）已实现偏好保存；当前不触发同步 API。
- 默认保存集锦：设置右键保存、拖拽保存等场景的默认目标集锦，写入 `appSettings.defaultCollectionId`，后台右键保存优先读取该配置。
- 广告 API 地址：支持配置 `ad_api_base_url`；保存后底部广告位使用该地址请求 `/ad/pub/get` 和 `/ad/pub/track`。
- 界面偏好：支持保存语言（简体中文 / 繁体中文 / English / 日本語）和主题（浅色 / 深色 / 跟随系统）偏好；当前语言和深色主题仅保存规划值，暂不即时切换界面。
- 长期备份：所有 tier 包括 free 用户均可在设置页导出完整备份 JSON，备份包含 `collections`、`items`、`appSettings`、用户信息、会员状态、广告配置等本地数据；也可从完整备份 JSON 恢复，恢复前二次确认并覆盖当前本地数据。
- 导入导出：当前侧边栏导入菜单包含 Bing Saves、本地 `collectionsSQLite` 数据库、JSON、CSV、Markdown、HTML/Word/Excel、浏览器收藏夹导入；导出支持单个集锦导出为 JSON、Word 兼容 `.doc`、Excel 兼容 `.xls`、HTML、Markdown、CSV。
- 后续规划：智能归类规则、默认视图模式、面板快捷键、账户切换、数据清理、升级续费、团队管理。
- 广告位配置：所有用户展示当前广告内容，点击可跳转广告链接；广告必须低干扰，不遮挡主内容。

### 4.13 订阅管理

- 在设置面板中展示当前订阅等级（tier）、到期时间 `expireAt`。
- 提供升级入口：点击"升级到 Pro"或"升级到 Team"，跳转支付流程。
- 支付成功后，后端更新 `subscriptions` 表中的 `tier` 和 `expireAt`，并下发新 token，前端自动刷新用户状态。
- 支持取消订阅：用户可在设置面板点击"取消订阅"，当前计费周期结束后降级为 free；已同步到云端的保留为只读，本地数据不受影响。
- 降级策略：free 用户超过免费额度（集锦数上限）时，禁止新增，但可查看和导出已有数据。

### 4.14 团队模式（Team 版）

- **创建团队**：在设置面板点击"创建团队"，输入团队名称（1-50 字符），后端生成 6 位随机邀请码并创建 `teams` 记录，创建者角色为 owner。
- **邀请成员**：owner/admin 点击"邀请成员"，系统展示邀请码和邀请链接；被邀请者在注册/登录后输入邀请码或点击链接加入团队，后端写入 `team_members` 表。
- **角色体系**：

- **owner**：团队创建者，可删除团队、转移 owner 权限、管理成员、共享/取消共享集锦。
- **admin**：管理员，可管理成员（移除/修改角色）、共享/取消共享集锦。
- **member**：普通成员，可查看和编辑团队共享集锦，不可管理团队。
- **共享集锦**：owner/admin 可在任意集锦上点击"共享到团队"，后端写入 `shared_collections` 表；团队成员在"团队空间"中可见并编辑该集锦下的条目。
- **个人与团队分离**：侧边栏顶部提供"我的集锦" / "团队空间"切换标签，数据完全隔离，防止误操作。
- **成员管理**：owner/admin 可在团队设置中移除成员（删除 `team_members` 记录）；owner 可将 owner 权限转移给 admin 或 member，转移后自身降级为 admin。
- **团队删除**：owner 可删除团队，级联删除该团队的 `team_members` 和 `shared_collections` 记录，原共享集锦回归个人所有。

## 第5章：数据模型设计

### 5.1 数据集合定义

#### users（用户表）

```jsonc
{
  "_id": "ObjectId",                  // UniCloud 自动生成
  "username": "String",               // 用户名，唯一索引
  "password": "String",               // bcrypt 哈希密码（微信登录用户可为空）
  "nickname": "String",               // 昵称（微信登录自动填充）
  "avatar": "String",                 // 头像 URL（微信登录自动填充）
  "phone": "String",                  // 手机号（微信隐私授权获取，可选）
  "wx_openid": "String",              // 微信 openid（微信登录用户）
  "wx_unionid": "String",             // 微信 unionid（绑定开放平台后）
  "wx_provider": "String",            // 登录方式："username" | "wx"
  "status": "Number",                 // 0 正常, 1 禁用
  "register_ip": "String",            // 注册 IP
  "last_login_ip": "String",          // 最后登录 IP
  "last_login_time": "Date",          // 最后登录时间
  "token": "String",                  // 当前有效 token
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

#### collections（集锦表）

```jsonc
{
  "_id": "ObjectId",
  "user_id": "String",                // 关联 users._id，多租户隔离核心字段
  "name": "String",                   // 集锦名称
  "color": "String",                  // 颜色标记，如 #2563eb
  "icon": "String",                   // 图标标识
  "sort_order": "Number",             // 排序权重
  "is_default": "Boolean",            // 是否为默认"未分类"集锦
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

#### items（条目表）

```jsonc
{
  "_id": "ObjectId",
  "user_id": "String",                // 多租户隔离
  "collection_id": "String",          // 关联 collections._id
  "type": "String",                   // "page" | "text" | "image" | "video" | "note" | "annotation"
  "title": "String",                  // 标题
  "url": "String",                    // 主链接：page 为网页 URL，image/video 为媒体 URL，annotation 为 annotation://...
  "sourceUrl": "String",              // 原网页链接
  "content": "String",                // 文本片段内容 / 笔记文本 / 原网页补充信息
  "thumbnail": "String",              // 缩略图 URL；本地标注过渡期可为 dataURL
  "fileUrl": "String",                // 上传后的文件 URL；Web 笔记/标注云端保存时使用
  "storageMode": "String",            // "linked" | "local-data-url" | "uploaded"
  "favicon": "String",                // 站点 favicon
  "note": "String",                   // 用户附加笔记
  "sort_order": "Number",             // 集锦内排序
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

#### tags（标签表）

```jsonc
{
  "_id": "ObjectId",
  "user_id": "String",                // 多租户隔离
  "name": "String",                   // 标签名
  "color": "String",                  // 标签颜色
  "createdAt": "Date"
}
```

#### classify_rules（智能归类规则表）v4.0 新增

```jsonc
{
  "_id": "ObjectId",
  "user_id": "String",                // 多租户隔离
  "keywords": ["String"],             // 关键词数组，如 ["react", "vue", "前端"]
  "targetCollectionId": "String",     // 命中后归入的目标集锦 ID
  "priority": "Number",               // 优先级，数值越大越优先，默认 0
  "matchMode": "String",              // "any" | "all"，any 为命中任一关键词即匹配
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

#### subscriptions（订阅表）v4.0 新增

```jsonc
{
  "_id": "ObjectId",
  "user_id": "String",                // 关联 users._id，唯一
  "tier": "String",                   // "free" | "pro" | "team"
  "expireAt": "Date",                 // 过期时间，free 可为空
  "payOrderId": "String",             // 支付订单号（可选）
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

#### teams（团队表）v4.0 新增

```jsonc
{
  "_id": "ObjectId",
  "name": "String",                   // 团队名称，1-50 字符
  "owner_id": "String",               // 创建者 uid
  "inviteCode": "String",             // 6 位随机邀请码
  "memberCount": "Number",            // 当前成员数
  "maxMembers": "Number",             // 默认 10
  "createdAt": "Date"
}
```

#### team_members（团队成员表）v4.0 新增

```jsonc
{
  "_id": "ObjectId",
  "team_id": "String",                // 关联 teams._id
  "user_id": "String",                // 关联 users._id
  "role": "String",                   // "owner" | "admin" | "member"
  "joinedAt": "Date"
}
```

#### shared_collections（共享集锦关联表）v4.0 新增

```jsonc
{
  "_id": "ObjectId",
  "team_id": "String",                // 关联 teams._id
  "collection_id": "String",          // 关联 collections._id
  "sharedBy": "String",               // 分享者 uid
  "permissions": "String",            // "read" | "edit"
  "createdAt": "Date"
}
```

#### ads（广告表）v4.3 新增

```jsonc
{
  "_id": "ObjectId",
  "advertiser_name": "String",        // 广告主名称，前端可不展示
  "source_type": "String",            // "direct" | "sponsored" | "affiliate" | "internal"
  "title": "String",                  // 广告标题
  "text": "String",                   // 文字广告文案
  "type": "String",                   // "image" | "text" | "link"
  "image_url": "String",              // 广告图片地址，图片广告必填
  "link": "String",                   // 点击跳转链接
  "label": "String",                  // 前端展示标签，默认"广告"，赞助内容可显示"赞助"
  "creative_id": "String",            // 当前投放素材 ID，可关联 ad_creatives
  "tags": ["String"],                 // 关键词标签，如 ["前端", "React", "教程"]
  "domains": ["String"],              // 域名匹配规则，如 ["github.com", "notion.so"]
  "locale": "String",                 // 语言市场，如 zh-CN/en/ja
  "isGeneral": "Boolean",             // 是否为通用广告（无上下文匹配时回退）
  "priority": "Number",               // 优先级，数值越大越优先
  "status": "Number",                 // 0 下线, 1 上线
  "review_status": "String",          // "pending" | "approved" | "rejected"
  "daily_cap": "Number",              // 每日展示上限
  "total_cap": "Number",              // 总展示上限
  "start_at": "Date",                 // 开始投放时间
  "expire_at": "Date",                // 广告过期时间
  "impressions": "Number",            // 冗余展示次数，可由 ad_events 聚合回写
  "clicks": "Number",                 // 冗余点击次数，可由 ad_events 聚合回写
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

#### ad_creatives（广告素材表）v4.3 新增

```jsonc
{
  "_id": "ObjectId",
  "ad_id": "String",                  // 关联 ads._id
  "type": "String",                   // "image" | "text" | "link"
  "title": "String",
  "text": "String",
  "image_url": "String",
  "link": "String",
  "label": "String",                  // "广告" | "赞助"
  "review_status": "String",          // "pending" | "approved" | "rejected"
  "status": "Number",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

#### ad_events（广告事件表）v4.3 新增

```jsonc
{
  "_id": "ObjectId",
  "event_id": "String",               // 前端生成事件 ID，用于幂等去重
  "event_type": "String",             // "impression" | "click" | "stay"
  "ad_id": "String",
  "creative_id": "String",
  "placement": "String",              // sidepanel_footer
  "client_id": "String",              // 匿名客户端 ID
  "user_id": "String",                // 登录用户 ID，匿名为 anonymous
  "click_id": "String",               // 点击与停留事件关联 ID
  "stay_ms": "Number",                // 停留毫秒数，仅 stay 有值
  "reason": "String",                 // tab_removed | tab_switched | panel_unload
  "match_type": "String",             // keyword | domain | collection | general
  "tier": "String",                   // guest | free | pro | team
  "profile_json": "Object",           // 脱敏关键词/域名画像快照
  "occurred_at": "Date",
  "created_at": "Date"
}
```

### 5.2 索引设计

### 5.3 多租户隔离原则

- **user_id 必注入**：所有查询、新增、修改、删除操作的 `whereJson` 中必须包含 `{ user_id: uid }`，确保用户只能访问自己的数据。
- **服务端校验**：即使前端被篡改，服务端云对象方法也必须通过 `uniID.checkToken` 获取真实 uid 并强制注入查询条件。
- **级联删除**：删除用户时，通过后端事务级联删除该用户的 collections、items、tags、classify_rules、subscriptions、team_members、shared_collections 全部数据；若用户是 team owner，需先转移或解散团队。
- **索引兜底**：所有涉及 user_id 的查询均建立复合索引，防止全表扫描导致的数据泄露风险。

## 第6章：云对象契约（对齐 vk-unicloud-router）

### 6.1 通用约定

- **调用方式**：前端调用后端云对象方法必须使用 `vk.callFunction` 语义，不使用 REST `POST /xxx` 描述。默认 `name` 为 `router`。
- **路径格式**：文档中的 `collections/pub/add`、`items/pub/add`、`ad/pub/get` 均表示 `vk.callFunction({ url: 'collections/pub/add', data: {} })` 的 `url` 参数；后端采用云对象模式承载这些业务方法。
- **交互参数**：页面上的表单提交请求必须传 `title` 或 `loading` 防止重复点击，二者二选一，不能同时使用；查询类请求可不显示遮罩。
- **错误规则**：VK 框架默认以 `code === 0` 为成功；当返回结果 `code` 不为 `0` 时进入 `fail` 回调。若没有自定义 `fail`，框架会自动弹出错误提示；如写了 `fail`，需要自行提示错误。
- **URL 化访问**：只有配置 router 的 `cloudfunction-config.path` 为 `/http/router` 后，才能使用 URL 化访问。前端通过 `vk.callFunction({ url, isRequest: true, data })` 走 URL 化；普通扩展内调用默认不需要 `isRequest: true`。
- **认证方式**：需要登录的业务方法通过请求 `data.uniIdToken` 校验用户身份，服务端校验通过后再把真实 `uid` 注入所有数据库操作条件；free 用户的数据操作不调用数据云对象方法，仅操作本地 `chrome.storage.local`。
- **数据库操作**：后端数据库操作以项目实际云对象实现为准，可使用 `vk.baseDao` 系列方法，但说明书不得假设前端可直接调用数据库。
- **调用方标注**：每个云对象方法标注"所有用户"（auth/ad/subscription 相关）或"仅 Pro/Team"（collections/items/sync/team 数据相关）。

### 6.2 云对象方法路径详述

**collections/pub/add [仅 Pro/Team]**

##### 描述

创建新集锦。free 用户不调用此接口，仅在本地 `chrome.storage.local` 中创建。

##### 请求参数 (data)

- `name` String 必填 — 集锦名称
- `color` String 可选 — 颜色标记
- `icon` String 可选 — 图标标识
- `uniIdToken` String 必填 — 登录凭证

##### 返回参数 (res)

- `code` Number — 状态码，0 表示成功，非 0 表示失败
- `msg` String — 提示信息
- `data._id` String — 新集锦 ID
- `data.createdAt` Date — 创建时间

##### 代码框架

```javascript
'use strict';
module.exports = {
  /** @url collections/pub/add
   * @description 创建新集锦
   * @param {String} data.name 集锦名称
   * @param {String} data.color 颜色标记
   * @param {String} data.icon 图标标识
   * @param {String} data.uniIdToken 登录凭证
   * @param {Object} res 返回参数
   */
  main: async (event) => {
    let { data, util, filterResponse, originalParam } = event;
    let { vk, db, _ } = util;
    let res = {
      code: 0,
      msg: 'success',
      data: {}
    };
    // 1. 校验 token 获取 uid
    let uniID = await vk.uniId.checkToken(data.uniIdToken);
    if (uniID.code !== 0) return uniID;
    let uid = uniID.uid;
    // 2. 参数校验
    if (vk.pubfn.isNull(data.name)) {
      return {
        code: 10001,
        msg: '集锦名称不能为空'
      };
    }
    // 3. 写入数据，注入 user_id
    let collectionData = {
      user_id: uid,
      name: data.name,
      color: data.color || '#2563eb',
      icon: data.icon || '',
      sort_order: 0,
      is_default: false,
      createdAt: vk.pubfn.timeToStr(Date.now(), 'yyyy-MM-dd hh:mm:ss'),
      updatedAt: vk.pubfn.timeToStr(Date.now(), 'yyyy-MM-dd hh:mm:ss')
    };
    res.data = await vk.baseDao.add({
      dbName: 'collections',
      dataJson: collectionData
    });
    return res;
  }
};
```

**collections/pub/getList**

##### 描述

查询当前用户的集锦列表

##### 请求参数 (data)

- `uniIdToken` String 必填 — 登录凭证
- `pageIndex` Number 可选 — 页码，默认 1
- `pageSize` Number 可选 — 每页条数，默认 50

##### 返回参数 (res)

- `data.rows` Array — 集锦列表
- `data.total` Number — 总条数

```javascript
'use strict';
module.exports = {
  /** @url collections/pub/getList
   * @description 查询集锦列表
   * @param {String} data.uniIdToken 登录凭证
   * @param {Number} data.pageIndex 页码
   * @param {Number} data.pageSize 每页条数
   */
  main: async (event) => {
    let { data, util } = event;
    let { vk } = util;
    let res = {
      code: 0,
      msg: 'success',
      data: {
        rows: [],
        total: 0
      }
    };
    let uniID = await vk.uniId.checkToken(data.uniIdToken);
    if (uniID.code !== 0) return uniID;
    let uid = uniID.uid;
    res.data = await vk.baseDao.select({
      dbName: 'collections',
      whereJson: {
        user_id: uid
      },
      pageIndex: data.pageIndex || 1,
      pageSize: data.pageSize || 50,
      sortArr: [
        {
          name: 'sort_order',
          type: 'asc'
        },
        {
          name: 'createdAt',
          type: 'desc'
        }
      ]
    });
    return res;
  }
};
```

**collections/pub/update**

##### 描述

更新集锦信息

##### 请求参数 (data)

- `_id` String 必填 — 集锦 ID
- `name` String 可选 — 新名称
- `color` String 可选 — 新颜色
- `icon` String 可选 — 新图标
- `uniIdToken` String 必填

```javascript
'use strict';
module.exports = {
  /** @url collections/pub/update
   * @description 更新集锦
   * @param {String} data._id 集锦 ID
   * @param {String} data.name 集锦名称
   * @param {String} data.uniIdToken 登录凭证
   */
  main: async (event) => {
    let { data, util } = event;
    let { vk } = util;
    let res = {
      code: 0,
      msg: 'success',
      data: {}
    };
    let uniID = await vk.uniId.checkToken(data.uniIdToken);
    if (uniID.code !== 0) return uniID;
    let uid = uniID.uid;
    // 先校验所有权
    let info = await vk.baseDao.findById({
      dbName: 'collections',
      id: data._id
    });
    if (!info || info.user_id !== uid) {
      return {
        code: 10002,
        msg: '无权操作'
      };
    }
    let updateData = {};
    if (data.name !== undefined) updateData.name = data.name;
    if (data.color !== undefined) updateData.color = data.color;
    if (data.icon !== undefined) updateData.icon = data.icon;
    updateData.updatedAt = vk.pubfn.timeToStr(Date.now(), 'yyyy-MM-dd hh:mm:ss');
    res.data = await vk.baseDao.updateById({
      dbName: 'collections',
      id: data._id,
      dataJson: updateData
    });
    return res;
  }
};
```

**collections/pub/delete**

##### 描述

删除集锦，级联删除所属全部条目

##### 请求参数 (data)

- `_id` String 必填 — 集锦 ID
- `uniIdToken` String 必填

```javascript
'use strict';
module.exports = {
  /** @url collections/pub/delete
   * @description 删除集锦（级联删除 items）
   * @param {String} data._id 集锦 ID
   * @param {String} data.uniIdToken 登录凭证
   */
  main: async (event) => {
    let { data, util } = event;
    let { vk } = util;
    let res = {
      code: 0,
      msg: 'success',
      data: {}
    };
    let uniID = await vk.uniId.checkToken(data.uniIdToken);
    if (uniID.code !== 0) return uniID;
    let uid = uniID.uid;
    // 校验所有权
    let info = await vk.baseDao.findById({
      dbName: 'collections',
      id: data._id
    });
    if (!info || info.user_id !== uid) {
      return {
        code: 10002,
        msg: '无权操作'
      };
    }
    // 级联删除 items
    await vk.baseDao.del({
      dbName: 'items',
      whereJson: {
        user_id: uid,
        collection_id: data._id
      }
    });
    // 删除集锦
    res.data = await vk.baseDao.deleteById({
      dbName: 'collections',
      id: data._id
    });
    return res;
  }
};
```

**items/pub/add [仅 Pro/Team] v4.1 统一存储**

##### 描述

在指定集锦中创建新条目。**v4.1 统一存储 API**：前端只需调用此一个接口，后端根据 `type` 自动路由到不同的存储逻辑——文本/链接数据直接写入 `items` 表；图片和缩略图通过 `vk.uploadFile` 上传至云存储后，再将文件元数据写入 `items` 表和 `vk-files` 表。

```mermaid

flowchart TD
 A[前端调用 items/pub/add] --> B[校验 token + 集锦归属]
 B --> C{是否需要上传文件?}
 C -->|普通 page/text/note/image/video| D[直接保存链接和元数据 storageMode=linked]
 C -->|annotation 或 permanentCopy| E[上传生成图片/媒体副本到对象存储]
 C -->|本地 dataURL 过渡| F[仅本地保存 storageMode=local-data-url]
 E --> G[写入 vk-files 文件元数据]
 G --> H[items.fileUrl/thumbnail 写入云端 fileURL storageMode=uploaded]
 D --> I[vk.baseDao.add 写入 items 表]
 F --> I
 H --> I
 I --> J[返回 items 记录]

```
##### 请求参数 (data)

- `collection_id` String 必填 — 所属集锦 ID
- `type` String 必填 — "page" | "text" | "image" | "video" | "note" | "annotation"
- `title` String 必填 — 标题
- `url` String 可选 — 主链接；图片/视频为媒体资源地址，标注为 `annotation://...`
- `sourceUrl` String 可选 — 原网页地址
- `content` String 可选 — 内容（text/note 为文本；annotation/image/video 可保存原网页或补充说明）
- `thumbnail` String 可选 — 缩略图 URL；本地标注过渡期可为 dataURL，云端长期保存应替换为文件 URL
- `fileUrl` String 可选 — 上传后的文件 URL
- `storageMode` String 可选 — "linked" | "local-data-url" | "uploaded"
- `permanentCopy` Boolean 可选 — 是否要求后端抓取/上传媒体副本
- `note` String 可选 — 附加笔记
- `uniIdToken` String 必填

##### 返回参数 (res)

- `data._id` String — 条目 ID
- `data.url` String — 主链接
- `data.sourceUrl` String — 原网页地址
- `data.thumbnail` String — 缩略图云端 URL（如进行了上传）
- `data.fileUrl` String — 上传后的文件 URL（如进行了上传）
- `data.storageMode` String — 保存方式

##### 代码框架

```javascript
'use strict';
module.exports = {
  /** @url items/pub/add
   * @description 统一条目创建 API（内部按 type 路由存储）
   * @param {String} data.collection_id 集锦 ID
   * @param {String} data.type 条目类型: page|text|image|video|note|annotation
   * @param {String} data.title 标题
   * @param {String} data.url 主链接
   * @param {String} data.sourceUrl 原网页 URL
   * @param {String} data.content 文本、备注或补充内容
   * @param {String} data.thumbnail 缩略图 URL；本地过渡期可为 dataURL
   * @param {String} data.fileUrl 云端文件 URL
   * @param {String} data.storageMode linked|local-data-url|uploaded
   * @param {Boolean} data.permanentCopy 是否上传媒体副本
   * @param {String} data.note 附加笔记
   * @param {String} data.uniIdToken 登录凭证
   */
  main: async (event) => {
    let { data, util } = event;
    let { vk } = util;
    let res = {
      code: 0,
      msg: 'success',
      data: {}
    };
    // 1. 校验 token 获取 uid
    let uniID = await vk.uniId.checkToken(data.uniIdToken);
    if (uniID.code !== 0) return uniID;
    let uid = uniID.uid;
    // 2. 校验集锦归属
    let coll = await vk.baseDao.findById({
      dbName: 'collections',
      id: data.collection_id
    });
    if (!coll || coll.user_id !== uid) {
      return {
        code: 10002,
        msg: '集锦不存在或无权限'
      };
    }
    // 3. 图片上传辅助函数
    let uploadImage = async (imageData, fileName) => {
      let imageBuffer;
      if (imageData.startsWith('data:') || imageData.startsWith('/9j/')) {
        // Base64 格式
        let base64Data = imageData.replace(/^data:image\/\w+;base64,/, '');
        imageBuffer = Buffer.from(base64Data, 'base64');
      } else {
        // URL 格式，通过 vk.request 抓取
        imageBuffer = await vk.request({
          url: imageData,
          method: 'GET',
          dataType: 'default'
        });
      }
      let random = vk.pubfn.random(6, 'abcdefghijklmnopqrstuvwxyz0123456789');
      let cloudPath = `collections/${uid}/${random}-${fileName}`;
      let uploadFileRes = await vk.uploadFile({
        cloudPath,
        fileContent: imageBuffer
      });
      // 写入 vk-files 表记录文件元数据
      await vk.baseDao.add({
        dbName: 'vk-files',
        dataJson: {
          user_id: uid,
          sort: 0,
          status: 0,
          type: 'image',
          url: uploadFileRes.fileURL,
          display_name: fileName,
          size: imageBuffer.length,
          file_id: uploadFileRes.fileID,
          provider: uploadFileRes.provider
        }
      });
      return uploadFileRes.fileURL;
      // 返回云端 URL
    };
    // 4. 按类型路由存储
    let itemData = {
      user_id: uid,
      collection_id: data.collection_id,
      type: data.type || 'page',
      title: data.title,
      url: data.url || '',
      sourceUrl: data.sourceUrl || '',
      content: data.content || '',
      thumbnail: data.thumbnail || '',
      fileUrl: data.fileUrl || '',
      storageMode: data.storageMode || 'linked',
      favicon: data.favicon || '',
      note: data.note || '',
      sort_order: Date.now(),
      createdAt: vk.pubfn.timeToStr(Date.now(), 'yyyy-MM-dd hh:mm:ss'),
      updatedAt: vk.pubfn.timeToStr(Date.now(), 'yyyy-MM-dd hh:mm:ss')
    };
    // 普通 image/video 默认只保存媒体 URL；不抓取、不上传、不把二进制写入数据库
    if ((data.type === 'image' || data.type === 'video') && !data.permanentCopy) {
      itemData.storageMode = 'linked';
    }
    // annotation 或用户显式要求永久副本时，才上传生成图片/媒体副本
    if (data.type === 'annotation' && data.thumbnail && data.thumbnail.startsWith('data:image/')) {
      itemData.fileUrl = await uploadImage(data.thumbnail, `annotation_${Date.now()}.jpg`);
      itemData.thumbnail = itemData.fileUrl;
      itemData.storageMode = 'uploaded';
    }
    if (data.permanentCopy && data.url) {
      itemData.fileUrl = await uploadImage(data.url, `media_${Date.now()}.jpg`);
      itemData.storageMode = 'uploaded';
    }
    // 5. 写入 items 表
    res.data = await vk.baseDao.add({
      dbName: 'items',
      dataJson: itemData
    });
    return res;
  }
};
```

**items/pub/getList**

##### 描述

查询指定集锦下的条目列表

##### 请求参数 (data)

- `collection_id` String 必填
- `type` String 可选 — 按类型筛选
- `pageIndex` Number 可选
- `pageSize` Number 可选
- `uniIdToken` String 必填

```javascript
'use strict';
module.exports = {
  /** @url items/pub/getList
   * @description 查询条目列表
   * @param {String} data.collection_id 集锦 ID
   * @param {String} data.type 类型筛选
   * @param {String} data.uniIdToken 登录凭证
   */
  main: async (event) => {
    let { data, util } = event;
    let { vk } = util;
    let res = {
      code: 0,
      msg: 'success',
      data: {
        rows: [],
        total: 0
      }
    };
    let uniID = await vk.uniId.checkToken(data.uniIdToken);
    if (uniID.code !== 0) return uniID;
    let uid = uniID.uid;
    let whereJson = {
      user_id: uid,
      collection_id: data.collection_id
    };
    if (data.type) whereJson.type = data.type;
    res.data = await vk.baseDao.select({
      dbName: 'items',
      whereJson: whereJson,
      pageIndex: data.pageIndex || 1,
      pageSize: data.pageSize || 100,
      sortArr: [
        {
          name: 'sort_order',
          type: 'asc'
        }
      ]
    });
    return res;
  }
};
```

**items/pub/update**

##### 描述

更新条目信息

##### 请求参数 (data)

- `_id` String 必填 — 条目 ID
- `title, url, sourceUrl, content, thumbnail, fileUrl, storageMode, favicon, note, collection_id` 可选
- `uniIdToken` String 必填

```javascript
'use strict';
module.exports = {
  /** @url items/pub/update
   * @description 更新条目
   * @param {String} data._id 条目 ID
   * @param {String} data.uniIdToken 登录凭证
   */
  main: async (event) => {
    let { data, util } = event;
    let { vk } = util;
    let res = {
      code: 0,
      msg: 'success',
      data: {}
    };
    let uniID = await vk.uniId.checkToken(data.uniIdToken);
    if (uniID.code !== 0) return uniID;
    let uid = uniID.uid;
    let info = await vk.baseDao.findById({
      dbName: 'items',
      id: data._id
    });
    if (!info || info.user_id !== uid) {
      return {
        code: 10002,
        msg: '无权操作'
      };
    }
    let updateData = {};
    [
      'title',
      'url',
      'sourceUrl',
      'content',
      'thumbnail',
      'fileUrl',
      'storageMode',
      'favicon',
      'note',
      'collection_id'
    ].forEach((k) => {
      if (data[k] !== undefined) updateData[k] = data[k];
    });
    updateData.updatedAt = vk.pubfn.timeToStr(Date.now(), 'yyyy-MM-dd hh:mm:ss');
    res.data = await vk.baseDao.updateById({
      dbName: 'items',
      id: data._id,
      dataJson: updateData
    });
    return res;
  }
};
```

**items/pub/delete**

##### 描述

删除条目

##### 请求参数 (data)

- `_id` String 必填 — 条目 ID
- `uniIdToken` String 必填

```javascript
'use strict';
module.exports = {
  /** @url items/pub/delete
   * @description 删除条目
   * @param {String} data._id 条目 ID
   * @param {String} data.uniIdToken 登录凭证
   */
  main: async (event) => {
    let { data, util } = event;
    let { vk } = util;
    let res = {
      code: 0,
      msg: 'success',
      data: {}
    };
    let uniID = await vk.uniId.checkToken(data.uniIdToken);
    if (uniID.code !== 0) return uniID;
    let uid = uniID.uid;
    let info = await vk.baseDao.findById({
      dbName: 'items',
      id: data._id
    });
    if (!info || info.user_id !== uid) {
      return {
        code: 10002,
        msg: '无权操作'
      };
    }
    res.data = await vk.baseDao.deleteById({
      dbName: 'items',
      id: data._id
    });
    return res;
  }
};
```

**items/pub/reorder**

##### 描述

批量更新条目排序

##### 请求参数 (data)

- `orders` Array 必填 — 排序数组，每项 `{ _id, sort_order }`
- `uniIdToken` String 必填

```javascript
'use strict';
module.exports = {
  /** @url items/pub/reorder
   * @description 批量更新条目排序
   * @param {Array} data.orders 排序数组 [{ _id, sort_order }]
   * @param {String} data.uniIdToken 登录凭证
   */
  main: async (event) => {
    let { data, util } = event;
    let { vk } = util;
    let res = {
      code: 0,
      msg: 'success',
      data: {}
    };
    let uniID = await vk.uniId.checkToken(data.uniIdToken);
    if (uniID.code !== 0) return uniID;
    let uid = uniID.uid;
    let db = vk.db;
    let transaction = await db.startTransaction();
    try {
      for (let item of data.orders) {
        await transaction
          .collection('items')
          .doc(item._id)
          .update({
            sort_order: item.sort_order,
            updatedAt: vk.pubfn.timeToStr(Date.now(), 'yyyy-MM-dd hh:mm:ss')
          });
      }
      await transaction.commit();
    } catch (err) {
      await transaction.rollback();
      return {
        code: 50001,
        msg: '排序更新失败'
      };
    }
    return res;
  }
};
```

**classifyRules/pub/add**

##### 描述

添加智能归类规则

##### 请求参数 (data)

- `keywords` Array<String> 必填 — 关键词数组
- `targetCollectionId` String 必填 — 目标集锦 ID
- `priority` Number 可选 — 优先级，默认 0
- `matchMode` String 可选 — "any" | "all"，默认 "any"
- `uniIdToken` String 必填

```javascript
'use strict';
module.exports = {
  /** @url classifyRules/pub/add
   * @description 添加智能归类规则
   * @param {Array} data.keywords 关键词数组
   * @param {String} data.targetCollectionId 目标集锦 ID
   * @param {Number} data.priority 优先级
   * @param {String} data.uniIdToken 登录凭证
   */
  main: async (event) => {
    let { data, util } = event;
    let { vk } = util;
    let res = {
      code: 0,
      msg: 'success',
      data: {}
    };
    let uniID = await vk.uniId.checkToken(data.uniIdToken);
    if (uniID.code !== 0) return uniID;
    let uid = uniID.uid;
    // 校验目标集锦归属
    let coll = await vk.baseDao.findById({
      dbName: 'collections',
      id: data.targetCollectionId
    });
    if (!coll || coll.user_id !== uid) {
      return {
        code: 10002,
        msg: '目标集锦不存在'
      };
    }
    let ruleData = {
      user_id: uid,
      keywords: data.keywords || [],
      targetCollectionId: data.targetCollectionId,
      priority: data.priority || 0,
      matchMode: data.matchMode || 'any',
      createdAt: vk.pubfn.timeToStr(Date.now(), 'yyyy-MM-dd hh:mm:ss'),
      updatedAt: vk.pubfn.timeToStr(Date.now(), 'yyyy-MM-dd hh:mm:ss')
    };
    res.data = await vk.baseDao.add({
      dbName: 'classify_rules',
      dataJson: ruleData
    });
    return res;
  }
};
```

**classifyRules/pub/getList**

##### 描述

查询当前用户的智能归类规则列表

##### 请求参数 (data)

- `uniIdToken` String 必填

```javascript
'use strict';
module.exports = {
  /** @url classifyRules/pub/getList
   * @description 查询归类规则列表
   * @param {String} data.uniIdToken 登录凭证
   */
  main: async (event) => {
    let { data, util } = event;
    let { vk } = util;
    let res = {
      code: 0,
      msg: 'success',
      data: {
        rows: [],
        total: 0
      }
    };
    let uniID = await vk.uniId.checkToken(data.uniIdToken);
    if (uniID.code !== 0) return uniID;
    let uid = uniID.uid;
    res.data = await vk.baseDao.select({
      dbName: 'classify_rules',
      whereJson: {
        user_id: uid
      },
      sortArr: [
        {
          name: 'priority',
          type: 'desc'
        },
        {
          name: 'createdAt',
          type: 'desc'
        }
      ]
    });
    return res;
  }
};
```

**classifyRules/pub/delete**

##### 描述

删除智能归类规则

##### 请求参数 (data)

- `_id` String 必填 — 规则 ID
- `uniIdToken` String 必填

```javascript
'use strict';
module.exports = {
  /** @url classifyRules/pub/delete
   * @description 删除归类规则
   * @param {String} data._id 规则 ID
   * @param {String} data.uniIdToken 登录凭证
   */
  main: async (event) => {
    let { data, util } = event;
    let { vk } = util;
    let res = {
      code: 0,
      msg: 'success',
      data: {}
    };
    let uniID = await vk.uniId.checkToken(data.uniIdToken);
    if (uniID.code !== 0) return uniID;
    let uid = uniID.uid;
    let info = await vk.baseDao.findById({
      dbName: 'classify_rules',
      id: data._id
    });
    if (!info || info.user_id !== uid) {
      return {
        code: 10002,
        msg: '无权操作'
      };
    }
    res.data = await vk.baseDao.deleteById({
      dbName: 'classify_rules',
      id: data._id
    });
    return res;
  }
};
```

**sync/pub/pull [仅 Pro/Team]**

##### 描述

全量拉取用户所有数据，用于登录后同步或手动触发全量同步

##### 请求参数 (data)

- `lastSyncTime` String 可选 — 上次同步时间，用于增量判断
- `uniIdToken` String 必填

##### 返回参数 (res)

- `data.collections` Array — 集锦列表
- `data.items` Array — 条目列表
- `data.tags` Array — 标签列表
- `data.classify_rules` Array — 归类规则列表
- `data.syncTime` String — 服务端同步时间戳

```javascript
'use strict';
module.exports = {
  /** @url sync/pub/pull
   * @description 全量拉取用户数据
   * @param {String} data.lastSyncTime 上次同步时间
   * @param {String} data.uniIdToken 登录凭证
   */
  main: async (event) => {
    let { data, util } = event;
    let { vk } = util;
    let res = {
      code: 0,
      msg: 'success',
      data: {}
    };
    let uniID = await vk.uniId.checkToken(data.uniIdToken);
    if (uniID.code !== 0) return uniID;
    let uid = uniID.uid;
    let whereJson = {
      user_id: uid
    };
    if (data.lastSyncTime) {
      whereJson.updatedAt = {
        $gte: data.lastSyncTime
      };
    }
    let [collections, items, tags, classify_rules] = await Promise.all([
      vk.baseDao.select({
        dbName: 'collections',
        whereJson: {
          user_id: uid
        },
        pageSize: 500
      }),
      vk.baseDao.select({
        dbName: 'items',
        whereJson: {
          user_id: uid
        },
        pageSize: 2000
      }),
      vk.baseDao.select({
        dbName: 'tags',
        whereJson: {
          user_id: uid
        },
        pageSize: 500
      }),
      vk.baseDao.select({
        dbName: 'classify_rules',
        whereJson: {
          user_id: uid
        },
        pageSize: 500
      })
    ]);
    res.data = {
      collections,
      items,
      tags,
      classify_rules
    };
    res.data.syncTime = vk.pubfn.timeToStr(Date.now(), 'yyyy-MM-dd hh:mm:ss');
    return res;
  }
};
```

**sync/pub/push**

##### 描述

批量推送本地变更到云端（增量同步）

##### 请求参数 (data)

- `changes` Object 必填 — 变更对象

- `changes.collections.add` / `update` / `delete`
- `changes.items.add` / `update` / `delete`
- `changes.classify_rules.add` / `update` / `delete`
- `uniIdToken` String 必填

```javascript
'use strict';
module.exports = {
  /** @url sync/pub/push
   * @description 批量推送变更
   * @param {Object} data.changes 变更对象
   * @param {String} data.uniIdToken 登录凭证
   */
  main: async (event) => {
    let { data, util } = event;
    let { vk } = util;
    let res = {
      code: 0,
      msg: 'success',
      data: {}
    };
    let uniID = await vk.uniId.checkToken(data.uniIdToken);
    if (uniID.code !== 0) return uniID;
    let uid = uniID.uid;
    let changes = data.changes || {};
    let db = vk.db;
    let transaction = await db.startTransaction();
    try {
      // collections 变更
      if (changes.collections) {
        for (let item of changes.collections.add || []) {
          item.user_id = uid;
          await transaction.collection('collections').add(item);
        }
        for (let item of changes.collections.update || []) {
          await transaction.collection('collections').doc(item._id).update(item);
        }
        for (let id of changes.collections.delete || []) {
          await transaction.collection('collections').doc(id).remove();
        }
      }
      // items 变更
      if (changes.items) {
        for (let item of changes.items.add || []) {
          item.user_id = uid;
          await transaction.collection('items').add(item);
        }
        for (let item of changes.items.update || []) {
          await transaction.collection('items').doc(item._id).update(item);
        }
        for (let id of changes.items.delete || []) {
          await transaction.collection('items').doc(id).remove();
        }
      }
      // classify_rules 变更
      if (changes.classify_rules) {
        for (let item of changes.classify_rules.add || []) {
          item.user_id = uid;
          await transaction.collection('classify_rules').add(item);
        }
        for (let item of changes.classify_rules.update || []) {
          await transaction.collection('classify_rules').doc(item._id).update(item);
        }
        for (let id of changes.classify_rules.delete || []) {
          await transaction.collection('classify_rules').doc(id).remove();
        }
      }
      await transaction.commit();
    } catch (err) {
      await transaction.rollback();
      return {
        code: 50002,
        msg: '同步推送失败: ' + err.message
      };
    }
    res.data.syncTime = vk.pubfn.timeToStr(Date.now(), 'yyyy-MM-dd hh:mm:ss');
    return res;
  }
};
```

**import/pub/fromBookmarks**

##### 描述

从 Edge 收藏夹导入数据（服务端接收前端解析后的书签树并创建对应集锦和条目）

##### 请求参数 (data)

- `bookmarks` Array 必填 — 书签树结构，前端通过 `chrome.bookmarks.getTree` 读取并经用户确认后传入
- `mergeSameName` Boolean 可选 — 同名文件夹是否合并，默认 true
- `uniIdToken` String 必填

```javascript
'use strict';
module.exports = {
  /** @url import/pub/fromBookmarks
   * @description 从 Edge 收藏夹导入（需用户确认后前端调用）
   * @param {Array} data.bookmarks 书签树
   * @param {Boolean} data.mergeSameName 同名合并
   * @param {String} data.uniIdToken 登录凭证
   */
  main: async (event) => {
    let { data, util } = event;
    let { vk } = util;
    let res = {
      code: 0,
      msg: 'success',
      data: {
        collectionsAdded: 0,
        itemsAdded: 0
      }
    };
    let uniID = await vk.uniId.checkToken(data.uniIdToken);
    if (uniID.code !== 0) return uniID;
    let uid = uniID.uid;
    let bookmarks = data.bookmarks || [];
    let mergeSameName = data.mergeSameName !== false;
    let db = vk.db;
    let transaction = await db.startTransaction();
    try {
      let collMap = {};
      // name -> _id
      // 先查询现有集锦做合并
      if (mergeSameName) {
        let existing = await transaction
          .collection('collections')
          .where({
            user_id: uid
          })
          .get();
        for (let c of existing.data) {
          collMap[c.name] = c._id;
        }
      }
      // 递归处理书签树
      async function processNode(node, parentCollId) {
        if (node.children) {
          // 这是一个文件夹，创建或复用集锦
          let collId = collMap[node.title];
          if (!collId) {
            let addRes = await transaction.collection('collections').add({
              user_id: uid,
              name: node.title || '未命名集锦',
              color: '#2563eb',
              sort_order: Date.now(),
              createdAt: vk.pubfn.timeToStr(Date.now(), 'yyyy-MM-dd hh:mm:ss'),
              updatedAt: vk.pubfn.timeToStr(Date.now(), 'yyyy-MM-dd hh:mm:ss')
            });
            collId = addRes.id;
            collMap[node.title] = collId;
            res.data.collectionsAdded++;
          }
          for (let child of node.children) {
            await processNode(child, collId);
          }
        } else if (node.url) {
          // 这是一个书签，创建条目
          await transaction.collection('items').add({
            user_id: uid,
            collection_id: parentCollId,
            type: 'page',
            title: node.title || node.url,
            url: node.url,
            sort_order: Date.now(),
            createdAt: vk.pubfn.timeToStr(Date.now(), 'yyyy-MM-dd hh:mm:ss'),
            updatedAt: vk.pubfn.timeToStr(Date.now(), 'yyyy-MM-dd hh:mm:ss')
          });
          res.data.itemsAdded++;
        }
      }
      for (let root of bookmarks) {
        if (root.children) {
          for (let child of root.children) {
            await processNode(child, null);
          }
        }
      }
      await transaction.commit();
    } catch (err) {
      await transaction.rollback();
      return {
        code: 50003,
        msg: '收藏夹导入失败: ' + err.message
      };
    }
    return res;
  }
};
```

**import/pub/fromUrlList**

##### 描述

链接列表批量导入，兼容微信收藏迁移

##### 请求参数 (data)

- `urlList` Array 必填 — 每条 `{ url, title?, collectionName? }`
- `defaultCollectionName` String 可选 — 默认集锦名，当未指定 collectionName 时使用
- `groupByBlank` Boolean 可选 — 是否按空行分组创建多个集锦
- `uniIdToken` String 必填

```javascript
'use strict';
module.exports = {
  /** @url import/pub/fromUrlList
   * @description 链接列表批量导入
   * @param {Array} data.urlList URL 列表
   * @param {String} data.defaultCollectionName 默认集锦名
   * @param {Boolean} data.groupByBlank 按空行分组
   * @param {String} data.uniIdToken 登录凭证
   */
  main: async (event) => {
    let { data, util } = event;
    let { vk } = util;
    let res = {
      code: 0,
      msg: 'success',
      data: {
        itemsAdded: 0
      }
    };
    let uniID = await vk.uniId.checkToken(data.uniIdToken);
    if (uniID.code !== 0) return uniID;
    let uid = uniID.uid;
    let urlList = data.urlList || [];
    let defaultName = data.defaultCollectionName || '导入的链接';
    // 创建默认集锦
    let collRes = await vk.baseDao.add({
      dbName: 'collections',
      dataJson: {
        user_id: uid,
        name: defaultName,
        color: '#2563eb',
        sort_order: Date.now(),
        createdAt: vk.pubfn.timeToStr(Date.now(), 'yyyy-MM-dd hh:mm:ss'),
        updatedAt: vk.pubfn.timeToStr(Date.now(), 'yyyy-MM-dd hh:mm:ss')
      }
    });
    let collId = collRes.id;
    let items = urlList.map((item, idx) => ({
      user_id: uid,
      collection_id: collId,
      type: 'page',
      title: item.title || item.url,
      url: item.url,
      sort_order: idx,
      createdAt: vk.pubfn.timeToStr(Date.now(), 'yyyy-MM-dd hh:mm:ss'),
      updatedAt: vk.pubfn.timeToStr(Date.now(), 'yyyy-MM-dd hh:mm:ss')
    }));
    if (items.length > 0) {
      await vk.baseDao.adds({
        dbName: 'items',
        dataJson: items
      });
      res.data.itemsAdded = items.length;
    }
    return res;
  }
};
```

**subscription/pub/getInfo [所有用户]**

##### 描述

获取当前用户订阅信息

##### 请求参数 (data)

- `uniIdToken` String 必填

##### 返回参数 (res)

- `data.tier` String — 订阅等级 free/pro/team
- `data.expireAt` String — 过期时间 ISO 8601
- `data.payOrderId` String — 支付订单号（可选）

**subscription/pub/upgrade [所有用户]**

##### 描述

升级订阅（调用 uniCloud 支付或外部支付回调后更新 tier）

##### 请求参数 (data)

- `tier` String 必填 — 目标等级 pro/team
- `period` String 可选 — "month" | "year"
- `payResult` Object 可选 — 支付回调结果
- `uniIdToken` String 必填

**team/pub/create**

##### 描述

创建团队

##### 请求参数 (data)

- `name` String 必填 — 团队名称 1-50 字符
- `uniIdToken` String 必填

**team/pub/getInfo**

##### 描述

获取当前用户所属团队信息

##### 请求参数 (data)

- `uniIdToken` String 必填

**team/pub/invite**

##### 描述

生成/刷新邀请码

##### 请求参数 (data)

- `teamId` String 必填
- `uniIdToken` String 必填

**team/pub/join**

##### 描述

通过邀请码加入团队

##### 请求参数 (data)

- `inviteCode` String 必填 — 6 位邀请码
- `uniIdToken` String 必填

**team/pub/getMembers**

##### 描述

获取团队成员列表

##### 请求参数 (data)

- `teamId` String 必填
- `uniIdToken` String 必填

**team/pub/updateMember**

##### 描述

更新成员角色或移除成员

##### 请求参数 (data)

- `teamId` String 必填
- `userId` String 必填 — 目标成员 uid
- `role` String 可选 — 新角色 owner/admin/member，不传则移除
- `uniIdToken` String 必填

**team/pub/transferOwner**

##### 描述

转移团队 owner 权限

##### 请求参数 (data)

- `teamId` String 必填
- `newOwnerId` String 必填 — 新 owner uid
- `uniIdToken` String 必填

**sharedCollections/pub/share**

##### 描述

将集锦共享到团队

##### 请求参数 (data)

- `teamId` String 必填
- `collectionId` String 必填
- `permissions` String 可选 — "read" | "edit"，默认 "edit"
- `uniIdToken` String 必填

**sharedCollections/pub/unshare**

##### 描述

取消共享集锦

##### 请求参数 (data)

- `sharedCollectionId` String 必填 — shared_collections._id
- `uniIdToken` String 必填

**sharedCollections/pub/getList**

##### 描述

获取团队共享集锦列表

##### 请求参数 (data)

- `teamId` String 必填
- `uniIdToken` String 必填

**user/pub/loginByWeixin [所有用户] v4.1 新增**

##### 描述

微信扫码登录。前端将微信回调返回的 `code` 传入，后端完成 OAuth2.0 认证、自动注册/登录、获取微信用户信息。参考 demo 中的 `loginByWeixin.js`。

##### 请求参数 (data)

- `code` String 必填 — 微信 OAuth 回调返回的授权码
- `type` String 可选 — "login" 强制登录 / "register" 强制注册，不传则自动判断
- `uniIdToken` String 可选 — 已有 token 时传入（用于绑定微信到已有账户）

##### 返回参数 (res)

- `token` String — 登录凭证
- `tokenExpired` Number — token 过期时间戳
- `userInfo` Object — 含 nickname、avatar、wx_openid、wx_unionid

```javascript
'use strict';
module.exports = {
  /** @url user/pub/loginByWeixin
   * @description 微信扫码登录
   * @param {String} data.code 微信 OAuth 授权码
   * @param {String} data.type login|register
   */
  main: async (event) => {
    let { data = {}, util, originalParam } = event;
    let { uniID, config, pubFun, vk, db, _ } = util;
    let res = {
      code: 0,
      msg: ''
    };
    if (!data.code)
      return {
        code: 10001,
        msg: 'code不能为空'
      };
    const provider = 'wx';
    if (data.platform) originalParam.context.PLATFORM = data.platform;
    // code 换取 openid / unionid / accessToken
    let code2SessionRes = await vk.openapi.weixin.auth.code2Session({
      context: originalParam.context,
      code: data.code,
      needKey: true,
      ...customConfig
      // appid/appsecret 从配置读取
    });
    if (code2SessionRes.code !== 0) return code2SessionRes;
    let { appid, openid, unionid, sessionKey, accessToken, refreshToken } = code2SessionRes;
    // 获取微信头像和昵称
    let getUserInfoRes = await vk.openapi.weixin.app.auth.getUserInfo({
      access_token: accessToken,
      openid: openid
    });
    let customData = {
      nickname: getUserInfoRes.nickname,
      avatar: getUserInfoRes.headimgurl
    };
    // 登录/自动注册
    const loginUtil = vk.require('service/user/util/loginUtil');
    res = await loginUtil.login(
      {
        clientInfo: originalParam.context,
        type: data.type,
        provider,
        appid,
        openid,
        unionid,
        customData,
        addLog: false
      },
      util
    );
    return res;
  }
};
```

**user/pub/getPhoneNumber [所有用户] v4.1 新增**

##### 描述

微信隐私授权获取手机号。用户在前端确认授权后，前端获取一次性 `code` 传入，后端解密手机号并写入用户表。

##### 请求参数 (data)

- `code` String 必填 — 微信 getPhoneNumber 返回的一次性 code
- `uniIdToken` String 必填 — 当前用户 token

##### 返回参数 (res)

- `data.phoneNumber` String — 脱敏手机号（如 138****5678）

```javascript
'use strict';
module.exports = {
  /** @url user/pub/getPhoneNumber
   * @description 微信隐私授权获取手机号
   * @param {String} data.code 微信一次性 code
   * @param {String} data.uniIdToken 登录凭证
   */
  main: async (event) => {
    let { data, util, originalParam } = event;
    let { vk, db, _ } = util;
    let res = {
      code: 0,
      msg: '',
      data: {}
    };

    let uniID = await vk.uniId.checkToken(data.uniIdToken);
    if (uniID.code !== 0) return uniID;

    let uid = uniID.uid;

    // 调用微信 getPhoneNumber 接口解密手机号
    let phoneRes = await vk.openapi.weixin.app.auth.getPhoneNumber({
      code: data.code
    });
    if (phoneRes.code !== 0) return phoneRes;

    let purePhoneNumber = phoneRes.purePhoneNumber;
    let phoneNumber = phoneRes.phoneNumber;

    // 写入 users 表
    await vk.baseDao.updateById({
      dbName: 'users',
      id: uid,
      dataJson: {
        phone: purePhoneNumber
      }
    });

    // 返回脱敏手机号
    res.data.phoneNumber = phoneNumber.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2');
    return res;
  }
};
```

**ad/pub/get [所有用户] v4.3 上下文广告**

##### 描述

获取当前广告配置。前端不内置广告素材，只传入脱敏后的关键词、域名、条目数量、视图类型和匿名/登录用户标识；后端根据自建广告库匹配最相关的图片、文字或链接广告，无匹配时返回通用广告，无广告时返回 `data: null`。所有用户均可请求该接口，但前端必须把广告渲染为低干扰样式。

##### 请求参数 (data)

- `uniIdToken` String 可选 — 登录凭证，匿名用户可为空
- `clientId` String 必填 — 前端生成并持久化的匿名客户端 ID
- `userId` String 可选 — 登录用户 ID，匿名时为 `anonymous`
- `placement` String 必填 — 广告位标识，底部广告位固定为 `sidepanel_footer`
- `keywords` Array<String> 可选 — 当前集锦名称 + 条目标题/备注中提取的关键词
- `domains` Array<String> 可选 — 收藏链接中出现频率最高的域名
- `view` String 可选 — `list` 或 `collection`
- `tier` String 必填 — `guest`、`free`、`pro` 或 `team`
- `collectionNameHash` String 可选 — 当前集锦名称哈希；默认不上传完整集锦名称
- `itemCount` Number 可选 — 当前画像覆盖的条目数量
- `profile` Object 可选 — 脱敏广告匹配画像，包含 `keywords`、`domains`、`collectionNameHash`、`itemCount`、`view`

##### 返回参数 (res)

- `data.adId` String — 广告 ID
- `data.creativeId` String — 广告素材 ID
- `data.type` String — `image`、`text` 或 `link`
- `data.title` String — 广告标题
- `data.imageUrl` String — 广告图片地址，图片广告必填
- `data.link` String — 点击跳转链接
- `data.text` String — 文字文案，文字或链接广告必填
- `data.label` String — 前端展示标签，默认 `广告`，赞助内容可为 `赞助`
- `data.sourceType` String — `direct`、`sponsored`、`affiliate` 或 `internal`
- `data.expireAt` String — 配置过期时间
- `data.matchType` String — `keyword`、`domain`、`collection` 或 `general`

```javascript
'use strict';
module.exports = {
  /** @url ad/pub/get
   * @description 获取上下文相关广告
   * @param {Array} data.keywords 关键词数组
   * @param {Array} data.domains 域名数组
   * @param {String} data.collectionNameHash 集锦名称哈希
   * @param {String} data.view 当前视图
   * @param {String} data.tier guest|free|pro|team
   * @param {String} data.clientId 匿名客户端 ID
   * @param {String} data.userId 用户 ID
   * @param {String} data.uniIdToken 登录凭证，可为空
   */
  main: async (event) => {
    let { data, util } = event;
    let { vk, db, _ } = util;
    let res = {
      code: 0,
      msg: 'success',
      data: {}
    };
    // 无需强制校验 token（广告接口可匿名访问）；tier 仅用于广告分层统计和匹配
    let uid = null;
    if (data.uniIdToken) {
      let uniID = await vk.uniId.checkToken(data.uniIdToken);
      if (uniID.code === 0) uid = uniID.uid;
    }
    // 1. 尝试上下文匹配
    let adData = null;
    if (data.keywords && data.keywords.length > 0) {
      let matchRes = await vk.baseDao.select({
        dbName: 'ads',
        whereJson: {
          status: 1,
          review_status: 'approved',
          tags: db.command.in(data.keywords)
        },
        sortArr: [
          {
            name: 'priority',
            type: 'desc'
          }
        ],
        pageSize: 1
      });
      if (matchRes.rows && matchRes.rows.length > 0) {
        adData = matchRes.rows[0];
        adData.matchType = 'context';
      }
    }
    // 2. 回退到通用广告
    if (!adData) {
      let generalRes = await vk.baseDao.select({
        dbName: 'ads',
        whereJson: {
          status: 1,
          review_status: 'approved',
          isGeneral: true
        },
        sortArr: [
          {
            name: 'priority',
            type: 'desc'
          }
        ],
        pageSize: 1
      });
      if (generalRes.rows && generalRes.rows.length > 0) {
        adData = generalRes.rows[0];
        adData.matchType = 'general';
      }
    }
    // 3. 无广告时返回空
    if (!adData) {
      return {
        code: 0,
        msg: '暂无广告',
        data: null
      };
    }
    res.data = {
      adId: adData._id,
      creativeId: adData.creative_id || '',
      type: adData.type || (adData.image_url ? 'image' : 'text'),
      title: adData.title || '',
      imageUrl: adData.image_url,
      link: adData.link,
      text: adData.text,
      label: adData.label || '广告',
      sourceType: adData.source_type || 'direct',
      expireAt: adData.expire_at,
      matchType: adData.matchType
    };
    return res;
  }
};
```

**ad/pub/track [所有用户] v4.3 广告埋点回传**

##### 描述

广告展示、点击和停留时长统一回传到服务端，由后端写入广告事件表。前端本地只保留失败重试队列，不作为最终统计来源。所有用户均可产生广告事件，事件中记录 `tier` 便于分层统计。

##### 请求参数 (data)

- `uniIdToken` String 可选 — 登录凭证
- `clientId` String 必填 — 匿名客户端 ID
- `userId` String 可选 — 登录用户 ID，匿名时为 `anonymous`
- `tier` String 必填 — `guest`、`free`、`pro` 或 `team`
- `events` Array<Object> 必填 — 待入库事件

事件字段：

- `eventId` String 必填 — 前端生成的事件 ID，用于幂等去重
- `type` String 必填 — `impression`、`click` 或 `stay`
- `adId` String 必填 — 广告 ID
- `creativeId` String 可选 — 广告素材 ID
- `placement` String 必填 — 广告位标识
- `clientId` String 必填 — 匿名客户端 ID
- `userId` String 可选 — 登录用户 ID
- `clickId` String 可选 — 点击事件与停留事件的关联 ID
- `stayMs` Number 可选 — 停留毫秒数，仅 `stay` 事件需要
- `reason` String 可选 — 停留结束原因，如 `tab_removed`、`tab_switched`
- `matchType` String 可选 — 广告匹配来源
- `profile` Object 可选 — 触发事件时的脱敏画像快照，不包含完整 URL、备注全文、标注截图或导出内容
- `occurredAt` String 必填 — 事件发生时间

##### 返回参数 (res)

- `data.accepted` Number — 成功接收的事件数量

```javascript
'use strict';
module.exports = {
  /** @url ad/pub/track
   * @description 回传广告展示、点击、停留时长埋点
   * @param {Array} data.events 广告事件数组
   */
  main: async (event) => {
    let { data, util } = event;
    let { vk } = util;
    let events = Array.isArray(data.events) ? data.events : [];
    let rows = events.map((item) => ({
      event_id: item.eventId,
      event_type: item.type,
      ad_id: item.adId,
      creative_id: item.creativeId || '',
      placement: item.placement,
      client_id: item.clientId || data.clientId,
      user_id: item.userId || data.userId || 'anonymous',
      tier: item.tier || data.tier || 'free',
      click_id: item.clickId || '',
      stay_ms: item.stayMs || 0,
      reason: item.reason || '',
      match_type: item.matchType || '',
      profile_json: item.profile || {},
      occurred_at: item.occurredAt,
      created_at: Date.now()
    }));
    if (rows.length > 0) {
      await vk.baseDao.add({
        dbName: 'ad_events',
        dataJson: rows
      });
    }
    return {
      code: 0,
      msg: 'success',
      data: {
        accepted: rows.length
      }
    };
  }
};
```
## 第7章：非功能需求

### 7.1 性能需求

- 侧边栏打开时间：从点击图标到面板完全渲染，冷启动不超过 800ms，热启动不超过 300ms。
- 数据加载：集锦列表查询在 100 条以内时，接口响应时间不超过 200ms；条目列表在 500 条以内时，接口响应时间不超过 300ms。
- 拖拽响应：拖拽排序的 DOM 反馈延迟不超过 16ms（60fps），松开鼠标后保存操作异步执行，不阻塞 UI。
- 批量操作：批量打开/删除/移动 50 条以内时，操作完成时间不超过 1s。
- 安装包体积：不超过 500KB（不含外部资源）。
- Service Worker 启动时间：不超过 100ms。
- 内存占用：插件常驻内存（Service Worker + sidePanel）不超过 20MB。
- 内容脚本注入：不注入内容脚本到非必要页面，仅 sidePanel 和后台逻辑运行。

### 7.2 安全需求

- 密码安全：用户密码使用 bcrypt 哈希（cost factor >= 10），禁止明文存储或传输。
- Token 安全：uniID token 有效期默认 2 小时，"记住我"模式下最长 7 天。token 泄露后可调用 uniID.logout 强制失效。
- 数据隔离：服务端所有查询必须注入 `user_id`，禁止无 whereJson 的全表查询。
- XSS 防护：条目标题、内容、笔记在展示时进行 HTML escape，防止存储型 XSS。
- CSP 策略：插件 manifest 中配置严格的 content_security_policy，禁止内联脚本执行。
- 收藏夹导入隐私：从 Edge 收藏夹导入功能必须经用户手动确认，不可静默读取。
- 广告安全：广告内容必须经过后端审核，禁止跳转恶意链接。
- 数据隐私：用户数据（含收藏夹导入）不上传第三方；广告接口仅上传关键词、域名画像和广告事件，不上传完整收藏内容。

### 7.3 兼容性需求

- **目标浏览器优先级**：Microsoft Edge 桌面端为主目标用户；Google Chrome 桌面端为辅助目标用户；Brave、Opera、Vivaldi、Firefox、移动端浏览器不在当前支持范围内。
- **仅桌面端**：支持 Windows / macOS / Linux 上的 Edge 113+ 和 Chrome 114+。Edge 侧边栏 API 官方支持 Windows、Linux、macOS 桌面端，不支持移动端。
- **Manifest V3 强制**：本插件仅支持 Manifest V3，不兼容 MV2。Edge 官方采用 Chromium MV3 体系，MV3 使用 Service Worker 替代 MV2 background page；任何 MV2 依赖均不可使用。
- **sidePanel API**：主路径依赖 `chrome.sidePanel` 与 `manifest.side_panel.default_path`。后台启动时检测 `chrome.sidePanel.open` 和 `chrome.sidePanel.setPanelBehavior`；可用时打开侧边栏，不可用时打开扩展页面作为兜底，并写入 `browserCompatibility`。
- **API 支持矩阵**：当前使用的 `action`、`bookmarks`、`contextMenus`、`i18n`、`runtime`、`scripting`、`sidePanel`、`storage`、`tabs` 均属于 Edge 官方支持的扩展 API；其中 `sidePanel` 仅 MV3 桌面端可用。
- **Edge 已知差异**：Edge 官方说明侧边栏在切换标签页时存在已知问题：用户切回之前打开过侧边栏的标签页时，侧边栏不一定自动重新显示。当前插件通过工具栏按钮和 Edge 扩展中心“在侧边栏打开”作为重新打开路径。
- **受保护页面限制**：Edge/Chrome 均不允许在 `edge://`、`chrome://`、扩展商店、部分 PDF/受保护页面注入 content script，因此右键保存的页面元数据、网页标注和自动脚本注入在这些页面不可用。
- **ES2020**：前端代码编译目标为 ES2020，不使用浏览器不支持的语法特性。

> 兼容性声明
> 云集锦 v4.3 明确不再支持任何手机端浏览器（包括 Kiwi Browser、Yandex Browser、Edge Android 等）。所有针对触控交互、视口适配、移动端 UI 的兼容代码已在 v4.0 中完全移除。如需移动端访问，请通过桌面端浏览器同步后查看。

### 7.4 可靠性需求

- 离线可用：无网络时，所有本地操作（增删改查、排序、批量操作）正常进行，数据写入 `chrome.storage.local`。网络恢复后自动推送积压变更。
- 数据持久化：本地数据使用 `chrome.storage.local`，容量上限以浏览器限制为准（通常 5-10MB），超出时提示用户清理或导出。
- 异常恢复：同步冲突、接口超时等异常情况下，保留本地数据副本，不覆盖用户数据。
- 自动备份：每次导出 JSON 时，本地自动保留最近 3 份历史备份。

## 第8章：安装与部署

### 8.1 桌面端安装

- 安装包格式：Chrome 扩展标准 ZIP 包，内含 `manifest.json`（MV3）。
- 安装方式：

1. 下载扩展 ZIP 包并解压。
2. 打开 Edge/Chrome 的扩展管理页（`chrome://extensions` 或 `edge://extensions`）。
3. 开启"开发者模式"。
4. 点击"加载已解压的扩展程序"，选择解压后的文件夹。
- 权限声明：当前 `manifest.json` 申请 `sidePanel`、`storage`、`tabs`、`contextMenus`、`scripting`、`bookmarks` 权限，并配置 `<all_urls>` 主机权限；`bookmarks` 仅用于收藏夹导入，`scripting` 用于 Bing Saves 页面提取辅助逻辑。
- 广告权限：广告展示不需要额外浏览器权限，通过后端接口获取图片 URL 并在 sidePanel 内渲染即可。
- 版本检查：安装时检测浏览器版本；Edge 低于 113 或 Chrome 低于 114 时提示“请升级浏览器以使用 sidePanel API”。

### 8.2 uniCloud 后端部署

后端基于 uniCloud 云开发平台，采用 **云对象模式** 部署。业务入口统一放在 `router` 云对象下，`collections/items/ad/sync/import` 等业务能力作为 `router/service` 下的路由方法组织，不再创建多个独立云函数。

```text
cloudfunctions/
├── common/
│ └── vk-unicloud/ // vk-framework 公共模块
└── router/
  ├── index.obj.js              // 云对象入口
  ├── package.json
  └── service/
    ├── collections/
    │ └── pub/
    │   ├── add.js
    │   ├── getList.js
    │   ├── update.js
    │   └── delete.js
    ├── items/
    │ └── pub/
    │   ├── add.js
    │   ├── getList.js
    │   ├── update.js
    │   ├── delete.js
    │   └── reorder.js
    ├── classifyRules/
    │ └── pub/
    │   ├── add.js
    │   ├── getList.js
    │   └── delete.js
    ├── sync/
    │ └── pub/
    │   ├── pull.js
    │   └── push.js
    ├── ad/
    │ └── pub/
    │   ├── get.js
    │   └── track.js
    └── import/
      └── pub/
        ├── fromBookmarks.js
        └── fromUrlList.js
```

- `router/index.obj.js` 是唯一业务云对象入口；文档中的 `collections/pub/add`、`ad/pub/get` 等路径均映射到 `router/service/` 下对应方法文件。
- 每个业务方法文件遵循 `module.exports = { main: async (event) => { ... } }` 格式，由 `router` 云对象路由分发执行。
- 公共逻辑（token 校验、uid 注入）可封装在 `router/middleware/` 或公共模块中，通过 vk-framework 的中间件机制复用。
- 数据库初始化：首次部署时，在 uniCloud web 控制台创建 `users`、`collections`、`items`、`tags`、`classify_rules`、`subscriptions`、`teams`、`team_members`、`shared_collections`、`ads`、`ad_creatives`、`ad_events` 等集合，并按第 5.2 节建立索引。
- 前端配置：插件代码中的后端调用必须封装为 `vk.callFunction({ url, data })` 语义；如需从扩展外部按 HTTP 访问，需先配置 `router` 云对象 URL 化地址，并在调用时使用 `isRequest: true`。

> 部署完成检查清单
> - manifest.json 中 `manifest_version` 为 3
> - `router` 云对象已上传并测试通过
> - 数据库集合和索引已创建
> - 插件 ZIP 包在 Edge/Chrome 113+ 桌面端可正常加载
> - sidePanel 可正常打开并渲染
> - 注册/登录/同步链路已跑通

## 附录 A：原生集锦操作规格对照表

本附录基于微软 Edge 浏览器原生集锦（Collections）功能的实际操作方式整理，作为本插件 UI 设计与交互实现的直接参考。所有原生已有能力均标记为“必须一致”；云同步、广告、批量操作、导入迁移等为本插件增强能力，不得改变原生核心流程。

### A.1 界面布局对照

| 原生集锦 | 云集锦规格 | 一致性要求 | 当前状态 |
|---|---|---|---|
| 右侧侧边栏 | 使用 `sidePanel`，固定 360px 宽 | 必须一致 | 已实现 |
| 集锦列表视图 | 视图 A：集锦列表 | 必须一致 | 已实现 |
| 集锦内容视图 | 视图 B：集锦内容 | 必须一致 | 已实现 |
| 点击集锦进入详情 | 点击集锦项进入视图 B | 必须一致 | 已实现 |
| 详情页返回列表 | 左上角返回按钮 | 必须一致 | 已实现 |
| 详情页当前集锦更多菜单 | 右上角集锦级三点菜单 | 必须一致 | 已实现 |
| 底部无广告 | 底部固定广告位 | 插件增强，不能干扰原生区域 | 已实现 |

### A.2 集锦管理操作

| 原生操作 | 云集锦规格 | 一致性要求 | 当前状态 |
|---|---|---|---|
| 新建集锦 | 点击顶部 `+` 创建集锦 | 必须一致 | 已实现 |
| 重命名集锦 | 集锦三点菜单或右键菜单重命名 | 必须一致 | 已实现 |
| 删除集锦 | 集锦菜单删除并二次确认 | 必须一致 | 已实现 |
| 至少保留可用容器 | 仅剩最后一个集锦时禁止删除 | 合理增强 | 已实现 |
| 默认/未分类集锦 | 首次启动创建 `未分类` | 必须一致 | 已实现 |
| 默认集锦不可删 | 不强制，只有最后一个不可删 | 本插件变更 | 已实现 |
| 集锦排序 | 拖拽集锦项排序 | 必须一致 | 已实现 |

### A.3 内容收藏操作

| 原生操作 | 云集锦规格 | 一致性要求 | 当前状态 |
|---|---|---|---|
| 添加当前页面 | 详情页顶部“添加当前页面” | 必须一致 | 已实现 |
| 添加选中文字 | 页面右键保存选中内容 | 必须一致 | 已实现 |
| 添加图片 | 图片右键保存图片，较大图片悬浮添加 | 必须一致 | 已实现 |
| 添加视频 | 较大视频悬浮添加 | 原生一致性补齐 | 已实现 |
| 拖拽页面/图片/文本到集锦 | 支持拖拽添加内容，支持一次拖入多个链接/图片 | 必须一致 | 已实现 |
| 添加备注/笔记 | 支持独立备注卡片，条目也可编辑备注 | 必须一致 | 已实现 |
| 自动提取标题和 URL | 当前标签页读取 `title`、`url` | 必须一致 | 已实现 |
| 页面缩略图 | 展示网页预览、图片预览或 favicon | 必须一致 | 已实现 |

#### 方式一：添加当前页面

入口必须位于集锦内容视图标题栏下方第一行，文案为“添加当前页面”。点击后保存当前活动标签页标题、URL、favicon，并插入当前集锦。若当前页面为 `chrome://`、`edge://` 等浏览器内部页面，应忽略。

#### 方式二：右键添加选中内容

网页选中文本或图片后，右键菜单提供“添加到云集锦”入口。当前实现会保存到设置中的默认集锦或最近使用集锦；页面标注保存场景要求用户显式选择目标集锦。

#### 方式三：拖拽添加

支持将页面、链接、图片或选中文本拖入目标集锦；拖入 HTML 或 URI 列表时会批量解析多个链接和多个图片并逐个保存。

### A.4 内容展示与编辑

| 原生展示/操作 | 云集锦规格 | 一致性要求 | 当前状态 |
|---|---|---|---|
| 卡片式条目 | favicon/缩略图 + 标题 + URL + 备注 | 必须一致 | 已实现基础卡片 |
| 点击卡片打开原链接 | 新标签页打开 URL | 必须一致 | 已实现 |
| 编辑标题/备注 | 条目菜单“编辑” | 必须一致 | 已实现 |
| 移动到其他集锦 | 条目菜单“移动到” | 必须一致 | 已实现 |
| 删除条目 | 条目菜单“删除” | 必须一致 | 已实现 |
| 复制链接 | 条目菜单“复制链接” | 合理增强 | 已实现 |

### A.5 拖拽排序操作

| 原生操作 | 云集锦规格 | 一致性要求 | 当前状态 |
|---|---|---|---|
| 集锦内卡片排序 | 拖拽内容卡片并保存 `sort_order` | 必须一致 | 已实现 |
| 集锦列表排序 | 拖拽集锦项并保存 `sort_order` | 必须一致 | 已实现 |
| 拖拽后不误打开 | 拖拽结束后短暂屏蔽点击 | 必须一致 | 已实现 |
| 跨集锦拖拽移动 | 拖拽条目到其他集锦 | 原生一致性增强 | 已实现 |

### A.6 导出功能对照

| 原生/迁移需求 | 云集锦规格 | 一致性要求 | 当前状态 |
|---|---|---|---|
| 导出到 Word | 提供 Word 兼容 `.doc` | 必须一致 | 已实现 |
| 导出到 Excel | 提供 Excel 兼容 `.xls`，另有 CSV 补充 | 必须一致 | 已实现 |
| 导出到 OneNote | 暂无 OneNote 原生写入能力 | 原生差异 | 待补齐 |
| 增强导出格式 | 提供 JSON / HTML / Markdown / CSV | 插件增强 | 已实现 |
| 数据迁移 | JSON/CSV/Markdown/HTML/Word/Excel/收藏夹/Bing Saves/本地数据库导入 | 插件增强 | 已实现 |
| 本地数据库导入 | 用户手动选择 `collectionsSQLite` | 插件增强 | 已实现 |

### A.7 右键菜单对照

| 菜单位置 | 原生/期望菜单项 | 云集锦规格 | 当前状态 |
|---|---|---|---|
| 集锦项三点/右键 | 重命名、导出、删除 | 集锦级菜单 | 已实现 |
| 详情页右上角三点 | 重命名、导出、删除当前集锦 | 当前集锦菜单 | 已实现 |
| 内容卡片三点/右键 | 打开、编辑、移动、删除 | 条目级菜单，另含复制链接 | 已实现 |
| 网页右键 | 添加页面/选中内容/图片到集锦 | content script 菜单 | 已实现 |
| 菜单底部溢出 | 靠下时向上展开 | 必须一致 | 已实现 |

### A.8 快捷键对照

| 快捷键 | 预期行为 | 当前状态 |
|---|---|---|
| Escape | 关闭弹窗或菜单 | 已实现弹窗输入场景 |
| Enter | 确认弹窗输入 | 已实现 |
| Delete | 删除选中内容 | 待补齐 |
| Ctrl+A | 全选当前集锦内容 | 待补齐 |

### A.9 批量操作

原生集锦不强调批量操作，本插件可作为增强能力新增，但不得影响单条内容的原生操作路径。

| 能力 | 定位 | 当前状态 |
|---|---|---|
| 批量打开 | 插件增强 | 待补齐 |
| 批量删除 | 插件增强 | 待补齐 |
| 批量移动 | 插件增强 | 待补齐 |

### A.10 数据导入

| 导入来源 | 定位 | 当前状态 |
|---|---|---|
| Bing Saves | 原生迁移增强 | 已实现 |
| Edge `collectionsSQLite` | 原生迁移增强 | 已实现，需用户手动选择数据库 |
| JSON 文件 | 备份恢复增强 | 已实现 |
| HTML 书签文件 | 迁移增强 | 已实现 |
| 浏览器收藏夹 | 迁移增强 | 已实现 |

### A.11 状态标识总结

| 状态 | 含义 |
|---|---|
| 必须一致 | Edge 原生集锦已有能力，必须在云集锦中保持相同主路径 |
| 插件增强 | 云集锦新增能力，可存在但不得改变原生主路径 |
| 已实现 | 当前代码已具备 |
| 待补齐 | 文档要求必须实现，但当前代码尚未完成 |
