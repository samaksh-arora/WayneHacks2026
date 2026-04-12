import { Link } from "react-router-dom";
import { useOrders } from "../../hooks/useOrders";
import { useAuth } from "../../hooks/useAuth";
import StatusBadge from "../../components/shared/StatusBadge";
import LoadingSpinner from "../../components/shared/LoadingSpinner";

const STATUS_MESSAGE = {
  scheduled: "Your pickup is scheduled",
  picked_up: "Your laundry has been picked up",
  at_laundromat: "Your clothes are being washed right now",
  out_for_delivery: "Your laundry is on its way back",
  delivered: "Delivered! Enjoy your fresh laundry",
};

function formatPickupTime(ts) {
  if (!ts) return "";
  const d = new Date(ts);
  const now = new Date();
  const isToday = d.toDateString() === now.toDateString();
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const isYesterday = d.toDateString() === yesterday.toDateString();
  const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  if (isToday) return `Today, ${time}`;
  if (isYesterday) return `Yesterday, ${time}`;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" }) + `, ${time}`;
}

const ACTIONS = [
  { to: "/customer/schedule", title: "Schedule a Pickup", desc: "We'll come to you" },
  { to: "/customer/history", title: "View Orders", desc: "Check past and current orders" },
  { to: "/customer/reviews", title: "Your Reviews", desc: "See what drivers say about you" },
];

export default function CustomerDashboard() {
  const { orders, loading } = useOrders();
  const { profile } = useAuth();

  if (loading) return <LoadingSpinner />;

  const firstName = profile?.full_name?.split(" ")[0] ?? "there";

  const activeOrder = orders.find((o) =>
    ["scheduled", "picked_up", "at_laundromat", "out_for_delivery"].includes(o.status)
  );

  const completedOrders = orders.filter((o) => o.status === "delivered");
  const lastDelivery = completedOrders[0];
  const recentOrders = completedOrders.slice(0, 3);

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

      {/* Stats strip */}
      <div className="grid grid-cols-3 divide-x divide-gray-100 dark:divide-gray-800 border border-gray-100 dark:border-gray-800 rounded-2xl overflow-hidden">
        <div className="p-4 flex flex-col gap-1">
          <p className="text-xs text-gray-400 dark:text-gray-500">Total washes</p>
          <p className="text-xl font-bold text-blue-500">{completedOrders.length}</p>
        </div>
        <div className="p-4 flex flex-col gap-1">
          <p className="text-xs text-gray-400 dark:text-gray-500">Last delivery</p>
          <p className="text-xl font-bold text-blue-500">
            {lastDelivery
              ? new Date(lastDelivery.pickup_time).toLocaleDateString("en-US", { month: "short", day: "numeric" })
              : "—"}
          </p>
        </div>
        <div className="p-4 flex flex-col gap-1">
          <p className="text-xs text-gray-400 dark:text-gray-500">Active order</p>
          <p className="text-xl font-bold text-blue-500">{activeOrder ? "Yes" : "None"}</p>
        </div>
      </div>

      {/* Active order */}
      {activeOrder && (
        <div>
          <p className="text-xs text-blue-500 uppercase tracking-widest mb-3">Current order</p>
          <Link to={`/customer/order/${activeOrder.id}`} className="block">
            <div className="rounded-2xl border border-blue-100 dark:border-blue-900/40 bg-blue-50 dark:bg-blue-900/10 p-5 hover:bg-blue-100/60 dark:hover:bg-blue-900/20 transition-colors">
              <div className="flex items-start justify-between mb-3">
                <p className="font-semibold text-gray-900 dark:text-gray-100">
                  {activeOrder.pickup_address}
                </p>
                <StatusBadge status={activeOrder.status} />
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {formatPickupTime(activeOrder.pickup_time)}
              </p>
              <p className="text-sm text-blue-500 font-medium mt-2">
                {STATUS_MESSAGE[activeOrder.status]}
              </p>
            </div>
          </Link>
        </div>
      )}

      {/* Quick actions */}
      <div>
        <p className="text-xs text-blue-500 uppercase tracking-widest mb-3">Actions</p>
        <div className="divide-y divide-gray-100 dark:divide-gray-800 border border-gray-100 dark:border-gray-800 rounded-2xl overflow-hidden">
          {ACTIONS.map(({ to, title, desc }) => (
            <Link key={to} to={to} className="block">
              <div className="px-5 py-4 flex items-center justify-between hover:bg-blue-50 dark:hover:bg-blue-900/10 transition-colors">
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{title}</p>
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{desc}</p>
                </div>
                <svg className="w-4 h-4 text-blue-300 dark:text-blue-700 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent orders */}
      {recentOrders.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs text-blue-500 uppercase tracking-widest">Recent Orders</p>
            <Link to="/customer/history" className="text-xs text-blue-500 font-medium">View all</Link>
          </div>
          <div className="divide-y divide-gray-100 dark:divide-gray-800 border border-gray-100 dark:border-gray-800 rounded-2xl overflow-hidden">
            {recentOrders.map((order) => (
              <Link key={order.id} to={`/customer/order/${order.id}`} className="block">
                <div className="px-5 py-4 flex items-center justify-between hover:bg-blue-50 dark:hover:bg-blue-900/10 transition-colors">
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      {order.pickup_address}
                    </p>
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                      {formatPickupTime(order.pickup_time)}
                    </p>
                  </div>
                  <StatusBadge status={order.status} />
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}