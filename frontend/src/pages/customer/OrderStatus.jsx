import { useParams } from "react-router-dom";
import { useRealtimeOrder } from "../../hooks/useRealtimeOrder";
import LiveTracker from "../../components/customer/LiveTracker";
import OrderQRCode from "../../components/customer/OrderQRCode";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import { formatOrderId, formatPrice } from "../../utils/orderHelpers";

export default function OrderStatus() {
  const { orderId } = useParams();
  const { order, loading } = useRealtimeOrder(orderId);

  if (loading) return <LoadingSpinner />;
  if (!order) return <p className="text-sm text-gray-500">Order not found.</p>;

  const pickupDate = new Date(order.pickup_time).toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">
          {formatOrderId(order.id)}
        </h1>
        <p className="text-sm text-gray-500 mt-1">{pickupDate}</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-2 text-sm">
        <div>
          <span className="text-gray-500">Pickup: </span>
          <span className="text-gray-800">{order.pickup_address}</span>
        </div>
        <div>
          <span className="text-gray-500">Delivery: </span>
          <span className="text-gray-800">{order.delivery_address}</span>
        </div>
        {order.total_cents != null && (
          <div>
            <span className="text-gray-500">Price: </span>
            <span className="text-gray-800 font-medium">
              {formatPrice(order.total_cents)}
            </span>
          </div>
        )}
        {order.special_instructions && (
          <div>
            <span className="text-gray-500">Notes: </span>
            <span className="text-gray-800">{order.special_instructions}</span>
          </div>
        )}
      </div>

      <LiveTracker orderId={orderId} />

      <OrderQRCode order={order} />
    </div>
  );
}
