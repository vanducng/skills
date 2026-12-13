# Modes, Platform Checklists & Lean MCP Config

Load this reference when running a platform-specific audit, setting up
differential verification, or tuning REA's MCP context footprint.

---

## 1. Lean MCP Configuration (Avoid Full-Catalog Context Bloat)

REA's full MCP catalog exposes 280+ tools. Keep everyday agent sessions fast:

1. **Keep output schemas off by default:** `REA_MCP_OUTPUT_SCHEMA_PROFILE`
   defaults to `off` (omits output schemas from `tools/list`). Do not set
   `compact` unless a client requires structured output schemas - `compact`
   adds ~276 KiB of extra schema payload.
2. **Use on-demand catalog loading where supported:** Pass
   `--tool-catalog-profile hot-cold` during `rea setup` (for clients that
   support MCP `list_changed` catalog refresh) or scope `--tool-families` /
   `REA_MCP_TOOL_FAMILIES` to the stacks you actually inspect.
3. **Use CLI for one-off static runs:** `rea audit-release-exposure`,
   `rea analyze-javascript-application`, `rea compare-artifacts`, and
   `rea environment-build` work from bash with `--json` and zero MCP token cost.
4. **Persist provider defaults once:** Use `rea config` so CLI and MCP share
   Hopper/Ghidra/JADX settings without repeating env vars.
5. **Upgrading:** Run `npx -y rea-agents@latest setup` from a trusted directory
   outside target repos so the installed `reverse-engineer-anything` skill stays
   aligned with the `rea-agents` binary version.

---

## 2. macOS & Electron App Teardown Checklist

Use this ladder when building integrations/skills for macOS desktop apps or
tracing Electron features:

1. **Bundle anatomy (zero-engine):** Call `open_bundle_resources` on the `.app`
   bundle to inspect `Info.plist` (URL schemes, bundle ID, permissions, helpers),
   keyed archives, nibs, and asset catalogs before touching native code.
2. **Local state (zero-engine):** Locate app support dirs under
   `$HOME/Library/Application Support/<App>/` or `$HOME/Library/Preferences/`.
   Run `scripts/preflight.mjs` on SQLite/plist files, then inspect schema first
   with `inspect_sqlite_database` (`schema_scope: "database"` for full DDL) and
   `inspect_plist` / `inspect_keyed_archive`. Never read private user content
   unrelated to the task.
3. **Electron apps:** Check `inspect_electron_fuses` before attempting
   `--inspect` (disabled `EnableNodeCliInspectArguments` ignores it). Run
   `analyze_javascript_application` with `detail: "summary"` (and
   `semantic_analysis: "structure-only"` on large trees), then trace preload
   bridges and IPC channels (`ipcMain.handle` / `ipcRenderer.invoke`) via
   `inspect_analysis_view` and `trace_application_feature`.
4. **Native Mach-O (only if needed):** Check `file`, `otool -L`, `nm`, `strings`,
   `inspect_binary_hardening`, and `inspect_signature` first; escalate to
   `open_binary` (Hopper or Ghidra) only for functions static metadata cannot
   explain.

---

## 3. Release Exposure & Binary Hygiene Checklist (`exposure`)

Run on your own built artifacts before shipping:

```bash
rea audit-release-exposure /abs/path/to/MyApp.app --fail-on high --json
```

Exit codes: `0` = no exposed findings meeting threshold, `3` = exposed finding
at or above `--fail-on` severity, `1` = tool failure.

Follow up on checks marked `not_assessed`:
- `native.hardening` -> `inspect_binary_hardening` (PIE, NX, RELRO, canary,
  FORTIFY)
- `macho.hardened_runtime` -> `inspect_signature`
- `android.manifest` -> `inspect_android_package` + Mobile 5-Pillar check below

---

## 4. Mobile 5-Pillar Audit Checklist (Android / iOS)

