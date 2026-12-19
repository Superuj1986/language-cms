import { Outlet } from "react-router";
import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { LearnerLayout } from "../layouts/LearnerLayout";
export const headers = () => ({ "Cache-Control": "private, no-store" });
export default function Reading() {
  const [client] = useState(
    () => new QueryClient({ defaultOptions: { queries: { gcTime: 0 } } }),
  );
  return (
    <QueryClientProvider client={client}>
      <LearnerLayout>
        <Outlet />
      </LearnerLayout>
    </QueryClientProvider>
  );
}
