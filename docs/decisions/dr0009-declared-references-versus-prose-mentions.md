---
id: dr0009
title: Declared relationships are authoritative; prose mentions are not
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

# dr0009 — Declared relationships are authoritative; prose mentions are not

## Context

The first version treated every identifier found anywhere in a document as a
cross-reference and errored if the target did not exist. Running the lint
against this repository immediately failed: a decision record explaining the
identifier format used illustrative examples, and the lint demanded that
documents with those identifiers exist.

## Decision

Three tiers.

- Identifiers in the frontmatter relationship fields are **declared
  relationships**. A dangling one is an error.
- Identifiers in the prose are **mentions**. A dangling one is a warning.
- Identifiers inside backticks or fenced code blocks are **examples** and are
  ignored entirely.

## Alternatives considered

- **Downgrade all dangling references to warnings.** Rejected. A feature
  declaring `implements: [br9999]` when no such requirement exists is a broken
  chain, not a style issue.
- **Add an escape marker for examples.** Rejected. Inventing syntax when
  Markdown already has code formatting that means exactly this.
- **Ignore prose mentions entirely.** Rejected. A renamed or deleted document
  leaving stale mentions behind is worth surfacing, just not worth failing a
  build over.

## Consequences

The system can now document itself, which is the point of self-hosting it.
Authors are pushed toward declaring relationships in frontmatter, which is
where they are queryable, rather than only in prose. Cost: an author who
declares a relationship only in prose gets a warning instead of the error that
would have made them fix it.

## Scope

`skill/scripts/docs-lib.cjs`, `skill/scripts/docs-lint.cjs`, `skill/SKILL.md`.
