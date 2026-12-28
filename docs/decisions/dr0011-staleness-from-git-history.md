---
id: dr0011
title: Implementation-note staleness is derived from git history
type: decision
status: accepted
owner: engineering
created: 2026-11-24
updated: 2026-11-24
template-version: 1.0.0
reviewed: false
supersedes: []
superseded-by: []
affects: []
---

# dr0011 — Implementation-note staleness is derived from git history

## Context

Implementation notes carried a required `verified-at` field holding the commit hash at which the note was last checked against the code. Lint flagged any described path with commits after that hash.

A commit cannot contain its own hash. The normal workflow commits a code change and its note update together, so the note can never name the commit that made it current. Satisfying the field took a second commit whose only content was the hash of the first. In practice that step gets skipped and the warning becomes noise, or it gets done and doubles the commit count for every documented change.

## Decision

The `verified-at` field is removed. Editing a note is the act of verifying it.

Lint finds the last commit that touched the note and warns when any path in `describes` has a commit after it. A code change and its note update in the same commit pass. Lint also checks the working tree: a described path with uncommitted changes, while the note has none, warns before the commit is made. A note with uncommitted changes is treated as current.

Notes that still carry `verified-at` get a warning to remove it, and are migrated on touch.

## Alternatives considered

- **Keep the commit hash.** Rejected. Forces a follow-up commit for every documented change, which is the problem this decision exists to solve.
- **A date (`verified-on`).** Rejected. Avoids the chicken-and-egg problem, but remains a field maintained by hand, and same-day commits make the comparison ambiguous.
- **A content hash of the described files, written by a `lint --fix` step.** Rejected. Works within a single commit, but needs a fix-up step before every commit and churns frontmatter on every code change. Git history already holds the same information.

## Consequences

Any commit to a note counts as re-verification, including a typo fix. The hash carried the same trust: nothing stopped anyone from bumping it without checking. Reviewers should read note diffs that accompany code changes with that in mind.

Staleness checks now need the note itself to be committed; a note that has never been committed is treated as current until it is.

Removing a required field breaks no existing document. Notes that keep `verified-at` stay valid and draw a warning.

## Scope

`skills/docs/scripts/docs-lint.cjs`, `skills/docs/SKILL.md`, `skills/docs/assets/implementation.md`.
