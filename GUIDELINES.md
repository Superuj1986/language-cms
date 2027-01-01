# CMS Coding Guidelines

> The standard for new developers and AI. All new code must follow these rules.
> The code samples show the pattern, using a `reading-tests` feature.

---

## 1. Folder Organization

### 1.1 Overall Structure

```
app/
├── assets/                  # Static assets (images, fonts)
├── features/                # Feature modules (FSD-inspired)
│   └── <feature-name>/      # kebab-case
│       ├── components/      # UI components of the feature
│       ├── constants/       # Pure constants (no logic)
│       ├── hooks/           # Custom React hooks (React Query wrappers)
│       ├── pages/           # Page-level components (entry point of the feature)
│       ├── services/        # API service files
│       ├── types/           # TypeScript type definitions
│       └── utils/           # Helper/utility functions
├── routes/                  # React Router route files
└── shared/                  # Shared across the whole app
    ├── api/                 # Shared API services (e.g., accountApi)
    ├── components/          # Shared React components (Button, Input, Card...)
    ├── config/              # App-level config (PATH constants, env...)
    ├── constants/           # Shared constants
    ├── hooks/               # Shared hooks (useQueryState...)
    ├── layouts/             # Page layouts (LearnerLayout, MainLayout...)
    ├── lib/                 # Low-level utilities (http client...)
    ├── providers/           # React context providers
    ├── types/               # Shared TypeScript types (ApiResponse, Meta...)
    └── utils/               # Shared utility functions
```

### 1.2 Folder Naming Rules

| Type                             | Convention   | Example                        |
| -------------------------------- | ------------ | ------------------------------ |
| Feature folder                   | `kebab-case` | `reading-tests`, `users`       |
| Feature sub-folder               | `kebab-case` | `components`, `hooks`, `pages` |
| Component folder (dedicated dir) | `PascalCase` | `ReadingTestTable/` (if split) |
| Shared grouping folder           | `kebab-case` | `components`, `layouts`        |

### 1.3 Small Features

A small feature (little logic) can leave out folders, but **prefer keeping the full** structure:

```
features/contact/
├── pages/          # ✅ always
├── types/          # ✅ always (even if only a re-export)
└── services/       # ✅ always when there is an API call
```

---

## 2. Naming Conventions

### 2.1 File naming

| File type       | Convention                       | Example                    |
| --------------- | -------------------------------- | -------------------------- |
| React component | `PascalCase.tsx`                 | `ReadingTestTable.tsx`     |
| Hook            | `use-<name>.ts`                  | `use-get-reading-tests.ts` |
| API service     | `<feature>.api.ts`               | `reading-test.api.ts`      |
| Constants       | `<feature>.ts` (in `constants/`) | `reading-test-table.ts`    |
| Types (entity)  | `<entity>.ts` (in `types/`)      | `reading-test.ts`          |
| Types (API)     | `<entity>-api.ts` (in `types/`)  | `reading-test-api.ts`      |
| Utils           | `<feature>.ts` (in `utils/`)     | `reading-test.ts`          |
| Barrel export   | `index.ts`                       | `index.ts`                 |

> **Rule**: All files (except React components) use `kebab-case`.

### 2.2 Code naming

```ts
// ✅ Functions and hooks: camelCase
export function useGetReadingTests() {}
export function formatDate() {}

// ✅ Constants: SCREAMING_SNAKE_CASE
export const READING_TEST_TABLE_HEADERS = [...]
export const RECORD_STATUS = { ACTIVE: 'active' }

// ✅ Types and Interfaces: PascalCase
export interface ReadingTestItem {}
export type DeleteReadingTestsRequest = {}

// ✅ API service objects: camelCase + 'Api' suffix, named export
export const readingTestApi = {}
export const accountApi = {}

// ✅ Components: PascalCase
export function ReadingTestTable() {}
```

---

## 3. Barrel Exports (index.ts)

**Every folder** must have an `index.ts` to re-export. Do not import a child file directly from outside the folder.

```ts
// features/reading-tests/hooks/index.ts
export * from './use-delete-reading-tests'
export * from './use-get-reading-tests'
export * from './use-update-reading-tests-status'
```

