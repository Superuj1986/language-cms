# Naming Conventions

## Files

| File type | Convention | Example |
|-----------|-----------|-------|
| React component | PascalCase | `ReadingTestTable.tsx` |
| Custom hook | kebab-case | `use-get-reading-tests.ts` |
| API service | kebab-case | `reading-test.api.ts` |
| Utility | kebab-case | `build-api-params.ts` |
| Type file | kebab-case | `api-response.ts` |
| Constant file | kebab-case | `record-status.ts` |
| Store file | kebab-case | `reading-test-store.ts` |
| Folder | kebab-case | `reading-tests/` |
| Route file | kebab-case (React Router) | `admin.reading-tests._index.tsx` |

## Components

```typescript
// PascalCase for component names
export function ReadingTestTable() { ... }
export function DeleteReadingTestModal() { ... }
```

## Hooks

```typescript
// Always start with `use`
useGetReadingTests()
useDeleteReadingTests()
useQueryState()
```

## Types & Interfaces

```typescript
// interface: domain objects, props, API shapes
interface ReadingTestListItem { ... }
interface DeleteReadingTestsRequest { ... }
interface ReadingTestTableProps { ... }

// type: unions, utility types, results
type QuestionKind = 'choice' | 'tfng'
type UseReadingTestFiltersResult = { ... }
type RecordStatus = 'active' | 'inactive' | 'draft'
```

## Constants

```typescript
// SCREAMING_SNAKE_CASE for object constants
export const QUESTION_KIND_LABELS = {
  choice: 'Multiple choice',
  tfng: 'True, False, Not Given'
} as const

export const RECORD_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive'
} as const
```

## API Endpoints (in service files)

```typescript
// Object with methods, camelCase names
export const readingTestApi = {
  getReadingTests(params) { ... },
  deleteReadingTests(params) { ... },
  updateReadingTestsStatus(params) { ... }
}
```

## Query Keys (Query Key Factory)

```typescript
// In a separate file: feature-name.keys.ts
export const readingTestKeys = {
  all: ['reading-tests'] as const,
  lists: () => [...readingTestKeys.all, 'list'] as const,
  list: (params: CommonQueryParams) => [...readingTestKeys.lists(), params] as const,
  detail: (id: string) => [...readingTestKeys.all, 'detail', id] as const
}
```

## Imports

```typescript
// Always use path aliases, not relative imports
import { readingTestApi } from '@/features/reading-tests/services/reading-test.api'
import { useQueryState } from '@/shared/hooks'
import { PATH } from '@/shared/config'

// DO NOT
import { readingTestApi } from '../../services/reading-test.api'  // ❌
```

## Barrel Exports

Every main folder must have an `index.ts`:

```typescript
// features/reading-tests/hooks/index.ts
export * from './use-get-reading-tests'
export * from './use-delete-reading-tests'
export * from './use-duplicate-reading-tests'
```
