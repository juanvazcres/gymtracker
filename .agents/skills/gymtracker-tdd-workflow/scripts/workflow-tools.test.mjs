import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, readdirSync,
  lstatSync, chmodSync, symlinkSync, renameSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('./workflow-tools.mjs', import.meta.url));
const env = { PATH: '/usr/bin:/bin', LC_ALL: 'C', GIT_CONFIG_NOSYSTEM: '1',
  GIT_CONFIG_GLOBAL: '/dev/null', GIT_OPTIONAL_LOCKS: '0' };
const sha = bytes => createHash('sha256').update(bytes).digest('hex');

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'workflow-v1-1-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const git = (...args) => {
    const result = spawnSync('git', ['-c', 'core.hooksPath=/dev/null', ...args],
      { cwd: root, env, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    return result.stdout.trim();
  };
  const put = (path, content) => {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), content);
  };
  git('init', '--quiet');
  put('tracked.txt', 'original\n');
  put('delete.txt', 'delete me\n');
  put('nested/keep.txt', 'keep\n');
  put('.gitignore', 'ignored/\n');
  git('add', '.');
  git('-c', 'user.name=Synthetic', '-c', 'user.email=synthetic@example.invalid',
    'commit', '--quiet', '-m', 'Synthetic baseline');
  return { root, git, put };
}

function invoke(operation, input, options = {}) {
  const result = spawnSync(process.execPath, [cli, operation, ...(options.extra ?? [])], {
    input: typeof input === 'string' ? input : JSON.stringify(input),
    encoding: 'utf8', env: { ...env, ...options.env }, maxBuffer: 16 * 1024 * 1024,
  });
  assert.equal(result.error, undefined);
  assert.equal(result.stderr, '');
  return { code: result.status, json: JSON.parse(result.stdout) };
}

function capture(root) {
  const result = invoke('manifest', { root });
  assert.equal(result.code, 0, JSON.stringify(result.json));
  assert.equal(result.json.ok, true);
  return result.json.manifest;
}

function seal(manifest) {
  const { digest: _digest, ...body } = manifest;
  return { ...body, digest: sha(JSON.stringify(body)) };
}

function diskSnapshot(root) {
  const result = [];
  function walk(path, prefix) {
    for (const name of readdirSync(path).sort()) {
      const absolute = join(path, name);
      const relative = prefix + name;
      const stat = lstatSync(absolute);
      if (stat.isDirectory()) {
        result.push([relative + '/', stat.mode, stat.mtimeMs]);
        walk(absolute, relative + '/');
      } else result.push([relative, stat.mode, stat.mtimeMs, sha(readFileSync(absolute))]);
    }
  }
  walk(root, '');
  return result;
}

test('manifest/compare: complete deterministic inventory, index and bytes', t => {
  const { root, put, git } = fixture(t);
  put('nested/new file.txt', 'new');
  put('ignored/private.txt', 'not an input');
  put('staged.txt', 'staged');
  git('add', 'staged.txt');
  put('staged.txt', 'worktree differs');
  const first = capture(root);
  assert.deepEqual(first, capture(root));
  assert.equal(first.version, 1);
  assert.equal(first.kind, 'manifest');
  assert.equal(first.root, root);
  assert.equal(first.head, git('rev-parse', 'HEAD'));
  assert.deepEqual(first.files.map(file => file.path),
    ['.gitignore', 'delete.txt', 'nested/keep.txt', 'nested/new file.txt', 'staged.txt', 'tracked.txt']);
  assert.equal(first.files.find(file => file.path === 'staged.txt').worktree.sha256, sha('worktree differs'));
  assert.equal(first.inventory.index.find(file => file.path === 'staged.txt').oid,
    git('rev-parse', ':staged.txt'));
  assert.deepEqual(first.inventory.untracked, ['nested/new file.txt']);
  assert.equal(first.digest, seal(first).digest);
  assert.deepEqual(invoke('compare', { before: first, after: first }).json,
    { ok: true, operation: 'compare', equal: true, added: [], removed: [], changed: [] });
});

