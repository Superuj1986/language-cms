# State Management

## Responsibilities

| State type | Tool | Example |
|------------|------|-------|
| Server state (API data) | React Query | Reading tests list, account |
| Complex local UI state | `useReducer` (per-feature) | Reading test editor draft/original |
| Simple UI state | useState | Modal open/close, selected rows |
| URL state | useQueryState | Filters, pagination, search |
| Form state | React state | Form values |

## Complex Local State

Only create a reducer when a feature needs **complex local state** (for example an editor with original/draft/discard). Zustand is for future assessment.

### Structure

```typescript
// features/feature-name/state/feature-name-store.ts
import type { FeatureItem } from '../types'

export interface FeatureNameState {
  original: FeatureItem | null
  draft: FeatureItem | null
}

export type FeatureNameAction =
  | { type: 'hydrate'; data: FeatureItem }
  | { type: 'edit'; patch: Partial<FeatureItem> }
  | { type: 'discard' }
  | { type: 'reset' }

export const initialState: FeatureNameState = { original: null, draft: null }

export function featureNameReducer(state: FeatureNameState, action: FeatureNameAction): FeatureNameState {
  switch (action.type) {
    case 'hydrate':
      return { original: action.data, draft: structuredClone(action.data) }
    case 'edit':
      return { ...state, draft: state.draft && { ...state.draft, ...action.patch } }
    case 'discard':
      return { ...state, draft: structuredClone(state.original) }
    case 'reset':
      return initialState
  }
}
```

### Original vs Draft Pattern

The standard pattern for editor pages:

```
original  → data from the server (does not change until save)
draft     → copy to edit (the user changes it)
discard   → resets draft to original
hydrate   → loads the data the first time
reset     → clears everything (on unmount)
```

## URL State Pattern

Use `useQueryState` for filters, pagination and search (synced with the URL):

```typescript
// app/shared/hooks/use-query-state.ts
const { page, pageSize, keyword, setPage, setKeyword } = useQueryState({
  page: 1,
  pageSize: 20,
  keyword: ''
})
```

Users can bookmark or share the URL with its current state.

## No Global Store

The project has no global store.
- Each feature manages its own state
- Use React Query for shared server state
- Use React Context only for providers (AppProviders)

## When NOT to Use a Reducer

- State used in only 1 component → `useState`
- Modal open/close → `useState`
- Data from the API → React Query
- Filters/pagination → `useQueryState`
