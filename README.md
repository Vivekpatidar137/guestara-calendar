# Guestara — Occupancy Calendar

A single-page React app that visualises hotel booking occupancy as an interactive heatmap calendar.

## Stack
- React + Vite
- Tailwind CSS
- No calendar libs, no date libs, no drag-and-drop libs

## Run locally

```bash
npm install
npm run dev     # http://localhost:5173
npm run build   # production build
```

## Structure

```
src/
  hooks/
    useBookings.js      fetch + loading/error
    useDragSelect.js    native mouse drag logic
  components/
    CalendarGrid.jsx    7-col month grid
    DayCell.jsx         single cell: heatmap, selection, tooltip
    DayTooltip.jsx      hover preview (open scope)
    MonthNav.jsx        prev/next/today
    BookingPanel.jsx    side panel with filtered bookings
    StatsStrip.jsx      monthly stats (open scope)
    HeatmapLegend.jsx   color scale key
  utils/
    dateUtils.js        pure date helpers
    occupancy.js        occupancy map, range filter, stats
    heatmap.js          color scale
  App.jsx               state (useReducer), layout
public/
  bookings.json         140+ mock bookings
```
