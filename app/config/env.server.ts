// Resolve settings when used so tests and server startup can supply the environment.
function origin(name: "API_ORIGIN" | "CMS_ORIGIN", fallback?: string) {
  const value = process.env[name]?.trim() || fallback;
  if (!value) return undefined;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`Invalid ${name}`);
  }
  if (
    !["http:", "https:"].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.pathname !== "/" ||
    url.search ||
    url.hash
  ) {
    throw new Error(`Invalid ${name}`);
  }
  return url.origin;
}

export function apiOrigin(): string {
  return origin("API_ORIGIN", "http://127.0.0.1:3000")!;
}

export function cmsOrigin(): string | undefined {
  return origin("CMS_ORIGIN");
}

export function contactEmail() {
  const email = process.env.CONTACT_EMAIL?.trim();
  return email && /^[-a-z0-9._+]+@[a-z0-9.-]+\.[a-z]+$/i.test(email)
    ? email
    : null;
}
