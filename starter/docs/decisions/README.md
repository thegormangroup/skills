# Decisions

Append-only record of why. Never edit an accepted decision; supersede it with a new one. Record decisions not to do things too.

**Owner:** product and engineering
**Identifier prefix:** `dr`
**Template:** `.agents/skills/docs/templates/`

## Files here

Named `drNNNN-short-slug.md`. Identifiers are permanent; slugs may change.

## Listing them

```
node .agents/skills/docs/scripts/docs-index.cjs --type decision --status active
```

Full system reference: `.agents/skills/docs/SKILL.md`
