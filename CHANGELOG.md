# Changelog

Changes to the skills published from this catalog. Each skill also carries
its own `metadata.version` in its `SKILL.md`; this file is the human-readable
history across all of them.

## docs v2.2.0

### Changed

- `created` and `updated` are 24-hour datetime: `YYYY-MM-DD HH:MM` (was only date). Existing date-only values are still valid.

## docs v2.1.0

### Changed

- Implementation-note staleness is derived from git history (dr0011). Lint warns when a described path has commits after the note's own last commit, or uncommitted changes while the note has none. Committing a code change and its note update together satisfies it.

### Removed

- The `verified-at` field on implementation notes. Notes that still carry it draw a warning; remove it on touch.

## docs v2.0.0

### Changed

- Distributed as a skill in a skills.sh catalog instead of a bespoke git-tag registry (dr0010). Install with `npx skills add thegormangroup/skills --skill docs`; update with `npx skills update docs`.
- The skill now lives at `skills/docs/` in this repository. `templates/` renamed to `assets/`, matching the Agent Skills spec.
- A project's `docs/` subfolders (`requirements/`, `features/`, `decisions/`, `implementation/`, `tasks/`) are created the first time a document of that type is written, never scaffolded in advance.
- The retrofit warning — descriptive documents first, normative documents only once a person states the intent — moved from a paste-able prompt into `SKILL.md` itself, so an agent sees it without a human supplying it.

### Removed

- `starter/`, the once-copied file tree, and everything it held: folder guide READMEs, `AGENTS.md`, `CONTRIBUTING.md`, glossary, review lenses, pull request template, lint workflow, and the adoption decision record. Each was either a paraphrase of a rule already in `SKILL.md`, or specific to one project and out of place in a shared catalog.
- `prompts/`, the paste-into-any-agent instructions. Every agent that installs a skill already reads its `name` and `description` at session start; a separate paste step duplicated that discovery mechanism.
- `sync.sh`, `pre-commit.sh`, and `.agents/docs.lock` — the custom install/update/pin mechanism, replaced by the `skills` command-line tool.

## docs v1.0.2

### Fixed

- Tasks live under `docs/tasks/` with every other document type. `.agents/` holds skills and the lock file only. Index and lint walk a single root (`docs/`). Applications with an existing `.agents/tasks/` move those files to `docs/tasks/`.

## docs v1.0.1

### Changed

- Renamed throughout: this is the docs system, not "the convention". File and folder names use plain `docs`. Prose says "the docs system" only where "docs" alone would be ambiguous.

### Fixed

- Identifiers used as examples in prose no longer count as cross-references. Frontmatter relationships are authoritative and error when dangling; prose mentions warn; identifiers in backticks or code blocks are ignored (dr0009).

## docs v1.0.0

### Added

- Five document types with templates: business requirement, feature specification, decision record, technical implementation, task.
- The two-truths rule for resolving document-versus-code conflicts.
- Two-letter identifiers (`br`, `fs`, `dr`, `ti`, `tk`) with acceptance criteria as `fs0000.ac0`.
- `docs-index.cjs` for querying frontmatter without loading documents.
- `docs-lint.cjs` for structural validation, criteria-to-test coverage, and staleness detection against git history.
- `sync.sh` for install and update by pinned git tag.
- Optional `pre-commit.sh` and a GitHub Actions workflow.
- Starter files: `AGENTS.md`, `CONTRIBUTING.md`, folder guides, glossary, review lenses, system overview, pull request template.
- Prompts for publishing, greenfield install, phased retrofit, and daily use.
