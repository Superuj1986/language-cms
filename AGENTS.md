# AGENTS.md: AI Configuration for the CMS Project

## Project Overview

This is the **SLogan CMS**, the web app where learners practise for language exams and staff manage the content.

React Router 8 + React 19 + TypeScript + TanStack React Query + Tailwind CSS + Vite.

---

## Project Architecture

```
app/
├── routes/              # File-based routing (React Router)
├── features/            # Feature modules, each page is 1 feature
├── shared/              # Shared utilities, components, hooks
├── assets/              # Images, SVGs
├── root.tsx             # Root layout
└── api.server.ts        # Server-side requests to the API
```

### Path aliases (tsconfig)

```typescript
@/*         → app/*
@shared/*   → app/shared/*
@features/* → app/features/*
```

Always use an alias. Do not use relative imports (`../../`).

---

## Feature Structure

Each **page** is 1 separate feature folder.

```
features/
└── feature-name/
    ├── components/       # UI components of the feature (required)
    ├── hooks/            # React Query hooks + UI hooks (required)
    ├── services/         # API layer (required if there are API calls)
    ├── types/            # TypeScript types (required)
    ├── pages/            # Route component (required)
    ├── utils/            # Helpers (optional)
    ├── constants/        # Constants (optional)
    └── state/            # Complex local state (optional)
```

---

## Component System

Use React components. Shared components are in `app/shared/components/`.

---

## Quick Conventions

| Type | Convention | Example |
|------|-----------|-------|
| Component file | PascalCase | `ReadingTestTable.tsx` |
| Hook file | kebab-case | `use-get-reading-tests.ts` |
| Service/API file | kebab-case | `reading-test.api.ts` |
| Folder | kebab-case | `reading-tests/` |
| Component name | PascalCase | `ReadingTestTable` |
| Hook name | `use` prefix | `useGetReadingTests` |
| Interface | PascalCase + Suffix | `ReadingTestListItem`, `DeleteReadingTestsRequest` |
| Type alias | PascalCase | `QuestionKind` |
| Constant | SCREAMING_SNAKE_CASE | `RECORD_STATUS` |

---

## Important Reference Files

| File | Description |
|------|-------|
| [GUIDELINES.md](GUIDELINES.md) | Coding guidelines |
| [docs/image-assets-guide.md](docs/image-assets-guide.md) | Where images go and how to import them |
| [app/routes.ts](app/routes.ts) | Builds the routes from the file names in `app/routes/` |
| [app/api.server.ts](app/api.server.ts) | Server-side requests to the API |
| [app/reading/use-answers.ts](app/reading/use-answers.ts) | Answer autosave |
| [app/app.css](app/app.css) | Theme. The design rules are in [CONTRIBUTING.md](CONTRIBUTING.md#paper--clay-design) |

---

## AI Rules

- [.ai/rules/naming-conventions.md](.ai/rules/naming-conventions.md)
- [.ai/rules/feature-structure.md](.ai/rules/feature-structure.md)
- [.ai/rules/api-layer.md](.ai/rules/api-layer.md)
- [.ai/rules/react-query.md](.ai/rules/react-query.md)
- [.ai/rules/state-management.md](.ai/rules/state-management.md)
- [.ai/rules/url-state.md](.ai/rules/url-state.md)
- [.ai/rules/forms.md](.ai/rules/forms.md)
- [.ai/rules/typescript.md](.ai/rules/typescript.md)
- [.ai/rules/ask-before-decide.md](.ai/rules/ask-before-decide.md)

## AI Skills

- [.ai/skills/create-feature/SKILL.md](.ai/skills/create-feature/SKILL.md)
- [.ai/skills/create-api-hook/SKILL.md](.ai/skills/create-api-hook/SKILL.md)
- [.ai/skills/auto-commit/SKILL.md](.ai/skills/auto-commit/SKILL.md)

## AI Examples

- [.ai/examples/feature-hook.md](.ai/examples/feature-hook.md)
- [.ai/examples/feature-api.md](.ai/examples/feature-api.md)
- [.ai/examples/page-with-pagination.md](.ai/examples/page-with-pagination.md)
