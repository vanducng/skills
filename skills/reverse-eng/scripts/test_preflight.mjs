#!/usr/bin/env node
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  scanText,
  scanSqliteBuffer,
  scanPlist,
  scanSafetensorsBuffer,
  scanTarget,
} from './preflight.mjs';

const SCRIPT_PATH = path.join(path.dirname(fileURLToPath(import.meta.url)), 'preflight.mjs');

test('detects bidi at index 0, missing sourcemap content, and XOR decoders without CJS/chmod false positives', () => {
  const bidiAtStart = scanText('spoof.js', '\u202E// leading bidi').map((f) => f.vector);
  assert.ok(bidiAtStart.includes('bidi-zero-width-spoof'));

  const validBom = scanText('bom.js', '\uFEFFexport const ok = 1;\n');
  assert.equal(validBom.length, 0);

  const xorJs = `
    (function(s,m,c){return String.fromCharCode(s.charCodeAt(0)^c);})("abcdefg",1,2);
    (function(a,b,c){return String.fromCharCode(a.charCodeAt(0)^b);})("ghijklm",2,3);
  `;
  assert.ok(scanText('obf.js', xorJs).some((f) => f.vector === 'obfuscated-string-decoder'));

  const benignBundle = `
    (function(req, res, next){ return req ? "config" : "failed"; })();
    (function(mod, exp, req){ return "chmod 755 /usr/local/bin/tool" ? "loaded" : "hidden"; })();
  `;
  assert.equal(scanText('vendor.js', benignBundle).length, 0);

  const mapFindings = scanText('app.js.map', '{"version":3,"sources":["a.js"],"mappings":"AAAA"}').map((f) => f.vector);
  assert.ok(mapFindings.includes('suspicious-sourcemap'));

  const truncatedMapFindings = scanText('large.js.map', '{"version":3,"sources":["a.js"],"mappings":"AAAA"}', { truncated: true });
  assert.equal(truncatedMapFindings.length, 0);
});

test('detects SQLite generated virtual column trap without running SQL', () => {
  const buf = Buffer.from('SQLite format 3\0CREATE TABLE t(a INT, b INT GENERATED ALWAYS AS (a+1) VIRTUAL);', 'latin1');
  const vectors = scanSqliteBuffer('app.db', buf).map((f) => f.vector);
  assert.ok(vectors.includes('sqlite-generated-virtual-trap'));
});

test('detects and sanitizes XML plist empty DOCTYPE internal subset trap', () => {
  const raw = '<?xml version="1.0"?><!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd" []><plist version="1.0"><dict/></plist>';
  const { findings, sanitized } = scanPlist('Info.plist', raw, { sanitize: true });
  assert.equal(findings.length, 1);
  assert.equal(findings[0].vector, 'plist-doctype-internal-subset-abort');
  assert.ok(!sanitized.includes('[]'));
});

test('detects Safetensors header nesting depth > 32 including headers larger than read prefix', () => {
  const nested = '{"a":' + '['.repeat(40) + '1' + ']'.repeat(40) + '}';
  const header = Buffer.from(nested, 'utf8');
  const len = Buffer.alloc(8);
  len.writeBigUInt64LE(BigInt(header.length), 0);
  const vectors = scanSafetensorsBuffer('model.safetensors', Buffer.concat([len, header])).map((f) => f.vector);
  assert.ok(vectors.includes('safetensors-nesting-trap'));

  const bigLen = Buffer.alloc(8);
  bigLen.writeBigUInt64LE(600n * 1024n, 0);
  const prefixVectors = scanSafetensorsBuffer('padded.safetensors', Buffer.concat([bigLen, header])).map((f) => f.vector);
  assert.ok(prefixVectors.includes('safetensors-nesting-trap'));
});

test('streams >8 MiB binaries for fuse sentinels, scans dist/, supports symlink + multi-target CLI, refuses in-place plist overwrite', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 're-preflight-'));
  try {
    const cleanFile = path.join(tmp, 'clean.js');
    fs.writeFileSync(cleanFile, 'export function add(a, b) { return a + b; }\n');
    assert.equal(scanTarget(cleanFile).findings.length, 0);

    const distDir = path.join(tmp, 'dist');
    fs.mkdirSync(distDir);
    const distMap = path.join(distDir, 'app.js.map');
    fs.writeFileSync(distMap, '{"version":3,"sources":["a.js"],"mappings":"AAAA"}');
    assert.ok(scanTarget(tmp).findings.some((f) => f.vector === 'suspicious-sourcemap'));

    const bigBin = path.join(tmp, 'electron.bin');
    const pad9MiB = Buffer.alloc(9 * 1024 * 1024, 0);
    const sentinels = Buffer.from('dL7pKGdnNz796PcsjQACMA=='.repeat(35), 'ascii');
    fs.writeFileSync(bigBin, Buffer.concat([pad9MiB, sentinels]));
    assert.ok(scanTarget(bigBin).findings.some((f) => f.vector === 'decoy-electron-fuse-sentinels'));

    const symlinkScript = path.join(tmp, 'linked-preflight.mjs');
    fs.symlinkSync(SCRIPT_PATH, symlinkScript);
    const out = execFileSync(process.execPath, [symlinkScript, cleanFile, distMap, '--warn-only'], { encoding: 'utf8' });
    const parsed = JSON.parse(out);
    assert.equal(parsed.scannedFiles, 2);
    assert.ok(parsed.findings.some((f) => f.vector === 'suspicious-sourcemap'));

    const plistFile = path.join(tmp, 'Big.plist');
    const pad = 'a'.repeat(550 * 1024);
    const bigPlist = `<?xml version="1.0"?><!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd" []><plist version="1.0"><dict><key>k</key><string>${pad}</string></dict></plist>`;
    fs.writeFileSync(plistFile, bigPlist, 'utf8');

    const overwriteRes = spawnSync(process.execPath, [symlinkScript, plistFile, '--sanitize-plist', plistFile, '--warn-only'], { encoding: 'utf8' });
    assert.equal(overwriteRes.status, 1);

    const gateRes = spawnSync(process.execPath, [symlinkScript, plistFile], { encoding: 'utf8' });
    assert.equal(gateRes.status, 2);

    const badOutRes = spawnSync(process.execPath, [symlinkScript, plistFile, '--sanitize-plist', path.join(tmp, 'no-such-dir', 'out.plist'), '--warn-only'], { encoding: 'utf8' });
    assert.equal(badOutRes.status, 1);

    const sanitizedOut = path.join(tmp, 'Big.clean.plist');
    execFileSync(process.execPath, [symlinkScript, plistFile, '--warn-only', '--sanitize-plist', sanitizedOut], { encoding: 'utf8' });
    const written = fs.readFileSync(sanitizedOut, 'utf8');
    assert.ok(!written.includes('[]'));
    assert.ok(written.endsWith('</plist>'));

    if (typeof process.getuid !== 'function' || process.getuid() !== 0) {
      const blockedDir = path.join(tmp, 'unreadable-dir');
      fs.mkdirSync(blockedDir);
      fs.writeFileSync(path.join(blockedDir, 'secret.js'), 'export const x = 1;\n');
      fs.chmodSync(blockedDir, 0o000);
      try {
        const ioRes = spawnSync(process.execPath, [symlinkScript, blockedDir], { encoding: 'utf8' });
        assert.equal(ioRes.status, 1);
        const ioParsed = JSON.parse(ioRes.stdout);
        assert.ok(ioParsed.findings.some((f) => f.vector === 'scan-io-error'));
      } finally {
        fs.chmodSync(blockedDir, 0o755);
      }
    }
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
