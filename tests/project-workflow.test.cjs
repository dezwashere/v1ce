const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { test } = require('node:test');
const { parseBacklog, validateEvidence } = require('../scripts/project-workflow.cjs');

const root = join(__dirname, '..');
const backlog = readFileSync(join(root, 'docs/PROJECT_BACKLOG.md'), 'utf8');

test('backlog validates the inventory and rejects invalid rows or dependencies', () => {
  assert.ok(parseBacklog(backlog).size >= 134);
  const minimum = backlog.split('\n').filter((line) => /^\| [A-Z]{2}-\d+ \|/.test(line)).slice(0, 134);
  const header = backlog.split('\n').filter((line) =>
    line.startsWith('| ID |') || line.startsWith('|---') || line.startsWith('Source-only verification IDs:'));
  assert.throws(() => parseBacklog([...header, ...minimum.slice(0, -1)].join('\n')), /at least 134/);
  assert.throws(() => parseBacklog(backlog.replace('|---|---|---|---|---|', '')), /table separator/);
  assert.throws(() => parseBacklog(backlog.replace('| CT-02 |', '| CT-01 |')), /Duplicate task ID/);
  assert.throws(() => parseBacklog(backlog.replace('| IN_PROGRESS |', '| INVALID |')), /invalid status/);
  assert.throws(() => parseBacklog(backlog.replace('| DS-12 | Requirement', '| ZZ-99 | Requirement')), /unknown dependency/);
  assert.throws(() => parseBacklog(backlog.replace('| DS-12 | Requirement', '| DS-13 | Requirement')), /Dependency cycle/);
});

test('verified evidence distinguishes source results from iOS and Android runtime results', () => {
  const task = { id: 'CT-13', status: 'VERIFIED', scope: 'source' };
  const evidence = {
    taskId: task.id,
    status: task.status,
    scope: 'source',
    revision: 'test revision',
    changes: 'test change',
    blockers: [],
    sourceChecks: [{ command: 'npm test', result: 'passed', details: 'exit 0' }],
    devices: {
      ios: { result: 'not-applicable', details: 'source scope' },
      android: { result: 'not-applicable', details: 'source scope' },
    },
  };
  validateEvidence(task, evidence);
  assert.throws(() => validateEvidence(task, { ...evidence, taskId: 'CT-12' }), /ID\/status/);
  assert.throws(() => validateEvidence(task, { ...evidence, sourceChecks: [] }), /passed source check/);
  const deviceTask = { ...task, scope: 'device' };
  assert.throws(() => validateEvidence(deviceTask, evidence), /scope must match backlog/);
  const deviceEvidence = {
    ...evidence,
    scope: 'device',
    devices: {
      ios: { result: 'passed', details: 'flow passed', target: 'iOS simulator', artifact: 'ios-run.log' },
      android: { result: 'not-run', details: 'emulator unavailable' },
    },
  };
  assert.throws(() => validateEvidence(deviceTask, deviceEvidence), /requires passed iOS and Android/);
  deviceEvidence.devices.android = { result: 'passed', details: 'flow passed', target: 'Android emulator' };
  assert.throws(() => validateEvidence(deviceTask, deviceEvidence), /evidence reference/);
  deviceEvidence.devices.android.artifact = 'android-run.log';
  validateEvidence(deviceTask, deviceEvidence);
});

test('CLI validates records and fails closed for unknown, deferred and missing or invalid evidence', (t) => {
  const fixture = mkdtempSync(join(tmpdir(), 'v1ce-workflow-'));
  t.after(() => rmSync(fixture, { recursive: true, force: true }));
  cpSync(join(root, 'docs'), join(fixture, 'docs'), { recursive: true });
  cpSync(join(root, 'AGENTS.md'), join(fixture, 'AGENTS.md'));
  cpSync(join(root, 'scripts/project-workflow.cjs'), join(fixture, 'project-workflow.cjs'));
  const invoke = (...args) => spawnSync(process.execPath, [
    '-e', 'require(process.argv[1]).run(process.argv[2], process.argv.slice(3))',
    join(fixture, 'project-workflow.cjs'), fixture, ...args,
  ], { encoding: 'utf8' });
  assert.equal(invoke('validate').status, 0);
  assert.equal(invoke('handoff', 'CT-13').status, 0);
  for (const [args, error] of [
    [['startup', 'ZZ-99'], /Unknown task ID/],
    [['startup', 'WG-01'], /is deferred/],
    [['handoff', 'WG-01'], /is deferred/],
    [['startup', 'CT-02'], /Missing evidence/],
    [['handoff', 'CT-02'], /Missing evidence/],
  ]) {
    const result = invoke(...args);
    assert.equal(result.status, 1);
    assert.match(result.stderr, error);
  }
  const record = join(fixture, 'docs/task-evidence/CT-13.json');
  const original = readFileSync(record);
  rmSync(record);
  assert.match(invoke('validate').stderr, /Missing recorded evidence for CT-13/);
  writeFileSync(record, '{');
  assert.equal(invoke('handoff', 'CT-13').status, 1);
  writeFileSync(record, original);
  rmSync(join(fixture, 'docs/DESIGN_SYSTEM.md'));
  assert.match(invoke('validate').stderr, /ENOENT.*DESIGN_SYSTEM\.md/);
});

test('CI and manual development OTA share the full check before publishing', () => {
  const ci = readFileSync(join(root, '.github/workflows/typecheck.yml'), 'utf8');
  const ota = readFileSync(join(root, '.github/workflows/publish-phone-update.yml'), 'utf8');
  const scripts = require('../package.json').scripts;
  assert.equal(scripts.check, 'npm run workflow:validate && npm run typecheck && npm test');
  assert.equal(scripts.test, 'node --test tests/*.test.cjs');
  assert.match(ci, /node-version: 22\.23\.5\n\s+cache: npm/);
  assert.match(ci, /run: npm ci\n\s+- run: npm run check/);
  const trigger = ota.split('\non:\n')[1].split(/\n\S/)[0];
  assert.deepEqual(trigger.match(/^ {2}\w+:/gm), ['  workflow_dispatch:']);
  assert.match(trigger, /confirm_development_publish:[\s\S]*type: boolean\n\s+required: true\n\s+default: false/);
  const guard = ota.indexOf("github.event_name != 'workflow_dispatch' || inputs.confirm_development_publish != true");
  const install = ota.indexOf('run: npm ci');
  const checks = ota.indexOf('run: npm run check');
  const credentials = ota.indexOf('secrets.EXPO_TOKEN');
  const publish = ota.indexOf('update --channel development --environment development --platform all');
  assert.ok(guard >= 0 && guard < install && install < checks && checks < credentials && credentials < publish);
  assert.match(ota.slice(guard, install), /exit 1/);
});
