# Language CMS

The web app for Language learners and administrators uses React Router 8 Framework Mode with server-side rendering, React 19, Tailwind CSS and TanStack Query. The Language API manages accounts, sessions and PostgreSQL.

[Change history and current progress](CHANGELOG.md) · [Developer guide](CONTRIBUTING.md)

## Local development

Use Node.js 24 and npm 11. Run these commands from this repository root.

```bash
npm ci
npm run dev
```

Open [the home page](http://localhost:5173). The home page and standalone checks work without the API. Start the Language API to register, sign in, recover a password or view users.

| Server setting | Default | Purpose |
| --- | --- | --- |
| `API_ORIGIN` | `http://127.0.0.1:3000` | NestJS endpoint reached by the CMS server |
| `CMS_ORIGIN` | Incoming request origin | Public origin used to validate form submissions |

The defaults require no CMS environment file. For a different public address, set `CMS_ORIGIN` on both servers with scheme and port and no trailing slash. Keep database credentials in the API checkout.

## Account flows

- Register at [signup](http://localhost:5173/signup), then [sign in](http://localhost:5173/login) to view [your account](http://localhost:5173/account).
- Use [forgot password](http://localhost:5173/forgot) to request a link. In local preview mode, open the complete link from the API checkout’s `.mail-preview/` directory.
- The [Users directory](http://localhost:5173/admin/users) supports search and pagination. To grant access to an existing account, run `npm run admin -- you@example.com` from the API checkout using your own email.

## Verification

Run `npm run check` for route type generation, TypeScript, a production build and a server-rendered home-page test. Run `npm start` to serve the build. Set `PORT=3001` if the API is using port 3000.

### Optional integration test with the API

The [account test](tests/accounts.mjs) expects a sibling API checkout named `api`. This layout is needed only for this test. For normal development the CMS reaches the API over HTTP.

1. In the API checkout, install dependencies and complete database setup. Run `npm run db:generate`, `npm run db:test` and `npm run check`.
2. In this checkout, run `npm run check` and then `npm run test:accounts`.

The test starts the compiled API on port 39187, reads the API’s local test credentials and exercises signup, sign-in, role enforcement, recovery and logout. It removes its temporary account and preview afterward.

## Code map

[Route registration](app/routes.ts) connects pages and resources. [Server requests](app/api.server.ts) forward the session cookie to NestJS. Account pages use the [learner layout](app/layouts/LearnerLayout.tsx). The [admin directory](app/routes/users.tsx) uses TanStack Query through the same-origin `/data/users` resource. Both the route loader and the API enforce admin access.
