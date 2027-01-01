# Skill: Create a React Query Hook

This skill shows how to create query/mutation hooks that follow the project pattern.

## Query Hook (read data)

### 1. Create or Update the Query Key Factory

File: `features/feature-name/hooks/feature-name.keys.ts`

```typescript
import type { CommonQueryParams } from '@/shared/types'

export const featureNameKeys = {
  all: ['feature-name'] as const,
  lists: () => [...featureNameKeys.all, 'list'] as const,
  list: (params: CommonQueryParams) => [...featureNameKeys.lists(), params] as const,
  details: () => [...featureNameKeys.all, 'detail'] as const,
  detail: (id: string) => [...featureNameKeys.details(), id] as const
}
```

### 2. Create the Query Hook

```typescript
// features/feature-name/hooks/use-get-items.ts
import { useQuery, keepPreviousData } from '@tanstack/react-query'
import { featureNameApi } from '@/features/feature-name/services/feature-name.api'
import { featureNameKeys } from './feature-name.keys'
import type { CommonQueryParams } from '@/shared/types'

export function useGetFeatureItems(params: CommonQueryParams) {
  return useQuery({
    queryKey: featureNameKeys.list(params),
    queryFn: () => featureNameApi.getItems(params),
    placeholderData: keepPreviousData  // keep the old data while params change
  })
}
```

### Query Hook for a Detail

```typescript
// features/feature-name/hooks/use-get-item.ts
import { useQuery } from '@tanstack/react-query'
import { featureNameApi } from '@/features/feature-name/services/feature-name.api'
import { featureNameKeys } from './feature-name.keys'

export function useGetFeatureItem(id: string) {
  return useQuery({
    queryKey: featureNameKeys.detail(id),
    queryFn: () => featureNameApi.getItemById(id),
    enabled: Boolean(id)  // fetch only when there is an id
  })
}
```

## Mutation Hook (write data)

### Create mutation

```typescript
// features/feature-name/hooks/use-create-item.ts
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { featureNameApi } from '@/features/feature-name/services/feature-name.api'
import { featureNameKeys } from './feature-name.keys'
import { validateResponseCode } from '@/shared/utils'
import type { CreateFeatureItemRequest } from '@/features/feature-name/types'

export function useCreateFeatureItem() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: CreateFeatureItemRequest) => featureNameApi.createItem(body),
    onSuccess: (response) => {
      if (validateResponseCode(response.statusCode)) {
        queryClient.invalidateQueries({ queryKey: featureNameKeys.lists() })
      }
    }
  })
}
```

### Update mutation

```typescript
// features/feature-name/hooks/use-update-item.ts
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { featureNameApi } from '@/features/feature-name/services/feature-name.api'
import { featureNameKeys } from './feature-name.keys'
import { validateResponseCode } from '@/shared/utils'
import type { UpdateFeatureItemRequest } from '@/features/feature-name/types'

export function useUpdateFeatureItem(id: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: UpdateFeatureItemRequest) => featureNameApi.updateItem(body),
    onSuccess: (response) => {
      if (validateResponseCode(response.statusCode)) {
        queryClient.invalidateQueries({ queryKey: featureNameKeys.detail(id) })
        queryClient.invalidateQueries({ queryKey: featureNameKeys.lists() })
      }
    }
  })
}
```

### Delete mutation (bulk)

```typescript
// features/feature-name/hooks/use-delete-items.ts
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { featureNameApi } from '@/features/feature-name/services/feature-name.api'
import { featureNameKeys } from './feature-name.keys'
import { validateResponseCode } from '@/shared/utils'
import type { DeleteFeatureItemsRequest } from '@/features/feature-name/types'

export function useDeleteFeatureItems() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (params: DeleteFeatureItemsRequest) => featureNameApi.deleteItems(params),
    onSuccess: (response) => {
      if (validateResponseCode(response.statusCode)) {
        queryClient.invalidateQueries({ queryKey: featureNameKeys.lists() })
      }
    }
  })
}
```

## Export

Add to `features/feature-name/hooks/index.ts`:

```typescript
export * from './feature-name.keys'
export * from './use-get-items'
export * from './use-get-item'
export * from './use-create-item'
export * from './use-update-item'
export * from './use-delete-items'
```

## Usage in a Component

```typescript
function FeaturePage() {
  const { page, pageSize } = useQueryState({ page: 1, pageSize: 20 })

  const { data, isLoading } = useGetFeatureItems({ page, limit: pageSize })
  const { mutate: deleteItems, isPending: isDeleting } = useDeleteFeatureItems()

  return (
    <DataTable
      loading={isLoading}
      rows={data?.data ?? []}
      onDelete={(ids) => deleteItems({ ids })}
    />
  )
}
```

## References

- [.ai/rules/react-query.md](../../rules/react-query.md)
- [.ai/rules/api-layer.md](../../rules/api-layer.md)
