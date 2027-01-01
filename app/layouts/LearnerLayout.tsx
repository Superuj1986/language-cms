import { Link, NavLink, useRouteLoaderData } from "react-router";

import { SITE_NAME } from "@/config/site";

import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  variant?: "home" | "account" | "page";
};

export function LearnerLayout({ children, variant = "page" }: Props) {
  const root = useRouteLoaderData<typeof import("../root").loader>("root");
  return (
    <div className="page">
      <header className="masthead">
        <Link className="brand" to="/">
          {SITE_NAME}
        </Link>
        <nav className="site-nav" aria-label="Main">
          <NavLink to="/">Home</NavLink>
          <NavLink to="/learn">Learn</NavLink>
          <NavLink to="/practice">Practice</NavLink>
          <NavLink to="/progress">My progress</NavLink>
          <NavLink to="/account">Account</NavLink>
        </nav>
        {variant !== "page" && (
          <nav aria-label="Account">
            {variant === "home" ? (
              <Link className="outline-link" to="/login">
                Sign in
              </Link>
            ) : (
              <Link className="text-link" to="/">
                Back home
              </Link>
            )}
          </nav>
        )}
      </header>
      <main className={variant === "account" ? "account" : undefined}>
        {variant === "account" && (
          <p className="eyebrow">{SITE_NAME} account</p>
        )}
        {children}
      </main>
      {root?.contact && (
        <footer className="entry">
          <Link to="/contact">Contact</Link>
        </footer>
      )}
    </div>
  );
}
