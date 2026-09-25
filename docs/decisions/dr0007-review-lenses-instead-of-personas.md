---
id: dr0007
title: Review lenses replace agent personas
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

# dr0007 — Review lenses replace agent personas

## Context

An earlier design had a `personas/` folder — instructions telling an agent to
act as a particular kind of professional. The motivating case was real: in a
family archive application, an engineering perspective set a photograph upload
size limit that would have been sensible for a web application, and an
archivist perspective caught that lossless formats legitimately exceed it, so
the limit was raised.

## Decision

No personas. A single optional `docs/review-lenses.md` lists the domain
perspectives that matter for an application and the specific questions each
one asks. Applied during review and before an agent finalises a plan.

## Alternatives considered

- **Keep personas as separate files with a template.** Rejected. What worked in
  the motivating case was domain knowledge, not identity. A persona carrying a
  procedure is a skill wearing a costume; a persona carrying no procedure is
  tone, and tone rarely changes output quality.
- **Fold the domain knowledge into the glossary and requirements.** Partly
  correct and done anyway, but it loses the review-time prompt to ask the
  questions.
- **Nothing at all.** Rejected. The archivist case is a real class of error that
  general engineering judgement misses.

## Consequences

One optional file instead of a folder, a template, and a naming convention. Not
every application needs one, and that is an explicit per-application decision.

## Scope

`starter/docs/review-lenses.md`.
