# Quality Checklist

## The "Future Developer Test"

Read the commit message as if six months have passed and you remember nothing about the context:

> _"If applied, this commit will... [subject]"_

If it makes sense and is clear → PASS.
If you must open the code to understand it → FAIL, write it again.

---

## 8-Point Checklist

- [ ] **Correct format**: `<type>: <subject>`
- [ ] **Right branch**: the work belongs on the branch that `git branch --show-current` shows
- [ ] **Fitting type**: follow the flowchart in [types-and-scopes.md](types-and-scopes.md)
- [ ] **Subject is at most 72 characters**
- [ ] **Imperative mood**: `add` not `added`, `fix` not `fixed`
- [ ] **No file names**: `fix users.tsx` → FAIL
- [ ] **Not vague**: `update code`, `fix bug`, `minor changes` → FAIL
- [ ] **Explains the RESULT or PURPOSE**, not just the action

---

## Anti-patterns to AVOID

| Wrong | Right |
|-----|------|
| `fix: fixed bug` | `fix: keep the session after a password reset` |
| `feat: update users.tsx` | `feat: reset to page one when the search changes` |
| `chore: minor changes` | `style: apply formatting to the question components` |
| `feat: added new feature` | `feat: show explanations for all submitted questions` |
| `refactor: refactored code` | `refactor: extract the user table into its own component` |
| `feat: changes to API` | `feat: read the page count from the user list response` |

---

## Quality Scale

**⭐** `fix: fix bug`
> Too vague. Which bug, and where?

**⭐⭐** `fix: update autosave`
> More context, but what does "update" mean? Added? Changed? Removed?

**⭐⭐⭐** `fix: keep the chosen answer`
> Clear about what it does, not about when it matters.

**⭐⭐⭐⭐** `fix: keep the chosen answer when a save fails`
> Very clear, including the condition.

**⭐⭐⭐⭐⭐** `fix: keep the chosen answer when a save fails so learners can retry`
> Explains WHAT, WHEN (a save fails) and WHY (learners can retry).

---

## When to Split a Commit

Split when the diff has:

1. **Several purposes**: a feature and an unrelated bug fix
2. **Several areas**: for example the exercise editor and the user list, if you want a clear history
3. **Too much**: more than 15 files with different purposes

The CMS and API are separate repositories, so a paired change is always one commit in each.

**No need to split** when:

- Many files serve one purpose
- Tests come with the code they cover
- A small formatting change comes with the content change
