# Developing the SLogan CMS

Start with [local development](README.md#local-development) and skim the [history](CHANGELOG.md). Run commands from the CMS repository root. One server-rendered React Router app serves both learners and staff.

## Trace your first page

Follow an administrator searching for a learner at `/admin/users`.

1. [File names](app/routes.ts) set the addresses, so `admin.users._index.tsx` serves `/admin/users`. The [Users loader](app/routes/admin.users._index.tsx) checks the signed-in account before rendering the staff layout.
2. The page uses TanStack Query to request `/data/users`. The query key includes the search term and page number, so different result pages have separate cache entries.
3. The [resource route](app/routes/data.users.ts) forwards the query to NestJS through the [server helper](app/api.server.ts). The API checks the role again.
4. The page renders results or a loading, empty or error state. Changing the search resets pagination to page one. Search and page are still in component state, so a reload loses them. New pages keep them in the URL, as described in [URL state](.ai/rules/url-state.md).

## Make a feature change

- Read the local [React Router instructions](.agents/skills/react-router/SKILL.md) and [Framework Mode reference](.agents/skills/react-router/references/framework-mode.md) before route changes. Preserve SSR and [the root document](app/root.tsx).
- Add a route as a file in `app/routes/`. Its name sets the address, as in [GUIDELINES.md](GUIDELINES.md#92-route-file-naming). Put a new feature in `app/features/` and follow [feature structure](.ai/rules/feature-structure.md). Reuse [LearnerLayout](app/layouts/LearnerLayout.tsx) for learners and [MainLayout](app/layouts/MainLayout.tsx) for staff.
- Use loaders for access and redirects. Use typed TanStack Query hooks with same-origin resources for business data. For account mutations, follow the [form actions](app/routes/$mode.tsx). Keep credentials on the server.
- Verify the API contract before changing fields. For example, adding a directory filter affects the form, query key, resource parameters and API validation. Reset the page when filters change.

## Before review

Run `npm run check`. Put route specs beside the route and ensure the test script runs them. For authentication or directory changes, run [the paired account test](README.md#optional-integration-test-with-the-api). Check the page as a signed-out visitor, learner and administrator where relevant. Verify keyboard navigation, narrow screens, error messages and empty results in a browser. Report which checks were actually run.

## Record a change

For a change that affects users, deployment or another developer, add a dated entry at the top of [CHANGELOG.md](CHANGELOG.md). Group related commits into one outcome. Use this template and omit irrelevant lines.

```markdown
### YYYY-MM-DD · Milestone · Short outcome

**What changed.** Who can do what now? Mention any removed behavior.
**Impact.** Required configuration, migration or matching repository change.
**Evidence.** Checks run, observed result and remaining limitations.
**Reference.** Link the issue, pull request or paired revision when available.
```

Keep planned work in progress documentation. Record confirmed deployments in the relevant dated entry with the environment and actual revision. Preserve older history.

Commits use `<type>: <subject>`. See the [commit workflow](.ai/skills/auto-commit/SKILL.md).

In the review notes, describe the user outcome, checks run, any untested behavior and the rollout order for paired changes. Keep secrets, reset links and personal data out of commits and screenshots.

## Paper + Clay design

Use the shared theme in [app.css](app/app.css) and the existing controls. Add new shared styles and tokens there.

| Token | Value | Use |
|---|---|---|
| Paper | `#fffbf6` | Background, with subtle peach and gold washes |
| Ink | `#432d26` | Text |
| Muted brown | `#66564f` | Supporting copy |
| Clay | `#a74931` | Primary actions and focus |

| Text | Style |
|---|---|
| Headings | Fraunces, upright, weight 400 |
| Homepage display | 32–50px |
| Page title | 29–40px |
| Account title | 30px |
| Section heading | 21px |
| Body | DM Sans, 16px |
| Labels | DM Sans, 14px |

- Keep learner content within 880px and account forms within 425px.
- Make controls at least 44px high, with 2px corners.
- Align text left. Use generous space and thin rules.
- Use sentence case and let text wrap naturally.
- Pair success and error colors with text or an icon.
- Keep keyboard focus visible, and check narrow screens for overflow.
- Avoid decorative italics, highlighted letters, ornamental illustrations, heavy shadows and stacks of boxed cards.
- Write **SLogan**, with capital S and L. Use `SITE_NAME`, and never change its case in CSS.

## Shared code and configuration

Group related values by responsibility. Public site constants belong in `app/config/site.ts` and runtime environment parsing belongs in `app/config/env.server.ts`. Keep `.server.ts` modules out of browser imports and public barrels. Read API_ORIGIN, CMS_ORIGIN and CONTACT_EMAIL through that configuration module. Origins accept HTTP(S), an optional port and a trailing slash, but no credentials, paths, query or fragment.

Keep request enforcement in `app/origin.server.ts`, API forwarding in `app/api.server.ts`, and existing controls and shells in `app/components/` and `app/layouts/`. Extract shared code when multiple features actually use it. Group related constants and helpers in cohesive files rather than making a file per value. Follow AGENTS.md for folder barrel requirements. Do not create empty feature folders or a universal utilities module.

## Module imports

Use the `@/` alias. Import another folder through its `index.ts`. The order and examples are in [GUIDELINES.md](GUIDELINES.md#11-import-order). Keep server-only exports out of browser-facing barrels. Build configuration and Node scripts use relative imports when their runtime does not resolve application aliases.
