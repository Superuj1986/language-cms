import { useState } from "react";
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
} from "@tanstack/react-query";

import { requireAccount, type Account } from "@/api.server";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { MainLayout } from "@/layouts/MainLayout";

import type { Route } from "./+types/admin.users._index";
export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireAccount(request);
  if (user.role !== "ADMIN")
    throw new Response("Administrator access required", {
      status: 403,
      statusText: "Administrator access required",
    });
  return null;
}
export const headers = () => ({ "Cache-Control": "private, no-store" });
type Page = { items: Account[]; pageSize: number; total: number };
function Users() {
  const [q, search] = useState("");
  const [page, go] = useState(1);
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["users", q, page],
    retry: false,
    queryFn: async ({ signal }): Promise<Page> => {
      const response = await fetch(
        "/data/users?" + new URLSearchParams({ q, page: String(page) }),
        { signal },
      );
      if (!response.ok) throw Error("Cannot load users");
      return (await response.json()).data;
    },
  });
  return (
    <>
      <h1 className="mb-6">Users</h1>
      <form
        className="flex items-start gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          search(String(new FormData(e.currentTarget).get("query") || ""));
          go(1);
        }}
      >
        <Input
          name="query"
          aria-label="Name or email"
          placeholder="Name or email"
          maxLength={100}
        />
        <Button>Search</Button>
      </form>
      {isPending && <p role="status">Loading users…</p>}
      {isError && (
        <p role="alert">
          Could not load users.{" "}
          <button className="underline" onClick={() => refetch()}>
            Retry
          </button>
        </p>
      )}
      {data && (
        <>
          {data.items.length === 0 ? (
            <p>No users found.</p>
          ) : (
            <div className="overflow-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((user) => (
                    <tr key={user.id} className="border-b border-rule">
                      <td className="py-4 pr-3">{user.username}</td>
                      <td className="pr-3">{user.email}</td>
                      <td>{user.role[0] + user.role.slice(1).toLowerCase()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Button
              variant="secondary"
              disabled={page === 1}
              onClick={() => go(page - 1)}
            >
              Previous
            </Button>
            <span>
              {page} / {Math.max(1, Math.ceil(data.total / data.pageSize))}
            </span>
            <Button
              variant="secondary"
              disabled={page * data.pageSize >= data.total}
              onClick={() => go(page + 1)}
            >
              Next
            </Button>
          </div>
        </>
      )}
    </>
  );
}
export default function UserPage() {
  const [client] = useState(() => new QueryClient());
  return (
    <MainLayout>
      <QueryClientProvider client={client}>
        <Users />
      </QueryClientProvider>
    </MainLayout>
  );
}
