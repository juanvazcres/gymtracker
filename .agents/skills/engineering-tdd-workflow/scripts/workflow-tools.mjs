import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { lstatSync, readdirSync, openSync, fstatSync, readFileSync, closeSync, constants } from 'node:fs';
import { isAbsolute, resolve, join, sep } from 'node:path';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const encoded = value => JSON.stringify(value);
const same = (left, right) => encoded(left) === encoded(right);
const fail = code => { throw new Error(code); };
const requireThat = (condition, code = 'INVALID_INPUT') => { if (!condition) fail(code); };
const controlChars = /[\x00-\x1f\x7f]/u;
const oidPattern = /^(?:[a-f0-9]{40}|[a-f0-9]{64})$/u;
const hashPattern = /^[a-f0-9]{64}$/u;
const gitEnv = { PATH: '/usr/bin:/bin', LC_ALL: 'C', GIT_CONFIG_NOSYSTEM: '1',
  GIT_CONFIG_GLOBAL: '/dev/null', GIT_OPTIONAL_LOCKS: '0', GIT_TERMINAL_PROMPT: '0',
  GIT_ALLOW_PROTOCOL: '', GIT_NO_LAZY_FETCH: '1' };
const gitOperations = {
  root: ['rev-parse', '--show-toplevel'], head: ['rev-parse', 'HEAD'],
  base: ['ls-tree', '-rz', '--full-tree', 'HEAD'], index: ['ls-files', '--stage', '-z'],
  untracked: ['ls-files', '--others', '--exclude-standard', '-z'],
  partial: ['config', '--includes', '--null', '--name-only', '--get-regexp',
    '^(extensions\\.partialclone|remote\\..*\\.promisor)$'],
};

function keys(value, expected) {
  requireThat(value !== null && typeof value === 'object' && !Array.isArray(value));
  requireThat(same(Object.keys(value).sort(), [...expected].sort()), 'INVALID_SCHEMA');
}

function text(value) {
  requireThat(typeof value === 'string' && value.length > 0 && !controlChars.test(value));
  return value;
}

function absolutePath(value) {
  text(value);
  requireThat(isAbsolute(value) && resolve(value) === value && !value.includes('\\'), 'INVALID_PATH');
  return value;
}

function relativePath(value) {
  text(value);
  requireThat(!isAbsolute(value) && !/[\\:]/u.test(value), 'INVALID_PATH');
  requireThat(value.split('/').every(part => part && part !== '.' && part !== '..'
    && part.toLowerCase() !== '.git'), 'INVALID_PATH');
  return value;
}

function ordered(list, getPath = value => value) {
  requireThat(Array.isArray(list));
  let previous;
  for (const item of list) {
    const path = relativePath(getPath(item));
    requireThat(previous === undefined || previous < path, 'INVALID_INVENTORY');
    previous = path;
  }
  return list;
}

// Missing files are allowed; symbolic ancestors are never followed.
function checkedStat(path) {
  let current = sep;
  const parts = path.split(sep).filter(Boolean);
  for (let index = 0; index < parts.length; index++) {
    current = join(current, parts[index]);
    let stat;
    try { stat = lstatSync(current, { bigint: true }); }
    catch (error) { if (error.code === 'ENOENT') return null; throw error; }
    requireThat(!stat.isSymbolicLink(), 'SYMLINK_REJECTED');
    if (index < parts.length - 1) requireThat(stat.isDirectory(), 'INVALID_PATH');
    else return stat;
  }
  return lstatSync(sep, { bigint: true });
}

