import { getHeatColor } from '../utils/heatmap';
import { formatShortDate } from '../utils/dateUtils';

/**
 * Hover tooltip shown when the mouse enters a day cell.
 * Positioned absolutely relative to the cell via a portal-like approach —
 * we let the parent position it above the cell.
 */
export default function DayTooltip({ date, count, bookings }) {
  const heatStyle = getHeatColor(count);
  const preview = bookings.slice(0, 3);
  const more = bookings.length - 3;

  return (
    <div
      className="tooltip-enter absolute bottom-full left-1/2 z-50 mb-2 pointer-events-none"
      style={{ transform: 'translateX(-50%)', width: '180px' }}
    >
      <div className="bg-stone-900 text-white rounded-xl shadow-xl p-3 text-left">
        {/* Date + occupancy badge */}
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-stone-300">
            {formatShortDate(date)}
          </span>
          <span
            className="text-xs font-semibold px-1.5 py-0.5 rounded-md"
            style={{
              backgroundColor: heatStyle.backgroundColor,
              color: count === 0 ? '#78716c' : heatStyle.color,
            }}
          >
            {count}/{10}
          </span>
        </div>

        {count === 0 ? (
          <p className="text-xs text-stone-400">No bookings</p>
        ) : (
          <ul className="space-y-1">
            {preview.map((b) => (
              <li key={b.id} className="flex items-center gap-1.5">
                <span
                  className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                    b.status === 'confirmed'
                      ? 'bg-emerald-400'
                      : b.status === 'pending'
                      ? 'bg-amber-400'
                      : 'bg-stone-500'
                  }`}
                />
                <span className="text-xs text-stone-200 truncate">
                  {b.guestName}
                </span>
                <span className="text-xs text-stone-500 ml-auto flex-shrink-0">
                  R{b.room}
                </span>
              </li>
            ))}
            {more > 0 && (
              <li className="text-xs text-stone-500 pt-0.5">
                +{more} more
              </li>
            )}
          </ul>
        )}

        {/* Tooltip arrow */}
        <div
          className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0"
          style={{
            borderLeft: '5px solid transparent',
            borderRight: '5px solid transparent',
            borderTop: '5px solid #1c1917',
          }}
        />
      </div>
    </div>
  );
}
