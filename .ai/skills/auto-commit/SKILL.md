# Skill: Auto Commit

When asked to "commit", "write a commit message" or "create a commit", read this skill and follow it STEP BY STEP, in order. Do NOT write a commit message without the analysis steps.

> A good commit message: a developer who reads it six months later understands WHAT CHANGED and WHY without opening the diff.

---

## Commit Format

```
<type>: <subject>

<body>
```

- **Subject**: one line, at most 72 characters, imperative mood, English
- **Body**: optional, added when the WHY or important context needs explaining
- **Type**: what kind of change it is, see Step 4
- **Scope**: optional, the area in brackets when it makes the message clearer, for example `fix(autosave): keep the chosen answer when a save fails`

**Subject only (simple):**

```
feat: show explanations for all submitted questions
fix: preserve the public origin behind the reverse proxy
refactor: extract the user table into its own component
```

**With a body (moderate/complex):**

```
feat: keep the user search in the URL

Search and page were lost on reload, so administrators could not share a
filtered list. Both values now live in the query string, and changing the
search returns to page one.
```

---

## Step 1: Collect Information

Run these commands before writing anything:

```bash
git branch --show-current
git status --short
git diff --stat
git diff --cached --stat
git diff
git diff --cached
git log --oneline -5
```

Read untracked files separately, because a diff does not show them.

---

## Step 1b: Confirm the Branch

The branch is not part of the message, but check that the work belongs on it.

**The branch matches the work** (for example `feature/users` for a change to the user list): continue.

**The branch is `master`, or is about something else:**

```
You are on "master", and this change adds a search to the user list.

A. Create feature/user-search and commit there (Recommended)
B. Commit to master
```

Do NOT guess, and do not go on to Step 2 until the branch is confirmed.

---

## Step 2: Analyze the Intent

Read the diff and ask:

- **What** changed? (surface)
- **Why** was the change needed? (intent)
- **Which problem** does it solve?
- **What is the impact?**

Group the changes that belong together.
If the diff has several DIFFERENT purposes, see Step 2b.

### Step 2b: Detect Several Logical Changes

If the diff has two or more unrelated groups of changes:

```
This diff has 2 logical changes:

1. feat: keep the user search in the URL (3 files)
2. fix: show an error when the user list fails to load

A. Split into 2 commits (Recommended)
B. Combine into 1 commit
```

**Rule:** if the subject needs "and" or "also", split it.

### Step 2c: Check the Changelog and Docs

- A change that affects users, deployment or another developer needs a dated entry in `CHANGELOG.md`. Keep the existing entries, and never add an Unreleased section.
- A new pattern, folder or script may need a change in `AGENTS.md`, `GUIDELINES.md` or `.ai/rules/`.

If something is missing, propose the edit before the commit.

---

## Step 3: Decide the Complexity

| Level        | Signal                                     | Format                  |
| ------------ | ------------------------------------------ | ----------------------- |
| **Simple**   | 1–4 files, one clear purpose               | Subject only            |
| **Moderate** | 5–10 files, needs context                  | Subject + body          |
| **Complex**  | 10+ files, architectural, breaking change  | Subject + body + footer |

---

## Step 4: Choose the `<type>`

Read [references/types-and-scopes.md](references/types-and-scopes.md) to choose correctly.

**Quick flowchart:**

```
Adds something people can see or use?           -> feat
Fixes a bug (wrong logic, crash, data, UI)?     -> fix
Rewrites code without changing behavior?        -> refactor
Improves performance (memo, debounce...)?       -> perf
Only formatting, renaming or spacing?           -> style
Updates dependencies, config or tools?          -> chore
Edits documentation or comments?                -> docs
Adds or edits tests?                            -> test
Changes the CI/CD pipeline?                     -> ci
Undoes an earlier commit?                       -> revert
```

---

## Step 5: Write the Message

### Subject rules

- Imperative mood: `add`, `fix`, `update`, `remove`, NOT `added`, `fixes`
- At most **72 characters**
- English
- NO file names: `fix users.tsx` → FAIL
- NOT vague: `update code`, `fix bug`, `minor changes` → FAIL
- Must complete: _"If applied, this commit will... [subject]"_

### Body rules (when needed)

- Explain **WHY**, not WHAT (the diff already shows WHAT)
- Wrap at 72 characters per line
- Use bullet points for several points
- Include, if any: trade-offs, alternatives considered, context the code does not show
- Never invent an issue number, a test result or a deployment

### Footer (complex or breaking changes only)

```
BREAKING CHANGE: <what breaks and how to migrate>
```

Also put `!` before the colon: `feat!: read the page count from meta`.

If the change needs the matching API commit, say so in the body and give the rollout order.

---

## Step 6: Quality Check (before proposing)

Read [references/quality-checklist.md](references/quality-checklist.md).

Quick check:

- [ ] Subject is at most 72 characters
- [ ] Imperative mood, no past tense
- [ ] No file names in the subject
- [ ] Not vague (`update`, `fix bug`, `minor changes`)
- [ ] The type matches the change
- [ ] The work belongs on the current branch
- [ ] The body explains WHY (if there is a body)
- [ ] A breaking change has a footer (if there is one)
- [ ] The changelog has a dated entry (if the change needs one)

---

## Step 7: Propose, Wait for Approval, Commit

**Do NOT commit automatically. ALWAYS wait for approval.**

Show it like this:

```
Proposed commit message:

---
feat: keep the user search in the URL

Search and page were lost on reload, so administrators could not share a
filtered list. Both values now live in the query string, and changing the
search returns to page one.
---

Files: app/routes/admin.users._index.tsx, app/routes/data.users.ts, CHANGELOG.md

Approve? (yes / edit / split the commit)
```

**After approval**, stage only the files shown, then commit:

```bash
# Single line
git commit -m "feat: keep the user search in the URL"

# Several lines (with a body): use a heredoc
git commit -m "$(cat <<'EOF'
feat: keep the user search in the URL

Search and page were lost on reload, so administrators could not share a
filtered list.
EOF
)"
```

**Do NOT add** `Co-Authored-By` or any other trailer. Push only when asked. Never use `--no-verify` to hide a failure.

---

## Edge Cases

| Situation               | What to do                                                                                     |
| ----------------------- | ---------------------------------------------------------------------------------------------- |
| WIP / unfinished code   | Flag it: "This looks unfinished. Finish it first, or commit it on its own branch?"             |
| Merge conflict resolved | `fix: resolve merge conflict in user list`                                      |
| Nothing staged          | Ask: "Stage everything (`git add -A`) or only some files?"                                     |
| Unrelated local changes | Leave them unstaged and list them                                                              |
| Dependency update only  | `chore: upgrade React Router to v8` with a body that lists the versions            |
| Revert                  | Subject = original subject, body = reason for the revert + original commit hash                |

---

## References

- [references/types-and-scopes.md](references/types-and-scopes.md): type flowchart, scopes, breaking changes
- [references/quality-checklist.md](references/quality-checklist.md): anti-patterns, quality scale, when to split
- [assets/examples.md](assets/examples.md): examples for SLogan
- [assets/templates.md](assets/templates.md): simple, moderate and complex templates
