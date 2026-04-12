import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useOrders } from "../../hooks/useOrders";
import { supabase } from "../../lib/supabase";
import StatsCard from "../../components/admin/StatsCard";
import OrdersTable from "../../components/admin/OrdersTable";
import { formatPrice } from "../../utils/orderHelpers";
import LoadingSpinner from "../../components/shared/LoadingSpinner";

export default function AdminDashboard() {
  const { orders, loading } = useOrders();
  const navigate = useNavigate();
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

  if (loading) return <LoadingSpinner />;

  const totalRevenue = orders
    .filter((o) => o.status === "delivered" && o.total_cents != null)
    .reduce((sum, o) => sum + o.total_cents, 0);

  const activeDriverIds = new Set(
    orders
      .filter((o) => ["picked_up", "at_laundromat", "out_for_delivery"].includes(o.status) && o.driver_id)
      .map((o) => o.driver_id)
  );

  const pendingPickups = orders.filter((o) => o.status === "scheduled" && !o.driver_id).length;
  const recentOrders = orders.slice(0, 6);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="page-heading">Dashboard</h1>
        <p className="page-subheading">Here's what's happening today.</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard emoji="📦" label="Total Orders" value={orders.length} />
        <StatsCard emoji="💰" label="Revenue" value={formatPrice(totalRevenue)} />
        <StatsCard emoji="🚗" label="Active Drivers" value={activeDriverIds.size} />
        <StatsCard emoji="⏳" label="Pending Pickups" value={pendingPickups} />
      </div>

      {/* Recent orders */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-900 dark:text-gray-100">Recent Orders</h2>
          <button
            onClick={() => navigate("/admin/orders")}
            className="text-sm text-blue-500 font-medium hover:underline"
          >
            View all →
          </button>
        </div>
        <div className="card-bordered overflow-hidden">
          <OrdersTable orders={recentOrders} profileMap={profileMap} />
        </div>
      </div>
    </div>
  );
}
