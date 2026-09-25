# Agent instructions

Read this first, every session. It is deliberately short. Everything else is
looked up on demand.

## Orientation

- `README.md` — install, run, test, environment variables. Read before running
  anything.
- `CONTRIBUTING.md` — branch, commit, and pull request conventions.
- `docs/glossary.md` — domain vocabulary. Read before writing any document or
  naming anything.
- `docs/implementation/ti0001-system-overview.md` — how the system fits together.

## The two-truths rule

Normative documents state intent and **outrank the code**:
`docs/requirements/`, `docs/features/`, `docs/decisions/`.
If the code contradicts one of these, the code is a defect. Fix the code, or
write a decision record that changes the intent. Never edit a normative
document to match code that drifted.

Descriptive documents describe what exists and are **outranked by the code**:
`docs/implementation/`.
If the code contradicts one of these, the document is stale. Update it. Never
change code to match an implementation note.

If you cannot tell which applies, stop and ask.

## Finding things

Query the corpus instead of reading it:

```
node .agents/skills/docs/scripts/docs-index.cjs --grep <term>
node .agents/skills/docs/scripts/docs-index.cjs --type feature --status active
node .agents/skills/docs/scripts/docs-index.cjs --id fs0014
```

Open a full document only after the index tells you which one you need.

Documents with `reviewed: false` have not been read by a human. Treat them as
drafts and say so when you rely on them.

## Writing documents

Read `.agents/skills/docs/SKILL.md` before creating or editing anything
under `docs/` or `.agents/tasks/`. Templates are in that skill's
`templates/` directory. Copy the template; do not improvise the structure.

Never edit anything under `.agents/skills/docs/` — it is replaced
wholesale on sync.

## Definition of done

No change is complete until:

1. No normative document is violated, or a decision record changes the intent.
2. Affected features and their acceptance criteria are updated.
3. New or changed acceptance criteria have tests tagged with the criterion
   identifier, for example `fs0014.ac2`.
4. Affected implementation notes are updated and `verified-at` is set to the
   new commit.
5. Non-obvious choices and rejected alternatives are recorded in a decision
   record.
6. New domain terms are in `docs/glossary.md`.
7. `CHANGELOG.md` has an entry under Unreleased.
8. The task file is updated.
9. `node .agents/skills/docs/scripts/docs-lint.cjs` passes.

## Boundaries

- If you are working a task file, you may modify only the paths in its `scope`.
  You may read anything.
- Never set `agent-ready: true` on a task. Only a human does that.
- Never delete a decision record.
- Never bulk generate or bulk reformat documents. Backfill on touch, one area
  at a time.
- Never put code snippets or line numbers in any document.
