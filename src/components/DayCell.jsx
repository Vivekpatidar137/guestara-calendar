import { useState } from 'react';
import { getHeatColor } from '../utils/heatmap';
import { todayISO } from '../utils/dateUtils';
import DayTooltip from './DayTooltip';

const TODAY = todayISO();

export default function DayCell({
  date,
  isCurrentMonth,
  count,
  isSelected,
  isDragHighlight,
  bookingsOnDay,
  onMouseDown,
  onMouseEnter,
}) {
  const [hovered, setHovered] = useState(false);
  const isToday = date === TODAY;
  const heatStyle = getHeatColor(count);

  // Selection takes visual priority over heatmap
  let cellStyle = {};
  let extraClasses = '';

  if (isSelected || isDragHighlight) {
    cellStyle = { backgroundColor: '#1c1917', color: '#fafaf9' };
    extraClasses = 'ring-2 ring-stone-800 ring-offset-1 z-10';
  } else if (!isCurrentMonth) {
    cellStyle = { backgroundColor: '#f5f5f4', color: '#d6d3d1' };
  } else {
    cellStyle = heatStyle;
  }

  const dayNumber = parseInt(date.split('-')[2], 10);

  return (
    <div
      className={`relative flex flex-col justify-between p-2 rounded-xl cursor-pointer transition-all duration-100 select-none ${extraClasses}`}
      style={{
        ...cellStyle,
        minHeight: '72px',
        opacity: !isCurrentMonth && !isSelected && !isDragHighlight ? 0.45 : 1,
      }}
      onMouseDown={() => onMouseDown(date)}
      onMouseEnter={() => {
        onMouseEnter(date);
        setHovered(true);
      }}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Day number */}
      <div className="flex items-start justify-between">
        <span
          className={`text-sm font-medium leading-none ${
            isToday && !isSelected && !isDragHighlight
              ? 'bg-stone-800 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs'
              : ''
          }`}
        >
          {dayNumber}
        </span>

        {/* Occupancy count badge — only shown for current month with bookings */}
        {isCurrentMonth && count > 0 && !isSelected && !isDragHighlight && (
          <span className="text-xs font-semibold opacity-80 leading-none">
            {count}
          </span>
        )}
      </div>

      {/* Small room indicator dots — up to 5 dots representing occupancy visually */}
      {isCurrentMonth && count > 0 && !isSelected && !isDragHighlight && (
        <div className="flex gap-0.5 flex-wrap mt-1">
          {Array.from({ length: Math.min(count, 5) }).map((_, i) => (
            <span
              key={i}
              className="w-1 h-1 rounded-full opacity-60"
              style={{ backgroundColor: heatStyle.color }}
            />
          ))}
          {count > 5 && (
            <span className="text-[8px] opacity-60 leading-none self-end">
              +{count - 5}
            </span>
          )}
        </div>
      )}

      {/* Hover tooltip — open scope feature */}
      {hovered && isCurrentMonth && (
        <DayTooltip
          date={date}
          count={count}
          bookings={bookingsOnDay}
        />
      )}
    </div>
  );
}
