#!/usr/bin/env node
/**
 * docs-lint.cjs — validate the documentation corpus.
 *
 *   node docs-lint.cjs                 report errors and warnings
 *   node docs-lint.cjs --strict        warnings fail too
 *   node docs-lint.cjs --no-coverage   skip the criteria-to-test check
 *
 * Exit codes: 0 clean or warnings only, 1 errors found.
 *
 * Errors (fail the build):
 *   missing or malformed frontmatter
 *   missing required fields for the document type
 *   duplicate identifiers
 *   identifier prefix or filename does not match the type
 *   invalid status for the type
 *   cross-reference to an identifier that does not exist
 *   task marked agent-ready without scope or done-when criteria
 *   superseded decision that does not name its replacement
 *
 * Warnings (reported, do not fail):
 *   acceptance criterion with no test referencing it
 *   implementation note whose described paths changed after the note did
 *   implementation note still carrying the obsolete verified-at field
 *   document on an outdated template version
 *   document with reviewed: false
 *   requirement with no features, feature with no requirement
 *
 * Node built-ins only. No dependencies.
 */

'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const lib = require('./docs-lib.cjs');

const REQUIRED_COMMON = [
  'id', 'title', 'type', 'status', 'owner',
  'created', 'updated', 'template-version', 'reviewed',
];

const REQUIRED_BY_TYPE = {
  requirement: ['satisfied-by'],
  feature: ['implements'],
  decision: ['supersedes', 'superseded-by'],
  implementation: ['describes'],
  task: ['agent-ready', 'scope'],
};

const STATUSES = {
  requirement: ['draft', 'active', 'retired'],
  feature: ['draft', 'active', 'retired'],
  decision: ['proposed', 'accepted', 'rejected', 'superseded'],
  implementation: ['active', 'retired'],
  task: ['idea', 'backlog', 'ready', 'in-progress', 'blocked', 'closed', 'dropped'],
};

const PREFIX = {
  requirement: 'br',     // business requirement
  feature: 'fs',         // feature specification
  decision: 'dr',        // decision record
  implementation: 'ti',  // technical implementation
  task: 'tk',
};

// Directories the criteria-to-test scan never descends into. Covers the
// dependency and build directories of every stack this is likely to meet;
// add your own here rather than in the walker.
const CODE_SKIP = new Set([
  '.git', 'docs', '.agents', 'skills',
  'node_modules', 'bower_components',              // javascript
  'vendor', 'bootstrap', 'storage',                // php / composer / laravel
  '.venv', 'venv', '__pycache__',                  // python
  'target', 'bin', 'obj',                          // jvm / rust / dotnet
  'dist', 'build', 'out', 'public', 'coverage', 'tmp', 'cache',
]);

// Extensions the scan skips: binaries, and generated files large enough to
// slow the walk down without ever containing a criterion identifier.
const SKIP_EXT = new Set([
  '.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg', '.ico', '.bmp',
  '.pdf', '.zip', '.gz', '.tar', '.mp3', '.mp4', '.mov', '.wav',
  '.woff', '.woff2', '.ttf', '.eot', '.otf',
  '.min.js', '.min.css', '.map',
]);

const SKIP_FILES = new Set([
  'package-lock.json', 'yarn.lock', 'pnpm-lock.yaml',
  'composer.lock', 'Gemfile.lock', 'poetry.lock', 'Cargo.lock',
]);

function git(args, cwd) {
  try {
    return execFileSync('git', args, {
      cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 20000,
    }).trim();
  } catch (e) {
    return null;
  }
}

function codeText(root) {
  const chunks = [];
  const visit = (dir) => {
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch (e) {
      return;
    }
    for (const entry of entries) {
      if (entry.name.startsWith('.')) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (!CODE_SKIP.has(entry.name)) visit(full);
      } else if (entry.isFile()) {
        if (SKIP_FILES.has(entry.name)) continue;
        const ext = path.extname(entry.name).toLowerCase();
        if (SKIP_EXT.has(ext)) continue;
        if (entry.name.endsWith('.min.js') || entry.name.endsWith('.min.css')) continue;
        try {
          if (fs.statSync(full).size > 2000000) continue;
          chunks.push(fs.readFileSync(full, 'utf8'));
        } catch (e) { /* unreadable, skip */ }
      }
    }
  };
  visit(root);
  return chunks.join('\n');
}

function list(v) {
  if (Array.isArray(v)) return v;
  return v === undefined || v === null || v === '' ? [] : [v];
}