Adapted from OWASP MASVS / PTKD for rapid pre-release or APK/IPA reviews:

1. **Manifest / Plist:** Flag `android:exported="true"` activities, services,
   receivers, or providers lacking permission guards; unvalidated deep-link
   schemes; `android:debuggable="true"`; `android:allowBackup="true"`.
2. **Local storage:** Flag tokens, passwords, or PII in plaintext
   `shared_prefs/*.xml`, unencrypted SQLite `.db`, or world-readable/external
   storage (should use Keystore/Keychain, EncryptedSharedPreferences/Tink, or
   SQLCipher).
3. **Decompiled code:** Scan for hardcoded API/cloud/signing keys (redact as
   `<REDACTED_TOKEN>`), active `Log.d`/`Log.v`/`printStackTrace` leaking tokens
   to `logcat`, and weak crypto (`AES/ECB`, static IVs, `MD5`/`SHA1` passwords,
   non-crypto RNG).
4. **Network posture:** Flag `http://` cleartext endpoints,
   `usesCleartextTraffic="true"`, iOS `NSAllowsArbitraryLoads`, missing TLS
   pinning where required, or permissive `X509TrustManager`/`HostnameVerifier`.
5. **WebViews:** Flag `setJavaScriptEnabled(true)` on untrusted origins paired
   with `addJavascriptInterface()`, `setAllowFileAccess(true)`, or
   `setAllowUniversalAccessFromFileURLs(true)`.

Zero-engine today: `inspect_apk_signature` (v1-v3.1 signers + digest
self-consistency) and static Flutter inspection. Full DEX/Smali decompilation
requires caller-supplied `jadx-headless-mcp` (`REA_JADX_MCP_JAR`) / Apktool.

---

## 5. SPA Network Capture (`schema` / `teardown`)

Passive browser capture defaults to the page origin only, silently dropping
cross-origin API hosts:

1. Run `analyze_javascript_application` or inspect loaded bundle scripts to
   collect absolute API origins (e.g., `https://api.example.com`).
2. Pass **both** the page origin and all discovered API origins in
   `allowed_origins` (this list replaces the default scope).
3. Always inspect `completeness.excluded` before claiming an endpoint does not
   exist.
4. For large captures or offline replay, export via `export_evidence_bundle` or
   inspect saved HAR / SAZ / Playwright trace v10 ZIPs with
   `inspect_web_network_capture` / `inspect_playwright_trace`.

---

## 6. Linux ELF & Crash Triage (`diff`)

- **Static triage:** `file`, `inspect_binary_hardening`, `inspect_elf_notes`,
  `inspect_native_exports`, `inspect_go_binary` / `inspect_rust_binary`.
- **Release diff:** `compare_artifacts` on two directories or release archives
  to get a content-digest diff before opening individual changed binaries with
  `compare_functions`.
- **Crash reports:** `inspect_apple_ips` for macOS `.ips` (`bug_type: "309"`
  only; pass optional `join_path` for UUID+arch matching against local Mach-O)
  or `inspect_recorded_crash` for Linux x86-64 core dumps.

---

## 7. Differential Oracle Verification (`rebuild`)

When reconstructing logic from a shipped binary or bundle:

1. **Pin target identity:** Record `sha256` of the original artifact before
   starting. A different hash is a different target.
2. **Enforce Zero-Skeleton:** Reconstruct every module completely - no
   `// TODO`, no stubbed helpers, no skipped edge branches. Compile with zero
   errors.
3. **Seal an oracle corpus:** Generate representative positive, boundary, and
   error inputs and record outputs (stdout, stderr, exit code, or return bytes)
   from the original binary used read-only.
4. **Compare byte-for-byte:** Run the clean-room rebuild against the same
   corpus until divergences reach 0, then hand the proof harness to `vd:verify`.
   Agreement on the corpus proves equivalence on those cases, not universal
   proof - state the corpus scope explicitly.
