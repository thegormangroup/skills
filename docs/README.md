# Documentation for the system itself

This repository follows its own rules. Only decision records and tasks live
here — there are no requirements, features, or implementation notes, because
the system is not an application with behavior to specify.

Decision records capture why the system is shaped the way it is. Read them
before proposing a change; most obvious improvements were considered and
rejected for a reason recorded here.

```
node skill/scripts/docs-index.cjs
node skill/scripts/docs-lint.cjs
```

Note that `dr0001` here and `dr0001` in `starter/docs/decisions/` are unrelated.
Identifiers are unique within a repository, not across repositories, and the
starter copy becomes an application's own first decision record.
