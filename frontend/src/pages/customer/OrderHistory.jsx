import { useOrders } from "../../hooks/useOrders";
import OrderCard from "../../components/customer/OrderCard";
import LoadingSpinner from "../../components/shared/LoadingSpinner";

export default function OrderHistory() {
  const { orders, loading } = useOrders();

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="page-heading">Your Orders</h1>
        <p className="page-subheading">Everything in one place.</p>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-4xl mb-3">🧺</p>
          <p className="text-gray-500 dark:text-gray-400">No orders yet.</p>
        </div>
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
