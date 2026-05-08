# NOTES — Trade-offs and decisions

## Open-scope features chosen

### 1. Stats strip (month-level metrics)

Chosen because it's the most genuinely useful addition for a hotel front-desk user.
The heatmap tells you _where_ occupancy is high; the stats strip tells you _how_ the month performed overall.
It computes: average occupancy %, total revenue, longest stay + guest, top room type.
All derived from the same `bookings` array with zero extra state.

### 2. Hover tooltip (quick cell preview)

Chosen because it reduces the friction of the core workflow you can scan across dates without clicking.
Shows occupancy count, guest names (up to 3), room numbers, and status dots.
Implemented with local `useState` in `DayCell` (hovered boolean) intentionally kept local
because it's purely presentational, not shared state.

## Key design decisions

### useReducer over useState

All calendar state lives in one `useReducer` in App.jsx.
With 4+ related state fields (currentMonth, selectedRange) that change together,
useReducer makes transitions explicit and auditable each dispatch has a named type.
Redux would be overkill here (no cross-tree state, no middleware needed).

### Occupancy as derived state (useMemo, not useState)

`occupancyMap` is never stored in state it's computed from `bookings` + `currentMonth` with useMemo.
This means it's always in sync with its inputs and never stale.
Storing it in state would risk the classic derived-state-duplication bug.

### Date logic: checkIn inclusive, checkOut exclusive

The core rule: `checkIn <= night < checkOut`.
Implemented in `computeOccupancyMap` by iterating `cursor < end` (strict less-than on checkout).
Also in `getBookingsInRange`: `booking.checkIn < dayAfterEnd && booking.checkOut > rangeStart`.
This is the most common source of off-by-one bugs the comments in the code call it out explicitly.

### Native Date only (no date-fns)

All date arithmetic uses the native Date object.
`buildCalendarDays` uses the Monday-offset trick: `(getDay() + 6) % 7` converts Sun=0 to Mon=0.
`parseISO` constructs `new Date(y, m-1, d)` to force local time avoids the UTC midnight shift
that `new Date("2026-02-10")` would produce (parsed as UTC, rendered as Feb 9 in IST).

### Drag selection via window mouseup

`useDragSelect` attaches the final `mouseup` listener to `window`, not the grid.
This handles the case where the user releases the mouse outside the calendar
the selection still finalises correctly rather than getting stuck in dragging state.

### Cross-month drag

Works for free because prev/next month cells are rendered with real ISO date strings.
When the drag enters a dimmed cell, `handleDayMouseEnter` fires with that real date,
so the range extends naturally across month boundaries without any special-casing.

## Trade-offs

**bookings.json generation**: Generated with a script rather than hand-crafted.
In a real project I'd use a seed for reproducibility. The data covers Feb–May 2026.

**No keyboard navigation**: Omitted to stay within the time budget.
Would implement: arrow keys move focus, Shift+Arrow extends selection, Enter opens panel.

**No persistence**: The brief listed it as optional. With more time I'd use localStorage
for `currentMonth` + active filters, with a version key for schema migrations.

**Tooltip positioning**: Using CSS `bottom: 100%` + `left: 50%` relative to the cell.
Cells near the top of the grid will clip a production version would use a portal
with viewport-aware positioning (flip to below when near top edge).

**Mobile**: Not implemented as per brief ("desktop-only is fine").

## What I'd refactor with more time

1. **DayCell prop list** is getting long the drag callbacks could move into a context
   to avoid threading them through CalendarGrid → DayCell.
2. **Tooltip position** needs a portal + IntersectionObserver for viewport awareness.
3. **bookings.json generation** should be a separate dev script with a fixed seed.
4. **Error boundary** around CalendarGrid so a rendering error doesn't wipe the whole app.
