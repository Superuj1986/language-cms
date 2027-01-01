# URL State — useQueryState

## Principle

Whenever a page component manages **pagination, filter, search, sort or tab**:

```
USE useQueryState     <- synced with the URL, bookmarkable, shareable
DO NOT USE useState   <- state is lost when the user refreshes or shares the URL
```

## Import

```typescript
import { useQueryState } from '@/shared/hooks'
```

## Basic Usage

```typescript
const {
  page,
  pageSize,
  keyword,
  orderBy,
  order,
  tab,
  setPage,
  setPageSize,
  setKeyword,
  setOrderBy,
  setOrder,
  setTab,
  setMultiple
} = useQueryState({
  page: 1,
  pageSize: 20,
  keyword: '',
  orderBy: 'createdAt',
  order: 'desc' as const,
  tab: 'all'
})
```

## All Setters

| Method | Use for |
|--------|----------|
| `setPage(n)` | Change page |
| `setPageSize(n)` | Change the number of items per page |
| `setKeyword(str)` | Search, resets the page to 1 automatically |
| `setTab(str)` | Change tab |
| `setOrder('asc' \| 'desc')` | Change sort direction |
| `setOrderBy(str)` | Change sort column |
| `setFilters(obj)` | Update the filter object, resets the page to 1 automatically |
| `setQuickFilters(obj)` | Update the quick filter |
| `setMultiple(partial)` | Update several fields at once (use for an atomic update) |

## When to Use setMultiple

Use `setMultiple` when several values change together, to avoid duplicate renders:

```typescript
// CORRECT: 1 URL update
setMultiple({ tab: 'active', page: 1, keyword: '' })

// WRONG: 3 URL updates in a row
setTab('active')
setPage(1)
setKeyword('')
```

## With Generic Filters

When a page has its own filters, pass the type to the generic:

```typescript
interface ReadingTestFilters {
  status?: string
  type?: string
}

const { filters, setFilters } = useQueryState<ReadingTestFilters>({
  page: 1,
  pageSize: 20,
  filters: {},
  keyword: '',
  orderBy: 'name',
  order: 'asc' as const,
  tab: 'all'
})

// filters are serialized into the URL as JSON
// filters are restored from the URL when the user returns to the page
```

## Passing to a React Query Hook

`useQueryState` returns an object that can be passed directly to a query hook:

```typescript
const queryState = useQueryState({ page: 1, pageSize: 20, keyword: '' })
const { data, isLoading } = useGetFeatureItems(queryState)
```

`CommonQueryParams` accepts `page`, `limit` (= pageSize), `keyword`, `filter`, `sort` — matching the fields of `useQueryState`.

## Full Example in a Page Component

```typescript
// features/feature-name/pages/FeatureNamePage.tsx
import { useQueryState } from '@/shared/hooks'
import { useGetFeatureItems, useDeleteFeatureItems } from '@/features/feature-name/hooks'

export function FeatureNamePage() {
  const {
    page,
    pageSize,
    keyword,
    tab,
    setPage,
    setKeyword,
    setTab,
    setMultiple
  } = useQueryState({
    page: 1,
    pageSize: 20,
    keyword: '',
    tab: 'all'
  })

  const { data, isLoading } = useGetFeatureItems({ page, limit: pageSize, keyword })
  const { mutate: deleteItems } = useDeleteFeatureItems()

  return (
    <>
      <h1>Feature Name</h1>

      {/* Search */}
      <Input value={keyword} onChange={(e) => setKeyword(e.currentTarget.value)} placeholder='Search...' />

      {/* Tabs */}
      <Tabs tabs={TABS} selected={tab} onSelect={(id) => setMultiple({ tab: id, page: 1 })} />

      {/* Table */}
      <FeatureTable data={data?.data ?? []} loading={isLoading} onDelete={deleteItems} />

      {/* Pagination */}
      <Pagination
        hasPrevious={page > 1}
        hasNext={(data?.meta?.totalPages ?? 0) > page}
        onPrevious={() => setPage(page - 1)}
        onNext={() => setPage(page + 1)}
      />
    </>
  )
}
```

## Matching URL Params

| State field | URL param |
|-------------|-----------|
| `page` | `?page=2` |
| `pageSize` | `?limit=20` |
| `keyword` | `?keyword=abc` |
| `tab` | `?tab=active` |
| `orderBy` | `?orderBy=name` |
| `order` | `?order=asc` |
| `filters` | `?filters=%7B%22status%22%3A%22active%22%7D` (JSON encoded) |

## Notes

- `setKeyword` and `setFilters` reset `page` to `1` automatically, so there is no need to call `setPage(1)`
- Default values passed to the hook are the fallback when the URL does not have the param yet
- Cast `order` with `as const` so TypeScript infers the literal type (`'asc' | 'desc'`)
