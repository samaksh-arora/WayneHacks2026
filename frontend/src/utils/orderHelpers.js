/**
 * @fileoverview Order status lifecycle definition and formatting helpers.
 *
 * ORDER_STATUSES is the canonical source of truth for status progression.
 * It replaces the stale ORDER_STATUSES array previously in lib/constants.js.
 * "cancelled" is intentionally absent — it is a terminal side-exit from any
 * stage, not a step in the forward lifecycle.
 *
 * @module utils/orderHelpers
 */

/** Forward lifecycle of an order, in sequence. */
export const ORDER_STATUSES = [
  {
    key: "scheduled",
    label: "Scheduled",
    description: "Order placed and awaiting pickup",
  },
  {
    key: "picked_up",
    label: "Picked Up",
    description: "Driver has collected the laundry",
  },
  {
    key: "at_laundromat",
    label: "At Laundromat",
    description: "Laundry is being washed",
  },
  {
    key: "out_for_delivery",
    label: "Out for Delivery",
    description: "Clean laundry is on its way back",
  },
  {
    key: "delivered",
    label: "Delivered",
    description: "Order complete",
  },
];

/**
 * Return the next status key in the lifecycle.
 * @param {string} currentStatus - The current order status key.
 * @returns {string|null} Next status key, or null if already at the end or status not found.
 */
export function getNextStatus(currentStatus) {
  const idx = ORDER_STATUSES.findIndex((s) => s.key === currentStatus);
  if (idx === -1 || idx === ORDER_STATUSES.length - 1) return null;
  return ORDER_STATUSES[idx + 1].key;
}

/**
 * Shorten a UUID to a human-friendly order ID.
 * @param {string|null|undefined} id - Full UUID string.
 * @returns {string} e.g. "#SUDS-A3F2"
 */
export function formatOrderId(id) {
  if (!id) return "#SUDS-????";
  return "#SUDS-" + id.replace(/-/g, "").slice(-4).toUpperCase();
}

/**
 * Format a weight in pounds.
 * @param {number|null|undefined} lbs
 * @returns {string} e.g. "32 lbs"
 */
export function formatWeight(lbs) {
  if (lbs == null) return "— lbs";
  return `${lbs} lbs`;
}

/**
 * Format an integer cent amount as a dollar string.
 * @param {number|null|undefined} cents - Integer cents, e.g. 5600.
 * @returns {string} e.g. "$56.00"
 */
export function formatPrice(cents) {
  if (cents == null) return "$0.00";
  return "$" + (cents / 100).toFixed(2);
}
