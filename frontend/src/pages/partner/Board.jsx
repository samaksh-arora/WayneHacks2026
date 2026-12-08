import { useOutletContext } from "react-router-dom";
import { Zap } from "lucide-react";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import { formatOrderId } from "../../utils/orderHelpers";
import {
  BOARD_STAGES,
  LOCAL_NEXT,
  boardStage,
  formatDayTime,
  tierLabel,
  weightLabel,
} from "./partnerHelpers";

const STAGE_DOT = {
  incoming: "bg-blue-500",
  washing: "bg-purple-500",
  drying: "bg-orange-400",
  folded: "bg-teal-500",
  ready: "bg-amber-500",
};

function BoardCard({ order, stage, onMove }) {
  const next = LOCAL_NEXT[stage];
  const nextLabel = BOARD_STAGES.find((s) => s.key === next)?.label;
  return (
    <div className="card-bordered p-4 space-y-2">
      <div className="flex items-center justify-between gap-x-2 gap-y-1 flex-wrap">
        <p className="font-semibold text-gray-900 dark:text-gray-100 whitespace-nowrap">{formatOrderId(order.id)}</p>
        {order.is_rush && (
          <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400">
            <Zap size={11} /> Rush
          </span>
        )}
      </div>
      <p className="text-sm text-gray-500 dark:text-gray-400">
        {weightLabel(order.weight_lbs)} · {tierLabel(order.tier)}
      </p>
      {stage === "incoming" && (
        <p className="text-xs text-gray-400 dark:text-gray-500">
          {order.status === "picked_up" ? "On the way" : "Pickup"}: {formatDayTime(order.pickup_time)}
        </p>
      )}
      {order.special_instructions && (
        <div className="text-xs text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-800/60 rounded-lg px-2.5 py-1.5">
          <p className="line-clamp-2">{order.special_instructions}</p>
        </div>
      )}
      {next && (
        <button
          type="button"
          onClick={() => onMove(order.id, next)}
          className="w-full text-xs font-semibold py-2 rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 transition-colors"
        >
          Move to {nextLabel}
        </button>
      )}
      {stage === "folded" && (
        <p className="text-xs text-gray-400 dark:text-gray-500">Waiting for the driver</p>
      )}
    </div>
  );
}

export default function PartnerBoard() {
  const { orders, loading, stageOverrides, setLocalStage, resetLocalStages } = useOutletContext();

  if (loading) return <LoadingSpinner />;

  const columns = BOARD_STAGES.map((stage) => ({
    ...stage,
    orders: orders
      .filter((o) => boardStage(o, stageOverrides) === stage.key)
      .sort((a, b) => new Date(a.pickup_time) - new Date(b.pickup_time)),
  }));
  const hasOverrides = Object.keys(stageOverrides).length > 0;

  return (
    <div className="space-y-6 py-2">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs text-blue-500 uppercase tracking-widest mb-1">Board</p>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-50">Orders by stage</h1>
        </div>
        {hasOverrides && (
          <button
            type="button"
            onClick={resetLocalStages}
            className="text-xs font-medium text-blue-500 hover:text-blue-600"
          >
            Reset board
          </button>
        )}
      </div>

      <p className="text-xs text-gray-500 dark:text-gray-400 card-bordered px-4 py-3">
        Washing, Drying and Folded are prototype stages. Moving a card here stays in this
        browser tab and is not saved. Incoming and Ready come from real order statuses.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-start">
        {columns.map((col) => (
          <section key={col.key} className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${STAGE_DOT[col.key]}`} />
                <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{col.label}</p>
              </div>
              <span className="text-xs font-medium text-gray-400 dark:text-gray-500">{col.orders.length}</span>
            </div>
            <div className="space-y-2 rounded-2xl bg-gray-100/70 dark:bg-gray-900/40 p-2 min-h-[4rem]">
              {col.orders.length === 0 ? (
                <p className="text-xs text-gray-400 dark:text-gray-600 px-2 py-3">Nothing here</p>
              ) : (
                col.orders.map((o) => (
                  <BoardCard key={o.id} order={o} stage={col.key} onMove={setLocalStage} />
                ))
              )}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
