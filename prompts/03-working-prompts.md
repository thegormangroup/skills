# Working prompts

Short, reusable. Paste as-is.

---

## Start a change

> Before writing any code: run
> `node .agents/skills/docs/scripts/docs-index.cjs --grep <TERM>` to
> find every document touching this area, then read the ones that matter.
>
> Tell me:
> 1. Which requirements, features, and decisions constrain this change.
> 2. Whether what I have asked for contradicts any of them. If it does, say so
>    plainly — those documents outrank my request and outrank the code, and we
>    need a decision record before proceeding.
> 3. Which implementation notes will need updating.
> 4. Anything you found marked `reviewed: false` that you are relying on.
>
> Then propose a plan. Do not write code yet.

---

## Finish a change

> Walk the definition of done in `AGENTS.md`, item by item. For each one, state
> whether it applies and what you did about it. Do not say "done" for anything
> you skipped — say "not applicable" and why.
>
> Then run `node .agents/skills/docs/scripts/docs-lint.cjs` and fix
> every error. Report the remaining warnings and tell me which ones need my
> attention.

---

## Close a task

> Update `.agents/tasks/tkNNNN-*.md`: set `status: closed`, refresh
> `updated`, tick the done-when boxes, and append a short note on anything that
> turned out differently from the plan.
>
> Do not move the file.
>
> Then add a bullet to `CHANGELOG.md` under Unreleased, written for someone who
> does not work here.

---

## Groom a task for unattended running

Run this yourself, then set `agent-ready: true` by hand. An agent must never
set it.

> Review `.agents/tasks/tkNNNN-*.md` for whether an agent could complete it
> with no human present. Report:
>
> 1. Is the goal unambiguous, or does it depend on judgement calls I have not
>    written down?
> 2. What paths would have to be modified? Propose a `scope` list. Flag
>    anything that would require touching a path outside the obvious area.
> 3. Are the done-when criteria objectively checkable — can a test or a command
>    prove each one?
> 4. What could go wrong that the tests would not catch?
> 5. What would you need to ask me if I were here?
>
> If the answer to 5 is anything at all, this task is not ready. Say so.

---

## Unattended run

For scheduled or triggered agent work. This is the prompt the runner uses.

> Work `.agents/tasks/tkNNNN-*.md`.
>
> Hard boundaries:
> - Modify only paths listed in the task's `scope`. You may read anything.
> - If completing this requires changing a path outside `scope`, stop, set
>   `status: blocked`, write why in the task's Notes, and end the run.
> - If completing this would contradict any requirement, feature, or
>   decision, stop and do the same. Those documents outrank the task.
> - If you need a decision made, stop and do the same. Do not decide.
> - Never set `agent-ready` on any task.
>
> Procedure:
> 1. Read `AGENTS.md`, then the task, then every document the task references.
> 2. Set `status: in-progress`.
> 3. Do the work.
> 4. Walk the definition of done in `AGENTS.md`.
> 5. Run the test suite and
>    `node .agents/skills/docs/scripts/docs-lint.cjs`. If either
>    fails and you cannot fix it inside `scope`, set `status: blocked` and stop.
> 6. Open a pull request. Do not merge. In the description, list every
>    assumption you made and every document you marked `reviewed: false`.
>
> A blocked task is a good outcome. A merged guess is not.

---

## Weekly hygiene

> Report on the documentation corpus:
>
> ```
> node .agents/skills/docs/scripts/docs-index.cjs --unreviewed
> node .agents/skills/docs/scripts/docs-index.cjs --orphans
> node .agents/skills/docs/scripts/docs-lint.cjs
> bash .agents/skills/docs/scripts/sync.sh --check
> ```
>
> Summarise: what is unreviewed, what is stale, which acceptance criteria have
> no tests, which requirements have no features, and whether the
> docs system is behind. Rank by what will hurt soonest. Do not fix anything —
> just tell me.

---

## Verify an implementation note

> Read `docs/implementation/tiNNNN-*.md`, then read the code in its
> `describes` paths. Report every statement in the note that is no longer true,
> and every significant thing in the code the note does not mention.
>
> Then correct the note, set `verified-at` to the current commit hash, and
> refresh `updated`. Leave `reviewed` as it is — only I set that.
