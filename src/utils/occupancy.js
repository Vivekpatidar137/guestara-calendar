import { toISO } from './dateUtils';

/**
 * Builds a map of { "YYYY-MM-DD": count } for dates visible in the calendar grid.
 * The grid shows up to 6 days from the previous month and 6 from the next,
 * so we compute a window from ~3 weeks before month start to ~3 weeks after month end.
 *
 * KEY RULE: a booking occupies dates [checkIn, checkOut).
 * checkOut itself is NOT counted — the room is free that night.
 * Cancelled bookings are excluded entirely.
 */
export function computeOccupancyMap(bookings, year, month) {
  // Visible window: one month before to one month after covers all dimmed cells
  const windowStart = new Date(year, month - 1, 1);
  const windowEnd   = new Date(year, month + 2, 0); // last day of month+1

  const map = {};

  for (const booking of bookings) {
    if (booking.status === 'cancelled') continue;

    const start = new Date(booking.checkIn);
    const end   = new Date(booking.checkOut); // exclusive

    // Skip bookings entirely outside the visible window
    if (end <= windowStart || start > windowEnd) continue;

    // Clamp to window so we don't iterate thousands of nights unnecessarily
    const cursor = new Date(Math.max(start, windowStart));
    const stop   = new Date(Math.min(end, windowEnd));

    while (cursor < stop) {
      const key = toISO(cursor);
      if (!map[key]) map[key] = new Set();
      map[key].add(booking.room);
      cursor.setDate(cursor.getDate() + 1);
    }
  }

  // Convert Sets to counts
  const countMap = {};
  for (const [date, rooms] of Object.entries(map)) {
    countMap[date] = rooms.size;
  }

  return countMap;
}

/**
 * Returns all bookings that overlap a given date range [start, end].
 * A booking overlaps if: booking.checkIn < rangeEnd AND booking.checkOut > rangeStart
 * (standard interval overlap test).
 */
export function getBookingsInRange(bookings, rangeStart, rangeEnd) {
  // rangeEnd is an inclusive calendar day. To use the standard interval overlap test
  // (checkIn < exclusiveEnd), we compute the day after rangeEnd in local time.
  const [y, m, d] = rangeEnd.split('-').map(Number);
  const dayAfter = new Date(y, m - 1, d + 1); // local midnight — no UTC shift
  const dayAfterISO = toISO(dayAfter);

  return bookings.filter(
    (b) => b.checkIn < dayAfterISO && b.checkOut > rangeStart
  );
}

/**
 * Computes month-level stats for the stats strip.
 * Only considers bookings that have at least one night in the given month.
 */
export function computeMonthStats(bookings, year, month, occupancyMap) {
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const TOTAL_ROOMS = 10;

  // Total occupied room-nights in this month
  let totalOccupiedNights = 0;
  for (let d = 1; d <= daysInMonth; d++) {
    const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    totalOccupiedNights += occupancyMap[key] || 0;
  }

  const avgOccupancy = Math.round(
    (totalOccupiedNights / (daysInMonth * TOTAL_ROOMS)) * 100
  );

  // Bookings active in this month (not cancelled)
  const monthStart = `${year}-${String(month + 1).padStart(2, '0')}-01`;
  const monthEnd   = `${year}-${String(month + 1).padStart(2, '0')}-${String(daysInMonth).padStart(2, '0')}`;

  const activeBookings = bookings.filter(
    (b) =>
      b.status !== 'cancelled' &&
      b.checkIn <= monthEnd &&
      b.checkOut > monthStart
  );

  const totalRevenue = activeBookings.reduce((sum, b) => sum + (b.revenue || 0), 0);

  let longestStay = 0;
  let longestGuest = '—';
  for (const b of activeBookings) {
    if (b.nights > longestStay) {
      longestStay = b.nights;
      longestGuest = b.guestName;
    }
  }

  // Most booked room type
  const typeCounts = {};
  for (const b of activeBookings) {
    typeCounts[b.roomType] = (typeCounts[b.roomType] || 0) + 1;
  }
  const topType = Object.entries(typeCounts).sort((a, b) => b[1] - a[1])[0];

  return {
    avgOccupancy,
    totalRevenue,
    longestStay,
    longestGuest,
    topRoomType: topType ? topType[0] : '—',
    totalBookings: activeBookings.length,
  };
}
