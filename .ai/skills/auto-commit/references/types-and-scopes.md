# Types & Scopes

## Type Selection: Flowchart

```
Can people see or use the change?
  YES -> feat

Does it fix a bug (wrong logic, crash, wrong data, wrong UI)?
  YES -> fix

Does it rewrite code without changing behavior?
  YES -> refactor

Does it improve speed, reduce renders or save memory?
  YES -> perf (or refactor if it mainly improves the structure)

Only formatting, spacing or renaming, with no effect on logic?
  YES -> style

Does it update dependencies, config, scripts or tools?
  YES -> chore

Does it edit documentation or comments?
  YES -> docs

Does it add or edit tests?
  YES -> test

Does it change the CI/CD pipeline or a workflow file?
  YES -> ci

Does it change the build setup (Vite config, tsconfig, Dockerfile)?
  YES -> chore

Does it undo an earlier commit?
  YES -> revert
```

---

## Types in Detail

### `feat`: New Feature

Any change that gives learners, editors or administrators something new.

```
feat: show explanations for all submitted questions
feat: keep the user search in the URL
feat: add paragraph labels to the passage editor
```

### `fix`: Bug Fix

Fixes a bug, wrong logic, wrong data or wrong rendering.

```
fix: preserve the public origin behind the reverse proxy
fix: keep the chosen answer when a save fails
fix: count unanswered questions as incorrect
```

### `refactor`: Restructure Code

No new feature, no bug fix, only a better structure.

```
refactor: extract the user table into its own component
refactor: move attempt requests into a service
refactor: move inline query keys to a query key factory
```

### `perf`: Performance

Fewer renders, less memory, more speed.

```
perf: memoize the passage to prevent re-renders on each answer
perf: debounce the user search to reduce API calls
```

### `style`: Format / Rename

No effect at runtime. This is about code formatting. A visual change that people can see is `feat` or `fix`.

```
style: apply formatting to the question components
style: rename variables to follow camelCase
```

### `chore`: Maintenance

```
chore: upgrade TanStack Query to v5.108
chore: reduce the size of the production image
chore: remove unused imports
```

### `docs`: Documentation

```
docs: describe the feature folder structure
docs: add the CMS setup steps to the README
```

### `test`: Tests

```
test: cover results with unanswered questions
test: cover sign-in behind a reverse proxy
```

### `ci`: Pipeline

```
ci: run the type check on every pull request
```

### `revert`: Undo

```
revert: add a countdown to the practice page
```

---

## Scopes in SLogan

A scope is optional. Leave it out when the subject already names the area.
If you need one, put it in brackets after the type:

```
fix(autosave): keep the chosen answer when a save fails
```

Use the same word for the same area every time:

| Area | Scope | In the subject, use |
|------|-------|------------------------|
| Exercise catalog | `catalog` | `catalog`, `exercise list` |
| Practice page | `practice`, `autosave` | `practice page`, `answers`, `autosave` |
| Results and review | `results` | `results`, `explanations` |
| Progress | `progress` | `progress` |
| Exercise editor | `editor` | `exercise editor`, `passage editor` |
| Accounts | `auth` | `sign-in`, `password reset`, `account page` |
| User directory | `users` | `user list`, `user search` |
| Images and theme | `theme` | `images`, `theme` |
| API layer | `api` | `API`, `HTTP client` |
| Components | none | the name of the component |
| Hooks | none | the name of the hook |

---

## Breaking Change

If the change breaks compatibility (API response, type or behavior), put `!` before the colon and explain it in a `BREAKING CHANGE:` footer:

```
feat!: read the page count from meta in the user list
```

---

## Examples of Mixed Changes

### A feature and a refactor together

If Step 2 finds two purposes, propose separate commits:

```
Commit 1: feat: keep the user search in the URL
Commit 2: refactor: extract the user table into its own component
```

### Many files, one purpose

This is still one commit:

```
feat: show the best score in the catalog and on the progress page
```
(Even with five files changed, it is one coherent feature)
