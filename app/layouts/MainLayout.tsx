import { Sidebar } from "./Sidebar";
import { Header } from "./Header";

import type { ReactNode } from "react";
export function MainLayout({
  children,
  showUsers = true,
}: {
  children: ReactNode;
  showUsers?: boolean;
}) {
  return (
    <div className="admin md:flex">
      <Sidebar showUsers={showUsers} />
      <div className="min-w-0 flex-1">
        <Header />
        <main>{children}</main>
      </div>
    </div>
  );
}
