/**
 * @fileoverview Helpers for the laundromat partner dashboard PROTOTYPE.
 *
 * The database only knows these order statuses:
 *   scheduled, picked_up, at_laundromat, out_for_delivery, delivered, cancelled
 *
 * A laundromat thinks in finer stages (washing, drying, folded). Those do not
 * exist in the schema, and this prototype must not change the schema. So:
 *   - scheduled, picked_up  -> "incoming"
 *   - at_laundromat         -> "washing", unless the board has a local override
 *                              ("drying" or "folded") kept in browser memory only
 *   - out_for_delivery      -> "ready" (the app already labels it "Ready")
 *   - delivered, cancelled  -> not shown on the board
 *
 * @module pages/partner/partnerHelpers
 */
import { TIERS } from "../../utils/pricing";

export const BOARD_STAGES = [
  { key: "incoming", label: "Incoming", hint: "Booked or on the way" },
  { key: "washing", label: "Washing", hint: "At the shop" },
  { key: "drying", label: "Drying", hint: "Prototype stage" },
  { key: "folded", label: "Folded", hint: "Prototype stage" },
  { key: "ready", label: "Ready", hint: "Out for delivery" },
];

/** Stages a shop can move an order through on this prototype (local only). */
export const LOCAL_NEXT = { washing: "drying", drying: "folded" };

/**
 * Work out which board column an order belongs in.
 * @param {object} order - An orders row.
 * @param {Record<string, string>} overrides - Local stage overrides by order id.
 * @returns {string|null} A BOARD_STAGES key, or null if the order is not on the board.
 */
export function boardStage(order, overrides = {}) {
  switch (order.status) {
    case "scheduled":
    case "picked_up":
      return "incoming";
    case "at_laundromat":
      return overrides[order.id] ?? "washing";
    case "out_for_delivery":
      return "ready";
    default:
      return null;
  }
}

export function isIncoming(order) {
  return order.status === "scheduled" || order.status === "picked_up";
}

export function isSameLocalDay(ts, day = new Date()) {
  if (!ts) return false;
  return new Date(ts).toDateString() === day.toDateString();
}

export function formatTime(ts) {
  if (!ts) return "No time set";
  return new Date(ts).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

export function formatDayTime(ts) {
  if (!ts) return "No time set";
  const d = new Date(ts);
  if (isSameLocalDay(ts)) return `Today, ${formatTime(ts)}`;
  return (
    d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }) +
    `, ${formatTime(ts)}`
  );
}

export function tierLabel(tier) {
  return TIERS[tier]?.label ?? tier ?? "No tier";
}

export function weightLabel(lbs) {
  return lbs != null ? `${lbs} lbs est.` : "Weight not given";
}
