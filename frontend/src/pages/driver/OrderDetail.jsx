import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useOrders } from "../../hooks/useOrders";
import OrderTimeline from "../../components/shared/OrderTimeline";
import StatusUpdater from "../../components/driver/StatusUpdater";
import QRScanner from "../../components/driver/QRScanner";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import { formatPrice } from "../../utils/orderHelpers";

function formatPickupTime(ts) {
  if (!ts) return "—";
  const d = new Date(ts);
  const now = new Date();
  const isToday = d.toDateString() === now.toDateString();
  const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  if (isToday) return `Today, ${time}`;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" }) + `, ${time}`;
}

export default function DriverOrderDetail() {
  const { orderId } = useParams();
  const { orders, loading, updateOrderStatus } = useOrders();
  const navigate = useNavigate();
  const [scannerOpen, setScannerOpen] = useState(false);

  const order = orders.find((o) => o.id === orderId);

  if (loading) return <LoadingSpinner />;

  if (!order) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-500 dark:text-gray-400">Order not found.</p>
        <button
          onClick={() => navigate("/driver")}
          className="mt-4 text-blue-500 text-sm font-medium hover:underline"
        >
          Back to dashboard
        </button>
      </div>
    );
  }

  async function handleStatusUpdate(id, status) {
    await updateOrderStatus(id, status);
  }

  if (scannerOpen) {
    return (
      <QRScanner
        onMatch={() => setScannerOpen(false)}
        onCancel={() => setScannerOpen(false)}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <button
          onClick={() => navigate("/driver")}
          className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
        >
          ← Back to dashboard
        </button>
        <h1 className="page-heading mt-3">
          {order.customer_name ?? "Customer"}
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-0.5">{order.pickup_address}</p>
      </div>

      {/* Timeline */}
      <div className="card-bordered p-5">
        <OrderTimeline currentStatus={order.status} />
      </div>

      {/* Status action button */}
      <StatusUpdater order={order} onUpdateStatus={handleStatusUpdate} />

      {/* QR scanner — shown for scheduled orders (before pickup confirmed) */}
      {order.status === "scheduled" && (
        <button
          onClick={() => setScannerOpen(true)}
          className="btn-secondary w-full"
        >
          Scan Customer QR Code 📷
        </button>
      )}

      {/* Order info */}
      <div className="card-bordered p-5">
        <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-4">Order Info</h2>
        <dl className="space-y-3">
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
