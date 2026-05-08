import { computeMonthStats } from '../utils/occupancy';
import { useMemo } from 'react';

function StatCard({ label, value, sub }) {
  return (
    <div className="bg-white rounded-xl border border-stone-200 px-4 py-3 flex flex-col gap-0.5">
      <span className="text-xs text-stone-400 font-medium uppercase tracking-wide">
        {label}
      </span>
      <span className="text-lg font-semibold text-stone-800 leading-tight">
        {value}
      </span>
      {sub && (
        <span className="text-xs text-stone-400 truncate">{sub}</span>
      )}
    </div>
  );
}

export default function StatsStrip({ bookings, year, month, occupancyMap }) {
  const stats = useMemo(
    () => computeMonthStats(bookings, year, month, occupancyMap),
    [bookings, year, month, occupancyMap]
  );

  const occupancyColor =
    stats.avgOccupancy >= 80
      ? 'text-red-600'
      : stats.avgOccupancy >= 50
      ? 'text-amber-600'
      : 'text-emerald-600';

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
      <StatCard
        label="Avg occupancy"
        value={
          <span className={occupancyColor}>{stats.avgOccupancy}%</span>
        }
        sub={`${stats.totalBookings} total bookings`}
      />
      <StatCard
        label="Revenue"
        value={`₹${(stats.totalRevenue / 1000).toFixed(0)}k`}
        sub="active bookings only"
      />
      <StatCard
        label="Longest stay"
        value={`${stats.longestStay}n`}
        sub={stats.longestGuest}
      />
      <StatCard
        label="Top room type"
        value={stats.topRoomType || '—'}
        sub="most booked"
      />
    </div>
  );
}