test('manifest/compare: content, additions, deletions, stage-only changes and executable bits', t => {
  const { root, put, git } = fixture(t);
  put('foreign.txt', 'pre-existing foreign modification');
  put('tracked.txt', 'pre-existing unstaged');
  const before = capture(root);
  put('new.txt', 'added');
  git('rm', '--quiet', 'delete.txt');
  git('add', 'tracked.txt');
  chmodSync(join(root, 'nested/keep.txt'), 0o755);
  const after = capture(root);
  const comparison = invoke('compare', { before, after });
  assert.equal(comparison.code, 1);
  assert.equal(comparison.json.equal, false);
  assert.deepEqual(comparison.json.added, ['new.txt']);
  assert.deepEqual(comparison.json.removed, ['delete.txt']);
  assert.deepEqual(comparison.json.changed, ['nested/keep.txt', 'tracked.txt']);
  assert.equal(readFileSync(join(root, 'foreign.txt'), 'utf8'), 'pre-existing foreign modification');
  assert.equal(after.files.find(file => file.path === 'delete.txt').worktree, null);
});

test('manifest/compare: unstaged deletion and untracked disappearance', t => {
  const { root, put } = fixture(t);
  put('temporary.txt', 'temp');
  const before = capture(root);
  rmSync(join(root, 'tracked.txt'));
  rmSync(join(root, 'temporary.txt'));
  const after = capture(root);
  assert.deepEqual(invoke('compare', { before, after }).json.removed, ['temporary.txt', 'tracked.txt']);
  assert.deepEqual(invoke('compare', { before: after, after: before }).json.added, ['temporary.txt', 'tracked.txt']);
});

test('manifest/compare: rejects evasive paths and inconsistent manifests', t => {
  const { root } = fixture(t);
  const original = capture(root);
  const variants = [];
  const changed = update => { const value = structuredClone(original); update(value); variants.push(seal(value)); };
  for (const path of ['../escape', '/absolute', 'a/../escape', 'a//b', 'a\\b', './a', '.git/config', 'a\nb', 'C:escape']) {
    changed(value => { value.files[0].path = path; });
  }
  changed(value => { value.files.pop(); });
  changed(value => { value.files.push(value.files[0]); });
  changed(value => { value.inventory.index[0].mode = '120000'; });
  changed(value => { value.inventory.index[0].oid = 'x'; });
  changed(value => { value.files[0].worktree.sha256 = '0'; });
  changed(value => { value.inventory.untracked = ['ghost']; });
  changed(value => { value.inventory.untracked = ['tracked.txt']; });
  changed(value => { value.files.reverse(); });
  changed(value => { value.execute = 'touch /tmp/should-never-exist'; });
  variants.push({ ...original, digest: '0'.repeat(64) });
  for (const value of variants) {
    const result = invoke('compare', { before: original, after: value });
    assert.equal(result.code, 2, JSON.stringify(value));
    assert.equal(result.json.ok, false);
  }
  assert.equal(invoke('compare', { before: original, after: seal({ ...original, root: root + '-other' }) }).code, 2);
  assert.equal(invoke('compare', { before: original, after: seal({ ...original, head: 'a'.repeat(40) }) }).code, 2);
});

test('manifest/compare: rejects symlink files, ancestors, root and index links', t => {
  const { root, git } = fixture(t);
  symlinkSync('/etc/hosts', join(root, 'link'));
  assert.equal(invoke('manifest', { root }).code, 2);
  git('add', 'link');
  assert.equal(invoke('manifest', { root }).code, 2);
  rmSync(join(root, 'link'));
  git('reset', '--quiet', 'HEAD', '--', 'link');
  renameSync(join(root, 'nested'), join(root, 'other-nested'));
  symlinkSync(join(root, 'other-nested'), join(root, 'nested'));
  assert.equal(invoke('manifest', { root }).code, 2);
  const linkRoot = root + '-link';
  symlinkSync(root, linkRoot);
  t.after(() => rmSync(linkRoot));
  assert.equal(invoke('manifest', { root: linkRoot }).code, 2);
});

test('manifest/compare: hostile filenames are data; Git helpers cannot execute', t => {
  const { root, put, git } = fixture(t);
  put('$(touch executed);name.txt', 'literal');
  git('config', 'core.fsmonitor', `touch ${join(root, 'executed')}`);
  const before = diskSnapshot(root);
  assert.ok(capture(root).files.some(file => file.path === '$(touch executed);name.txt'));
  assert.equal(existsSync(join(root, 'executed')), false);
  assert.deepEqual(diskSnapshot(root), before);
});

