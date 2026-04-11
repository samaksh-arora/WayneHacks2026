import { Link } from "react-router-dom";
import { formatOrderId, formatPrice } from "../../utils/orderHelpers";
import StatusBadge from "../shared/StatusBadge";

export default function OrderCard({ order }) {
  const pickupDate = new Date(order.pickup_time).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

  return (
    <Link
      to={`/customer/order/${order.id}`}
      className="block bg-white rounded-xl shadow-sm border border-gray-200 p-4 hover:shadow-md hover:border-blue-200 transition-all"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-gray-800">
            {formatOrderId(order.id)}
          </p>
          <p className="text-sm text-gray-500 mt-0.5 truncate max-w-xs">
            {order.pickup_address}
          </p>
          <p className="text-xs text-gray-400 mt-1">{pickupDate}</p>
        </div>
        <div className="flex flex-col items-end gap-1 shrink-0">
          <StatusBadge status={order.status} />
          <p className="text-sm font-medium text-gray-700">
            {order.total_cents != null ? formatPrice(order.total_cents) : "TBD"}
          </p>
        </div>
      </div>
    </Link>
  );
}
