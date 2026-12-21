# 整理日志

## 2026-12-14 · 首次只读盘点

项目根目录为空，无可见或隐藏项目文件、目录及版本历史。无需分类，待确认清单为空。未移动、重命名、修改或删除原始资料。用户已同意只读复用已有工具链、依赖、浏览器与任务技能，下载与生成物留在项目内。

Memorix 初始未识别空目录。已在项目内新建本地 Git 仓库、工作缓存目录和本日志。建议先锁定 Lean 与 Mathlib，再验证真实执行。

## 2026-12-14 · 环境验证

项目内新增规格、决策、架构、依赖锁、Lean 检查程序、服务及验证脚本。官方教材两个版本的归档与解包副本在 .local/upstream，固定使用匹配 Mathlib v4.30.0 的 dd6d752f。已只读复用本机 .lake/packages，无安装或改动本机 Lean。项目语言确认为英文，默认展示 3.4。

Memorix 在建仓后已绑定。已排查顶层命令清空记录、动态加载权限和冷启动内存问题。待确认项为空。保留所有探针和工作缓存，未执行删除操作。下一轮接入课程和可视化。

## 2026-12-14 · 教材、编辑器和真实验证

新增英文课程、编辑器、证明树、动画、翻译、命题探索及对应的浏览器截图与测试。教材从项目内固定版本副本提取，保留原文，并补齐独立运行需要的上下文。182 个代码块中 181 段可检查，1 段为目标输出。先前 83 段错误已逐类排查。修复了别名解析、复合函数参数、目标截断、部分占位符、数据示例状态、队列取消和生命周期。后端 11 项测试和 3 项协议测试已验证。

没有待确认文件，没有删除操作。所有试验记录和截图仍在项目内。建议继续验证浏览器完整交互和资源边界，整理运行说明。

## 2026-12-14 · 本机交付验证

本轮只读盘点确认，根目录的 Markdown 文档用于记录目标、架构、设计、任务和进度，`lean` 与 `server` 提供检查服务，`src` 与 `public` 提供课程界面和教材，`scripts` 与 `tests` 用于构建和验证。`node_modules`、`dist`、`.impeccable` 和 `.local` 分别保留依赖、构建产物、设计记录和本机工作资料。

在 [验收副本](.local/delivery-2026-12-14/README.md) 运行完整回归。29 项 Node 测试、182 个教材代码块、13 节练习及刷新恢复、浏览器交互均完成验证。真实 Lean worker 验证了 256 次请求、3 分钟空闲和 15 分钟寿命回收。启动验收副本的本机服务并用真实证明确认可用。详见 [交付证据](.local/delivery-2026-12-14/docs/delivery.md)。

无待确认文件。除本日志追加记录，原工作树保持原样，无删除、提交或推送。Memorix 需要更新项目外的状态，自动审批拒绝了该操作，交接记录已留在项目内。建议从 3.4 节开始试用，Linux 和全新依赖安装另行验证。

## 2026-12-14 · 教学与关卡更新

在 [教学更新副本](.local/learning-2026-12-14/README.md) 中加入趋近条件的英语拆解和容差图、`have` 魔法棒、逐步播放、编辑器拖动、77 个关卡和完整 Hint。四处教材答案需补前置证明或适配语法，已逐题用 Lean 复核。完整回归、桌面和移动端截图及 4186 本机 HTTP 检查均完成。原项目源文件和 4173 验收副本保持原样，无删除、提交或推送。无待确认文件。Memorix 本轮不可用，详见 [教学更新与交接](.local/learning-2026-12-14/docs/teaching-update.md)。建议从 3.6 体验趋近、`have ha` 和最后一关，再确定 AI 提示的下一轮范围。

## 2026-12-14 · 逐步动画、错误说明与关卡计分

只读盘点后以 4186 对应的教学版为基线，在[修订副本](.local/replay-2026-12-14/README.md)中开发。根目录原始代码、既有文档和先前教学副本保留，根目录只追加本日志。证明树从一个初始目标开始生长。动画采用连续帧，`use 3` 根据 Lean 提供的见证和变量身份执行代入。常见报错补充英文解释、定位、改法以及原文。Score 按首次完成和可见关卡用时累计。

