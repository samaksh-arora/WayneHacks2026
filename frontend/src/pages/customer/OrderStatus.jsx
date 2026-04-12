import { Link, useParams } from "react-router-dom";
import { useRealtimeOrder } from "../../hooks/useRealtimeOrder";
import OrderTimeline from "../../components/shared/OrderTimeline";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import { formatPrice } from "../../utils/orderHelpers";

const STATUS_MESSAGE = {
  scheduled: "Your pickup is scheduled! 📅",
  picked_up: "Your laundry has been picked up 🚗",
  at_laundromat: "Your clothes are being washed right now 🫧",
  out_for_delivery: "Your laundry is on its way back! ✨",
  delivered: "Delivered! Enjoy your fresh laundry 🏠",
};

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

export default function OrderStatus() {
  const { orderId } = useParams();
  const { order, loading } = useRealtimeOrder(orderId);

  if (loading) return <LoadingSpinner />;
  if (!order) return <p className="text-sm text-gray-500 dark:text-gray-400">Order not found.</p>;

  const message = STATUS_MESSAGE[order.status];

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/customer"
          className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
        >
          ← Back to dashboard
        </Link>
        <h1 className="page-heading mt-3">Order Status</h1>
        {message && (
          <p className="text-blue-500 font-medium mt-1">{message}</p>
        )}
      </div>

      {/* Timeline */}
      <div className="card-bordered p-5">
        <OrderTimeline currentStatus={order.status} />
      </div>

      {/* Order details */}
      <div className="card-bordered p-5">
        <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-4">Order Details</h2>
        <dl className="space-y-3">
          <Row label="Address" value={order.pickup_address} />
          <Row label="Scheduled" value={formatPickupTime(order.pickup_time)} />
          {order.weight_lbs != null && (
            <Row label="Weight" value={`${order.weight_lbs} lbs`} />
          )}
          {order.special_instructions && (
            <Row label="Notes" value={order.special_instructions} />
          )}
          {order.total_cents != null && (
            <Row label="Total" value={formatPrice(order.total_cents)} />
          )}
        </dl>
      </div>

      {/* Review CTA for delivered orders */}
      {order.status === "delivered" && (
        <Link
          to={`/customer/review/${orderId}`}
          className="btn-primary w-full block text-center"
        >
          Rate your driver ⭐
        </Link>
      )}
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-sm text-gray-500 dark:text-gray-400 flex-shrink-0">{label}</dt>
      <dd className="text-sm text-gray-900 dark:text-gray-100 text-right">{value}</dd>
    </div>
  );
}
