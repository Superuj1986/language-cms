# Forms

## Stack

| Form | Pattern | Reference |
|---|---|---|
| Account | React Router `Form` and a route `action` | `app/routes/$mode.tsx` |
| Business data | React state and a mutation hook | `ReadingTestTitleForm` below |

## Account Form

```tsx
export async function action({ request }: Route.ActionArgs) {
  requireFormOrigin(request);
  const input = Object.fromEntries(await request.formData());
  const res = await api(request, "/auth/login", input);
  if (!res.ok) return { error: "Invalid email or password." };
  // Copy the session cookie to the response, then redirect. See routes/$mode.tsx.
}

export default function Login({ actionData }: Route.ComponentProps) {
  const busy = useNavigation().state !== "idle";
  return (
    <Form method="post">
      <Input
        id="email"
        name="email"
        type="email"
        label="Email"
        autoComplete="email"
        required
      />
      {actionData?.error && <p role="alert">{actionData.error}</p>}
      <Button disabled={busy}>{busy ? "Please wait…" : "Sign in"}</Button>
    </Form>
  );
}
```

`requireFormOrigin` comes first in every action. It rejects posts from other sites.

## Form with a Mutation

```tsx
// features/reading-tests/components/ReadingTestTitleForm.tsx
import { useState } from 'react'
import { Button, Input } from '@/shared/components'
import { validateResponseCode } from '@/shared/utils'
import { useUpdateReadingTest } from '@/features/reading-tests/hooks'
import type { ReadingTest } from '@/features/reading-tests/types'

export function ReadingTestTitleForm({ readingTest }: { readingTest: ReadingTest }) {
  const [title, setTitle] = useState(readingTest.title)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const { mutate: updateReadingTest, isPending } = useUpdateReadingTest()

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    setMessage('')
    setError('')
    updateReadingTest(
      { id: readingTest.id, title: title.trim() },
      {
        onSuccess: (response) => {
          if (validateResponseCode(response.statusCode)) setMessage('Draft saved')
          else setError(response.message)
        }
      }
    )
  }

  return (
    <form onSubmit={handleSubmit}>
      <Input
        id='title'
        label='Title'
        value={title}
        maxLength={120}
        required
        onChange={(event) => setTitle(event.currentTarget.value)}
      />
      {message && <p role='status'>{message}</p>}
      {error && <p role='alert'>{error}</p>}
      <Button disabled={isPending}>{isPending ? 'Saving…' : 'Save draft'}</Button>
    </form>
  )
}
```

## Field Rules

- Give every `Input` an `id` and a `label`. Use `aria-label` when there is no visible label.
- Set `type`, `autoComplete`, `required`, `minLength` and `maxLength` to match the API's DTO.
- Disable the submit button while the request is pending.
- Keep what the person typed after a failure.

Take the limits from the API's DTO:

```ts
// api/src/modules/tests/dto/draft.dto.ts
@IsString() @MaxLength(120) title: string;
```

A password field for a new password:

```tsx
<Input
  id="password"
  name="password"
  type="password"
  label="Password (12–128 characters)"
  minLength={12}
  maxLength={128}
  autoComplete="new-password"
  required
/>
```

## Edit Forms

Show the loading and error states first. Then start state from the loaded record, and remount when the record changes:

```tsx
export function ReadingTestEditor({ id }: { id: string }) {
  const { data } = useGetReadingTest(id)
  if (!data) return <p>Loading…</p>
  if (!validateResponseCode(data.statusCode) || !data.data) return <p role='alert'>{data.message}</p>
  return <ReadingTestTitleForm key={id} readingTest={data.data} />
}
```

`useState` reads its initial value once. A background refetch therefore does not overwrite unsaved text.

## Unsaved Work

If leaving would lose work, warn first. [use-answers.ts](../../app/reading/use-answers.ts) shows `useBlocker` with a `beforeunload` handler.

## Validation

The API validates every request. HTML attributes only give earlier feedback.

## Larger Editors

React Hook Form + Zod are for future assessment. Propose them when plain React state becomes hard to maintain, for example in the passage and question editors.

## Check

- [ ] Every field has a label
- [ ] Pending, error and success states are visible
- [ ] Input survives a failed request
- [ ] The form works with the keyboard alone
