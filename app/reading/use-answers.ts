import { useRef, useState, useEffect } from "react";
import { useBlocker, useNavigate } from "react-router";
import { useMutation } from "@tanstack/react-query";

import { send, RequestError, type Run } from "./data";

type Change = { questionId: string; choice: number };
export function useAnswers(run: Run) {
  const navigate = useNavigate();
  const path = "attempts/" + run.id;
  const version = useRef(run.version);
  const queue = useRef<Change[]>([]);
  const saving = useRef(false);
  const [pending, setPending] = useState(false);
  const [choices, setChoices] = useState(() =>
    Object.fromEntries(
      run.passages.flatMap((p) => p.questions.map((q) => [q.id, q.choice])),
    ),
  );
  const save = useMutation({
    mutationFn: (change: Change) =>
      send<{ version: number }>(path + "/answers", {
        ...change,
        version: version.current,
      }),
  });
  const submit = useMutation({
    mutationFn: () => send(path + "/submit", { version: version.current }),
    onSuccess: () => navigate("/results/" + run.id, { replace: true }),
  });
  const conflict = [save.error, submit.error].some(
    (e) => e instanceof RequestError && e.status === 409,
  );
  useBlocker(
    () =>
      pending &&
      !conflict &&
      !window.confirm("Some answers are unsaved. Leave and discard them?"),
  );
  useEffect(() => {
    if (!pending || conflict) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = true;
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [pending, conflict]);
  // Only advance the version after the server acknowledges the previous choice.
  async function flush() {
    if (saving.current) return;
    saving.current = true;
    try {
      while (queue.current.length) {
        const result = await save.mutateAsync(queue.current[0]);
        version.current = result.version;
        queue.current.shift();
      }
      setPending(false);
    } catch {
      // Keep the unacknowledged change at the head of the queue for retry.
    } finally {
      saving.current = false;
    }
  }
  function choose(questionId: string, choice: number) {
    setChoices((prev) => ({ ...prev, [questionId]: choice }));
    queue.current.push({ questionId, choice });
    setPending(true);
    void flush();
  }
  return {
    choices,
    choose,
    pending,
    flush,
    error: save.error,
    conflict,
    submit,
  };
}