function main() {
  const argv = process.argv.slice(2);
  const strict = argv.includes('--strict');
  const noCoverage = argv.includes('--no-coverage');
  const rootIdx = argv.indexOf('--root');
  const root = lib.repoRoot(rootIdx === -1 ? undefined : argv[rootIdx + 1]);

  const docs = lib.loadDocs(root);
  const errors = [];
  const warnings = [];
  const err = (d, m) => errors.push(`ERROR ${d.path || '?'}: ${m}`);
  const warn = (d, m) => warnings.push(`WARN  ${d.path || '?'}: ${m}`);

  const seen = new Map();

  for (const d of docs) {
    if (!d._hasFrontmatter) {
      err(d, 'no frontmatter block');
      continue;
    }

    const type = String(d.type || '').toLowerCase();
    if (!Object.prototype.hasOwnProperty.call(REQUIRED_BY_TYPE, type)) {
      err(d, `unknown or missing type: ${JSON.stringify(d.type)}`);
      continue;
    }

    for (const field of REQUIRED_COMMON.concat(REQUIRED_BY_TYPE[type])) {
      if (!Object.prototype.hasOwnProperty.call(d, field)) {
        err(d, `missing required field: ${field}`);
      }
    }

    const id = String(d.id || '');
    if (!lib.ID_EXACT.test(id)) {
      err(d, `identifier is malformed: ${JSON.stringify(id)} (expected e.g. ${PREFIX[type]}0001)`);
    } else {
      if (seen.has(id)) err(d, `duplicate identifier ${id} also used by ${seen.get(id)}`);
      else seen.set(id, d.path);

      if (!id.startsWith(PREFIX[type])) {
        err(d, `identifier prefix does not match type ${type} (expected ${PREFIX[type]})`);
      }
      if (!path.basename(d.path).toLowerCase().startsWith(id)) {
        err(d, `filename must begin with ${id}`);
      }
    }

    const status = String(d.status || '').toLowerCase();
    if (!STATUSES[type].includes(status)) {
      err(d, `invalid status ${JSON.stringify(status)} for ${type}`);
    }

    if (String(d['template-version']) !== lib.CURRENT_TEMPLATE_VERSION) {
      warn(d, `template-version ${d['template-version']} (current ${lib.CURRENT_TEMPLATE_VERSION}) `
        + '— migrate next time you touch this file');
    }
    if (!d.reviewed) warn(d, 'reviewed: false — no human has signed off');

    if (type === 'task' && d['agent-ready'] === true) {
      if (!list(d.scope).length) err(d, 'agent-ready task has no scope');
      const featureRefs = d._refs.filter((r) => r.startsWith('fs'));
      if (!d._bodyLower.includes('done when') && !featureRefs.length) {
        err(d, 'agent-ready task has no done-when section and cites no feature');
      }
      if (list(d['blocked-by']).length) {
        err(d, `agent-ready task is blocked by ${list(d['blocked-by']).join(', ')}`);
      }
    }

    if (type === 'decision' && status === 'superseded' && !list(d['superseded-by']).length) {
      err(d, 'superseded decision does not name its replacement');
    }

    if (type === 'requirement' && status === 'active' && !list(d['satisfied-by']).length) {
      warn(d, 'active requirement has no features');
    }
    if (type === 'feature' && status === 'active' && !list(d.implements).length) {
      warn(d, 'active feature has no parent requirement');
    }
  }

  for (const d of docs) {
    for (const ref of d._refsDeclared || []) {
      if (!seen.has(ref)) {
        err(d, `frontmatter declares a relationship to ${ref}, which does not exist`);
      }
    }
    for (const ref of d._refsMentioned || []) {
      if (!seen.has(ref)) {
        warn(d, `prose mentions ${ref}, which does not exist — if it is an `
          + 'example rather than a reference, put it in backticks');
      }
    }
  }

  if (!noCoverage) {
    const haystack = codeText(root);
    for (const d of docs) {
      if (String(d.type || '').toLowerCase() !== 'feature') continue;
      if (String(d.status || '').toLowerCase() !== 'active') continue;
      for (const c of d._criteria) {
        const token = `${d.id}.${c}`;
        if (!haystack.includes(token)) warn(d, `no test references ${token}`);
      }
    }
  }

  // Implementation-note staleness (dr0011). A note is current when no
  // described path has changed since the note itself last changed. Editing
  // the note in the same commit as the code counts as verifying it.
  const inGit = git(['rev-parse', '--is-inside-work-tree'], root) === 'true';
  const dirty = (p) => Boolean(git(['status', '--porcelain', '--', p], root));

  for (const d of docs) {
    if (String(d.type || '').toLowerCase() !== 'implementation') continue;
    const paths = list(d.describes);

    if (Object.prototype.hasOwnProperty.call(d, 'verified-at')) {
      warn(d, 'verified-at is no longer used (dr0011); remove it');
    }
    if (!paths.length) {
      warn(d, "describes no paths; staleness cannot be checked until 'describes' is filled in");
      continue;
    }

    const present = paths.filter((p) => {
      if (fs.existsSync(path.join(root, p))) return true;
      err(d, `describes missing path: ${p}`);
      return false;
    });

    // An uncommitted edit to the note means it is being updated alongside
    // whatever changed; nothing to compare against yet.
    if (!inGit || dirty(d.path)) continue;
    const noteCommit = git(['log', '-1', '--format=%H', '--', d.path], root);
    if (!noteCommit) continue;

    for (const p of present) {
      const since = git(['log', '--format=%H', `${noteCommit}..HEAD`, '--', p], root);
      if (since) {
        const count = since.split('\n').filter(Boolean).length;
        warn(d, `${p} has ${count} commit(s) since this note last changed; re-verify the note`);
      }
      if (dirty(p)) {
        warn(d, `${p} has uncommitted changes and this note does not; re-verify the note`);
      }
    }
  }

  for (const line of errors) process.stdout.write(`${line}\n`);
  for (const line of warnings) process.stdout.write(`${line}\n`);
  process.stdout.write(
    `\n${errors.length} error(s), ${warnings.length} warning(s), ${docs.length} document(s)\n`,
  );

  return (errors.length || (strict && warnings.length)) ? 1 : 0;
}

process.exit(main());
