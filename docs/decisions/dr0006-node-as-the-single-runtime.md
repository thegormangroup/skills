---
id: dr0006
title: Node is the single runtime for the scripts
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

# dr0006 — Node is the single runtime for the scripts

## Context

The scripts must run on repositories in several languages. A runtime has to be
chosen, and it will be a dependency on every machine that runs the lint.

## Decision

Node 14 or newer, using built-in modules only. Scripts use the `.cjs` extension
so they work whether or not the host repository sets `"type": "module"`. No
package.json, no install step, no dependencies.

## Alternatives considered

- **Python 3.** Initially chosen, then rejected. It is not preinstalled on
  macOS (Apple removed the bundled interpreter in 12.3, leaving a stub that
  prompts for Xcode tools) or on Windows. It was the weaker assumption of the
  two and was adopted silently rather than deliberately.
- **PHP.** Reasonable for PHP projects, absent from JavaScript ones.
- **POSIX shell and awk.** Rejected. Present nearly everywhere, but the
  frontmatter parsing and git comparison logic would be unreadable and
  unmaintainable.
- **Two implementations, Node and PHP.** Rejected. Two implementations must be
  kept in step, which is exactly the drift this system exists to prevent.
- **A compiled binary per platform.** Rejected. Not readable, not patchable,
  and needs a release pipeline.

## Consequences

Node is not preinstalled on any operating system, so it is a genuine
dependency and is documented as such. On a project without it, the lint can run
in continuous integration only; `pre-commit.sh` exits silently when `node` is
absent rather than blocking a commit. Nothing in the scripts is
JavaScript-specific — they read Markdown and shell out to git.

## Scope

`skill/scripts/`, `starter/.github/workflows/docs-lint.yml`.
