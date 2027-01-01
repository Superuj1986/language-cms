import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useMutation } from "@tanstack/react-query";

import { Button } from "@/components/Button";

import { type Draft, type RecordDraft, kinds, send } from "./data";
type Item = Draft["questions"][number];
function blank(kind: Item["kind"]): Item {
  return {
    kind,
    prompt: "",
    choices: kind === "choice" ? ["", "", ""] : ["True", "False", "Not Given"],
    correct: -1,
    evidence: "",
    explanation: "",
  };
}
const empty: Draft = {
  title: "",
  lesson: "",
  passage: "",
  questions: [blank("choice")],
};
function Preview({ draft }: { draft: Draft }) {
  return (
    <>
      <h1>{draft.title}</h1>
      <p className="prose">{draft.lesson}</p>
      <div className="split">
        <article className="prose">{draft.passage}</article>
        <div className="items">
          {draft.questions.map((q, i) => (
            <fieldset key={i}>
              <legend>
                {i + 1}. {q.prompt}
              </legend>
              {q.choices.map((c, j) => (
                <label key={j}>
                  <input type="radio" name={"preview" + i} />
                  {c}
                </label>
              ))}
            </fieldset>
          ))}
        </div>
      </div>
    </>
  );
}
export function Editor({ initial }: { initial?: RecordDraft }) {
  const [draft, set] = useState(initial?.draft ?? empty);
  const [record, save] = useState(initial);
  const [preview, toggle] = useState(false);
  const location = useLocation();
  const [notice, inform] = useState<string>(location.state?.saved ?? "");
  const navigate = useNavigate();
  const mutation = useMutation({
    mutationFn: async (publish: boolean) => {
      let current = record;
      if (!current || draft !== current.draft) {
        const result = await send<RecordDraft>(
          "tests/drafts" + (current ? "/" + current.id : ""),
          current ? { version: current.version, draft } : draft,
        );
        current = { ...result, draft };
        save(current);
      }
      if (publish)
        await send("tests/drafts/" + current.id + "/publish", {
          version: current.version,
        });
      return current;
    },
    onSuccess: (row, publish) => {
      inform(
        publish
          ? "Published. Learners can now start this revision."
          : "Draft saved.",
      );
      if (!initial)
        navigate("?draft=" + row.id, {
          replace: true,
          state: { saved: publish ? "Published" : "Draft saved" },
        });
    },
  });
  function update(change: Partial<Draft>) {
    set({ ...draft, ...change });
    inform("");
    mutation.reset();
  }
  function item(i: number, change: Partial<Item>) {
    update({
      questions: draft.questions.map((q, n) =>
        i === n ? { ...q, ...change } : q,
      ),
    });
  }
  return (
    <div className="editor">
      <div className="row mb-6">
        <Link className="text-link" to="/admin/reading">
          ← Exercises
        </Link>
        <button className="outline-link" onClick={() => toggle(!preview)}>
          {preview ? "Return to editor" : "Preview"}
        </button>
      </div>
      {initial && notice && <p role="status">{notice}</p>}
      <fieldset disabled={mutation.isPending}>
        {preview ? (
          <Preview draft={draft} />
        ) : (
          <>
            <h1>{initial ? "Edit exercise" : "New exercise"}</h1>
            <label>
              Title
              <input
                maxLength={120}
                value={draft.title}
                onChange={(e) => update({ title: e.target.value })}
              />
            </label>
            <label>
              Lesson
              <textarea
                rows={4}
                maxLength={5000}
                value={draft.lesson}
                onChange={(e) => update({ lesson: e.target.value })}
              />
            </label>
            <label>
              Passage
              <textarea
                rows={10}
                maxLength={12000}
                value={draft.passage}
                onChange={(e) => update({ passage: e.target.value })}
              />
            </label>
            {draft.questions.map((q, i) => (
              <section className="entry" key={i}>
                <div className="row">
                  <h2>
                    Question {i + 1} · {kinds[q.kind]}
                  </h2>
                  <button
                    type="button"
                    className="text-error"
                    onClick={() =>
                      update({
                        questions: draft.questions.filter((_, n) => i !== n),
                      })
                    }
                  >
                    Remove question
                  </button>
                </div>
                <label>
                  Prompt
                  <input
                    maxLength={600}
                    value={q.prompt}
                    onChange={(e) => item(i, { prompt: e.target.value })}
                  />
                </label>
                {q.kind === "choice" &&
                  q.choices.map((c, j) => (
                    <label key={j}>
                      Option {j + 1}
                      <input
                        value={c}
                        maxLength={300}
                        onChange={(e) =>
                          item(i, {
                            choices: q.choices.map((v, n) =>
                              j === n ? e.target.value : v,
                            ),
                          })
                        }
                      />
                    </label>
                  ))}
                {q.kind === "choice" && (
                  <div className="actions">
                    {q.choices.length < 6 && (
                      <button
                        onClick={() => item(i, { choices: [...q.choices, ""] })}
                      >
                        Add option
                      </button>
                    )}
                    {q.choices.length > 2 && (
                      <button
                        onClick={() =>
                          item(i, {
                            choices: q.choices.slice(0, -1),
                            correct:
                              q.correct === q.choices.length - 1
                                ? -1
                                : q.correct,
                          })
                        }
                      >
                        Remove last option
                      </button>
                    )}
                  </div>
                )}
                <label>
                  Correct answer
                  <select
                    value={q.correct}
                    onChange={(e) =>
                      item(i, { correct: Number(e.target.value) })
                    }
                  >
                    <option value={-1}>Choose an answer</option>
                    {q.choices.map((c, j) => (
                      <option key={j} value={j}>
                        {c || "Option " + (j + 1)}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Evidence · exact quote from the passage
                  <textarea
                    rows={2}
                    maxLength={1500}
                    value={q.evidence}
                    onChange={(e) => item(i, { evidence: e.target.value })}
                  />
                </label>
                <label>
                  Explanation
                  <textarea
                    rows={3}
                    maxLength={1500}
                    value={q.explanation}
                    onChange={(e) => item(i, { explanation: e.target.value })}
                  />
                </label>
              </section>
            ))}
            {draft.questions.length < 40 && (
              <div className="actions">
                <Button
                  variant="secondary"
                  onClick={() =>
                    update({ questions: [...draft.questions, blank("choice")] })
                  }
                >
                  Add single choice
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    update({ questions: [...draft.questions, blank("tfng")] })
                  }
                >
                  Add True / False / Not Given
                </Button>
              </div>
            )}
          </>
        )}
        <div className="entry actions">
          <Button variant="secondary" onClick={() => mutation.mutate(false)}>
            Save draft
          </Button>
          <Button onClick={() => mutation.mutate(true)}>Publish</Button>
        </div>
      </fieldset>
      {mutation.error && <p role="alert">{mutation.error.message}</p>}
      <p role="status">{mutation.isPending ? "Saving…" : notice}</p>
    </div>
  );
}
