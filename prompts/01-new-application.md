# Prompt — install into a new application

Use this once, in an empty or young repository. Paste it to any coding agent, in
any tool. It assumes the docs system repository already exists (see
`prompts/00-publish.md`).

---

## Paste this

> Set up this repository's documentation system.
>
> **Step 1 — install the system.**
> Create `.agents/docs.lock` containing exactly two lines:
>
> ```
> source=<CONVENTION_REPO_URL>
> ref=<LATEST_TAG>
> ```
>
> Then fetch the system:
>
> ```
> git clone --depth 1 --branch <LATEST_TAG> <CONVENTION_REPO_URL> /tmp/pdc
> mkdir -p .agents/skills
> cp -R /tmp/pdc/skill .agents/skills/docs
> cp -R /tmp/pdc/starter/. .
> chmod +x .agents/skills/docs/scripts/*.sh
> rm -rf /tmp/pdc
> ```
>
> Do not overwrite an existing `README.md`, `CHANGELOG.md`, or `CONTRIBUTING.md`
> — if one exists, show me the difference and let me merge by hand.
>
> **Step 2 — read the system.** Read
> `.agents/skills/docs/SKILL.md` in full before continuing.
>
> **Step 3 — add pointer files** so agents in other tools find the instructions.
> Each of these is a one-line file whose entire content is
> `See AGENTS.md in the repository root.` — create them only if the
> corresponding tool is in use here, and add them to `.gitignore` only if I say
> so:
> `CLAUDE.md`, `.cursorrules`, `.github/copilot-instructions.md`,
> `.windsurfrules`, `GEMINI.md`.
>
> **Step 4 — fill in what you can.** Read the repository — package manifests,
> configuration, entry points, existing code — and draft:
>
> - `README.md`: what this is, prerequisites, install, run, test, build, and
>   every environment variable you can find with what it does.
> - `docs/implementation/ti0001-system-overview.md`: components,
>   request flow, where state lives, external dependencies, boundaries. Set
>   `describes` to the top-level source directories and `verified-at` to the
>   current commit hash.
> - `docs/glossary.md`: every domain noun you find in the code that is not a
>   generic programming term. Definition per term. Flag any two terms that look
>   like synonyms for the same thing and ask me which one wins.
>
> Mark everything you write `reviewed: false`.
>
> **Step 5 — verify.** Run
> `node .agents/skills/docs/scripts/docs-lint.cjs` and fix every
> error. Warnings about `reviewed: false` are expected at this stage; leave
> them.
>
> **Step 6 — report.** Tell me:
> - what you created
> - what you could not determine and need me to answer
> - every place you guessed
>
> Do not write any requirements or features. Those are mine to define. Do
> not invent decision records for decisions that were never made.

---

## Then, by hand

1. Read what the agent wrote. Flip `reviewed: true` on anything you have
   actually read and agree with.
2. Write your first real requirement in `docs/requirements/`. One is enough to
   start.
3. Write the feature that satisfies it, with acceptance criteria.
4. Tag your first test with a criterion identifier, so the coverage check has
   something true to find.
5. Commit. `dr0001` is already in place explaining why any of this exists.