```ts
// ✅ Correct: import through the barrel
import { useGetReadingTests, useDeleteReadingTests } from '../hooks'
import { readingTestApi } from '@/features/reading-tests/services/reading-test.api'

// ❌ Wrong: import the child file directly
import { useGetReadingTests } from '../hooks/use-get-reading-tests'
```

---

## 4. API Services

### 4.1 Pattern

```ts
// features/reading-tests/services/reading-test.api.ts
import type { CommonQueryParams, ApiResponse } from '@/shared/types'
import type { ReadingTestItem, DeleteReadingTestsRequest, DeleteReadingTestsResponse } from '@/features/reading-tests/types'
import { clientApi } from '@/shared/lib/http'

// ✅ Named export, object literal, suffix 'Api'
export const readingTestApi = {
  getReadingTests(params: CommonQueryParams): Promise<ApiResponse<ReadingTestItem[]>> {
    return clientApi.get('data/reading/tests', params)
  },

  deleteReadingTests(params: DeleteReadingTestsRequest): Promise<ApiResponse<DeleteReadingTestsResponse>> {
    return clientApi.delete('data/reading/tests', params)
  }
}
```

### 4.2 HTTP client methods

| Method                                      | Use for                  |
| ------------------------------------------- | ------------------------ |
| `clientApi.get(url, params)`                | GET with query params    |
| `clientApi.post(url, body)`                 | POST with a JSON body    |
| `clientApi.put(url, body)`                  | PUT (full update)        |
| `clientApi.patch(url, body)`                | PATCH (partial update)   |
| `clientApi.delete(url, body)`               | DELETE (body holds ids)  |
| `clientApi.postMultiplePart(url, formData)` | POST multipart/form-data |

> **Never** call the API directly from a component. Always go through service → hook.

---

## 5. React Query Hooks

### 5.1 useQuery (GET / server state)

```ts
// features/reading-tests/hooks/use-get-reading-tests.ts
import { useQuery, keepPreviousData } from '@tanstack/react-query'
import { readingTestApi } from '@/features/reading-tests/services/reading-test.api'
import { readingTestKeys } from './reading-tests.keys'
import type { CommonQueryParams } from '@/shared/types'

export function useGetReadingTests(params: CommonQueryParams) {
  return useQuery({
    queryKey: readingTestKeys.list(params), // key array, include params when it depends on them
    queryFn: () => readingTestApi.getReadingTests(params),
    placeholderData: keepPreviousData // keep the old data while the page/filter changes
  })
}
```

### 5.2 useMutation (POST/PUT/DELETE)

```ts
// features/reading-tests/hooks/use-delete-reading-tests.ts
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { readingTestApi } from '@/features/reading-tests/services/reading-test.api'
import { readingTestKeys } from './reading-tests.keys'
import { validateResponseCode } from '@/shared/utils'
import type { DeleteReadingTestsRequest } from '@/features/reading-tests/types'

export function useDeleteReadingTests() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (params: DeleteReadingTestsRequest) => readingTestApi.deleteReadingTests(params),
    onSuccess: (response) => {
      if (validateResponseCode(response.statusCode)) {
        // Invalidate to refetch the list after the mutation
        queryClient.invalidateQueries({ queryKey: readingTestKeys.lists() })
      }
    }
  })
}
```

### 5.3 Query Key Convention

```ts
// ✅ Use the key factory in hooks/reading-tests.keys.ts, the resource name is the first string
queryKey: readingTestKeys.all // ['reading-tests'], invalidate everything
queryKey: readingTestKeys.list(params) // ['reading-tests', 'list', params], cache by params
queryKey: readingTestKeys.detail(id) // ['reading-tests', 'detail', id], cache by id
```

### 5.4 Calling a Mutation in a Component

```ts
const { mutate: deleteReadingTests, isPending: isDeletingReadingTests } = useDeleteReadingTests()

deleteReadingTests(
  { ids },
  {
    onSuccess: (response) => {
      if (validateResponseCode(response.statusCode)) {
        setSelectedIds([])
      } else {
        setErrorMessage(response.message)
      }
    }
  }
)
```

