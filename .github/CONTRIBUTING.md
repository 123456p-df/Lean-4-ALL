# Contributing to Lean for All

Fork the repository or create a branch from the default branch if you have write access.

## Development setup

You need Node.js 22.18 or later, npm, Git, the [pinned Lean toolchain](../lean-toolchain) and matching compiled Mathlib packages. Use the revision in [the Lake manifest](../lake-manifest.json). The server checks the toolchain and Mathlib revision at startup.

For the course at the repository root, run the following after provisioning Lean and Mathlib.

```sh
npm ci --ignore-scripts
npm run build
npm start
```

Open the loopback URL printed by the server. Keep the development service bound to loopback. To provision the pinned Mathlib cache, use `lake exe cache get` from the project root. If you already have the matching compiled packages, set `LFA_PACKAGES` to the directory containing `mathlib` and its sibling packages. Preserve the package Git metadata so the version check can run.

The repository also includes the four-chapter [Practice edition](../.local/handbook-2026-12-17/README.md#prepare-a-different-machine), which has its own setup instructions.

## Verification

Run the checks relevant to your change. Use `npm run build` for the production build, `npm test` for the test suite, and `npm run verify` for the full build and verification workflow. Browser checks use Playwright, with an installed Chrome, a browser set via `CHROME_PATH`, or Playwright Chromium.

## Pull requests

Describe what changed and which checks you ran. Include a screenshot for visible changes when it helps reviewers.

Submit original code under [Apache License 2.0](../LICENSE). If you adapt course material or add a third-party asset, identify its source and applicable license and update the [course and attribution notices](../public/licenses/NOTICE.txt) as needed. Keep credentials, browser data and local test output out of pull requests.
