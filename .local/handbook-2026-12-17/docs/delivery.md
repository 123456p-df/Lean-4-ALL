# Local delivery evidence

Run on December 14, 2026, on Apple silicon macOS, with Node.js 26.7.0, Lean 4.30.0, pinned Mathlib and local Chrome. The acceptance scope is [SPEC.md](../SPEC.md). The verification ran in a project-local copy of the working tree and used the production browser bundle and real Lean worker.

## Try the course

Open http://127.0.0.1:4173/ while the service is running. If it has stopped, run `npm start` from the delivery copy. In 3.4, click **After** on the `constructor` step to see both goals. Select the Q branch, replace `exact hq` with `exact hp`, then undo the edit. The failed branch and diagnostic should disappear when Lean checks the restored proof. The [README](../README.md) has the full tour.

## Acceptance

| Core item | Status | Evidence from this delivery run |
| --- | --- | --- |
| A | 已验证 | Live browser and HTTP checks distinguished correct, wrong and admitted terms. Editing the exercise statement did not earn credit. |
| B | 已验证 | `constructor` created two real branches. Test navigation linked source, goals and context in both directions. Replay, zoom, pan, folding and transition fallback passed. |
| C | 已验证 | Chrome exercised `simp`, `rw`, `constructor`, `exact`, `intro` and `apply`, plus a generic `ring` transition. Detailed `simp` playback showed six Lean rewrites. Pause, replay, missing trace and reduced motion passed. |
| D | 已验证 | The sequence, zero-limit and product instances used the current source definition. Nested local and collective folding preserved the editor. Changing `<` to `≤` changed the expansion. Unsupported composition kept the Lean text. |
| E | 已验证 | The explorer returned the actual `le_trans` signature, premises, conclusion and available source link. Related declarations linked in both directions. Engine checks covered resolved names and references. |
| F | 已验证 | All 13 lesson examples and readings opened. All 13 exercises were solved through the editor and restored after reload. The book suite checked 182 blocks and 65 inline formulas. Desktop, mobile, light and dark views ran in Chrome. |
| G | 已验证 | Invalid syntax and tactics, admitted proofs, missing traces, offline edits, an actual worker restart after a forced deadline, and stale replies were exercised. Drafts survived the errors that interrupted checking. Blocked storage preserved live drafts until the page closed. |
| Ops | 已验证 | The build, production startup on loopback, static bundle, configured version and successful proof were checked. The protocol suite checked limits, queue cancellation and recycling. A controlled macOS policy comparison blocked file reads, file writes, process creation and loopback connections from the worker. |

`npm run verify` exited 0. The Node test phase reported **29 passed and 0 failed**. Of the 182 textbook blocks, Lean proved 86, checked 27 and marked 68 incomplete. One block is an illustrative goal transcript. The incomplete blocks include textbook exercises. See the [block-by-block results](../.local/book-checks-1797256422966.json).

The optional screenshot review is **已验证**. The prior delivery copy produced 25 states and four contact sheets across widths from 360 to 1440 px. The sheets, [desktop view](../../delivery-2026-12-14/.impeccable/review/delivery-2026-12-14/desktop.png), [360 px view](../../delivery-2026-12-14/.impeccable/review/delivery-2026-12-14/small.png), and failure state were inspected. The screenshots are test artifacts. The build does not ship them.

## Performance and limits

The [raw benchmark](../.local/measurements-1797256559858.json) includes one cold and 39 warm HTTP requests, three for each guided example. The first proof took **4.30 s**. Warm requests had a **9 ms median** and a **526 ms 95th percentile**. The slowest was the 3.6 convergence example at **559 ms**. These are measurements on one Mac. The longer convergence proof accounts for the higher end of the warm timings.

Linux, fresh Lean and Mathlib provisioning, other browser engines, physical mobile devices and assistive technologies were outside this run. The operating limits and scope of the macOS restriction evidence are in [Local operation and isolation](deployment.md). The service is for local use only. No public deployment or cross-model security assessment was performed. The user has not yet accepted the delivery.

## Review and handoff

Independent source review found no release blocker for the prepared loopback-only macOS configuration. The review narrowed the operating guide's filesystem and package pinning claims and separated the policy comparison from general security assurance. The separately runnable [worker lifetime check](../scripts/check-worker-lifetime.mjs) uses the real worker and the default lifecycle values.

The worker retired after its 256th successful check. The 257th check proved on a replacement. The idle worker was active at approximately 175 seconds and retired by 185 seconds. A separate worker kept active by periodic checks was available at approximately 895 seconds and retired by 905 seconds. The next proof after each retirement succeeded on a replacement.

The delivery copy preserves the original working tree and its uncommitted changes. The project-root organizing log is the handoff pointer. There was no Git commit or push. Memorix access was declined by automatic approval review because it would update state outside the authorized project directory.
