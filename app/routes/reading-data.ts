import { api } from "../api.server";
import type { Route } from "./+types/reading-data";

const allowed =
  /^(tests(\/drafts(\/[a-f0-9-]{36}(\/publish)?)?)?|attempts(\/[a-f0-9-]{36}(\/(answers|submit))?)?)$/;
async function forward(request: Request, path: string, body?: unknown) {
  if (!allowed.test(path)) throw new Response(null, { status: 404 });
  const res = await api(request, "/" + path, body);
  return new Response(res.body, {
    status: res.status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "private, no-store",
    },
  });
}
export function loader({ request, params }: Route.LoaderArgs) {
  return forward(request, params["*"]);
}
export async function action({ request, params }: Route.ActionArgs) {
  if (
    request.method !== "POST" ||
    request.headers.get("origin") !==
      (process.env.CMS_ORIGIN || new URL(request.url).origin)
  )
    throw new Response(null, { status: 403 });
  if (request.headers.get("content-type") !== "application/json")
    throw new Response(null, { status: 415 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body))
    throw new Response(null, { status: 400 });
  return forward(request, params["*"], body);
}
