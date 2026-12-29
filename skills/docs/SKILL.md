---
name: docs
description: Read, write, and maintain a repository's documentation system (requirements, features, decisions, implementation notes, tasks). Use whenever creating or updating any file under docs/, when asked what the application does or why it works a certain way, or before making a code change that affects documented behavior.
compatibility: Requires Node 14 or newer, and git
metadata:
  version: "2.2.0"
---

# The docs system

A repository documents itself in Markdown files with structured frontmatter.
Everything is version controlled alongside the code.

## The two-truths rule

Write this into memory. It resolves every conflict between docs and code.

Documents come in two kinds:

**Normative documents state intent. They outrank the code.**
- `docs/requirements/` — business rules
- `docs/features/` — feature behavior
- `docs/decisions/` — decision records

If the code disagrees with a normative document, **the code is a defect.**
Fix the code, or write a decision record that changes the intent. Never quietly
edit a normative document to match code that drifted.

**Descriptive documents describe what exists. The code outranks them.**
- `docs/implementation/`

If the code disagrees with a descriptive document, **the document is stale.**
Update the document. Never change code to match an implementation note.

When you cannot tell which applies, stop and ask.

## Folders are created on write

There is no scaffolding step. `docs/requirements/`, `docs/features/`,
`docs/decisions/`, `docs/implementation/`, and `docs/tasks/` each come into
existence the first time you write a document of that type into them. A
missing folder means zero documents of that type exists yet, not that
something failed to install. Create the folder and the file together.

The same is true of `docs/glossary.md` and an optional `docs/review-lenses.md`:
create either the first time a term or a lens is actually needed. Do not
pre-create empty files or folders to hold a place — an empty placeholder just
goes stale.

## Document types

### Requirements — `docs/requirements/br0000-slug.md`

Executive level. What the business needs and why. No acceptance criteria here —
they live in specs. No code references. No implementation detail.

Good: "The platform must retain transaction records for seven years to satisfy
audit obligations."
Bad: "Transactions table must have a `deleted_at` column."

A requirement with no `satisfied-by` specs is unimplemented. A spec with no
parent requirement is unjustified scope.

### Feature — `docs/features/fs0000-slug.md`

Product detail for one feature: states, edge cases, error paths, limits.
Present tense, describing how the feature behaves today.

Every spec carries numbered **acceptance criteria** with stable identifiers:

```
### ac1
When an account invite is unaccepted 30 days after it was sent, it expires and
can no longer be accepted.
```

The criterion's full identifier is `fs0014.ac1`. A test claims a criterion by
containing that string anywhere — test name, docblock, comment, or attribute.
The lint script reports criteria that no file references.

```php
/** @covers fs0014.ac1 */
public function test_invitation_expires_after_thirty_days(): void
```

```js
// fs0014.ac1
test('invitation expires after thirty days', () => {});
```

Plain string matching is deliberate: it works in any language and any test
runner without a plugin.

Specs may name files or components sparingly. No code examples. No line numbers.

### Decisions — `docs/decisions/dr0000-slug.md`

Append-only. Never edit an accepted decision. To change course, write a new
decision with `supersedes: [dr0007]` and set the old one to
`status: superseded` with `superseded-by`. Those two fields are the only edits
ever permitted to an accepted decision.

Record decisions to *not* do something. Those are the ones you forget.

May reference files, modules, and components. No code examples.

### Implementation — `docs/implementation/ti0000-slug.md`

Present tense, engineer to engineer, scannable. What the code does now and where
it lives. Names files, classes, and functions. **No code snippets, no line
numbers** — both rot within days.

Every implementation note carries `describes`: the paths it covers. Changing the note is the act of verifying it. Lint flags a note when any described path has a commit after the note's own last commit, or has uncommitted changes while the note does not. Commit a code change and its note update together; nothing else to record.

### Tasks — `docs/tasks/tk0000-slug.md`

One file per task. Status is a frontmatter field; **never move files between
folders** — that breaks every inbound link.

Statuses: `idea` → `backlog` → `ready` → `in-progress` → `blocked` → `closed`
(or `dropped`).

For a task an agent may run unattended, all of the following must be true:
- `agent-ready: true`
- `scope:` lists the paths the agent may modify. It may read anything; it may
  write only inside `scope`.
- The task has acceptance criteria, or cites spec criteria that define done.
- `blocked-by:` is empty.

An agent must not set `agent-ready: true` on its own task. A human grooms.

## Identifiers

Two lowercase letters, then four digits, no separator. Assigned sequentially,
never reused, never renumbered.

| Type | Prefix | Example | Filename |
|---|---|---|---|
| requirement (business requirement) | `br` | `br0007` | `br0007-audit-retention.md` |
| feature (feature specification) | `fs` | `fs0014` | `fs0014-account-invitations.md` |
| decision (decision record) | `dr` | `dr0003` | `dr0003-drop-session-cache.md` |
| implementation (technical implementation) | `ti` | `ti0012` | `ti0012-invitations.md` |
| task | `tk` | `tk0042` | `tk0042-expire-stale-invites.md` |

