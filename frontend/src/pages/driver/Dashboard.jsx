import { useNavigate } from "react-router-dom";
import { useOrders } from "../../hooks/useOrders";
import { useAuth } from "../../hooks/useAuth";
import OrderQRCode from "../../components/customer/OrderQRCode";
import StatusBadge from "../../components/shared/StatusBadge";
import LoadingSpinner from "../../components/shared/LoadingSpinner";

function formatPickupTime(ts) {
  if (!ts) return "—";
  const d = new Date(ts);
  const now = new Date();
  const isToday = d.toDateString() === now.toDateString();
  const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  if (isToday) return `Today, ${time}`;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" }) + `, ${time}`;
}

export default function DriverDashboard() {
  const { orders, loading } = useOrders();
  const { profile } = useAuth();
  const navigate = useNavigate();

  if (loading) return <LoadingSpinner />;

  const firstName = profile?.full_name?.split(" ")[0] ?? "Driver";
  const activeOrders = orders.filter((o) =>
    ["picked_up", "at_laundromat", "out_for_delivery", "scheduled"].includes(o.status) && o.driver_id
  );
  const queueCount = orders.filter((o) => o.status === "scheduled" && !o.driver_id).length;

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-50">
          Hey, {firstName} 🚗
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          {activeOrders.length > 0
            ? `You have ${activeOrders.length} active assignment${activeOrders.length !== 1 ? "s" : ""}.`
            : "No active assignments right now."}
        </p>
      </div>

      {/* Active assignments */}
      {activeOrders.length > 0 && (
        <div className="space-y-3">
          <p className="text-xs font-semibold text-gray-400 dark:text-gray-600 uppercase tracking-widest">
            Active Assignments
          </p>
          {activeOrders.map((order) => (
            <button
              key={order.id}
              onClick={() => navigate(`/driver/order/${order.id}`)}
              className="w-full text-left card-bordered p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="min-w-0">
                  <p className="font-semibold text-gray-900 dark:text-gray-100 truncate">
                    {order.customer_name ?? "Customer"}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                    {order.pickup_address}
                  </p>
                  <p className="text-sm text-gray-400 dark:text-gray-600">
                    {formatPickupTime(order.pickup_time)}
                  </p>
                </div>
                <StatusBadge status={order.status} />
              </div>
              <OrderQRCode order={order} label="Scan to confirm pickup/delivery" />
            </button>
          ))}
        </div>
      )}

      {/* Queue CTA */}
      <button
        onClick={() => navigate("/driver/queue")}
        className="btn-primary w-full"
      >
        {queueCount > 0 ? `View Order Queue (${queueCount})` : "View Order Queue"}
      </button>

      {/* Reviews link */}
      <button
        onClick={() => navigate("/driver/reviews")}
        className="w-full text-center text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors py-2"
      >
        View your reviews →
      </button>
    </div>
  );
}
