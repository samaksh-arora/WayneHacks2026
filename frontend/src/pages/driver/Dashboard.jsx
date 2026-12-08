import { useNavigate } from "react-router-dom";
import { useOrders } from "../../hooks/useOrders";
import { useAuth } from "../../hooks/useAuth";
import OrderQRCode from "../../components/customer/OrderQRCode";
import StatusBadge from "../../components/shared/StatusBadge";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import { formatPrice } from "../../utils/orderHelpers";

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
  const deliveredOrders = orders.filter((o) => o.status === "delivered");
  const queueCount = orders.filter((o) => o.status === "scheduled" && !o.driver_id).length;
  const earnings = deliveredOrders.reduce((sum, o) => sum + (o.total_cents ?? 0), 0);

  return (
    <div className="space-y-8 py-2">

      {/* Greeting */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-blue-500 uppercase tracking-widest mb-1">Dashboard</p>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-50">{firstName}</h1>
        </div>
        <p className="text-xs text-gray-400 dark:text-gray-500 text-right">
          {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 divide-x divide-gray-100 dark:divide-gray-800 border border-gray-100 dark:border-gray-800 rounded-2xl overflow-hidden">
        {[
          { label: "Active", value: activeOrders.length },
          { label: "In Queue", value: queueCount },
          { label: "Delivered", value: deliveredOrders.length },
          { label: "Order value", value: formatPrice(earnings) },
        ].map(({ label, value }) => (
          <div key={label} className="p-4 flex flex-col gap-1">
            <p className="text-xs text-gray-400 dark:text-gray-500">{label}</p>
            <p className="text-xl font-bold text-blue-500">{value}</p>
          </div>
        ))}
      </div>

      {/* Status line */}
      <div className="divide-y divide-gray-100 dark:divide-gray-800 border border-gray-100 dark:border-gray-800 rounded-2xl overflow-hidden">
        <div className="px-5 py-4 flex items-center justify-between">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {activeOrders.length > 0
              ? `${activeOrders.length} active assignment${activeOrders.length !== 1 ? "s" : ""}`
              : "No active assignments right now"}
          </p>
          {queueCount > 0 && (
            <span className="text-xs font-medium text-blue-500 bg-blue-50 dark:bg-blue-900/20 px-2.5 py-1 rounded-full">
              {queueCount} in queue
            </span>
          )}
        </div>
      </div>

      {/* Active assignments */}
      {activeOrders.length > 0 && (
        <div className="space-y-3">
          <p className="text-xs text-blue-500 uppercase tracking-widest">Active Assignments</p>
          <div className="divide-y divide-gray-100 dark:divide-gray-800 border border-gray-100 dark:border-gray-800 rounded-2xl overflow-hidden">
            {activeOrders.map((order) => (
              <button
                key={order.id}
                onClick={() => navigate(`/driver/order/${order.id}`)}
                className="w-full text-left px-5 py-4 hover:bg-blue-50 dark:hover:bg-blue-900/10 transition-colors"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-900 dark:text-gray-100 truncate">
                      {order.customer_name ?? "Customer"}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 truncate mt-0.5">
                      {order.pickup_address}
                    </p>
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                      {formatPickupTime(order.pickup_time)}
                    </p>
                  </div>
                  <StatusBadge status={order.status} />
                </div>
                <OrderQRCode order={order} label="Scan to confirm pickup/delivery" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="space-y-3">
        <p className="text-xs text-blue-500 uppercase tracking-widest">Actions</p>
        <div className="divide-y divide-gray-100 dark:divide-gray-800 border border-gray-100 dark:border-gray-800 rounded-2xl overflow-hidden">
          <button
            onClick={() => navigate("/driver/queue")}
            className="w-full flex items-center justify-between px-5 py-4 hover:bg-blue-50 dark:hover:bg-blue-900/10 transition-colors"
          >
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100 text-left">Order Queue</p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                {queueCount > 0 ? `${queueCount} orders waiting` : "No orders waiting"}
              </p>
            </div>
            <svg className="w-4 h-4 text-blue-300 dark:text-blue-700 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
          <button
            onClick={() => navigate("/driver/reviews")}
            className="w-full flex items-center justify-between px-5 py-4 hover:bg-blue-50 dark:hover:bg-blue-900/10 transition-colors"
          >
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100 text-left">Your Reviews</p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">See what customers say about you</p>
            </div>
            <svg className="w-4 h-4 text-blue-300 dark:text-blue-700 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

    </div>
  );
}