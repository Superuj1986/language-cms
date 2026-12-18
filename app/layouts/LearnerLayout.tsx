import { Link } from "react-router";
import type { ReactNode } from "react";
export function LearnerLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-gray-950 dark:text-white">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-6 py-6">
        <Link to="/" className="text-xl font-bold tracking-tight">
          Language
        </Link>
        <Link to="/account" className="text-sm font-medium">
          My account
        </Link>
      </header>
      <main className="mx-auto max-w-lg px-6 py-12">{children}</main>
    </div>
  );
}
