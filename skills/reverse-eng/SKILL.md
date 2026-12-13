---
name: reverse-eng
description: "Reverse engineer shipped binaries, macOS/Electron apps, JS/WASM bundles, APKs, SQLite/Plist stores, network captures, and crash reports through REA (morluto/rea), tuned to this toolchain: picks CLI vs MCP, routes zero-engine checks before Hopper/Ghidra, preflights for parser and obfuscation traps, enforces Observed/Inferred/Unknown evidence and zero-skeleton clean-room rebuilds, and hands off to vd:workbench, vd:security, vd:debug, vd:plan, and vd:verify. Use when the user says 'reverse engineer', 'teardown this app', 'how does this app do X', 'audit release exposure', 'decompile this binary', 'diff these two releases', 'inspect this asar/apk/ipa/ips/har', 'extract this app schema', or 'build an AgentEnv'. Skip for ordinary source repositories (use vd:scout or vd:graphify)."
license: MIT
argument-hint: "[teardown|exposure|diff|schema|rebuild|env] <target-path-or-url> [--cli|--mcp] [--preflight]"
metadata:
  author: vanducng
  upstream: "https://github.com/morluto/rea"
  attribution: "Front-door workflow for morluto/rea (MIT); preflight trap scanner, zero-skeleton gate, and mobile 5-pillar checklist adapted from smartworldarafath/REA_Skill (MIT)"
  version: "0.1.0"
---

# Reverse Engineering (REA)

REA (`morluto/rea`) owns the full MCP tool contract, Evidence ledger, and format
guides. This skill owns the daily workflow layer: when to skip REA, CLI vs MCP,
mode routing, preflight trap scanning, clean-room/evidence rules, and handoffs.
Load the installed `reverse-engineer-anything` skill (or call `search_guidance`)
for exact upstream tool arguments - never restate upstream schemas from memory.

## 1. Gate & Posture

- **Source-repo stop gate:** If full source code is already in the repo, stop
  and skip REA (no setup, no doctor, no `open_binary`). Use `vd:scout` or
  `vd:graphify`.
- **Authorized use only:** Software you own, have permission to examine, or
  lawful research/interoperability/defensive audit. No weaponized exploits or
  license bypasses.
- **Secret redaction:** Never print raw secrets found in artifacts. Report rule
  ID, file/offset, and `<REDACTED_TOKEN>` (`vd:security` bar).

## 2. CLI vs MCP

- **CLI first (`rea <cmd> --json`)** for standalone static or CI runs (zero MCP
  token tax): `audit-release-exposure`, `analyze-javascript-application`,
  `compare-artifacts`, `environment-build`, `inspect-evidence-bundle`. Without
  `rea` on `PATH`, run `npx -y rea-agents@latest <cmd> --json` from a trusted
  dir outside the target with absolute paths.
- **MCP (`rea` server)** for interactive multi-step work: Hopper/Ghidra
  sessions, `inspect_analysis_view` paging, browser/Electron capture,
  `guided_workflows`, and `search_guidance`. Keep MCP lean with default
  `REA_MCP_OUTPUT_SCHEMA_PROFILE=off`, `--tool-catalog-profile hot-cold`
  (when the client supports catalog refresh), and `REA_MCP_TOOL_FAMILIES` (see
  `references/modes-and-checklists.md`). Run `rea doctor --json` only on error.

## 3. Mode Router

