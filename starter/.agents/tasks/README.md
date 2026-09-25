# Tasks

Work items for people and agents. One file per task, named
`tkNNNN-short-slug.md`.

Status is a frontmatter field. **Never move a file to signal status** — moving
breaks every link that points at it. Closed tasks stay exactly where they are.

`idea` → `backlog` → `ready` → `in-progress` → `blocked` → `closed` / `dropped`

## Agent-runnable tasks

A task may be picked up by an agent without a human present only when a human
has set `agent-ready: true`, and:

- `scope` lists the paths the agent may modify (it may read anything)
- a "Done when" section exists, or the task cites spec acceptance criteria
- `blocked-by` is empty

An agent must never set `agent-ready` on its own.

## Listing

```
node .agents/skills/docs/scripts/docs-index.cjs --type task --status ready
node .agents/skills/docs/scripts/docs-index.cjs --type task --status idea
```
