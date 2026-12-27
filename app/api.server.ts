import { redirect } from "react-router";

import { apiOrigin } from "./config/env.server";
export type Account = {
  id: string;
  username: string;
  email: string;
  role: "LEARNER" | "ADMIN" | "EDITOR" | "REVIEWER";
  createdAt: string;
};
export async function api(request: Request, path: string, body?: unknown) {
  const cookie =
    request.headers
      .get("cookie")
      ?.match(/(?:^|;\s*)(language_sid=[a-f0-9]{64})(?:;|$)/)?.[1] ?? "";
  try {
    return await fetch(apiOrigin() + path, {
      method: body ? "POST" : "GET",
      headers: { "Content-Type": "application/json", cookie },
      body: body ? JSON.stringify(body) : undefined,
      redirect: "error",
      signal: AbortSignal.timeout(10000),
    });
  } catch {
    throw new Response("The API is unavailable. Try again shortly.", {
      status: 503,
    });
  }
}
export async function requireAccount(request: Request): Promise<Account> {
  const res = await api(request, "/auth/me");
  if (res.status === 401) throw redirect("/login");
  if (!res.ok)
    throw new Response("Could not load account", { status: res.status });
  const { id, username, email, role, createdAt }: Account = (await res.json())
    .data;
  return { id, username, email, role, createdAt };
}
