<div align="center">

<img src="public/mark.svg" alt="SLogan logo" width="88" />

# SLogan

**Learn a strategy. Practise it. See exactly why each answer was right or wrong.**

A calm place to prepare for language exams, starting with IELTS Academic Reading.

![React Router](https://img.shields.io/badge/React_Router-8-a74931?style=flat-square)
![React](https://img.shields.io/badge/React-19-a74931?style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-a74931?style=flat-square)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-a74931?style=flat-square)

[Features](#features) · [Quick start](#local-development) · [Roadmap](#roadmap) · [Developer guide](CONTRIBUTING.md) · [Changelog](CHANGELOG.md)

</div>

---

## Why SLogan?

Most practice tests stop at a score. SLogan starts there. After every exercise you see which question types cost you marks, read the reasoning behind each answer, and jump to the exact sentence in the passage that proves it.

This repository is the web app, for learners and for the staff who write the exercises. It talks to the [SLogan API](https://github.com/Superuj1986/language-api).

## Features

**For learners**

- 📖 **Short lessons** open to everyone, no account needed
- ✍️ **Side-by-side practice** with the passage on the left and questions on the right
- 💾 **Autosave** after every answer, so you can leave and pick up where you stopped
- 📊 **Clear results** with accuracy, time, and marks by question type
- 🔍 **Explanations with evidence** highlighted in the passage
- 🔁 **Retries** that keep your earlier results

**For editors and admins**

- 📝 **Exercise editor** with draft, preview and publish
- 🗂️ **Safe updates**: publishing a new version never changes an old result
- 👥 **User directory** with search, for admins

## Built with

| | |
| --- | --- |
| **Framework** | React Router 8 with server-side rendering, React 19 |
| **Data** | TanStack Query 5 |
| **Styling** | Tailwind CSS 4, with SLogan's Paper + Clay theme |
| **Tooling** | TypeScript, Vite 8 |

## Local development

You need [Node.js 24](https://nodejs.org), which runs React Router's dev server and build, and the [SLogan API](https://github.com/Superuj1986/language-api) running on port 3000.

```bash
git clone https://github.com/Superuj1986/language-cms.git
cd language-cms
npm ci
npm run dev
```

Open [localhost:5173](http://localhost:5173) and create an account.

### Settings

Everything works locally without any settings. Set these as environment variables when you need them.

| Variable | Purpose | Default |
| --- | --- | --- |
| `API_ORIGIN` | Address of the API, as seen from the CMS server | `http://127.0.0.1:3000` |
| `CMS_ORIGIN` | Public address of the CMS | Not set |
| `CONTACT_EMAIL` | Shows the contact page and its footer link | Hidden |

### Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run check` | Type check, build and test |
| `npm run build` | Build for production |
| `npm start` | Serve the build. Set `PORT=3001` if the API uses 3000 |

## Take the tour

| Page | Who | What you will see |
| --- | --- | --- |
| `/learn` | Everyone | Reading strategies |
| `/practice` | Everyone, sign in to start | The exercises |
| `/progress` | Learners | Every attempt, finished or not |
| `/results/:id` | Learners | Score, breakdown and explanations |
| `/admin/reading` | Editors, admins | The exercise editor |
| `/admin/users` | Admins | The user directory |

New accounts are learners. To get staff access, [promote your account](https://github.com/Superuj1986/language-api#administrator-access) from the API.

## Reading pilot

The first exercise is *The station garden*: one original passage with six questions. [Load it from the API](https://github.com/Superuj1986/language-api#ielts-reading-pilot), then open `/practice`.

Each answer goes straight to PostgreSQL. Wait for **Saved** before closing the tab. If a save fails, retry it on the page. If the exercise changed in another tab, reload to see the latest answers.

## Project structure

```txt
app/
├── routes/          # Pages and same-origin data endpoints
├── reading/         # Lessons, player, results and editor
├── components/      # Button, Card, Input
├── layouts/         # Learner and staff layouts
├── config/          # Site name and environment settings
├── api.server.ts    # Requests to the API, server only
└── routes.ts        # Builds routes from file names
```

## Hosting behind an HTTPS proxy

1. Set `PUBLIC_ORIGIN` in [site.ts](app/config/site.ts) to your domain, then rebuild.
2. Run the CMS and API with `NODE_ENV=production` and `CMS_ORIGIN` set to the same HTTPS address.
3. Set `API_ORIGIN` to an address the CMS server can reach.
4. Open the login page and test one wrong password and one correct sign-in.

A 400 on `/login.data` or a 403 after deployment usually means the origin does not match. Keep form bodies, cookies and reset links out of access logs.

## Optional integration test with the API

This test signs up, signs in, checks roles and resets a password against a real API. It expects the API checkout next to this one, in a folder named `api`.

1. In the API folder, finish the database setup, then run `npm run db:generate`, `npm run db:test` and `npm run check`.
2. Here, run `npm run check`, then `npm run test:accounts`.

## Roadmap

- [x] Accounts and roles
- [x] First Reading exercise
- [ ] Complete Reading: all question types and full 40-question tests
- [ ] Listening
- [ ] Writing and Speaking
- [ ] Full IELTS simulations
- [ ] TOEIC and JLPT

SLogan is in active development and has no public release yet.

## Contributing

Start with the [developer guide](CONTRIBUTING.md). AI coding agents should read [AGENTS.md](AGENTS.md) first.
