# Agent instructions — the docs system repository

This repository is **the source of the docs system**, not an application
that uses it. Read this before changing anything here.

## What lives where

| Directory | What it is |
|---|---|
| `skill/` | The system. Vendored into applications at `.agents/skills/docs/` by `sync.sh`. Changing anything here changes every application that syncs. |
| `starter/` | Files copied into an application **once**, at install. Applications own their copies afterwards. Changing these affects only future installs. |
| `prompts/` | For a person to read and paste. Never copied into an application. |
| `docs/` | This repository's own decision records and tasks, under its own rules. |

## This repository follows its own rules

The system is applied here too. If it is too tedious to maintain in a
repository of five Markdown files and three scripts, it is too tedious for a
product, and that should be discovered here rather than across twelve
applications.

Scripts run from `skill/scripts/` rather than `.agents/skills/docs/scripts/`,
because this repository is the source and does not vendor a copy of itself:

```
node skill/scripts/docs-index.cjs
node skill/scripts/docs-lint.cjs
```

## The two-truths rule

Normative documents state intent and **outrank the code**: requirements,
features, decisions. Code that contradicts them is a defect.

Descriptive documents describe what exists and are **outranked by the code**:
implementation notes. A document that contradicts the code is stale.

## Changing the system

1. Every change to `skill/` is a versioned change. Bump `skill/VERSION` and tag.
   - **Major** — an existing document becomes invalid (required field added,
     status value removed, identifier format changed). Migration note required
     in the tag message.
   - **Minor** — new optional field, new template section, new script,
     clarified rule.
   - **Patch** — wording, typos, script fixes.
2. `CURRENT_TEMPLATE_VERSION` in `skill/scripts/docs-lib.cjs` is the
   major.minor. Keep it in step with `skill/VERSION`.
3. Write a decision record in `docs/decisions/` for any change that is not
   obviously mechanical. The alternatives you rejected are the point.
4. Update `CHANGELOG.md`.
5. Run `node skill/scripts/docs-lint.cjs`.

## Never

- Never add a required frontmatter field without bumping the major version.
  Every existing document in every application becomes invalid the moment you
  do.
- Never let `AGENTS.md` — this one or the one in `starter/` — grow long. It is
  loaded on every turn in every session. Detail belongs in `skill/SKILL.md`,
  which is read on demand.
- Never add a dependency to the scripts. Node built-ins and git, nothing else.
  A system that needs an install step will not survive contact with twelve
  repositories on four stacks.
- Never bulk migrate documents to a new template version. Migrate on touch.
- Never delete a decision record.
