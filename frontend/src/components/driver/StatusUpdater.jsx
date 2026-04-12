import { useState } from "react";
import { getNextStatus } from "../../utils/orderHelpers";

const BUTTON_LABEL = {
  scheduled: "Confirm Pickup 🚗",
  picked_up: "Drop at Laundromat 🧺",
  at_laundromat: "Mark as Ready ✨",
  out_for_delivery: "Mark as Delivered 🏠",
  delivered: "Order Complete ✓",
};

const BUTTON_COLOR = {
  scheduled: "bg-blue-500 hover:bg-blue-600",
  picked_up: "bg-indigo-500 hover:bg-indigo-600",
  at_laundromat: "bg-blue-500 hover:bg-blue-600",
  out_for_delivery: "bg-green-500 hover:bg-green-600",
  delivered: "bg-gray-200 dark:bg-gray-800",
};

export default function StatusUpdater({ order, onUpdateStatus }) {
  const [updating, setUpdating] = useState(false);

  const current = order?.status ?? "scheduled";
  const next = getNextStatus(current);
  const isDone = !next;
  const label = BUTTON_LABEL[current] ?? "Update Status";
  const colorClass = BUTTON_COLOR[current] ?? "bg-blue-500 hover:bg-blue-600";

  async function handlePress() {
    if (isDone || updating) return;
    setUpdating(true);
    try {
      await onUpdateStatus?.(order.id, next);
    } finally {
      setUpdating(false);
    }
  }

  return (
    <button
      onClick={handlePress}
      disabled={isDone || updating}
      className={`w-full py-5 rounded-2xl font-bold text-lg transition-all
        ${isDone
          ? "bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-600 cursor-default"
          : `${colorClass} text-white shadow-lg active:scale-[0.98] disabled:opacity-60`
        }`}
    >
      {updating ? "Updating…" : label}
    </button>
  );
}
