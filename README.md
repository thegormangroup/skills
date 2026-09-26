# thegormangroup/skills

A catalog of agent skills, installed with the [`skills`](https://skills.sh/) command-line tool.

## What is here

```
skills/
  docs/                       Read, write, and maintain a repository's
                              documentation system: requirements, features,
                              decisions, implementation notes, tasks.

docs/                         This repository's own decision records and
                              tasks, kept under the docs skill's own rules.
```

## Install

```
npx skills add thegormangroup/skills --skill docs
```

Update later with:

```
npx skills update docs
```

Every valid skill in this repository, not just `docs`, installs with:

```
npx skills add thegormangroup/skills --all
```

## The docs skill

Markdown documents with structured frontmatter, version controlled alongside
the code, readable by any editor, any repository host, any person, and any
agent.

The full reference — document types, identifiers, frontmatter, the
two-truths rule, the query and lint scripts — lives in
[`skills/docs/SKILL.md`](skills/docs/SKILL.md). An agent that installs it
reads that file once it decides the description matches the task; there is
nothing to paste.

## Runtime requirements

Node 14 or newer, and git, for the `docs` skill's scripts. No dependencies,
no install step. Scripts use the `.cjs` extension so they run whether or not
the host repository sets `"type": "module"`.

Nothing in those scripts is JavaScript-specific — they read Markdown and
shell out to git. The criteria-to-test check is plain string matching over
every non-dependency file in a repository, so a PHPUnit docblock, a Pest
test name, a Go test function, or a Jest description all satisfy it
identically.

## This repository's own rules

This repository documents itself with the skill it publishes. See
[`AGENTS.md`](AGENTS.md) and [`docs/decisions/`](docs/decisions/).
