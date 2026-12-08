import { useOutletContext } from "react-router-dom";
import { Zap } from "lucide-react";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import { formatOrderId } from "../../utils/orderHelpers";
import {
  isIncoming,
  isSameLocalDay,
  formatTime,
  tierLabel,
  weightLabel,
} from "./partnerHelpers";

function formatShortDay(ts) {
  return new Date(ts).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

function IncomingRow({ order, showDay }) {
  const onTheWay = order.status === "picked_up";
  return (
    <div className="px-5 py-4 flex gap-4">
      <div className="w-20 flex-shrink-0">
        <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
          {showDay ? formatShortDay(order.pickup_time) : formatTime(order.pickup_time)}
        </p>
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
          {showDay ? formatTime(order.pickup_time) : "pickup"}
        </p>
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="font-semibold text-gray-900 dark:text-gray-100">{formatOrderId(order.id)}</p>
          <span
            className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
              onTheWay
                ? "bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-400"
                : "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
            }`}
          >
            {onTheWay ? "On the way" : "Pickup booked"}
          </span>
          {order.is_rush && (
            <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400">
              <Zap size={11} /> Rush
            </span>
          )}
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          {weightLabel(order.weight_lbs)} · {tierLabel(order.tier)}
        </p>
        {order.special_instructions ? (
          <p className="text-sm text-gray-600 dark:text-gray-300 mt-2 bg-gray-50 dark:bg-gray-800/60 rounded-xl px-3 py-2">
            {order.special_instructions}
          </p>
        ) : (
          <p className="text-xs text-gray-400 dark:text-gray-600 mt-2">No notes</p>
        )}
      </div>
    </div>
  );
}

export default function PartnerToday() {
  const { orders, loading } = useOutletContext();

  if (loading) return <LoadingSpinner />;

  const byPickup = (a, b) => new Date(a.pickup_time) - new Date(b.pickup_time);
  const incoming = orders.filter(isIncoming);
  const today = incoming.filter((o) => isSameLocalDay(o.pickup_time)).sort(byPickup);
  const later = incoming
    .filter((o) => !isSameLocalDay(o.pickup_time) && new Date(o.pickup_time) > new Date())
    .sort(byPickup);
  const todayLbs = today.reduce((sum, o) => sum + (Number(o.weight_lbs) || 0), 0);
  const rushCount = today.filter((o) => o.is_rush).length;
  const inShop = orders.filter((o) => o.status === "at_laundromat").length;

  return (
    <div className="space-y-8 py-2">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-blue-500 uppercase tracking-widest mb-1">Today</p>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-50">Incoming orders</h1>
        </div>
        <p className="text-xs text-gray-400 dark:text-gray-500 text-right">
          {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-y sm:divide-y-0 divide-gray-100 dark:divide-gray-800 border border-gray-100 dark:border-gray-800 rounded-2xl overflow-hidden bg-white dark:bg-gray-900">
        {[
          { label: "Arriving today", value: today.length },
          { label: "Est. pounds today", value: todayLbs ? `${todayLbs} lbs` : "0 lbs" },
          { label: "Rush today", value: rushCount },
          { label: "In the shop now", value: inShop },
        ].map(({ label, value }) => (
          <div key={label} className="p-4 flex flex-col gap-1">
            <p className="text-xs text-gray-400 dark:text-gray-500">{label}</p>
            <p className="text-xl font-bold text-blue-500">{value}</p>
          </div>
        ))}
      </div>

      <section className="space-y-3">
        <p className="text-xs text-blue-500 uppercase tracking-widest">Arriving today</p>
        {today.length === 0 ? (
          <div className="card-bordered px-5 py-6 text-sm text-gray-500 dark:text-gray-400">
            No pickups booked for today.
          </div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-800 card-bordered overflow-hidden">
            {today.map((o) => (
              <IncomingRow key={o.id} order={o} />
            ))}
          </div>
        )}
      </section>

      {later.length > 0 && (
        <section className="space-y-3">
          <p className="text-xs text-blue-500 uppercase tracking-widest">Coming up</p>
          <div className="divide-y divide-gray-100 dark:divide-gray-800 card-bordered overflow-hidden">
            {later.slice(0, 5).map((o) => (
              <IncomingRow key={o.id} order={o} showDay />
            ))}
          </div>
        </section>
      )}

      <p className="text-xs text-gray-400 dark:text-gray-500">
        Weights are the customer's estimate from booking, not a scale reading.
        Customer names and addresses are left out on purpose: the shop only needs the bag.
      </p>
    </div>
  );
}
