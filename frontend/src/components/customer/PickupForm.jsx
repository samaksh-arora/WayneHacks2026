import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useOrders } from "../../hooks/useOrders";
import { calculatePrice, TIERS, getTierName } from "../../utils/pricing";
import { formatPrice } from "../../utils/orderHelpers";

const DEFAULT_TIER = "one_time";

export default function PickupForm() {
  const { createOrder } = useOrders();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    pickup_address: "",
    delivery_address: "",
    pickup_time: "",
    weight_lbs: "",
    tier: DEFAULT_TIER,
    is_rush: false,
    special_instructions: "",
  });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
  }

  const weightNum = parseFloat(form.weight_lbs);
  const priceEstimate =
    weightNum > 0
      ? calculatePrice(weightNum, form.tier, form.is_rush)
      : null;

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await createOrder({
        pickup_address: form.pickup_address,
        delivery_address: form.delivery_address,
        pickup_time: new Date(form.pickup_time).toISOString(),
        special_instructions: form.special_instructions || null,
        weight_lbs: weightNum || null,
        tier: form.tier,
        is_rush: form.is_rush,
        total_cents: priceEstimate,
      });
      navigate("/customer");
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-lg">
      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">
          {error}
        </p>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Pickup address
        </label>
        <input
          name="pickup_address"
          type="text"
          required
          value={form.pickup_address}
          onChange={handleChange}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Delivery address
        </label>
        <input
          name="delivery_address"
          type="text"
          required
          value={form.delivery_address}
          onChange={handleChange}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Pickup date &amp; time
        </label>
        <input
          name="pickup_time"
          type="datetime-local"
          required
          value={form.pickup_time}
          onChange={handleChange}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Estimated weight (lbs)
        </label>
        <input
          name="weight_lbs"
          type="number"
          min="1"
          step="0.5"
          required
          value={form.weight_lbs}
          onChange={handleChange}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Service tier
        </label>
        <select
          name="tier"
          value={form.tier}
          onChange={handleChange}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {Object.keys(TIERS).map((key) => (
            <option key={key} value={key}>
              {getTierName(key)} — ${TIERS[key].ratePerLb.toFixed(2)}/lb
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-2">
        <input
          id="is_rush"
          name="is_rush"
          type="checkbox"
          checked={form.is_rush}
          onChange={handleChange}
          className="h-4 w-4 text-blue-600 border-gray-300 rounded"
        />
        <label htmlFor="is_rush" className="text-sm text-gray-700">
          Rush (+$0.80/lb)
        </label>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Special instructions
        </label>
        <textarea
          name="special_instructions"
          rows={3}
          value={form.special_instructions}
          onChange={handleChange}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {priceEstimate != null && (
        <p className="text-sm font-medium text-blue-700">
          Estimated price: {formatPrice(priceEstimate)}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-blue-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
      >
        {loading ? "Scheduling..." : "Schedule pickup"}
      </button>
    </form>
  );
}
