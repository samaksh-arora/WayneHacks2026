import { Link } from "react-router-dom";
import { useOrders } from "../../hooks/useOrders";
import OrderCard from "../../components/customer/OrderCard";
import LoadingSpinner from "../../components/shared/LoadingSpinner";

export default function CustomerDashboard() {
  const { orders, loading } = useOrders();

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-gray-900">My Orders</h1>
        <Link
          to="/customer/schedule"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          New Pickup
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-gray-500 mb-4">No orders yet.</p>
          <Link
            to="/customer/schedule"
            className="text-blue-600 text-sm font-medium hover:underline"
          >
            Schedule your first pickup
          </Link>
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
