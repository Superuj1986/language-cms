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
    <LearnerLayout variant="account">
      <h1 className="break-words">Welcome, {user.username}</h1>
      <p className="my-4 break-all">{user.email}</p>
      <div className="actions">
        <Link to="/progress" className="underline">
          My progress
        </Link>
        {(user.role === "ADMIN" || user.role === "EDITOR") && (
          <Link className="underline" to="/admin/reading">
            Edit Reading
          </Link>
        )}{" "}
        {user.role === "ADMIN" && (
          <Link className="underline" to="/admin/users">
            Manage users
          </Link>
        )}
      </div>{" "}
      <Form className="mt-8" method="post" action="/logout">
        <Button variant="secondary">Sign out</Button>
      </Form>
    </LearnerLayout>
  );
}