function git(root, operation) {
  try {
    const bytes = execFileSync('git', ['-c', 'core.fsmonitor=false', ...gitOperations[operation]],
      { cwd: root, env: gitEnv, stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024 });
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch (error) {
    // A config query with no matching keys exits 1; all other failures are errors.
    if (operation === 'partial' && error.status === 1 && error.stdout?.length === 0) return '';
    fail('GIT_READ_FAILED');
  }
}

function checkGitMetadata(directory, objectsRoot) {
  for (const name of readdirSync(directory)) {
    const path = join(directory, name);
    const stat = checkedStat(path);
    requireThat(stat && (stat.isFile() || stat.isDirectory()), 'SPECIAL_FILE_REJECTED');
    requireThat(!(path.startsWith(objectsRoot + sep) && name.endsWith('.promisor')), 'UNSUPPORTED_PARTIAL_CLONE');
    if (stat.isDirectory()) checkGitMetadata(path, objectsRoot);
  }
}

function gitInventory(root) {
  const head = git(root, 'head').trim();
  requireThat(oidPattern.test(head), 'INVALID_HEAD');
  const parseEntries = (output, index) => {
    requireThat(!output || output.endsWith('\0'), 'INVALID_INVENTORY');
    return output ? output.slice(0, -1).split('\0').map(line => {
      const match = (index ? /^(\d{6}) ([a-f0-9]+) 0\t(.+)$/u
        : /^(\d{6}) blob ([a-f0-9]+)\t(.+)$/u).exec(line);
      requireThat(match, 'UNSUPPORTED_GIT_ENTRY');
      return { path: match[3], mode: match[1], oid: match[2] };
    }).sort((a, b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0) : [];
  };
  const others = git(root, 'untracked');
  requireThat(!others || others.endsWith('\0'), 'INVALID_INVENTORY');
  return { head, inventory: {
    base: parseEntries(git(root, 'base'), false), index: parseEntries(git(root, 'index'), true),
    untracked: others ? others.slice(0, -1).split('\0').sort() : [],
  } };
}

function inventoryPaths(inventory) {
  keys(inventory, ['base', 'index', 'untracked']);
  for (const list of [inventory.base, inventory.index]) {
    ordered(list, entry => entry.path);
    for (const entry of list) {
      keys(entry, ['path', 'mode', 'oid']);
      requireThat(['100644', '100755'].includes(entry.mode) && typeof entry.oid === 'string'
        && oidPattern.test(entry.oid), 'INVALID_INVENTORY');
    }
  }
  ordered(inventory.untracked);
  const indexed = new Set(inventory.index.map(entry => entry.path));
  requireThat(inventory.untracked.every(path => !indexed.has(path)), 'INVALID_INVENTORY');
  return [...new Set([...inventory.base.map(entry => entry.path), ...indexed,
    ...inventory.untracked])].sort();
}

function canonicalManifest(value) {
  keys(value, ['version', 'kind', 'root', 'head', 'inventory', 'files', 'digest']);
  requireThat(value.version === 1 && value.kind === 'manifest' && typeof value.head === 'string'
    && oidPattern.test(value.head));
  absolutePath(value.root);
  const paths = inventoryPaths(value.inventory);
  ordered(value.files, entry => entry.path);
  requireThat(same(paths, value.files.map(file => file.path)), 'INCOMPLETE_INVENTORY');
  const untracked = new Set(value.inventory.untracked);
  const files = value.files.map(file => {
    keys(file, ['path', 'worktree']);
    if (file.worktree !== null) {
      keys(file.worktree, ['sha256', 'executable']);
      requireThat(typeof file.worktree.sha256 === 'string' && hashPattern.test(file.worktree.sha256)
        && typeof file.worktree.executable === 'boolean');
    }
    requireThat(!untracked.has(file.path) || file.worktree !== null, 'INVALID_INVENTORY');
    return { path: file.path, worktree: file.worktree === null ? null
      : { sha256: file.worktree.sha256, executable: file.worktree.executable } };
  });
  const entries = list => list.map(entry => ({ path: entry.path, mode: entry.mode, oid: entry.oid }));
  const body = { version: 1, kind: 'manifest', root: value.root, head: value.head,
    inventory: { base: entries(value.inventory.base), index: entries(value.inventory.index),
      untracked: value.inventory.untracked }, files };
  requireThat(typeof value.digest === 'string' && hashPattern.test(value.digest)
    && value.digest === hash(encoded(body)), 'DIGEST_MISMATCH');
  return { ...body, digest: value.digest };
}

function fileContent(root, path) {
  const fullPath = join(root, relativePath(path));
  const stat = checkedStat(fullPath);
  if (stat === null) return null;
  requireThat(stat.isFile(), 'SPECIAL_FILE_REJECTED');
  let fd;
  try {
    fd = openSync(fullPath, constants.O_RDONLY | constants.O_NOFOLLOW);
    const opened = fstatSync(fd, { bigint: true });
    requireThat(stat.dev === opened.dev && stat.ino === opened.ino, 'CONCURRENT_CHANGE');
    const sha256 = hash(readFileSync(fd));
    const after = fstatSync(fd, { bigint: true });
    requireThat(opened.size === after.size && opened.mtimeNs === after.mtimeNs
      && opened.ctimeNs === after.ctimeNs, 'CONCURRENT_CHANGE');
    return { sha256, executable: (opened.mode & 0o111n) !== 0n };
  } finally { if (fd !== undefined) closeSync(fd); }
}

function manifest(input) {
  keys(input, ['root']);
  const root = absolutePath(input.root);
  requireThat(checkedStat(root)?.isDirectory(), 'INVALID_ROOT');
  requireThat(checkedStat(join(root, '.git'))?.isDirectory(), 'UNSUPPORTED_REPOSITORY');
  checkGitMetadata(join(root, '.git'), join(root, '.git/objects'));
  requireThat(git(root, 'partial') === '', 'UNSUPPORTED_PARTIAL_CLONE');
  requireThat(git(root, 'root').replace(/\n$/u, '') === root, 'INVALID_ROOT');
  const initial = gitInventory(root);
  const paths = inventoryPaths(initial.inventory);
  const files = paths.map(path => ({ path, worktree: fileContent(root, path) }));
  requireThat(same(initial, gitInventory(root)), 'CONCURRENT_CHANGE');
  const body = { version: 1, kind: 'manifest', root, ...initial, files };
  return canonicalManifest({ ...body, digest: hash(encoded(body)) });
}

function compare(beforeInput, afterInput) {
  const before = canonicalManifest(beforeInput);
  const after = canonicalManifest(afterInput);
  requireThat(before.root === after.root && before.head === after.head
    && same(before.inventory.base, after.inventory.base), 'INCOMPATIBLE_MANIFESTS');
  function states(value) {
    const index = new Map(value.inventory.index.map(entry => [entry.path, entry]));
    const untracked = new Set(value.inventory.untracked);
    return new Map(value.files.map(file => [file.path,
      { worktree: file.worktree, index: index.get(file.path) ?? null, untracked: untracked.has(file.path) }]));
  }
  const left = states(before);
  const right = states(after);
  const added = [], removed = [], changed = [];
  for (const path of [...new Set([...left.keys(), ...right.keys()])].sort()) {
    const previous = left.get(path);
    const current = right.get(path);
    if (same(previous, current)) continue;
    if (!previous?.worktree && current?.worktree) added.push(path);
    else if (previous?.worktree && !current?.worktree) removed.push(path);
    else changed.push(path);
  }
  return { equal: added.length + removed.length + changed.length === 0, added, removed, changed };
}

function scope(input) {
  keys(input, ['before', 'after', 'allowed']);
  ordered(input.allowed);
  requireThat(input.allowed.length > 0 && input.allowed.every(path => !/[*?\[\]{}]/u.test(path)), 'INVALID_SCOPE');
  const differences = compare(input.before, input.after);
  const allowed = new Set(input.allowed);
  const violations = [...differences.added, ...differences.removed, ...differences.changed]
    .filter(path => !allowed.has(path)).sort();
  return { ...differences, withinScope: violations.length === 0, violations };
}

function timestamp(value) {
  text(value);
  requireThat(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/u.test(value)
    && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString() === value, 'INVALID_TIMESTAMP');
  return value;
}

function control(input) {
  keys(input, ['record', 'current']);
  const record = input.record;
  keys(record, ['version', 'kind', 'id', 'task', 'cycle', 'provenance', 'status', 'command',
    'cwd', 'executor', 'inputs', 'startedAt', 'endedAt', 'exitCode', 'resources']);
  requireThat(record.version === 1 && record.kind === 'control');
  text(record.id); text(record.task);
  requireThat(Number.isSafeInteger(record.cycle) && record.cycle > 0);
  requireThat(['REAL', 'APORTADA', 'ESTÁTICA', 'PENDIENTE'].includes(record.provenance));
  requireThat(['pending', 'running', 'passed', 'failed', 'interrupted'].includes(record.status), 'INVALID_STATE');
  requireThat(Array.isArray(record.command) && record.command.length > 0);
  record.command.forEach(text); // Descriptive data only. Never passed to a process API.
  keys(record.executor, ['id', 'profile']);
  text(record.executor.id); text(record.executor.profile);
  const inputs = canonicalManifest(record.inputs);
  requireThat(absolutePath(record.cwd) === inputs.root, 'INVALID_CWD');
  const { status, startedAt, endedAt, exitCode } = record;
  if (status === 'pending') requireThat(startedAt === null && endedAt === null && exitCode === null, 'INVALID_STATE');
  else {
    timestamp(startedAt);
    if (status === 'running') requireThat(endedAt === null && exitCode === null, 'INVALID_STATE');
    else {
      timestamp(endedAt);
      requireThat(endedAt >= startedAt, 'INVALID_STATE');
      if (status === 'interrupted') requireThat(exitCode === null, 'INVALID_STATE');
      else requireThat(Number.isInteger(exitCode) && exitCode >= 0 && exitCode <= 255
        && (status === 'passed' ? exitCode === 0 : exitCode > 0), 'INVALID_STATE');
    }
  }
  requireThat(Array.isArray(record.resources));
  const ids = new Set();
  for (const resource of record.resources) {
    keys(resource, ['id', 'kind', 'owner', 'locator', 'identity', 'state']);
    for (const field of ['id', 'owner', 'locator', 'identity']) text(resource[field]);
    requireThat(!ids.has(resource.id), 'DUPLICATE_RESOURCE');
    ids.add(resource.id);
    requireThat(['process', 'directory', 'browser', 'server'].includes(resource.kind)
      && ['active', 'released', 'unknown'].includes(resource.state), 'INVALID_RESOURCE');
  }
  const differences = compare(inputs, input.current);
  return { recordId: record.id, status, provenance: record.provenance,
    inputMatch: differences.equal, differences, resources: record.resources,
    requiresReconciliation: ['running', 'interrupted'].includes(status)
      || record.resources.some(resource => resource.state !== 'released') };
}

async function main() {
  const [operation, ...extra] = process.argv.slice(2);
  requireThat(extra.length === 0 && ['manifest', 'compare', 'scope', 'control'].includes(operation), 'INVALID_OPERATION');
  let source = '';
  process.stdin.setEncoding('utf8');
  for await (const chunk of process.stdin) {
    source += chunk;
    requireThat(source.length <= 64 * 1024 * 1024, 'INPUT_TOO_LARGE');
  }
  let input;
  try { input = JSON.parse(source); } catch { fail('INVALID_JSON'); }
  let result;
  if (operation === 'manifest') result = { manifest: manifest(input) };
  else if (operation === 'scope') {
    result = scope(input);
    if (!result.withinScope) process.exitCode = 1;
  } else if (operation === 'control') {
    result = control(input);
    if (!result.inputMatch) process.exitCode = 1;
  }
  else {
    keys(input, ['before', 'after']);
    result = compare(input.before, input.after);
    if (!result.equal) process.exitCode = 1;
  }
  process.stdout.write(encoded({ ok: true, operation, ...result }) + '\n');
}

try { await main(); }
catch (error) {
  const code = /^[A-Z_]+$/u.test(error.message) ? error.message : 'READ_OR_VALIDATION_FAILED';
  process.stdout.write(encoded({ ok: false, error: code }) + '\n');
  process.exitCode = 2;
}
