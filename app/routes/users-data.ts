import { api } from "../api.server";
import type { Route } from "./+types/users-data";
export async function loader({ request }: Route.LoaderArgs) {
  const query = new URL(request.url).searchParams;
  const params = new URLSearchParams({
    q: query.get("q") || "",
    page: query.get("page") || "1",
  });
  const res = await api(request, "/user?" + params);
  return Response.json(await res.json(), {
    status: res.status,
    headers: { "Cache-Control": "private, no-store" },
  });
}
