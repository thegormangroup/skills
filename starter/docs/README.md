# Documentation

Written for humans, read by both humans and agents. Every file carries
frontmatter; see `.agents/skills/docs/SKILL.md` for the full system reference
and the templates.

| Folder | Holds | Owner | Outranks code? |
|---|---|---|---|
| `requirements/` | Executive intent, business language | Stakeholders | Yes |
| `features/` | Feature detail and acceptance criteria | Product | Yes |
| `decisions/` | Append-only record of why | Product + engineering | Yes |
| `implementation/` | What the code does and where it lives | Engineering | No — code wins |
| `tasks/` | Work items for people and agents | Whoever owns the work | n/a |

Also here:

- `glossary.md` — domain vocabulary. One term, one definition, used everywhere.
- `review-lenses.md` — optional. Domain perspectives applied during review.
- `implementation/ti0001-system-overview.md` — the system map.

## Finding something

```
node ../.agents/skills/docs/scripts/docs-index.cjs --grep <term>
```

## Adding something

Copy the matching template from
`.agents/skills/docs/templates/`, take the next unused identifier, and
name the file `xx0000-short-slug.md`. Identifiers are permanent and never
reused. Cross-reference by identifier, never by path.
