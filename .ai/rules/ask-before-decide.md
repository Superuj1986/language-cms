# Ask Before Deciding

When anything is uncertain (intent, approach, scope or behavior), ask first. Do NOT decide on your own.

---

## Core Principle

> "If you are not 100% sure, ask. Write code only when it is clear."

**Why:** one wrong assumption can lead to:

- The wrong feature, which must be redone
- A scope nobody asked for
- Broken existing behavior
- Time lost on review and fixes

---

## When to Ask

- The request can be read in two or more ways.
- It is unclear which feature or file the code belongs in.
- It is unclear whether the change applies to one place or to every similar place.
- The behavior in an edge case is not defined.
- There are several reasonable approaches with different results.
- It is unclear whether something is saved permanently or only for this visit.
- The API endpoint does not exist, or you cannot tell whether it does.
- The task seems to need a new dependency.

Do not ask about something the code or a recorded decision already answers. Read first.

---

## Question Format

Always offer **choices in order of preference**, never an open question.

### Template

```
[One sentence on what is unclear]

Options:
A. [Option 1] ← Recommended
B. [Option 2]
C. [Option 3]
D. Something else: [the person describes it]

Which one?
```

### Format Rules

| Rule | Detail |
|---------|---------|
| **Recommend one** | Mark the option you think is best with `← Recommended` and give the reason |
| **Include "Something else"** | The last option lets the person describe their own, so they are not limited to your list |
| **Explain briefly** | Give each option one line on what it means, so the trade-off is clear |
| **At most 4–5 options** | More is overwhelming. Group them |
| **Group questions** | If 2–3 points are unclear, ask them all in one message |

---

## Examples

### Example 1: Unclear Scope

```
Should the new pagination apply to one page or to all lists?

Options:
A. The user directory only ← Recommended
   Example: changes one feature, other lists stay as they are
   Code:
     // Before
     useGetUsers({ search })
     // After
     useGetUsers({ search, page, limit: pageSize })

B. Every list in the CMS
   Example: also the exercise catalog and My progress
   Code: changes three pages, and two API endpoints need paging first

C. Something else: [describe the scope]

Which one?
```

### Example 2: Unclear Behavior

```
What should happen when an editor leaves with unsaved changes?

Options:
A. Warn before leaving, as the practice page does ← Recommended
   Example: an editor clicks "Practice" by accident and can stay on the page
   Code:
     useBlocker(() => hasChanges && !window.confirm('Leave and discard your changes?'))

B. Save the draft automatically
   Example: every pause in typing saves, and raises the draft version
   Code:
     useEffect(() => {
       const timer = setTimeout(() => saveDraft(draft), 1000)
       return () => clearTimeout(timer)
     }, [draft])

C. Something else: [describe the behavior]

Which one?
```

### Example 3: Missing API

```
The API has no endpoint for deleting an exercise.

Options:
A. Agree on the contract, then build the API and CMS together ← Recommended
   Example: a new endpoint in the API, a service method and a hook in the CMS
   Code:
     // services/reading-test.api.ts
     deleteReadingTest(id: string): Promise<ApiResponse<null>> {
       return clientApi.delete(`data/reading-tests/${id}`)
     }
     // hooks/use-delete-reading-test.ts
     useMutation({ mutationFn: readingTestApi.deleteReadingTest })

B. Build the CMS with temporary data, and add the API later
   Example: the button works on sample data until the endpoint exists
   Code:
     // TODO: replace with the real API
     const readingTests = SAMPLE_READING_TESTS

C. Leave deletion out of this change

D. Something else: [describe it]

Which one?
```

---

## Do NOT

- Choose an approach and report "I chose X because Y" without asking
- Ask open questions such as "What do you want to do?" without concrete options
- Give too many options (6+), or none marked as recommended
- Forget the "Something else" option
- Ask what the existing code or a recorded decision already answers (read first, ask later)
- Install a library because a guide mentions it
