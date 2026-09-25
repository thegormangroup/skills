---
id: dr0003
title: Documents outrank code, except when code outranks documents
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

# dr0003 — Documents outrank code, except when code outranks documents

## Context

Two contradictory instincts, both correct. When code changes, the documents
must be updated to match — which implies the code is the source of truth. But
when a code change violates a documented requirement, the document should prove
the code wrong — which implies the document is the source of truth. Without
resolving this, every conflict is decided by whoever is in the room.

## Decision

Split by document kind, not by situation.

**Normative** documents state intent and outrank the code: business
requirements, feature specifications, decision records. Code that contradicts
one is a defect; fix the code, or write a decision record changing the intent.

**Descriptive** documents describe what exists and are outranked by the code:
technical implementation notes. A mismatch means the document is stale.

## Alternatives considered

- **Code is always the truth.** Rejected. Makes requirements decorative — any
  regression silently rewrites what the business asked for.
- **Documents are always the truth.** Rejected. Makes implementation notes
  unmaintainable, since every drift becomes a code defect rather than a
  documentation fix.
- **Case-by-case judgement.** Rejected. Not a rule, and not something an
  unattended agent can apply.

## Consequences

The contradiction dissolves: the same rule resolves both directions. The rule
is short enough to sit in `AGENTS.md` verbatim, which is why it is loaded on
every turn rather than looked up. It also creates a hard requirement that a
document declare its kind — which is why `type` is mandatory frontmatter.

## Scope

`starter/AGENTS.md`, `skill/SKILL.md`.
