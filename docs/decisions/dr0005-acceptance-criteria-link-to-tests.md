---
id: dr0005
title: Acceptance criteria are linked to tests by plain string matching
type: decision
status: accepted
owner: engineering
created: 2026-08-27
updated: 2026-08-27
template-version: 1.0.0
reviewed: true
supersedes: []
superseded-by: []
affects: []
---

# dr0005 — Acceptance criteria are linked to tests by plain string matching

## Context

Every document in the system rots silently. A machine-verifiable link between a
document and the code is needed, or the whole corpus is unfalsifiable prose.

## Decision

Feature specifications carry numbered acceptance criteria with stable
identifiers. A test claims a criterion by containing that identifier string
anywhere — test name, docblock, comment, or attribute. `docs-lint.cjs` scans
every non-dependency file and warns about criteria nothing references.

## Alternatives considered

- **A test framework plugin per language.** Rejected. Would need a Jest
  reporter, a PHPUnit extension, a Go helper, and so on, each maintained
  separately. Breaks "any stack" on day one.
- **A manual coverage table in the document.** Rejected. Manual mappings are
  the first thing to go stale, and nothing checks them.
- **Parsing test files properly.** Rejected. Requires a parser per language for
  no gain over substring matching.
- **No link at all.** Rejected. This is the single mechanism that makes drift
  visible rather than silent.

## Consequences

Works in any language with no configuration. The cost is false positives: an
identifier mentioned in a comment anywhere counts as coverage, so the check
proves a claim exists, not that it is tested. Treated as a warning, never an
error, for that reason. Dependency directories and lock files are skipped so a
vendored copy of a document cannot satisfy the check.

## Scope

`skill/scripts/docs-lint.cjs`, `skill/templates/feature.md`.
