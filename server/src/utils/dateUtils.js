/**
 * Date calculation utilities for membership lifecycle.
 * All calculations use UTC timestamps to ensure consistency across timezones.
 */

/**
 * Add calendar months to a given date, correctly handling variable month lengths,
 * end-of-month rollover (e.g. Jan 31 -> Feb 28/29), and leap years.
 *
 * @param {Date|string|number} startDate Starting date
 * @param {number} months Number of calendar months to add (e.g., 1, 6, 12)
 * @returns {Date} Calculated end date in UTC
 */
export function addCalendarMonths(startDate, months) {
  const d = new Date(startDate);
  if (isNaN(d.getTime())) {
    throw new Error('Invalid start date provided for calendar month calculation');
  }

  const originalDay = d.getUTCDate();
  
  // Advance month
  d.setUTCMonth(d.getUTCMonth() + months);

  // If the day-of-month rolled over into the next month (e.g. Jan 31 + 1 month became March 2 or 3),
  // set date to 0 of current month to get the last valid day of the target month (e.g., Feb 28 or Feb 29).
  if (d.getUTCDate() !== originalDay) {
    d.setUTCDate(0);
  }

  return d;
}

/**
 * Calculates membership end date based on plan duration in calendar months.
 *
 * @param {Date|string|number} startDate
 * @param {number} durationMonths
 * @returns {Date}
 */
export function calculateMembershipEndDate(startDate, durationMonths) {
  if (!Number.isInteger(durationMonths) || durationMonths <= 0) {
    throw new Error('durationMonths must be a positive integer');
  }
  return addCalendarMonths(startDate, durationMonths);
}
