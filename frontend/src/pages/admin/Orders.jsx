import { useEffect, useState } from "react";
import { useOrders } from "../../hooks/useOrders";
import { supabase } from "../../lib/supabase";
import OrdersTable from "../../components/admin/OrdersTable";
import LoadingSpinner from "../../components/shared/LoadingSpinner";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "scheduled", label: "Scheduled" },
  { key: "picked_up", label: "Picked Up" },
  { key: "at_laundromat", label: "Cleaning" },
  { key: "out_for_delivery", label: "Ready" },
  { key: "delivered", label: "Delivered" },
  { key: "cancelled", label: "Cancelled" },
];

export default function AdminOrders() {
  const { orders, loading } = useOrders();
  const [filter, setFilter] = useState("all");
  const [profileMap, setProfileMap] = useState({});

  useEffect(() => {
    supabase
      .from("profiles")
      .select("id, full_name, role")
      .then(({ data }) => {
        const map = {};
        (data ?? []).forEach((p) => { map[p.id] = p; });
        setProfileMap(map);
      });
  }, []);

  const filtered = filter === "all" ? orders : orders.filter((o) => o.status === filter);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-heading">All Orders</h1>
        <p className="page-subheading">{filtered.length} orders total</p>
      </div>

      {/* Filter pills */}
      <div className="flex gap-2 flex-wrap">
        {FILTERS.map((f) => {
          const count = f.key === "all" ? orders.length : orders.filter((o) => o.status === f.key).length;
          return (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`px-4 py-1.5 rounded-xl text-sm font-medium transition-colors
                ${filter === f.key
                  ? "bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900"
                  : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700"
                }`}
            >
              {f.label}
              {f.key !== "all" && count > 0 && (
                <span className="ml-1.5 opacity-60">{count}</span>
              )}
            </button>
          );
        })}
      </div>

      <div className="card-bordered overflow-hidden">
        <OrdersTable orders={filtered} profileMap={profileMap} />
      </div>
    </div>
  );
}
