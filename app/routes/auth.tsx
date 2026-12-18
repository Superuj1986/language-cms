import { useEffect, useState } from "react";
import {
  Form,
  Link,
  redirect,
  useNavigation,
  useSearchParams,
} from "react-router";
import type { Route } from "./+types/auth";
import { api } from "../api.server";
import { Input } from "../components/Input";
import { Button } from "../components/Button";
import { LearnerLayout } from "../layouts/LearnerLayout";

const titles = {
  signup: "Create account",
  login: "Sign in",
  forgot: "Request reset link",
  reset: "Reset password",
  logout: "Sign out",
};
function modeOf(value: string) {
  if (!Object.hasOwn(titles, value))
    throw new Response("Page not found", { status: 404 });
  return value as keyof typeof titles;
}
export function loader({ params }: Route.LoaderArgs) {
  return modeOf(params.mode);
}
export async function action({ request, params }: Route.ActionArgs) {
  const mode = modeOf(params.mode);
  const origin = request.headers.get("origin");
  if (origin !== (process.env.CMS_ORIGIN || new URL(request.url).origin))
    throw new Response("Invalid origin", { status: 403 });
  const input = Object.fromEntries(await request.formData());
  const res = await api(request, "/auth/" + mode, input);
  if (!res.ok && !(mode === "logout" && res.status === 401)) {
    const message = (await res.json()).message;
    return {
      error:
        res.status === 429
          ? "Too many attempts. Please wait a minute."
          : Array.isArray(message)
            ? message.join(". ")
            : String(message),
    };
  }
  if (mode === "forgot")
    return {
      notice:
        "If the email is registered, a reset link will be sent. It expires in 15 minutes.",
    };
  const headers = new Headers();
  const cookie = res.headers.get("set-cookie");
  if (cookie) headers.set("Set-Cookie", cookie);
  return redirect(
    mode === "login"
      ? "/account"
      : mode === "logout"
        ? "/"
        : "/login?from=" + mode,
    { headers },
  );
}
export default function Auth({
  loaderData: mode,
  actionData,
}: Route.ComponentProps) {
  const [params] = useSearchParams();
  const from = params.get("from");
  const [token, setToken] = useState("");
  useEffect(() => {
    if (mode === "reset") setToken(window.location.hash.slice(1));
  }, [mode]);
  const busy = useNavigation().state !== "idle";
  return (
    <LearnerLayout>
      <h1 className="mb-6 text-3xl font-bold">{titles[mode]}</h1>
      {mode === "login" && (from === "signup" || from === "reset") && (
        <p role="status" className="mb-4">
          {from === "signup"
            ? "Account created. Sign in to continue."
            : "Password updated. Sign in again."}
        </p>
      )}
      <Form key={mode} method="post">
        {mode === "signup" && (
          <Input
            id="username"
            name="username"
            label="Display name"
            autoComplete="name"
            minLength={2}
            maxLength={60}
            required
          />
        )}
        {mode !== "reset" && mode !== "logout" && (
          <Input
            id="email"
            type="email"
            name="email"
            label="Email"
            autoComplete="email"
            required
          />
        )}
        {mode === "reset" && <input type="hidden" name="token" value={token} />}
        {mode !== "forgot" && mode !== "logout" && (
          <Input
            id="password"
            name="password"
            type="password"
            label={
              mode === "login" ? "Password" : "Password (12–128 characters)"
            }
            minLength={12}
            maxLength={128}
            autoComplete={
              mode === "login" ? "current-password" : "new-password"
            }
            required
          />
        )}
        {actionData?.error && (
          <p role="alert" className="mb-4 text-red-600">
            {actionData.error}
          </p>
        )}
        {actionData?.notice && (
          <p role="status" className="mb-4">
            {actionData.notice}
          </p>
        )}
        <Button disabled={busy}>{busy ? "Please wait…" : titles[mode]}</Button>
      </Form>
      <nav className="mt-6 flex gap-5 text-sm underline">
        {mode === "login" ? (
          <>
            <Link to="/forgot">Forgot password?</Link>
            <Link to="/signup">Create account</Link>
          </>
        ) : (
          <Link to="/login">Sign in</Link>
        )}
      </nav>
    </LearnerLayout>
  );
}
