---
id: dr0001
title: Documents are Markdown files, not a database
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

# dr0001 — Documents are Markdown files, not a database

## Context

The corpus needs to be queryable — an agent should be able to find the three
documents relevant to a change without reading four hundred files into its
context window. A database is the obvious way to get that.

## Decision

Documents are Markdown files with YAML frontmatter, committed to the
application repository. Queryability comes from `docs-index.cjs`, which reads
frontmatter and headings only.

## Alternatives considered

- **SQLite.** Rejected. Not diffable, so a change is unreviewable in a pull
  request. Merge conflicts on a binary file cannot be resolved. Unreadable in
  an editor, a repository host, or by a client who has been handed the code.
  The queryability it buys is available more cheaply.
- **JSON or YAML documents.** Rejected. Diffable, but hostile to write and
  unreadable rendered. The audience includes non-technical stakeholders who own
  the requirements folder.
- **A hosted wiki or documentation tool.** Rejected. Drifts from the code
  because it is outside the review that changes the code, and agents cannot
  reliably read it.

## Consequences

Every consumer — editor, repository host, static site generator, agent, human —
works with no adapter. The cost is that structured queries need a script rather
than a query language, and that frontmatter must stay flat. A generated index
may be added later as a gitignored build artifact if scripts become too slow.

## Scope

`skill/scripts/`, all templates.
