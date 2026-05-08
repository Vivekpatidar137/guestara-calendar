import { useState, useEffect, useCallback } from 'react';
import { normalizeRange } from '../utils/dateUtils';

/**
 * Encapsulates all drag-to-select logic using native mouse events.
 *
 * Returns:
 *   - dragStart: ISO string of where drag began (null if not dragging)
 *   - dragEnd: ISO string of current drag position (null if not dragging)
 *   - isDragging: boolean
 *   - handleDayMouseDown(date): call on mousedown of a day cell
 *   - handleDayMouseEnter(date): call on mouseenter of a day cell
 *   - getDragRange(): { start, end } normalized (or null)
 *
 * The parent calls onSelect(range) when drag completes.
 */
export function useDragSelect(onSelect) {
  const [dragStart, setDragStart] = useState(null);
  const [dragEnd, setDragEnd] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleDayMouseDown = useCallback((date) => {
    setDragStart(date);
    setDragEnd(date);
    setIsDragging(true);
  }, []);

  const handleDayMouseEnter = useCallback((date) => {
    if (isDragging) {
      setDragEnd(date);
    }
  }, [isDragging]);

  // Listen for mouseup on window so releasing outside the grid still finalizes
  useEffect(() => {
    if (!isDragging) return;

    function handleMouseUp() {
      if (dragStart && dragEnd) {
        onSelect(normalizeRange(dragStart, dragEnd));
      }
      setIsDragging(false);
      setDragStart(null);
      setDragEnd(null);
    }

    window.addEventListener('mouseup', handleMouseUp);
    return () => window.removeEventListener('mouseup', handleMouseUp);
  }, [isDragging, dragStart, dragEnd, onSelect]);

  const getDragRange = useCallback(() => {
    if (!isDragging || !dragStart || !dragEnd) return null;
    return normalizeRange(dragStart, dragEnd);
  }, [isDragging, dragStart, dragEnd]);

  return {
    isDragging,
    handleDayMouseDown,
    handleDayMouseEnter,
    getDragRange,
  };
}
