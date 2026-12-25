# Lean for All

English browser learning environment for the first three chapters of Mathematics in Lean. Begin with Memorix project context when available, then misc/PROGRESS.md (latest), misc/TASKS.md, git log --oneline -10 and the smoke check in README.md. Read misc/VISION.md and misc/SPEC.md for goals, and misc/ARCHITECTURE.md and misc/DECISIONS.md for implementation boundaries.

Respect user scope. Work inside this folder, preserve originals, never delete files, and append to cleaning-log.md. Only read preinstalled toolchains, development dependencies, browser resources and relevant skills with the user's authorization. Never expose a Lean endpoint publicly. Keep mathematical claims tied to Lean data.
<!-- delivery-rules v1.0 -->
## 交付规则
- 先定档（快速/标准/完整），开头一行声明，不问用户；拿不准往高一档。快速档仅限单点小改动（文案、重命名、已复现的小 bug、跑一条命令）：做、检查一次、三行报告；新增功能、改多个文件、带用户使用场景的，一律标准档起。
- 用户指定档位优先。标准/完整：开发前写验收项（标核心/非核心，含“用户怎么用”的场景和验证方式）和切片清单，一次做一片，每片真实运行验证。
- 实现后不得改验收标准、不得删除或弱化有效测试；变更须用户确认。
- 状态词只用：已实现/已验证/部分验证/未验证/验证失败/用户已验收。整体取核心项最差者，存在阻塞性问题即验证失败；整体词后必须附非核心未验证项的计数并逐条列出。审查不能代替运行验证。PROGRESS 里的验证结论同样只用状态词。有运行效果的项目必须实际运行才可称已验证。
- 能恢复的操作（git 已提交的文件、自己新建的文件、生成物）直接做；不可恢复的（未入库的用户数据、批量删除、迁移、对外发送、费用、凭证）先备份，并就具体对象问一次。
- 高风险改动优先由另一个 Agent 独立审查；做不到必须如实写明。
- 标准/完整档结束前更新项目状态文件，完整档写 Memorix 交接（快速档只做项目既有的会话结束规则）；Git 提交被阻塞时记录原因，不绕过。
- 完整规则：~/Documents/Codex/Engineering-AI-Governance/standards/DELIVERY_WORKFLOW.md（标准、完整档开始前读一次；阶段细则在同目录 DELIVERY_STAGES.md，只读当前阶段）。