**已验证（非核心未验证 0 项）** · 最终完整回归退出码 0，含 31 项 Node 测试、隔离检查、182 段教材、77 关题目与答案及 Chrome 桌面和移动端场景。独立审查指出的分支结果、并发计分和切换标签页计时问题已修复并补测。旧浏览器断言需要推进到相应步骤再检查终态，保留了对最终状态的检查。真实 HTTP 和录屏均来自 [4187 本机预览](http://127.0.0.1:4187/)。详见[核验与交接记录](.local/replay-2026-12-14/docs/replay-update.md)。

未删除、提交或推送文件。无待确认文件。Memorix 本轮不可用，交接材料留在项目内。4186 和 4187 的浏览器存储各自独立。建议先试用 3.2 的见证代入和 3.4 的证明树，再按实际学习节奏调整播放速度和时间奖励。

## 2026-12-15 · Finder 启动入口

最新验收副本使用 4187。拟新增根目录双击入口，验收从服务关闭时启动、默认浏览器打开原有 4187 课程页。非核心项 0。创建状态目录、根目录脚本和补丁写入均因系统报 ENOSPC 失败。已临时启动现有的本机课程服务。待确认文件无。磁盘空间恢复后完成入口及双击验收。

临时服务返回的首页与脚本和 4187 验收副本一致，Lean 4.30.0 将示例证明判定为 proved。

## 2026-12-15 · 恢复项目与 Finder 双击验收

只读盘点确认根目录的 `AGENTS.md`、`CLAUDE.md` 是协作入口，`VISION.md`、`SPEC.md`、`ARCHITECTURE.md`、`DECISIONS.md`、`DESIGN.md`、`PRODUCT.md`、`TASKS.md`、`PROGRESS.md`、`README.md`、`docs/` 与本日志保留目标、设计和进度。`lean/`、`lean-toolchain`、`lakefile.toml`、`lake-manifest.json` 与 `server/` 支撑本机证明检查。`src/`、`public/`、`scripts/`、`tests/`、`tsconfig.json`、`package.json` 和 `package-lock.json` 用于课程、构建和验证。`dist/` 与 `node_modules/` 是构建产物和依赖。隐藏目录 `.local/` 中的 [replay 教学副本](.local/replay-2026-12-14/README.md) 为 4187 对应版本，根目录的旧任务清单未包含后续教学迭代。

原有磁盘写入问题已解除。根目录新增 [Start Lean for All.command](Start%20Lean%20for%20All.command)，在 Finder 中双击即可启动并打开 [本机课程](http://127.0.0.1:4187/)。关闭启动终端后服务仍在后台运行。继续使用相同的浏览器配置和地址可以沿用该配置的本机记录。

**已验证（非核心 0 项未验证）** · 本次从无监听状态双击启动，重复双击复用同一个进程，模拟其他服务占用端口时不会打开其页面。核对了首页、脚本、样式、真实 Lean 的三种判定和浏览器证明树。详见[验收项](.local/finder-launch-2026-12-15/TASKS.md)与[本轮进度和证据](.local/finder-launch-2026-12-15/PROGRESS.md#2026-12-15--finder-launcher)。

本轮使用项目内交接恢复上下文，Memorix 接口不可用。仅追加本日志并新增启动文件、状态副本和验证资料。未删除文件，未修改原课程源码，未提交或推送。待确认文件无。下次接手请先看本条记录及 4187 的教学副本。该副本在 Git 忽略的 `.local/` 中，单独复制启动脚本或只拉取当前 Git 提交无法复现本机版本。

## 2026-12-15 · 续接 Practice 副本

只读盘点确认根目录协作及产品资料为 `AGENTS.md`、`CLAUDE.md`、`VISION.md`、`SPEC.md`、`ARCHITECTURE.md`、`DECISIONS.md`、`DESIGN.md`、`PRODUCT.md`、`PROGRESS.md`、`TASKS.md`、`README.md`、`docs/` 与本日志。前端及构建测试使用 `src/`、`public/`、`scripts/`、`tests/`、`dist/`、`node_modules/`、`tsconfig.json`、`package.json`、`package-lock.json`。本地检查器使用 `lean/`、`server/`、`lean-toolchain`、`lakefile.toml`、`lake-manifest.json`。两个启动文件分别指向 4187 的 replay 副本和 4188 的 [Practice 副本](.local/levels-2026-12-15/README.md)。已有未提交变更保留。待确认文件无。

引用会话在窄屏工具栏回归后中断。沿用 [M、L、S 验收项](.local/levels-2026-12-15/SPEC.md)和既有切片，保留 77 关计分和首次按个人记录讲解。继续在 Practice 副本复核真实启动、计时和手机切题后题干的可见性。4187 的原进程、资料和浏览器记录保留。

## 2026-12-15 · Practice 回归与交接

从 [Practice 副本](.local/levels-2026-12-15/README.md)及已有运行记录恢复上下文。沿用 M、L、S 和 77 关计分的原验收项。重新构建副本，补齐 [验收与交接](.local/levels-2026-12-15/docs/practice.md)，同步副本的 PROGRESS 和 TASKS。

**已验证（非核心未验证 0 项）** · 完整 `npm run verify` 退出码 0。35 项 Node 测试、182 段教材、114 道证明和 50 个语法示例均通过。单个 Chrome 配置走完全课，刷新后恢复 77 条奖励。360 像素下切题后题干可见。Lean 回执乱序时按最后一次必需的提交计分一次。4188 当前提供的页面、脚本和样式与 Practice 构建一致，4187 仍提供原教学副本，两端均通过真实 Lean 检查。

初次回归因外层沙箱禁止嵌套进程沙箱而中断。经批准复跑后，Lean 的隔离检查仍启用并通过。本轮未重做 Finder 冷启动和端口占用检查，两个现有服务均未中断。Linux 和全新依赖安装不在本机验收范围。Memorix 接口不可用，交接留在项目内。

未修改应用源码、删除文件、提交或推送。没有待确认文件。建议从 2.1 的 **04 Reorder products** 体验同关两题、按个人历史出现的语法预览和一次关卡奖励。

## 2026-12-17 · 单文件分享咨询
只读盘点根目录。AGENTS、CLAUDE、ARCHITECTURE、DECISIONS、DESIGN、PRODUCT、PROGRESS、README、SPEC、TASKS、VISION 和 cleaning-log 为文档及记录。两个 Start 启动器对应教学版和 Practice。dist、public、src 为构建产物、资源与前端，server、lean 为本地服务和证明检查，docs、scripts、tests 为资料、脚本和测试。lake-manifest.json、lakefile.toml、lean-toolchain、node_modules、package-lock.json、package.json、tsconfig.json 为工具链、依赖及配置。
已验证两版入口均引用独立脚本与样式，脚本依赖 /api/check。单发 HTML 无法运行。未在另一台电脑实测，未更改应用、删除或发送文件。无待确认项。建议按只读演示或完整判题选择分享方式。

## 2026-12-17 · 在线分享方案咨询
已核对 Practice 的部署说明、服务监听地址和主机校验。现有服务仅限本机，无多用户隔离，Linux 环境未验证。建议只读展示使用独立静态副本，实时判题先在私有环境验证隔离和并发。未改应用、未上传、未开通服务或删除文件。无待确认文件。后续实施前需确定是否要求在线判题及试用范围。

## 2026-12-17 · 班级内测范围
用户选择 B，首期供 10～50 人班级使用，未来可能公开。尚未决定公开发布。已核对 Practice 当前串行判题，在处理和等待的请求合计上限为 8。班级人数与同时提交量需区分，尚无班级负载实测。建议先了解上课方式、主要访问地区和教师进度需求，再做私有环境验证和选型。本轮仅记录范围，未改应用、未删除、未部署、无费用。无待确认文件。

## 2026-12-17 · 用户反馈只读盘点
根目录可见内容已盘点。Markdown 文档记录项目目标、范围、架构、决定、设计、任务、进度和操作日志；`src/`、`public/`、`server/`、`lean/`、`scripts/` 与 `tests/` 分别包含界面、课程资源、服务、Lean 桥接、构建和检查代码；`package.json`、锁文件、Lake 配置及 TypeScript 配置属于工具配置；`dist/` 和 `node_modules/` 是生成文件和依赖；`.local/` 保存多个验收/运行副本及本地资料；`.impeccable/` 保存界面评审图。根目录 Git 工作树已有未提交内容，本轮保持原样。
待确认文件无。Memorix 工具不可用。全局交付工作流在项目外，依照项目路径限制未读取。下一步仅在新建的 Practice 工作副本中实施用户指定的界面与动画改进，运行构建并做对应页面验证。

## 2026-12-17 · 九张截图的教学说明与动画

**已验证（非核心未验证 0 项）** · 在 Practice 副本 `.local/feedback-2026-12-17` 更新 Explorer 类型与搜索提示、rw 规则匹配和局部假设、ring 炸弹与左右化简、le_trans 定理与前提分解、intro 新增条件与待证目标、存在命题断行和 ⊥ 解释。第九张图明确是 ⊥。未按读取截图前的猜测增加绝对值或整除说明。术语与站点原语言保持一致。课程、计分、Lean 桥接、服务、启动器和既有测试保持原样。新增两项专项测试，项目内保留验证截图。

初次构建时，我在带共享依赖链接的副本中误用了 pnpm build，19 个原依赖包移至 .ignored，5 个命令入口受影响。经用户授权，已把原包和命令入口恢复，误装内容保存在新副本的 `.local/pnpm-backup`。新副本使用独立依赖。核对 32 个包的版本、6 个命令链接并逐文件比对，只有根目录依赖中多一个 .DS_Store。后续用 npm run build。首次小屏检查发现语法卡文字和主动画底部显示不全，已调整相关布局并复测。

已验证 · 本机 Chrome、Lean 4.30.0、只读 Mathlib 与交付规则均按授权使用。专项浏览器测试包含正常播放和减少动态效果，课程专项覆盖 13 个示例及 114 道练习答案。最终 npm run verify 退出码 0，包含 35 项 Node 测试、182 段教材、77 关、114 道证明和 50 个语法预览。127.0.0.1:4191 上页面、脚本和样式匹配副本构建，实际 Lean 请求通过，320 和 360 像素视口复测通过。多条规则同时改变两边时标明首次匹配，超出支持范围的表达式保留 Lean 真实状态。

待确认文件无。未删除文件，未提交、推送或公开部署。根目录已有未提交变更按原样保留。Memorix 不可用，已在工作副本的 TASKS、PROGRESS、DECISIONS 和本日志记录交接。下一步建议刷新本机 4191 预览，在 1.2、2.2–2.4 和 3.1–3.3 对照截图验收。原启动器仍指向原有版本。

## 2026-12-17 · 更新 Practice 启动器（标准档，验收与切片）

只读盘点根目录，文件清单及用途与本日「单文件分享咨询」一致。两个可执行入口分别为教学版与 Practice 版。当前 4187、4188 已有监听，4191 空闲。引用会话和副本进度均指向 .local/feedback-2026-12-17。直接预览曾通过 Lean 检查，命令结束后 Chrome 报连接被拒。用户明确要求更新启动 command，选择最新版所属的 Practice 入口。先备份其内容和执行权限，在副本上改动，交付至原入口。无待确认文件。

1. 核心 · 副本使用 4191 与已验收的 12 月 17 日构建。检查可执行权限、zsh 语法及资源校验，模拟不同页面占用端口，必须拒绝打开并保留占用者。
2. 核心 · 用户从 Finder 打开根目录 Practice.command，启动本机服务并自动显示课程。验证启动命令退出后仍能连接，首页、脚本和样式逐字节匹配目标副本，Lean 能判定正确、错误和未完成的示例。
3. 核心 · 再次打开入口，验证浏览器进入相同地址、同一监听进程、无重复启动日志。核对旧版服务状态，更新副本使用说明和交接记录。

非核心项 0。下一步按上述顺序执行。

## 2026-12-17 · Practice 启动器交付

**已验证（非核心未验证 0 项）** · 已按用户指示更新根目录 Start Lean for All - Practice.command。原文件和权限备份在 .local/launcher-practice/release-2026-12-17/backup/，交付文件与测试副本一致。使用 .local/feedback-2026-12-17 和 127.0.0.1:4191，校验 Lean 版本、HTML、JS 与 CSS。同步最新副本的 README、部署说明、两项启动测试及任务进度。

已验证 · 副本分别拒绝错误脚本及样式，根目录入口通过端口冲突测试。用 Finder 打开后 Chrome 显示 3.4，服务写入 .local/launcher-practice/server.BifWCKxw。三个前端文件逐字节一致，Lean 三种判定和独立浏览器的双题单次计分、刷新恢复均已验证。再次双击时读取界面超时，随后核对了标签页，并通过记录打开地址的方式连续运行根目录入口两次，均请求 4191，复用进程 43405，没有新增服务日志。4187、4188 各自继续运行，浏览器按端口保存记录。验证结果见 .local/feedback-2026-12-17/.local/live-PxSLTb/result.json。

待确认项无。下次发布新版本时同步核对启动器的版本目录、地址和对应的启动测试。

## 2026-12-17 · Practice 手册与入门关，完整档盘点

根目录可见文件与目录已只读盘点。AGENTS.md、CLAUDE.md 为协作入口，ARCHITECTURE.md、DECISIONS.md、DESIGN.md、PRODUCT.md、PROGRESS.md、README.md、SPEC.md、TASKS.md、VISION.md、docs/ 和 cleaning-log.md 为项目说明、进度和记录。Start Lean for All.command 与 Start Lean for All - Practice.command 分别为教学版和 Practice 入口。src/、public/、server/、lean/ 为界面、教材、本机服务及检查器。scripts/、tests/、dist/、node_modules/ 为构建、测试、产物、依赖。lean-toolchain、lake-manifest.json、lakefile.toml、package.json、package-lock.json、tsconfig.json 为工具配置。

已恢复 Memorix、最近进度和 Git 上下文。4191 对应 .local/feedback-2026-12-17，原工作树及之前的副本保留。新建 .local/handbook-2026-12-17，复制当前 Practice 的源码、资料、配置、测试及独立依赖。用户已授权只读使用本机工具和规范，并要求下次双击原 Practice 启动器即进入新版。已保留该文件及其权限到新副本 .local/backup/。当前 4191 仍提供旧版，计划验证后切换。无待确认文件。下一步按新副本 SPEC、TASKS 执行，仅覆盖指定的教学、输入和启动入口。

## 2026-12-17 · 续接 Practice 手册与入门关

根目录只读盘点与上条相同。两份 `Start Lean for All` 启动脚本分别打开教学版和 Practice，`docs/` 与 Markdown 文件为说明、验收和日志，`src/`、`public/`、`server/`、`lean/` 是课程与本地判题代码，`scripts/`、`tests/`、`dist/`、`node_modules/` 和配置文件是构建及运行资料。未提交变更原样保留。读取前序对话、Git 历史与本地交接，沿用 `.local/handbook-2026-12-17` 的 H1–H8 及启动器备份。当前会话无 Memorix 接口，未读写 Memorix。待确认清单为空。

已验证 · H4 的检查重复输入了 CodeMirror 自动加入的缩进，逐字核对送往 Lean 的证明后修正测试并保留完整判题断言。H5 独立 calc 教程与 H6 连续快速动画完成专项验证。窄屏截图暴露教程代码区过小，已改为允许纵向滚动并复测。下一步核对定义展开来源、完整回归和启动交付。

## 2026-12-17 · Practice 手册与入门关交付

**已验证（非核心未验证 0 项）** · 续接前面的完整档盘点，根目录文件及用途与本日记录相同。应用改动保存在 [.local/handbook-2026-12-17](.local/handbook-2026-12-17/README.md)。前两章 52 道证明按教学目的限制自动化，其中 7 道可用指定策略。新增可开关补全、方括号配对、初始条件、按题展示的定理与类型、可调宽度的左侧查询手册、独立 calc 教程、连续快速动画和可追溯到实参及来源的定义展开。保留课程题干、教材、计分和历史副本。

已验证 · 首次全量运行发现初始条件栏遮挡证明树根节点。调整窗口适配，保留原操作断言。独立审查和复核覆盖上述问题、定理简写丢失值参数与括号、多声明目标定位、普通下划线误判为 calc 连接步骤。核对修改后的运行证据并复跑 [npm run verify](.local/handbook-2026-12-17/.local/handbook-verify-02.log)，退出码 0。包含本机隔离 Lean 4.30.0、35 项 Node 测试、182 段教材、77 关、114 道独立证明、50 个语法示例、127 份文档的 387 条定理推荐和 177 份类型。Chrome 逐题完成并恢复 77 条关卡奖励，含 320、360 像素专项复测。

已验证 · 按用户授权，仅替换已备份的根目录 Practice 启动器，保留可执行权限。旧入口保存在新副本的 `.local/backup/`。核对进程、目录、版本和资源后只停止旧版 4191 进程 43405。脚本和样式分别不匹配时，启动器均保留原监听并拒绝打开。通过 macOS 启动根目录入口，新服务仅监听 127.0.0.1:4191，进程 97150，日志 `.local/launcher-practice/server.aNLUSzun`。再次执行两次均复用该服务。4187、4188 进程和教学版启动器哈希保持不变。[实机判题](.local/handbook-2026-12-17/.local/live-6M7t5P/result.json)及[同地址升级](.local/handbook-2026-12-17/.local/upgrade-rEaJ2X/result.json)均使用隔离 Chrome 配置。旧页面写入的 13 项记录保留，包括旧分数、半关进度、草稿、语法历史和主题。新页面补完后仅新增一条奖励，无浏览器错误。

待确认文件无。未删除文件、提交、推送或公开部署，未读取用户个人浏览器记录。续接阶段未提供 Memorix 接口，交接写入副本的 PROGRESS、TASKS、DECISIONS 与[验收记录](.local/handbook-2026-12-17/docs/handbook.md)。后续建议在原浏览器刷新 4191，从 2.3 的 le_trans 对照手册查看参数，再从 Quick guide 打开 Learn calc。

## 2026-12-17 · Practice 证明辅助调整（标准档）

只读盘点根目录。AGENTS.md、CLAUDE.md 是协作规则，ARCHITECTURE.md、DECISIONS.md、DESIGN.md、PRODUCT.md、PROGRESS.md、README.md、SPEC.md、TASKS.md、VISION.md、cleaning-log.md 和 docs/ 是说明、进度和记录。两个 Start Lean for All 启动器对应教学版和 Practice。src/、public/、server/、lean/、scripts/、tests/ 为前端、内容、服务、检查器、脚本、测试。dist/、node_modules/ 是生成物、依赖，lake-manifest.json、lakefile.toml、lean-toolchain、package-lock.json、package.json、tsconfig.json 是配置。原工作树有未提交内容。Memorix 与启动器、进度文件已核对。无归属不明文件。
依据启动器选择 .local/handbook-2026-12-17 的 Practice 副本为基线，另建 .local/proof-help-2026-12-17 独立工作副本。仅针对语法弹窗、手册参数、长提示及 #check 顺序。保留全部原文件。下一步按副本 TASKS 执行并回归。

## 2026-12-17 · Practice 证明辅助交付

**已验证（非核心未验证 0 项）** · 按用户补充，仅撤下手动 Review syntax，保留首次自动教学。Handbook 增加 29 个语法条目的 55 种写法，显示 177 份声明的显式参数顺序。68 份长 Hint 加入 140 条英文 Lean 行注释，另 46 份不变。列表放不下时，#check 按输入前缀、光标、当前目标和参考证明进度排序，完整列表仍可查。替代解法可能和推荐不同。

在 .local/proof-help-2026-12-17 副本开发并验证。保留原 Practice 副本的源码、测试、文档和构建于该目录 .local/before/，核对后仅同步涉及的文件至已存在的 .local/handbook-2026-12-17 副本。原启动器、根源码、判题、计分、个人浏览器数据均未改动，未删除文件、提交、推送或对外发布。4191 仍由原进程 97150 提供，未重启。

最初外层沙箱拦截嵌套隔离，获准运行原隔离检查后正常。换用首次教学入口验证时发现旧版 classical 卡片在 320×640 下超出 5 像素，缩小该卡小屏内边距后全部 50 张均可读。长定理名在窄屏会被截断，长列表在小屏改用独立行。新增 congr 和 convert 例题的初始测试上下文不合适，按 Lean 实际反馈修正。首次全量回归在积分写入前读取进度，截图确认已入账，study 测试改为先等待得分按钮，再做原断言。第二次 [全量验证](.local/proof-help-2026-12-17/.local/verify-02.log) 退出码 0。覆盖 35 项 Node 测试、182 个教材块、114 份实际提交、77 项奖励与 50 个首次教学示例。另用隔离 Chrome 验证 4191 资源、Lean 三种结果、双题计分和两代旧客户端记录。第 74 关恢复旧稿及 19 项记录，推荐从 div_pos 变为 abs_mul。自检已核对副本差异，Memorix #2852。无待确认文件。建议在原浏览器刷新 4191，试第 74 关和 Handbook 的 rcases。

## 2026-12-17 · 根目录只保留最新版启动器（快速档）

用户要求移除旧启动入口。只读核对两个脚本，Start Lean for All.command 指向 4187 的旧教学版，Start Lean for All - Practice.command 指向 4191 的最新 Handbook 副本。按项目禁止删除规则，跳过永久删除，将旧脚本原名归档至 .local/finder-launch-2026-12-15/archived-2026-12-17/。未改动旧版课程、运行进程或用户数据。
已验证 · 根目录仅余一个 .command，Practice 可执行，zsh 语法正确，指向的五个关键文件与上轮验证版本一致。归档前后旧脚本及保留的启动器哈希均一致。无异常和待确认文件。今后双击根目录唯一的 Practice 入口。

补记 · 首次语法检查因沙箱不允许 nice 调整优先级而提示警告。按脚本自身的 BG_NICE 设置复检，退出码 0，无警告。4191 仍由原进程 97150 监听，无新启动日志。

## 2026-12-17 · NNG 前置章，完整档盘点

只读盘点根目录。AGENTS.md、CLAUDE.md 为工作说明，ARCHITECTURE.md、DECISIONS.md、DESIGN.md、PRODUCT.md、PROGRESS.md、README.md、SPEC.md、TASKS.md、VISION.md、cleaning-log.md 和 docs/ 为文档和记录。Start Lean for All - Practice.command 为唯一启动器。src/、public/、lean/、server/ 是代码、资源与本地判题，scripts/、tests/、dist/、node_modules/ 是构建、验证、产物与依赖。lake-manifest.json、lakefile.toml、lean-toolchain、package-lock.json、package.json、tsconfig.json 为配置。隐藏 .local/ 保存各代工作副本。无归属不明文件。

启动器实际使用 .local/handbook-2026-12-17，4191 健康检查返回 4.30.0。根目录工作树有既存修改和未跟踪文件，未碰原源码。工作副本 .local/nng-2026-12-17 含独立依赖及 .local/before/ 备份。已按既有授权只读使用预装工具、规范和相关技能。自动审批拒绝 Memorix 会话在项目外更新指针，未执行记忆检索或写入。改用项目内进度文档和本日志交接。外层沙箱阻止联网与嵌套隔离，获准后用本机隔离 Lean 和 Chrome 跑完基线构建、probe 及 phase0。NNG4 官方源码 e64e9a071b654e1c1b71d72f2f8b43cfee92e414 仅在新副本内读取数学题面与授权信息。共 9 组 79 关，其中 Power 10 以 xyzzy 略过证明，已提请用户选择展示方式。下一步按新副本 SPEC、TASKS 执行。

## 2026-12-18 · NNG 前置章集成（完整档交付）

在项目副本 `.local/nng-2026-12-17` 完成开发与验收，再将审查过的文档和回归断言同步到 Practice 发布副本 `.local/handbook-2026-12-17`。只整合 NNG4 固定版本 `e64e9a071b654e1c1b71d72f2f8b43cfee92e414` 的九个启用世界和 79 个题面，改用 Lean 标准 `ℕ` 与 `Nat.succ`。附上 Apache 2.0 许可和来源说明。课程新增独立阅读、例题、提示和答案，沿用既有章节、关卡、草稿、提示、计分和导航方式。保留原有 13 个 MIL 章节、77 关、114 道证明。现共 156 关、193 道证明，0.9 到 1.1 可直接衔接。Power 末关明确把 Fermat 结论作为 `flt` 假设应用，不声称证明定理本身。

**已验证（非核心未验证 0 项）** · `npm run verify` 在最终源码副本退出码 0。35 项 Node 测试、Lean 4.30.0、隔离检查、教材、旧 MIL 练习、NNG 专项、旧版同源数据升级、浏览器、提示、计分和教学回归通过。Fresh-profile 走完 156 关、193 道证明，刷新恢复 156 项奖励且无浏览器或网络错误。既有 Practice 客户端升级保留 16 项记录。桌面与 320–360 像素截图测试另通过，生成 34 张截图及 5 张总览。同步后 4191 健康和实际 Lean 判题复核通过。4191 静态构建与已验证 dist 完全一致。

首轮完整回归发现一条旧搜索帮助断言仍要求显示 `tactic`。搜索当前展示 NNG 题号和 Lean 名称，已据此更新断言并通过专项及全量复验。没有删除文件、提交、推送或公开部署。根目录源文件与启动器保持原样，活动 4191 服务继续运行。待确认文件无。Memorix 项目外更新被自动审批拒绝，按项目路径规则未重试，改在项目内记录交接。建议刷新 127.0.0.1:4191 体验 0.1 并走到 MIL 1.1。

## 2026-12-18 · 选关地图、NNG 兼容与费马跳关（完整档盘点）

只读盘点根目录。AGENTS.md、CLAUDE.md 为协作说明，ARCHITECTURE.md、DECISIONS.md、DESIGN.md、PRODUCT.md、PROGRESS.md、README.md、SPEC.md、TASKS.md、VISION.md、cleaning-log.md、docs/ 是设计、进度、资料与日志。Start Lean for All - Practice.command 是唯一入口。src/、public/、server/、lean/ 是课程、界面、资源、服务与判题，scripts/ 和 tests/ 为构建与测试，dist/、node_modules/ 为生成物与依赖，lake-manifest.json、lakefile.toml、lean-toolchain、package-lock.json、package.json、tsconfig.json 为工具配置。隐藏的 .local/ 存放多代工作副本、固定版上游材料和证据。原 Git 工作树已有修改和未跟踪文件，保留现状。待确认文件无。

确认 Memorix 项目身份与既有进度。唯一启动器使用 .local/handbook-2026-12-17 及 127.0.0.1:4191，健康检查返回 Lean 4.30.0。已建立独立工作副本 .local/course-map-2026-12-18，其中 .local/release-backup 保存现有 Practice 的应用、文档、测试、构建，.local/before/dist 是旧版 MIL 升级测试所需的历史构建，.local/upstream 是项目内已有的 NNG4 固定版。副本首次构建正常，外层沙箱拦截了内层 sandbox-exec，保留原隔离复测。下一步按副本 SPEC、TASKS 逐项核验，不动根目录原源码或启动器。

## 2026-12-18 · 课程地图与 NNG 继续核验

在独立副本 `.local/course-map-2026-12-18` 补跑并记录 M1–M4 回归。课程地图、NNG 专项、同源升级和下游浏览器及 Lean 套件均已验证。156 关流程检查 193 个证明，刷新后恢复 156 项奖励。所有 56 个 Lean 语法示例已检查，其中 54 个可由计分答案自动首次引入。两条过时断言按实际路径修正，Handbook 的 63 个上下文形式逐项检查。

M4 部分验证。只读检查确认 4191 由 `.local/handbook-2026-12-17` 提供内容，健康接口正常且普通 Lean 请求成功。当前服务不认识 NNG namespace 与 `simp_add`，所供 JS/CSS 也与新副本不同。现有 `.local/course-map-2026-12-18/.local/release-backup` 与活动发布副本在排除缓存、依赖和 Lean 构建目录后完全一致。根目录启动器和 PID 97150 服务未改动。实站测试改为先核对资源，再启动 Chromium，以便在资源不符时清楚报告。未删除文件，未提交或公开部署。Memorix 工具在本会话不可用。用户已被询问是否更新并重启 4191，等待决定。

## 2026-12-18 · 课程地图 4191 发布核验

按用户最新“继续”指示完成 M4 本机切换。确认旧 PID 97150 提供 `.local/handbook-2026-12-17`，并核对新副本中的 `.local/release-backup` 与切换前的活动副本一致。已将 `.local/course-map-2026-12-18` 的应用和文档同步到启动器原有目标，没有覆盖其本机 `.local` 数据、依赖或 `.lake`。根目录原课程文件和 Practice 启动器保持原样。

沙箱最初阻止停止旧服务、绑定本机端口和隔离实站请求，经审批后重启 127.0.0.1:4191。扩展并通过 `npm run test:nng-live`，涵盖实际 HTML、JS、CSS 字节一致性、Lean 4.30.0 健康检查、限定名称 NNG 改写、`simp_add`、`tauto`、NNG 79 搜索、隔离浏览器真实判题和零浏览器/网络错误。当前监听 PID 17830。一次较早的 Chromium 尝试状态码 137，最终隔离实站回归成功。

没有删除文件、提交、推送、公开发布或读取个人浏览器数据。Memorix 不可用，状态更新留在项目文件。建议用户刷新本机 4191 后验收地图和 Fermat 跳关。

补记：第一次在普通沙箱中尝试后台启动时，进程未监听并留下空日志 `.local/launcher-practice/server.course-map.Jdjrbany`。按项目禁止删除文件的规则保留此日志；之后在审批下以前台会话启动成功，实站验证通过。

## 2026-12-19 · NNG 改写教学、动画与手册（完整档盘点）

根目录只读盘点可见项目。AGENTS.md、CLAUDE.md 是协作说明，ARCHITECTURE.md、DECISIONS.md、DESIGN.md、PRODUCT.md、PROGRESS.md、README.md、SPEC.md、TASKS.md、VISION.md、cleaning-log.md 与 docs/ 是项目文档和记录。Start Lean for All - Practice.command 是当前唯一启动入口。src/、public/、server/、lean/、scripts/、tests/ 分别是前端、课程资源、本机服务、Lean 检查、工具脚本和测试。dist/、node_modules/ 属于构建与依赖。lake-manifest.json、lakefile.toml、lean-toolchain、package-lock.json、package.json、tsconfig.json 是配置。隐藏 .local/ 存有活动副本、历史副本与验证记录。

Memorix 已确认项目身份。主工作树已有未提交改动，原样保留。启动器使用 .local/handbook-2026-12-17 的 Practice 副本。新建 .local/nng-learning-2026-12-19，独立复制课程、依赖、固定版 NNG4 和旧版升级测试资料；在新副本 .local/release-backup 保留本次开始时活动副本的源码、构建、测试和文档。核对 src、server、lean 和 tests 一致。无归属不明文件。下一步先用原行为复现七张截图，依据需求记录验收项与切片。

## 2026-12-19 · NNG 改写教学、归纳回放与专用手册交付

本轮只更新项目内 Practice 副本。NNG 第 2–4 关先解释 `rw [h]`、改写方向和括号中的顺序，第 4 关直接练 `←`。修复搜索进入时首次预览被 Enter 提前关闭的问题。数字规则统一用 Lean 的 `Nat.succ`，截图写法可直接运行。Goal 放在报错上方，补充上一条改写已经关闭目标时的解释。归纳按 Lean 的实际分支回放。NNG 手册、推荐、补全、搜索和 Explorer 按课程基础规则及已完成定理过滤，MIL 恢复完整手册，手写证明原规则评分。

独立审查发现圆点分支和连续 tactic 可能在回放里被当作仍未完成。修复后用实际 goal ID 核对进行中、关闭、失败和占位分支，检查 `ih` 的改写、逆序、分支内多个子目标和已无目标时的额外 tactic。无法确定由哪个分支产生的同时操作保留普通前后状态。较早完整测试还发现 MIL 的通用短名索引问题，修复后确认通用和 Nat 两个 `le_trans` 均可用。

最终隔离回归的主体与续跑均完成。193 份实际浏览器证明提交通过，刷新恢复 156 关得分。Lean 4.30.0 检查全部 79 道 NNG 练习、9 个例子和 205 条按进度可用的引用。实站测试首次因旧脚本未关闭 NNG 79 的语法预览而超时，复现后按用户实际操作调整测试，保留原断言并加上真实判题响应校验。修正后的完整实站验证通过。

发布前核对旧副本的 263 个文件与工作副本 `.local/release-backup` 一致。旧服务 PID 67021 已由 PID 32167 接替，仍在 127.0.0.1:4191，仅监听回环地址，启动器文件和地址保持原样。实站 HTML、JS、CSS 与构建逐字节一致。两个旧客户端在 4191 的隔离浏览器场景各恢复 16 和 11 条记录，覆盖草稿、得分、设置、学习位置和已获定理。运行证据保存在工作副本的 `.local/nng-learning-verify-05.log`、`.local/nng-learning-verify-05-resume.log`、`.local/nng-learning-publish.json`、`.local/nng-learning-live-02.log`。

**已验证（非核心未验证 0 项）**。没有待确认的归属项。未删除项目文件，未访问个人浏览器配置，也未提交、推送或公开发布。Memorix 工具不可用，CLI 无法访问状态文件，交接留在副本文档。未验证 Linux 或全新依赖安装。建议从原浏览器刷新 4191，依次查看 NNG 2、4、加法归纳和已解锁手册条目。

## 2026-12-20 · NNG 先教后练（完整档盘点）

只读盘点根目录可见项。AGENTS.md、CLAUDE.md 是工作说明，ARCHITECTURE.md、DECISIONS.md、DESIGN.md、PRODUCT.md、PROGRESS.md、README.md、SPEC.md、TASKS.md、VISION.md、cleaning-log.md 和 docs/ 是设计、进度和操作记录。Start Lean for All - Practice.command 是唯一启动器。src/、public/、lean/、server/、scripts/、tests/ 是课程前端、资源、Lean 检查器、服务、工具与测试。dist/ 和 node_modules/ 为构建及依赖。lake-manifest.json、lakefile.toml、lean-toolchain、package-lock.json、package.json 和 tsconfig.json 属于工具配置。隐藏 .local/ 存有历次工作、运行副本及证据。没有待确认的归属项。

已核对 Memorix 项目 Lean 4 ALL、Git 分支 codex/lean-for-all 和历史记录。原工作树存在未提交内容，保留原样。Practice 启动器仍指向 .local/handbook-2026-12-17，本机 4191 当前无响应。新建独立副本 .local/nng-tutorial-2026-12-20，其中 .local/release-backup 逐文件核对与活动版本一致，另保留旧客户端升级测试资料、独立依赖与上游题面副本。仅按既有授权只读复用工具链、依赖、规范、技能与浏览器资源。首次 probe 遇到外层沙箱禁止嵌套。保留项目内隔离，经外层审批重测，build、probe、phase0 和 test:nng 已验证。基线有 Example、一次性语法卡、Exercise 和答案，未提供 NNG 教程关。下一步在副本固定验收范围，先练读目标和输入，再向后检查各单元首次出现的新动作。

### 2026-12-20 · NNG 教程续接盘点

本轮复核根目录，同日本轮盘点清单及用途未变。工作副本为 .local/nng-tutorial-2026-12-20，启动器仍指向项目内 .local/handbook-2026-12-17。原 Git 工作树既有改动保留。Memorix 在本会话中无可用接口，使用副本 SPEC、TASKS、PROGRESS 和根日志恢复上下文。根目录源码和启动器只读。无待确认项。

已核对 62 个教程、72 个练习和 79 个正式题入口，新增触控回归并在 320 × 568 Chrome 中运行。首次内层 Lean 隔离被系统阻止，经外层审批重试。首次触控测试未滚动到目标，已改用控件自身的触摸动作。首次综合回归加载了错误年代的旧客户端，旧版通用手册标记仍有检查价值。保留原断言，分开验证通用手册版和专用手册版。下一步按原 T4 和 T5 核查延迟回应、焦点、进度及本机交付。

## 2026-12-20 · NNG 先教后练（完整交付）

在独立工作副本 `.local/nng-tutorial-2026-12-20` 迭代 NNG 教学流程，再同步至启动器原目标 `.local/handbook-2026-12-17`。增加 62 个可重练教程和 72 个独立 Lean 练习，为 79 道计分题逐题关联教学内容。新概念先解释和预测，再输入证明；错误有具体反馈，完整答案需主动展开。教程使用独立草稿和进度，不影响正式题草稿、计时、手册解锁或分数。更新 `README.md`、`docs/nng-learning.md`、`ARCHITECTURE.md`、`DECISIONS.md`、`TASKS.md`、`PROGRESS.md`。

**已验证（非核心未验证 0 项）** · T1–T5。Practice 副本在排除各自的 `.local`、`node_modules`、`.lake` 和 `.git` 后与工作副本一致。4191 保持 PID 25359，监听 `127.0.0.1`。`npm run verify` 在活动副本退出码 0。覆盖 48 项 Node 检查、真实 Lean 4.30.0 与 worker 隔离、182 个教材块、79 个 NNG 题、9 个例子、205 条参考、56 个语法示范、193 个课程证明和刷新后的 156 项奖励。教程回归检查 62 课、72 个证明、58 种方法变体、70 个错误选择和 79 个题目入口。所有 54 个自动首次语法卡在 320 像素宽度通过。

4191 实站回归比较 HTML、JavaScript、CSS 与已验证构建字节一致，并通过真实 Lean 判题、教程路径和三种历史客户端升级。隔离档分别恢复旧 MIL 客户端 16 项记录，以及两个旧 NNG 客户端各 11 项记录，保留草稿、偏好和分数。

处理中发现并修正 `alternatives` 语法卡在 320 × 640 屏幕的说明超出视口 7 像素。Handbook 复载测试改为先等待 DOM 就绪，再等待实际课程行，保留原有结果和布局断言。迁移测试缺少旧版静态测试夹具，已从工作副本以 `--ignore-existing` 补入目标的隔离测试目录并逐项核对。一次合并多路径同步将 `nng-learning.md` 和 `nng-ui.mjs` 暂放于目标根目录，已把文件移动到 `docs/`、`tests/` 对应目录并复核整份代码差异。Handbook 测试中的 `net::ERR_ABORTED` 经复现确认为快速编辑取消过期判题；只将 `/api/check` 的该精确取消结果标为预期，仍等待并验证当前证明响应。最终完整实站测试通过。

没有删除文件，没有读取个人浏览器资料，没有修改根课程源码或启动器，也没有提交、推送或公开发布。根目录既存 Git 改动保持原样。未验证人类学习效果、Linux 和全新依赖安装。Memorix 在本会话不可用。建议刷新原浏览器的 `127.0.0.1:4191`，从 0.1 **First proofs** 进入 **Start tutorial** 体验。

## 2026-12-21 · Practice 全课程重置
只读盘点根目录。AGENTS.md、CLAUDE.md 为协作说明。ARCHITECTURE.md、DECISIONS.md、DESIGN.md、PRODUCT.md、PROGRESS.md、README.md、SPEC.md、TASKS.md、VISION.md、cleaning-log.md 及 docs/ 为文档和记录。Start Lean for All - Practice.command 是启动器。src/、public/、lean/、server/ 是应用、资源与判题，scripts/、tests/、dist/、node_modules/ 为构建、测试、产物与依赖。lake-manifest.json、lakefile.toml、lean-toolchain、package-lock.json、package.json、tsconfig.json 是项目配置。隐藏 .local/ 存放工作副本。无待确认文件。
已核对 Memorix、Git 和活动副本 .local/handbook-2026-12-17。保留全部既有修改。沙箱内健康检查受阻，复核本机 4191 返回 Lean 4.30.0。用户确认全部课程从头开始，保留旧记录与设置。验收项见 .local/restart-20261221/TASKS.md。

已验证（非核心未验证 0 项）。在 .local/restart-20261221 建立页面和任务文档副本，新增独立备份及恢复页 restart-20261221.html 和同名 JS 到活动副本 dist/，不改课程源码、主构建或启动器。独立审查指出中断后重试问题，用模拟存档复现并修正。node check.cjs 已验证备份、保留设置、恢复、配额不足、中断和重试。实机 Chrome 在 127.0.0.1:4191 备份原有 202 条课程记录至同浏览器 lean-for-all.archive.20261221，校验后将对应活动值置为 JSON null，保留所有界面设置和其他站点数据。刷新后活动记录 0，课程为 0.1 First proofs，0/156、0 分、0 秒。恢复仅用模拟存档验证，未回滚个人进度。未删除文件。待确认项无。旧标签可能保留内存状态，重用前刷新，继续使用新开的第一关。备份与浏览器站点数据共存，保留该站点数据以便恢复。

## 2026-12-21 · Practice 重置进度按钮（标准档）
只读盘点可见根目录。AGENTS.md、CLAUDE.md 为协作说明。ARCHITECTURE.md、DECISIONS.md、DESIGN.md、PRODUCT.md、PROGRESS.md、README.md、SPEC.md、TASKS.md、VISION.md、cleaning-log.md 及 docs/ 为设计、任务与记录。Start Lean for All - Practice.command 启动 .local/handbook-2026-12-17。src/、public/、lean/、server/ 为前端、资源和判题。dist/、node_modules/、scripts/、tests/ 为构建产物、依赖、脚本和测试。lake-manifest.json、lakefile.toml、lean-toolchain、package-lock.json、package.json、tsconfig.json 为项目配置。无待确认项。
已检查 Memorix、Git、启动器、当前副本及之前的一次性重置记录。保留未提交修改。按项目既有授权只读使用本机交付规范、相关技能及工具链。沙箱内 4191 不可达，审批后健康检查为 4.30.0。在 .local/reset-button-20261221 内保留 .local/before 备份并复制独立依赖。只用隔离浏览器验证，不操作个人存档。下一步按副本 TASKS.md 分片验证并同步到 Practice 副本。

### 2026-12-21 · 重置进度按钮交付

**已验证（非核心未验证 0 项）**。Settings → Reset progress → Reset all progress 会先备份当前浏览器四章学习记录并校验，再重新开始。保留设置、旧备份和其他站点数据。更新已备份的 Practice 副本中的前端、测试、构建、README、ARCHITECTURE、TASKS 及 PROGRESS。工作副本及 .local/before 在 .local/reset-button-20261221。根目录原源码和启动器保持原样。没有删除文件、操作个人浏览器进度、提交 Git 或公开部署。无待确认文件。

旧页面测试复现缺少按钮。外层沙箱阻止嵌套隔离，获准后 probe 和 phase0 已验证。多标签测试改用同源窗口，移动端等待重载后核对全部弹窗关闭。独立同模型审查发现并复现接近配额时的回滚顺序问题与过期计时器阻止旧页刷新问题，修正后加入回归。最终构建、51 项 Node 检查、nng-start、editor-input、replay、隔离和实站 reset-progress、nng-live 已验证。实站证据在工作副本 .local/reset-progress-8PIrvc。未运行完整 verify，未模拟重置中途强关浏览器。Memorix #3262。建议首次使用前刷新所有旧课程标签页。备份存在同一浏览器，未新增恢复入口。

## 2026-12-21 · Practice 页眉名称（快速档）
只读盘点根目录可见项与本日重置进度按钮记录一致，涵盖协作与设计文档、启动器、项目配置、前后端源码、Lean、静态资源、构建产物、依赖和测试。无待确认项。已核对 Memorix、启动器与 Git 工作区。原项目源码未改动，未删除文件。
在 .local/brand-20261221/before 保留 Practice 旧源码与构建脚本产物 main.js。在工作副本构建后，仅同步 Navigation.tsx 和 main.js 至 .local/handbook-2026-12-17，页眉改为 Lean 4 ALL，标签标题和启动器名称不变。
已验证（非核心未验证 0 项）。JS 仅品牌文字变化，CSS 相同。沙箱内无法连接 4191，经授权健康检查返回 4.30.0，独立 Chrome 实测页眉文字和图标，截图在 .local/brand-20261221/brand.png。建议刷新已打开的页面。
