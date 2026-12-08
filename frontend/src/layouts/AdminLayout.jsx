import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import ThemeToggle from "../components/shared/ThemeToggle";

export default function AdminLayout() {
  const navigate = useNavigate();

  async function handleSignOut() {
    await supabase.auth.signOut();
    navigate("/login");
  }

  const navClass = ({ isActive }) =>
    `text-sm font-medium px-4 py-1.5 rounded-xl transition-colors ${
      isActive
        ? "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-50"
        : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
    }`;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <nav className="bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 px-4 py-3">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="text-xl font-bold text-gray-900 dark:text-gray-50">Sudsly</span>
            <span className="text-xs text-gray-400 dark:text-gray-500 font-medium">Admin</span>
          </div>
          <div className="flex items-center gap-1">
            <NavLink to="/admin" end className={navClass}>
              Dashboard
            </NavLink>
            <NavLink to="/admin/orders" className={navClass}>
              Orders
            </NavLink>
            <NavLink to="/admin/users" className={navClass}>
              Users
            </NavLink>
            <NavLink to="/partner" className={navClass}>
              Partner (Prototype)
            </NavLink>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button
              onClick={handleSignOut}
              className="text-xs text-gray-400 dark:text-gray-600 hover:text-gray-600 dark:hover:text-gray-400 transition-colors ml-1"
            >
              Sign out
            </button>
          </div>
        </div>
      </nav>
      <main className="max-w-5xl mx-auto px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
