#!/usr/bin/env node
const { execFileSync } = require('node:child_process');
const { existsSync, readFileSync, readdirSync } = require('node:fs');
const { join } = require('node:path');

const records = [
  'AGENTS.md',
  'docs/PROJECT_BACKLOG.md',
  'docs/PROJECT_CONTINUITY.md',
  'docs/DESIGN_SYSTEM.md',
  'docs/ARCHITECTURE.md',
];
const statuses = new Set([
  'OPEN', 'IN_PROGRESS', 'IMPLEMENTED_UNVERIFIED', 'VERIFIED', 'BLOCKED',
  'DEFERRED', 'ONGOING', 'EXISTING', 'VERIFY', 'TESTED_AT_CHECKPOINT',
]);
const evidenceStatuses = ['IMPLEMENTED_UNVERIFIED', 'VERIFIED', 'TESTED_AT_CHECKPOINT'];
const taskId = /^[A-Z]{2}-[0-9]{2,}$/;
const nonempty = (value) => typeof value === 'string' && value.trim().length > 0;

function requireValid(condition, message) {
  if (!condition) throw new Error(message);
}

function parseBacklog(markdown) {
  const tasks = new Map();
  const lines = markdown.split(/\r?\n/);
  const header = lines.indexOf('| ID | Status | Task | Depends on | Acceptance / evidence |');
  requireValid(header >= 0, 'Missing backlog table');
  requireValid(/^\s*\|(?:\s*:?-{3,}:?\s*\|){5}\s*$/.test(lines[header + 1]),
    'Invalid backlog table separator');
  const scopePrefix = 'Source-only verification IDs: ';
  const scopeLines = lines.slice(0, header).filter((line) => line.startsWith(scopePrefix));
  requireValid(scopeLines.length === 1, 'Expected one source-only verification ID list');
  const sourceIds = scopeLines[0].slice(scopePrefix.length).split(',').map((id) => id.trim());
  const sourceTasks = new Set(sourceIds);
  requireValid(sourceTasks.size === sourceIds.length && sourceIds.every((id) => taskId.test(id)),
    'Invalid or duplicate source-only verification ID');
  for (const line of lines.slice(header + 2).filter((line) => line.trim())) {
    const columns = line.trim().split('|').map((column) => column.trim());
    const [start, id, status, title, dependsOn, acceptance, end] = columns;
    requireValid(columns.length === 7 && start === '' && end === '' &&
      taskId.test(id) && title && acceptance, `Invalid backlog row: ${line}`);
    requireValid(!tasks.has(id), `Duplicate task ID: ${id}`);
    requireValid(statuses.has(status), `${id}: invalid status ${status}`);
    const dependencies = dependsOn === '—' ? [] : dependsOn.split(',').map((id) => id.trim());
    requireValid(new Set(dependencies).size === dependencies.length, `${id}: duplicate dependency`);
    tasks.set(id, { id, status, title, dependencies, scope: sourceTasks.has(id) ? 'source' : 'device' });
  }
  requireValid(tasks.size >= 134, `Expected at least 134 task IDs, found ${tasks.size}`);
  for (const id of sourceTasks) {
    requireValid(tasks.has(id), `Unknown source-only verification ID: ${id}`);
  }

  const validated = new Set();
  const visiting = new Set();
  function visit(id) {
    requireValid(!visiting.has(id), `Dependency cycle at ${id}`);
    if (validated.has(id)) return;
    visiting.add(id);
    for (const dependency of tasks.get(id).dependencies) {
      requireValid(tasks.has(dependency), `${id}: unknown dependency "${dependency}"`);
      visit(dependency);
    }
    visiting.delete(id);
    validated.add(id);
  }
  for (const id of tasks.keys()) visit(id);
  return tasks;
}

