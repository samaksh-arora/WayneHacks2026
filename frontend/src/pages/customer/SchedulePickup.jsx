import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import { useOrders } from "../../hooks/useOrders";
import { useAuth } from "../../hooks/useAuth";
import { supabase } from "../../lib/supabase";
import { calculatePrice, TIERS, getTierName } from "../../utils/pricing";
import { formatPrice } from "../../utils/orderHelpers";
import CheckoutForm from "../../components/customer/CheckoutForm";

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

const TIME_BLOCKS = [
  { key: "morning",   label: "Morning",   desc: "8am – 12pm", hour: 10 },
  { key: "afternoon", label: "Afternoon", desc: "12pm – 5pm", hour: 14 },
  { key: "evening",   label: "Evening",   desc: "5pm – 9pm",  hour: 18 },
];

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

const STEP_META = [
  { number: 1, label: "Address" },
  { number: 2, label: "Schedule" },
  { number: 3, label: "Details" },
  { number: 4, label: "Notes" },
  { number: 5, label: "Payment" },
];

export default function SchedulePickup() {
  const navigate = useNavigate();
  const { createOrder } = useOrders();
  const { profile } = useAuth();
  const [step, setStep] = useState(1);
  const [drivers, setDrivers] = useState([]);
  const [error, setError] = useState(null);
  const [clientSecret, setClientSecret] = useState(null);
  const [advancingToPayment, setAdvancingToPayment] = useState(false);
  const [submitting, setSubmitting] = useState(false);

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

  async function handleAdvanceToPayment() {
    if (!priceEstimate) return;
    setError(null);
    setAdvancingToPayment(true);
    try {
      const { data, error: fnError } = await supabase.functions.invoke("create-payment-intent", {
        body: { amount_cents: priceEstimate },
      });
      if (fnError) throw fnError;
      setClientSecret(data.clientSecret);
      setStep(5);
    } catch (err) {
      setError(err.message ?? "Could not initialise payment. Please try again.");
    } finally {
      setAdvancingToPayment(false);
    }
  }

  async function handlePaymentSuccess(paymentIntentId) {
    setSubmitting(true);
    setError(null);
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
        payment_status: "paid",
        stripe_payment_intent_id: paymentIntentId,
      });
      navigate("/customer");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6 py-2">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-blue-500 uppercase tracking-widest mb-1">New Order</p>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-50">Schedule a Pickup</h1>
        </div>
        <span className="text-xs text-gray-400 dark:text-gray-500">
          Step {step} of 5
        </span>
      </div>

      {/* Step indicators */}
      <div className="grid grid-cols-5 divide-x divide-gray-100 dark:divide-gray-800 border border-gray-100 dark:border-gray-800 rounded-2xl overflow-hidden">
        {STEP_META.map(({ number, label }) => (
          <div
            key={number}
            className={`p-3 flex flex-col gap-0.5 transition-colors ${
              number === step
                ? "bg-blue-50 dark:bg-blue-900/20"
                : number < step
                ? "bg-gray-50 dark:bg-gray-900"
                : ""
            }`}
          >
            <p className={`text-xs font-semibold ${number <= step ? "text-blue-500" : "text-gray-300 dark:text-gray-600"}`}>
              {String(number).padStart(2, "0")}
            </p>
            <p className={`text-xs ${number === step ? "text-gray-900 dark:text-gray-100 font-medium" : "text-gray-400 dark:text-gray-500"}`}>
              {label}
            </p>
          </div>
        ))}
      </div>

      {error && (
        <div className="px-4 py-3 rounded-2xl bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* Step 1: Address */}
      {step === 1 && (
        <div className="space-y-4">
          <p className="text-xs text-blue-500 uppercase tracking-widest">Address</p>
          <div className="divide-y divide-gray-100 dark:divide-gray-800 border border-gray-100 dark:border-gray-800 rounded-2xl overflow-hidden">
            <div className="p-5 space-y-2">
              <label className="label">Pickup address</label>
              <input
                type="text"
                value={form.pickup_address}
                onChange={(e) => update("pickup_address", e.target.value)}
                placeholder="123 Main St, Apt 4B"
                className="input-base"
              />
            </div>
            <div className="px-5 py-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Same dropoff address</p>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">Deliver back to the pickup address</p>
              </div>
              <Toggle value={form.same_dropoff} onChange={(v) => update("same_dropoff", v)} />
            </div>
            {!form.same_dropoff && (
              <div className="p-5 space-y-2">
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
        </div>
      )}

      {/* Step 2: Schedule */}
      {step === 2 && (
        <div className="space-y-4">
          <p className="text-xs text-blue-500 uppercase tracking-widest">Schedule</p>
          <div className="divide-y divide-gray-100 dark:divide-gray-800 border border-gray-100 dark:border-gray-800 rounded-2xl overflow-hidden">
            <div className="p-5 space-y-2">
              <label className="label">Pickup date</label>
              <input
                type="date"
                value={form.pickup_date}
                min={new Date().toISOString().split("T")[0]}
                onChange={(e) => update("pickup_date", e.target.value)}
                className="input-base"
              />
            </div>
            <div className="p-5 space-y-3">
              <label className="label">Time window</label>
              <div className="grid grid-cols-3 gap-2">
                {TIME_BLOCKS.map(({ key, label, desc }) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => update("time_block", key)}
                    className={`py-4 rounded-2xl flex flex-col items-center gap-0.5 text-sm font-medium border-2 transition-all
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
        </div>
      )}

      {/* Step 3: Details */}
      {step === 3 && (
        <div className="space-y-4">
          <p className="text-xs text-blue-500 uppercase tracking-widest">Details</p>
          <div className="divide-y divide-gray-100 dark:divide-gray-800 border border-gray-100 dark:border-gray-800 rounded-2xl overflow-hidden">
            <div className="p-5 space-y-2">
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
            <div className="p-5 space-y-2">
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
            <div className="px-5 py-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Rush order</p>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">+$0.80/lb</p>
              </div>
              <Toggle value={form.is_rush} onChange={(v) => update("is_rush", v)} />
            </div>
            {priceEstimate != null && (
              <div className="px-5 py-4 flex items-center justify-between bg-blue-50 dark:bg-blue-900/20">
                <p className="text-sm text-gray-500 dark:text-gray-400">Estimated total</p>
                <p className="text-sm font-bold text-blue-500">{formatPrice(priceEstimate)}</p>
              </div>
            )}
          </div>

          {/* Driver selector */}
          {drivers.length > 0 && (
            <div className="space-y-3">
              <p className="text-xs text-blue-500 uppercase tracking-widest">Preferred Driver</p>
              <div className="divide-y divide-gray-100 dark:divide-gray-800 border border-gray-100 dark:border-gray-800 rounded-2xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => update("preferred_driver_id", null)}
                  className={`w-full flex items-center justify-between px-5 py-4 text-sm font-medium transition-colors
                    ${form.preferred_driver_id === null
                      ? "bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400"
                      : "hover:bg-gray-50 dark:hover:bg-blue-900/10 text-gray-600 dark:text-gray-400"
                    }`}
                >
                  <span>No preference</span>
                  {form.preferred_driver_id === null && (
                    <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </button>
                {drivers.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => update("preferred_driver_id", d.id)}
                    className={`w-full flex items-center gap-3 px-5 py-4 text-sm font-medium transition-colors
                      ${form.preferred_driver_id === d.id
                        ? "bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400"
                        : "hover:bg-gray-50 dark:hover:bg-blue-900/10 text-gray-600 dark:text-gray-400"
                      }`}
                  >
                    <span className="flex-1 text-left">{d.full_name}</span>
                    {form.preferred_driver_id === d.id && (
                      <svg className="w-4 h-4 text-blue-500 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </button>
                ))}
              </div>
              <p className="text-xs text-gray-400 dark:text-gray-500 px-1">Optional — we'll assign the best available driver</p>
            </div>
          )}
        </div>
      )}

      {/* Step 4: Notes */}
      {step === 4 && (
        <div className="space-y-4">
          <p className="text-xs text-blue-500 uppercase tracking-widest">Notes</p>
          <div className="border border-gray-100 dark:border-gray-800 rounded-2xl overflow-hidden">
            <div className="p-5 space-y-2">
              <label className="label">Special instructions</label>
              <textarea
                rows={5}
                value={form.special_instructions}
                onChange={(e) => update("special_instructions", e.target.value)}
                placeholder="e.g. Please use unscented detergent. Ring doorbell twice."
                className="input-base resize-none"
              />
              <p className="text-xs text-gray-400 dark:text-gray-500">Optional — your driver will see this.</p>
            </div>
          </div>

          {/* Order summary before payment */}
          {priceEstimate != null && (
            <div className="border border-gray-100 dark:border-gray-800 rounded-2xl divide-y divide-gray-100 dark:divide-gray-800">
              <div className="px-5 py-3 flex justify-between text-sm">
                <span className="text-gray-500 dark:text-gray-400">Service</span>
                <span className="font-medium text-gray-900 dark:text-gray-100">{getTierName(form.tier)}{form.is_rush ? " · Rush" : ""}</span>
              </div>
              <div className="px-5 py-3 flex justify-between text-sm">
                <span className="text-gray-500 dark:text-gray-400">Weight</span>
                <span className="font-medium text-gray-900 dark:text-gray-100">{weightNum} lbs</span>
              </div>
              <div className="px-5 py-3 flex justify-between text-sm font-bold">
                <span className="text-gray-700 dark:text-gray-300">Total</span>
                <span className="text-blue-500">{formatPrice(priceEstimate)}</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Step 5: Payment */}
      {step === 5 && clientSecret && (
        <div className="space-y-4">
          <p className="text-xs text-blue-500 uppercase tracking-widest">Payment</p>
          <Elements
            stripe={stripePromise}
            options={{
              clientSecret,
              appearance: {
                theme: document.documentElement.classList.contains("dark") ? "night" : "stripe",
                variables: { colorPrimary: "#3b82f6" },
              },
            }}
          >
            <CheckoutForm
              amount={priceEstimate}
              onSuccess={handlePaymentSuccess}
              onError={setError}
            />
          </Elements>
          {submitting && (
            <p className="text-sm text-center text-gray-500 dark:text-gray-400">
              Saving your order…
            </p>
          )}
        </div>
      )}

      {/* Navigation — hidden on step 5 (CheckoutForm owns its submit button) */}
      {step < 5 && (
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
              disabled={!canAdvance() || !priceEstimate || advancingToPayment}
              onClick={handleAdvanceToPayment}
              className="btn-primary flex-1"
            >
              {advancingToPayment ? "Loading…" : "Continue to Payment"}
            </button>
          )}
        </div>
      )}

      {/* Back button on step 5 */}
      {step === 5 && (
        <button
          type="button"
          onClick={() => { setStep(4); setClientSecret(null); setError(null); }}
          className="btn-secondary w-full"
        >
          Back
        </button>
      )}
    </div>
  );
}
