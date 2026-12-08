import { useEffect, useState } from "react";
import { Outlet, NavLink, useLocation, useNavigate } from "react-router-dom";
import { CalendarClock, Columns3, WashingMachine } from "lucide-react";
import { supabase } from "../lib/supabase";
import { useOrders } from "../hooks/useOrders";
import ThemeToggle from "../components/shared/ThemeToggle";

/**
 * Laundromat partner dashboard, PROTOTYPE.
 * Read-only view of existing orders (reuses the admin role's read access).
 * Board stage moves live in this component's state only and are never saved.
 */
export default function PartnerLayout() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { orders, loading } = useOrders();

  // Each tab starts at the top (React Router keeps the old scroll position).
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  const [stageOverrides, setStageOverrides] = useState({});

  function setLocalStage(orderId, stage) {
    setStageOverrides((prev) => ({ ...prev, [orderId]: stage }));
  }

  function resetLocalStages() {
    setStageOverrides({});
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    navigate("/login");
  }

  const links = [
    { to: "/partner", end: true, label: "Today", Icon: CalendarClock },
    { to: "/partner/board", label: "Board", Icon: Columns3 },
    { to: "/partner/machines", label: "Machines", Icon: WashingMachine },
  ];

  const topClass = ({ isActive }) =>
    `text-sm font-medium px-4 py-1.5 rounded-xl transition-colors ${
      isActive
        ? "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-50"
        : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
    }`;

  const tabClass = ({ isActive }) =>
    `flex flex-col items-center gap-0.5 px-5 py-2 text-xs font-medium transition-colors ${
      isActive
        ? "text-blue-500"
        : "text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
    }`;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Sticky so the Prototype label stays on screen while scrolling */}
      <div className="sticky top-0 z-20">
        <header className="bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 px-4 py-3">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-xl font-bold text-gray-900 dark:text-gray-50">Sudsly</span>
              <span className="text-xs text-gray-400 dark:text-gray-500 font-medium">Partner</span>
              <span className="ml-1 text-[11px] font-semibold uppercase tracking-wide bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 px-2 py-0.5 rounded-full">
                Prototype
              </span>
            </div>
            <nav className="hidden sm:flex items-center gap-1">
              {links.map(({ to, end, label }) => (
                <NavLink key={to} to={to} end={end} className={topClass}>
                  {label}
                </NavLink>
              ))}
            </nav>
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

        <div className="bg-amber-50 dark:bg-amber-900/10 border-b border-amber-100 dark:border-amber-900/30 px-4 py-2">
          <p className="max-w-6xl mx-auto text-xs text-amber-800 dark:text-amber-300">
            Prototype of a dashboard for one partner laundromat. It reads Sudsly orders and saves nothing.
          </p>
        </div>
      </div>

      <main className="max-w-6xl mx-auto px-4 py-6 pb-24 sm:pb-10">
        <Outlet context={{ orders, loading, stageOverrides, setLocalStage, resetLocalStages }} />
      </main>

      <nav className="sm:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 z-10">
        <div className="flex items-center justify-around">
          {links.map(({ to, end, label, Icon }) => (
            <NavLink key={to} to={to} end={end} className={tabClass}>
              <Icon size={20} />
              {label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
