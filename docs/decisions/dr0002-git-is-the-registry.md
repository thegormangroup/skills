---
id: dr0002
title: Git is the registry for distributing the docs system
type: decision
status: superseded
owner: engineering
created: 2026-08-27
updated: 2026-09-25
template-version: 1.0.0
reviewed: true
supersedes: []
superseded-by: [dr0010]
affects: []
---

# dr0002 — Git is the registry for distributing the docs system

## Context

The system is used across many applications on different stacks. When a
template or rule changes, every application must be able to learn about it and
update deliberately. There is no central package host for agent skills, and
none is expected soon.

## Decision

A git repository is the registry. An annotated tag is a version. Each
application pins `source=` and `ref=` in `.agents/docs.lock` and updates with
`sync.sh`, which replaces `.agents/skills/docs/` wholesale.

## Alternatives considered

- **Git submodules.** Rejected. Punish everyone who clones, and shallow clones
  in continuous integration fail in ways that cost an afternoon to diagnose.
- **A language package manager (npm, Composer).** Rejected. Immediately breaks
  the requirement that this work on any stack.
- **Copy and paste between repositories.** Rejected. This is the status quo and
  the exact divergence the system exists to prevent.
- **Fetch the system at runtime from a URL.** Rejected. Introduces a
  network dependency into builds and lets the rules change without a commit.
- **Wait for a skill registry to exist.** Rejected. A version control URL plus
  a tag is already a complete, immutable coordinate; this is how Go module
  distribution works.

## Consequences

Sync is replace, not merge, so conflicts are structurally impossible — which
requires that nothing local ever live inside the skill directory, and that the
lock file live outside it. Private repositories work with no extra
configuration. Every clone works offline, and history shows when the rules
changed.

## Scope

`skill/scripts/sync.sh`, `starter/.agents/docs.lock`.
