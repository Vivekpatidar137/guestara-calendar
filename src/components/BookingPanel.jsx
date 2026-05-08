import { formatShortDate, nightsBetween } from '../utils/dateUtils';
import { getBookingsInRange } from '../utils/occupancy';

const STATUS_STYLES = {
  confirmed: {
    dot: 'bg-emerald-500',
    badge: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  },
  pending: {
    dot: 'bg-amber-500',
    badge: 'bg-amber-50 text-amber-700 border border-amber-200',
  },
  cancelled: {
    dot: 'bg-stone-400',
    badge: 'bg-stone-100 text-stone-500 border border-stone-200',
  },
};

const SOURCE_LABELS = {
  Direct: 'Direct',
  OTA: 'OTA',
  'Walk-in': 'Walk-in',
};

export default function BookingPanel({ bookings, selectedRange }) {
  if (!selectedRange) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[200px] text-center px-6">
        <div className="w-10 h-10 rounded-full bg-stone-100 flex items-center justify-center mb-3">
          <span className="text-stone-400 text-lg">↖</span>
        </div>
        <p className="text-sm font-medium text-stone-500">Click or drag to select dates</p>
        <p className="text-xs text-stone-400 mt-1">Bookings for the selected range will appear here</p>
      </div>
    );
  }

  const filteredBookings = getBookingsInRange(
    bookings,
    selectedRange.start,
    selectedRange.end
  );

  const isSingleDay = selectedRange.start === selectedRange.end;
  const rangeLabel = isSingleDay
    ? formatShortDate(selectedRange.start)
    : `${formatShortDate(selectedRange.start)} – ${formatShortDate(selectedRange.end)}`;

  return (
    <div className="panel-enter flex flex-col h-full">
      {/* Panel header */}
      <div className="mb-4">
        <div className="flex items-baseline gap-2">
          <h3 className="text-sm font-semibold text-stone-800">{rangeLabel}</h3>
          <span className="text-xs text-stone-400">
            {filteredBookings.length === 0
              ? 'No bookings'
              : `${filteredBookings.length} booking${filteredBookings.length !== 1 ? 's' : ''}`}
          </span>
        </div>
      </div>

      {filteredBookings.length === 0 ? (
        <div className="flex flex-col items-center justify-center flex-1 text-center py-8">
          <div className="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center mb-2">
            <span className="text-stone-300 text-sm">○</span>
          </div>
          <p className="text-sm text-stone-400">No bookings in this range</p>
        </div>
      ) : (
        <ul className="space-y-2.5 overflow-y-auto booking-panel-scroll flex-1 pr-0.5">
          {filteredBookings.map((b) => {
            const style = STATUS_STYLES[b.status] || STATUS_STYLES.confirmed;
            const nights = nightsBetween(b.checkIn, b.checkOut);

            return (
              <li
                key={b.id}
                className="rounded-xl border border-stone-200 bg-white p-3 hover:border-stone-300 transition-colors"
              >
                {/* Guest name + status */}
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className={`w-2 h-2 rounded-full flex-shrink-0 ${style.dot}`} />
                    <span className="text-sm font-medium text-stone-800 truncate">
                      {b.guestName}
                    </span>
                  </div>
                  <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full flex-shrink-0 ${style.badge}`}>
                    {b.status}
                  </span>
                </div>

                {/* Details grid */}
                <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
                  <div>
                    <span className="text-stone-400">Room</span>
                    <p className="text-stone-700 font-medium">
                      {b.room} · {b.roomType}
                    </p>
                  </div>
                  <div>
                    <span className="text-stone-400">Source</span>
                    <p className="text-stone-700 font-medium">
                      {SOURCE_LABELS[b.source] || b.source}
                    </p>
                  </div>
                  <div>
                    <span className="text-stone-400">Check-in</span>
                    <p className="text-stone-700 font-medium">
                      {formatShortDate(b.checkIn)}
                    </p>
                  </div>
                  <div>
                    <span className="text-stone-400">Check-out</span>
                    <p className="text-stone-700 font-medium">
                      {formatShortDate(b.checkOut)}
                    </p>
                  </div>
                  <div>
                    <span className="text-stone-400">Nights</span>
                    <p className="text-stone-700 font-medium">{nights}</p>
                  </div>
                  {b.revenue > 0 && (
                    <div>
                      <span className="text-stone-400">Revenue</span>
                      <p className="text-stone-700 font-medium">
                        ₹{b.revenue.toLocaleString('en-IN')}
                      </p>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
