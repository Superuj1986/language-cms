# Skill: Create a New Feature Module

This skill shows how to create a full feature module for a new page in the CMS.

## When to Use This Skill

- Creating a new page in the app
- The feature has its own API calls
- The feature has enough components, hooks and types to justify its own folder

## Required Input

Before starting, confirm:

1. **Feature name** (kebab-case): for example `reading-tests`
2. **Route path**: for example `/admin/reading-tests`
3. The related **API endpoints**
4. The **main entities/types**: for example `ReadingTest`

---

## Step 1: Create the Folder Structure

```
app/features/feature-name/
├── components/
│   └── index.ts
├── hooks/
│   ├── feature-name.keys.ts
│   └── index.ts
├── services/
│   ├── feature-name.api.ts
│   └── index.ts
├── types/
│   ├── feature-name.ts
│   ├── feature-name-api.ts
│   └── index.ts
└── pages/
    ├── FeatureNamePage.tsx
    └── index.ts
```

## Step 2: Create Types

File: `features/feature-name/types/feature-name.ts`

```typescript
export interface FeatureItem {
  id: string
  title: string
  status: 'active' | 'inactive'
  createdAt: string
}
```

File: `features/feature-name/types/feature-name-api.ts`

```typescript
import type { CommonQueryParams } from '@/shared/types'

export interface GetFeatureItemsRequest extends CommonQueryParams {}

export interface CreateFeatureItemRequest {
  title: string
  status: 'active' | 'inactive'
}

export interface UpdateFeatureItemRequest extends CreateFeatureItemRequest {
  id: string
}

export interface DeleteFeatureItemsRequest {
  ids: string[]
}

export interface DeleteFeatureItemsResponse {
  deletedCount: number
}
```

File: `features/feature-name/types/index.ts`

```typescript
export * from './feature-name'
export * from './feature-name-api'
```

## Step 3: Create the API Service

File: `features/feature-name/services/feature-name.api.ts`

```typescript
import type { ApiResponse, CommonQueryParams } from '@/shared/types'
import type {
  FeatureItem,
  CreateFeatureItemRequest,
  UpdateFeatureItemRequest,
  DeleteFeatureItemsRequest,
  DeleteFeatureItemsResponse
} from '@/features/feature-name/types'
import { clientApi } from '@/shared/lib/http'

export const featureNameApi = {
  getItems(params: CommonQueryParams): Promise<ApiResponse<FeatureItem[]>> {
    return clientApi.get('data/feature-name', params)
  },

  getItemById(id: string): Promise<ApiResponse<FeatureItem>> {
    return clientApi.get(`data/feature-name/${id}`)
  },

  createItem(body: CreateFeatureItemRequest): Promise<ApiResponse<FeatureItem>> {
    return clientApi.post('data/feature-name', body)
  },

  updateItem({ id, ...body }: UpdateFeatureItemRequest): Promise<ApiResponse<FeatureItem>> {
    return clientApi.put(`data/feature-name/${id}`, body)
  },

  deleteItems(params: DeleteFeatureItemsRequest): Promise<ApiResponse<DeleteFeatureItemsResponse>> {
    return clientApi.delete('data/feature-name/bulk-delete', params)
  }
}
```

## Step 4: Create the Query Key Factory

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

## Step 5: Create the React Query Hooks

File: `features/feature-name/hooks/use-get-items.ts`

```typescript
import { useQuery, keepPreviousData } from '@tanstack/react-query'
import { featureNameApi } from '@/features/feature-name/services/feature-name.api'
import { featureNameKeys } from './feature-name.keys'
import type { CommonQueryParams } from '@/shared/types'

export function useGetFeatureItems(params: CommonQueryParams) {
  return useQuery({
    queryKey: featureNameKeys.list(params),
    queryFn: () => featureNameApi.getItems(params),
    placeholderData: keepPreviousData
  })
}
```

File: `features/feature-name/hooks/use-delete-items.ts`

```typescript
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

File: `features/feature-name/hooks/index.ts`

```typescript
export * from './feature-name.keys'
export * from './use-get-items'
export * from './use-delete-items'
```

## Step 6: Create the Route File

File: `app/routes/admin.feature-name._index.tsx`

```typescript
import type { LoaderFunctionArgs } from 'react-router'
import { requireAccount } from '@/api.server'
import { FeatureNamePage } from '@/features/feature-name/pages/FeatureNamePage'

export async function loader({ request }: LoaderFunctionArgs) {
  await requireAccount(request) // Staff pages also check account.role
  return {}
}

export default FeatureNamePage
```

The file name sets the address, so `app/routes.ts` does not change. Add the resource route behind `data/feature-name` the same way, for example `app/routes/data.feature-name.ts`.

## Step 7: Create the Page Component

File: `features/feature-name/pages/FeatureNamePage.tsx`

```typescript
import { useGetFeatureItems } from '@/features/feature-name/hooks'
import { useQueryState } from '@/shared/hooks'

export function FeatureNamePage() {
  const { page, pageSize } = useQueryState({ page: 1, pageSize: 20 })
  const { data, isLoading } = useGetFeatureItems({ page, limit: pageSize })

  return (
    <>
      <h1>Feature Name</h1>
      {/* content */}
    </>
  )
}
```

## Step 8: Add to the Navigation (if needed)

File: `app/shared/layouts/Sidebar.tsx`: add a link to the navigation.

---

## Component Usage in a Feature

Use React components. Look in `@/shared/components` first, then add a component to the feature's `components/` folder.

---

## References

- [.ai/rules/feature-structure.md](../../rules/feature-structure.md)
- [.ai/rules/api-layer.md](../../rules/api-layer.md)
- [.ai/rules/react-query.md](../../rules/react-query.md)
