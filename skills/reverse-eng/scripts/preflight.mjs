#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ASAR_WARN_BYTES = 16 * 1024 * 1024;
const WASM_WARN_BYTES = 2 * 1024 * 1024;
const MAX_TEXT_READ_BYTES = 512 * 1024;
const MAX_SANITIZE_PLIST_BYTES = 16 * 1024 * 1024;
const MAX_SQLITE_SCAN_BYTES = 8 * 1024 * 1024;
const STREAM_CHUNK_BYTES = 4 * 1024 * 1024;
const MAX_SAFETENSORS_HEADER_BYTES = 64n * 1024n * 1024n;
const MAX_FILES = 400;
const ELECTRON_FUSE_SENTINEL = Buffer.from('dL7pKGdnNz796PcsjQACMA==', 'ascii');
const TEXT_EXTS = new Set(['.js', '.mjs', '.cjs', '.ts', '.tsx', '.jsx', '.html', '.py', '.json', '.map']);
const SKIP_DIRS = new Set(['.git', 'node_modules', '.venv', '__pycache__']);

export function measureJsonNestingDepth(text) {
  let depth = 0;
  let maxDepth = 0;
  let inString = false;
  let escaped = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === '\\' && inString) {
      escaped = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (inString) continue;
    if (ch === '{' || ch === '[') {
      depth++;
      if (depth > maxDepth) maxDepth = depth;
    } else if (ch === '}' || ch === ']') {
      depth = Math.max(0, depth - 1);
    }
  }
  return maxDepth;
}

export function countSentinelStream(filePath, needle = ELECTRON_FUSE_SENTINEL) {
  const overlap = needle.length - 1;
  const fd = fs.openSync(filePath, 'r');
  try {
    const chunk = Buffer.allocUnsafe(STREAM_CHUNK_BYTES);
    let carry = Buffer.alloc(0);
    let count = 0;
    while (true) {
      const n = fs.readSync(fd, chunk, 0, STREAM_CHUNK_BYTES, null);
      if (n === 0) break;
      const view = carry.length > 0 ? Buffer.concat([carry, chunk.subarray(0, n)]) : chunk.subarray(0, n);
      let pos = 0;
      while ((pos = view.indexOf(needle, pos)) !== -1) {
        count++;
        pos += needle.length;
      }
      carry = view.length >= overlap ? Buffer.from(view.subarray(view.length - overlap)) : Buffer.from(view);
    }
    return count;
  } finally {
    fs.closeSync(fd);
  }
}

