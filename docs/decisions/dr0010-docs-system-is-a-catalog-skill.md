---
id: dr0010
title: The docs system is distributed as a skill in a skills.sh catalog
type: decision
status: accepted
owner: engineering
created: 2026-09-25
updated: 2026-09-25
template-version: 1.0.0
reviewed: true
supersedes: [dr0002]
superseded-by: []
affects: []
---

# dr0010 — The docs system is distributed as a skill in a skills.sh catalog

## Context

An open convention for packaging and installing agent capabilities now
exists: the Agent Skills format, and the `skills` command-line tool that
installs from a GitHub repository with `npx skills add <owner>/<repo>`. The
convention is already followed by every agent this system needs to reach —
Claude Code, Cursor, and the rest each read a `SKILL.md` with `name` and
`description` frontmatter, load the description at session start, and load
the body only when it matches the task.

`dr0002` built a bespoke registry instead: a `skill/` directory, a `sync.sh`
script, and a `.agents/docs.lock` file recording a pinned git tag. That
mechanism solved a real problem — there was no registry — before one existed.
It also required a starter tree copied once into every application
(`starter/`), and folder guide files (`docs/*/README.md`) whose only purpose
was to hold a git-tracked folder open before any document existed in it. Those
guides go stale the moment the rules they describe change, because they are
copied once and never touched again.

Discovery is also solved by the convention. An agent that already reads
`name` and `description` for every skill at session start does not need a
project's own `AGENTS.md` to tell it a skill directory exists — that
information is now a spec-level guarantee, not something this system has to
provide.

## Decision

This system is a skill named `docs`, living at `skills/docs/` in a catalog
repository (`thegormangroup/skills`) alongside any other skills this
organization publishes. It is installed and updated with the `skills`
command-line tool:

```
npx skills add thegormangroup/skills --skill docs
npx skills update docs
```

`skills/docs/` is the only directory an install copies. A `docs/` folder in
a consuming project is created the first time a document is written into it,
never scaffolded in advance. There is no starter tree, no lock file, and no
sync script.

## Alternatives considered

- **Keep the custom registry (`sync.sh`, `docs.lock`, `skill/` plus
  `starter/`).** Rejected. Maintains two ways to do the same thing — a
  bespoke mechanism and an ecosystem convention — for no benefit once the
  convention exists and is what every target agent already speaks.
- **Ship the skill and keep the starter tree for its scaffolding.** Rejected.
  The scaffolding was folder guide files whose entire content was "see the
  skill." A missing folder already means zero documents of that type; a
  guide file saying so is a paraphrase that can drift from the rule it
  paraphrases.
- **One GitHub repository per skill.** Rejected. Every catalog with more than
  one skill from a single owner — `anthropics/skills`, `mattpocock/skills`,
  `vercel-labs/agent-skills` — uses one repository with a `skills/<name>/`
  subdirectory per skill, which is also what the `skills` CLI's discovery
  order expects first.

## Consequences

Downstream projects install with one command instead of a multi-line lock
file and clone-and-copy sequence. Updating a project is `npx skills update
docs`; there is no equivalent to `sync.sh --check` to maintain. This system
gains a real dependency: the `skills` command-line tool and the ecosystem
around it, both outside this repository's control. If that tool disappears,
installation reverts to copying `skills/docs/` by hand — the skill directory
itself has no dependency on the tool, only the install step does.

Every project that adopted the old mechanism before this decision — none, as
of this writing — would need `.agents/docs.lock`, `.agents/skills/docs/`, and
anything copied from `starter/` removed and replaced with an install through
the `skills` command. No such project exists yet.

## Scope

`skills/docs/`, `README.md`, `AGENTS.md`, `CHANGELOG.md`. Removed:
`starter/`, `prompts/`, `docs/*/README.md`, `docs/README.md`.
