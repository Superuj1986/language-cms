import { Link } from "react-router";
export function Header() {
  return (
    <header className="flex justify-between border-b border-gray-200 px-6 py-4">
      <strong>Administration</strong>
      <Link to="/account">My account</Link>
    </header>
  );
}
