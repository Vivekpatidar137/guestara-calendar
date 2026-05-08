import { formatMonthYear } from '../utils/dateUtils';

export default function MonthNav({ currentMonth, onPrev, onNext, onToday }) {
  return (
    <div className="flex items-center justify-between mb-6">
      <h2 className="text-xl font-semibold tracking-tight text-stone-800">
        {formatMonthYear(currentMonth)}
      </h2>
      <div className="flex items-center gap-2">
        <button
          onClick={onToday}
          className="px-3 py-1.5 text-sm font-medium text-stone-600 border border-stone-200 rounded-lg hover:bg-stone-100 hover:text-stone-800 transition-colors"
        >
          Today
        </button>
        <div className="flex items-center border border-stone-200 rounded-lg overflow-hidden">
          <button
            onClick={onPrev}
            className="px-3 py-1.5 text-stone-500 hover:bg-stone-100 hover:text-stone-800 transition-colors border-r border-stone-200"
            aria-label="Previous month"
          >
            ←
          </button>
          <button
            onClick={onNext}
            className="px-3 py-1.5 text-stone-500 hover:bg-stone-100 hover:text-stone-800 transition-colors"
            aria-label="Next month"
          >
            →
          </button>
        </div>
      </div>
    </div>
  );
}
