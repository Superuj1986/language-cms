# Language CMS change history

The CMS is the website used by learners and staff. This history records changes people can see and the backend support they need. Dates below mark local milestones. No production release has been recorded.

## Unreleased

### 2026-12-18 · First repository snapshot

The initial checkout includes source, lockfile, tests and setup documentation. Local credentials, dependency folders, generated output and editor settings stay outside version control.

### 2026-12-17 · Phase 1 · Accounts ready for local review

**What changed.** The welcome screen now leads to signup and sign-in. Learners can see their profile, sign out and request a password reset. Administrators can open Users, search by name or email and browse pages of results. The directory includes loading, empty and retry states.

**Dependency.** Account screens need the Language API with cookie sessions and the paginated admin directory. Set the server origins as described in [local development](README.md#local-development). Recovery links currently appear in the API’s private preview folder. Learners do not receive real email yet.

**Evidence.** Type checking, production build and the home-page rendering test passed. The [account integration test](tests/accounts.mjs) exercised signup, login, access denial, admin search, password reset and logout through the server route handler. Visual and accessibility review in a browser remain separate checks.

### 2026-12-17 · Phase 0 · Development baseline

Established server rendering, the initial home page, reusable controls and a build check. A fresh install rendered the home page successfully. Phase 1 replaced the placeholder welcome page with learner navigation.

## Next milestone

Give editors a way to publish one Reading passage and let learners resume, submit, review and retry the exercise. See the [contribution guide](CONTRIBUTING.md) for how to record future changes.
