import { HEAT_LEGEND } from '../utils/heatmap';

export default function HeatmapLegend() {
  return (
    <div className="flex items-center gap-3 mt-4">
      <span className="text-xs text-stone-400 font-medium">Occupancy</span>
      <div className="flex items-center gap-1">
        {HEAT_LEGEND.map((item) => (
          <div key={item.label} className="flex items-center gap-1">
            <span
              className="w-5 h-5 rounded flex-shrink-0"
              style={{ backgroundColor: item.style.backgroundColor }}
            />
            <span className="text-[10px] text-stone-400">{item.label}</span>
          </div>
        ))}
      </div>
      <span className="text-[10px] text-stone-400">rooms / night</span>
    </div>
  );
}
