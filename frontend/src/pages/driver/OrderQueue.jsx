import { useNavigate } from "react-router-dom";
import { useOrders } from "../../hooks/useOrders";
import OrderQueueCard from "../../components/driver/OrderQueueCard";
import { calculatePrice } from "../../utils/pricing";
import LoadingSpinner from "../../components/shared/LoadingSpinner";

export default function OrderQueue() {
  const { orders, loading, acceptOrder } = useOrders();
  const navigate = useNavigate();

  const queue = orders.filter((o) => o.status === "scheduled" && !o.driver_id);

  async function handleAccept(orderId, weightNum) {
    const order = orders.find((o) => o.id === orderId);
    const priceCents = calculatePrice(weightNum, order?.tier ?? "standard", order?.is_rush ?? false);
    await acceptOrder(orderId, priceCents);
    navigate(`/driver/order/${orderId}`);
  }

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="page-heading">Order Queue</h1>
        <p className="page-subheading">Available pickups near you.</p>
      </div>

      {queue.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-4xl mb-3">😴</p>
          <p className="text-gray-500 dark:text-gray-400 font-medium">No orders right now</p>
          <p className="text-sm text-gray-400 dark:text-gray-600 mt-1">Check back soon</p>
        </div>
      ) : (
        <div className="space-y-4">
          {queue.map((order) => (
            <OrderQueueCard key={order.id} order={order} onAccept={handleAccept} />
          ))}
        </div>
      )}
    </div>
  );
}
