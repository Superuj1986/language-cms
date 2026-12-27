import { useState } from "react";
import { Link } from "react-router";
import { SITE_NAME } from "../config/site";
import { LearnerLayout } from "../layouts/LearnerLayout";

export function meta() {
  return [{ title: `${SITE_NAME} | IELTS Reading` }];
}
const notes = [
  [
    "Look for the idea, not the exact words.",
    "If a question says “costs fell,” scan the passage for phrases like “prices dropped” or “became cheaper.”",
  ],
  [
    "Check the strength of a claim.",
    "“Some birds migrate” doesn’t tell you whether all birds migrate. Circle words like some, most and all before choosing an answer.",
  ],
  [
    "Find the evidence first.",
    "Before choosing an answer, point to the sentence that supports it. Read the sentence before and after it to check the context.",
  ],
];
export default function Home() {
  const [index, show] = useState(0);
  const [heading, body] = notes[index];
  return (
    <LearnerLayout variant="home">
      <section className="hero">
        <p className="eyebrow">IELTS Academic</p>
        <h1>Read between the lines.</h1>
        <p className="intro">
          Learn to spot paraphrases, weigh evidence and find the right answer in
          IELTS Reading.
        </p>
        <div className="actions">
          <Link className="button" to="/signup">
            Create account
          </Link>
          <a className="text-link" href="#notes">
            Explore reading tips ↓
          </a>
        </div>
      </section>
      <section className="note" id="notes" aria-label="Reading tips">
        <div className="note-label">Reading tip</div>
        <div aria-live="polite" aria-atomic="true">
          <h2>{heading}</h2>
          <p>{body}</p>
        </div>
        <div className="controls">
          <button
            aria-label="Previous tip"
            onClick={() => show((index + notes.length - 1) % notes.length)}
          >
            ←
          </button>
          <span>
            0{index + 1} / 0{notes.length}
          </span>
          <button
            aria-label="Next tip"
            onClick={() => show((index + 1) % notes.length)}
          >
            →
          </button>
        </div>
      </section>
    </LearnerLayout>
  );
}
