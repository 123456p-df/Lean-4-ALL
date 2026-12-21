# Local operation and isolation

Run the learner workspace on a trusted computer and use it from the same computer. The HTTP service binds to `127.0.0.1`. It accepts only the configured loopback host and same-origin browser requests. Keep that binding. Do not forward the port, tunnel it, or put the service behind a network-facing proxy. There is no authentication or multi-user isolation.

## Launch and check

Use the pinned Lean and Mathlib revisions, then follow the [preparation instructions](../README.md). The prepared Mac has a **Start Lean for All - Practice.command** launcher in the main project folder. It compares the Lean version, HTML, JavaScript and CSS before reusing a listener on 4191. On a cold start it writes a new log under `.local/launcher-practice/` in the main project folder, starts the service in the background and opens the browser. An unrelated listener stays in place.

The live Practice copy remains at `.local/handbook-2026-12-17/` under the main project folder. Refresh open tabs after a release to load the matching script and stylesheet. Tests run from the December 19 working copy, `.local/nng-learning-2026-12-19/`. Its `.local/release-backup/` keeps the previous app, sources, tests and built assets. Run `npm run test:nng-learning-live` from that working copy to compare 4191 with the tested files and check it in isolated Chrome. `PREVIOUS_DIST` and `PREVIOUS_NNG_DIST` can point the upgrade tests to the corresponding prior clients.

For foreground operation with 4191 free, run `PORT=4191 npm start` from this built copy and open [Practice](http://127.0.0.1:4191/). Without `PORT`, the server defaults to 4173. Changing the host, port or browser profile selects a different set of drafts and progress. Earlier editions on 4187 and 4188 have separate storage.

`GET /api/health` reports the configured Lean version. It does not wait for the worker or run a proof. Use the workspace's **Run** button or post a proof to check readiness end to end.

```sh
curl --silent --show-error --fail \
  --header 'Content-Type: application/json' \
  --data '{"code":"example : True := by trivial"}' \
  http://127.0.0.1:4191/api/check
```

Expect `"status":"proved"`. A first check can take longer while Lean loads the fixed imports. The server logs the worker's startup problem if it cannot start. Check the toolchain, package path and ability to launch the operating system's isolation mechanism. Do not disable the isolation to make the check pass. Press Ctrl+C to stop a foreground session. The Finder launcher runs the service independently of its terminal.

## Supported environments

The local configuration uses macOS `sandbox-exec` with a deny-by-default policy. File contents are readable in allowed paths for the Lean runtime, compiled libraries and trusted bridge inputs. The allowed inputs may be under the operator's home directory. Metadata lookups are permitted broadly. The worker policy does not grant file writes, network connections or child-process creation. The Node build and startup processes run separately as the local operator. Run only code you trust in the checkout and its dependencies.

At startup the service verifies the Lean release, Mathlib's toolchain file and Mathlib's Git revision. Other compiled libraries are located by the package paths from the manifest. Startup does not independently validate each compiled dependency artifact.

The Linux configuration uses Bubblewrap with unshared namespaces, dropped capabilities and read-only input mounts. Linux and fresh dependency provisioning have no runtime evidence in this handoff. A change of platform, worker policy or pinned dependencies requires fresh startup, restriction and course tests. Unsupported platforms fail during worker setup.

## Request limits

| Boundary | Configuration |
| --- | --- |
| Input | JSON body up to 64 KiB, Lean source up to 16 KiB, optional declaration name up to 160 characters |
| Concurrent work | A single worker serving one check at a time, with at most eight active and queued checks combined |
| Deadlines | 45 seconds for worker readiness, then 10 seconds per check |
| Lean resources | Two Lean threads and Lean's `-M6144` memory option in the worker command. This option is not an operating-system RSS limit |
| Output | Up to 4 MiB per worker reply, with goal and expression summaries bounded separately |
| Recycling | After 256 checks, three idle minutes or fifteen minutes of age at the next check boundary |

An overload returns HTTP 429. A timed-out check returns HTTP 504 and stops the worker. The next request starts a new worker. Closing the browser request can cancel queued work. A running computation keeps its own deadline. An HTTP 200 response describes the Lean outcome, which can be an error or an incomplete proof.

The deadline and restart behavior were exercised with a shorter test deadline. The real worker request-count limit and the code-defined idle and age settings are recorded separately in the delivery evidence.

There is no account or cross-device draft sync. Switching proofs within the page can finish the previous edit's local check. Closing the browser can interrupt a check. The draft stays in browser storage if available. The workspace warns if it cannot write a draft, then retains live edits in memory for that open page. Use the same browser profile on each visit and keep separate copies of work you need to retain.

## New environments

Use `npm run verify` and the [delivery evidence](delivery.md) as the verification baseline. In the macOS restriction fixture, a trusted program under the worker policy could not read or append to one out-of-policy marker. Its attempt to start one child process and open one loopback connection also failed. The same four operations succeeded in the control. Any hosted runner needs a separate design, resource and abuse controls, and an independent security assessment.
