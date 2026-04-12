import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useOrders } from "../../hooks/useOrders";
import { useAuth } from "../../hooks/useAuth";
import { supabase } from "../../lib/supabase";
import { calculatePrice, TIERS, getTierName } from "../../utils/pricing";
import { formatPrice } from "../../utils/orderHelpers";

const TIME_BLOCKS = [
  { key: "morning", label: "Morning", desc: "8am – 12pm", hour: 10 },
  { key: "afternoon", label: "Afternoon", desc: "12pm – 5pm", hour: 14 },
  { key: "evening", label: "Evening", desc: "5pm – 9pm", hour: 18 },
];

// Deterministic mock rating from driver UUID
function mockRating(id) {
  const n = id ? parseInt(id.replace(/-/g, "").slice(0, 8), 16) : 0;
  return Math.round(((n % 15) + 35)) / 10; // 3.5 – 5.0
}

function Stars({ rating }) {
  return (
    <span className="text-yellow-400 text-sm">
      {"★".repeat(Math.round(rating))}
      {"☆".repeat(5 - Math.round(rating))}
    </span>
  );
}

// Progress bar
function ProgressBar({ step, total }) {
  return (
    <div className="flex gap-1.5 mb-8">
      {Array.from({ length: total }, (_, i) => (
        <div
          key={i}
          className={`h-1 flex-1 rounded-full transition-colors ${
            i < step ? "bg-blue-500" : "bg-gray-200 dark:bg-gray-700"
          }`}
        />
      ))}
    </div>
  );
}