Acceptance criteria extend the feature identifier: `fs0014.ac1`.

The identifier is permanent; the slug after it may change freely. Cross-
reference by identifier, never by path. Identifiers are greppable across code,
commit messages, test names, and documents — that is the whole point of the
format, so use them in all four places.

**Declare real relationships in frontmatter**, in `implements`, `satisfied-by`,
`relates-to`, `affects`, `supersedes`, or `blocked-by`. Those are authoritative;
lint errors if one points at a document that does not exist. An identifier
mentioned only in the prose is a weaker signal and produces a warning instead.
Identifiers inside backticks or fenced code blocks are treated as examples and
ignored entirely.

## Frontmatter

Required on every document:

```yaml
---
id: fs0014
title: Account invitations
type: feature
status: active
owner: product
created: 2026-08-25 09:12
updated: 2026-08-25 16:40
template-version: 1.0.1
reviewed: false
---
```

`created` and `updated` are local time, 24-hour. Get the current value from `date '+%Y-%m-%d %H:%M'`; never guess the time. If an existing document has only a date, add the time to `updated` the next time you change the document, and leave `created` as it is.

`reviewed: false` means no human has read this. Agents must treat unreviewed
documents as drafts and say so when citing them.

Additional fields by type:

| Type | Fields |
|---|---|
| requirement | `satisfied-by: [fs…]` |
| feature | `implements: [br…]`, `relates-to: […]` |
| decision | `supersedes: […]`, `superseded-by: […]`, `affects: […]` |
| implementation | `describes: [path, …]` |
| task | `agent-ready: bool`, `scope: [path, …]`, `blocked-by: […]`, `relates-to: […]` |

## Templates

Copy the matching file from this skill's `assets/` directory when creating a
new document; do not improvise the structure. One template per type:
`requirement.md`, `feature.md`, `decision.md`, `implementation.md`, `task.md`.

## Querying without burning context

**Do not read documents to find documents.** Run, from anywhere inside the
project (these scripts locate the repository root themselves):

```
node <path-to-this-skill>/scripts/docs-index.cjs --type feature --status active
node <path-to-this-skill>/scripts/docs-index.cjs --id fs0014
node <path-to-this-skill>/scripts/docs-index.cjs --grep "invit"
node <path-to-this-skill>/scripts/docs-index.cjs --refs br0003
```

The index reads frontmatter and titles only. Open full files only when you need
the body.

## Validating

```
node <path-to-this-skill>/scripts/docs-lint.cjs
node <path-to-this-skill>/scripts/docs-lint.cjs --strict
```

Exits non-zero on structural errors: missing or malformed frontmatter, missing
required fields, duplicate identifiers, a cross-reference to an identifier that
does not exist, a task marked `agent-ready` without scope or done-when
criteria, and a superseded decision that does not name its replacement.
Warnings — an acceptance criterion with no test, an implementation note whose
described paths changed since the note did, an outdated `template-version`, a
document with `reviewed: false` — are reported and do not fail the build unless
`--strict` is passed.

## Definition of done

A change is not complete until every applicable line is true:

1. Code changes are made.
2. No normative document is violated. If one is, either the code is fixed or a
   decision record is written changing the intent.
3. Affected feature documents are updated, including acceptance criteria.
4. New or changed acceptance criteria have tests tagged with the criterion id.
5. Affected implementation notes are re-verified and updated, in the same commit
   as the code.
6. Any non-obvious choice or rejected alternative is captured in a decision
   record.
7. New domain vocabulary is added to `docs/glossary.md`.
8. `CHANGELOG.md` has an entry under the unreleased heading.
9. The task file is updated and closed.
10. `docs-lint.cjs` passes.

## When touching undocumented code

Backfill on touch. Do not bulk generate. If you modify an area with no
implementation note, write one for that area only, mark `reviewed: false`, and
say so in the pull request.

## Retrofitting an existing, undocumented application

The obvious move is to point an agent at a mature codebase and say "document
it." Do not. That produces a hundred fluent, plausible, unverified documents
that no human reads, and within a month the corpus is simultaneously
authoritative-looking and wrong — strictly worse than having nothing, because
an absent document sends an agent to the code while a wrong one does not.

Two rules govern a retrofit:

1. **Descriptive first, normative later.** Implementation notes can be derived
   from code and machine-verified against it. Requirements and features cannot
   — they encode intent that is not in the repository. An agent writing a
   requirement from code alone is guessing at what the business wanted, and its
   guess will read exactly as confident as the truth. Wait for a person to
   state the intent.
2. **Breadth before depth, then depth only on touch.** Get a thin, honest layer
   of implementation notes over the whole system, each marked
   `reviewed: false`. Then deepen an area only when you are already working
   in it.

## Never

- Never bulk reformat documents to a new template version. Migrate on touch.
- Never delete a decision record.
- Never write acceptance criteria into a requirement.
- Never put code snippets or line numbers in any document.
- Never bulk generate requirements or features from an existing codebase.