test('manifest/compare: invalid JSON, arguments, fields, roots and operations', t => {
  const { root } = fixture(t);
  for (const input of ['{', 'null', '[]', JSON.stringify({ root, execute: 'id' }), JSON.stringify({ root: root + '/..' })]) {
    assert.equal(invoke('manifest', input).code, 2);
  }
  assert.equal(invoke('manifest', { root }, { extra: ['--output=history.json'] }).code, 2);
  assert.equal(invoke('manifest', { root: join(root, 'nested') }).code, 2);
  assert.equal(invoke('unknown', {}).code, 2);
});

test('manifest/compare: no writes, history preserved, inherited Git environment ignored', t => {
  const { root, put } = fixture(t);
  put('history/old-evidence.json', '{"original":"historical"}\n');
  const before = diskSnapshot(root);
  const result = invoke('manifest', { root }, { env: { GIT_DIR: '/missing',
    GIT_INDEX_FILE: join(root, 'unwanted-index'), GIT_CONFIG_COUNT: '1',
    GIT_CONFIG_KEY_0: 'core.fsmonitor', GIT_CONFIG_VALUE_0: 'touch executed' } });
  assert.equal(result.code, 0, JSON.stringify(result.json));
  assert.equal(invoke('compare', { before: result.json.manifest, after: result.json.manifest }).code, 0);
  assert.deepEqual(diskSnapshot(root), before);
});

function record(inputs, overrides = {}) {
  return { version: 1, kind: 'control', id: 'C01', task: 'WORKFLOW-V1-1', cycle: 1,
    provenance: 'REAL', status: 'passed', command: ['node', '--test', 'test.mjs'],
    cwd: inputs.root, executor: { id: '/root', profile: 'orchestrator' }, inputs,
    startedAt: '2026-12-10T12:00:00.000Z', endedAt: '2026-12-10T12:00:01.000Z',
    exitCode: 0, resources: [], ...overrides };
}

test('scope/control: exact scope preserves initial foreign changes', t => {
  const { root, put, git } = fixture(t);
  put('foreign.txt', 'foreign untracked');
  put('tracked.txt', 'foreign staged');
  git('add', 'tracked.txt');
  const before = capture(root);
  put('nested/keep.txt', 'authorized');
  let after = capture(root);
  const accepted = invoke('scope', { before, after, allowed: ['nested/keep.txt'] });
  assert.equal(accepted.code, 0, JSON.stringify(accepted.json));
  assert.equal(accepted.json.withinScope, true);
  assert.deepEqual(accepted.json.violations, []);
  put('foreign.txt', 'unauthorized change');
  after = capture(root);
  const refused = invoke('scope', { before, after, allowed: ['nested/keep.txt'] });
  assert.equal(refused.code, 1);
  assert.deepEqual(refused.json.violations, ['foreign.txt']);
  assert.equal(readFileSync(join(root, 'foreign.txt'), 'utf8'), 'unauthorized change');
  assert.equal(invoke('scope', { before, after, allowed: ['nested/keep.txt.bak'] }).code, 1);
});

test('scope/control: scope detects staged-only, new and removed unauthorized paths', t => {
  const { root, put, git } = fixture(t);
  put('tracked.txt', 'already changed');
  const before = capture(root);
  git('add', 'tracked.txt');
  git('rm', '--quiet', 'delete.txt');
  put('new.txt', 'new');
  const after = capture(root);
  const result = invoke('scope', { before, after, allowed: ['nested/keep.txt'] });
  assert.equal(result.code, 1);
  assert.deepEqual(result.json.violations, ['delete.txt', 'new.txt', 'tracked.txt']);
  for (const allowed of [[], ['..'], ['../tracked.txt'], ['/tracked.txt'], ['nested/'],
    ['*'], ['a', 'a'], ['z', 'a'], ['.git/config']]) {
    assert.equal(invoke('scope', { before, after, allowed }).code, 2);
  }
  assert.equal(invoke('scope', { before, after, allowed: ['new.txt'], execute: ['id'] }).code, 2);
});

