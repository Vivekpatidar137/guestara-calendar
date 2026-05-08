import { useMemo } from 'react';
import { buildCalendarDays, toISO } from '../utils/dateUtils';
import { useDragSelect } from '../hooks/useDragSelect';
import DayCell from './DayCell';

const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function CalendarGrid({
  year,
  month,
  occupancyMap,
  bookings,
  selectedRange,
  onRangeSelect,
}) {
  const days = useMemo(
    () => buildCalendarDays(year, month),
    [year, month]
  );

  const { handleDayMouseDown, handleDayMouseEnter, getDragRange } =
    useDragSelect(onRangeSelect);

  const dragRange = getDragRange();

  // Build a quick lookup: date → bookings on that day
  const bookingsByDate = useMemo(() => {
    const map = {};
    for (const b of bookings) {
      if (b.status === 'cancelled') continue;
      // iterate each night of the booking
      const start = new Date(b.checkIn);
      const end = new Date(b.checkOut);
      const cursor = new Date(start);
      while (cursor < end) {
        const key = toISO(cursor);  // local time — avoids UTC midnight shift
        if (!map[key]) map[key] = [];
        map[key].push(b);
        cursor.setDate(cursor.getDate() + 1);
      }
    }
    return map;
  }, [bookings]);

  function isCellSelected(date) {
    if (!selectedRange) return false;
    return date >= selectedRange.start && date <= selectedRange.end;
  }

  function isCellDragHighlight(date) {
    if (!dragRange) return false;
    return date >= dragRange.start && date <= dragRange.end;
  }

  return (
    <div className="calendar-grid">
      {/* Weekday header row */}
      <div className="grid grid-cols-7 mb-2">
        {WEEKDAY_LABELS.map((label) => (
          <div
            key={label}
            className="text-center text-xs font-medium text-stone-400 py-1 uppercase tracking-wider"
          >
            {label}
          </div>
        ))}
      </div>

      {/* Day cells */}
      <div className="grid grid-cols-7 gap-1.5">
        {days.map(({ date, isCurrentMonth }) => {
          const count = occupancyMap[date] || 0;
          const bookingsOnDay = bookingsByDate[date] || [];
          const isSelected = isCellSelected(date);
          const isDragHighlight = isCellDragHighlight(date);

          return (
            <DayCell
              key={date}
              date={date}
              isCurrentMonth={isCurrentMonth}
              count={count}
              isSelected={isSelected}
              isDragHighlight={isDragHighlight}
              bookingsOnDay={bookingsOnDay}
              onMouseDown={handleDayMouseDown}
              onMouseEnter={handleDayMouseEnter}
            />
          );
        })}
      </div>
    </div>
  );
}
