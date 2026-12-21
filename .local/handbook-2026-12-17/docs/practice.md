# Lean for All Practice

[Open the local Practice site](http://127.0.0.1:4188/) · [Run locally](../README.md) · [Acceptance](../SPEC.md#2026-12-15--individual-proofs-within-77-levels)

## Try a level with two proofs

1. Click the moon or sun in the header to switch themes. Enable Reduce motion to switch immediately.
2. In the course outline, expand **2. Basics** and **2.1 Calculating**. Open **04 Reorder products**. A fresh browser profile introduces `by` and `rw` with small, separate Lean examples.
3. After the preview, solve the first proof. The proof selector shows **1 of 2 complete** and the course score stays unchanged. Use **Continue proof 2**, **Next proof**, or the numbered selector. The second proof introduces `←` if you have yet to encounter it.
4. Solve the second proof to earn one award. Use **Score** to see the award and **Syntax** to review the explanations. Return to the same address and browser profile to continue from your saved work.

There are 77 scored levels and 114 practice targets across 13 sections. Each proof has its own draft and Hint. All holes in a single proof stay together. The visible practice clock is shared across the proofs in each level and pauses during syntax previews. The final required submission sets the award time even if Lean answers in a different order.

## Verification by learner action

**已验证（非核心未验证 0 项）** · M, L and S passed. `npm run verify` exited 0 on macOS with Chrome and isolated Lean 4.30.0. It ran the production build, 35 Node tests, the isolation comparison, 182 reader blocks and all browser suites. One Chrome profile saw all 50 introductions, completed 114 proofs and restored 77 distinct awards after reload without browser or network errors. [Full verification log](../.local/resume-verify-04.log)

| Core item | How to check it |
| --- | --- |
| M · Theme | `npm run test:theme` checks intermediate pixels, the button as the origin, full coverage, switching back, repeated clicks, reload, reduced motion and the fallback. |
| L · Individual proofs | `npm run test:practice` checks every starter and answer against Lean and the pinned reader. `npm run test:within-level` checks outline links, independent drafts, partial and shared credit, a reversed reply, narrow editors and mobile navigation. |
| S · Syntax preview | `npm run test:syntax` verifies all 50 illustrations and their proof states. `npm run test:preview` exercises new and known syntax, time, skip, review, keyboard, touch, reduced motion and narrow layouts. |
| Full course | `npm run test:course` follows all 13 sections in one browser profile, submits each proof and checks the awards after reload. |

## Live preview evidence

On December 15, 2026, `node tests/live.mjs` exited 0 against the service on port 4188. The served HTML, JavaScript and CSS matched the current production build byte for byte. Lean 4.30.0 returned `proved`, `error` and `incomplete` for the three smoke inputs. A fresh Chrome profile opened the theme and syntax controls, solved the two proofs of **04 Reorder products**, and restored one award after reload. No browser or network errors were reported. The earlier 4187 service matched its own replay build and also proved the smoke example.

[Live test log](../.local/resume-live-02.log) · [Test result](../.local/live-oOWItO/result.json) · [Syntax preview](../.local/live-oOWItO/new-syntax.png) · [Partial completion](../.local/live-oOWItO/one-of-two.png) · [Award after reload](../.local/live-oOWItO/one-level.png)

[Recorded walkthrough](../.local/preview-video-jlj6aJ/practice.mp4) · [Selected frames](../.local/preview-video-jlj6aJ/frames.png). The recording shows the theme transition and the `by`, `rw` and reverse-rewrite cards on port 4188.

[Mobile proof selection at 360 px](../.local/practice-1797307569083/mobile-four.png) · [Syntax review at 320 px](../.local/syntax-1797307585790/narrow-rcases.png)

## Regression evidence and scope

- On a 360 px touch viewport, CodeMirror used to scroll the outer page and place the problem statement under the header. The check now covers proof selection and level navigation in both directions. [Before](../.local/mobile-red-01.log) · [After](../.local/mobile-green-01.log)
- When two successful Lean replies arrived in reverse order, the first proof's earlier submission could determine the award. The check now holds a real reply, completes the other proof, and verifies that the award uses the later required submission and is only made once. [Before](../.local/score-red-01.log) · [After](../.local/score-green-01.log)
- The 4188 service was already running during the live verification. The check preserved both existing services. It did not repeat Finder cold launch or occupied-port behavior.
- Practice is a local macOS preview. Browser profiles and ports have separate storage. The 4187 drafts and scores remain on 4187. Linux and fresh dependency provisioning have not been tested. The working copy is under the main project's ignored `.local` directory. A Git checkout of the main project does not include it.