| Mode | Trigger | Start with | Handoff |
|---|---|---|---|
| `teardown` | "How does App X do Y?", macOS/Electron app internals for skills | Zero-engine (`open_bundle_resources`, `analyze_javascript_application` summary, `inspect_sqlite_database`), then Hopper (`open_binary`), or `guided_workflows` (`action: "render"`, `workflow_id: "investigate_feature"`) | `vd:create-skill`, `vd:shape`, `vd:plan` |
| `exposure` | Pre-ship audit of your own `.app`/`.asar`/binary/APK | `rea audit-release-exposure <path> --fail-on high --json`, then `inspect_binary_hardening` / `inspect_signature` / mobile 5-pillar check | `vd:security`, `vd:fix` |
| `diff` | Version diff, `.ips`/core crash, HAR/SAZ/Playwright trace bug | `compare_artifacts`, `compare_functions`, `inspect_apple_ips`, `inspect_web_network_capture`, `inspect_playwright_trace` | `vd:debug` -> `vd:fix` |
| `schema` | API contract, protobuf, SQLite/Plist/KeyedArchive format | SPAs: extract API origins from JS bundles first, pass page + API origins in `allowed_origins`, check `completeness.excluded`. Static: `inspect_sqlite_database`, `inspect_plist`, `inspect_keyed_archive` | `vd:apidesign`, `vd:cook` |
| `rebuild` | Clean-room re-implementation or lost-source recovery | Pin target SHA-256 -> `guided_workflows` (`workflow_id: "investigate_feature"`) -> Zero-Skeleton Law -> differential oracle check | `vd:plan` -> `vd:cook` -> `vd:verify` |
| `env` | Replayable AgentEnv bundle from a web session or HAR | `rea environment-build <session.har> <out-dir> --json` or `capture_browser_scenario` -> `export_environment_bundle` | `vd:create-skill` |

## 4. Preflight & Analysis Rules

1. **Preflight untrusted, obfuscated, or large targets first:**
   `node <this-skill-dir>/scripts/preflight.mjs <target-path>`
   (exit `0` clean, `2` high-severity trap found, `1` usage/IO error).
   Catches SQLite `GENERATED ALWAYS AS ... VIRTUAL` traps, XML plist empty
   `<!DOCTYPE ... []>` aborts, >16 MiB `.asar` inflation, >32 decoy Electron
   fuse sentinels, >32 JSON/Safetensors nesting, honey sourcemaps, and
   bidi/obfuscation markers. If traps fire, load
   `references/obfuscation-and-traps.md`.
2. **Zero-engine before heavy engines:** Exhaust built-in static REA readers and
   host CLI (`file`, `otool`, `nm`, `strings`) before Hopper, Ghidra, JADX, or
   Frida.
3. **Summary-first paging:** Pass `detail: "summary"` (and
   `semantic_analysis: "structure-only"` on large JS graphs), then page
   `parent_evidence_id` via `inspect_analysis_view`. Never re-run a truncated
   producer.
4. **Static first, runtime for gaps:** Use live capture or hooks only when
   static analysis leaves a concrete question open or hits obfuscation/VMs.

## 5. Evidence, Rebuild & Cleanup

- **Three-tier evidence:** Label every claim **Observed** (target SHA-256 +
  Evidence ID/offset), **Inferred**, or **Unknown**. Preserve `limitations` and
  `unknowns`; static analysis never proves runtime execution. Render
  `guided_workflows` (`action: "render"`, `workflow_id: "audit_residual_unknowns"`)
  before closing broad investigations.
- **Zero-Skeleton & Clean-Room (`rebuild`):** Ban `// TODO` stubs, build with
  exit 0, and prove parity against the original artifact as a read-only
  differential oracle (`vd:verify`). Re-implement third-party mechanisms cleanly
  without copying proprietary code.
- **Cleanup & output:** Call `close_binary` when done with native engines;
  checkpoint multi-session work via `reset_investigation` with `save_path`.
  Write reports to the hook-injected `Reports:` path (`vd:workbench`). Never
  commit extracted binaries, `.asar` dumps, or raw captures.

## References

- `references/modes-and-checklists.md` - Platform checklists, mobile 5-pillar
  audit, SPA capture, differential oracle, and lean MCP config.
- `references/obfuscation-and-traps.md` - Workarounds for `preflight.mjs`
  findings and static-to-dynamic pivot triggers.
