---
id: dr0008
title: Business requirements and feature specifications are separate normative layers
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

# dr0008 — Business requirements and feature specifications are separate normative layers

## Context

Two normative layers describing behaviour risks two sources of truth for the
same thing, which ends with one going stale while agents keep reading it.

## Decision

They are kept separate because they have different owners and different rates of
change. Business requirements are executive-level intent in business language,
owned by stakeholders, holding no acceptance criteria. Feature specifications
hold product detail — states, edge cases, error paths, limits — and the numbered
acceptance criteria, owned by product. A requirement lists its features in
`satisfied-by`; a feature names its parent in `implements`.

## Alternatives considered

- **A single behaviour document.** Rejected. Forces non-technical stakeholders
  to own timing values and error paths, or forces product to write in executive
  language. One audience always loses.
- **Requirements holding acceptance criteria.** Rejected. Executive statements
  are not testable; criteria would have to be written at a detail level that
  contradicts the layer.
- **Specifications written as instructions from product to engineering.**
  Rejected. An instruction is finished the moment it ships, so the folder would
  become half history and half current truth with no way to distinguish them.
  Specifications are present-tense descriptions of how the feature behaves now.

## Consequences

The coverage relationship becomes checkable in both directions: a requirement
with no features is unimplemented, a feature with no requirement is unjustified
scope. Both are reported by `docs-index.cjs --orphans`. The cost is one more
document per feature and the discipline of keeping the two links in step.

## Scope

`skill/templates/requirement.md`, `skill/templates/feature.md`,
`skill/scripts/docs-lint.cjs`.
