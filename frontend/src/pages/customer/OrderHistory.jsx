import { useOrders } from "../../hooks/useOrders";
import OrderCard from "../../components/customer/OrderCard";
import LoadingSpinner from "../../components/shared/LoadingSpinner";

export default function OrderHistory() {
  const { orders, loading } = useOrders();

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <h1 className="text-xl font-bold text-gray-900 mb-6">Order History</h1>

      {orders.length === 0 ? (
        <p className="text-sm text-gray-500">No orders yet.</p>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      )}
    </div>
  );
}
