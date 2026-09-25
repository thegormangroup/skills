# Prompt — retrofit an existing application

The hard case. Read this section before running anything.

## The trap

The obvious move is to point an agent at a mature codebase and say "document
it." Do not. You will get a hundred fluent, plausible, unverified documents, no
human will read them, and within a month the corpus will be simultaneously
authoritative-looking and wrong. That is strictly worse than having nothing,
because an absent document sends an agent to the code while a wrong one does
not.

Two rules govern the whole retrofit:

1. **Descriptive first, normative later.** Implementation notes can be derived
   from code and machine-verified. Requirements and features cannot —
   they encode intent that is not in the repository. An agent writing a
   requirement is guessing at what the business wanted, and its guess will read
   exactly as confident as the truth.
2. **Breadth before depth, then depth only on touch.** Get a thin, honest layer
   over the whole system. Then deepen an area only when you are already working
   in it.

Everything below is marked `reviewed: false` until a person reads it. That flag
is the entire trust mechanism. Do not flip it in bulk.

---

## Phase 0 — install, change nothing else

> Install the docs system in this repository without documenting anything
> yet.
>
> ```
> git clone --depth 1 --branch <LATEST_TAG> <CONVENTION_REPO_URL> /tmp/pdc
> mkdir -p .agents/skills
> cp -R /tmp/pdc/skill .agents/skills/docs
> chmod +x .agents/skills/docs/scripts/*.sh
> rm -rf /tmp/pdc
> ```
>
> Create `.agents/docs.lock` with:
>
> ```
> source=<CONVENTION_REPO_URL>
> ref=<LATEST_TAG>
> ```
>
> Then copy only these from `/tmp/pdc/starter` — skip any that already exist and
> show me the difference instead:
> `AGENTS.md`, `docs/README.md`, the four `docs/*/README.md` files,
> `docs/glossary.md`, `docs/review-lenses.md`, `.agents/tasks/README.md`,
> `.github/pull_request_template.md`, `.github/workflows/docs-lint.yml`,
> `docs/decisions/dr0001-adopt-docs-system.md`.
>
> Read `.agents/skills/docs/SKILL.md`.
>
> Then stop. Do not write any documents. Report what already existed and
> conflicted.

Commit this alone. It is reviewable in five minutes and it is the only commit
in the retrofit that touches nothing but scaffolding.

---

## Phase 1 — glossary and system map

The highest-value pass and the cheapest. Everything after this is better
because the vocabulary is fixed first.

> Read this repository and produce two documents. Read code, not documentation
> — assume any existing documentation is out of date.
>
> **`docs/glossary.md`** — every domain noun this system deals with that is not
> a generic programming term. For each: a one or two sentence definition, and
> any aliases you found (the same concept named differently in different parts
> of the code). At the end, list every case where you found two or more names
> for what looks like one concept, and ask me which name wins. Do not pick for
> me.
>
> **`docs/implementation/ti0001-system-overview.md`** — use the template at
> `.agents/skills/docs/templates/implementation.md`. Cover: what the
> system is, the components and what each is responsible for, how a typical
> request or job flows end to end, where state lives and what owns it, external
> services and what happens when each is unavailable, and the dependency
> boundaries that exist today. Set `describes` to the top-level source
> directories and `verified-at` to the current commit hash. Mark
> `reviewed: false`.
>
> Where you are unsure, say so in the document with a line beginning
> `UNVERIFIED:` rather than writing a confident guess. I would rather have a
> gap I can see than a sentence I have to fact-check.

Now read both, personally. Fix the vocabulary. This is a genuine hour of your
time and it pays for itself repeatedly.

---

## Phase 2 — implementation notes, one area at a time

Do **not** ask for all of them at once. Pick areas by how often they change.

> Write an implementation note for `<AREA PATH>` only.
>
> Use `.agents/skills/docs/templates/implementation.md`. Take the next
> unused `ti` identifier — check with
> `node .agents/skills/docs/scripts/docs-index.cjs --type implementation`.
>
> Present tense, engineer to engineer, scannable. Cover what this area does,
> how it works, its key files and what lives in each, and the gotchas — the
> things that would surprise someone reading it for the first time.
>
> Rules:
> - No code snippets. No line numbers. Names of files, classes, and functions
>   only.
> - `describes` lists exactly the paths this note covers.
> - `verified-at` is the current commit hash.
> - `reviewed: false`.
> - Anything you inferred rather than confirmed gets an `UNVERIFIED:` line.
> - Use the vocabulary in `docs/glossary.md`. If you need a word that is not
>   there, add it and tell me.
>
> When you are done, run
> `node .agents/skills/docs/scripts/docs-lint.cjs` and fix errors.

Repeat per area, reviewing as you go. Stop when the areas you actually work in
are covered. Untouched legacy corners can stay undocumented — an honest gap
beats a fictional note.

---

## Phase 3 — features, only on touch

Never bulk generate these. Trigger this prompt the first time you are about to
change a feature's behavior.

> I am about to change the behavior of `<FEATURE>`. Before touching code, write
> the feature for how it behaves **today**.
>
> Use `.agents/skills/docs/templates/feature.md`. Derive the
> behavior from the code and the tests, not from any existing documentation.
>
> Include the edge cases and error paths you can find in the code. For each
> behavior, write a numbered acceptance criterion. Where an existing test
> already proves a criterion, tag that test with the criterion identifier — add
> the identifier to the test name or as a comment on the line above.
>
> Where the code's behavior looks unintentional — an unhandled case, an
> inconsistency, a magic number with no explanation — do not smooth it over.
> List it under Open questions and ask me whether it is intended.
>
> Set `implements: []` for now; I will attach a requirement. Mark
> `reviewed: false`.
>
> Then stop. We will discuss the change after I have read this.

That last instruction matters. Writing the current-behavior spec before the
change is what makes the change reviewable, and it is when you discover what
the feature actually does versus what everyone believed.

---

## Phase 4 — requirements, by a human

An agent may draft candidates. It may not author these.

> Read every feature in `docs/features/` and propose a list of
> candidate business requirements they appear to serve. Executive level, in
> business language — the outcome the business needs, not the mechanism.
>
> Output a plain list in chat. Do not create any files. For each candidate,
> name the features that would satisfy it, and flag any feature
> that does not seem to serve any business need you can identify — those are
> either scope that crept in or a requirement nobody wrote down.

Then you write the requirement files, or the stakeholder does. Attach
`satisfied-by` on the requirement and `implements` on each spec.

---

## Phase 5 — decisions, forward only

Do not backfill decision records. A reconstructed decision is fiction: the
alternatives and constraints that made it a real choice are gone.

The one exception is already written for you: `dr0001`, explaining the
adoption of this system.

From here, every non-obvious choice gets a record at the time it is made.

---

## Phase 6 — turn on enforcement

Only once phases 1 and 2 are reviewed. Enforcing a corpus nobody trusts trains
people to ignore the failure.

1. Ensure `.github/workflows/docs-lint.yml` runs on pull requests.
2. Ensure the pull request template is in place.
3. Optionally add the pre-commit hook in
   `.agents/skills/docs/scripts/pre-commit.sh`.
4. Tell the other developers what changed, in one paragraph, pointing at
   `CONTRIBUTING.md`. If they have to read more than a paragraph to start, they
   will not start.

---

## Sequencing across several repositories

Do one repository completely, through phase 6, before starting a second. The
first one will change the system — you will find a missing field, a rule
that does not fit, a template section nobody fills in. Fix those upstream, cut
a new tag, and start the second repository on that version. Retrofitting five
repositories in parallel means fixing the same mistake five times.
