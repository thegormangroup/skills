---
id: tk0001
title: Generated documentation site
type: task
status: idea
owner: product
created: 2026-08-27
updated: 2026-08-27
template-version: 1.0.0
reviewed: true
agent-ready: false
scope: []
blocked-by: []
relates-to: []
---

# tk0001 — Generated documentation site

## Goal

Statically generate selected documents into HTML for people who will not browse
a git repository — stakeholders reading requirements, clients reading feature
specifications.

## Context

Deferred deliberately during the original design. It is a publishing concern,
not a system concern, and adding it early would have coupled the document
format to a generator.

Two things must be solved before this is worth building:

- **Classification.** Nothing currently marks a document as internal,
  client-confidential, or publishable. Multi-client work makes this a real
  exposure, not a theoretical one. Likely a `visibility` frontmatter field,
  which is a major version change because it becomes required.
- **Access control.** Requirements and decisions are commercially sensitive.
  Publishing them needs an authentication gate, which is infrastructure the
  docs system should not own.

## Done when

- [ ] A `visibility` field exists and lint enforces it
- [ ] A generator turns the corpus into cross-linked HTML, resolving identifier
      references to links
- [ ] Publishing is opt-in per document, never per folder

## Notes

Do not build this before at least one application has been through a full
retrofit. The corpus shape may still change.
