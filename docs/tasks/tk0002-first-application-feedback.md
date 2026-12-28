---
id: tk0002
title: Revise the system after the first full adoption
type: task
status: backlog
owner: engineering
created: 2026-08-27
updated: 2026-08-27
template-version: 1.0.0
reviewed: true
agent-ready: false
scope: []
blocked-by: []
relates-to: []
---

# tk0002 — Revise the system after the first full adoption

## Goal

Take one application all the way through installation, backfill, and
enforcement, then fix what the system got wrong before starting a second.

## Context

The system has been tested against synthetic repositories, not against real
work. Expect to find a missing frontmatter field, a rule that does not fit, and
at least one template section that nobody ever fills in.

Adopting several repositories in parallel means fixing the same mistake several
times, which is why the retrofit prompt says to finish one first.

## Done when

- [ ] One application is through phase 6 of the retrofit prompt
- [ ] Findings are written up as decision records here
- [ ] A new version is tagged and the second application starts on it

## Notes

Specific things to watch:

- Does anyone actually write decision records without being forced to?
- Is the criteria-to-test check producing useful warnings or noise?
- Do implementation notes get updated with their code, or does everyone ignore the staleness warning?
- Is `AGENTS.md` still short enough to be worth loading every turn?
