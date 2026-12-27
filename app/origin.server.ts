// The public HTTPS endpoint can reach the Node process over plain HTTP.
export const publicOrigin = "https://dotuanlong.cv";

export function requireFormOrigin(request: Request) {
  const url = new URL(request.url);
  const expected =
    process.env.CMS_ORIGIN ||
    (url.hostname === new URL(publicOrigin).hostname
      ? publicOrigin
      : url.origin);
  if (request.method !== "POST" || request.headers.get("origin") !== expected)
    throw new Response("Invalid origin", { status: 403 });
}
