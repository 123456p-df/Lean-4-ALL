# Reuse review · 2026-12-14

| Upstream | Observed boundary | Application decision |
| --- | --- | --- |
| [Mathematics in Lean](https://github.com/leanprover-community/mathematics_in_lean) | The default snapshot inspected (`cff01285`) targets 4.34.0. Sphinx HTML and chapter Lean files are separate. Text credits Jeremy Avigad and Patrick Massot, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [Code license](https://github.com/leanprover-community/mathematics_in_lean/blob/dd6d752fedb14082f557913c2dccb2d4851e5173/LICENSE) is Apache-2.0. | Use the [4.30.0 snapshot](https://github.com/leanprover-community/mathematics_in_lean/tree/dd6d752fedb14082f557913c2dccb2d4851e5173), whose manifest pins the installed Mathlib commit. Adapt and credit chapters 1–3. |
| [Lean4Web](https://github.com/leanprover-community/lean4web) | Apache-2.0, Lean runs on the server. Project management and a Lean editor (lean4monaco) are paired with an isolated service using bubblewrap. | Reuse the browser/server split. The full workspace lifecycle is expensive for short course buffers and still requires extra Lean instrumentation for state history. |
| [Lean4Game](https://github.com/leanprover-community/lean4game) | GPL-3.0 game client, server and game skeleton, separate artwork terms. | Learn from self-contained levels and feedback. No copied code or art, no requirement to convert a book to a game. |
| [VS Code extension](https://github.com/leanprover/vscode-lean4) | Apache-2.0, separate extension, InfoView and InfoView API, Unicode input. | Keep local context and goal linked to source. Use Lean's own elaboration layer without a VS Code extension host. |

## Primary references

[Lean frontend](https://lean-lang.org/doc/api/Lean/Elab/Frontend.html) · [TacticInfo](https://lean-lang.org/doc/api/Lean/Elab/InfoTree/Types.html) · [Info traversal](https://lean-lang.org/doc/api/Lean/Elab/InfoTree/Util.html) · [WHNF and definition unfolding](https://lean-lang.org/doc/api/Lean/Meta/WHNF.html) · [simplifier trace](https://lean-lang.org/doc/reference/latest/The-Simplifier/Configuring-Simplification/) · [Node subprocesses](https://nodejs.org/api/child_process.html) · [React effects](https://react.dev/reference/react/useEffect) · [KaTeX API](https://katex.org/docs/api.html).

Version-specific source wins over floating API docs. In v4.30 [visitM' lives in Server/InfoUtils](https://github.com/leanprover/lean4/blob/v4.30.0/src/Lean/Server/InfoUtils.lean). [Frontend.lean](https://github.com/leanprover/lean4/blob/v4.30.0/src/Lean/Elab/Frontend.lean) collects top-level trees across tasks. [Rewrite.lean](https://github.com/leanprover/lean4/blob/v4.30.0/src/Lean/Meta/Tactic/Simp/Rewrite.lean) emits both successful rewrites and rejected attempts. Preserve the distinction.
