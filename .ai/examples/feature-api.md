# Example: Feature API Service

Example: `app/features/reading-tests/services/reading-test.api.ts`.

## Code

```typescript
import type { CommonQueryParams, ApiResponse } from '@/shared/types'
import type {
  DeleteReadingTestsRequest,
  DeleteReadingTestsResponse,
  DuplicateReadingTestsRequest,
  DuplicateReadingTestsResponse,
  ReadingTestListItem,
  PublishReadingTestRequest,
  PublishReadingTestResponse,
  UpdateReadingTestsStatusRequest,
  UpdateReadingTestsStatusResponse
} from '@/features/reading-tests/types'
import { clientApi } from '@/shared/lib/http'

export const readingTestApi = {
  getReadingTests(params: CommonQueryParams): Promise<ApiResponse<ReadingTestListItem[]>> {
    return clientApi.get('data/reading/tests', params)
  },

  deleteReadingTests(params: DeleteReadingTestsRequest): Promise<ApiResponse<DeleteReadingTestsResponse>> {
    return clientApi.delete('data/reading/tests/bulk-delete', params)
  },

  duplicateReadingTests(params: DuplicateReadingTestsRequest): Promise<ApiResponse<DuplicateReadingTestsResponse>> {
    return clientApi.post('data/reading/tests/bulk-duplicate', params)
  },

  updateReadingTestsStatus(params: UpdateReadingTestsStatusRequest): Promise<ApiResponse<UpdateReadingTestsStatusResponse>> {
    return clientApi.put('data/reading/tests/bulk-status', params)
  },

  publishReadingTest({ readingTestId, ...body }: PublishReadingTestRequest): Promise<ApiResponse<PublishReadingTestResponse>> {
    return clientApi.post(`data/reading/tests/${readingTestId}/publish`, body)
  }
}
```

## Notes

1. **Object pattern**: `readingTestApi` is a plain object, not a class
2. **Destructure params** when the URL needs a path parameter: `{ readingTestId, ...body }`
3. **Explicit return types**: every method types its return value
4. **`clientApi` from shared**: do not create a separate axios instance
5. **No try-catch**: `handleAxiosError` in http.ts already handles errors

## ApiResponse Type

```typescript
interface ApiResponse<T, M = Meta> {
  success: boolean
  statusCode: ResponseCodeEnum
  data?: T
  meta?: M           // present when the response is a list (pagination)
  errors?: ErrorDetail[]
  message: string
}
```
