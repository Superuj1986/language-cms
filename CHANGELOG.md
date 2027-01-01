# SLogan CMS change history

The CMS is the website used by learners and staff. This history records changes people can see and the backend support they need.

### 2027-01-01 · File-based routes · Set page addresses from file names

**What changed.** Files in `app/routes/` now set the page addresses. Every address stays the same.
**Impact.** Run `npm ci` for the new development package `@react-router/fs-routes`. Add a page by adding a route file.
**Evidence.** Type check, build and 11 tests passed. The old and new routes opened the same screen for 36 sample addresses, and the public pages loaded from the production build. In a separate copy with a test database, practice, autosave, results, explanations, progress and Users worked. Publishing was not tested.

### 2027-01-01 · Import alias · Use @/ for CMS imports

**What changed.** CMS imports use `@/` instead of `~/`, and the old alias is gone.
**Impact.** Open branches that still use `~/` need updating.
**Evidence.** Type check, build and 11 tests passed.

### 2026-12-27 · Standardize module imports

**What changed.** Cross-directory imports use the application alias, local dependencies retain relative paths, and import groups follow the documented convention.
**Impact.** CMS keeps its existing ~/ alias and relative generated route types. Server-only imports remain isolated. No runtime dependency changes.
**Evidence.** Local typecheck, production build and all 11 CMS tests passed, including alias resolution in the isolated Reading renderer. No deployment performed.


### 2026-12-27 · Group shared site configuration

**What changed.** Public site values and server environment parsing now have dedicated configuration modules. Contact settings share the same server configuration boundary as API and CMS origins. Existing feature and layout folders remain in place.
**Impact.** Origin settings are validated and trailing slashes normalized. Update imports from the former brand and contact modules. No deployment or database changes.
**Evidence.** Local typecheck, production build, 11 CMS tests and the paired API account flow passed. No deployment performed.


### 2026-12-27 · Sign-in behind the HTTPS proxy

The CMS accepts form submissions from the exact SLogan public host when the proxy forwards over HTTP. Account and Reading actions still require the expected full origin. Account pages return only public profile fields and fixed error messages.

The [proxy settings](README.md#hosting-behind-an-https-proxy) require a rebuilt CMS. Local tests covered proxied login, cross-site rejection, response privacy and the paired account flow. Live verification after redeployment remains pending.

### 2026-12-19 · Review all explanations together

Learners can read every explanation on one page, grouped by passage. Existing question links jump to the selected question. Show in passage highlights its supporting text.

The CMS build and rendering checks passed locally. A two-passage test covers question order and direct links. Desktop and mobile browser checks used a sample submitted attempt. No API changes are required.

### 2026-12-18 · Phase 2 · Reading pilot ready for local review

**What changed.** Learners can browse lessons, practise in two panes, resume saved answers and review scores by passage and question type. Explanations highlight evidence. Staff can draft, preview and publish exercises.

**Impact.** Start the [matching Reading API](https://github.com/Superuj1986/language-api/commit/c9528112fbd80c620adb117b96d36600dfb971af) first. [Pilot setup](README.md#reading-pilot) explains autosave and optional contact configuration.

**Evidence.** Local rendering and account checks passed. Browser checks covered public access, publication, reload, scoring, retry, historical reviews and mobile evidence visibility. Offline recovery after closing the tab is unsupported.

### 2026-12-18 · SLogan branding

Learner and staff navigation, account screens and browser titles now use SLogan. The repository names and API configuration stay the same. Local rendering tests check the capitalization in navigation, account labels and browser titles.

### 2026-12-18 · Paper + Clay

The homepage, account screens and staff directory now share a warm paper background, Clay actions and quieter typography. The homepage keeps the interactive reading tips and removes the large illustration. See [the design guidelines](CONTRIBUTING.md#paper--clay-design) for future pages.

Local verification passed with `npm run check` and `npm run test:accounts`. No API changes are required.

### 2026-12-18 · Reading homepage and account design

Visitors can browse three reading tips without an account. Learner pages share an original book illustration and the admin directory uses the same controls and typography. The new light palette replaces automatic dark styling. Install the updated lockfile with `npm ci` for the bundled fonts.

The CMS check and paired account test passed. The homepage and tip navigation were checked in a browser. Full exercises are still planned.

### 2026-12-18 · First repository snapshot

The initial checkout includes source, lockfile, tests and setup documentation. Local credentials, dependency folders, generated output and editor settings stay outside version control.

### 2026-12-17 · Phase 1 · Accounts ready for local review

**What changed.** The welcome screen now leads to signup and sign-in. Learners can see their profile, sign out and request a password reset. Administrators can open Users, search by name or email and browse pages of results. The directory includes loading, empty and retry states.

**Dependency.** Account screens need the Language API with cookie sessions and the paginated admin directory. Set the server origins as described in [local development](README.md#local-development). Recovery links currently appear in the API’s private preview folder. Learners do not receive real email yet.

**Evidence.** Type checking, production build and the home-page rendering test passed. The [account integration test](tests/accounts.mjs) exercised signup, login, access denial, admin search, password reset and logout through the server route handler. Visual and accessibility review in a browser remain separate checks.

### 2026-12-17 · Phase 0 · Development baseline

Established server rendering, the initial home page, reusable controls and a build check. A fresh install rendered the home page successfully. Phase 1 replaced the placeholder welcome page with learner navigation.

## Next milestone

Expand Reading question formats, timed practice and targeted review. See the [contribution guide](CONTRIBUTING.md) for how to record future changes.
