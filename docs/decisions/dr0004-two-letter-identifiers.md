---
id: dr0004
title: Two-letter, four-digit, lowercase identifiers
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

# dr0004 — Two-letter, four-digit, lowercase identifiers

## Context

Cross-references by file path break on every rename and reorganisation, which
will happen repeatedly over years. Stable identifiers are needed, and they must
be greppable across code, commit messages, test names, and documents.

## Decision

Two lowercase letters, then four digits, no separator: `br0007`, `fs0014`,
`dr0003`, `ti0012`, `tk0042`. Acceptance criteria extend the feature
identifier: `fs0014.ac1`. Identifiers are permanent, never reused, never
renumbered. Filenames begin with the identifier; the slug after it may change
freely.

## Alternatives considered

- **Uppercase with a dash (`SPEC-0014`).** Rejected. Longer, and shouting in
  prose.
- **Underscore separator (`fs_0014`).** Rejected. No separator is shorter and
  still unambiguous with a fixed-width digit block.
- **Three-letter prefixes.** Rejected in favour of two, which matches the `ac1`
  criterion suffix.
- **UUIDs or hashes.** Rejected. Not memorable, not typeable, not usable in a
  commit message or a conversation.
- **Sequential numbers with no type prefix.** Rejected. The prefix is what makes
  a bare identifier meaningful in a test name or a commit message.

## Consequences

Four-digit padding caps a type at ten thousand documents, which is not a real
constraint. A short prefix risks matching prose, so the lint pattern requires
the digits. `fs` collides with the name of a Node module in the scripts, which
is harmless because the pattern requires four digits.

## Scope

`skill/scripts/docs-lib.cjs`, `skill/scripts/docs-lint.cjs`, all templates.
