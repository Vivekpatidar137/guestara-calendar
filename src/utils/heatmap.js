/**
 * Returns a background color style for a given occupancy count (0–10).
 *
 * Scale goes from neutral stone (empty) → warm amber → deep red (full).
 * Chosen to feel like a real density heatmap — not garish, but obvious at a glance.
 */
export function getHeatColor(count) {
  if (count === 0 || count == null) {
    return { backgroundColor: '#f5f5f4', color: '#a8a29e' }; // stone-100
  }

  // Normalize 1–10 to 0–1
  const t = Math.min(count, 10) / 10;

  if (t <= 0.2) {
    // 1–2 rooms: faint warm yellow
    return { backgroundColor: '#fef9c3', color: '#78716c' }; // yellow-100
  } else if (t <= 0.4) {
    // 3–4 rooms: amber tint
    return { backgroundColor: '#fde68a', color: '#78716c' }; // amber-200
  } else if (t <= 0.6) {
    // 5–6 rooms: amber
    return { backgroundColor: '#fbbf24', color: '#44403c' }; // amber-400
  } else if (t <= 0.8) {
    // 7–8 rooms: orange-red
    return { backgroundColor: '#f97316', color: '#fff7ed' }; // orange-500
  } else {
    // 9–10 rooms: deep red — fully booked
    return { backgroundColor: '#dc2626', color: '#fef2f2' }; // red-600
  }
}

/**
 * Legend items for the heatmap key shown in the UI.
 */
export const HEAT_LEGEND = [
  { label: '0', style: getHeatColor(0) },
  { label: '1–2', style: getHeatColor(1) },
  { label: '3–4', style: getHeatColor(3) },
  { label: '5–6', style: getHeatColor(5) },
  { label: '7–8', style: getHeatColor(7) },
  { label: '9–10', style: getHeatColor(9) },
];
