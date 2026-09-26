# Contributing

## Before you start

Read `AGENTS.md`. It applies to people too — it is just shorter than this file.

## Workflow

1. There is a task file for the work, or you create one:
   `docs/tasks/tkNNNN-slug.md`.
2. Branch. Reference the task identifier in the branch name and in every commit
   message, for example `tk0042: expire stale invites`.
3. Do the work.
4. Walk the definition of done in `AGENTS.md`. All of it.
5. Run the lint:
   `node .agents/skills/docs/scripts/docs-lint.cjs`
6. Open a pull request. The checklist in the template is not decorative.

## Documentation is part of the change, not a follow-up

A pull request that changes behavior and touches no document is either wrong or
needs a sentence in the description saying why not. Reviewers should ask.

Backfill on touch: if you modify an area that has no implementation note, write
one for that area only. Do not bulk generate.

## Which document

| You changed | Update |
|---|---|
| What the business needs | `docs/requirements/` |
| How a feature behaves | `docs/features/`, including acceptance criteria |
| Why, or a rejected alternative | new record in `docs/decisions/` |
| How the code works | `docs/implementation/`, and set `verified-at` |
| A domain word | `docs/glossary.md` |
| Anything user visible | `CHANGELOG.md` under Unreleased |
| A work item | `docs/tasks/` |

## Reviewing

- Does the code contradict a requirement, feature, or decision? If so the
  code is wrong, regardless of how good it looks.
- Does an implementation note now describe code that no longer exists?
- Do new acceptance criteria have tests tagged with the criterion identifier?
- Is anything marked `reviewed: false` that you have now actually read? Flip it.
