import { useQuery, useMutation } from "@tanstack/react-query";
export type Lesson = { id: string; title: string; lesson: string };
export type Item = {
  kind: "choice" | "tfng";
  prompt: string;
  choices: string[];
};
export type Key = { correct: number; evidence: string; explanation: string };
export type Draft = {
  title: string;
  lesson: string;
  passage: string;
  questions: (Item & Key)[];
};
export type RecordDraft = { id: string; version: number; draft: Draft };
export type Question = Item & { id: string; choice: number | null };
export type HistoryItem = {
  id: string;
  title: string;
  startedAt: string;
  submittedAt: string | null;
  score: number | null;
  total: number;
};
export type Run = Omit<HistoryItem, "total"> & {
  testId: string;
  version: number;
  serverTime: string;
  passages: { text: string; questions: Question[] }[];
};
export type Review = Omit<Run, "passages"> & {
  passages: { text: string; questions: (Question & Key)[] }[];
};
export class RequestError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}
export async function send<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(
    "/data/reading/" + path,
    body
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : {},
  );
  const json = await res.json().catch(() => null);
  if (!res.ok || !json)
    throw new RequestError(
      res.status === 401
        ? "Sign in to continue."
        : json?.message?.toString() || "Could not reach SLogan. Try again.",
      res.status,
    );
  return json.data;
}
export function useReading<T>(path: string, view = "default") {
  return useQuery({
    queryKey: ["reading", path, view],
    queryFn: () => send<T>(path),
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
}
export function useStart() {
  return useMutation({
    mutationFn: (testId: string) =>
      send<{ id: string }>("attempts", { testId }),
  });
}
export function duration(seconds: number) {
  return (
    Math.floor(seconds / 60) +
    ":" +
    String(Math.floor(seconds % 60)).padStart(2, "0")
  );
}
export const kinds = {
  choice: "Single choice",
  tfng: "True / False / Not Given",
};
