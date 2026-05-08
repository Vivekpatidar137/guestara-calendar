import { useReducer, useMemo, useCallback } from 'react';
import { useBookings } from './hooks/useBookings';
import { computeOccupancyMap } from './utils/occupancy';
import { prevMonth, nextMonth } from './utils/dateUtils';
import MonthNav from './components/MonthNav';
import CalendarGrid from './components/CalendarGrid';
import BookingPanel from './components/BookingPanel';
import StatsStrip from './components/StatsStrip';
import HeatmapLegend from './components/HeatmapLegend';

const today = new Date();
const initialState = {
  currentMonth: { year: today.getFullYear(), month: today.getMonth() },
  selectedRange: null,
};

function reducer(state, action) {
  switch (action.type) {
    case 'PREV_MONTH':
      return { ...state, currentMonth: prevMonth(state.currentMonth) };
    case 'NEXT_MONTH':
      return { ...state, currentMonth: nextMonth(state.currentMonth) };
    case 'TODAY':
      return { ...state, currentMonth: { year: today.getFullYear(), month: today.getMonth() } };
    case 'SELECT_RANGE':
      return { ...state, selectedRange: action.payload };
    case 'CLEAR_SELECTION':
      return { ...state, selectedRange: null };
    default:
      return state;
  }
}

export default function App() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const { currentMonth, selectedRange } = state;
  const { bookings, loading, error } = useBookings();

  const occupancyMap = useMemo(
    () => computeOccupancyMap(bookings, currentMonth.year, currentMonth.month),
    [bookings, currentMonth]
  );

  const handleRangeSelect = useCallback((range) => {
    dispatch({ type: 'SELECT_RANGE', payload: range });
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-stone-300 border-t-stone-700 rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-stone-400 font-medium">Loading bookings…</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <div className="text-center max-w-sm">
          <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-3">
            <span className="text-red-400 text-lg">!</span>
          </div>
          <p className="text-sm font-semibold text-stone-700 mb-1">Failed to load bookings</p>
          <p className="text-xs text-stone-400">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50">
      <header className="border-b border-stone-200 bg-white">
        <div className="max-w-screen-xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-stone-900 rounded-lg flex items-center justify-center">
              <span className="text-white text-xs font-bold">G</span>
            </div>
            <span className="font-semibold text-stone-800 tracking-tight">Guestara</span>
            <span className="text-stone-300 text-sm mx-1">·</span>
            <span className="text-sm text-stone-400">Occupancy Calendar</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-stone-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
            {bookings.length} bookings loaded
          </div>
        </div>
      </header>

      <main className="max-w-screen-xl mx-auto px-6 py-6">
        <div className="flex gap-6 items-start">
          <div className="flex-1 min-w-0">
            <StatsStrip
              bookings={bookings}
              year={currentMonth.year}
              month={currentMonth.month}
              occupancyMap={occupancyMap}
            />
            <div className="bg-white rounded-2xl border border-stone-200 p-5">
              <MonthNav
                currentMonth={currentMonth}
                onPrev={() => dispatch({ type: 'PREV_MONTH' })}
                onNext={() => dispatch({ type: 'NEXT_MONTH' })}
                onToday={() => dispatch({ type: 'TODAY' })}
              />
              <CalendarGrid
                year={currentMonth.year}
                month={currentMonth.month}
                occupancyMap={occupancyMap}
                bookings={bookings}
                selectedRange={selectedRange}
                onRangeSelect={handleRangeSelect}
              />
              <HeatmapLegend />
            </div>
            {selectedRange && (
              <button
                onClick={() => dispatch({ type: 'CLEAR_SELECTION' })}
                className="mt-3 text-xs text-stone-400 hover:text-stone-600 transition-colors"
              >
                ✕ Clear selection
              </button>
            )}
          </div>

          <aside className="w-80 flex-shrink-0 bg-white rounded-2xl border border-stone-200 p-5 sticky top-6 min-h-[500px] flex flex-col">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-stone-100">
              <h2 className="text-sm font-semibold text-stone-700">Bookings</h2>
              {selectedRange && (
                <button
                  onClick={() => dispatch({ type: 'CLEAR_SELECTION' })}
                  className="text-xs text-stone-400 hover:text-stone-600 transition-colors"
                >
                  Clear
                </button>
              )}
            </div>
            <div className="flex-1 flex flex-col">
              <BookingPanel bookings={bookings} selectedRange={selectedRange} />
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
