import { Link } from "react-router-dom";
import { formatPrice } from "../../utils/orderHelpers";
import StatusBadge from "../shared/StatusBadge";

function formatPickupTime(ts) {
  if (!ts) return "—";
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

export default function OrderCard({ order }) {
  const priceParts = [
    order.weight_lbs != null ? `${order.weight_lbs} lbs` : null,
    order.total_cents != null ? formatPrice(order.total_cents) : null,
  ].filter(Boolean).join(" · ");

  return (
    <Link to={`/customer/order/${order.id}`} className="block">
      <div className="card-bordered p-4 flex items-start justify-between gap-3 hover:shadow-md transition-shadow">
        <div className="min-w-0">
          <p className="font-semibold text-gray-900 dark:text-gray-100">
            {formatPickupTime(order.pickup_time)}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5 truncate">
            {order.pickup_address}
          </p>
          {priceParts && (
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{priceParts}</p>
          )}
        </div>
        <StatusBadge status={order.status} />
      </div>
    </Link>
  );
}