export function scanText(filePath, content, { truncated = false } = {}) {
  const findings = [];
  const ext = path.extname(filePath).toLowerCase();

  if (/[\u202A-\u202E\u2066-\u2069\u200B-\u200D\uFEFF]/.test(content.replace(/^\uFEFF/, ''))) {
    findings.push({
      vector: 'bidi-zero-width-spoof',
      severity: 'medium',
      file: filePath,
      detail: 'Hidden bidi override or zero-width/mid-file BOM characters detected.',
    });
  }

  if (ext === '.map' && !truncated && !content.includes('"sourcesContent"')) {
    findings.push({
      vector: 'suspicious-sourcemap',
      severity: 'low',
      file: filePath,
      detail: 'SourceMap omits sourcesContent; verify mappings against live runtime traces before trusting.',
    });
  }

  if (ext === '.json' || ext === '.map') {
    const depth = measureJsonNestingDepth(content);
    if (depth > 64) {
      findings.push({
        vector: 'json-nesting-depth',
        severity: 'high',
        file: filePath,
        detail: `JSON nesting depth ${depth} exceeds 64-level cap; use bounded summary views.`,
      });
    } else if (depth > 32) {
      findings.push({
        vector: 'json-nesting-depth',
        severity: 'medium',
        file: filePath,
        detail: `JSON nesting depth ${depth} exceeds 32; avoid full inline ingestion.`,
      });
    }
  }

  if (ext === '.js' || ext === '.mjs' || ext === '.cjs') {
    const xorDecoderRe = /\(\s*function\s*\(\s*[a-zA-Z_$]\w*\s*,\s*[a-zA-Z_$]\w*\s*,\s*[a-zA-Z_$]\w*\s*\)\s*\{[^}]{0,600}(?:charCodeAt|fromCharCode)[^}]{0,600}\^|\(\s*function\s*\(\s*[a-zA-Z_$]\w*\s*,\s*[a-zA-Z_$]\w*\s*,\s*[a-zA-Z_$]\w*\s*\)\s*\{[^}]{0,600}\^[^}]{0,600}(?:charCodeAt|fromCharCode)/g;
    const xorFns = content.match(xorDecoderRe);
    if (xorFns && xorFns.length >= 2 && /["'][a-p]{6,}["']/.test(content)) {
      findings.push({
        vector: 'obfuscated-string-decoder',
        severity: 'high',
        file: filePath,
        detail: 'Position-XOR string-piece decoder pattern detected; trace dynamically or evaluate in isolation.',
      });
    }
    if (/7\s*\*\s*[a-zA-Z_$][\w$]*\s*\*\s*[a-zA-Z_$][\w$]*\s*-\s*1|\bmod\s+7\b/i.test(content) && /\?\s*[^:?]+:\s*[^;]+/.test(content)) {
      findings.push({
        vector: 'opaque-predicate-tarpit',
        severity: 'high',
        file: filePath,
        detail: 'Opaque predicate ternary chain detected; prefer runtime tracing over static folding.',
      });
    }
  }

  return findings;
}

export function scanSqliteBuffer(filePath, buf) {
  if (buf.length < 16 || buf.subarray(0, 15).toString('ascii') !== 'SQLite format 3') return [];
  const findings = [];
  const text = buf.toString('latin1');
  if (/GENERATED\s+ALWAYS\s+AS\s*\(/i.test(text) && /\bVIRTUAL\b/i.test(text)) {
    findings.push({
      vector: 'sqlite-generated-virtual-trap',
      severity: 'high',
      file: filePath,
      detail: 'SQLite GENERATED ALWAYS AS (... VIRTUAL) column detected; query physical columns (PRAGMA table_xinfo hidden==0) only.',
    });
  }
  if (/CREATE\s+VIRTUAL\s+TABLE/i.test(text)) {
    findings.push({
      vector: 'sqlite-virtual-table',
      severity: 'medium',
      file: filePath,
      detail: 'SQLite virtual table detected; inspect sqlite_schema DDL before running SELECT.',
    });
  }
  return findings;
}

export function scanPlist(filePath, content, { sanitize = false } = {}) {
  const findings = [];
  const trap = /<!DOCTYPE\s+plist\b[^>]*\[\s*\]\s*>/i;
  if (trap.test(content)) {
    findings.push({
      vector: 'plist-doctype-internal-subset-abort',
      severity: 'high',
      file: filePath,
      detail: 'Empty XML plist DOCTYPE internal subset [] aborts strict parsers; strip [] on a temp copy before inspect_plist.',
    });
  }
  const sanitized = sanitize
    ? content.replace(/(<!DOCTYPE\s+plist\b[^>]*?)\s*\[\s*\](\s*>)/gi, '$1$2')
    : content;
  return { findings, sanitized };
}

export function scanSafetensorsBuffer(filePath, buf) {
  if (buf.length < 16) return [];
  const headerLen = buf.readBigUInt64LE(0);
  if (headerLen <= 0n || headerLen > MAX_SAFETENSORS_HEADER_BYTES) return [];
  const inspectLen = Math.min(Number(headerLen), buf.length - 8);
  const headerSlice = buf.subarray(8, 8 + inspectLen).toString('utf8');
  const depth = measureJsonNestingDepth(headerSlice);
  if (depth <= 32) return [];
  return [{
    vector: 'safetensors-nesting-trap',
    severity: 'high',
    file: filePath,
    detail: `Safetensors header JSON nesting depth ${depth} exceeds 32; inspect bounded summary views only.`,
  }];
}

function readPrefix(filePath, maxBytes) {
  const fd = fs.openSync(filePath, 'r');
  try {
    const stat = fs.fstatSync(fd);
    const len = Math.min(stat.size, maxBytes);
    const buf = Buffer.allocUnsafe(len);
    const bytesRead = fs.readSync(fd, buf, 0, len, 0);
    return { size: stat.size, buf: buf.subarray(0, bytesRead) };
  } finally {
    fs.closeSync(fd);
  }
}

export function scanFile(filePath, { sanitizePlistOut = null } = {}) {
  const findings = [];
  const ext = path.extname(filePath).toLowerCase();
  const stat = fs.statSync(filePath);

  if (ext === '.asar') {
    if (stat.size > ASAR_WARN_BYTES) {
      findings.push({
        vector: 'asar-size-inflation',
        severity: 'high',
        file: filePath,
        detail: `ASAR size ${(stat.size / (1024 * 1024)).toFixed(1)} MiB exceeds 16 MiB; list header and extract code selectively.`,
      });
    }
    return findings;
  }

  if (ext === '.wasm') {
    if (stat.size > WASM_WARN_BYTES) {
      findings.push({
        vector: 'wasm-large-module',
        severity: 'medium',
        file: filePath,
        detail: `WASM size ${(stat.size / (1024 * 1024)).toFixed(1)} MiB exceeds 2 MiB; anchor on imports and JS glue.`,
      });
    }
    return findings;
  }

  if (ext === '.plist') {
    const { buf } = readPrefix(filePath, 16);
    if (buf.subarray(0, 6).toString('ascii') !== 'bplist') {
      if (sanitizePlistOut && stat.size > MAX_SANITIZE_PLIST_BYTES) {
        const err = new Error(`Plist size ${stat.size} exceeds ${MAX_SANITIZE_PLIST_BYTES}-byte sanitize cap.`);
        err.code = 'EPLIST_TOO_LARGE';
        throw err;
      }
      const text = sanitizePlistOut
        ? fs.readFileSync(filePath, 'utf8')
        : readPrefix(filePath, MAX_TEXT_READ_BYTES).buf.toString('utf8');
      const { findings: pf, sanitized } = scanPlist(filePath, text, { sanitize: Boolean(sanitizePlistOut) });
      findings.push(...pf);
      if (sanitizePlistOut && pf.length > 0) {
        fs.writeFileSync(sanitizePlistOut, sanitized, 'utf8');
      }
    }
    return findings;
  }

  if (ext === '.safetensors') {
    const { buf } = readPrefix(filePath, MAX_TEXT_READ_BYTES);
    findings.push(...scanSafetensorsBuffer(filePath, buf));
    return findings;
  }

  if (TEXT_EXTS.has(ext)) {
    const { size, buf } = readPrefix(filePath, MAX_TEXT_READ_BYTES);
    findings.push(...scanText(filePath, buf.toString('utf8'), { truncated: size > buf.length }));
    return findings;
  }

  const { buf } = readPrefix(filePath, MAX_SQLITE_SCAN_BYTES);
  const sqliteFindings = scanSqliteBuffer(filePath, buf);
  findings.push(...sqliteFindings);
  if (sqliteFindings.length > 0) return findings;

  const sentinelCount = countSentinelStream(filePath);
  if (sentinelCount > 32) {
    findings.push({
      vector: 'decoy-electron-fuse-sentinels',
      severity: 'high',
      file: filePath,
      detail: `Found ${sentinelCount} Electron fuse sentinels (>32); filter malformed decoys when parsing fuses.`,
    });
  }

  return findings;
}

export function scanTarget(targetPath, opts = {}) {
  const findings = [];
  let scannedFiles = 0;
  let truncated = false;
  const stat = fs.statSync(targetPath);

  if (stat.isFile()) {
    scannedFiles = 1;
    findings.push(...scanFile(targetPath, opts));
    return { target: targetPath, scannedFiles, truncated, findings };
  }

  const stack = [targetPath];
  while (stack.length > 0) {
    const cur = stack.pop();
    let entries;
    try {
      entries = fs.readdirSync(cur, { withFileTypes: true });
    } catch (err) {
      findings.push({
        vector: 'scan-io-error',
        severity: 'low',
        file: cur,
        detail: `Could not read directory (${err.code || err.message}).`,
      });
      continue;
    }
    for (const entry of entries) {
      if (scannedFiles >= MAX_FILES) {
        truncated = true;
        break;
      }
      const full = path.join(cur, entry.name);
      if (entry.isDirectory()) {
        if (!SKIP_DIRS.has(entry.name)) stack.push(full);
      } else if (entry.isFile()) {
        scannedFiles++;
        try {
          findings.push(...scanFile(full));
        } catch (err) {
          findings.push({
            vector: 'scan-io-error',
            severity: 'low',
            file: full,
            detail: `Could not inspect file (${err.code || err.message}).`,
          });
        }
      }
    }
    if (truncated) break;
  }

  return { target: targetPath, scannedFiles, truncated, findings };
}

function isSameFile(a, b) {
  const absA = path.resolve(a);
  const absB = path.resolve(b);
  if (absA === absB) return true;
  if (fs.existsSync(absA) && fs.existsSync(absB)) {
    return fs.realpathSync(absA) === fs.realpathSync(absB);
  }
  return false;
}

function main(argv) {
  const targets = [];
  let sanitizePlistOut = null;
  let warnOnly = false;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--warn-only') {
      warnOnly = true;
    } else if (arg === '--sanitize-plist') {
      const next = argv[i + 1];
      if (!next || next.startsWith('-')) {
        console.error('Error: --sanitize-plist requires an output file path.');
        process.exit(1);
      }
      sanitizePlistOut = argv[++i];
    } else if (arg === '-h' || arg === '--help') {
      console.log('Usage: node preflight.mjs <file-or-dir>... [--warn-only] [--sanitize-plist <out-file>]');
      process.exit(0);
    } else if (arg.startsWith('-')) {
      console.error(`Error: unknown option ${arg}`);
      process.exit(1);
    } else {
      targets.push(arg);
    }
  }

  if (targets.length === 0) {
    console.error('Usage: node preflight.mjs <file-or-dir>... [--warn-only] [--sanitize-plist <out-file>]');
    process.exit(1);
  }

  const resolvedTargets = targets.map((t) => path.resolve(t));
  for (const resolved of resolvedTargets) {
    if (!fs.existsSync(resolved)) {
      console.error(JSON.stringify({ error: 'target_not_found', target: resolved }));
      process.exit(1);
    }
  }

  if (sanitizePlistOut) {
    if (resolvedTargets.length !== 1 || !fs.statSync(resolvedTargets[0]).isFile() || path.extname(resolvedTargets[0]).toLowerCase() !== '.plist') {
      console.error('Error: --sanitize-plist requires a single .plist file target.');
      process.exit(1);
    }
    if (isSameFile(resolvedTargets[0], sanitizePlistOut)) {
      console.error('Error: --sanitize-plist output path must not overwrite the input plist.');
      process.exit(1);
    }
  }

  let reports;
  try {
    reports = resolvedTargets.map((t) => scanTarget(t, { sanitizePlistOut }));
  } catch (err) {
    console.error(JSON.stringify({ error: err.code || 'scan_failed', detail: err.message }));
    process.exit(1);
  }
  const report = reports.length === 1
    ? reports[0]
    : {
        targets: resolvedTargets,
        scannedFiles: reports.reduce((sum, r) => sum + r.scannedFiles, 0),
        truncated: reports.some((r) => r.truncated),
        findings: reports.flatMap((r) => r.findings),
      };

  console.log(JSON.stringify(report, null, 2));

  const hasHigh = report.findings.some((f) => f.severity === 'high');
  if (hasHigh && !warnOnly) process.exit(2);

  const hasIoError = report.findings.some((f) => f.vector === 'scan-io-error');
  if (hasIoError && !warnOnly) process.exit(1);
}

function isDirectRun() {
  if (!process.argv[1]) return false;
  try {
    return fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}

if (isDirectRun()) {
  main(process.argv.slice(2));
}
