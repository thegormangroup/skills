# The docs system — portable documentation for agent-assisted work

Markdown documents with structured frontmatter, version controlled alongside
the code, readable by any editor, any repository host, any person, and any
agent. Distributed by git tag, pinned per repository, machine-validated.

## What is in this bundle

```
skill/                       The system itself. This is what gets
  SKILL.md                   distributed and vendored into applications.
  VERSION
  templates/                 One per document type. Copy, do not improvise.
    requirement.md
    feature.md
    decision.md
    implementation.md
    task.md
  scripts/
    docs-index.cjs           Query frontmatter without loading files.
    docs-lint.cjs            Validate structure, coverage, and staleness.
    docs-lib.cjs             Shared parsing. Node built-ins only.
    sync.sh                  Install and update by git tag.
    pre-commit.sh            Optional local guard.

starter/                     Copied into a repository on first install.
  AGENTS.md                  Always loaded. Short by design.
  CONTRIBUTING.md
  CHANGELOG.md
  .agents/docs.lock          source= and ref=. Survives sync.
  .agents/tasks/README.md
  .github/pull_request_template.md
  .github/workflows/docs-lint.yml
  docs/README.md
  docs/glossary.md
  docs/review-lenses.md
  docs/requirements/README.md
  docs/features/README.md
  docs/decisions/README.md
  docs/decisions/dr0001-adopt-docs-system.md
  docs/implementation/README.md
  docs/implementation/ti0001-system-overview.md

prompts/                     Paste into any agent, any tool.
  00-publish.md   Set up the central repository and versioning.
  01-new-application.md          Greenfield install.
  02-existing-application.md     Phased retrofit. Read the warning first.
  03-working-prompts.md          Everyday and unattended-run prompts.
```

## Which of these is a git repository

One repository, called something like `docs`, that you own
and push to your git host. **This bundle is that repository's contents** — the
directory `agent-docs/` is the repository root. Copy it, `git init`,
tag `v1.0.0`, push.

Nothing else here is a repository:

- The `.tar.gz` is the same directory, zipped, for downloading. Unpack it and
  throw it away. There is only one copy of every file.
- `skill/SKILL.md` is the single copy of the system. It appears twice only
  because you are looking at both the unpacked directory and the archive of it.

The three directories have different destinies:

| Directory | Where it ends up |
|---|---|
| `skill/` | Copied into every application at `.agents/skills/docs/` by `sync.sh`. Centrally owned. Never edited inside an application. |
| `starter/` | Copied into an application **once**, on first install. Then it is that application's own files, edited freely. Never synced again. |
| `prompts/` | Stays in the docs system repository. For you to read and paste. Never copied into an application. |

So: one docs system repository, and N application repositories that each vendor
a pinned copy of `skill/` and own their copy of what came from `starter/`.

## The rule everything hangs on

**Normative documents state intent and outrank the code**: requirements,
features, decisions. Code that contradicts them is a defect.

**Descriptive documents describe what exists and are outranked by the code**:
implementation notes. A document that contradicts the code is stale.

Same rule resolves both directions of conflict. It is in `AGENTS.md` verbatim
so agents read it every session.

## Order of operations

1. `prompts/00-publish.md` — stand up the central repository,
   tag `v1.0.0`.
2. `prompts/01-new-application.md` or `prompts/02-existing-application.md` —
   install into one application. Finish it before starting a second.
3. `prompts/03-working-prompts.md` — daily use.

## Runtime requirements

Node 14 or newer, and git. Nothing else — no package.json, no install step, no
dependencies. Scripts use the `.cjs` extension so they run whether or not the
host repository sets `"type": "module"`.

**This is a real constraint, and it is the only one.** Node is not preinstalled
on any operating system. It has to be on whatever machine runs the scripts: a
developer laptop if you use the pre-commit hook, and the continuous integration
runner otherwise.

For a PHP-only project that may not be true locally. Options, in order:

1. Install Node. Most PHP projects of any size already have it for asset
   building.
2. Run the lint only in continuous integration. `actions/setup-node` is one
   step, and the pre-commit hook exits silently when `node` is absent rather
   than blocking your commit.
3. Port the three scripts to PHP. Possible, but then two implementations have
   to be kept in step, which is exactly the drift this system exists to
   prevent. Pick one runtime.

## What "any stack" actually means

**Nothing in the scripts is JavaScript-specific.** They read Markdown and shell
out to git. The criteria-to-test check is plain string matching over every
non-dependency file in the repository, so a PHPUnit docblock, a Pest test name,
a Go test function, or a Jest description all satisfy it identically:

```php
/** @covers fs0014.ac1 */
public function test_invitation_expires_after_thirty_days(): void
```

```js
// fs0014.ac1
test('invitation expires after thirty days', () => {});
```

Verified against a PHP repository containing no JavaScript at all, including a
decoy identifier planted in `vendor/` to confirm dependency directories are
skipped.

## Order of operations

1. `prompts/00-publish.md` — stand up the central repository,
   tag `v1.0.0`.
2. `prompts/01-new-application.md` or `prompts/02-existing-application.md` —
   install into one application. Finish it before starting a second.
3. `prompts/03-working-prompts.md` — daily use.

## Requirements, and what "any stack" actually means

Node 14 or newer, and git. Nothing else — no package.json, no install step, no
dependencies. Scripts use the `.cjs` extension so they run whether or not the
host repository sets `"type": "module"`.

**Nothing in the scripts is JavaScript-specific.** They read Markdown and shell
out to git. The criteria-to-test check is plain string matching over every
non-dependency file in the repository, so a PHPUnit docblock, a Pest test name,
a Go test function, or a Jest description all satisfy it identically. Verified
against a PHP repository with no JavaScript in it, including a decoy identifier
planted in `vendor/` to confirm dependency directories are skipped.

The one real constraint is that **Node must be installed on the machine running
the scripts**. On a PHP-only project that may not be true locally. Options, in
order of preference:

1. Install Node on the development machine. Almost every PHP project of any
   size already has it for asset building.
2. Run the lint only in continuous integration — `actions/setup-node` is a
   single step, and the pre-commit hook exits silently when `node` is absent
   rather than blocking the commit.
3. Port the three scripts to PHP. Possible, but then two implementations have
   to be kept in step, which is exactly the drift this system exists to
   prevent. Pick one runtime.

## Verifying it works

```
node .agents/skills/docs/scripts/docs-index.cjs
node .agents/skills/docs/scripts/docs-lint.cjs
bash    .agents/skills/docs/scripts/sync.sh --check
```

Lint exits non-zero on structural errors only. Warnings — unreviewed documents,
stale implementation notes, acceptance criteria with no test — are reported and
do not fail the build unless you pass `--strict`.