test('scope/control: structurally valid control compares inputs without upgrading provenance', t => {
  const { root, put } = fixture(t);
  const inputs = capture(root);
  const control = record(inputs, { provenance: 'APORTADA' });
  const first = invoke('control', { record: control, current: inputs });
  assert.equal(first.code, 0, JSON.stringify(first.json));
  assert.equal(first.json.inputMatch, true);
  assert.equal(first.json.provenance, 'APORTADA');
  assert.equal(first.json.status, 'passed');
  assert.equal(first.json.requiresReconciliation, false);
  put('tracked.txt', 'stale control');
  const stale = invoke('control', { record: control, current: capture(root) });
  assert.equal(stale.code, 1);
  assert.equal(stale.json.inputMatch, false);
  assert.deepEqual(stale.json.differences.changed, ['tracked.txt']);
});

test('scope/control: execution states and resource identities survive reconciliation', t => {
  const { root } = fixture(t);
  const inputs = capture(root);
  const resources = [{ id: 'server-01', kind: 'server', owner: '/root',
    locator: '127.0.0.1:9999', identity: 'pid=123;start=2026-12-10T12:00:00Z;token=synthetic', state: 'active' }];
  for (const fields of [
    { status: 'pending', startedAt: null, endedAt: null, exitCode: null },
    { status: 'running', endedAt: null, exitCode: null },
    { status: 'interrupted', exitCode: null },
    { status: 'failed', exitCode: 1 },
  ]) {
    const result = invoke('control', { record: record(inputs, { ...fields, resources }), current: inputs });
    assert.equal(result.code, 0, JSON.stringify(result.json));
    assert.deepEqual(result.json.resources, resources);
    assert.equal(result.json.requiresReconciliation, true);
    assert.equal(result.json.status, fields.status);
  }
  const running = record(inputs, { status: 'running', endedAt: null, exitCode: null });
  assert.equal(invoke('control', { record: running, current: inputs }).json.requiresReconciliation, true);
});

test('scope/control: rejects forged execution states, metadata, resources and incomplete inputs', t => {
  const { root } = fixture(t);
  const inputs = capture(root);
  const variants = [
    { status: 'approved' }, { status: 'pending' }, { status: 'running' },
    { status: 'passed', exitCode: 1 }, { status: 'failed', exitCode: 0 },
    { status: 'interrupted' }, { endedAt: null }, { startedAt: null },
    { endedAt: '2026-12-10T11:59:59.000Z' }, { endedAt: '2026-02-30T12:00:00.000Z' },
    { exitCode: '0' }, { cycle: 0 }, { cycle: 1.5 }, { provenance: 'TRUSTED' },
    { command: 'node test.mjs' }, { command: [] }, { cwd: root + '/..' },
    { execute: ['touch', 'executed'] }, { shell: true }, { approval: 'G6' },
    { executor: { id: '/root', profile: 'orchestrator', execute: 'id' } },
    { resources: [{ id: 'x', kind: 'process', owner: '/root', locator: 'pid123', identity: '', state: 'active' }] },
    { resources: [{ id: 'x', kind: 'process', owner: '/root', locator: 'pid123', identity: '123', state: 'terminated' }] },
    { inputs: seal({ ...inputs, files: [] }) },
  ];
  for (const fields of variants) {
    const result = invoke('control', { record: record(inputs, fields), current: inputs });
    assert.equal(result.code, 2, JSON.stringify(fields));
    assert.equal(result.json.ok, false);
  }
});

test('scope/control: hostile command descriptors stay inert and historical control bytes unchanged', t => {
  const { root, put } = fixture(t);
  put('history/original.json', JSON.stringify({ status: 'running', identity: 'historical' }));
  const inputs = capture(root);
  const hostile = record(inputs, { command: ['sh', '-c', `touch ${join(root, 'executed')}; $(touch executed)`],
    resources: [{ id: 'x', kind: 'process', owner: '/root', locator: 'kill -9 123',
      identity: '$(touch executed)', state: 'unknown' }] });
  const disk = diskSnapshot(root);
  const original = JSON.stringify(hostile);
  assert.equal(invoke('control', { record: hostile, current: inputs }).code, 0);
  assert.equal(invoke('scope', { before: inputs, after: inputs, allowed: ['tracked.txt'] }).code, 0);
  assert.equal(existsSync(join(root, 'executed')), false);
  assert.equal(JSON.stringify(hostile), original);
  assert.deepEqual(diskSnapshot(root), disk);
  assert.equal(invoke('control', { record: hostile, current: inputs, execute: true }).code, 2);
});

