import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";

import { kinds, duration, type Review, type Question, type Key } from "./data";
import { Start } from "./Start";
type Answer = Question & Key;
const right = (q: Answer) => q.correct === q.choice;
const count = (items: Answer[]) =>
  items.filter(right).length + " / " + items.length;
const status = (q: Answer) =>
  q.choice === null ? "Unanswered" : right(q) ? "✓ Correct" : "✕ Incorrect";
const tone = (q: Answer) =>
  q.choice === null ? "text-muted" : right(q) ? "text-success" : "text-error";
function questions(run: Review) {
  return run.passages.flatMap((p, i) =>
    p.questions.map((q) => ({ ...q, part: i + 1 })),
  );
}
export function Results({ run }: { run: Review }) {
  const all = questions(run);
  const blank = all.filter((q) => q.choice === null).length;
  const score = run.score!;
  const seconds = Math.max(
    0,
    (Date.parse(run.submittedAt!) - Date.parse(run.startedAt)) / 1000,
  );
  const review = "/results/" + run.id + "/explanation";
  const href = (i: number) => review + "/" + (i + 1);
  const types = Array.from(new Set(all.map((q) => q.kind))).map((kind) => ({
    kind,
    items: all.filter((q) => q.kind === kind),
  }));
  const missed = types
    .map((t) => ({ ...t, misses: t.items.filter((q) => !right(q)).length }))
    .sort((a, b) => b.misses - a.misses)[0];
  const first = all.findIndex((q) => q.kind === missed.kind && !right(q));
  return (
    <section className="study">
      <p className="eyebrow">{run.title} · Reading results</p>
      <h1>
        {score} / {all.length} correct
      </h1>
      <p className="mb-6">
        {Math.round((score / all.length) * 100)}% accuracy ·{" "}
        {all.length - score - blank} incorrect · {blank} unanswered ·{" "}
        {duration(seconds)} elapsed including breaks
      </p>
      <div className="entry summary">
        <div>
          <h2>By passage</h2>
          {run.passages.map((p, i) => (
            <p key={i}>
              Passage {i + 1} · {count(p.questions)}
            </p>
          ))}
        </div>
        <div>
          <h2>By question type</h2>
          {types.map((t) => (
            <p key={t.kind}>
              {kinds[t.kind]} · {count(t.items)}
            </p>
          ))}
        </div>
      </div>
      {first < 0 ? (
        <p>Every answer was correct. Review the evidence below.</p>
      ) : (
        <p>
          Start with{" "}
          <Link className="underline" to={href(first)}>
            question {first + 1}
          </Link>
          . You missed {missed.misses} of {missed.items.length} marks in{" "}
          {kinds[missed.kind]}.
        </p>
      )}
      <Link className="outline-link mt-5 w-fit" to={review}>
        View all explanations
      </Link>
      {run.passages.map((p, i) => (
        <article className="entry" key={i}>
          <h2>Passage {i + 1}</h2>
          {all.map((q, j) =>
            q.part !== i + 1 ? null : (
              <div className="answer" key={q.id}>
                <p>
                  {j + 1}. {q.prompt}
                </p>
                <span className={tone(q)}>{status(q)}</span>
                <p>
                  Your answer · {q.choice === null ? "—" : q.choices[q.choice]}
                  {!right(q) && (
                    <>
                      <br />
                      Correct answer · {q.choices[q.correct]}
                    </>
                  )}
                </p>
                <Link className="underline" to={href(j)}>
                  Explain question {j + 1}
                </Link>
              </div>
            ),
          )}
        </article>
      ))}
      <div className="actions">
        <Start id={run.testId} label="Try again" />
        <Link to="/progress">My progress</Link>
      </div>
    </section>
  );
}

function Evidence({ text, quote }: { text: string; quote: string }) {
  const mark = useRef<HTMLElement>(null);
  const start = text.indexOf(quote);
  useEffect(() => {
    const node = mark.current,
      pane = node?.parentElement;
    if (node && pane)
      pane.scrollTop +=
        node.getBoundingClientRect().top -
        pane.getBoundingClientRect().top -
        pane.clientHeight / 3;
  }, [text, quote]);
  return (
    <article
      className="prose evidence"
      aria-label="Reading passage"
      tabIndex={0}
    >
      {text.slice(0, start)}
      <mark ref={mark}>{quote}</mark>
      {text.slice(start + quote.length)}
    </article>
  );
}

function PassageReview({
  passage,
  offset,
  target,
}: {
  passage: Review["passages"][number];
  offset: number;
  target: number;
}) {
  const { questions, text } = passage;
  const [active, select] = useState(
    questions[target - offset - 1] ?? questions[0],
  );
  const selected = useRef<HTMLElement>(null);
  useEffect(() => {
    selected.current?.scrollIntoView({ block: "start" });
  }, [target]);
  return (
    <div className="split explanations">
      <Evidence text={text} quote={active.evidence} />
      <div>
        {questions.map((q, i) => {
          const number = offset + i + 1;
          return (
            <article
              key={q.id}
              className="detail"
              ref={number === target ? selected : undefined}
              aria-labelledby={"question-" + number}
            >
              <div className="row mb-3 text-sm">
                <span>Question {number}</span>
                <span className={tone(q)}>{status(q)}</span>
              </div>
              <h3 id={"question-" + number}>{q.prompt}</h3>
              <p className="mt-4">
                Your answer ·{" "}
                {q.choice === null ? "Unanswered" : q.choices[q.choice]}
              </p>
              <p>Correct answer · {q.choices[q.correct]}</p>
              <p className="prose mt-4">{q.explanation}</p>
              <blockquote className="mt-4 border-l-2 border-rule pl-3 text-muted">
                “{q.evidence}”
              </blockquote>
              <button
                className="text-link min-h-11"
                aria-pressed={active === q}
                onClick={() => select(q)}
              >
                {active === q ? "Highlighted in passage" : "Show in passage"}
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}
export function Explanation({ run, target }: { run: Review; target: number }) {
  const base = "/results/" + run.id;
  return (
    <section className="study">
      <Link className="text-link" to={base}>
        ← All results
      </Link>
      <h1>Detailed explanations</h1>
      <p className="text-muted">
        {run.title} · {questions(run).length} questions
      </p>
      {run.passages.map((passage, i) => (
        <section key={i} className="mt-8">
          <h2>Passage {i + 1}</h2>
          <PassageReview
            passage={passage}
            target={target}
            offset={run.passages
              .slice(0, i)
              .reduce((n, p) => n + p.questions.length, 0)}
          />
        </section>
      ))}
      <Link className="outline-link mt-6 w-fit" to={base}>
        Back to results
      </Link>
    </section>
  );
}
