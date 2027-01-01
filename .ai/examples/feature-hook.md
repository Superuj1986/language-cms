# Example: React Query Hooks

Example: `app/features/reading-tests/hooks/`.

## Query Hook: useGetReadingTests

```typescript
// app/features/reading-tests/hooks/use-get-reading-tests.ts
import { useQuery, keepPreviousData } from '@tanstack/react-query'
import { readingTestApi } from '@/features/reading-tests/services/reading-test.api'
import { readingTestKeys } from './reading-tests.keys'
import type { CommonQueryParams } from '@/shared/types'

export function useGetReadingTests(params: CommonQueryParams) {
  return useQuery({
    queryKey: readingTestKeys.list(params),
    queryFn: () => readingTestApi.getReadingTests(params),
    placeholderData: keepPreviousData
  })
}
```

## Query Key Factory

```typescript
// features/reading-tests/hooks/reading-tests.keys.ts
import type { CommonQueryParams } from '@/shared/types'

export const readingTestKeys = {
  all: ['reading-tests'] as const,
  lists: () => [...readingTestKeys.all, 'list'] as const,
  list: (params: CommonQueryParams) => [...readingTestKeys.lists(), params] as const,
  details: () => [...readingTestKeys.all, 'detail'] as const,
  detail: (id: string) => [...readingTestKeys.details(), id] as const
}
```

## Mutation Hook: useDeleteReadingTests

```typescript
// app/features/reading-tests/hooks/use-delete-reading-tests.ts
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
        queryClient.invalidateQueries({ queryKey: readingTestKeys.lists() })
      }
    }
  })
}
```

## Hooks in the reading-tests Feature

```
hooks/
├── use-get-reading-tests.ts          # list query
├── use-delete-reading-tests.ts       # bulk delete mutation
├── use-duplicate-reading-tests.ts    # bulk duplicate mutation
├── use-update-reading-tests-status.ts # bulk status update mutation
├── use-publish-reading-test.ts       # publish mutation
├── reading-tests.keys.ts             # query key factory
└── index.ts                        # barrel export
```

## Usage in a Component

```typescript
function ReadingTestsPage() {
  const { page, pageSize, keyword } = useQueryState({ page: 1, pageSize: 20, keyword: '' })

  const { data, isLoading } = useGetReadingTests({ page, limit: pageSize, keyword })
  const { mutate: deleteReadingTests, isPending: isDeleting } = useDeleteReadingTests()

  const handleDelete = (ids: string[]) => {
    deleteReadingTests({ ids })
  }

  return (
    <ReadingTestTable
      data={data?.data ?? []}
      meta={data?.meta}
      loading={isLoading || isDeleting}
      onDelete={handleDelete}
    />
  )
}
```