// Toggle switch
function Toggle({ value, onChange }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!value)}
      className={`relative w-12 h-6 rounded-full transition-colors flex-shrink-0
        ${value ? "bg-blue-500" : "bg-gray-200 dark:bg-gray-700"}`}
    >
      <div
        className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform
          ${value ? "translate-x-6" : "translate-x-0.5"}`}
      />
    </button>
  );
}

export default function SchedulePickup() {
  const navigate = useNavigate();
  const { createOrder } = useOrders();
  const { profile } = useAuth();
  const [step, setStep] = useState(1);
  const [drivers, setDrivers] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const [form, setForm] = useState({
    pickup_address: profile?.address ?? "",
    same_dropoff: true,
    delivery_address: "",
    pickup_date: "",
    time_block: "",
    weight_lbs: "",
    tier: "standard",
    is_rush: false,
    preferred_driver_id: null,
    special_instructions: "",
  });

  useEffect(() => {
    supabase
      .from("profiles")
      .select("id, full_name")
      .eq("role", "driver")
      .then(({ data }) => setDrivers(data ?? []));
  }, []);

  const weightNum = parseFloat(form.weight_lbs);
  const priceEstimate =
    weightNum > 0 ? calculatePrice(weightNum, form.tier, form.is_rush) : null;

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function buildPickupTime() {
    if (!form.pickup_date || !form.time_block) return null;
    const block = TIME_BLOCKS.find((b) => b.key === form.time_block);
    const dt = new Date(`${form.pickup_date}T${String(block.hour).padStart(2, "0")}:00:00`);
    return dt.toISOString();
  }

  function canAdvance() {
    if (step === 1) return form.pickup_address.trim().length > 0 && (form.same_dropoff || form.delivery_address.trim().length > 0);
    if (step === 2) return form.pickup_date && form.time_block;
    if (step === 3) return weightNum > 0;
    return true;
  }

  async function handleSubmit() {
    setError(null);
    setSubmitting(true);
    try {
      await createOrder({
        pickup_address: form.pickup_address,
        delivery_address: form.same_dropoff ? form.pickup_address : form.delivery_address,
        pickup_time: buildPickupTime(),
        weight_lbs: weightNum || null,
        tier: form.tier,
        is_rush: form.is_rush,
        special_instructions: form.special_instructions || null,
        total_cents: priceEstimate,
      });
      navigate("/customer");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-2">
      <div className="mb-2">
        <h1 className="page-heading">Schedule a Pickup</h1>
        <p className="page-subheading">Just a few quick details.</p>
      </div>

      <ProgressBar step={step} total={4} />

      {error && (
        <div className="px-4 py-3 rounded-2xl bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* Step 1: Address */}
      {step === 1 && (
        <div className="card-bordered p-5 space-y-4">
          <h2 className="font-semibold text-gray-900 dark:text-gray-100">Address</h2>
          <div>
            <label className="label">Pickup address</label>
            <input
              type="text"
              value={form.pickup_address}
              onChange={(e) => update("pickup_address", e.target.value)}
              placeholder="123 Main St, Apt 4B"
              className="input-base"
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Same dropoff address</p>
              <p className="text-xs text-gray-400 dark:text-gray-500">Deliver back to the pickup address</p>
            </div>
            <Toggle value={form.same_dropoff} onChange={(v) => update("same_dropoff", v)} />
          </div>
          {!form.same_dropoff && (
            <div>
              <label className="label">Dropoff address</label>
              <input
                type="text"
                value={form.delivery_address}
                onChange={(e) => update("delivery_address", e.target.value)}
                placeholder="456 Other St"
                className="input-base"
              />
            </div>
          )}
        </div>
      )}

      {/* Step 2: Schedule */}
      {step === 2 && (
        <div className="card-bordered p-5 space-y-4">
          <h2 className="font-semibold text-gray-900 dark:text-gray-100">Schedule</h2>
          <div>
            <label className="label">Pickup date</label>
            <input
              type="date"
              value={form.pickup_date}
              min={new Date().toISOString().split("T")[0]}
              onChange={(e) => update("pickup_date", e.target.value)}
              className="input-base"
            />
          </div>
          <div>
            <label className="label">Time window</label>
            <div className="grid grid-cols-3 gap-2">
              {TIME_BLOCKS.map(({ key, label, desc }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => update("time_block", key)}
                  className={`py-3 rounded-2xl flex flex-col items-center gap-0.5 text-sm font-medium border-2 transition-all
                    ${form.time_block === key
                      ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400"
                      : "border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-400 hover:border-gray-200 dark:hover:border-gray-700"
                    }`}
                >
                  <span className="font-semibold">{label}</span>
                  <span className="text-xs opacity-70">{desc}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Details */}
      {step === 3 && (
        <div className="space-y-4">
          <div className="card-bordered p-5 space-y-4">
            <h2 className="font-semibold text-gray-900 dark:text-gray-100">Details</h2>
            <div>
              <label className="label">Estimated weight (lbs)</label>
              <input
                type="number"
                min="1"
                step="0.5"
                value={form.weight_lbs}
                onChange={(e) => update("weight_lbs", e.target.value)}
                placeholder="e.g. 12"
                className="input-base"
              />
            </div>
            <div>
              <label className="label">Service tier</label>
              <select
                value={form.tier}
                onChange={(e) => update("tier", e.target.value)}
                className="input-base"
              >
                {Object.keys(TIERS).map((key) => (
                  <option key={key} value={key}>
                    {getTierName(key)} — ${TIERS[key].ratePerLb.toFixed(2)}/lb
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Rush order</p>
                <p className="text-xs text-gray-400 dark:text-gray-500">+$0.80/lb</p>
              </div>
              <Toggle value={form.is_rush} onChange={(v) => update("is_rush", v)} />
            </div>
            {priceEstimate != null && (
              <div className="px-4 py-3 bg-blue-50 dark:bg-blue-900/20 rounded-2xl">
                <p className="text-sm text-blue-600 dark:text-blue-400 font-semibold">
                  Estimated total: {formatPrice(priceEstimate)}
                </p>
              </div>
            )}
          </div>

          {/* Driver selector */}
          {drivers.length > 0 && (
            <div className="card-bordered p-5 space-y-3">
              <h2 className="font-semibold text-gray-900 dark:text-gray-100">Preferred Driver</h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">Optional — we'll assign the best available driver</p>
              <button
                type="button"
                onClick={() => update("preferred_driver_id", null)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors
                  ${form.preferred_driver_id === null
                    ? "bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400"
                    : "bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                  }`}
              >
                <span className="text-lg">🎲</span>
                No preference
                {form.preferred_driver_id === null && <span className="ml-auto text-blue-500">✓</span>}
              </button>
              {drivers.map((d) => {
                const rating = mockRating(d.id);
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => update("preferred_driver_id", d.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors
                      ${form.preferred_driver_id === d.id
                        ? "bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400"
                        : "bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                      }`}
                  >
                    <span className="text-lg">🚗</span>
                    <span className="flex-1 text-left">{d.full_name}</span>
                    <Stars rating={rating} />
                    <span className="text-xs text-gray-500">{rating.toFixed(1)}</span>
                    {form.preferred_driver_id === d.id && <span className="text-blue-500">✓</span>}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Step 4: Notes */}
      {step === 4 && (
        <div className="card-bordered p-5 space-y-4">
          <h2 className="font-semibold text-gray-900 dark:text-gray-100">Notes</h2>
          <div>
            <label className="label">Special instructions</label>
            <textarea
              rows={4}
              value={form.special_instructions}
              onChange={(e) => update("special_instructions", e.target.value)}
              placeholder="e.g. Please use unscented detergent. Ring doorbell twice."
              className="input-base resize-none"
            />
          </div>
          <p className="text-xs text-gray-400 dark:text-gray-600">Optional — your driver will see this.</p>
        </div>
      )}

      {/* Navigation buttons */}
      <div className="flex gap-3 pt-2">
        {step > 1 && (
          <button
            type="button"
            onClick={() => setStep((s) => s - 1)}
            className="btn-secondary flex-1"
          >
            Back
          </button>
        )}
        {step < 4 ? (
          <button
            type="button"
            disabled={!canAdvance()}
            onClick={() => setStep((s) => s + 1)}
            className="btn-primary flex-1"
          >
            Continue
          </button>
        ) : (
          <button
            type="button"
            disabled={submitting}
            onClick={handleSubmit}
            className="btn-primary flex-1"
          >
            {submitting ? "Scheduling…" : "Schedule Pickup 🧺"}
          </button>
        )}
      </div>
    </div>
  );
}