function validateEvidence(task, evidence) {
  const { id, status } = task;
  const check = (condition, message) => requireValid(condition, `${id}: ${message}`);
  check(evidence?.taskId === id && evidence.status === status, 'evidence ID/status must match backlog');
  check(nonempty(evidence.revision) && nonempty(evidence.changes), 'revision and changes are required');
  check(Array.isArray(evidence.blockers) && evidence.blockers.every(nonempty), 'blockers must be a list of descriptions');
  check(status !== 'BLOCKED' || evidence.blockers.length > 0, 'blocked task must record a blocker');
  check(evidence.scope === task.scope, `evidence scope must match backlog scope (${task.scope})`);
  check(Array.isArray(evidence.sourceChecks) && evidence.sourceChecks.every((result) =>
    nonempty(result?.command) && ['passed', 'failed'].includes(result.result) && nonempty(result.details)
  ), 'source checks must record command, result and details');

  for (const platform of ['ios', 'android']) {
    const result = evidence.devices?.[platform];
    const allowed = evidence.scope === 'source'
      ? ['not-applicable']
      : ['not-run', 'passed', 'failed'];
    check(allowed.includes(result?.result) && nonempty(result.details), `invalid ${platform} device evidence`);
    if (['passed', 'failed'].includes(result.result)) {
      check(nonempty(result.target) && nonempty(result.artifact), `${platform} result requires a runtime target and evidence reference`);
    }
  }

  if (evidenceStatuses.includes(status)) {
    check(evidence.sourceChecks.some(({ result }) => result === 'passed'), 'a passed source check is required');
  }
  if (status === 'VERIFIED') {
    check(evidence.sourceChecks.every(({ result }) => result === 'passed'), 'verified source checks must pass');
    check(evidence.blockers.length === 0, 'verified task cannot have blockers');
    if (evidence.scope === 'device') {
      check(['ios', 'android'].every((platform) => evidence.devices[platform].result === 'passed'),
        'verified device scope requires passed iOS and Android evidence');
    }
  }
}

function readEvidence(path, task) {
  try {
    const evidence = JSON.parse(readFileSync(path, 'utf8'));
    validateEvidence(task, evidence);
    return evidence;
  } catch (error) {
    throw new Error(`${path}: ${error.message}`);
  }
}

function run(root, args) {
  const [mode, id, evidencePath] = args;
  requireValid((mode === 'validate' && args.length === 1) ||
    (['startup', 'handoff'].includes(mode) && taskId.test(id) && args.length <= 3),
  'Usage: project-workflow.cjs validate | startup <task-ID> [evidence.json] | handoff <task-ID> [evidence.json]');

  const contents = records.map((record) => {
    const content = readFileSync(join(root, record), 'utf8');
    requireValid(nonempty(content), `Empty required record: ${record}`);
    return content;
  });
  const tasks = parseBacklog(contents[1]);
  const task = tasks.get(id);
  if (mode !== 'validate') {
    requireValid(task, `Unknown task ID: ${id}`);
    requireValid(task.status !== 'DEFERRED', `${id} is deferred`);
  }

  const evidenceDirectory = join(root, 'docs/task-evidence');
  const files = new Set(readdirSync(evidenceDirectory).filter((name) => name.endsWith('.json')));
  for (const file of files) {
    const evidenceTask = tasks.get(file.slice(0, -5));
    requireValid(evidenceTask, `Evidence belongs to unknown task: ${file}`);
    readEvidence(join(evidenceDirectory, file), evidenceTask);
  }
  for (const entry of tasks.values()) {
    requireValid(!evidenceStatuses.includes(entry.status) || files.has(`${entry.id}.json`),
      `Missing recorded evidence for ${entry.id}`);
  }
  if (mode === 'validate') {
    console.log(`Validated ${tasks.size} backlog tasks, ${records.length} required records and ${files.size} evidence files.`);
    return;
  }

  const path = evidencePath || join(evidenceDirectory, `${id}.json`);
  requireValid(existsSync(path), `Missing evidence for ${id}: ${path}`);
  const evidence = readEvidence(path, task);
  if (mode === 'startup') {
    console.log(execFileSync('git', ['status', '--short', '--branch'], { cwd: root, encoding: 'utf8' }).trimEnd());
  }
  console.log(`${mode}: ${id} | ${task.status} | ${task.title}`);
  console.log(`Verification scope: ${task.scope}, source checks: ${evidence.sourceChecks.length}, iOS: ${evidence.devices.ios.result}, Android: ${evidence.devices.android.result}`);
  console.log(`Dependencies: ${task.dependencies.map((dependency) =>
    `${dependency} (${tasks.get(dependency).status})`).join(', ') || 'none'}`);
}

if (require.main === module) {
  try {
    run(join(__dirname, '..'), process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

module.exports = { parseBacklog, validateEvidence, run };
