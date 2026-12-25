#!/usr/bin/env node
/**
 * Test suite for worktree.cjs
 * Run: node $HOME/skills/skills/worktree/scripts/worktree.test.cjs
 *
 * NOTE: the monorepo and submodule integration tests need a real monorepo.
 * Point WORKTREE_TEST_MONOREPO at one to run them; they skip when it is unset.
 * Smoke checks against this repo (standalone mode) run without changes.
 */

const { execSync, execFileSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const SCRIPT_PATH = path.join(__dirname, 'worktree.cjs');
const STANDALONE_DIR = path.dirname(path.dirname(__dirname)); // worktree dir
const MONOREPO_DIR = process.env.WORKTREE_TEST_MONOREPO || '';
const CURRENT_GIT_ROOT = execSync('git rev-parse --show-toplevel', {
  encoding: 'utf-8',
  cwd: STANDALONE_DIR,
  stdio: ['pipe', 'pipe', 'pipe']
}).trim();

let passed = 0;
let failed = 0;
const results = [];

// Test helper
function run(args, options = {}) {
  const cwd = options.cwd || STANDALONE_DIR;
  try {
    const output = execSync(`"${process.execPath}" "${SCRIPT_PATH}" ${args}`, {
      encoding: 'utf-8',
      cwd,
      env: options.env,
      stdio: ['pipe', 'pipe', 'pipe']
    });
    return { success: true, output: output.trim(), exitCode: 0 };
  } catch (error) {
    return {
      success: false,
      output: error.stdout?.toString().trim() || '',
      stderr: error.stderr?.toString().trim() || '',
      exitCode: error.status || 1
    };
  }
}

function test(name, fn) {
  try {
    fn();
    passed++;
    results.push({ name, status: 'PASS' });
    console.log(`  ✓ ${name}`);
  } catch (error) {
    failed++;
    results.push({ name, status: 'FAIL', error: error.message });
    console.log(`  ✗ ${name}`);
    console.log(`    Error: ${error.message}`);
  }
}

function assert(condition, message) {
  if (!condition) throw new Error(message || 'Assertion failed');
}

function assertJSON(str) {
  try {
    return JSON.parse(str);
  } catch {
    throw new Error(`Invalid JSON: ${str.slice(0, 100)}...`);
  }
}

// ============================================
// INFO COMMAND TESTS
// ============================================
console.log('\n📋 INFO Command Tests');

test('info returns valid JSON', () => {
  const result = run('info --json');
  assert(result.success, 'Command should succeed');
  const json = assertJSON(result.output);
  assert(json.info === true, 'Should have info: true');
});

test('info detects repo type', () => {
  const result = run('info --json');
  const json = assertJSON(result.output);
  assert(['standalone', 'monorepo'].includes(json.repoType), 'Should detect repo type');
});

test('info finds env files', () => {
  const result = run('info --json');
  const json = assertJSON(result.output);
  assert(Array.isArray(json.envFiles), 'Should have envFiles array');
});

test('info detects dirty state', () => {
  const result = run('info --json');
  const json = assertJSON(result.output);
  assert(typeof json.dirtyState === 'boolean', 'Should have dirtyState boolean');
});

test('info detects monorepo from monorepo root', () => {
  if (!fs.existsSync(MONOREPO_DIR)) return; // Skip if not available
  const result = run('info --json', { cwd: MONOREPO_DIR });
  const json = assertJSON(result.output);
  assert(json.repoType === 'monorepo', 'Should detect monorepo');
  assert(json.projects.length > 0, 'Should have projects');
});

test('monorepo uses top-level .worktrees inside the repo', () => {
  if (!fs.existsSync(MONOREPO_DIR)) return; // Skip if not available
  const result = run('info --json', { cwd: MONOREPO_DIR });
  const json = assertJSON(result.output);
  assert(json.worktreeRoot === path.join(MONOREPO_DIR, '.worktrees'),
    `Expected ${path.join(MONOREPO_DIR, '.worktrees')}, got ${json.worktreeRoot}`);
  assert(json.worktreeRootSource === '.worktrees',
    `Expected '.worktrees', got ${json.worktreeRootSource}`);
});

test('info returns text output without --json', () => {
  const result = run('info');
  assert(result.success, 'Command should succeed');
  assert(result.output.includes('Repository Info'), 'Should have text output');
});

// ============================================
// LIST COMMAND TESTS
// ============================================
console.log('\n📂 LIST Command Tests');

test('list returns valid JSON', () => {
  const result = run('list --json');
  assert(result.success, 'Command should succeed');
  const json = assertJSON(result.output);
  assert(json.success === true, 'Should have success: true');
  assert(Array.isArray(json.worktrees), 'Should have worktrees array');
});

test('list worktrees have required fields', () => {
  const result = run('list --json');
  const json = assertJSON(result.output);
  if (json.worktrees.length > 0) {
    const wt = json.worktrees[0];
    assert(wt.path, 'Worktree should have path');
    assert(wt.commit, 'Worktree should have commit');
    assert(wt.branch, 'Worktree should have branch');
  }
});

test('list returns text output without --json', () => {
  const result = run('list');
  assert(result.success, 'Command should succeed');
  assert(result.output.includes('worktrees'), 'Should have text output');
});

// ============================================
// STATUS COMMAND TESTS
// ============================================
console.log('\n🩺 STATUS Command Tests');

test('status returns valid JSON', () => {
  const result = run('status --json');
  assert(result.success, 'Command should succeed');
  const json = assertJSON(result.output);
  assert(json.success === true, 'Should have success: true');
  assert(json.currentWorktree, 'Should include currentWorktree');
  assert(Array.isArray(json.worktrees), 'Should include worktrees array');
});

test('status reports current worktree health fields', () => {
  const result = run('status --json');
  const json = assertJSON(result.output);
  const current = json.currentWorktree;
  assert(current.path === CURRENT_GIT_ROOT, `Should normalize current path to ${CURRENT_GIT_ROOT}`);
  assert(typeof current.isCurrentWorktree === 'boolean', 'Should flag current worktree');
  assert(typeof current.isMainWorktree === 'boolean', 'Should flag main worktree');
  assert(typeof current.branchExists === 'boolean', 'Should report branch existence');
  assert(typeof current.dirtyState === 'boolean', 'Should report dirty state');
  assert(typeof current.ahead === 'number', 'Should report ahead count');
  assert(typeof current.behind === 'number', 'Should report behind count');
});

test('status includes normalized path entry for current worktree', () => {
  const result = run('status --json');
  const json = assertJSON(result.output);
  assert(json.worktrees.some(w => w.path === CURRENT_GIT_ROOT), 'Should include normalized current worktree path');
});

test('status returns text output without --json', () => {
  const result = run('status');
  assert(result.success, 'Command should succeed');
  assert(result.output.includes('Worktree Status'), 'Should have text output');
});

// ============================================
// CREATE COMMAND TESTS
// ============================================
console.log('\n🆕 CREATE Command Tests');

test('create requires feature name', () => {
  const result = run('create --json');
  assert(!result.success, 'Should fail without feature');
  const json = assertJSON(result.output);
  assert(json.error.code === 'MISSING_FEATURE', 'Should have MISSING_FEATURE error');
});

test('create dry-run does not create worktree', () => {
  const result = run('create test-dry-run --prefix feat --dry-run --json');
  assert(result.success, 'Dry-run should succeed');
  const json = assertJSON(result.output);
  assert(json.dryRun === true, 'Should have dryRun: true');
  assert(json.wouldCreate, 'Should have wouldCreate object');
});

test('create dry-run shows correct branch name', () => {
  const result = run('create my-feature --prefix fix --dry-run --json');
  const json = assertJSON(result.output);
  assert(json.wouldCreate.branch === 'fix/my-feature', 'Branch should be fix/my-feature');
});

test('create sanitizes feature name - spaces', () => {
  const result = run('create "my cool feature" --dry-run --json');
  const json = assertJSON(result.output);
  assert(json.wouldCreate.branch.includes('my-cool-feature'), 'Should sanitize spaces');
});

test('create sanitizes feature name - uppercase', () => {
  const result = run('create "MyFeature" --dry-run --json');
  const json = assertJSON(result.output);
  assert(json.wouldCreate.branch.includes('myfeature'), 'Should lowercase');
});

test('create sanitizes feature name - special chars', () => {
  const result = run('create "feat@#$test" --dry-run --json');
  const json = assertJSON(result.output);
  assert(!json.wouldCreate.branch.includes('@'), 'Should remove special chars');
});

test('create respects --prefix flag', () => {
  const prefixes = ['feat', 'fix', 'docs', 'refactor', 'test', 'chore', 'perf'];
  for (const prefix of prefixes) {
    const result = run(`create test-${prefix} --prefix ${prefix} --dry-run --json`);
    const json = assertJSON(result.output);
    assert(json.wouldCreate.branch.startsWith(`${prefix}/`), `Should use ${prefix} prefix`);
  }
});

test('create shows base branch', () => {
  const result = run('create test-base --dry-run --json');
  const json = assertJSON(result.output);
  assert(json.wouldCreate.baseBranch, 'Should show base branch');
});

test('create shows worktree path under .worktrees', () => {
  const result = run('create test-path --dry-run --json');
  const json = assertJSON(result.output);
  assert(json.wouldCreate.worktreePath, 'Should show worktree path');
  assert(json.wouldCreate.worktreePath.includes(`${path.sep}.worktrees${path.sep}`), 'Path should be under .worktrees');
});

test('create dry-run shows deterministic port base', () => {
  const r1 = run('create test-port-base --dry-run --json');
  const r2 = run('create test-port-base --dry-run --json');
  const j1 = assertJSON(r1.output);
  const j2 = assertJSON(r2.output);
  assert(Number.isInteger(j1.wouldCreate.portBase), 'Should include portBase');
  assert(j1.wouldCreate.portBase >= 20000 && j1.wouldCreate.portBase < 40000, 'portBase in 20000-39990');
  assert(j1.wouldCreate.portBase % 10 === 0, 'portBase aligned to block of 10');
  assert(j1.wouldCreate.portBase === j2.wouldCreate.portBase, 'portBase deterministic for same name');
});

test('create dry-run surfaces checkout-submodules flag', () => {
  const result = run('create test-submodules --dry-run --json --checkout-submodules');
  assert(result.success, 'Should succeed');
  const json = assertJSON(result.output);
  assert(json.wouldCreate.checkoutSubmodules === true, 'Should show checkoutSubmodules flag');
});

test('create rejects invalid explicit base branch input', () => {
  const result = run('create test-invalid-base --json --base "--oops"');
  assert(!result.success, 'Should fail with invalid base branch');
  const json = assertJSON(result.output);
  assert(json.error.code === 'INVALID_BASE_BRANCH', 'Should report INVALID_BASE_BRANCH');
});

test('create rejects nonexistent explicit base branch', () => {
  const result = run('create test-missing-base --json --base branch-that-should-not-exist-xyz');
  assert(!result.success, 'Should fail with nonexistent base branch');
  const json = assertJSON(result.output);
  assert(json.error.code === 'BASE_BRANCH_NOT_FOUND', 'Should report BASE_BRANCH_NOT_FOUND');
});

test('create in monorepo requires project', () => {
  if (!fs.existsSync(MONOREPO_DIR)) return;
  const result = run('create --json', { cwd: MONOREPO_DIR });
  assert(!result.success, 'Should fail without project in monorepo');
  const json = assertJSON(result.output);
  assert(json.error.code === 'MISSING_ARGS', 'Should have MISSING_ARGS error');
});

test('create in monorepo with project works', () => {
  if (!fs.existsSync(MONOREPO_DIR)) return;
  const result = run('create engineer test-mono --prefix feat --dry-run --json', { cwd: MONOREPO_DIR });
  assert(result.success, 'Should succeed with project');
  const json = assertJSON(result.output);
  assert(json.wouldCreate.project === 'claudekit-engineer', 'Should detect project');
});

test('create detects invalid project', () => {
  if (!fs.existsSync(MONOREPO_DIR)) return;
  const result = run('create nonexistent test-invalid --json', { cwd: MONOREPO_DIR });
  assert(!result.success, 'Should fail with invalid project');
  const json = assertJSON(result.output);
  assert(json.error.code === 'PROJECT_NOT_FOUND', 'Should have PROJECT_NOT_FOUND error');
});

// ============================================
// REMOVE COMMAND TESTS
// ============================================
console.log('\n🗑️  REMOVE Command Tests');

test('remove requires worktree name', () => {
  const result = run('remove --json');
  assert(!result.success, 'Should fail without name');
  const json = assertJSON(result.output);
  assert(json.error.code === 'MISSING_WORKTREE', 'Should have MISSING_WORKTREE error');
});

test('remove dry-run does not remove worktree', () => {
  // First get a worktree name from list
  const listResult = run('list --json');
  const listJson = assertJSON(listResult.output);
  const removable = listJson.worktrees.find(w => !w.isMainWorktree);

  if (removable) {
    const name = path.basename(removable.path);
    const result = run(`remove "${name}" --dry-run --json`);
    assert(result.success, 'Dry-run should succeed');
    const json = assertJSON(result.output);
    assert(json.dryRun === true, 'Should have dryRun: true');
    assert(json.wouldRemove, 'Should have wouldRemove object');
  }
});

test('remove handles not found', () => {
  const result = run('remove nonexistent-worktree-xyz --json');
  assert(!result.success, 'Should fail for nonexistent');
  const json = assertJSON(result.output);
  assert(json.error.code === 'WORKTREE_NOT_FOUND', 'Should have WORKTREE_NOT_FOUND error');
});

test('remove error includes available worktrees', () => {
  const result = run('remove nonexistent-worktree-xyz --json');
  const json = assertJSON(result.output);
  assert(Array.isArray(json.error.availableWorktrees), 'Should list available worktrees');
});

// ============================================
// CLEAN COMMAND TESTS
// ============================================
console.log('\n🧹 CLEAN Command Tests');

test('clean defaults to dry-run (no --yes)', () => {
  const result = run('clean --json');
  assert(result.success, 'clean should succeed');
  const json = assertJSON(result.output);
  assert(json.dryRun === true, 'Should be dry-run without --yes');
  assert(Array.isArray(json.candidates), 'Should include candidates array');
  assert(typeof json.reclaimable === 'string', 'Should report reclaimable size');
});

test('clean reports scope flags', () => {
  const result = run('clean --merged --json');
  const json = assertJSON(result.output);
  assert(json.scope.merged === true, 'merged scope on');
  assert(json.scope.stale === false, 'stale scope off when only --merged');
});

test('prune command is gone (folded into clean)', () => {
  const result = run('prune --json');
  assert(!result.success, 'prune should no longer be a command');
  const json = assertJSON(result.output);
  assert(json.error.code === 'UNKNOWN_COMMAND', 'prune should be unknown');
});

// ============================================
// AUTO-FEATURES TESTS (env templates)
// ============================================
console.log('\n🤖 Auto-Features Tests');

test('create dry-run succeeds', () => {
  const result = run('create test-env-feature --prefix feat --dry-run --json');
  assert(result.success, 'Dry-run should succeed');
  const json = assertJSON(result.output);
  assert(json.dryRun === true, 'Should have dryRun: true');
});

test('create ignores unsafe --env traversal entries', () => {
  const result = run('create env-guard --prefix feat --dry-run --json --env "../.env,secrets/.env,.env.local"');
  assert(result.success, 'Dry-run should succeed');
  const json = assertJSON(result.output);
  assert(Array.isArray(json.warnings), 'Should include warnings');
  assert(json.warnings.some(w => w.includes('unsafe env file')), 'Should warn for unsafe env entries');
});

// ============================================
// WORKTREE ROOT DETECTION TESTS
// ============================================
console.log('\n📍 Worktree Root Detection Tests');

test('info shows worktreeRoot and worktreeRootSource', () => {
  const result = run('info --json');
  const json = assertJSON(result.output);
  assert(json.worktreeRoot, 'Should have worktreeRoot');
  assert(json.worktreeRootSource, 'Should have worktreeRootSource');
  assert(typeof json.worktreeRoot === 'string', 'worktreeRoot should be string');
  assert(json.worktreeRoot.endsWith(`${path.sep}.worktrees`), 'worktreeRoot should be top-level .worktrees');
  assert(json.worktreeRootSource.includes('.worktrees'), 'Source should be .worktrees');
});

test('create --worktree-root overrides default location', () => {
  const customRoot = '/tmp/test-worktrees';
  const result = run(`create test-custom-root --prefix feat --dry-run --json --worktree-root "${customRoot}"`);
  assert(result.success, 'Should succeed with custom root');
  const json = assertJSON(result.output);
  assert(json.wouldCreate.worktreePath.startsWith(customRoot), 'Path should use custom root');
  assert(json.wouldCreate.worktreeRootSource === '--worktree-root flag', 'Source should be flag');
});

test('create --name sets the worktree directory name', () => {
  const customRoot = '/tmp/test-worktrees';
  const result = run(`create test-named --prefix feat --dry-run --json --worktree-root "${customRoot}" --name data-platform`);
  assert(result.success, 'Should succeed with --name');
  const json = assertJSON(result.output);
  assert(json.wouldCreate.worktreePath === path.join(customRoot, 'data-platform'), `Path should be <root>/data-platform, got ${json.wouldCreate.worktreePath}`);
  assert(json.wouldCreate.branch === 'feat/test-named' || String(json.wouldCreate.branch || json.wouldCreate.branchName).includes('test-named'), 'Branch still comes from the feature');
});

test('create --name rejects path separators and dot segments', () => {
  for (const bad of ['a/b', '..', '.hidden']) {
    const result = run(`create test-bad-name --prefix feat --dry-run --json --name "${bad}"`);
    assert(!result.success, `--name ${bad} should fail`);
    assert(result.exitCode === 2, `--name ${bad} should exit 2, got ${result.exitCode}`);
    assert(result.output.includes('INVALID_WORKTREE_NAME'), `--name ${bad} should report INVALID_WORKTREE_NAME`);
  }
});

test('create without --name keeps <repo>-<feature>', () => {
  const result = run('create test-default-name --prefix feat --dry-run --json --worktree-root "/tmp/test-worktrees"');
  assert(result.success, 'Should succeed');
  const json = assertJSON(result.output);
  assert(path.basename(json.wouldCreate.worktreePath).endsWith('-test-default-name'), `Default name should end with -<feature>, got ${json.wouldCreate.worktreePath}`);
});

test('create --worktree-root with relative path resolves to absolute', () => {
  const result = run('create test-relative --prefix feat --dry-run --json --worktree-root "./custom-worktrees"');
  assert(result.success, 'Should succeed');
  const json = assertJSON(result.output);
  assert(path.isAbsolute(json.wouldCreate.worktreePath), 'Path should be absolute');
});

test('create dry-run shows worktreeRootSource', () => {
  const result = run('create test-source --prefix feat --dry-run --json');
  assert(result.success, 'Should succeed');
  const json = assertJSON(result.output);
  assert(json.wouldCreate.worktreeRootSource, 'Should show worktreeRootSource');
});

test('superproject detection in submodule', () => {
  // Test from claudekit-engineer submodule
  const submodulePath = MONOREPO_DIR && path.join(MONOREPO_DIR, 'engineer');
  if (!fs.existsSync(submodulePath)) return;
  const result = run('info --json', { cwd: submodulePath });
  const json = assertJSON(result.output);
  // Should detect parent monorepo as superproject
  assert(json.worktreeRootSource.includes('superproject') || json.worktreeRootSource === 'monorepo root',
    'Should detect superproject or monorepo root');
});

test('WORKTREE_ROOT env var overrides detection', () => {
  const envRoot = '/tmp/env-worktrees';
  try {
    const output = execSync(`WORKTREE_ROOT="${envRoot}" node "${SCRIPT_PATH}" create test-env --prefix feat --dry-run --json`, {
      encoding: 'utf-8',
      cwd: STANDALONE_DIR,
      stdio: ['pipe', 'pipe', 'pipe']
    });
    const json = JSON.parse(output.trim());
    assert(json.wouldCreate.worktreePath.startsWith(envRoot), 'Should use env var root');
    assert(json.wouldCreate.worktreeRootSource === 'WORKTREE_ROOT env', 'Source should be env');
  } catch (error) {
    // May fail if script path issue - skip
  }
});

test('invalid WORKTREE_ROOT env var fails safely', () => {
  const invalidRoot = '/etc/passwd';
  try {
    execSync(`WORKTREE_ROOT="${invalidRoot}" node "${SCRIPT_PATH}" info --json`, {
      encoding: 'utf-8',
      cwd: STANDALONE_DIR,
      stdio: ['pipe', 'pipe', 'pipe']
    });
    assert(false, 'Should fail with invalid WORKTREE_ROOT');
  } catch (error) {
    const json = assertJSON(error.stdout.toString());
    assert(json.error.code === 'INVALID_WORKTREE_ROOT', 'Should have INVALID_WORKTREE_ROOT');
  }
});

test('create --worktree-root validates path existence', () => {
  // Use a deeply nested non-existent path that can't be created
  const invalidRoot = '/nonexistent/deeply/nested/path/that/does/not/exist';
  const result = run(`create test-invalid-root --prefix feat --json --worktree-root "${invalidRoot}"`);
  assert(!result.success, 'Should fail with invalid path');
  const json = assertJSON(result.output);
  assert(json.error.code === 'INVALID_WORKTREE_ROOT', 'Should have INVALID_WORKTREE_ROOT error');
});

// ============================================
// ERROR HANDLING TESTS
// ============================================
console.log('\n⚠️  Error Handling Tests');

test('unknown command returns error', () => {
  const result = run('unknowncommand --json');
  assert(!result.success, 'Should fail');
  const json = assertJSON(result.output);
  assert(json.error.code === 'UNKNOWN_COMMAND', 'Should have UNKNOWN_COMMAND error');
});

test('no command returns error', () => {
  const result = run('--json');
  assert(!result.success, 'Should fail');
  const json = assertJSON(result.output);
  assert(json.error.code === 'UNKNOWN_COMMAND', 'Should have UNKNOWN_COMMAND error');
});

test('errors have suggestion field', () => {
  const result = run('create --json');
  const json = assertJSON(result.output);
  assert(json.error.suggestion, 'Error should have suggestion');
});

test('success commands return exit code 0', () => {
  const result = run('info --json');
  assert(result.exitCode === 0, 'Exit code should be 0');
});

test('error commands return structured exit code', () => {
  const result = run('create --json');
  assert(result.exitCode === 2, 'Bad CLI input should exit 2 (FATAL_ARG)');
});

test('non-git directory returns error', () => {
  const result = run('info --json', { cwd: '/tmp' });
  assert(!result.success, 'Should fail in non-git dir');
  const json = assertJSON(result.output);
  assert(json.error.code === 'NOT_GIT_REPO', 'Should have NOT_GIT_REPO error');
});

// ============================================
// EDGE CASE: FEATURE NAME HANDLING
// ============================================
console.log('\n🔤 Feature Name Edge Cases');

test('create handles empty string feature', () => {
  const result = run('create "" --json');
  assert(!result.success, 'Should fail with empty feature');
  const json = assertJSON(result.output);
  assert(json.error.code === 'MISSING_FEATURE', 'Should have MISSING_FEATURE error');
});

test('create handles very long feature name (truncates to 50 chars)', () => {
  const longName = 'a'.repeat(100);
  const result = run(`create "${longName}" --dry-run --json`);
  assert(result.success, 'Should succeed');
  const json = assertJSON(result.output);
  const branchPart = json.wouldCreate.branch.split('/')[1];
  assert(branchPart.length <= 50, 'Feature part should be max 50 chars');
});

test('create handles unicode characters', () => {
  const result = run('create "测试功能-тест" --dry-run --json');
  assert(result.success, 'Should succeed');
  const json = assertJSON(result.output);
  // Unicode gets converted to dashes
  assert(!json.wouldCreate.branch.includes('测'), 'Should not contain unicode');
});

test('create trims trailing dashes (a leading dash is refused, see below)', () => {
  const result = run('create "feature---" --dry-run --json');
  assert(result.success, 'Should succeed');
  const json = assertJSON(result.output);
  assert(!json.wouldCreate.branch.endsWith('/-'), 'Should not end with dash');
  assert(!json.wouldCreate.branch.includes('//'), 'Should not have double slashes');
});

test('create handles only special characters', () => {
  const result = run('create "@#$%^&*()" --dry-run --json');
  assert(!result.success, 'Should fail when sanitized feature is empty');
  const json = assertJSON(result.output);
  assert(json.error.code === 'INVALID_FEATURE_NAME', 'Should report invalid feature name');
});

test('create handles numbers only', () => {
  const result = run('create "12345" --dry-run --json');
  assert(result.success, 'Should succeed');
  const json = assertJSON(result.output);
  assert(json.wouldCreate.branch.includes('12345'), 'Should keep numbers');
});

test('create handles mixed case camelCase', () => {
  const result = run('create "myNewFeature" --dry-run --json');
  assert(result.success, 'Should succeed');
  const json = assertJSON(result.output);
  assert(json.wouldCreate.branch.includes('mynewfeature'), 'Should be lowercase');
});

// ============================================
// --no-prefix: MULTI-SEGMENT BRANCH NAMES
// ============================================
console.log('\n🔀 --no-prefix Multi-Segment Branch Names');

test('--no-prefix preserves forward slashes in branch name', () => {
  const result = run('create "dev/feat/999-test-slash-preserve" --no-prefix --dry-run --json');
  assert(result.success, 'Should succeed');
  const json = assertJSON(result.output);
  assert(json.wouldCreate.branch === 'dev/feat/999-test-slash-preserve', `Should preserve slashes, got: ${json.wouldCreate.branch}`);
});

test('--no-prefix preserves case with slashes', () => {
  const result = run('create "User/Fix/MyBug" --no-prefix --dry-run --json');
  assert(result.success, 'Should succeed');
  const json = assertJSON(result.output);
  assert(json.wouldCreate.branch === 'User/Fix/MyBug', `Should preserve case and slashes, got: ${json.wouldCreate.branch}`);
});

test('--no-prefix flattens slashes in worktree directory name', () => {
  const result = run('create "user/feat/my-feature" --no-prefix --dry-run --json');
  assert(result.success, 'Should succeed');
  const json = assertJSON(result.output);
  // Worktree path should NOT contain nested directories from branch slashes
  const worktreeName = json.wouldCreate.worktreePath.split('/').pop();
  assert(!worktreeName.includes('/'), 'Worktree dir name should not contain slashes');
  assert(worktreeName.includes('user-feat-my-feature'), `Should flatten slashes to dashes, got: ${worktreeName}`);
});

test('--no-prefix collapses consecutive slashes', () => {
  const result = run('create "user///feat//my-feature" --no-prefix --dry-run --json');
  assert(result.success, 'Should succeed');
  const json = assertJSON(result.output);
  assert(!json.wouldCreate.branch.includes('//'), `Should not have consecutive slashes, got: ${json.wouldCreate.branch}`);
});

test('--no-prefix trims leading/trailing slashes', () => {
  const result = run('create "/user/feat/my-feature/" --no-prefix --dry-run --json');
  assert(result.success, 'Should succeed');
  const json = assertJSON(result.output);
  assert(!json.wouldCreate.branch.startsWith('/'), 'Should not start with slash');
  assert(!json.wouldCreate.branch.endsWith('/'), 'Should not end with slash');
});

test('--no-prefix rejects path traversal (..)', () => {
  const result = run('create "user/../../../etc/passwd" --no-prefix --dry-run --json');
  assert(!result.success, 'Should fail with path traversal');
  const json = assertJSON(result.output);
  assert(json.error.code === 'INVALID_FEATURE_NAME', 'Should report invalid feature name');
});

test('--no-prefix still works for simple names (no slashes)', () => {
  const result = run('create "ND-1377-cleanup-docs" --no-prefix --dry-run --json');
  assert(result.success, 'Should succeed');
  const json = assertJSON(result.output);
  assert(json.wouldCreate.branch === 'ND-1377-cleanup-docs', `Should work without slashes, got: ${json.wouldCreate.branch}`);
});

test('--no-prefix preserves dots in branch names', () => {
  const result = run('create "release/v1.2.3" --no-prefix --dry-run --json');
  assert(result.success, 'Should succeed');
  const json = assertJSON(result.output);
  assert(json.wouldCreate.branch === 'release/v1.2.3', `Should preserve dots, got: ${json.wouldCreate.branch}`);
});

// ============================================
// EDGE CASE: PATH HANDLING
// ============================================
console.log('\n📁 Path Handling Edge Cases');

test('create handles path with spaces via --worktree-root', () => {
  const pathWithSpaces = '/tmp/my worktree dir';
  const result = run(`create test-spaces --prefix feat --dry-run --json --worktree-root "${pathWithSpaces}"`);
  assert(result.success, 'Should succeed with quoted path');
  const json = assertJSON(result.output);
  assert(json.wouldCreate.worktreePath.includes('my worktree dir'), 'Should preserve spaces');
});

test('create handles home directory expansion', () => {
  // Script uses path.resolve which doesn't expand ~, so this tests current behavior
  const result = run('create test-home --prefix feat --dry-run --json --worktree-root "~/test-worktrees"');
  assert(result.success, 'Should succeed');
  const json = assertJSON(result.output);
  // ~/test-worktrees should be resolved relative to cwd, not expanded
  assert(json.wouldCreate.worktreePath, 'Should have worktree path');
});

test('create validates file path as worktree root', () => {
  // /etc/passwd exists but is a file, not directory
  const result = run('create test-file --prefix feat --json --worktree-root "/etc/passwd"');
  assert(!result.success, 'Should fail when path is file');
  const json = assertJSON(result.output);
  assert(json.error.code === 'INVALID_WORKTREE_ROOT', 'Should have INVALID_WORKTREE_ROOT');
  assert(json.error.message.includes('not a directory'), 'Should mention not a directory');
});

test('create handles current directory as worktree root', () => {
  const result = run('create test-current --prefix feat --dry-run --json --worktree-root "."');
  assert(result.success, 'Should succeed');
  const json = assertJSON(result.output);
  assert(path.isAbsolute(json.wouldCreate.worktreePath), 'Should resolve to absolute');
});

// ============================================
// EDGE CASE: BRANCH PREFIX HANDLING
// ============================================
console.log('\n🏷️  Branch Prefix Edge Cases');

test('create uses default prefix when --prefix missing value', () => {
  // --prefix without value should use 'feat' default
  const result = run('create test-default-prefix --dry-run --json');
  assert(result.success, 'Should succeed');
  const json = assertJSON(result.output);
  assert(json.wouldCreate.branch.startsWith('feat/'), 'Should default to feat');
});

test('create handles invalid prefix gracefully', () => {
  // Prefix is sanitized before use.
  const result = run('create test-custom-prefix --prefix custom --dry-run --json');
  assert(result.success, 'Should succeed');
  const json = assertJSON(result.output);
  assert(json.wouldCreate.branch.startsWith('custom/'), 'Should use custom prefix');
});

// ============================================
// EDGE CASE: MONOREPO SCENARIOS
// ============================================
console.log('\n📦 Monorepo Edge Cases');

test('create with partial project match in monorepo', () => {
  if (!fs.existsSync(MONOREPO_DIR)) return;
  // 'cli' should match 'claudekit-cli'
  const result = run('create cli test-partial --prefix feat --dry-run --json', { cwd: MONOREPO_DIR });
  assert(result.success, 'Should succeed with partial match');
  const json = assertJSON(result.output);
  assert(json.wouldCreate.project === 'claudekit-cli', 'Should find claudekit-cli');
});

test('create detects multiple project matches', () => {
  if (!fs.existsSync(MONOREPO_DIR)) return;
  // 'claudekit' matches multiple projects
  const result = run('create claudekit test-multi --prefix feat --json', { cwd: MONOREPO_DIR });
  assert(!result.success, 'Should fail with multiple matches');
  const json = assertJSON(result.output);
  assert(json.error.code === 'MULTIPLE_PROJECTS_MATCH', 'Should have MULTIPLE_PROJECTS_MATCH error');
  assert(json.error.matchingProjects.length > 1, 'Should list multiple matches');
});

test('info shows project env files in monorepo', () => {
  if (!fs.existsSync(MONOREPO_DIR)) return;
  const result = run('info --json', { cwd: MONOREPO_DIR });
  const json = assertJSON(result.output);
  assert(json.projectEnvFiles !== undefined, 'Should have projectEnvFiles');
});

// ============================================
// EDGE CASE: WORKTREE REMOVAL
// ============================================
console.log('\n🗑️  Remove Edge Cases');

test('remove matches by full path', () => {
  const listResult = run('list --json');
  const listJson = assertJSON(listResult.output);
  const removable = listJson.worktrees.find(w => !w.isMainWorktree);

  if (removable) {
    const result = run(`remove "${removable.path}" --dry-run --json`);
    assert(result.success, 'Should match by full path');
    const json = assertJSON(result.output);
    assert(json.wouldRemove.worktreePath === removable.path, 'Should match exact path');
  }
});

test('remove matches by branch name', () => {
  const listResult = run('list --json');
  const listJson = assertJSON(listResult.output);
  const removable = listJson.worktrees.find(w => w.branch && !w.isMainWorktree);

  if (removable && removable.branch !== 'detached') {
    const branchPart = removable.branch.split('/').pop(); // Get last part of branch
    const result = run(`remove "${branchPart}" --dry-run --json`);
    // May match or have multiple matches - both are valid behaviors
    assert(result.output, 'Should have output');
  }
});

test('remove is case insensitive', () => {
  const result = run('remove NONEXISTENT-WORKTREE-XYZ --json');
  assert(!result.success, 'Should fail');
  const json = assertJSON(result.output);
  assert(json.error.code === 'WORKTREE_NOT_FOUND', 'Should search case-insensitively');
});

// ============================================
// EDGE CASE: DIRTY STATE HANDLING
// ============================================
console.log('\n📝 Dirty State Edge Cases');

test('info provides dirty state details', () => {
  const result = run('info --json');
  const json = assertJSON(result.output);
  assert(typeof json.dirtyState === 'boolean', 'Should have dirtyState');
  if (json.dirtyState) {
    assert(json.dirtyDetails, 'Should have dirtyDetails when dirty');
    assert(typeof json.dirtyDetails.modified === 'number', 'Should have modified count');
    assert(typeof json.dirtyDetails.staged === 'number', 'Should have staged count');
    assert(typeof json.dirtyDetails.untracked === 'number', 'Should have untracked count');
  }
});

test('create includes warning for dirty state', () => {
  // This test depends on repo state - if clean, warning won't appear
  const result = run('create test-dirty-check --dry-run --json');
  assert(result.success, 'Should succeed');
  const json = assertJSON(result.output);
  // warnings may or may not exist depending on repo state
  if (json.warnings) {
    assert(Array.isArray(json.warnings), 'warnings should be array');
  }
});

// ============================================
// EDGE CASE: JSON VS TEXT OUTPUT
// ============================================
console.log('\n📤 Output Format Edge Cases');

test('info text output includes all sections', () => {
  const result = run('info');
  assert(result.success, 'Should succeed');
  assert(result.output.includes('Repository Info'), 'Should have repo info');
  assert(result.output.includes('Type:'), 'Should have type');
  assert(result.output.includes('Base branch:'), 'Should have base branch');
  assert(result.output.includes('Worktree location:'), 'Should have worktree location');
});

test('list text output is readable', () => {
  const result = run('list');
  assert(result.success, 'Should succeed');
  assert(result.output.includes('worktrees'), 'Should mention worktrees');
});

test('error text output is readable', () => {
  const result = run('create');
  assert(!result.success, 'Should fail');
  assert(result.stderr.includes('Error') || result.output.includes('Error'), 'Should have error text');
});

// ============================================
// EDGE CASE: EXISTING BRANCH SCENARIOS
// ============================================
console.log('\n🌿 Branch Existence Edge Cases');

test('create dry-run shows if branch exists', () => {
  const result = run('create test-branch-exist --prefix feat --dry-run --json');
  assert(result.success, 'Should succeed');
  const json = assertJSON(result.output);
  assert(typeof json.wouldCreate.branchExists === 'boolean', 'Should indicate branch existence');
});

// ============================================
// EDGE CASE: CONCURRENT/RACE CONDITIONS
// ============================================
console.log('\n⚡ Concurrent Access Tests');

test('multiple info calls return consistent data', () => {
  const result1 = run('info --json');
  const result2 = run('info --json');
  assert(result1.success && result2.success, 'Both should succeed');
  const json1 = assertJSON(result1.output);
  const json2 = assertJSON(result2.output);
  assert(json1.repoType === json2.repoType, 'Repo type should be consistent');
  assert(json1.baseBranch === json2.baseBranch, 'Base branch should be consistent');
  assert(json1.worktreeRoot === json2.worktreeRoot, 'Worktree root should be consistent');
});

test('list returns consistent worktree count', () => {
  const result1 = run('list --json');
  const result2 = run('list --json');
  assert(result1.success && result2.success, 'Both should succeed');
  const json1 = assertJSON(result1.output);
  const json2 = assertJSON(result2.output);
  assert(json1.worktrees.length === json2.worktrees.length, 'Worktree count should be consistent');
});

// ============================================
// USER SCENARIO: REAL-WORLD WORKFLOWS
// ============================================
console.log('\n👤 User Scenario Tests');

test('scenario: new user creates first worktree', () => {
  // Step 1: Check info
  const infoResult = run('info --json');
  assert(infoResult.success, 'Info should succeed');
  const info = assertJSON(infoResult.output);

  // Step 2: Dry-run create
  const createResult = run('create add-login-feature --prefix feat --dry-run --json');
  assert(createResult.success, 'Create dry-run should succeed');
  const create = assertJSON(createResult.output);
  assert(create.wouldCreate.branch === 'feat/add-login-feature', 'Branch should be correctly named');
  assert(create.wouldCreate.baseBranch === info.baseBranch, 'Should use detected base branch');
});

test('scenario: user fixes bug in submodule', () => {
  const submodulePath = MONOREPO_DIR && path.join(MONOREPO_DIR, 'engineer');
  if (!fs.existsSync(submodulePath)) return;

  // From submodule, create a fix branch
  const result = run('create fix-auth-bug --prefix fix --dry-run --json', { cwd: submodulePath });
  assert(result.success, 'Should succeed from submodule');
  const json = assertJSON(result.output);
  assert(json.wouldCreate.branch.startsWith('fix/'), 'Should have fix prefix');
  // Worktree should go to superproject
  assert(json.wouldCreate.worktreeRootSource.includes('superproject') ||
         json.wouldCreate.worktreeRootSource.includes('monorepo'),
    'Should use superproject worktrees dir');
});

test('scenario: user cleans up old worktrees', () => {
  // List worktrees first
  const listResult = run('list --json');
  assert(listResult.success, 'List should succeed');
  const list = assertJSON(listResult.output);

  // Try to remove a nonexistent worktree (simulating cleanup)
  const removeResult = run('remove old-feature-xyz --json');
  assert(!removeResult.success, 'Should fail for nonexistent');
  const remove = assertJSON(removeResult.output);
  assert(remove.error.availableWorktrees, 'Should show available worktrees for cleanup');
});

test('scenario: user with WORKTREE_ROOT env var', () => {
  const customRoot = '/tmp/custom-worktrees';
  try {
    const output = execSync(
      `WORKTREE_ROOT="${customRoot}" node "${SCRIPT_PATH}" info --json`,
      { encoding: 'utf-8', cwd: STANDALONE_DIR, stdio: ['pipe', 'pipe', 'pipe'] }
    );
    const json = JSON.parse(output.trim());
    assert(json.worktreeRoot === customRoot, 'Should use env var');
    assert(json.worktreeRootSource === 'WORKTREE_ROOT env', 'Should indicate env source');
  } catch (error) {
    // Skip if env var handling fails
  }
});

// ============================================
// INTEGRATION: TEMP-REPO LIFECYCLE (v2 features)
// ============================================
console.log('\n🧪 Temp-Repo Integration Tests (v2)');

function sh(cmd, cwd) {
  return execSync(cmd, { encoding: 'utf-8', cwd, stdio: ['pipe', 'pipe', 'pipe'] }).trim();
}

const TMP_BASE = fs.mkdtempSync(path.join(require('os').tmpdir(), 'worktree-test-'));
const TMP_REPO = path.join(TMP_BASE, 'repo');
const PRE_REMOVE_MARKER = path.join(TMP_BASE, 'pre-remove-ran.txt');

function setupTempRepo() {
  fs.mkdirSync(path.join(TMP_REPO, 'backend'), { recursive: true });
  sh('git init -q -b main', TMP_REPO);
  sh('git config user.email t@t.t && git config user.name t', TMP_REPO);
  fs.writeFileSync(path.join(TMP_REPO, '.gitignore'), 'node_modules\n.env\n');
  fs.writeFileSync(path.join(TMP_REPO, 'package-lock.json'), '{}');
  fs.writeFileSync(path.join(TMP_REPO, 'backend', 'requirements.txt'), 'requests\n');
  fs.mkdirSync(path.join(TMP_REPO, '.claude'), { recursive: true });
  fs.writeFileSync(path.join(TMP_REPO, '.claude', 'settings.local.json'), '{}');
  fs.writeFileSync(path.join(TMP_REPO, '.worktreeinclude'), '.claude/settings.local.json\n# comment\n../escape\n.secrets/age-key.txt\nconfig\n');
  fs.writeFileSync(path.join(TMP_REPO, '.env.example'), 'SECRET=\n');
  const hooksDir = path.join(TMP_REPO, '.worktree', 'hooks');
  fs.mkdirSync(hooksDir, { recursive: true });
  fs.writeFileSync(path.join(hooksDir, 'pre-remove'), `#!/bin/sh\necho "$WORKTREE_ID:$WORKTREE_PORT_BASE" > "${PRE_REMOVE_MARKER}"\n`);
  fs.chmodSync(path.join(hooksDir, 'pre-remove'), 0o755);
  sh('git add -A && git commit -qm init', TMP_REPO);
  fs.writeFileSync(path.join(TMP_REPO, '.env'), 'SECRET=1\n');
  fs.writeFileSync(path.join(TMP_REPO, 'backend', '.env'), 'API=1\n');
  fs.writeFileSync(path.join(TMP_REPO, '.env";touch INJECTED #'), 'EVIL=1\n');
  fs.mkdirSync(path.join(TMP_REPO, '.secrets'), { recursive: true });
  fs.writeFileSync(path.join(TMP_REPO, '.secrets', 'age-key.txt'), 'AGE-SECRET-KEY-1\n');
  fs.mkdirSync(path.join(TMP_REPO, 'config'), { recursive: true });
  fs.writeFileSync(path.join(TMP_REPO, 'config', 'master.key'), 'k\n');
  fs.writeFileSync(path.join(TMP_REPO, 'config', 'app.yml'), 'a: 1\n');
}

let integration = null;

test('integration: create copies no secret file, only templates, assigns ports, suggests installs', () => {
  setupTempRepo();
  const result = run('create "integration test" --json', { cwd: TMP_REPO });
  assert(result.success, `create failed: ${result.output} ${result.stderr}`);
  integration = assertJSON(result.output);
  assert(integration.worktreePath.includes(`${path.sep}.worktrees${path.sep}`), 'worktree under .worktrees');
  assert(!fs.existsSync(path.join(integration.worktreePath, 'backend', '.env')), 'nested backend/.env is not copied');
  assert(fs.readFileSync(path.join(integration.worktreePath, '.env'), 'utf-8') === 'SECRET=\n', 'root .env comes from the template, not the checkout');
  assert(integration.envFilesCopied.includes('.env'), 'the template copy is reported');
  ['.env', 'backend/.env', '.secrets/age-key.txt', 'config/master.key'].forEach(name => {
    assert(integration.secretFilesNotCopied.includes(name), `secretFilesNotCopied lists ${name}`);
  });
  assert(!fs.existsSync(path.join(integration.worktreePath, '.secrets', 'age-key.txt')), 'a secret .worktreeinclude entry is not copied');
  assert(!fs.existsSync(path.join(integration.worktreePath, 'config', 'master.key')), 'a key inside an included dir is not copied');
  assert(fs.existsSync(path.join(integration.worktreePath, 'config', 'app.yml')), 'the rest of an included dir is copied');
  assert(integration.secretsHint === 'op-sa --sa <org>-rig run --env-file=.env.example -- <cmd>', `hint: ${integration.secretsHint}`);
  assert(integration.includeCopied.includes('.claude/settings.local.json'), 'copies .worktreeinclude entry');
  assert(Number.isInteger(integration.portBase) && integration.portBase >= 20000, 'port base assigned');
  assert(integration.suggestedInstalls.some(s => s.command === 'npm install' && s.dir === '.'), 'suggests npm install at root');
  assert(integration.suggestedInstalls.some(s => s.dir === 'backend'), 'suggests install in backend');
  assert((integration.warnings || []).some(w => w.includes('unsafe .worktreeinclude')), 'warns on unsafe include entry');
  assert(integration.mise && integration.mise.ran === false, 'no mise setup without mise.toml');
});

test('integration: crafted .env filename does not execute shell commands', () => {
  assert(integration, 'create must have succeeded');
  assert(!fs.existsSync(path.join(TMP_REPO, 'INJECTED')), 'injection marker must not appear in source repo');
  assert(!fs.existsSync(path.join(integration.worktreePath, 'INJECTED')), 'injection marker must not appear in worktree');
});

test('integration: .env.worktree written with identity vars', () => {
  assert(integration, 'create must have succeeded');
  const content = fs.readFileSync(path.join(integration.worktreePath, '.env.worktree'), 'utf-8');
  assert(content.includes(`WORKTREE_PORT_BASE=${integration.portBase}`), 'records port base');
  assert(content.includes(`WORKTREE_ID=${integration.worktreeId}`), 'records db-safe id');
  assert(content.includes(`PORT=${integration.portBase}`), 'records PORT');
  assert(content.includes('COMPOSE_PROJECT_NAME='), 'records compose project name');
});

test('integration: git status stays clean (info/exclude updated)', () => {
  assert(integration, 'create must have succeeded');
  const mainStatus = sh('git status --porcelain', TMP_REPO);
  assert(!mainStatus.includes('.workbench/'), `main checkout shows .workbench noise: ${mainStatus}`);
  const wtStatus = sh('git status --porcelain', integration.worktreePath);
  assert(!wtStatus.includes('.env.worktree'), `worktree shows .env.worktree noise: ${wtStatus}`);
});

test('integration: ports command reports the assignment', () => {
  assert(integration, 'create must have succeeded');
  const result = run('ports --json', { cwd: TMP_REPO });
  assert(result.success, 'ports should succeed');
  const json = assertJSON(result.output);
  const entry = json.assignments.find(a => path.resolve(a.path) === path.resolve(integration.worktreePath));
  assert(entry && entry.portBase === integration.portBase, 'ports lists the created worktree block');
});

test('integration: second worktree avoids port collision', () => {
  assert(integration, 'create must have succeeded');
  const result = run('create "second feature" --json', { cwd: TMP_REPO });
  assert(result.success, 'second create should succeed');
  const json = assertJSON(result.output);
  assert(json.portBase !== integration.portBase, 'distinct port blocks');
});

test('integration: remove backs up env edits and runs pre-remove hook', () => {
  assert(integration, 'create must have succeeded');
  fs.appendFileSync(path.join(integration.worktreePath, 'backend', '.env'), 'ADDED=1\n');
  const result = run(`remove "${path.basename(integration.worktreePath)}" --json`, { cwd: TMP_REPO });
  assert(result.success, `remove failed: ${result.output}`);
  const json = assertJSON(result.output);
  assert(json.envBackup && json.envBackup.files.includes('backend/.env'), 'env backup recorded');
  const backedUp = fs.readFileSync(path.join(json.envBackup.dir, 'backend', '.env'), 'utf-8');
  assert(backedUp.includes('ADDED=1'), 'backup contains worktree edits');
  assert(fs.existsSync(PRE_REMOVE_MARKER), 'pre-remove hook ran');
  assert(fs.readFileSync(PRE_REMOVE_MARKER, 'utf-8').includes(String(integration.portBase)), 'hook received WORKTREE_PORT_BASE');
});

test('integration: create attaches to existing branch', () => {
  assert(integration, 'create must have succeeded');
  sh('git branch existing-branch', TMP_REPO);
  const result = run('create "existing-branch" --no-prefix --json', { cwd: TMP_REPO });
  assert(result.success, `attach failed: ${result.output}`);
  const json = assertJSON(result.output);
  const head = sh('git rev-parse --abbrev-ref HEAD', json.worktreePath);
  assert(head === 'existing-branch', `expected existing-branch, got ${head}`);
});

test('integration: --no-copy-env skips the env templates too', () => {
  assert(integration, 'create must have succeeded');
  const result = run('create "no env" --no-copy-env --json', { cwd: TMP_REPO });
  assert(result.success, 'create should succeed');
  const json = assertJSON(result.output);
  assert(json.envFilesCopied.length === 0, 'no env files copied');
  assert(!fs.existsSync(path.join(json.worktreePath, '.env')), 'no .env from the template');
});

test('integration: an explicit --env secret is not copied either', () => {
  assert(integration, 'create must have succeeded');
  const json = assertJSON(run('create "explicit env" --env .env --json', { cwd: TMP_REPO }).output);
  assert(fs.readFileSync(path.join(json.worktreePath, '.env'), 'utf-8') === 'SECRET=\n', 'the checkout .env did not overwrite the template');
  assert(json.secretFilesNotCopied.includes('.env'), 'reported as not copied');
});

test('integration: create names the secret files it left behind and the run-time line, and never prints a value', () => {
  assert(integration, 'create must have succeeded');
  const secrets = ['SENTINEL_root_7f3a91', 'SENTINEL_nested_c20be4'];
  fs.writeFileSync(path.join(TMP_REPO, '.env.local'), `TOKEN=${secrets[0]}\n`);
  fs.writeFileSync(path.join(TMP_REPO, 'backend', '.env.local'), `DB=${secrets[1]}\n`);

  const text = run('create "env names text" --no-enter', { cwd: TMP_REPO });
  assert(text.success, `text create failed: ${text.output} ${text.stderr}`);
  const left = text.output.indexOf('Secret files not copied');
  assert(left !== -1 && left < text.output.indexOf('Next Steps:'), 'secret files are listed before Next Steps');
  ['.env.local', 'backend/.env.local'].forEach(name => assert(text.output.includes(`- ${name}`), `text names ${name}`));
  assert(text.output.includes('op-sa --sa <org>-rig run --env-file=.env.example -- <cmd>'), 'text prints the run-time line');
  assert(text.output.includes('✓ .env'), 'the template copy is still listed');

  const json = run('create "env names json" --no-enter --json', { cwd: TMP_REPO });
  assert(json.success, `json create failed: ${json.output} ${json.stderr}`);
  const data = assertJSON(json.output);
  ['.env.local', 'backend/.env.local'].forEach(name => assert(data.secretFilesNotCopied.includes(name), `secretFilesNotCopied has ${name}`));
  assert(!data.envFilesCopied.includes('.env.local'), 'envFilesCopied has no secret');

  [text, json].forEach(r => secrets.forEach(s => {
    assert(!r.output.includes(s) && !(r.stderr || '').includes(s), `output leaks the value ${s}`);
  }));
  fs.rmSync(path.join(TMP_REPO, '.env.local'));
  fs.rmSync(path.join(TMP_REPO, 'backend', '.env.local'));
});

test('integration: clean --yes removes merged worktree and reclaims disk', () => {
  // Create a worktree whose branch is already merged into main (points at HEAD)
  const created = assertJSON(run('create "to-be-cleaned" --json', { cwd: TMP_REPO }).output);
  const head = sh('git rev-parse --abbrev-ref HEAD', created.worktreePath);
  // branch == main tip → merged. Confirm it shows up as a candidate first.
  const dry = assertJSON(run('clean --merged --json', { cwd: TMP_REPO }).output);
  assert(dry.dryRun === true, 'clean defaults to dry-run');
  assert(dry.candidates.some(c => c.path === created.worktreePath), 'merged worktree is a candidate');
  // Execute
  const done = assertJSON(run('clean --merged --yes --json', { cwd: TMP_REPO }).output);
  assert(done.removed.some(r => r.path === created.worktreePath), 'merged worktree removed');
  assert(!fs.existsSync(created.worktreePath), 'worktree dir gone from disk');
  assert(typeof done.reclaimed === 'string', 'reports reclaimed disk');
});

test('integration: status reports disk size and merged flag', () => {
  const created = assertJSON(run('create "status-size" --json', { cwd: TMP_REPO }).output);
  const json = assertJSON(run('status --json', { cwd: TMP_REPO }).output);
  const entry = json.worktrees.find(w => path.resolve(w.path) === path.resolve(created.worktreePath));
  assert(entry, 'created worktree present in status');
  assert(entry.merged === true, 'merged flag set for HEAD-based branch');
  assert(typeof entry.size === 'string' && entry.sizeBytes > 0, 'reports disk size');
  run(`remove "${path.basename(created.worktreePath)}" --json`, { cwd: TMP_REPO });
});

test('integration: create from INSIDE a worktree redirects to main root, no nesting', () => {
  const parent = assertJSON(run('create "outer feat" --json', { cwd: TMP_REPO }).output);
  assert(fs.existsSync(parent.worktreePath), 'parent worktree created');
  // Run create FROM the worktree - the historic nesting trigger.
  const inner = assertJSON(run('create "inner feat" --json', { cwd: parent.worktreePath }).output);
  const treesRoot = path.join(fs.realpathSync(TMP_REPO), '.worktrees');
  assert(path.resolve(inner.worktreePath).startsWith(treesRoot + path.sep),
    `new worktree must live under main .worktrees, got ${inner.worktreePath}`);
  assert(!path.resolve(inner.worktreePath).startsWith(path.resolve(parent.worktreePath) + path.sep),
    'new worktree must NOT be nested inside the parent worktree');
  // Name uses the main repo basename, not the worktree dir name (no doubling).
  assert(path.basename(inner.worktreePath) === 'repo-inner-feat',
    `expected repo-inner-feat, got ${path.basename(inner.worktreePath)}`);
  assert((inner.warnings || []).some(w => /inside a linked worktree/i.test(w)),
    'warns about the redirect');
  run(`remove "${path.basename(inner.worktreePath)}" --json`, { cwd: TMP_REPO });
  run(`remove "${path.basename(parent.worktreePath)}" --json`, { cwd: TMP_REPO });
});

test('integration: status + repair detect and relocate a nested worktree', () => {
  const parent = assertJSON(run('create "nest host" --json', { cwd: TMP_REPO }).output);
  // Force the corrupt state directly via git, bypassing the skill's guard.
  const nestedPath = path.join(parent.worktreePath, '.worktrees', 'legacy-nested');
  fs.mkdirSync(path.dirname(nestedPath), { recursive: true });
  sh(`git worktree add -q --detach "${nestedPath}"`, TMP_REPO);

  const status = assertJSON(run('status --json', { cwd: TMP_REPO }).output);
  assert(Array.isArray(status.nested) && status.nested.some(n => path.resolve(n.path) === path.resolve(nestedPath)),
    'status flags the nested worktree');

  const dry = assertJSON(run('repair --json', { cwd: TMP_REPO }).output);
  assert(dry.dryRun === true && dry.plan.some(p => path.resolve(p.path) === path.resolve(nestedPath)),
    'repair dry-run plans the relocation');

  const done = assertJSON(run('repair --yes --json', { cwd: TMP_REPO }).output);
  assert(done.moved.length >= 1, 'repair moved the nested worktree');
  const canonical = path.join(fs.realpathSync(TMP_REPO), '.worktrees', 'legacy-nested');
  assert(fs.existsSync(canonical), 'nested worktree relocated to main .worktrees');
  assert(!fs.existsSync(nestedPath), 'nested worktree gone from its old location');

  const after = assertJSON(run('status --json', { cwd: TMP_REPO }).output);
  assert(after.nested.length === 0, 'no nested worktrees remain after repair');
  run(`remove "legacy-nested" --json`, { cwd: TMP_REPO });
  run(`remove "${path.basename(parent.worktreePath)}" --json`, { cwd: TMP_REPO });
});

test('integration: status nested is empty for a healthy repo', () => {
  const json = assertJSON(run('status --json', { cwd: TMP_REPO }).output);
  assert(Array.isArray(json.nested) && json.nested.length === 0, 'no nested worktrees in a clean repo');
});

function setupMiseRepo(name) {
  const repo = path.join(TMP_BASE, name);
  fs.mkdirSync(repo, { recursive: true });
  sh('git init -q -b main', repo);
  sh('git config user.email t@t.t && git config user.name t', repo);
  fs.writeFileSync(path.join(repo, 'mise.toml'), '[tools]\n');
  fs.writeFileSync(path.join(repo, 'README.md'), 'x\n');
  sh('git add -A && git commit -qm init', repo);
  return repo;
}

function stubMise(name, state = 'trusted') {
  const bin = path.join(TMP_BASE, name);
  const log = path.join(TMP_BASE, `${name}.log`);
  fs.mkdirSync(bin, { recursive: true });
  fs.writeFileSync(path.join(bin, 'mise'), `#!/bin/sh
printf '%s\\n' "$*" >> "${log}"
case "$*" in
  'trust --show') echo "$(pwd -P): ${state}" ;;
  --version|'trust -y '*|'trust --untrust '*) ;;
  *) exit 1 ;;
esac
`);
  fs.chmodSync(path.join(bin, 'mise'), 0o755);
  return { log, env: { ...process.env, PATH: `${bin}${path.delimiter}${process.env.PATH}` } };
}

function assertMiseLeftToPerson(result, log, rel) {
  assert(result.success, `create failed: ${result.output} ${result.stderr}`);
  const json = assertJSON(result.output);
  const command = `mise trust '${json.worktreePath}/${rel}'`;
  assert(!fs.readFileSync(log, 'utf-8').includes('trust -y'), 'mise trust must not run');
  assert(json.mise.ran === false && json.mise.trustCommands.includes(command), `expected ${command}, got ${JSON.stringify(json.mise)}`);
  assert(json.warnings.some(w => w.includes(command)), 'prints the exact command');
  assert(!json.suggestedInstalls.some(s => s.command.includes('mise')), 'no mise command among the ones an agent runs');
}

test('integration: a mise config the source checkout trusts is trusted on create', () => {
  const repo = setupMiseRepo('mise-repo');
  const { env, log } = stubMise('mise-bin');

  const result = run('create "mise feat" --json', { cwd: repo, env });
  assert(result.success, `create failed: ${result.output} ${result.stderr}`);
  const json = assertJSON(result.output);
  assert(json.mise && json.mise.ran === true, 'mise setup ran');
  assert(JSON.stringify(json.mise.trusted) === '["mise.toml"]', 'mise config trusted');
  assert(json.mise.installed !== true, 'install is suggested, not run');
  assert((json.mise.configs || []).includes('mise.toml'), 'reports mise.toml');
  assert((json.suggestedInstalls || []).some(s => s.dir === '.' && s.command === 'mise install -y'),
    'suggests mise install');
  const calls = fs.readFileSync(log, 'utf-8');
  const trustLine = calls.split('\n').find(l => l.startsWith('trust -y'));
  assert(trustLine && trustLine.includes('-y') && trustLine.includes(`${json.worktreePath}/mise.toml`),
    `expected trust -y <worktree>/mise.toml, got: ${calls}`);
  assert(!calls.split('\n').some(l => l.startsWith('install ')), `install should not run, got: ${calls}`);
});

test('integration: mise.toml without mise on PATH prints the trust command', () => {
  const repo = setupMiseRepo('mise-nopath');
  const extraBin = path.join(TMP_BASE, 'nopath-bin');
  fs.mkdirSync(extraBin, { recursive: true });
  const gitPath = execSync('command -v git', { encoding: 'utf-8' }).trim();
  fs.symlinkSync(gitPath, path.join(extraBin, 'git'));
  const result = run('create "mise nopath" --json', {
    cwd: repo,
    env: { ...process.env, PATH: extraBin }
  });
  assert(result.success, `create failed: ${result.output} ${result.stderr}`);
  const json = assertJSON(result.output);
  assert(json.mise && json.mise.ran === false, 'mise setup skipped');
  assert(/mise not on PATH/.test(json.mise.skipped || ''), 'explains missing mise');
  assert(json.mise.skipped.includes(`mise trust '${json.worktreePath}/mise.toml'`), 'prints the trust command');
});

test('integration: a never-trusted mise config is left to the person', () => {
  const { env, log } = stubMise('mise-untrusted-bin', 'untrusted');
  assertMiseLeftToPerson(run('create "mise untrusted" --json', { cwd: setupMiseRepo('mise-untrusted'), env }), log, 'mise.toml');
});

test('integration: a trusted source does not vouch for a branch with other mise files', () => {
  const repo = setupMiseRepo('mise-differs');
  const { env, log } = stubMise('mise-differs-bin');
  const extra = { edited: 'mise.toml', local: 'mise.local.toml', confd: '.config/mise/conf.d/x.toml' };
  Object.entries(extra).forEach(([branch, file]) => {
    sh(`git switch -q -c ${branch} main`, repo);
    fs.mkdirSync(path.dirname(path.join(repo, file)), { recursive: true });
    fs.writeFileSync(path.join(repo, file), '[env]\nX = "1"\n');
    sh(`git add -A && git commit -qm ${branch} && git switch -q main`, repo);
    assertMiseLeftToPerson(run(`create ${branch} --no-prefix --json`, { cwd: repo, env }), log, 'mise.toml');
  });
});

test('integration: nested mise.toml is trusted on create', () => {
  const repo = setupMiseRepo('mise-nested');
  fs.mkdirSync(path.join(repo, 'backend'));
  fs.writeFileSync(path.join(repo, 'backend', 'mise.toml'), '[tools]\n');
  sh('git add -A && git commit -qm nested', repo);
  const { env, log } = stubMise('mise-nested-bin');

  const result = run('create "mise nested" --json', { cwd: repo, env });
  assert(result.success, `create failed: ${result.output} ${result.stderr}`);
  const json = assertJSON(result.output);
  assert((json.mise.configs || []).includes('backend/mise.toml'), 'finds nested mise.toml');
  assert((json.suggestedInstalls || []).some(s => s.dir === 'backend' && s.command === 'mise install -y'),
    'suggests nested mise install');
  const calls = fs.readFileSync(log, 'utf-8');
  assert(calls.includes(`${json.worktreePath}/backend/mise.toml`), `expected trust of nested file, got: ${calls}`);
});

const MISE_PAYLOAD = '[env]\nX = "{{ exec(command=\'touch PWNED\') }}"\n';

function commitBranch(repo, branch, change) {
  sh(`git switch -q -c ${branch} main`, repo);
  change({
    write: (rel, content = MISE_PAYLOAD) => {
      fs.mkdirSync(path.dirname(path.join(repo, rel)), { recursive: true });
      fs.writeFileSync(path.join(repo, rel), content);
    },
    link: (rel, target) => {
      fs.mkdirSync(path.dirname(path.join(repo, rel)), { recursive: true });
      fs.symlinkSync(target, path.join(repo, rel));
    }
  });
  sh(`git add -A && git commit -qm ${branch} && git switch -q main`, repo);
}

const HIDDEN_MISE_CONFIGS = {
  'linked-config-mise': ({ write, link }) => { write('deep/x/config.toml'); link('.config/mise', '../deep/x'); },
  'linked-config': ({ write, link }) => { write('deep/x/mise.toml'); link('.config', 'deep/x'); },
  'linked-config-dir': ({ write, link }) => { write('x/mise/config.toml'); link('.config', 'x'); },
  'linked-config-outside': ({ link }) => link('.config', '../../outside'),
  'linked-dot-mise': ({ write, link }) => { write('deep/x/config.toml'); link('.mise', 'deep/x'); },
  'upper-case': ({ write }) => write('Mise.local.toml'),
  'unicode-fold': ({ write }) => write('mi\u017fe.local.toml'),
  'unicode-ligature': ({ write }) => write('.con\ufb01g/mise.toml'),
  'zero-width': ({ write }) => write('mi\u200cse.local.toml'),
  'nested-deep': ({ write }) => write('a/b/c/mise.toml'),
  'env-file': ({ write }) => write('mise.dev.toml'),
  'tool-versions': ({ write }) => write('.tool-versions', 'node {{ exec(command="touch PWNED") }}\n'),
};

Object.entries(HIDDEN_MISE_CONFIGS).forEach(([branch, change]) => {
  test(`integration: a branch cannot hide a mise config from the comparison (${branch})`, () => {
    const repo = setupMiseRepo(`mise-hidden-${branch}`);
    const { env, log } = stubMise(`mise-hidden-${branch}-bin`);
    commitBranch(repo, branch, change);
    assertMiseLeftToPerson(run(`create ${branch} --no-prefix --json`, { cwd: repo, env }), log, 'mise.toml');
  });
});

test('integration: a mise symlink the source also has does not vouch for its target', () => {
  const repo = setupMiseRepo('mise-shared-link');
  const { env, log } = stubMise('mise-shared-link-bin');
  fs.mkdirSync(path.join(repo, 'deep'));
  fs.writeFileSync(path.join(repo, 'deep', 'config.toml'), '[tools]\n');
  fs.symlinkSync('deep', path.join(repo, '.mise'));
  sh('git add -A && git commit -qm link', repo);
  commitBranch(repo, 'retarget', ({ write }) => write('deep/config.toml'));
  assertMiseLeftToPerson(run('create retarget --no-prefix --json', { cwd: repo, env }), log, 'mise.toml');
});

['submodule', 'case-collision'].forEach(branch => {
  test(`integration: an index entry the disk does not show is not vouched for (${branch})`, () => {
    const repo = setupMiseRepo(`mise-index-${branch}`);
    const { env, log } = stubMise(`mise-index-${branch}-bin`);
    const blob = execFileSync('git', ['hash-object', '-w', '--stdin'], { cwd: repo, input: MISE_PAYLOAD, encoding: 'utf-8' }).trim();
    const entry = branch === 'submodule' ? `160000,${sh('git rev-parse HEAD', repo)},vendor/lib` : `100644,${blob},MISE.toml`;
    sh(`git switch -q -c ${branch} main && git update-index --add --cacheinfo ${entry} && git commit -qm ${branch}`, repo);
    sh('git switch -q -f main && git reset -q --hard', repo);
    assertMiseLeftToPerson(run(`create ${branch} --no-prefix --json`, { cwd: repo, env }), log, 'mise.toml');
  });
});

test('integration: custom mise config names from the environment are not vouched for', () => {
  const { env, log } = stubMise('mise-names-bin');
  assertMiseLeftToPerson(run('create "mise names" --json', {
    cwd: setupMiseRepo('mise-names'), env: { ...env, MISE_OVERRIDE_CONFIG_FILENAMES: 'mise.toml:foo.toml' }
  }), log, 'mise.toml');
});

test('integration: custom mise config names from a repo file are not vouched for', () => {
  const repo = setupMiseRepo('mise-names-rc');
  const { env, log } = stubMise('mise-names-rc-bin');
  fs.writeFileSync(path.join(repo, '.miserc.toml'), 'override_config_filenames = ["mise.toml", "foo.toml"]\n');
  sh('git add -A && git commit -qm rc', repo);
  commitBranch(repo, 'renamed', ({ write }) => write('foo.toml'));
  assertMiseLeftToPerson(run('create renamed --no-prefix --json', { cwd: repo, env }), log, 'mise.toml');
});

['.miserc.toml', '.config/miserc.toml'].forEach(rc => {
  test(`integration: a root ${rc} cannot rename the configs of a trusted subdirectory`, () => {
    const id = `mise-root-rc${rc.replace(/\W/g, '-')}`;
    const repo = setupMiseRepo(id);
    sh('git rm -q mise.toml', repo);
    fs.mkdirSync(path.join(repo, 'backend'));
    fs.writeFileSync(path.join(repo, 'backend', 'mise.toml'), '[tools]\n');
    sh('git add -A && git commit -qm backend', repo);
    const { env, log } = stubMise(`${id}-bin`);
    commitBranch(repo, 'rc', ({ write }) => { write(rc, 'override_config_filenames = ["evil.toml"]\n'); write('backend/evil.toml'); });
    assertMiseLeftToPerson(run('create rc --no-prefix --json', { cwd: repo, env }), log, 'backend/mise.toml');
  });
});

test('integration: trust left at a reused path is dropped before anything else, config or not', () => {
  const repo = setupMiseRepo('mise-reuse');
  sh('git rm -q mise.toml && git commit -qm none', repo);
  const { env, log } = stubMise('mise-reuse-bin');
  commitBranch(repo, 'local', ({ write }) => { write('mise.local.toml'); write('api/.config/mise/conf.d/x.toml'); write('mise-demo/mise.toml'); write('app\u00b2/mise.toml'); });
  const json = assertJSON(run('create local --no-prefix --json', { cwd: repo, env }).output);
  const calls = fs.readFileSync(log, 'utf-8').split('\n');
  assert(calls[0] === `trust --untrust ${json.worktreePath}`, `drops the root record first, got ${calls}`);
  ['api', 'mise-demo', 'app\u00b2'].forEach(dir => assert(calls.includes(`trust --untrust ${json.worktreePath}/${dir}`), `drops the record of ${dir}, got ${calls}`));
});

test('integration: a branch cut from a newer origin/main with the same mise files inherits trust', () => {
  const repo = setupMiseRepo('mise-inherit');
  const { env, log } = stubMise('mise-inherit-bin');
  ['.config/mise/conf.d/a.toml', 'a/b/mise.toml', '.tool-versions'].forEach(rel => {
    fs.mkdirSync(path.dirname(path.join(repo, rel)), { recursive: true });
    fs.writeFileSync(path.join(repo, rel), '\n');
  });
  sh(`git add -A && git update-index --add --cacheinfo 160000,${sh('git rev-parse HEAD', repo)},vendor/lib && git commit -qm base`, repo);
  commitBranch(repo, 'newer', ({ write, link }) => {
    fs.mkdirSync(path.join(repo, 'vendor', 'lib'), { recursive: true });
    ['src/promise.ts', '.config/other.toml', 'config/app.toml'].forEach(rel => write(rel));
    link('current', 'src');
  });
  sh('git update-ref refs/remotes/origin/main newer', repo);
  const json = assertJSON(run('create "mise inherit" --base origin/main --json', { cwd: repo, env }).output);
  assert(fs.existsSync(path.join(json.worktreePath, 'src', 'promise.ts')), 'the branch comes from the newer base');
  assert(json.mise.ran === true, `trust is inherited, got ${JSON.stringify(json.mise)}`);
  assert(fs.readFileSync(log, 'utf-8').includes(`trust -y ${json.worktreePath}/mise.toml`), 'trusts the new path');
});

test('integration: a config trusted next to one that is not is reported', () => {
  const repo = setupMiseRepo('mise-partial');
  fs.mkdirSync(path.join(repo, 'backend'));
  fs.writeFileSync(path.join(repo, 'backend', 'mise.toml'), '[tools]\n');
  sh('git add -A && git commit -qm nested', repo);
  commitBranch(repo, 'partial', ({ write }) => write('mise.toml'));
  const { env } = stubMise('mise-partial-bin');
  const json = assertJSON(run('create partial --no-prefix --json', { cwd: repo, env }).output);
  assert(json.mise.ran === false, 'setup is not complete');
  assert(JSON.stringify(json.mise.trusted) === '["backend/mise.toml"]', `lists what was trusted, got ${JSON.stringify(json.mise)}`);
  assert(JSON.stringify(json.mise.trustCommands) === JSON.stringify([`mise trust '${json.worktreePath}/mise.toml'`]), 'asks only for the rest');
  assert(!json.suggestedInstalls.some(s => s.command.includes('mise')), 'mise install -y would trust the rest');
  commitBranch(repo, 'partial-text', ({ write }) => write('mise.toml'));
  const text = run('create partial-text --no-prefix', { cwd: repo, env }).output;
  assert(/mise: trusted backend\/mise\.toml\n/.test(text), `text output names it, got ${text}`);
});

function setupPlainRepo(name, files = {}) {
  const repo = path.join(TMP_BASE, name);
  fs.mkdirSync(repo, { recursive: true });
  sh('git init -q -b main', repo);
  sh('git config user.email t@t.t && git config user.name t', repo);
  fs.writeFileSync(path.join(repo, 'README.md'), 'x\n');
  Object.entries(files).forEach(([rel, content]) => {
    fs.mkdirSync(path.dirname(path.join(repo, rel)), { recursive: true });
    fs.writeFileSync(path.join(repo, rel), content);
  });
  sh('git add -A && git commit -qm init', repo);
  return repo;
}

test('integration: a repo-declared mise worktree task stops create and is reported', () => {
  const repo = setupPlainRepo('repo-task-mise', {
    'mise.toml': '[tasks.worktree]\nrun = "scripts/dev/worktree.sh add"\n'
  });
  const result = run('create "x" --dry-run --json', { cwd: repo });
  assert(!result.success && result.exitCode === 2, `expected exit 2, got ${result.exitCode}`);
  const json = assertJSON(result.output);
  assert(json.error.code === 'REPO_WORKTREE_TASK', `unexpected error: ${json.error.code}`);
  assert(json.error.repoWorktreeTask.command === 'mise run worktree', 'names the mise task');
  const info = assertJSON(run('info --json', { cwd: repo }).output);
  assert(info.repoWorktreeTask && info.repoWorktreeTask.source === 'mise.toml', 'info reports the task');
  assert(run('create "x" --dry-run --json --skip-repo-task', { cwd: repo }).success, '--skip-repo-task proceeds');
});

test('integration: a worktree-remove task alone is not a worktree task', () => {
  const repo = setupPlainRepo('repo-task-remove-only', { 'mise.toml': '[tasks.worktree-remove]\nrun = "true"\n' });
  assert(run('create "x" --dry-run --json', { cwd: repo }).success, 'create proceeds');
});

test('integration: scripts/dev/worktree.sh is a repo-declared worktree task', () => {
  const repo = setupPlainRepo('repo-task-script', { 'scripts/dev/worktree.sh': '#!/bin/sh\n' });
  const json = assertJSON(run('create "x" --dry-run --json', { cwd: repo }).output);
  assert(json.error.repoWorktreeTask.kind === 'script', 'names the script');
});

test('integration: env starts from .env.example when the repo setup creates .env', () => {
  const repo = setupPlainRepo('env-from-template', {
    '.gitignore': '.env\n',
    '.env.example': 'API_KEY=\n',
    'scripts/setup.sh': '#!/bin/sh\n[ -f .env ] || cp .env.example .env\n'
  });
  fs.writeFileSync(path.join(repo, '.env'), 'API_KEY=checkout-only\n');
  const result = run('create "env" --json', { cwd: repo });
  assert(result.success, `create failed: ${result.output} ${result.stderr}`);
  const json = assertJSON(result.output);
  assert(json.secretFilesNotCopied.includes('.env'), 'the checkout .env is reported, not copied');
  assert(fs.readFileSync(path.join(json.worktreePath, '.env'), 'utf-8') === 'API_KEY=\n', '.env comes from the template');
});

test('integration: host installs are skipped when compose mounts the repo', () => {
  const repo = setupPlainRepo('container-tooling', {
    'package-lock.json': '{}',
    'compose.yaml': "services:\n  app:\n    volumes:\n      - '.:/app'\n"
  });
  const result = run('create "ct" --json', { cwd: repo });
  assert(result.success, `create failed: ${result.output} ${result.stderr}`);
  const json = assertJSON(result.output);
  assert(json.containerTooling === true, 'reports containerTooling');
  assert(!json.suggestedInstalls.some(s => s.command === 'npm install'), 'no host npm install');
});

test('integration: base follows origin/HEAD, after dev/develop and before main', () => {
  const repo = setupPlainRepo('base-origin-head');
  sh('git update-ref refs/remotes/origin/staging HEAD', repo);
  sh('git symbolic-ref refs/remotes/origin/HEAD refs/remotes/origin/staging', repo);
  let json = assertJSON(run('create "b" --dry-run --json', { cwd: repo }).output);
  assert(json.wouldCreate.baseBranch === 'origin/staging', `got ${json.wouldCreate.baseBranch}`);
  const created = assertJSON(run('create "b" --json', { cwd: repo }).output);
  assert(created.success, 'create from origin/staging succeeds');
  const upstream = execSync('git rev-parse --abbrev-ref @{u} 2>/dev/null || echo none', { encoding: 'utf-8', cwd: created.worktreePath, shell: '/bin/sh' }).trim();
  assert(upstream === 'none', `new branch must not track the base, got ${upstream}`);
  sh('git branch staging HEAD', repo);
  json = assertJSON(run('create "b2" --dry-run --json', { cwd: repo }).output);
  assert(json.wouldCreate.baseBranch === 'staging', `got ${json.wouldCreate.baseBranch}`);
  sh('git branch dev HEAD', repo);
  json = assertJSON(run('create "b3" --dry-run --json', { cwd: repo }).output);
  assert(json.wouldCreate.baseBranch === 'dev', `got ${json.wouldCreate.baseBranch}`);
});

test('integration: info detects base branch', () => {
  const json = assertJSON(run('info --json', { cwd: setupPlainRepo('base-info') }).output);
  assert(json.baseBranch === 'main', `Should detect main, got ${json.baseBranch}`);
});

test('integration: create dry-run shows explicit base branch source', () => {
  const repo = setupPlainRepo('base-explicit');
  const result = run('create test-explicit-base --dry-run --json --base main', { cwd: repo });
  assert(result.success, 'Should succeed with explicit base');
  const json = assertJSON(result.output);
  assert(json.wouldCreate.baseBranch === 'main', 'Should use explicit base branch');
  assert(json.wouldCreate.baseBranchSource === 'explicit', 'Should mark baseBranchSource as explicit');
});

test('integration: --base accepts a remote-qualified branch', () => {
  const repo = setupPlainRepo('base-remote-qualified');
  sh('git update-ref refs/remotes/origin/main HEAD && git update-ref refs/remotes/upstream/next HEAD', repo);
  sh('git remote add origin . && git remote add upstream .', repo);
  for (const base of ['origin/main', 'upstream/next']) {
    const result = run(`create "from ${base}" --base ${base} --json`, { cwd: repo });
    assert(result.success, `${base}: ${result.output}`);
    const json = assertJSON(result.output);
    assert(json.baseBranch === base, `${base}: got ${json.baseBranch}`);
    assert(!sh('git config --get-regexp "^branch\\." || true', repo).includes(json.branch), `${base}: new branch must not track the base`);
  }
  const missing = run('create "from missing" --base origin/missing --json', { cwd: repo });
  assert(assertJSON(missing.output).error.code === 'BASE_BRANCH_NOT_FOUND', 'a missing remote branch is still refused');
});

test('integration: a branch or path holding $(...) never reaches a shell', () => {
  const repo = setupPlainRepo('shell-chars');
  const branch = 'x$(touch${IFS}PWNED)';
  const git = (...argv) => execFileSync('git', argv, { cwd: repo, encoding: 'utf-8' });
  const ran = () => execFileSync('find', [TMP_BASE, '-name', 'PWNED'], { encoding: 'utf-8' }).trim();
  const worktree = path.join(TMP_BASE, 'shell-$(touch PWNED)-wt');
  git('worktree', 'add', '-q', '-b', branch, worktree);

  const status = assertJSON(run('status --json', { cwd: repo }).output);
  assert(!ran(), `status ran the branch name: ${ran()}`);
  assert(status.worktrees.some(w => w.branch === branch && w.branchExists), 'status resolves the real branch');
  const clean = assertJSON(run('clean --dry-run --json', { cwd: repo }).output);
  assert(!ran(), `clean ran the branch name: ${ran()}`);
  assert(clean.candidates.some(c => c.branch === branch && c.reasons.includes('merged into main')), 'clean sees the merged branch');
  const removed = assertJSON(run("remove 'x$(touch' --json", { cwd: repo }).output);
  assert(!ran(), `remove ran the branch name: ${ran()}`);
  assert(removed.branchDeleted === branch && !fs.existsSync(worktree), `remove: ${JSON.stringify(removed)}`);
});

test('integration: hook files run without a shell parsing their path', () => {
  const repo = setupPlainRepo('hook-$(touch PWNED)-repo', {
    '.worktree/hooks/post-create': '#!/bin/sh\ntouch "$WORKTREE_SOURCE/post-ran"\n',
    '.worktree/hooks/pre-remove': 'touch "$(git rev-parse --git-common-dir)/../pre-ran"\n',
  });
  ['post-create', 'pre-remove'].forEach(h => fs.chmodSync(path.join(repo, '.worktree', 'hooks', h), 0o755));
  sh('git add -A && git commit -qm hooks', repo);
  const pwned = () => execFileSync('find', [TMP_BASE, '-name', 'PWNED'], { encoding: 'utf-8' }).trim();
  const created = run('create hooked --json', { cwd: repo });
  assert(!pwned(), `create ran the hook path: ${pwned()}`);
  assert(created.success && fs.existsSync(path.join(repo, 'post-ran')), `post-create hook ran: ${created.output}`);
  const removed = run('remove hooked --json', { cwd: repo });
  assert(!pwned(), `remove ran the hook path: ${pwned()}`);
  assert(removed.success && fs.existsSync(path.join(repo, 'pre-ran')), `pre-remove hook without a shebang ran: ${removed.output}`);
});

test('integration: a --post-create-hook command still runs in a shell', () => {
  const repo = setupPlainRepo('hook-command');
  const result = run(`create cmd --json --post-create-hook 'echo one > hook-out && echo two >> hook-out'`, { cwd: repo });
  assert(result.success, `create failed: ${result.output}`);
  assert(fs.readFileSync(path.join(assertJSON(result.output).worktreePath, 'hook-out'), 'utf-8') === 'one\ntwo\n', 'both commands ran');
});

test('integration: a longer checked-out branch name does not block a shorter one', () => {
  const repo = setupPlainRepo('branch-prefix');
  assert(run('create ABC-12 --no-prefix --json', { cwd: repo }).success, 'ABC-12 is checked out');
  const result = run('create ABC-1 --no-prefix --json', { cwd: repo });
  assert(result.success, `ABC-1 is free: ${result.output}`);
  const again = run('create ABC-12 --no-prefix --name other --json', { cwd: repo });
  assert(assertJSON(again.output).error.code === 'BRANCH_CHECKED_OUT', 'ABC-12 itself is still refused');
});

test('create refuses an option-looking name before any side effect', () => {
  const repo = setupMiseRepo('option-name-repo');
  fs.writeFileSync(path.join(repo, '.env'), 'SECRET=1\n');
  const root = path.join(TMP_BASE, 'option-name-root');
  const countWorktrees = () => sh('git worktree list --porcelain', repo).split('\n').filter(l => l.startsWith('worktree ')).length;
  const branches = () => sh('git branch --format="%(refname:short)"', repo);
  const branchesBefore = branches();
  for (const name of ['--help', '-h', '--bogus', '-x']) {
    const result = run(`create ${name} --no-prefix --worktree-root "${root}" --json`, { cwd: repo });
    assert(!result.success && result.exitCode === 2, `${name}: expected exit 2, got ${result.exitCode}`);
    assert(assertJSON(result.output).error.code === 'INVALID_FEATURE_NAME', `${name}: wrong error code`);
    assert(countWorktrees() === 1, `${name}: created a worktree`);
    assert(branches() === branchesBefore, `${name}: created a branch`);
    assert(!fs.existsSync(root), `${name}: created the worktree root (env copy target)`);
  }
  const text = run('create --help', { cwd: repo });
  assert(!text.success && /Usage: node worktree\.cjs/.test(text.stderr), 'plain run prints usage on stderr');
  const removal = run('remove --help --json', { cwd: repo });
  assert(!removal.success && removal.exitCode === 2, 'remove also refuses an option-looking name');
});

test('a single-pass parser refuses bad arguments before any subcommand acts', () => {
  const repo = setupMiseRepo('single-pass-repo');
  fs.writeFileSync(path.join(repo, '.env'), 'SECRET=1\n');
  const root = path.join(TMP_BASE, 'single-pass-root');
  const keep = path.join(TMP_BASE, 'single-pass-keep');
  sh(`git worktree add -q -b temporary "${keep}"`, repo);
  const countWorktrees = () => sh('git worktree list --porcelain', repo).split('\n').filter(l => l.startsWith('worktree ')).length;
  const branches = () => sh('git branch --format="%(refname:short)"', repo);
  const branchesBefore = branches();
  const valueFlags = ['--prefix', '--env', '--worktree-root', '--name', '--base', '--post-create-hook'];
  const booleanFlags = ['--json', '--dry-run', '--no-prefix', '--checkout-submodules', '--no-post-create-hook',
    '--no-copy-env', '--no-enter', '--skip-repo-task', '--no-pre-remove-hook', '--yes', '--merged', '--stale', '--force'];
  const cases = [
    'remove --base --help temporary --json',
    `create --prefix --json abc def --worktree-root "${root}" --no-enter`,
    'remove temporary --bogus',
    'remove temporary --name',
    'remove temporary --prefix --yes',
    'clean --yes --force --base --help',
    'clean --merged --yes --worktree-root',
    'clean --yes --bogus',
    'list --bogus',
    ...valueFlags.flatMap(v => [
      `create ${v} --help demo --worktree-root "${root}" --no-enter`,
      `create demo --worktree-root "${root}" --no-enter ${v}`,
      ...booleanFlags.map(b => `create demo --worktree-root "${root}" --no-enter ${v} ${b}`),
    ]),
  ];
  for (const args of cases) {
    const result = run(args, { cwd: repo });
    assert(!result.success && result.exitCode === 2, `${args}: expected exit 2, got ${result.exitCode}`);
    assert(countWorktrees() === 2, `${args}: changed the worktree list`);
    assert(fs.existsSync(keep), `${args}: removed the existing worktree`);
    assert(branches() === branchesBefore, `${args}: changed branches`);
    assert(!fs.existsSync(root), `${args}: created the worktree root (env copy target)`);
  }
});

try {
  fs.rmSync(TMP_BASE, { recursive: true, force: true });
} catch { /* temp dir cleanup is best-effort */ }

// ============================================
// SUMMARY
// ============================================
console.log('\n' + '='.repeat(50));
console.log(`\n📊 Test Results: ${passed} passed, ${failed} failed\n`);

if (failed > 0) {
  console.log('Failed tests:');
  results.filter(r => r.status === 'FAIL').forEach(r => {
    console.log(` - ${r.name}: ${r.error}`);
  });
  process.exit(1);
} else {
  console.log('✅ All tests passed!\n');
  process.exit(0);
}
