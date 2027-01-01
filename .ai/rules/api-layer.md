# API Layer

## Architecture

```
shared/lib/http.ts
  └── createInstance(baseURL)     → AxiosInstance
  └── createApi(instance)         → API object
      └── clientApi               → same-origin requests with the session cookie
```

## HTTP Client

```typescript
// app/shared/lib/http.ts
export const clientApi = createApi(httpClient)
```

**Request interceptor** automatically:
- Adds `X-Request-ID` (UUID v7)

The browser sends the session cookie with each same-origin request, so no token is added.

**Response interceptor**:
- 2xx → returns `response.data` directly
- Error → `handleAxiosError` → returns an `ApiResponse` with `success: false`

## API Response Type

```typescript
// app/shared/types/api-response.ts
interface ApiResponse<T, M = Meta> {
  success: boolean
  statusCode: ResponseCodeEnum
  code?: number
  data?: T
  meta?: M // only in paged lists, beside data
  errors?: ErrorDetail[]
  message: string
}
```

Every API call returns `Promise<ApiResponse<T>>` and **does not throw an exception** for an API error.

## Feature API Pattern

Create the file `feature-name.api.ts` in `features/feature-name/services/`:

```typescript
// features/feature-name/services/feature-name.api.ts
import type { CommonQueryParams, ApiResponse } from '@/shared/types'
import type { FeatureItem, DeleteRequest, DeleteResponse } from '@/features/feature-name/types'
import { clientApi } from '@/shared/lib/http'

export const featureNameApi = {
  getItems(params: CommonQueryParams): Promise<ApiResponse<FeatureItem[]>> {
    return clientApi.get('data/feature-name', params)
  },

  getItemById(id: string): Promise<ApiResponse<FeatureItem>> {
    return clientApi.get(`data/feature-name/${id}`)
  },

  createItem(body: CreateRequest): Promise<ApiResponse<FeatureItem>> {
    return clientApi.post('data/feature-name', body)
  },

  updateItem({ id, ...body }: UpdateRequest): Promise<ApiResponse<FeatureItem>> {
    return clientApi.put(`data/feature-name/${id}`, body)
  },

  deleteItems(params: DeleteRequest): Promise<ApiResponse<DeleteResponse>> {
    return clientApi.delete('data/feature-name/bulk-delete', params)
  }
}
```

## createApi Methods

| Method | HTTP | Signature |
|--------|------|-----------|
| `get<T, Params>` | GET | `(endpoint, params?, options?)` |
| `post<T, Body>` | POST | `(endpoint, body, options?)` |
| `put<T, Params>` | PUT | `(endpoint, params, options?)` |
| `patch<T, Params>` | PATCH | `(endpoint, params, options?)` |
| `delete<T, Params>` | DELETE | `(endpoint, params?)` |
| `postMultiplePart<T>` | POST multipart | `(endpoint, formData)` |
| `putMultiplePart<T>` | PUT multipart | `(endpoint, formData)` |

## Error Handling

API services do **not** need try-catch. `handleAxiosError` already handles errors:

```typescript
// CORRECT: an API error resolves, it does not reject
const response = await featureNameApi.getItems(params)
if (!validateResponseCode(response.statusCode)) {
  // handle error
}

// In React Query: check the status code in queryFn or use select
```

## Checking the Response

`clientApi` resolves even when the API returns an error, so `onSuccess` also runs for a failed request. Always call `validateResponseCode(response.statusCode)` before handling the data:

```typescript
// app/shared/utils/validate-response-code.ts
validateResponseCode(code: ResponseCodeEnum): boolean
// true when the code is 200 or 201
```

```typescript
onSuccess: (response) => {
  if (validateResponseCode(response.statusCode)) {
    queryClient.invalidateQueries({ queryKey: featureNameKeys.lists() })
  }
}
```

## Who Shows the Error

| Case | Handling |
|------|----------|
| Mutation error | The component shows `response.message` next to the action |
| Query error | The component shows an inline error state |
| Form validation | The form shows each item of `response.errors` (`{ field, message }`) under its field |
| Unexpected error while rendering | `ErrorBoundary` in `app/root.tsx` |

## Shared API

APIs shared by several features go in `app/shared/api/`:

```typescript
// app/shared/api/account.api.ts
export const accountApi = {
  getAccount(): Promise<ApiResponse<Account>> {
    return clientApi.get('data/account')
  }
}
```
