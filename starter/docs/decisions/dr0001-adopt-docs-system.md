---
id: dr0001
title: Adopt the docs system
type: decision
status: accepted
owner: engineering
created: 2026-01-01
updated: 2026-01-01
template-version: 1.0.0
reviewed: true
supersedes: []
superseded-by: []
affects: []
---

# dr0001 — Adopt the docs system

## Context

Work on this repository is done by a mix of people and agents, across tools
that change faster than the codebase does. Knowledge that lives only in chat
histories, tickets, or individual memory is unavailable to whoever picks the
work up next.

## Decision

Documentation lives in Markdown files with structured frontmatter, version
controlled alongside the code, following the docs system in
`.agents/skills/docs/`. It is pinned by version in
`.agents/docs.lock` and synced from a central repository.

## Alternatives considered

- **A wiki or hosted documentation tool.** Rejected: drifts from the code
  because it is not in the same review, and agents cannot reliably read it.
- **A database, such as SQLite, for queryability.** Rejected: not diffable, not
  reviewable in a pull request, and merge conflicts on a binary file cannot be
  resolved. Queryability is provided instead by an index script over
  frontmatter.
- **Documentation only in code comments.** Rejected: cannot express business
  intent, and no owner outside engineering can maintain it.
- **Nothing formal.** Rejected: this is the status quo that prompted the change.

## Consequences

Every change now carries a documentation cost, enforced by a lint script and a
pull request checklist. In return, intent is recoverable, agents can be pointed
at scoped work, and drift becomes visible rather than silent.

Revisit if the maintenance cost exceeds the retrieval benefit — measurable as
documents that are consistently stale or consistently unread.

## Scope

`docs/`, `.agents/`, `AGENTS.md`, `CONTRIBUTING.md`.
