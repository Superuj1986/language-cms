import { Link, NavLink } from "react-router";
import { SITE_NAME } from "../config/site";
export function Sidebar({ showUsers }: { showUsers: boolean }) {
  return (
    <aside className="sidebar">
      <Link to="/" className="brand">
        {SITE_NAME}
      </Link>
      <nav>
        {showUsers && <NavLink to="/admin/users">Users</NavLink>}
        <NavLink to="/admin/reading">Reading</NavLink>
      </nav>
    </aside>
  );
}
