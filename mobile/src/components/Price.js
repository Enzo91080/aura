/**
 * @file priceUtils.js
 * @description Utility functions for price formatting in the Smart Café application.
 * Provides helpers to convert and format prices stored in cents into user-friendly
 * euro currency strings.
 * @module utils/priceUtils
*/


/**
 * Convert a price expressed in cents to a euro string.
 *
 * The returned value uses a comma as decimal separator,
 * following French formatting conventions.
 *
 * @function centsToEur
 * @param {number|string} cents - Price expressed in cents.
 * @returns {string} Formatted euro value with two decimals (e.g. "4,50").
 *
 * @example
 * centsToEur(450); // "4,50"
 */
export function centsToEur(cents) {
  const v = Number(cents || 0) / 100;
  return v.toFixed(2).replace('.', ',');
}


/**
 * Format a price expressed in cents as a euro currency string.
 *
 * This function builds upon `centsToEur` and appends the euro symbol.
 *
 * @function formatPrice
 * @param {number|string} cents - Price expressed in cents.
 * @returns {string} Formatted price string (e.g. "4,50 €").
 *
 * @example
 * formatPrice(450); // "4,50 €"
 */
export function formatPrice(cents) {
  return `${centsToEur(cents)} €`;
}
