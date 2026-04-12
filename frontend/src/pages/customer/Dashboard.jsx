import { Link } from "react-router-dom";
import { useOrders } from "../../hooks/useOrders";
import { useAuth } from "../../hooks/useAuth";
import StatusBadge from "../../components/shared/StatusBadge";
import LoadingSpinner from "../../components/shared/LoadingSpinner";

const STATUS_MESSAGE = {
  scheduled: "Your pickup is scheduled! 📅",
  picked_up: "Your laundry has been picked up 🚗",
  at_laundromat: "Your clothes are being washed right now 🫧",
  out_for_delivery: "Your laundry is on its way back! ✨",
  delivered: "Delivered! Enjoy your fresh laundry 🏠",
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
  { to: "/customer/schedule", emoji: "🧺", title: "Schedule a Pickup", desc: "We'll come to you" },
  { to: "/customer/history", emoji: "📋", title: "View Orders", desc: "Check past and current orders" },
  { to: "/customer/reviews", emoji: "⭐", title: "Your Reviews", desc: "See what drivers say about you" },
];

export default function CustomerDashboard() {
  const { orders, loading } = useOrders();
  const { profile } = useAuth();

  if (loading) return <LoadingSpinner />;

  const firstName = profile?.full_name?.split(" ")[0] ?? "there";
  const activeOrder = orders.find((o) =>
    ["scheduled", "picked_up", "at_laundromat", "out_for_delivery"].includes(o.status)
  );

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-50">
          Hi, {firstName} 👋
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Your laundry, handled.</p>
      </div>

      {/* Active order card */}
      {activeOrder && (
        <Link to={`/customer/order/${activeOrder.id}`} className="block">
          <div className="card-bordered p-5 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-3">
              <span className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                Current order
              </span>
              <StatusBadge status={activeOrder.status} />
            </div>
            <p className="font-semibold text-gray-900 dark:text-gray-100">
              {activeOrder.pickup_address}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
              {formatPickupTime(activeOrder.pickup_time)}
            </p>
            <p className="text-sm text-blue-500 font-medium mt-2">
              {STATUS_MESSAGE[activeOrder.status]}
            </p>
          </div>
        </Link>
      )}

      {/* Quick actions */}
      <div className="space-y-3">
        {ACTIONS.map(({ to, emoji, title, desc }) => (
          <Link key={to} to={to} className="block">
            <div className="card-bordered p-4 flex items-center gap-4 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-2xl flex-shrink-0">
                {emoji}
              </div>
              <div>
                <p className="font-semibold text-gray-900 dark:text-gray-100">{title}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">{desc}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
