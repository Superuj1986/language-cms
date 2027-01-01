import { useState, useEffect } from "react";

import { Button } from "@/components/Button";

import { duration, kinds, type Run } from "./data";
import { useAnswers } from "./use-answers";
function Clock({ run }: { run: Run }) {
  const [start] = useState(
    () => Date.now() - Date.parse(run.serverTime) + Date.parse(run.startedAt),
  );
  const [seconds, set] = useState(() =>
    Math.max(0, (Date.now() - start) / 1000),
  );
  useEffect(() => {
    const id = setInterval(
      () => set(Math.max(0, (Date.now() - start) / 1000)),
      1000,
    );
    return () => clearInterval(id);
  }, [start]);
  return (
    <span className="tabular-nums">
      Elapsed since start · {duration(seconds)}
    </span>
  );
}
export function Player({ run }: { run: Run }) {
  const { choices, choose, pending, flush, error, conflict, submit } =
    useAnswers(run);
  const [confirm, setConfirm] = useState(false);
  const answered = Object.values(choices).filter((x) => x !== null).length;
  const total = Object.keys(choices).length;
  const [part, setPart] = useState(0);
  const current = run.passages[part];
  const offset = run.passages
    .slice(0, part)
    .reduce((n, p) => n + p.questions.length, 0);
  return (
    <section className="study">
      <div className="row">
        <h1>{run.title}</h1>
        <Clock run={run} />
      </div>
      <div className="row statusline">
        <span>
          {answered} of {total} answered
        </span>
        <span role="status">
          {error
            ? "Unsaved changes"
            : pending
              ? "Saving…"
              : answered
                ? "Saved"
                : "Answers save automatically"}
        </span>
      </div>
      {(error || submit.error) && (
        <p role="alert">
          {(error || submit.error)?.message}{" "}
          {conflict ? (
            <button
              className="underline"
              onClick={() => window.location.reload()}
            >
              Reload saved answers
            </button>
          ) : (
            error && (
              <button className="underline" onClick={flush}>
                Retry save
              </button>
            )
          )}
        </p>
      )}
      {run.passages.length > 1 && (
        <div className="actions">
          {run.passages.map((_, i) => (
            <button
              key={i}
              aria-pressed={part === i}
              onClick={() => setPart(i)}
            >
              Passage {i + 1}
            </button>
          ))}
        </div>
      )}
      <div className="split" key={part}>
        <article className="prose" tabIndex={0} aria-label="Reading passage">
          {current.text}
        </article>
        <div className="items" tabIndex={0} aria-label="Questions">
          {current.questions.map((q, i) => (
            <fieldset
              key={q.id}
              disabled={conflict || submit.isPending || submit.isSuccess}
            >
              <legend>
                <span className="eyebrow block">{kinds[q.kind]}</span>
                {offset + i + 1}. {q.prompt}
              </legend>
              {q.choices.map((option, j) => (
                <label key={j}>
                  <input
                    type="radio"
                    name={q.id}
                    checked={choices[q.id] === j}
                    onChange={() => {
                      setConfirm(false);
                      choose(q.id, j);
                    }}
                  />
                  {option}
                </label>
              ))}
            </fieldset>
          ))}
          <div className="entry">
            {confirm && (
              <p>
                {total - answered} unanswered. Once submitted, answers are
                final.
              </p>
            )}
            <div className="actions">
              <Button
                disabled={
                  pending || submit.isPending || submit.isSuccess || conflict
                }
                onClick={() => (confirm ? submit.mutate() : setConfirm(true))}
              >
                {submit.isPending
                  ? "Scoring…"
                  : confirm
                    ? "Confirm submission"
                    : "Submit answers"}
              </Button>
              {confirm && !submit.isPending && (
                <button onClick={() => setConfirm(false)}>Keep working</button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
