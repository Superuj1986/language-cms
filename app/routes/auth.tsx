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
import { requireFormOrigin } from "../origin.server";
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
export const headers = () => ({ "Cache-Control": "private, no-store" });

// Never relay upstream error bodies. They may contain submitted values.
function authError(mode: keyof typeof titles, status: number) {
  if (status === 429) return "Too many attempts. Please wait a minute.";
  if (status >= 500)
    return "The account service is unavailable. Try again shortly.";
  if (mode === "login") return "Invalid email or password.";
  if (mode === "reset")
    return "Check your password or request a new reset link.";
  if (mode === "signup")
    return "Could not create the account. Check your details or try signing in.";
  return "Could not complete the request. Check your details and try again.";
}

export async function action({ request, params }: Route.ActionArgs) {
  const mode = modeOf(params.mode);
  requireFormOrigin(request);
  const input = Object.fromEntries(await request.formData());
  const res = await api(request, "/auth/" + mode, input);
  if (!res.ok && !(mode === "logout" && res.status === 401))
    return { error: authError(mode, res.status) };
  if (mode === "forgot")
    return {
      notice:
        "If the email is registered, a reset link will be sent. It expires in 15 minutes.",
    };
  const headers = new Headers({ "Cache-Control": "private, no-store" });
  const cookie = res.headers.get("set-cookie");
  if (
    (mode === "login" || mode === "logout") &&
    cookie?.startsWith("language_sid=")
  )
    headers.set("Set-Cookie", cookie);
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
    <LearnerLayout variant="account">
      <h1 className="mb-6">{titles[mode]}</h1>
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
          <p role="alert" className="mb-4">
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
