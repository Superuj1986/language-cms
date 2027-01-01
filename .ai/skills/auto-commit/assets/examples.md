# Commit Message Examples

Examples for SLogan. A scope in brackets is optional, as the last example under `feat` and `fix` shows.

---

## feat: New Feature

```
feat: show explanations for all submitted questions
feat: show the saved time beside each answer
feat: keep the user search in the URL
feat: add paragraph labels to the passage editor
feat(editor): let editors delete an exercise
```

## fix: Bug Fix

```
fix: preserve the public origin behind the reverse proxy
fix: keep the session after a password reset
fix: keep the chosen answer when a save fails
fix: reset to page one when the search changes
fix(catalog): show an error when the exercise list fails to load
```

## refactor: Restructure

```
refactor: extract the user table into its own component
refactor: move attempt requests into a service
refactor: move inline query keys to a query key factory
refactor: move shared API types into one folder
```

## perf: Performance

```
perf: memoize the passage to prevent re-renders on each answer
perf: debounce the user search to reduce API calls
```

## chore: Maintenance

```
chore: upgrade TanStack Query to v5.108
chore: reduce the size of the production image
chore: remove unused imports
```

## style: Format

```
style: apply formatting to the question components
style: rename variables to follow camelCase
```

## docs: Documentation

```
docs: describe the feature folder structure
docs: add the CMS setup steps to the README
```

## test: Tests

```
test: cover results with unanswered questions
```

---

## With a Body

```
feat: keep the user search in the URL

Search and page were lost on reload, so administrators could not share a
filtered list. Both values now live in the query string.
```

## With a Migration or Paired Change

```
feat: let editors delete an exercise

Needs the API migration that adds ReadingTest.deletedAt. Deploy the API
first. The CMS hides the button when the field is missing.
```

---

## WRONG Commits to Avoid

```
# Too vague
fix: fix bug
feat: update page
chore: minor changes

# File names
refactor: refactor users.tsx
fix: fix use-answers.ts issue

# Past tense
feat: added explanations
fix: fixed login bug

# Wrong type
feat: correct the score on the results page   # this is fix, not feat
chore: add a retry button                     # this is feat, not chore
```
