/**
 * Pure date utility functions.
 * Using native Date throughout — no library needed for this scope.
 * All functions treat dates as local time to avoid timezone edge cases.
 */

/** Returns "YYYY-MM-DD" string for a Date object */
export function toISO(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Parses "YYYY-MM-DD" into a local Date (avoids UTC midnight shift) */
export function parseISO(str) {
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** Returns today as "YYYY-MM-DD" */
export function todayISO() {
  return toISO(new Date());
}

/**
 * Builds the array of day objects needed to render one month grid.
 * Always starts on Monday, always ends on Sunday → clean rectangle.
 * Days outside the current month have `isCurrentMonth: false`.
 */
export function buildCalendarDays(year, month) {
  // First day of the month
  const firstDay = new Date(year, month, 1);
  // Last day of the month
  const lastDay = new Date(year, month + 1, 0);

  // Monday = 0 offset (getDay returns 0=Sun, 1=Mon … 6=Sat)
  const startOffset = (firstDay.getDay() + 6) % 7;
  const endOffset = (7 - (lastDay.getDay() + 1) % 7) % 7;

  const days = [];

  // Trailing days from previous month
  for (let i = startOffset - 1; i >= 0; i--) {
    const d = new Date(year, month, -i);
    days.push({ date: toISO(d), isCurrentMonth: false });
  }

  // Current month days
  for (let d = 1; d <= lastDay.getDate(); d++) {
    const date = new Date(year, month, d);
    days.push({ date: toISO(date), isCurrentMonth: true });
  }

  // Leading days from next month
  for (let i = 1; i <= endOffset; i++) {
    const d = new Date(year, month + 1, i);
    days.push({ date: toISO(d), isCurrentMonth: false });
  }

  return days;
}

/** Returns { year, month } for previous month */
export function prevMonth({ year, month }) {
  if (month === 0) return { year: year - 1, month: 11 };
  return { year, month: month - 1 };
}

/** Returns { year, month } for next month */
export function nextMonth({ year, month }) {
  if (month === 11) return { year: year + 1, month: 0 };
  return { year, month: month + 1 };
}

/** "February 2026" */
export function formatMonthYear({ year, month }) {
  return new Date(year, month, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
}

/** "10 Feb" */
export function formatShortDate(isoStr) {
  const d = parseISO(isoStr);
  return d.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
}

/** Inclusive min/max for a range — handles backward drag */
export function normalizeRange(a, b) {
  return a <= b ? { start: a, end: b } : { start: b, end: a };
}

/** Returns true if `date` (ISO string) falls within [start, end] inclusive */
export function isInRange(date, start, end) {
  return date >= start && date <= end;
}

/** Number of nights between two ISO strings */
export function nightsBetween(checkIn, checkOut) {
  return Math.round(
    (parseISO(checkOut) - parseISO(checkIn)) / (1000 * 60 * 60 * 24)
  );
}
