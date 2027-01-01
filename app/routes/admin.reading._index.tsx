import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { requireAccount } from "@/api.server";
import { MainLayout } from "@/layouts/MainLayout";
import { Editor } from "@/reading/Editor";
import { useReading, type RecordDraft } from "@/reading/data";

import type { Route } from "./+types/admin.reading._index";
export async function loader({ request }: Route.LoaderArgs) {
  const account = await requireAccount(request);
  if (!["ADMIN", "EDITOR"].includes(account.role))
    throw new Response(null, { status: 403 });
  return account.role === "ADMIN";
}
export const headers = () => ({ "Cache-Control": "private, no-store" });
function List() {
  const { data, error } =
    useReading<{ id: string; title: string; published: boolean }[]>(
      "tests/drafts",
    );
  return (
    <>
      <div className="row">
        <h1>Reading exercises</h1>
        <Link className="button" to="?draft=new">
          New exercise
        </Link>
      </div>
      {error && <p role="alert">{error.message}</p>}
      {data?.map((row) => (
        <div className="entry row" key={row.id}>
          <Link className="underline" to={"?draft=" + row.id}>
            {row.title || "Untitled exercise"}
          </Link>
          {row.published ? "Published" : "Draft"}
        </div>
      ))}
    </>
  );
}
function Existing({ id }: { id: string }) {
  const { data, error } = useReading<RecordDraft>("tests/drafts/" + id);
  if (error) return <p role="alert">{error.message}</p>;
  return data ? <Editor initial={data} /> : <p>Loading draft…</p>;
}
export default function Editing({ loaderData }: Route.ComponentProps) {
  const [client] = useState(
    () => new QueryClient({ defaultOptions: { queries: { gcTime: 0 } } }),
  );
  const [params] = useSearchParams(),
    id = params.get("draft");
  return (
    <MainLayout showUsers={loaderData}>
      <QueryClientProvider client={client}>
        {id === null ? (
          <List />
        ) : id === "new" ? (
          <Editor />
        ) : (
          <Existing key={id} id={id} />
        )}
      </QueryClientProvider>
    </MainLayout>
  );
}
