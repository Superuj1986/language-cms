# TypeScript Conventions

## Strict Mode

TypeScript strict mode is on. All code must pass `npm run typecheck`.

```json
{ "strict": true }
```

This turns on `strictNullChecks`, `noImplicitAny`, `strictFunctionTypes`, etc.

## interface vs type

### Use `interface` for:

Domain objects, API shapes, props, any object that can be extended:

```typescript
// Domain object
interface ReadingTestListItem {
  id: string
  title: string
  status: RecordStatus
  createdAt: string
}

// API shapes
interface DeleteReadingTestsRequest {
  ids: string[]
}

interface DeleteReadingTestsResponse {
  deletedCount: number
}

// Component props
interface ReadingTestTableProps {
  data: ReadingTestListItem[]
  onDelete: (ids: string[]) => void
  isLoading?: boolean
}
```

### Use `type` for:

Unions, primitives, mapped types, utility types, results:

```typescript
// Union types
type RecordStatus = 'active' | 'inactive' | 'draft'
type QuestionKind = 'choice' | 'tfng'

// Utility/result types
type UseReadingTestFiltersResult = {
  keyword: string
  setKeyword: (value: string) => void
}

// Mapped types
type QuestionErrors = Record<string, Record<string, string>>
```

## Generics

### API Response

```typescript
// Always type the full response
const result: ApiResponse<ReadingTestListItem[]> = await readingTestApi.getReadingTests(params)
```

### React Query

```typescript
useQuery<ApiResponse<ReadingTestListItem[]>>({
  queryKey: readingTestKeys.list(params),
  queryFn: () => readingTestApi.getReadingTests(params)
})
```

## Type Imports

Use `import type` for type-only imports:

```typescript
import type { CommonQueryParams, ApiResponse } from '@/shared/types'
import type { ReadingTestListItem } from '@/features/reading-tests/types'
```

## Naming Types

| Pattern | Example |
|---------|-------|
| Request body | `CreateReadingTestRequest` |
| Response | `CreateReadingTestResponse` |
| List item | `ReadingTestListItem` |
| Detail | `ReadingTest` (no suffix) |
| Hook result | `UseReadingTestFiltersResult` |
| Component props | `ReadingTestTableProps` |

## Underscore Convention

Unused variables: prefix with `_`:

```typescript
const [_first, second] = values
function handler(_event: Event) { ... }
```

## Do Not Use `any`

Use `unknown` when the type is not known, then narrow it:

```typescript
// CORRECT
function getMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Something went wrong'
}

// WRONG
function getMessage(error: any) { ... }  // ❌
```
