# Agent instructions — the skills catalog repository

This repository is a skills.sh catalog. It publishes one skill today, `docs`, at `skills/docs/`. Read this before changing anything here.

## What lives where

| Directory      | What it is                                                                                                                                                                                                |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `skills/docs/` | The docs system skill. Installed into any project with `npx skills add thegormangroup/skills --skill docs`. This is the only directory an install copies. Changing it changes every project that updates. |
| `docs/`        | This repository's own decision records and tasks, under `skills/docs/` rules.                                                                                                                             |

## This repository follows its own rules

The `docs` skill is used here too. If it is too tedious to maintain in a repository of one skill and a handful of decisions, it is too tedious for a downstream project, and that should be discovered here first.

Run the skill's own scripts directly, since this repository is the source and does not install a copy of itself:

```
node skills/docs/scripts/docs-index.cjs
node skills/docs/scripts/docs-lint.cjs
```

## The two-truths rule

Normative documents state intent and **outrank the code**: decisions, in `docs/decisions/`. Code or configuration that contradicts one is a defect.

Descriptive documents describe what exists and are **outranked by the code**: this repository has none yet.

## Changing a skill

1. Bump `metadata.version` in that skill's `SKILL.md` for any change to its instructions or scripts.
2. Write a decision record in `docs/decisions/` for any change that is not obviously mechanical. The alternatives you rejected are the point.
3. Update `CHANGELOG.md`.
4. Run `node skills/docs/scripts/docs-lint.cjs`.

## Never

- Never add a required frontmatter field to the `docs` skill without treating it as a breaking change: every existing document in every installed project becomes invalid the moment you do. Say so in the decision record.
- Never let this file grow long. It is loaded on every turn in every session. Detail belongs in `skills/docs/SKILL.md`, which is read on demand.
- Never add a dependency to a skill's scripts beyond Node built-ins and git.
- Never bulk migrate documents to a new template version. Migrate on touch.
- Never delete a decision record.
