import { formatPrice } from "../../utils/orderHelpers";
import StatusBadge from "../shared/StatusBadge";

export default function OrdersTable({ orders, profileMap = {} }) {
  if (!orders || orders.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-400 dark:text-gray-600">No orders</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-100 dark:border-gray-800">
            {["Customer", "Address", "Driver", "Status", "Total"].map((h) => (
              <th
                key={h}
                className="text-left px-4 py-3 text-xs font-semibold text-gray-400 dark:text-gray-600 uppercase tracking-wider whitespace-nowrap"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {orders.map((order, i) => (
            <tr
              key={order.id}
              className={`border-b border-gray-50 dark:border-gray-800/50 last:border-0 ${
                i % 2 === 1 ? "bg-gray-50/50 dark:bg-gray-800/20" : ""
              }`}
            >
              <td className="px-4 py-3 font-medium text-gray-900 dark:text-gray-100 whitespace-nowrap">
                {profileMap[order.customer_id]?.full_name ?? "—"}
              </td>
              <td className="px-4 py-3 text-gray-500 dark:text-gray-400 max-w-[200px] truncate">
                {order.pickup_address ?? "—"}
              </td>
              <td className="px-4 py-3 text-gray-500 dark:text-gray-400 whitespace-nowrap">
                {order.driver_id ? (profileMap[order.driver_id]?.full_name ?? "—") : "—"}
              </td>
              <td className="px-4 py-3 whitespace-nowrap">
                <StatusBadge status={order.status} />
              </td>
              <td className="px-4 py-3 font-medium text-gray-900 dark:text-gray-100 whitespace-nowrap">
                {order.total_cents != null ? formatPrice(order.total_cents) : "$0.00"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
