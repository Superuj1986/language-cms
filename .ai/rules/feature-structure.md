# Feature Structure

## Principles

- Each **page** = 1 separate feature folder in `app/features/`
- A feature is fully self-contained: its own API, hooks, types and components
- No cross-imports between features (import only from `@shared/*`)

## Standard Structure

```
app/features/feature-name/
├── components/            # UI components of the feature (REQUIRED)
│   ├── FeatureTable.tsx
│   ├── modals/
│   │   ├── DeleteModal.tsx
│   │   └── index.ts
│   ├── banners/
│   │   ├── SomeBanner.tsx
│   │   └── index.ts
│   └── index.ts
├── hooks/                 # React Query hooks + UI hooks (REQUIRED)
│   ├── use-get-items.ts
│   ├── use-delete-items.ts
│   ├── feature-name.keys.ts   # Query Key Factory
│   └── index.ts
├── services/              # API calls (REQUIRED if there is an API)
│   └── feature-name.api.ts
├── types/                 # TypeScript types (REQUIRED)
│   ├── feature-name.ts       # Entity: shape of the data from the API response
│   ├── feature-name-api.ts   # API: request/response interfaces for each endpoint
│   └── index.ts              # Barrel export for both
├── pages/                 # Route component (REQUIRED)
│   └── FeatureNamePage.tsx
├── utils/                 # Helpers (OPTIONAL)
│   └── index.ts
├── constants/             # Constants (OPTIONAL)
│   └── index.ts
└── state/                 # Complex local state (OPTIONAL)
    └── feature-name-store.ts
```

## Required vs Optional Sub-folders

| Sub-folder | Required? | Condition |
|-----------|-----------|-----------|
| `components/` | Required | Always |
| `hooks/` | Required | Always |
| `services/` | Required | When the feature has API calls |
| `types/` | Required | Always |
| `pages/` | Required | Always |
| `utils/` | Optional | When the feature has its own helper functions |
| `constants/` | Optional | When the feature has its own constants |
| `state/` | Optional | When the feature needs its own store |

## Examples

```
features/home/                 # Page: /
features/lessons/              # Page: /learn
features/reading-practice/     # Page: /practice/:id
features/reading-results/      # Page: /results/:id  (complex enough to be separate)
features/progress/             # Page: /progress
features/reading-tests/        # Page: /admin/reading-tests
features/users/                # Page: /admin/users
```

## When to Create a New Feature

Create a new feature when it:
1. Is a **separate page** in the routing
2. Has its own API calls
3. Has its own business logic (hooks, types)

**Do not** create one for a small component inside another page.

## Import Convention

```typescript
// From shared
import { clientApi } from '@/shared/lib/http'
import { useQueryState } from '@/shared/hooks'

// From the feature itself (use the alias)
import { readingTestApi } from '@/features/reading-tests/services/reading-test.api'

// DO NOT cross-import between features
import { something } from '@/features/other-feature/...'  // ❌
```

## Shared vs Feature

| Location | When |
|-------|---------|
| `features/` | Logic/component used in only 1 feature |
| `shared/` | Logic/component used in 2+ features |
