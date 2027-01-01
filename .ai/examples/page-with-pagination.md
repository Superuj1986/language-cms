# Example: Page with Pagination: useQueryState + React Query

The list page pattern with pagination and search synced with the URL, using the Users directory (`/admin/users`).

The Users directory is the only paginated page in SLogan today: the API returns 20 users per page. Lessons, drafts and My progress load their full list. Add pagination there only when the API pages those lists.

This example reads the rows from `data` and the page information from `meta` beside it. `GET /user` still returns `{ items, total, page, pageSize }` inside `data`, so the API and this page change together.

---

## URL State (useQueryState)

```tsx
// features/users/hooks/use-user-filters.ts
import { useQueryState } from '@/shared/hooks'

export function useUserFilters() {
  const { page, keyword, setPage, setMultiple } = useQueryState({ page: 1, keyword: '' })

  function handleSearch(value: string) {
    // setMultiple resets the page when the search changes (atomic update)
    setMultiple({ keyword: value, page: 1 })
  }

  return { page, keyword, setPage, handleSearch }
}
```

---

## Query Key Factory + React Query hook

```typescript
// features/users/hooks/users.keys.ts
import type { GetUsersRequest } from '@/features/users/types'

export const userKeys = {
  all: ['users'] as const,
  lists: () => [...userKeys.all, 'list'] as const,
  list: (params: GetUsersRequest) => [...userKeys.lists(), params] as const
}
```

```typescript
// features/users/hooks/use-get-users.ts
import { useQuery, keepPreviousData } from '@tanstack/react-query'
import { userApi } from '@/features/users/services/user.api'
import { userKeys } from './users.keys'
import type { GetUsersRequest } from '@/features/users/types'

export function useGetUsers(params: GetUsersRequest) {
  return useQuery({
    queryKey: userKeys.list(params),
    queryFn: () => userApi.getUsers(params),
    placeholderData: keepPreviousData
  })
}
```

---

## Page Component

```tsx
// features/users/pages/UsersPage.tsx
import { Button } from '@/shared/components'
import { useGetUsers, useUserFilters } from '@/features/users/hooks'

export function UsersPage() {
  const { page, keyword, setPage, handleSearch } = useUserFilters()
  const { data, isLoading } = useGetUsers({ q: keyword, page })

  // Rows are in data, page information is in meta beside it
  const users = data?.data ?? []
  const totalPages = data?.meta?.totalPages ?? 1

  return (
    <>
      <h1>Users</h1>
      <input
        aria-label='Name or email'
        value={keyword}
        onChange={(event) => handleSearch(event.currentTarget.value)}
      />

      {isLoading && <p>Loading…</p>}
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id}>
              <td>{user.username}</td>
              <td>{user.email}</td>
              <td>{user.role}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <Button disabled={page === 1} onClick={() => setPage(page - 1)}>
        Previous
      </Button>
      <Button disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
        Next
      </Button>
    </>
  )
}
```

---

## Notes

- `useQueryState` manages all URL state. DO NOT use `useState` for pagination/filter/search
- `setMultiple` updates several params at once (atomic), which avoids race conditions
- `keepPreviousData` (through `placeholderData`) keeps the old data while the page changes, which avoids a layout jump
- Reset `page: 1` when `keyword` changes

See also: [.ai/rules/url-state.md](../rules/url-state.md) | [.ai/rules/react-query.md](../rules/react-query.md)
