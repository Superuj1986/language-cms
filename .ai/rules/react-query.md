# React Query

## Query Key Factory (Required)

The project uses the **Query Key Factory pattern**, not inline string arrays.

Create the file `feature-name.keys.ts` in `features/feature-name/hooks/`:

```typescript
// features/feature-name/hooks/feature-name.keys.ts
import type { CommonQueryParams } from '@/shared/types'

export const featureNameKeys = {
  all: ['feature-name'] as const,
  lists: () => [...featureNameKeys.all, 'list'] as const,
  list: (params: CommonQueryParams) => [...featureNameKeys.lists(), params] as const,
  details: () => [...featureNameKeys.all, 'detail'] as const,
  detail: (id: string) => [...featureNameKeys.details(), id] as const
}
```

## Query Hook Pattern

```typescript
// features/feature-name/hooks/use-get-items.ts
import { useQuery, keepPreviousData } from '@tanstack/react-query'
import { featureNameApi } from '@/features/feature-name/services/feature-name.api'
import { featureNameKeys } from './feature-name.keys'
import type { CommonQueryParams } from '@/shared/types'

export function useGetItems(params: CommonQueryParams) {
  return useQuery({
    queryKey: featureNameKeys.list(params),
    queryFn: () => featureNameApi.getItems(params),
    placeholderData: keepPreviousData,
    select: (res) => res.data  // transform the response if needed
  })
}
```

### Detail Query

```typescript
// features/feature-name/hooks/use-get-item.ts
export function useGetItem(id: string) {
  return useQuery({
    queryKey: featureNameKeys.detail(id),
    queryFn: () => featureNameApi.getItemById(id),
    enabled: Boolean(id)  // only fetch when there is an id
  })
}
```

## Mutation Hook Pattern

```typescript
// features/feature-name/hooks/use-delete-items.ts
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { featureNameApi } from '@/features/feature-name/services/feature-name.api'
import { featureNameKeys } from './feature-name.keys'
import { validateResponseCode } from '@/shared/utils'
import type { DeleteRequest } from '@/features/feature-name/types'

export function useDeleteItems() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (params: DeleteRequest) => featureNameApi.deleteItems(params),
    onSuccess: (response) => {
      if (validateResponseCode(response.statusCode)) {
        queryClient.invalidateQueries({ queryKey: featureNameKeys.lists() })
      }
    }
  })
}
```

### Update Mutation

An update refreshes both the item and the lists:

```typescript
onSuccess: (response) => {
  if (validateResponseCode(response.statusCode)) {
    queryClient.invalidateQueries({ queryKey: featureNameKeys.detail(id) })
    queryClient.invalidateQueries({ queryKey: featureNameKeys.lists() })
  }
}
```

## Shared Data

Data that the whole app needs, such as the signed-in account, has one query key and one shared hook. Every component then reads the same cache:

```typescript
// app/shared/hooks/use-get-account.ts
export const accountKeys = { all: ['account'] as const }

export function useGetAccount() {
  return useQuery({
    queryKey: accountKeys.all,
    queryFn: () => accountApi.getAccount()
  })
}
```

- Do not fetch the same data with another key in a feature
- The data is `undefined` while it loads
- After a mutation changes it, invalidate `accountKeys.all`

## Global QueryClient Config

Set up in `app/shared/providers/AppProviders.tsx`:

```typescript
new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 3 * 60 * 1000,      // 3 minutes
      gcTime: 5 * 60 * 1000,          // 5 minutes
      refetchOnWindowFocus: false,
      retry: (failureCount, error) => {
        // Retry at most twice
        return failureCount < 2
      }
    },
    mutations: {
      retry: 0
    }
  }
})
```

Each component shows its own error message next to the action.

## Invalidation Pattern

```typescript
// Invalidate every list
queryClient.invalidateQueries({ queryKey: featureNameKeys.lists() })

// Invalidate the list with specific params
queryClient.invalidateQueries({ queryKey: featureNameKeys.list(params) })

// Invalidate detail
queryClient.invalidateQueries({ queryKey: featureNameKeys.details() })
```

## Pagination

```typescript
// Use placeholderData: keepPreviousData to keep the old data while a new page loads
useQuery({
  queryKey: featureNameKeys.list(params),
  queryFn: () => featureNameApi.getItems(params),
  placeholderData: keepPreviousData
})
```

## Usage in a Component

```typescript
function FeaturePage() {
  const { data, isLoading, error } = useGetItems(params)
  const { mutate: deleteItems, isPending } = useDeleteItems()

  if (isLoading) return <p>Loading…</p>
  // clientApi resolves on an API error: data is empty and error is not set
  if (error || !data) return <p role='alert'>Could not load the data</p>

  return <FeatureTable data={data} onDelete={deleteItems} />
}
```

## Barrel export

```typescript
// features/feature-name/hooks/index.ts
export * from './use-get-items'
export * from './use-delete-items'
export * from './feature-name.keys'
```
