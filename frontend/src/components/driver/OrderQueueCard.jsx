import { useState } from "react";
import { calculatePrice } from "../../utils/pricing";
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

export default function OrderQueueCard({ order, onAccept }) {
  const [weight, setWeight] = useState(order?.weight_lbs ? String(order.weight_lbs) : "");
  const [submitting, setSubmitting] = useState(false);

  const weightNum = parseFloat(weight);
  const valid = !isNaN(weightNum) && weightNum > 0;
  const price = valid && order?.tier
    ? calculatePrice(weightNum, order.tier, order.is_rush ?? false)
    : null;

  async function handleAccept() {
    if (!valid || submitting) return;
    setSubmitting(true);
    try {
      await onAccept?.(order.id, weightNum);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="card-bordered p-5 space-y-4">
      {/* Customer + address */}
      <div>
        <p className="font-semibold text-gray-900 dark:text-gray-100 text-lg">
          {order?.customer_name ?? "Customer"}
        </p>
        <p className="text-sm text-gray-500 dark:text-gray-400">{order?.pickup_address ?? "—"}</p>
        <p className="text-sm text-gray-400 dark:text-gray-600">{formatPickupTime(order?.pickup_time)}</p>
        {order?.special_instructions && (
          <p className="text-sm text-gray-400 dark:text-gray-600 italic mt-1">
            "{order.special_instructions}"
          </p>
        )}
      </div>

      {/* Weight entry */}
      <div>
        <label className="label">Weigh the bag (lbs)</label>
        <div className="flex items-center gap-3">
          <input
            type="number"
            min="0.1"
            step="0.1"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            placeholder="0.0"
            className="input-base text-2xl font-bold text-right flex-1"
          />
          <span className="text-gray-400 dark:text-gray-600 font-medium text-lg">lbs</span>
        </div>
        {price != null && (
          <p className="text-right text-blue-500 font-semibold mt-2">
            {formatPrice(price)}
          </p>
        )}
      </div>

      {/* Accept button */}
      <button
        onClick={handleAccept}
        disabled={!valid || submitting}
        className="btn-primary w-full"
      >
        {submitting ? "Accepting…" : "Accept Order"}
      </button>
    </div>
  );
}
