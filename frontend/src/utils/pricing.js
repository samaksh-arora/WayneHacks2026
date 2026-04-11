/**
 * @fileoverview Sudsly pricing tiers and calculation helpers.
 *
 * calculatePrice returns an integer number of cents to avoid floating-point
 * rounding errors. All intermediate math is done in dollars; a single
 * Math.round at the end converts to cents cleanly.
 *
 * @module utils/pricing
 */

/** All available service tiers keyed by their string identifier. */
export const TIERS = {
  one_time: { key: "one_time", label: "One-Time",  ratePerLb: 1.95 },
  light:    { key: "light",    label: "Light",     ratePerLb: 1.85 },
  standard: { key: "standard", label: "Standard",  ratePerLb: 1.80 },
  heavy:    { key: "heavy",    label: "Heavy",     ratePerLb: 1.78 },
  family:   { key: "family",   label: "Family",    ratePerLb: 1.75 },
};

const RUSH_ADDON = 0.80; // dollars per lb added on top of tier rate

/**
 * Calculate the total order price.
 * @param {number} weightLbs - Weight of the laundry in pounds.
 * @param {string} tier - One of the TIERS keys (e.g. "standard").
 * @param {boolean} [isRush=false] - Whether the rush addon applies.
 * @returns {number} Total price in integer cents.
 * @throws {Error} If the tier key is not recognised.
 */
export function calculatePrice(weightLbs, tier, isRush = false) {
  const tierData = TIERS[tier];
  if (!tierData) throw new Error(`Unknown pricing tier: "${tier}"`);
  const rate = tierData.ratePerLb + (isRush ? RUSH_ADDON : 0);
  return Math.round(weightLbs * rate * 100); // single round — avoids fp drift
}

/**
 * Get the human-readable display name for a tier.
 * @param {string} tier - A TIERS key.
 * @returns {string} Display label, or the raw key if tier is unknown.
 */
export function getTierName(tier) {
  return TIERS[tier]?.label ?? tier;
}