test('feedback: hash and OID arrays must not pass string coercion', t => {
  const { root } = fixture(t);
  const inputs = capture(root);
  const hashArray = structuredClone(inputs);
  hashArray.files[0].worktree.sha256 = [hashArray.files[0].worktree.sha256];
  const malformed = seal(hashArray);
  assert.equal(invoke('compare', { before: malformed, after: malformed }).code, 2);
  const oidArray = structuredClone(inputs);
  oidArray.inventory.index[0].oid = [oidArray.inventory.index[0].oid];
  const malformedOid = seal(oidArray);
  assert.equal(invoke('compare', { before: malformedOid, after: malformedOid }).code, 2);
});

test('feedback: Git metadata symlinks are rejected without modifying targets', t => {
  const { root } = fixture(t);
  const index = join(root, '.git/index');
  const target = join(root, 'ignored/original-index');
  mkdirSync(dirname(target), { recursive: true });
  renameSync(index, target);
  symlinkSync(target, index);
  const original = readFileSync(target);
  const result = invoke('manifest', { root });
  assert.equal(result.code, 2, JSON.stringify(result.json));
  assert.deepEqual(readFileSync(target), original);
});

test('feedback: rejects submodules and directory substitutions', t => {
  const { root, put, git } = fixture(t);
  const oid = git('rev-parse', ':tracked.txt');
  git('update-index', '--add', '--cacheinfo', `160000,${oid},submodule`);
  assert.equal(invoke('manifest', { root }).code, 2);
  git('update-index', '--force-remove', 'submodule');
  rmSync(join(root, 'tracked.txt'));
  put('tracked.txt/replacement', 'directory replacing a file');
  assert.equal(invoke('manifest', { root }).code, 2);
});

test('review: partial clone missing tree cannot execute transport or write objects', t => {
  const { root, put, git } = fixture(t);
  const tree = git('rev-parse', 'HEAD^{tree}');
  const helper = join(root, 'ignored/helper.sh');
  const marker = join(root, 'executed');
  put('ignored/helper.sh', `#!/bin/sh\n: > '${marker}'\nexit 1\n`);
  git('config', 'core.repositoryformatversion', '1');
  git('config', 'extensions.partialClone', 'origin');
  git('config', 'remote.origin.promisor', 'true');
  git('config', 'remote.origin.url', `ext::/bin/sh ${helper}`);
  git('config', 'protocol.ext.allow', 'always');
  rmSync(join(root, '.git/objects', tree.slice(0, 2), tree.slice(2)));
  const disk = diskSnapshot(root);
  const result = invoke('manifest', { root });
  assert.equal(result.code, 2, JSON.stringify(result.json));
  assert.equal(existsSync(marker), false, 'Git must not run the local transport helper');
  assert.deepEqual(diskSnapshot(root), disk);
});

test('review: rejects included promisor configuration and promisor pack markers', t => {
  const { root, put, git } = fixture(t);
  put('ignored/included-config', '[remote "origin"]\n\tpromisor = true\n');
  git('config', 'include.path', join(root, 'ignored/included-config'));
  assert.equal(invoke('manifest', { root }).code, 2);
  git('config', '--unset', 'include.path');
  put('.git/objects/pack/synthetic.promisor', '');
  assert.equal(invoke('manifest', { root }).code, 2);
});

test('review: canonical root may end with a space', t => {
  const { root } = fixture(t);
  const spacedRoot = root + ' ';
  renameSync(root, spacedRoot);
  t.after(() => rmSync(spacedRoot, { recursive: true, force: true }));
  const value = capture(spacedRoot);
  assert.equal(value.root, spacedRoot);
});

test('review: rejects actual unmerged index stages', t => {
  const { root, git } = fixture(t);
  const oid = git('rev-parse', ':tracked.txt');
  const result = spawnSync('git', ['update-index', '--index-info'], { cwd: root, env,
    encoding: 'utf8', input: `0 ${'0'.repeat(40)}\ttracked.txt\n100644 ${oid} 1\ttracked.txt\n` });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(invoke('manifest', { root }).code, 2);
});
