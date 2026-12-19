import { Link } from "react-router";
export function Header() {
  return (
    <header className="flex justify-between border-b border-rule px-6 py-4">
      <span className="font-medium">Administration</span>
      <Link to="/account">My account</Link>
    </header>
  );
}
