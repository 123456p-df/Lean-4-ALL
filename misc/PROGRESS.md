# Progress

L2 · A new educational application with maintained course content and runtime dependencies.

## 2026-12-14 · Baseline

Empty directory, no prior repository or handoff. Initialized local Git. Memorix bound after initialization. Confirmed read-only preinstalled Lean and Mathlib v4.30.0. User selected English. No app behavior verified at baseline.

## 2026-12-14 · Phase 0

已验证 · `npm run probe` ran on Lean 4.30.0 in the macOS worker. Two assignment links led to P and Q, each closed independently. The equality example emitted six successful trace entries through eq_self. With tracing disabled the list was empty. Three convergence applications unfolded with actual arguments and switched from < to ≤ after editing the definition. le_trans returned two premises, one conclusion and a universe-polymorphic signature. The successful probe observed a 2906 ms cold request and 5–75 ms subsequent requests.

已验证 · `node tests/phase0.mjs` ran in headless Chrome over loopback. Verified a correct proof, wrong numeral and sorry, including tactic offsets after an astral character. 3012 ms cold, 3 ms for each edit in this run. No visible learning interface yet.

The initial manual frontend lost per-command messages. Lean resets them at top level, so the bridge now accumulates them explicitly. Removing the large logarithm module avoided a cold-start memory limit during this probe. No Linux execution yet.

## 2026-12-14 · Course and proof tools

已验证 · The browser bundle and the 13 section-specific examples, starting exercises and instructor solutions were checked against Lean. The first pass over 182 book blocks found 83 errors when snippets were run without preceding definitions. With visible context in the editor the second full run after the bridge updates reported 86 proved, 68 incomplete, 27 checked and one goal transcript. All excerpts retain their original text in the reader. The editable 1.1 example uses #check instead of unrestricted evaluation.

已验证 · The engine suite ran 11 checks through the restricted worker. It checked proposition status vs data, partial placeholders, compound terms and membership, 17-goal truncation, simplification trace integrity, edited definitions, real dependencies, lookup of exported names, cancellation boundaries and recovery from a real timeout. Three isolated protocol tests covered queue cancellation, byte-sized limits and lifetime recycling. One initial test example had invalid indentation, and name resolution initially missed the alias zero_mul. Both cases now have regressions.

部分验证 · Built the English course, source editor, InfoView, proof forest, replay and transitions, animation, definition and theorem tools. Browser screenshots cover a selection of states from 360 to 1440 px. Interactive checks, final visual review, resource evidence and launch documentation are in progress. No public deployment.

## Repository documentation and Apache-2.0

已验证（非核心 0 项未验证）。八份项目说明已在原仓库归档到 `misc/`。README、协作入口、贡献指南及迁移文档的本地链接已复核。根目录包含 Apache-2.0 全文和署名，原课程授权保留。此次 Git 变更范围为文档和贡献入口。
