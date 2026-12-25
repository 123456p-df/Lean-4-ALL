# Lean-4-ALL
The LEAN tutorial that EVERYONE needed......Delivered

## Start the four-chapter Practice edition

The [Practice course](.local/handbook-2026-12-17/README.md) starts with natural numbers and continues through chapters 1–3 of *Mathematics in Lean*. This is the edition opened by the macOS launcher.

From the repository root, on a machine with Node.js 22.18+, Lean 4.30.0 and matching compiled Mathlib packages, run the following commands. See the [setup instructions](.local/handbook-2026-12-17/README.md#prepare-a-different-machine) for Mathlib provisioning and the `LFA_PACKAGES` path.

```sh
cd .local/handbook-2026-12-17
npm install --ignore-scripts
npm run build
npm run probe
PORT=4191 npm start
```

Open [Practice](http://127.0.0.1:4191/) in your browser. Keep the Lean service on loopback. On macOS you can also use **Start Lean for All - Practice.command** in the repository root after building. Some upgrade tests need previous client builds saved separately.

## Original three-chapter edition

The instructions below apply to the original course at the repository root on port 4173.

Study the first three chapters of [Mathematics in Lean](https://leanprover-community.github.io/mathematics_in_lean/) in one English browser workspace. Read a section, change the proof and follow its goals, definitions and theorem references. Lean 4 checks each edit on the local service. The browser needs no Lean installation, editor extension, API key or account.

## Open the course

On a prepared Mac, double-click [Start Lean for All.command](Start%20Lean%20for%20All.command).
It opens the current animation version at `127.0.0.1:4218` when that local
package is installed. After setup in a fresh checkout, the same launcher opens
the course on port 4173.

To choose a different local mode, run the launcher from Terminal with
`animation`, `practice`, `classroom` or `course`. The first three use their
existing local packages. For the full list, run
`./'Start Lean for All.command' --help`.

For a direct course start without the launcher, run the following from this directory.

```sh
npm start
```

Open [Lean for All on this computer](http://127.0.0.1:4173/). The local service warms up Lean in the background. A fresh browser starts at **3.4 Conjunction and Iff**. Subsequent visits restore the last example, exercise or book excerpt. Use the same browser profile, hostname and port to keep your saved work. Press Ctrl+C in the server terminal to stop.

### A five-minute tour

1. In **3.4**, click `constructor` and choose **After** in InfoView. Click the branch for `Q`. The editor selects `exact hq`. Change it to `exact hp` to see the type mismatch. Undo the change. Drag the proof plane, fold a branch or play the proof.
2. Open **2.1 Calculating → Animation**. Play the `simp` illustration. The expression reduces to `x` and Lean closes the equality. Select **Detailed** to step through the actual rewrites. Click a rule to explore it.
3. In **3.6 Sequences and Convergence**, click `ConvergesTo` in a hypothesis or the goal. Use **Translation → Unfold ConvergesTo**. Inspect the instantiated formula, expand `abs` and fold it again. Edit the defining `< ε` to `≤ ε` to compare the new definition, then undo. Changing a definition can invalidate its proof.
4. In **2.3**, click `le_trans`. Compare its premises and conclusion. Follow a related statement or click a premise for the mathematics. Use **Read section** to open the source textbook and **Open in editor** to check a passage.
5. Choose **Exercise**. Keep the statement and replace `sorry` with your proof. A lightbulb reveals a hint. A proved exercise counts toward the 13-section progress indicator. Examples and textbook excerpts have their own drafts and never grant exercise credit.

**Shortcuts** · Ctrl/⌘+Enter runs immediately. Edits also run automatically after a short pause. Ctrl/⌘+K searches lessons and Lean names. Type `\and`, `\forall`, `\R`, `\to` or `\.` followed by Space or Tab for symbols. Escape followed by Tab moves focus out of the editor. Settings include editor size, dark mode and reduced motion.

## Prepare a different machine

The verified host is Apple silicon macOS with Node.js 26.7.0, npm, Git, Lean 4.30.0, precompiled Mathlib and Google Chrome. Use Node.js 22.18 or later for the TypeScript test imports, with a current browser. The server operator needs a matching Lean installation and compiled Mathlib dependencies. The package lock and Lake manifest are tracked.

1. In a fresh checkout with the matching toolchain available, run `lean --version` and confirm **4.30.0**. Install the project packages with `npm install --ignore-scripts`.
2. Supply the directory **containing** `mathlib` and its sibling Lake packages. An existing compiled tree can be used read-only via `export LFA_PACKAGES="/absolute/path/to/.lake/packages"`. A local path stored in `.local/packages` takes second priority. Otherwise the service reads `.lake/packages` in this checkout. For a fresh installation with network access, `lake exe cache get` is the normal provisioning path from the pinned manifest. Fresh provisioning has not been independently tested here.
3. Run the following from the project root.

```sh
npm run build
npm run probe
npm start
```

The host checks the Lean version, Mathlib toolchain and Mathlib Git revision at startup. Keep the package Git metadata. A missing or mismatched installation must be corrected on the service host. Read the [service architecture](misc/ARCHITECTURE.md#service-and-proof-evidence) before changing environments. Serve locally only. A static file host cannot run Lean.

## Develop and verify

`npm run dev` starts the service and watches the browser bundle. Refresh the page after a change. Restart for service or Lean changes. Rebuild to recopy the reader content, HTML and license notices. `PORT=4174 npm start` selects a different loopback port.

`npm run verify` runs the production build and all correctness checks below. Playwright uses the standard macOS Chrome installation, a browser given by `CHROME_PATH` or an available Playwright Chromium. Browser tests use new profiles, ephemeral loopback ports and project-local test output.

| Command | What it checks |
| --- | --- |
| `npm run probe` | Real proof states, trace, definition instantiation and declaration inspection |
| `npm run test:phase0` | Browser to HTTP to Lean for correct, erroneous and admitted terms |
| `npm test` | All guided lessons, engine regression cases, transport and worker behavior |
| `npm run test:isolation` | Controlled file, child process and loopback checks outside and inside the worker policy |
| `npm run test:book` | Every book block, its status and inline formula rendering |
| `npm run test:browser` | Playwright interactions, playback, diagnostics, recovery and stale response handling |
| `npm run test:study` | Complete all 13 exercises through the editor and verify persistence |
| `npm run benchmark` | Separate cold request and 39 warm HTTP checks, with local timing records |
| `SHOT_SET=review-01 npm run test:screens` | Optional desktop and mobile captures. Use a new set name per run |

## Scope and sources

The service preloads a course-specific selection from Mathlib. It accepts examples, theorems, definitions, variables, namespaces, sections, open declarations, universes and `#check` within a restricted command subset. It cannot evaluate arbitrary commands or import projects. Expressions and complex tactics that cannot be visualized retain Lean text or a transition view. Course suggestions are authored. No automatic proof completion or exhaustive premise search is included.

**Course material** · [Pinned Mathematics in Lean](https://github.com/leanprover-community/mathematics_in_lean/tree/dd6d752fedb14082f557913c2dccb2d4851e5173), Jeremy Avigad and Patrick Massot, [CC BY 4.0 text](https://creativecommons.org/licenses/by/4.0/) and [Apache 2.0 code](public/licenses/MIL-Apache-2.0.txt). [Credits and adaptations](public/licenses/NOTICE.txt) cover the reader and editable excerpts. The build emits software and font notices in `dist/licenses/third-party.txt`. The course, scripts, fonts and math rendering work from the local service without a CDN. The links to current upstream text and source code require internet access.

## License and contributions

Original Lean for All code is licensed under [Apache License 2.0](LICENSE), with attribution to 123456p-df in [NOTICE](NOTICE). The adapted course content carries its upstream licenses and credits in [the course notice](public/licenses/NOTICE.txt). See the [contribution guide](.github/CONTRIBUTING.md) before opening a pull request.

[Project notes](misc/) · [Scope](misc/SPEC.md) · [Architecture](misc/ARCHITECTURE.md) · [Decisions](misc/DECISIONS.md) · [Research](docs/research.md) · [Progress](misc/PROGRESS.md)
