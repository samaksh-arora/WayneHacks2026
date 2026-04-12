import { useRealtimeOrder } from "../../hooks/useRealtimeOrder";
import LoadingSpinner from "../shared/LoadingSpinner";
import OrderTimeline from "../shared/OrderTimeline";

export default function LiveTracker({ orderId }) {
  const { order, loading } = useRealtimeOrder(orderId);

  if (loading) return <LoadingSpinner fullScreen={false} />;
  if (!order) return <p className="text-sm text-gray-500 dark:text-gray-400">Order not found.</p>;

  return <OrderTimeline currentStatus={order.status} />;
}
