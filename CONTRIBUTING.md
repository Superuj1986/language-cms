# Developing the Language CMS

Start with [local development](README.md#local-development) and skim the [history](CHANGELOG.md). Run commands from the CMS repository root. One server-rendered React Router app serves both learners and staff.

## Trace your first page

Follow an administrator searching for a learner at `/admin/users`.

1. [Route registration](app/routes.ts) connects the page and its data endpoint. The [Users loader](app/routes/users.tsx) checks the signed-in account before rendering the staff layout.
2. The page uses TanStack Query to request `/data/users`. The query key includes the search term and page number, so different result pages have separate cache entries.
3. The [resource route](app/routes/users-data.ts) forwards the query to NestJS through the [server helper](app/api.server.ts). The API checks the role again.
4. The page renders results or a loading, empty or error state. Changing the search resets pagination to page one.

## Make a feature change

- Read the local [React Router instructions](.agents/skills/react-router/SKILL.md) and [Framework Mode reference](.agents/skills/react-router/references/framework-mode.md) before route changes. Preserve SSR and [the root document](app/root.tsx).
- Register routes explicitly in `app/routes.ts`. Keep route modules in `app/routes/`, page-specific UI with its feature and reusable controls in `app/components/`. Reuse [LearnerLayout](app/layouts/LearnerLayout.tsx) for learners and [MainLayout](app/layouts/MainLayout.tsx) for staff.
- Use loaders for access and redirects. Use typed TanStack Query hooks with same-origin resources for business data. For account mutations, follow the [form actions](app/routes/auth.tsx). Keep credentials on the server.
- Verify the API contract before changing fields. For example, adding a directory filter affects the form, query key, resource parameters and API validation. Reset the page when filters change.

## Before review

Run `npm run check`. Put route specs beside the route and ensure the test script runs them. For authentication or directory changes, run [the paired account test](README.md#optional-integration-test-with-the-api). Check the page as a signed-out visitor, learner and administrator where relevant. Verify keyboard navigation, narrow screens, error messages and empty results in a browser. Report which checks were actually run.

## Record a change

For a change that affects users, deployment or another developer, add a dated entry at the top of [Unreleased](CHANGELOG.md#unreleased). Group related commits into one outcome. Use this template and omit irrelevant lines.

```markdown
### YYYY-MM-DD · Milestone · Short outcome

**What changed.** Who can do what now? Mention any removed behavior.
**Impact.** Required configuration, migration or matching repository change.
**Evidence.** Checks run, observed result and remaining limitations.
**Reference.** Link the issue, pull request or paired revision when available.
```

Keep planned work under Next milestone. When a deployment is confirmed, move its entries under a dated release heading with the environment and actual tag or revision. Leave outstanding entries under Unreleased. Keep older history intact.

Use `<branch> (<type>) <subject>` for commits. Use the actual branch and an imperative English subject without filenames. Limit the subject to 72 characters and the full header to 120. Types are `feat`, `fix`, `refactor`, `perf`, `style`, `chore`, `docs`, `test`, `ci` and `revert`.

In the review notes, describe the user outcome, checks run, any untested behavior and the rollout order for paired changes. Keep secrets, reset links and personal data out of commits and screenshots.
