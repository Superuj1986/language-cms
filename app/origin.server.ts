import { PUBLIC_ORIGIN } from "./config/site";
import { cmsOrigin } from "./config/env.server";

export function requireFormOrigin(request: Request) {
  const url = new URL(request.url);
  const expected =
    cmsOrigin() ||
    (url.hostname === new URL(PUBLIC_ORIGIN).hostname
      ? PUBLIC_ORIGIN
      : url.origin);
  if (request.method !== "POST" || request.headers.get("origin") !== expected)
    throw new Response("Invalid origin", { status: 403 });
}
