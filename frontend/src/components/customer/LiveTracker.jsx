import { useRealtimeOrder } from "../../hooks/useRealtimeOrder";
import LoadingSpinner from "../shared/LoadingSpinner";
import OrderTimeline from "../shared/OrderTimeline";

export default function LiveTracker({ orderId }) {
  const { order, statusHistory, loading } = useRealtimeOrder(orderId);

  if (loading) return <LoadingSpinner />;
  if (!order) return <p className="text-sm text-gray-500">Order not found.</p>;

  return (
    <OrderTimeline history={statusHistory} currentStatus={order.status} />
  );
}
