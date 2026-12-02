import { CURRENCY, LOCALE } from '../config/constants.js';

/** Rounds a number to 2 decimal places, avoiding floating-point drift. */
export function round2(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/** Formats a number as currency using the configured locale and currency. */
export function formatMoney(value) {
  return new Intl.NumberFormat(LOCALE, {
    style: 'currency',
    currency: CURRENCY,
    maximumFractionDigits: 2,
  }).format(value);
}
