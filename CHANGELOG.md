# Changelog

Changes to the system. Applications see these when they run `sync.sh --check`.

## v1.0.2

### Fixed
- Tasks live under `docs/tasks/` with every other document type. `.agents/` holds skills and the lock file only. Index and lint walk a single root (`docs/`). Applications with an existing `.agents/tasks/` move those files to `docs/tasks/`.

## v1.0.1

### Changed
- Renamed throughout: this is the docs system, not "the convention". File and folder names use plain `docs`. Prose says "the docs system" only where "docs" alone would be ambiguous.

### Fixed
- Identifiers used as examples in prose no longer count as cross-references. Frontmatter relationships are authoritative and error when dangling; prose mentions warn; identifiers in backticks or code blocks are ignored (dr0009).

## v1.0.0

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
