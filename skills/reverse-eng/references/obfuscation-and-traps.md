# Obfuscation & Parser Traps

Load this reference when `scripts/preflight.mjs` reports findings or when static
REA tools hit budget limits, truncation, or suspicious decoy output.

## Trap Playbook

| Finding from `preflight.mjs` | Risk if ignored | Safe workaround |
|---|---|---|
| `sqlite-generated-virtual-trap` / `sqlite-virtual-table` | Blind `SELECT *` evaluates generated expressions or virtual table modules | Inspect `sqlite_schema` DDL first. Query only physical columns where `PRAGMA table_xinfo(tbl)` has `hidden == 0`. |
| `plist-doctype-internal-subset-abort` | Empty `<!DOCTYPE plist ... []>` internal subset causes strict XML plist parsers to abort | Copy the plist to a temp dir, strip the empty `[]` subset (or run `node <this-skill-dir>/scripts/preflight.mjs <plist> --sanitize-plist <temp-out> --warn-only`), and inspect the copy. Preserve the original file SHA-256 in notes. |
| `asar-size-inflation` (>16 MiB) | Oversized padding blobs exceed default ingestion limits or blow up context | Read the ASAR header/index first (`npx @electron/asar list app.asar`), skip multi-MiB inert media/padding blobs, and extract only `package.json`, main, preload, and renderer scripts into a temp directory. |
| `decoy-electron-fuse-sentinels` (>32 sentinels) | Scanners with a sentinel cap stop before the real Electron fuse block | Scan the full read-only data section for `dL7pKGdnNz796PcsjQACMA==` followed by a valid version byte, fuse length byte, and `0x30`/`0x31` ASCII boolean array; ignore malformed decoys. |
| `json-nesting-depth` / `safetensors-nesting-trap` (>32 / >64) | Deeply nested decoy arrays exhaust parser stack or truncate plaintext scans | Read bounded header slices (first 8-byte header length for safetensors) and request `detail: "summary"` + targeted key views instead of full inline dumps. |
| `suspicious-sourcemap` | Honey `.map` files inject fake symbol names or omit `sourcesContent` | Never trust `.map` identifiers alone. Cross-check mapped function names and lines against live stack traces or runtime network/DOM calls; discard `.map` files that diverge. |
| `bidi-zero-width-spoof` | Hidden bidi overrides (`U+202A..U+202E`) or zero-width glyphs visually spoof code | Inspect raw code points or strip invisible formatting characters on a temp copy before reading strings/identifiers. |
| `wasm-large-module` (>2 MiB) | Dumping full WAT floods context and wastes turns on dead/decoy exports | Start from host imports and `_start` / JS glue call sites (`inspect_wasm_artifact`); log real JS-WASM boundary calls at runtime before decompiling unreachable exports. |
| `obfuscated-string-decoder` / `opaque-predicate-tarpit` | Static AST folding stalls on dense ternaries or position-XOR string splitters | Pivot to runtime observation: trace live calls via browser/Electron capture or evaluate isolated pure decoders in a sandboxed process with no network/FS access. |

## When to Pivot from Static to Dynamic

Stop spending turns reading static decompilation when you hit any of:
- Control-flow flattening (massive `switch` state loops) or polymorphic VM dispatchers.
- Dense mutually recursive call-graph cycles where `xrefs` fan out into dead code.
- Locked Electron fuses (`EnableNodeCliInspectArguments` disabled) blocking `--inspect`.
- Packed/encrypted mobile DEX or IL2CPP metadata (`global-metadata.dat` magic mismatch).

Pivot sequence:
1. Anchor on **live boundaries**: actual stack traces, network requests, IPC
   channels, filesystem reads, or syscalls (`capture_browser_scenario`,
   `capture_process_scenario`, `lldb`, or `correlate_static_and_runtime`).
2. Treat unexecuted static helpers as **Unknown** (potential dead code or decoy
   branches) until a live trace or verified caller reaches them.
3. For `rebuild`, prove functional equivalence on real positive and negative
   inputs against the original artifact (`vd:verify`) rather than faithfully
   translating obfuscated dead branches.
