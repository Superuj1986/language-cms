# Commit Message Templates

## Simple (1–4 files, one clear purpose)

```
<type>: <subject>
<type>(<scope>): <subject>
```

### Examples:

```
feat: show explanations for all submitted questions
fix: keep the session after a password reset
fix: reset to page one when the search changes
refactor: extract the user table into its own component
chore: upgrade TanStack Query to v5.108
style: apply formatting to the question components
```

---

## Moderate (5–10 files, needs context)

```
<type>: <subject>

<WHY the change was needed, 2 to 4 lines>
<The approach, if it is not obvious>
```

### Examples:

```
feat: keep the user search in the URL

Search and page were lost on reload, so administrators could not share a
filtered list. Both values now live in the query string, and changing the
search returns to page one.
```

```
perf: memoize the passage to prevent re-renders on each answer

The practice page rendered the whole passage again whenever a learner
chose an answer, because its props were recreated on each render.
Extracted stable values so only the question panel updates.
```

```
refactor: move inline query keys to a query key factory

Query keys written by hand in several hooks did not always match, so some
lists stayed stale after a save. One factory now gives every hook the
same key.
```

---

## Complex (10+ files, architectural, breaking change)

```
<type>!: <subject>

<Detailed explanation: why, impact, trade-offs>

BREAKING CHANGE: <what breaks and how to migrate>
```

Use `!` and the footer only for a breaking change.

### Examples:

```
feat!: read the page count from meta in the user list

Paged lists returned their rows and their totals inside data, so every
page had to unpack them in its own way. The rows are now in data and the
page information is in meta beside it.

This lets one table component handle every list.

BREAKING CHANGE: GET /user returns rows in `data` and page information in
`meta`. Release the API and the CMS together, or the user list breaks.
```

```
refactor: move the reading pages into feature folders

Route files held the page, its requests and its state, which made shared
code hard to find. Each feature now has its own components, hooks,
services and types. Routes only load data and render the page.

Addresses and behavior stay the same.
```

---

## Special Cases

### Dependency update

```
chore: upgrade TanStack Query from 5.90 to 5.108

State the reason for the upgrade here, such as a fix that SLogan needs,
and any code that had to change with it.
```

### Revert

```
revert: add a countdown to the practice page

Reverting because the server and browser rendered different times, which
caused a hydration error.
Original commit: 3fa82c1
```

### Breaking change without a body (simple case)

```
feat!: rename kind to type in question data
```
