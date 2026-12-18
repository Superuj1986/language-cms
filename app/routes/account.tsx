import { Form, Link, data } from "react-router";
import { requireAccount } from "../api.server";
import { LearnerLayout } from "../layouts/LearnerLayout";
import { Button } from "../components/Button";
import type { Route } from "./+types/account";
export async function loader({ request }: Route.LoaderArgs) {
  return data(await requireAccount(request), {
    headers: { "Cache-Control": "private, no-store" },
  });
}
export const headers = () => ({ "Cache-Control": "private, no-store" });
export default function Account({ loaderData: user }: Route.ComponentProps) {
  return (
    <LearnerLayout>
      <h1 className="break-words text-3xl font-bold">
        Welcome, {user.username}
      </h1>
      <p className="my-4 break-all">{user.email}</p>
      {user.role === "ADMIN" && (
        <Link className="underline" to="/admin/users">
          Manage users
        </Link>
      )}
      <Form className="mt-8" method="post" action="/logout">
        <Button variant="secondary">Sign out</Button>
      </Form>
    </LearnerLayout>
  );
}
