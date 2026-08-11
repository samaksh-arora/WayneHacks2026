import { useState } from "react";
import { PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { formatPrice } from "../../utils/orderHelpers";

/**
 * Rendered inside a Stripe <Elements> provider.
 * Calls onSuccess(paymentIntentId) when the payment is confirmed,
 * or onError(message) on failure.
 */
export default function CheckoutForm({ amount, onSuccess, onError }) {
  const stripe = useStripe();
  const elements = useElements();
  const [processing, setProcessing] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!stripe || !elements || processing) return;

    setProcessing(true);
    onError(null);

    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        // Fallback URL if 3DS redirect is required
        return_url: `${window.location.origin}/customer`,
      },
      redirect: "if_required",
    });

    if (error) {
      onError(error.message);
      setProcessing(false);
    } else if (paymentIntent?.status === "succeeded") {
      onSuccess(paymentIntent.id);
    } else {
      onError("Payment did not complete. Please try again.");
      setProcessing(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="border border-gray-100 dark:border-gray-800 rounded-2xl p-5 bg-white dark:bg-gray-900">
        <PaymentElement
          options={{
            layout: "tabs",
          }}
        />
      </div>

      <div className="px-1 space-y-1">
        <div className="flex justify-between text-sm">
          <span className="text-gray-500 dark:text-gray-400">Total charged today</span>
          <span className="font-bold text-gray-900 dark:text-gray-50">{formatPrice(amount)}</span>
        </div>
        <p className="text-xs text-gray-400 dark:text-gray-500">
          Payments are processed securely by Stripe. We never store your card details.
        </p>
      </div>

      <button
        type="submit"
        disabled={!stripe || processing}
        className="btn-primary w-full"
      >
        {processing ? "Processing…" : `Pay ${formatPrice(amount)} & Schedule`}
      </button>
    </form>
  );
}
