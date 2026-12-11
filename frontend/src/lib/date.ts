/**
 * Formats a calendar date (YYYY-MM-DD) for display, e.g.
 * "Monday, September 28, 2026". The date is built from its parts instead of
 * parsed as a string, because new Date("2026-09-28") is UTC midnight and
 * shows the previous day in timezones behind UTC.
 */
export function formatDisplayDate(date: string): string {
  const [year, month, day] = date.split("-").map(Number);

  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/**
 * Returns today's date in the browser's timezone as YYYY-MM-DD.
 * toISOString() is not used because it returns the date in UTC.
 */
export function getTodayDate(now: Date = new Date()): string {
  return toCalendarDate(now);
}

/** How far ahead the API accepts bookings; mirrors its maxBookingDays. */
export const MAX_BOOKING_DAYS = 60;

/** Returns the calendar date that is days after date (YYYY-MM-DD). */
export function addDays(date: string, days: number): string {
  const [year, month, day] = date.split("-").map(Number);

  return toCalendarDate(new Date(year, month - 1, day + days));
}

/**
 * Tells the customer why a date without available times has none, so they
 * know which date to try next. Both arguments are YYYY-MM-DD, which sorts
 * chronologically as text.
 */
export function noSlotsHint(date: string, today: string): string {
  const [year, month, day] = date.split("-").map(Number);
  const weekday = new Date(year, month - 1, day).getDay();

  if (date < today) {
    return "That date has passed. Please choose a future date.";
  }

  if (date > addDays(today, MAX_BOOKING_DAYS)) {
    return `Bookings open up to ${MAX_BOOKING_DAYS} days ahead. Please choose an earlier date.`;
  }

  if (weekday === 0 || weekday === 6) {
    return "We are closed on weekends. Please choose a weekday.";
  }

  return "Please choose another date.";
}

function toCalendarDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

/** Formats a calendar date (YYYY-MM-DD) briefly, e.g. "Mon, Sep 28, 2026". */
export function formatShortDate(date: string): string {
  const [year, month, day] = date.split("-").map(Number);

  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
