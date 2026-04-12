import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import ThemeToggle from "../components/shared/ThemeToggle";
import { LayoutDashboard, ListOrdered } from "lucide-react";

export default function DriverLayout() {
  const navigate = useNavigate();

  async function handleSignOut() {
    await supabase.auth.signOut();
    navigate("/login");
  }

  const tabClass = ({ isActive }) =>
    `flex flex-col items-center gap-0.5 px-5 py-2 text-xs font-medium transition-colors ${
      isActive
        ? "text-blue-500"
        : "text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
    }`;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <header className="bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 px-4 py-2">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="text-lg font-bold text-gray-900 dark:text-gray-50">Sudsly</span>
            <span className="text-xs text-gray-400 dark:text-gray-500 font-medium">Driver</span>
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <button
              onClick={handleSignOut}
              className="text-xs text-gray-400 dark:text-gray-600 hover:text-gray-600 dark:hover:text-gray-400 transition-colors"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 pb-24">
        <Outlet />
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 z-10">
        <div className="max-w-2xl mx-auto flex items-center justify-around">
          <NavLink to="/driver" end className={tabClass}>
            <LayoutDashboard size={20} />
            Dashboard
          </NavLink>
          <NavLink to="/driver/queue" className={tabClass}>
            <ListOrdered size={20} />
            Queue
          </NavLink>
        </div>
      </nav>
    </div>
  );
}