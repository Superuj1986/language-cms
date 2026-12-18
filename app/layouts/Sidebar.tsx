import { Link } from "react-router";
export function Sidebar() {
  return (
    <aside className="bg-slate-900 p-5 text-white md:w-52">
      <Link to="/account" className="font-bold">
        Language
      </Link>
      <nav className="mt-5">
        <Link
          to="/admin/users"
          className="block rounded bg-slate-700 px-3 py-2"
        >
          Users
        </Link>
      </nav>
    </aside>
  );
}
