# Publish the system — the distribution problem, solved

## The answer to "what is the standard for versioning skills without a registry"

There isn't one yet, and you do not need one. **Git is the registry.** This is
how Go module distribution works and how everything worked before language
package hosts existed: a version control URL plus a tag is a complete,
authenticated, immutable coordinate. A central host adds discovery and
name-squatting; neither is a problem you have with a system you use across
your own repositories and client work.

The mechanism, in full:

| Package manager concept | Here |
|---|---|
| Registry | A git repository you own |
| Package | The `skill/` directory in it |
| Version | An annotated git tag, `v1.4.0` |
| Lock file | `.agents/docs.lock` — two lines, `source=` and `ref=` |
| Install / update | `sync.sh`, which replaces the directory wholesale |
| Vendoring | The skill is committed into each consuming repository |

Three properties make this hold together:

1. **The skill directory is centrally owned and nothing local ever lives in
   it.** Sync is replace, not merge, so there is never a conflict.
2. **The skill is committed, not fetched at runtime.** Every clone works
   offline, a client can read exactly what your agents were told, and history
   shows when the rules changed.
3. **The lock file lives outside the replaced directory**, so it survives sync
   and records what each repository is running.

Rejected alternatives, and why:

- **Git submodules** — punish everyone who clones, and shallow clones in
  continuous integration break in ways that waste an afternoon.
- **A language package manager** — breaks "works on any stack" immediately.
- **Copy and paste** — this is the status quo, and it is exactly the divergence
  the whole exercise is meant to prevent.
- **Fetch at runtime from a URL** — introduces a network dependency into
  builds and means the rules can change under you without a commit.

---

## Set it up

```bash
mkdir docs && cd docs
git init
# copy the skill/, starter/, and prompts/ directories from this bundle
git add -A
git commit -m "docs system v1.0.0"
git tag -a v1.0.0 -m "Initial version"
git remote add origin <YOUR_GIT_URL>
git push -u origin main --tags
```

Private repositories work identically — `sync.sh` uses whatever git credentials
the machine already has.

## Versioning rules

Semantic versioning, where the consumer is a repository full of documents:

- **Major** — an existing document becomes invalid: a required field is added,
  a status value is removed, an identifier format changes. Requires a migration
  note in the tag message.
- **Minor** — a new optional field, a new template section, a new script, a
  clarified rule.
- **Patch** — wording, typos, script bug fixes.

`template-version` in each document's frontmatter is the **major.minor** of the
docs system it was written against. Lint warns when a document is behind. You
**never bulk migrate** — a mass reformat destroys blame history and produces a
diff nobody can review. Migrate a document the next time you touch it anyway.

## Rolling out a change

1. Change `skill/`, bump `skill/VERSION`, tag, push.
2. In each consuming repository, on its own branch:
   `bash .agents/skills/docs/scripts/sync.sh --latest`
3. Review the diff. It is confined to `.agents/skills/docs/`.
4. Commit, and let the lint warnings tell you which documents are now behind.

Continuous integration already reports drift: the `docs-lint.yml` workflow runs
`sync.sh --check` and prints the pinned version against the newest tag, so a
repository that has fallen three versions behind announces itself on every pull
request instead of quietly rotting.

## Keeping the system itself honest

The docs system repository should document itself under its own rules. If the
system is too tedious to apply to a repository containing five Markdown files
and two scripts, it is too tedious to apply to a product, and you should find
that out here rather than across twelve applications.