> Always check `validateResponseCode(response.statusCode)` before handling success. See [Checking the Response](.ai/rules/api-layer.md#checking-the-response).

---

## 6. Types

### 6.1 Separate Entity Types and API Types

Each feature has **2 separate type files**:

```
types/
├── reading-test.ts        # Entity: shape of the data from the API response
├── reading-test-api.ts    # API: Request/Response interfaces for each endpoint
└── index.ts               # Barrel export for both
```

```ts
// reading-test.ts: entity type
export interface ReadingTestItem {
  id: string
  name: string
  status: RecordStatus | null
  createdAt: string
  updatedAt: string
}

// reading-test-api.ts: API request/response types
export interface DeleteReadingTestsRequest {
  ids: string[]
}

export interface DeleteReadingTestsResponse {
  deletedCount: number
}
```

### 6.2 Shared types

Shared types are in `shared/types/`:

```ts
// shared/types/api-response.ts
export interface ApiResponse<T> {
  success: boolean
  statusCode: ResponseCodeEnum
  code?: number
  data?: T
  meta?: Meta // only in paged lists, beside data
  errors?: ErrorDetail[]
  message: string
}

export interface Meta {
  total: number
  page: number
  limit: number
  totalPages: number
}
```

> Always use `import type` when an import is only used as a type.

---

## 7. Constants vs Utils

### 7.1 Constants: pure data, no logic

```ts
// constants/reading-test.ts  ✅ only data/lookup tables
export const READING_TEST_STATUS_META = {
  published: { label: 'Published', tone: 'success' },
  draft: { label: 'Draft', tone: 'neutral' }
} as const

export const QUESTION_KIND = {
  CHOICE: 'choice',
  TFNG: 'tfng'
} as const
```

### 7.2 Utils: pure functions with logic

```ts
// utils/reading-test.ts  ✅ only helper functions
import { READING_TEST_STATUS_META } from '@/features/reading-tests/constants'

export const getReadingTestStatusMeta = (status: string | null) => {
  if (status === null) return READING_TEST_STATUS_META.draft
  // ...
}

export const getQuestionKindLabel = (kind: string | null | undefined) => {
  // ...
}
```

> **Rule**: If the export has a `=>` / `function` keyword → put it in `utils/`.  
> If it is only data (object, array, string, number) → keep it in `constants/`.

### 7.3 Lodash: use for complex logic

For complex logic on arrays, objects or strings, **prefer Lodash** when it already has a suitable utility, instead of writing your own. Lodash is approved but not installed yet, so add it with the first feature that needs it.

```ts
import _ from 'lodash'

// Some typical examples, not limited to these functions
const grouped = _.groupBy(items, 'status')
const sorted = _.orderBy(items, ['createdAt'], ['desc'])
const unique = _.uniqBy(items, 'id')
const batches = _.chunk(ids, 10)
```

---

## 8. Components

Use React components.

- Shared components go in `shared/components/` (`Button`, `Input`, `Card`)
- Feature components go in `features/<feature-name>/components/`

### 8.1 Page components

A page component is the entry point of a feature. It gets its data from hooks and does not contain complex business logic:

```tsx
// features/reading-tests/pages/ReadingTestsPage.tsx
export function ReadingTestsPage() {
  const navigate = useNavigate()

  return (
    <>
      <h1>Reading tests</h1>
      <Button onClick={() => navigate('/admin/reading-tests/new')}>Create</Button>
      <ReadingTestTable onOpenReadingTest={(id) => navigate(`/admin/reading-tests/${id}`)} />
    </>
  )
}
```

---

## 9. Route Files

### 9.1 Pattern: a route file is a thin wrapper

A route file **only contains the loader/action and renders the Page component**.

```ts
// routes/admin.reading-tests._index.tsx
import type { LoaderFunctionArgs } from 'react-router'
import { requireAccount } from '@/api.server'
import { ReadingTestsPage } from '@/features/reading-tests/pages/ReadingTestsPage'

// ✅ Loader: check access + return only the data needed (minimal)
export const loader = async ({ request }: LoaderFunctionArgs) => {
  await requireAccount(request) // Staff pages also check account.role
  return null
}

// ✅ Default export: only render the feature page
export default function Route() {
  return <ReadingTestsPage />
}
```

### 9.2 Route File Naming

```
admin.reading-tests._index.tsx    → /admin/reading-tests (list)
admin.reading-tests.$id.tsx       → /admin/reading-tests/:id (detail)
admin.users._index.tsx            → /admin/users
```

> API calls to the backend (NestJS API) are made on the **client side** through React Query hooks, **not** in a loader.

---

## 10. State Management

### 10.1 Server state → React Query

```ts
// Data from the API: always use React Query
const { data, isLoading } = useGetReadingTests(params)
const { mutate, isPending } = useDeleteReadingTests()
```

### 10.2 URL state → useQueryState

Pagination, filter, sort, search, tab: **keep them in the URL** so the page is shareable and browser back works:

```ts
const { page, pageSize, keyword, orderBy, order, tab, setPage, setKeyword, setMultiple } =
  useQueryState<ReadingTestFilters>({
    page: 1,
    pageSize: 8,
    filters: {},
    orderBy: 'name',
    order: 'asc',
    tab: 'all'
  })
```

### 10.3 Local component state → useState

```ts
// State used in only 1 component
const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null)
const [selectedIds, setSelectedIds] = useState<string[]>([])
```

### 10.4 Global client state → Zustand _(future assessment)_

---

## 11. Import Order

```ts
// 1. React & framework
import { useCallback, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'

// 2. Third-party libraries
import { useQuery } from '@tanstack/react-query'

// 3. Shared (alias @/)
import { clientApi } from '@/shared/lib/http'
import { useQueryState } from '@/shared/hooks'

// 4. Feature-internal (alias @/ or relative)
import { readingTestApi } from '@/features/reading-tests/services/reading-test.api'
import { useGetReadingTests } from '../hooks'

// 5. Types (always use import type)
import type { ReadingTestItem } from '@/features/reading-tests/types'
```

---

## 12. Files in a New Feature

```
features/<feature-name>/
├── components/
│   └── index.ts
├── constants/
│   ├── <feature>.ts
│   └── index.ts
├── hooks/
│   ├── <feature>.keys.ts
│   ├── use-get-<feature>.ts
│   ├── use-create-<feature>.ts
│   ├── use-update-<feature>.ts
│   ├── use-delete-<feature>.ts
│   └── index.ts
├── pages/
│   ├── <Feature>Page.tsx
│   └── index.ts
├── services/
│   ├── <feature>.api.ts
│   └── index.ts
├── types/
│   ├── <feature>.ts          # Entity types
│   ├── <feature>-api.ts      # API request/response types
│   └── index.ts
└── utils/
    ├── <feature>.ts
    └── index.ts
```

Route file:

```
routes/admin.<feature>._index.tsx
```

---

## 13. Anti-patterns: DO NOT

```ts
// ❌ Export default from a service
export default { getReadingTests() {} }
// ✅ Use a named export
export const readingTestApi = { getReadingTests() {} }

// ❌ Helper function in a constants file
export const SOME_CONSTANT = 'value'
export const getSomeThing = () => {}  // → move it to utils/

// ❌ Call the API directly in a component
function MyComponent() {
  fetch('/data/reading/tests').then(...)
}
// ✅ Use a hook
const { data } = useGetReadingTests(params)

// ❌ Import a child file directly, skipping the barrel
import { useGetReadingTests } from '../hooks/use-get-reading-tests'
// ✅ Import through the barrel
import { useGetReadingTests } from '../hooks'

// ❌ UI logic and state in a route file
export default function Route() {
  const [state, setState] = useState()  // → move it to the Page component
  return <div>...</div>
}

// ❌ No response code check after a mutation
onSuccess: () => {
  setSelectedIds([]) // also runs when the API returned an error
}
// ✅ Always check first
onSuccess: (response) => {
  if (validateResponseCode(response.statusCode)) {
    setSelectedIds([])
  }
}
```
